import { useMapStore } from '../modules/map/useMapStore';
import { DUREE_D_UN_PING } from '../modules/map/dureeDUnPing';
import type { MapPing, MapToken } from '../modules/map/types';
import { jetonsAvecLesGestesNonEnvoyes, pingsAvecLesGestesNonEnvoyes } from './changementsNonEnvoyes';
import { caviarderObjectifsAlien } from '../modules/dice/systemes/progressionAlien';
import { useMapUIStore } from '../modules/map/useMapUIStore';
import { useWhiteboardStore, type DrawingPath } from '../modules/whiteboard/useWhiteboardStore';
import { useClockStore } from '../store/useClockStore';
import { useCombatStore } from '../modules/combat/useCombatStore';
import { WindowTransport, type WindowMessage, type SenderRole } from './windowTransport';
import { estObjet } from '../modules/remote/actions/contratsSessionDistante';
import { lireMessageEntreFenetres, type CarteEntreFenetres, type DiffusionEntreFenetres, type MiseAJourEntreFenetres } from './contratsEntreFenetres';
import type { TableauDuHub } from '../modules/remote/types/donneesDuHub';
import { lectureDuCalendrierPourLesJoueurs } from '../modules/clock/logic/lectureDuCalendrier';

/** Types qu'une fenêtre secondaire peut émettre avant d'avoir reçu l'état partagé. */
const GATE_EXEMPT_TYPES = new Set(['map:lock', 'map:unlock', 'hub:ready']);

/** Durée de vie d'un verrou de jeton : une fenêtre disparue ne le retient pas. */
const LOCK_TTL_MS = 5000;

/**
 * Retire la cible de projection d'un payload reçu d'une fenêtre secondaire.
 *
 * Exporté pour être testé directement : c'est une garde de correction, et une
 * garde qu'on ne peut pas exercer se retire toute seule au fil du temps.
 */
export function stripProjectionTarget<T extends object>(payload: T): Omit<T, 'projectionTarget'>;
export function stripProjectionTarget(payload: unknown): unknown;
export function stripProjectionTarget(payload: unknown): unknown {
    if (!estObjet(payload)) return payload;
    if (!('projectionTarget' in payload)) return payload;

    // Copie : le payload reçu peut être partagé avec d'autres destinataires.
    const copy = { ...payload };
    delete copy.projectionTarget;
    return copy;
}

/**
 * **Ce que le meneur prend d'une fenêtre secondaire : ses pings et ses jetons déplacés,
 * rien d'autre** (§ 352, T2, 13/12/2026 — décision de David : « Liste blanche »).
 *
 * Le reste d'un message du Player Hub ou du projecteur est sa copie de ce que le meneur lui a
 * envoyé, peut-être en retard. On en retirait champ par champ — la cible (25/09/2026), le
 * moniteur, le décalage de la grille (§ 349, T13), la règle (T18) — et chaque nouveau champ
 * oublié revenait en écho : la couleur de la grille changée par le meneur reprenait l'ancienne
 * après le ping d'un joueur, et la carte, le brouillard, la météo, le son pouvaient en faire
 * autant. Le report des positions sur les jetons du meneur et des pings sur les siens se fait
 * ensuite, dans `applyRemoteUpdate`.
 */
export function ceQueLeMeneurPrendDUneFenetre(payload: CarteEntreFenetres): CarteEntreFenetres {
    const pris: CarteEntreFenetres = {};
    if (payload.projectedPings !== undefined) pris.projectedPings = payload.projectedPings;
    if (payload.projectedTokens !== undefined) pris.projectedTokens = payload.projectedTokens;
    return pris;
}

/**
 * Service de synchronisation entre les fenêtres locales (MJ, Player Hub, projecteur).
 *
 * Le transport lui-même est délégué à `WindowTransport`, qui aiguille chaque type
 * de message soit vers le `BroadcastChannel` historique, soit vers le relais du
 * process principal. La bascule se fait flux par flux ; la liste des flux déjà
 * passés vit dans `RELAYED_TYPES`.
 */
class CrossWindowEventService {
    private transport: WindowTransport;
    private isMainInstance: boolean = false;
    private instanceId: string = Math.random().toString(36).substring(2, 9);
    private isApplyingRemoteUpdate: boolean = false;
    private tokenLocks: Map<string, { ownerId: string, timestamp: number }> = new Map();
    private lockListeners = new Set<() => void>();
    private locksVersion = 0;
    private lockExpiryTimer: ReturnType<typeof setTimeout> | null = null;
    private throttleTimer: ReturnType<typeof setTimeout> | null = null;
    /**
     * Un minuteur par flux, et non un seul partagé.
     *
     * Avec un minuteur unique, une rafale de dessin annulait la rediffusion de
     * la carte en attente, et réciproquement : le flux le plus bavard faisait
     * taire l'autre.
     */
    private mapRelayTimer: ReturnType<typeof setTimeout> | null = null;
    private whiteboardRelayTimer: ReturnType<typeof setTimeout> | null = null;
    /*
      § 352, T3 (13/12/2026) : les pings et les jetons qu'une fenêtre secondaire connaît déjà
      — envoyés par elle, ou reçus du meneur. Seuls ceux qui en diffèrent sont son fait à elle,
      et repartent. Champs de la classe depuis le 18/12 : `applyRemoteUpdate` les lit pour ne
      pas effacer un geste pas encore parti (`changementsNonEnvoyes.ts`).
    */
    private pingsConnus: MapPing[] = useMapStore.getState().projectedPings;
    private jetonsConnus: MapToken[] = useMapStore.getState().projectedTokens;
    /**
     * Une fenêtre secondaire a-t-elle déjà reçu l'état partagé ?
     *
     * Avant cela, son store ne contient que sa valeur initiale ou ce que sa
     * réhydratation lui a rendu — un tableau vide, une projection à `null`. Or
     * toute écriture dans le store déclenche une diffusion, et le maître adopte
     * ce qu'une fenêtre secondaire lui envoie. Une fenêtre qui s'ouvre effaçait
     * donc l'état de celle qui faisait autorité.
     *
     * Tant que ce drapeau est faux, la fenêtre écoute sans émettre. `notifyReady`
     * n'est pas concerné — c'est justement ce qui déclenche la réponse du maître,
     * donc il n'y a pas d'inter-blocage possible.
     */
    private hasReceivedSharedState: boolean = false;
    /**
     * Dernière valeur de `paths` réellement partie sur le réseau.
     *
     * Le tableau blanc rediffusait l'intégralité de ses tracés à chaque mise à
     * jour — 106 Ko à quarante tracés, vingt fois par seconde pendant qu'on
     * dessine, et à la cadence de la souris avec l'outil laser, que
     * l'étranglement ne freine pas. Or `paths` ne change presque jamais dans ces
     * mises à jour-là : ce qui bouge est `activePath` ou `laserPointer`.
     *
     * La comparaison est par **référence**, ce que Zustand rend fiable : toute
     * mutation de `paths` produit un nouveau tableau, et une mise à jour qui n'y
     * touche pas conserve le même. C'est la technique déjà employée par le flux
     * carte pour ses champs lourds.
     *
     * Omettre le champ est sûr parce que le destinataire **fusionne**
     * (`{ ...prev, ...payload }`) : sans `paths`, il garde le sien.
     *
     * Le sens de l'erreur est sûr : on peut renvoyer des tracés déjà connus,
     * jamais en omettre qui manqueraient. D'où la mise à jour **après** la
     * diffusion, et seulement si elle a eu lieu.
     */
    private lastBroadcastPaths: DrawingPath[] | null = null;

    constructor() {
        this.transport = new WindowTransport(
            'gmos-cross-window-sync',
            (message, senderRole) => this.handleMessage(message, senderRole),
        );
    }

    /**
     * Initialize the service and determine if this window should broadcast or just listen.
     */
    public init(isMain: boolean) {
        this.isMainInstance = isMain;
        console.log(`[CrossWindowSync] [${this.instanceId}] Initialized as ${isMain ? 'MASTER' : 'SLAVE'}`);

        // Everyone subscribes to their local store to broadcast changes
        // This ensures bidirectional real-time sync across windows on the same machine.
        this.setupSubscribers();
    }

    private handleMessage(recu: WindowMessage, senderRole?: SenderRole) {
        const message = lireMessageEntreFenetres(recu);
        if (!message) return;
        const { type, senderId } = message;

        // Ignore messages from ourselves.
        // Le relais du process principal ne renvoie déjà rien à l'émetteur ;
        // ce filtre reste nécessaire au BroadcastChannel, qui, lui, ne fait
        // aucune distinction.
        if (senderId === this.instanceId) return;

        // Handle locks (Always)
        if (type === 'map:lock') {
            this.tokenLocks.set(message.payload.tokenId, { ownerId: senderId, timestamp: Date.now() });
            this.notifyLocksChanged();
            return;
        } else if (type === 'map:unlock') {
            this.tokenLocks.delete(message.payload.tokenId);
            this.notifyLocksChanged();
            return;
        }

        if (this.isMainInstance) {
            // Main instance handles client-initiated events
            switch (type) {
                case 'hub:ready':
                    this.broadcastFullState();
                    break;
                case 'map':
                    /*
                      ⛔ **La cible de projection de la carte appartient au MJ —
                      la même règle que le tableau, ci-dessous, posée ici le
                      2026-09-25 seulement.**

                      Une fenêtre secondaire envoie des pings et des jetons
                      déplacés, et c'est légitime ; mais chacune de ses mises à
                      jour porte aussi SA copie de `projectionTarget`, qui peut
                      être en retard sur celle du MJ. L'adopter éteignait la
                      projection : un moment de storyboard projetait sa carte sur
                      le Player Hub, et **24 ms plus tard** le MJ reprenait le
                      `null` d'une fenêtre secondaire et le rediffusait à tous.
                      David : *« la carte apparaît une seconde puis disparaît »*.
                      Établi par une trace posée dans chaque fenêtre.

                      *Le tableau avait payé ce défaut et reçu sa garde ; la
                      carte, voisine de trois lignes, ne l'avait pas reçue.*
                    */
                    this.applyRemoteUpdate({ ...message,
                        payload: senderRole === 'gm' ? message.payload : ceQueLeMeneurPrendDUneFenetre(message.payload),
                    });
                    // Le payload brut d'une fenêtre secondaire n'atteint plus les
                    // autres : le relais ne le livre qu'au MJ (voir
                    // electron/relayPolicy.ts, `relayAudience`). C'est donc à lui
                    // de rediffuser la version qui fait autorité — et seulement
                    // le flux concerné.
                    //
                    // Revue du 13/12 (§ 352) : seulement pings et jetons, les deux seules
                    // choses qu'une fenêtre peut avoir changées. Renvoyer `broadcastMapState()`
                    // faisait repartir vers toutes les fenêtres, après chaque ping, la carte
                    // entière et l'image du brouillard (plusieurs centaines de kilooctets).
                    if (this.mapRelayTimer) clearTimeout(this.mapRelayTimer);
                    this.mapRelayTimer = setTimeout(() => {
                        const carte = useMapStore.getState();
                        this.broadcast('map', { projectedPings: carte.projectedPings, projectedTokens: carte.projectedTokens });
                    }, 50);
                    break;
                case 'whiteboard':
                    // La cible de projection appartient au MJ : elle est décidée
                    // dans WhiteboardProjectionModal, qui ne vit que dans cette
                    // fenêtre. Une fenêtre secondaire n'en est jamais la source
                    // légitime, mais elle en diffuse une copie dans chacune de ses
                    // mises à jour — et sa valeur au démarrage est `null`, avant
                    // toute synchronisation.
                    //
                    // L'adopter éteignait la projection : le maître prenait le
                    // `null` du hub, puis le rediffusait à tout le monde. La panne
                    // n'apparaissait que selon l'ordre d'arrivée des messages, ce
                    // qui l'a rendue invisible jusqu'à ce que le passage du flux
                    // par le process principal change cet ordre.
                    //
                    // Le rôle vient du relais, pas du message : l'émetteur ne peut
                    // pas se déclarer MJ pour échapper au retrait. Hors Electron il
                    // n'y a personne pour l'attester — l'absence de rôle est donc
                    // traitée comme le cas le moins fiable.
                    this.applyRemoteUpdate({ ...message,
                        payload: senderRole === 'gm' ? message.payload : stripProjectionTarget(message.payload),
                    });
                    // Seul le tableau a changé. Rediffuser la carte au passage
                    // renvoyait `projectedFogDataUrl` — un PNG en base64 de
                    // plusieurs centaines de kilooctets — à chaque rafale de
                    // dessin d'un joueur.
                    if (this.whiteboardRelayTimer) clearTimeout(this.whiteboardRelayTimer);
                    this.whiteboardRelayTimer = setTimeout(() => {
                        this.broadcastWhiteboardState();
                    }, 50);
                    break;
            }
        } else if (message.type === 'map' || message.type === 'whiteboard' || message.type === 'combat' || message.type === 'clock') {
            // Slaves handle state updates
            this.applyRemoteUpdate(message);
        }
    }

    /**
     * Request exclusive control over a token.
     * Returns true if lock granted, false if someone else has it.
     */
    public requestLock(tokenId: string): boolean {
        const existingLock = this.tokenLocks.get(tokenId);
        if (existingLock && existingLock.ownerId !== this.instanceId) {
            // Lock held by someone else, check if expired (5s timeout)
            if (Date.now() - existingLock.timestamp < 5000) {
                console.warn(`[CrossWindowSync] Token ${tokenId} is locked by ${existingLock.ownerId}`);
                return false;
            }
        }
        
        // Take lock
        this.tokenLocks.set(tokenId, { ownerId: this.instanceId, timestamp: Date.now() });
        this.notifyLocksChanged();
        this.broadcast('map:lock', { tokenId });
        return true;
    }

    /**
     * Release control over a token.
     */
    public releaseLock(tokenId: string) {
        this.tokenLocks.delete(tokenId);
        this.notifyLocksChanged();
        this.broadcast('map:unlock', { tokenId });
    }

    /**
     * Check if a token is currently controlled by another window.
     */
    public isTokenLocked(tokenId: string): boolean {
        const lock = this.tokenLocks.get(tokenId);
        return !!(lock && lock.ownerId !== this.instanceId && (Date.now() - lock.timestamp < LOCK_TTL_MS));
    }

    /**
     * S'abonner aux changements de verrous.
     *
     * `isTokenLocked` était lu pendant le rendu sans que rien n'y soit abonné :
     * un verrou pris ou relâché ailleurs ne provoquait aucun re-rendu, et le
     * jeton restait affiché comme saisissable jusqu'au rendu suivant, quelle
     * qu'en soit la cause. La protection elle-même tenait — `requestLock`
     * refuse —, mais l'écran mentait.
     *
     * L'expiration compte autant que les messages : un verrou meurt au bout de
     * cinq secondes sans que personne n'émette quoi que ce soit. `notifyLocksChanged`
     * programme donc aussi le réveil correspondant.
     */
    public subscribeLocks(listener: () => void): () => void {
        this.lockListeners.add(listener);
        return () => { this.lockListeners.delete(listener); };
    }

    /** Compteur de version des verrous, pour `useSyncExternalStore`. */
    public getLocksVersion(): number {
        return this.locksVersion;
    }

    private notifyLocksChanged() {
        this.locksVersion += 1;
        this.lockListeners.forEach(listener => listener());

        // Le prochain changement peut n'être qu'une expiration, que personne
        // n'annoncera. On se réveille juste après la plus proche.
        if (this.lockExpiryTimer) clearTimeout(this.lockExpiryTimer);

        const now = Date.now();
        const deadlines = [...this.tokenLocks.values()]
            .map(lock => lock.timestamp + LOCK_TTL_MS - now)
            .filter(delay => delay > 0);

        if (deadlines.length === 0) return;

        this.lockExpiryTimer = setTimeout(
            () => this.notifyLocksChanged(),
            Math.min(...deadlines) + 50,
        );
    }

    /**
     * **Les pings d'une fenêtre secondaire s'ajoutent à ceux du meneur** — § 1 bis du 13/12, trouvé
     * à la revue du § 352. Le meneur remplaçait ses pings par la liste de la fenêtre : un ping du
     * meneur qui n'était pas encore arrivé au projecteur disparaissait quand un joueur pinguait.
     *
     * On réunit donc les deux listes par identifiant. Mais un ping n'est retiré que par la fenêtre
     * qui l'a créé, et son retrait arrive au meneur comme une liste où il manque : réunir sans
     * plus le garderait pour toujours. D'où deux règles, sur l'horloge commune (toutes les fenêtres
     * tournent sur la même machine) : un ping qui a passé `DUREE_D_UN_PING` est écarté, et le
     * meneur programme lui-même le retrait de chaque ping reçu — il s'éteint même si sa fenêtre se
     * ferme avant.
     */
    private reunirLesPings(...lues: Array<MapPing[] | undefined>): MapPing[] {
        const listes = lues.map(liste => liste ?? []);
        const maintenant = Date.now();
        const connus = new Set([...listes[0], ...listes[1]].map(p => p.id));
        const parIdentifiant = new Map<string, MapPing>();
        for (const ping of listes.flat()) {
            const reste = DUREE_D_UN_PING - (maintenant - ping.createdAt);
            if (reste <= 0) continue;
            if (!parIdentifiant.has(ping.id) && !connus.has(ping.id)) {
                setTimeout(() => useMapStore.getState().removePing(ping.id), reste);
            }
            parIdentifiant.set(ping.id, ping);
        }
        return [...parIdentifiant.values()];
    }

    private applyRemoteUpdate(message: MiseAJourEntreFenetres) {
        this.hasReceivedSharedState = true;
        this.isApplyingRemoteUpdate = true;
        try {
            switch (message.type) {
                case 'map':
                    {
                        // La charge peut être partagée avec un autre destinataire.
                        // Les fusions locales se font sur une copie, même si un
                        // jeton est saisi ou si le MJ remonte sa position source.
                        const payload = { ...message.payload };
                        const ui = useMapUIStore.getState();
                        const store = useMapStore.getState();
                        
                        // Protective merge: don't let remote updates override tokens currently being dragged locally
                        if (ui.isDraggingToken && ui.selectedTokenId) {
                            const currentProjected = store.projectedTokens;
                            const currentTokens = store.tokens;
                            
                            if (payload.projectedTokens) {
                                payload.projectedTokens = payload.projectedTokens.map((t) => {
                                    if (t.id === ui.selectedTokenId) {
                                        const localToken = currentProjected.find(lt => lt.id === t.id);
                                        return localToken ? { ...t, x: localToken.x, y: localToken.y } : t;
                                    }
                                    return t;
                                });
                            }

                            if (payload.tokens) {
                                payload.tokens = payload.tokens.map((t) => {
                                    if (t.id === ui.selectedTokenId) {
                                        const localToken = currentTokens.find(lt => lt.id === t.id);
                                        return localToken ? { ...t, x: localToken.x, y: localToken.y } : t;
                                    }
                                    return t;
                                });
                            }
                        }

                        /*
                          18/12/2026 (§ 1 bis) : une fenêtre secondaire garde, par-dessus ce que le
                          meneur lui renvoie, le geste qu'elle n'a pas encore envoyé (délai de 33 ms) ;
                          elle « connaît » la liste reçue, pas le mélange, et le geste partira donc à
                          la fin du délai. Seulement ce que le message porte : un message qui ne porte
                          que la grille ne fait rien connaître (revue du 13/12).
                        */
                        if (!this.isMainInstance) {
                            const recus = message.payload;
                            if (payload.projectedTokens && store.projectedTokens !== this.jetonsConnus) {
                                payload.projectedTokens = jetonsAvecLesGestesNonEnvoyes(
                                    payload.projectedTokens, store.projectedTokens, this.jetonsConnus);
                            }
                            if (payload.projectedPings && store.projectedPings !== this.pingsConnus) {
                                payload.projectedPings = pingsAvecLesGestesNonEnvoyes(
                                    payload.projectedPings, store.projectedPings, this.pingsConnus);
                            }
                            if (recus.projectedTokens) this.jetonsConnus = recus.projectedTokens;
                            if (recus.projectedPings) this.pingsConnus = recus.projectedPings;
                        }

                        // Special case: Master receives token positions from a slave window.
                        // We sync the positions into master's `tokens` array (source of truth)
                        // so the GM map stays up to date with slave-driven movements.
                        // NOTE: We do NOT add tokens/pings to the payload here, because this
                        // payload is only applied locally on Master. The relay to other slaves
                        // is done by the `mapRelayTimer` (pings and tokens only, 13/12), which
                        // reads from the already-updated store.
                        if (this.isMainInstance) {
                            const projectedTokens = payload.projectedTokens;
                            if (projectedTokens) {
                                const currentTokens = store.tokens;
                                const updatedTokens = currentTokens.map(ct => {
                                    const incoming = projectedTokens.find(pt => pt.id === ct.id);
                                    return incoming ? { ...ct, x: incoming.x, y: incoming.y } : ct;
                                });
                                payload.tokens = updatedTokens;
                            }

                            if (payload.projectedPings) {
                                const pings = this.reunirLesPings(store.pings, store.projectedPings, payload.projectedPings);
                                payload.projectedPings = pings;
                                payload.pings = pings;
                            }
                        }

                        useMapStore.setState(payload);
                    }
                    break;
                case 'whiteboard':
                    useWhiteboardStore.setState(message.payload);
                    break;
                case 'combat':
                    useCombatStore.setState(message.payload);
                    break;
                case 'clock':
                    useClockStore.setState(message.payload);
                    break;
            }
        } finally {
            this.isApplyingRemoteUpdate = false;
        }
    }

    public isSyncing() {
        return this.isApplyingRemoteUpdate;
    }

    private setupSubscribers() {
        /*
          § 352, T1 (13/12/2026) : les zones de danger projetées se comparent par leur contenu.
          `syncToPlayers` les recopie (`[...state.dangerZones]`) à chaque réglage du meneur ; une
          comparaison par référence les renverrait avec chaque couleur de grille ou chaque volume.
          Les zones elles-mêmes gardent leur référence tant qu'elles ne changent pas.
        */
        const zonesChangees = (a: readonly unknown[] | undefined, b: readonly unknown[] | undefined) =>
            a !== b && (!a || !b || a.length !== b.length || a.some((zone, i) => zone !== b[i]));

        // Subscribe to store changes and broadcast them
        let prevState = useMapStore.getState();
        let lastMapBroadcast = 0;
        const MAP_THROTTLE = 33; // 30 FPS - Better balance between smoothness and CPU load
        /*
          § 352, T3 (13/12/2026) : `pingsConnus` et `jetonsConnus` (champs de la classe). `prevState`,
          lui, ne suit pas ce que la fenêtre reçoit : comparée à lui, la fenêtre renvoyait au meneur,
          à son premier ping, tout ce qu'il lui avait envoyé.
        */
        this.pingsConnus = prevState.projectedPings;
        this.jetonsConnus = prevState.projectedTokens;

        useMapStore.subscribe((state) => {
            // CRITICAL: Avoid infinite loops by not re-broadcasting remote updates
            if (this.isApplyingRemoteUpdate) {
                /*
                  Ce que la fenêtre « connaît » se tient dans `applyRemoteUpdate` depuis le 18/12 :
                  c'est la liste REÇUE du meneur, pas l'état qui en sort, qui peut garder un geste
                  pas encore parti (`changementsNonEnvoyes.ts`).
                */
                return;
            }

            // Optimization: The isApplyingRemoteUpdate flag already prevents echoes.
            // Any state change that reaches here (isApplyingRemoteUpdate === false) 
            // is guaranteed to be a local interaction and should be broadcasted.
            // Only broadcast projection changes to avoid flooding
            const now = Date.now();
            const isProjectionChange = 
                state.projectedMapUrl !== prevState.projectedMapUrl || 
                state.projectionTarget !== prevState.projectionTarget ||
                state.ecranDeLaCarte !== prevState.ecranDeLaCarte;
            
            // We use a timeout to guarantee that the last throttled state is eventually broadcasted
            if (this.throttleTimer) {
                clearTimeout(this.throttleTimer);
                this.throttleTimer = null;
            }

            const processBroadcast = () => {
                /*
                  § 352, T3 (C9) : une fenêtre secondaire n'a que deux choses à dire au meneur —
                  ses pings et les jetons déplacés dans sa vue projetée. Le meneur ne prend rien
                  d'autre d'elle (`ceQueLeMeneurPrendDUneFenetre`) : le reste ne ferait que peser.
                */
                if (!this.isMainInstance) {
                    /*
                      Revue du 13/12 : l'état d'à présent, pas celui du geste. Différé de 33 ms,
                      l'envoi portait les jetons d'avant une mise à jour du meneur arrivée entre-
                      temps, et le meneur reprenait leurs anciennes positions. Et rien n'est
                      « connu » tant que l'envoi n'est pas parti (refusé avant l'état partagé).
                    */
                    const actuel = useMapStore.getState();
                    const payload: CarteEntreFenetres = {};
                    if (actuel.projectedPings !== this.pingsConnus) payload.projectedPings = actuel.projectedPings;
                    if (actuel.projectedTokens !== this.jetonsConnus) payload.projectedTokens = actuel.projectedTokens;
                    prevState = actuel;
                    if (Object.keys(payload).length > 0 && this.broadcast('map', payload)) {
                        lastMapBroadcast = Date.now();
                        this.pingsConnus = actuel.projectedPings;
                        this.jetonsConnus = actuel.projectedTokens;
                    }
                    return;
                }

                const hasSignificantChanges = 
                    state.projectedMapUrl !== prevState.projectedMapUrl || 
                    state.projectedTokens !== prevState.projectedTokens ||
                    state.projectedPings !== prevState.projectedPings ||
                    state.projectionTarget !== prevState.projectionTarget ||
                    state.ecranDeLaCarte !== prevState.ecranDeLaCarte ||
                    state.projectedWeatherType !== prevState.projectedWeatherType ||
                    state.projectedWeatherIntensity !== prevState.projectedWeatherIntensity ||
                    state.projectedTimeOfDay !== prevState.projectedTimeOfDay ||
                    state.projectedIsGridEnabled !== prevState.projectedIsGridEnabled ||
                    state.projectedGridSize !== prevState.projectedGridSize ||
                    state.projectedGridDecalage !== prevState.projectedGridDecalage ||
                    // § 352, T1 : couleur, opacité, volume et zones partent seuls.
                    state.projectedGridColor !== prevState.projectedGridColor ||
                    state.projectedGridOpacity !== prevState.projectedGridOpacity ||
                    state.projectedMapVolume !== prevState.projectedMapVolume ||
                    zonesChangees(state.projectedDangerZones, prevState.projectedDangerZones) ||
                    state.projectedMesure !== prevState.projectedMesure ||
                    state.projectedMagicEffects !== prevState.projectedMagicEffects ||
                    state.projectedFogDataUrl !== prevState.projectedFogDataUrl ||
                    state.projectedIsMapMuted !== prevState.projectedIsMapMuted;

                if (hasSignificantChanges) {
                    lastMapBroadcast = Date.now();
                    
                    // Lean Payload: Only send what is necessary
                    const payload: CarteEntreFenetres = {
                        projectionTarget: state.projectionTarget,
                        /* Le moniteur voyage avec la cible : sans lui, `'monitor'`
                           allumait la carte dans toutes les fenêtres (2026-09-25). */
                        ecranDeLaCarte: state.ecranDeLaCarte,
                    };

                    // 1. Tokens, Pings, Magic Effects (Frequent but light)
                    if (state.projectedTokens !== prevState.projectedTokens) {
                        payload.projectedTokens = state.projectedTokens;
                    }
                    if (state.projectedPings !== prevState.projectedPings) {
                        payload.projectedPings = state.projectedPings;
                    }
                    if (state.projectedMagicEffects !== prevState.projectedMagicEffects) {
                        payload.projectedMagicEffects = state.projectedMagicEffects;
                    }

                    // 2. Heavy Data (Only on change)
                    if (state.projectedMapUrl !== prevState.projectedMapUrl) {
                        payload.projectedMapUrl = state.projectedMapUrl;
                        payload.projectedIsVideo = state.projectedIsVideo;
                        payload.projectedMapWidth = state.projectedMapWidth;
                        payload.projectedMapHeight = state.projectedMapHeight;
                    }
                    
                    if (state.projectedFogDataUrl !== prevState.projectedFogDataUrl) {
                        payload.projectedFogDataUrl = state.projectedFogDataUrl;
                    }

                    // 3. Environment & Ambiance
                    if (state.projectedWeatherType !== prevState.projectedWeatherType || 
                        state.projectedWeatherIntensity !== prevState.projectedWeatherIntensity) {
                        payload.projectedWeatherType = state.projectedWeatherType;
                        payload.projectedWeatherIntensity = state.projectedWeatherIntensity;
                    }
                    if (state.projectedTimeOfDay !== prevState.projectedTimeOfDay) {
                        payload.projectedTimeOfDay = state.projectedTimeOfDay;
                    }

                    // 4. Grid and Settings (Stable)
                    if (state.projectedIsGridEnabled !== prevState.projectedIsGridEnabled || 
                        state.projectedGridSize !== prevState.projectedGridSize ||
                        state.projectedGridDecalage !== prevState.projectedGridDecalage ||
                        state.projectedGridColor !== prevState.projectedGridColor ||
                        state.projectedGridOpacity !== prevState.projectedGridOpacity) {
                        payload.projectedIsGridEnabled = state.projectedIsGridEnabled;
                        payload.projectedGridSize = state.projectedGridSize;
                        payload.projectedGridDecalage = state.projectedGridDecalage;
                        payload.projectedGridColor = state.projectedGridColor;
                        payload.projectedGridOpacity = state.projectedGridOpacity;
                    }

                    // 5. La règle et les cercles du meneur (T18) : légers, et seulement quand ils changent.
                    if (state.projectedMesure !== prevState.projectedMesure) {
                        payload.projectedMesure = state.projectedMesure;
                    }

                    if (state.projectedIsMapMuted !== prevState.projectedIsMapMuted ||
                        state.projectedMapVolume !== prevState.projectedMapVolume) {
                        payload.projectedIsMapMuted = state.projectedIsMapMuted;
                        payload.projectedMapVolume = state.projectedMapVolume;
                    }

                    // 6. Les zones de danger, dessinées au projecteur (§ 352, T1).
                    if (zonesChangees(state.projectedDangerZones, prevState.projectedDangerZones)) {
                        payload.projectedDangerZones = state.projectedDangerZones;
                    }

                    this.broadcast('map', payload);
                    prevState = state; // ONLY update prevState when we successfully broadcast!
                } else {
                    prevState = state; // Update even if no significant changes so we don't accumulate junk
                }
            };

            // Major changes (URL/Target) bypass throttle. Minor (Tokens/Pings) are throttled.
            if (isProjectionChange || (now - lastMapBroadcast > MAP_THROTTLE)) {
                processBroadcast();
            } else {
                // Schedule a flush so we don't drop the final state of a rapid sequence
                this.throttleTimer = setTimeout(() => {
                    processBroadcast();
                }, MAP_THROTTLE);
            }
        });

        let lastWhiteboardBroadcast = 0;
        const WB_THROTTLE = 50;

        useWhiteboardStore.subscribe((state) => {
            if (this.isApplyingRemoteUpdate) return;
            const now = Date.now();
            const isDrawingEnd = state.activePath === null;
            if (!isDrawingEnd && (now - lastWhiteboardBroadcast < WB_THROTTLE)) return;

            lastWhiteboardBroadcast = now;

            const payload: TableauDuHub = {
                activePath: state.activePath,
                laserPointer: state.laserPointer,
                activeDrawerId: state.activeDrawerId,
                version: state.version,
                projectionTarget: state.projectionTarget
            };

            // Les tracés ne repartent que s'ils ont changé. Voir lastBroadcastPaths.
            const pathsChanged = state.paths !== this.lastBroadcastPaths;
            if (pathsChanged) payload.paths = state.paths;

            if (this.broadcast('whiteboard', payload) && pathsChanged) {
                this.lastBroadcastPaths = state.paths;
            }
        });

        useCombatStore.subscribe((state) => {
            if (this.isApplyingRemoteUpdate) return;
            this.broadcast('combat', {
                combatants: state.combatants,
                currentTurnIdx: state.currentTurnIdx,
                round: state.round,
                isCombatProjected: state.isCombatProjected
            });
        });

        useClockStore.subscribe((state) => {
            if (this.isApplyingRemoteUpdate) return;
            this.broadcast('clock', {
                timestamp: state.timestamp,
                mode: state.mode,
                theme: state.theme,
                tensions: state.tensions,
                timerRemaining: state.timerRemaining,
                timerIsRunning: state.timerIsRunning,
                timerLabel: state.timerLabel,
                timerDuration: state.timerDuration,
                horlogeVueParLesJoueurs: state.horlogeVueParLesJoueurs,
                minuteurVuParLesJoueurs: state.minuteurVuParLesJoueurs,
                /* § 331, T9 : le Player Hub dessine l'instrument que voit le meneur. */
                instruments: state.instruments,
                familleDeLaCampagne: state.familleDeLaCampagne,
                disqueDesAspects: state.disqueDesAspects,
                /*
                  § 351, T5 (13/12/2026) : le Player Hub relit Clock-OS à son ouverture seulement ;
                  un calendrier changé ensuite ne lui parvenait pas. La date du monde, lue ici,
                  part avec l'horloge — **depuis la fenêtre du meneur seulement** : une fenêtre
                  secondaire la lirait avec son calendrier périmé. `null` efface la précédente.
                */
                ...(this.isMainInstance ? { dateDuCalendrier: lectureDuCalendrierPourLesJoueurs(state) } : {}),
            });
        });
    }

    /**
     * Broadcast an event to other windows.
     *
     * @returns `false` si la garde de démarrage a retenu le message. L'appelant
     * qui tient une trace de ce qu'il a déjà envoyé — le flux du tableau blanc —
     * doit le savoir : sinon il croirait avoir diffusé des tracés restés sur place.
     */
    public broadcast(...message: DiffusionEntreFenetres): boolean {
        const [type, payload] = message;
        // Une fenêtre secondaire qui n'a pas encore reçu l'état partagé n'a rien
        // à dire : ce qu'elle diffuserait viendrait de sa valeur initiale ou de
        // sa réhydratation, et écraserait la fenêtre qui fait autorité.
        //
        // Les verrous en sont exemptés : ils ne portent pas d'état partagé, donc
        // ne peuvent rien écraser, et les retenir laisserait un jeton saisissable
        // deux fois pendant les premières secondes d'une fenêtre.
        if (!this.isMainInstance && !this.hasReceivedSharedState && !GATE_EXEMPT_TYPES.has(type)) return false;

        this.transport.publish({ type, payload:type==='combat'?caviarderObjectifsAlien(payload):payload, senderId: this.instanceId });
        return true;
    }

    /**
     * Tout l'état partagé. Réservé à l'arrivée d'une fenêtre — `hub:ready` —,
     * qui n'a rien et doit tout recevoir.
     *
     * Ne pas l'employer pour réagir à une mise à jour : le payload carte
     * embarque `projectedFogDataUrl`, un PNG en base64 de plusieurs centaines de
     * kilooctets. Le renvoyer parce qu'un joueur a tracé un trait, c'est le
     * cachet d'aspirine dont l'étape 6 bis avait déjà retiré la moitié.
     */
    private broadcastFullState() {
        this.broadcastMapState();
        this.broadcastWhiteboardState();
    }

    /** L'état de la carte tel que le MJ le fait autorité. */
    private broadcastMapState() {
        const map = useMapStore.getState();
        this.broadcast('map', {
            projectionTarget: map.projectionTarget,
            ecranDeLaCarte: map.ecranDeLaCarte,
            projectedMapUrl: map.projectedMapUrl,
            projectedIsVideo: map.projectedIsVideo,
            projectedTokens: map.projectedTokens,
            projectedPings: map.projectedPings,
            projectedFogDataUrl: map.projectedFogDataUrl,
            projectedMapWidth: map.projectedMapWidth,
            projectedMapHeight: map.projectedMapHeight,
            projectedIsGridEnabled: map.projectedIsGridEnabled,
            projectedGridSize: map.projectedGridSize,
            projectedGridDecalage: map.projectedGridDecalage,
            projectedMesure: map.projectedMesure,
            projectedGridColor: map.projectedGridColor,
            projectedGridOpacity: map.projectedGridOpacity,
            projectedIsMapMuted: map.projectedIsMapMuted,
            projectedMapVolume: map.projectedMapVolume,
            projectedWeatherType: map.projectedWeatherType,
            projectedWeatherIntensity: map.projectedWeatherIntensity,
            projectedTimeOfDay: map.projectedTimeOfDay,
            projectedMagicEffects: map.projectedMagicEffects,
            projectedDangerZones: map.projectedDangerZones
        });
    }

    /**
     * L'état du tableau tel que le MJ le fait autorité.
     *
     * Les tracés partent sans la retenue de l'abonné : c'est le chemin de
     * resynchronisation, et son destinataire est justement une fenêtre qui n'a
     * rien à fusionner. En prendre note évite au passage un renvoi redondant à
     * la prochaine mise à jour.
     */
    private broadcastWhiteboardState() {
        const wb = useWhiteboardStore.getState();
        if (this.broadcast('whiteboard', {
            paths: wb.paths,
            activePath: wb.activePath,
            laserPointer: wb.laserPointer,
            activeDrawerId: wb.activeDrawerId,
            version: wb.version,
            projectionTarget: wb.projectionTarget
        })) {
            this.lastBroadcastPaths = wb.paths;
        }
    }

    /**
     * Notify that this hub is ready to receive data.
     */
    public notifyReady() {
        if (this.isMainInstance) return;
        this.transport.publish({ type: 'hub:ready', senderId: this.instanceId });
    }
}

export const crossWindowSync = new CrossWindowEventService();
