import { useEffect, useState, useCallback, useRef, useMemo, useSyncExternalStore } from 'react';
import { lireRepriseDesModules, enregistrerRepriseDesModules } from '../../modulesDuJeu/reprise';
import { CanalDesModulesJoueur } from '../../modulesDuJeu/canalJoueur';
import { useModulesDuJeuJoueur } from '../../modulesDuJeu/magasins';
import { portDeSynchronisation } from '../../../utils/portsDuRenderer';
import { jaugesVuesParLesJoueurs } from '../../../store/useClockStore';
import { resoudreLInstrument } from '../../clock/instruments/familles';
import type { TensionClock } from '../../../store/useClockStore';
import { openDB } from 'idb';
import { useAffichageDuJet } from '../../dice/useDerouleDuJet';
import { imageApresMessage, papierPeintDeLaCampagne } from '../../../components/hub/fondDuPlayerHub';
import { appliquerApparenceTablettes } from '../../../theme/apparenceTablettes';
import { magasinDuHub as getStore, type EtatsDuHub, type NomDeMagasinDuHub } from '../../../utils/magasinsDuHub';
import { estObjet, estMessageDeSeance } from '../../remote/actions/contratsSessionDistante';
import { lireDonneesDuHub, lireEntiteProjetee, lireRegleDuHub, jetDuMagasin } from '../../remote/lectureDuHub';
import type { ProjectedEntity } from '../../image/types';
import type { RegleDuHub } from '../../remote/types/donneesDuHub';
import { messagePourLeLecteur } from '../../../../electron/destinatairesDesMessages';
import type { SessionMessage } from '../../../types/session.types';

const EMPTY_OBJ = {};
const EMPTY_ARR: never[] = [];

/**
 * L'instant de repli de l'horloge, fige au chargement du module.
 *
 * ATTENTION : il ne peut PAS etre `Date.now()` appele a la lecture.
 * `useSyncExternalStore` compare l'instantane qu'on lui rend, et une valeur
 * neuve a chaque appel le fait boucler sans fin. Une horloge absente n'avance
 * pas : c'est la bonne reponse, pas un pis-aller.
 */
const INSTANT_DE_REPLI = Date.now();

/** Un abonnement qui ne notifie jamais : un magasin absent est un magasin fige. */
const NE_CHANGE_JAMAIS = () => () => {};

/**
 * **Lire un magasin resolu par son nom, a cout de crochets FIXE.**
 *
 * Ce crochet atteint douze magasins par `window` sans importer leurs valeurs. C'est
 * delibere, et `useRessourcesDeTableStore.ts` l'enonce. Mais la version d'avant
 * appelait chaque magasin derriere un ternaire :
 *
 *     const combatants = useCombatStore ? useCombatStore(s => s.combatants) : EMPTY_ARR;
 *
 * ...soit **27 crochets conditionnels**. Le jour ou l'un des huit apparait entre
 * deux rendus, le compte change et React leve « Rendered more hooks than during
 * the previous render » : dans le Player Hub ou sur la tablette, c'est-a-dire
 * devant les joueurs.
 *
 * Ca tenait parce que le graphe d'imports statiques d'`App.tsx` charge les huit
 * avant le premier rendu. *C'etait une coincidence, pas une garantie* : le depot
 * charge deja 32 modules en `lazy()`, et il suffisait qu'un seul devienne
 * l'unique importateur d'un de ces magasins.
 *
 * Ici, `useSyncExternalStore` est appele TOUJOURS, magasin present ou non. Le
 * compte est invariant par construction, et la resolution dynamique reste.
 *
 * Deux conditions a ne pas casser en touchant a ce code :
 *  - `magasin.subscribe` est une reference stable de Zustand. Ecrire une
 *    fonction flechee a sa place ferait se reabonner a chaque rendu ;
 *  - `defaut` doit etre une constante de module (`EMPTY_ARR`, `EMPTY_OBJ`) : un
 *    litteral neuf a chaque rendu relance la boucle decrite plus haut.
 */
function useMagasin<Nom extends NomDeMagasinDuHub, T>(
    // Le sélecteur dicte le type ; le repli ne peut pas l'élargir à un autre domaine.
    nom: Nom, choisir: (etat: EtatsDuHub[Nom]) => T, defaut: NoInfer<T>,
): T {
    const magasin = getStore(nom);
    return useSyncExternalStore(
        magasin?.subscribe ?? NE_CHANGE_JAMAIS,
        () => (magasin ? choisir(magasin.getState()) : defaut),
    );
}

/**
 * Attempts to resolve an m-xxx media ID to a data: URI using the local IndexedDB.
 */
async function resolveMediaToDataUrl(src: string | undefined): Promise<string | undefined> {
    if (!src) return undefined;
    if (!src.startsWith('m-')) return src;
    try {
        const db = await openDB('gmos-media-db');
        const item = await db.get('media', src);
        if (item?.blob) {
            return await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(item.blob as Blob);
            });
        }
    } catch (e) {
        console.error('[useHubSync] Could not resolve m-id:', src, e);
    }
    if (!window.appBridge) {
        const host = window.location.hostname;
        return `http://${host}:${portDeSynchronisation()}/temp/${src}`;
    }
    return undefined;
}

export const useHubSync = () => {
    // ─────────────────────────────────────────────
    // Local State Hooks
    // ─────────────────────────────────────────────
    const [status, setStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');
    const [liveImagePath, setLiveImagePath] = useState<string | null | undefined>(undefined);
    /**
     * **La projection en cours est-elle un film ? — 2026-09-05.**
     *
     * Le Hub reçoit une adresse déjà résolue, sans extension : il ne peut pas le
     * déduire, le meneur le lui dit. Voir [[natureDuMedia]].
     *
     * ⚠️ Il est remis à `false` par chaque projection d'image, et pas seulement
     * posé à `true` par les vidéos : *un drapeau qu'on lève sans jamais le
     * baisser transforme la photographie suivante en cadre noir.*
     */
    const [liveMediaEstUneVideo, setLiveMediaEstUneVideo] = useState(false);
    /**
     * **La vidéo projetée boucle-t-elle ?**
     *
     * ⛔ Il faut qu'elle le dise : *une tablette ne peut pas lire la base du
     * meneur*, donc elle ne peut pas déduire ce réglage. Part à `true` —
     * l'absence vaut boucle, ici comme partout ailleurs.
     */
    const [liveVideoBoucle, setLiveVideoBoucle] = useState(true);
    /**
     * Le niveau que la vidéo projetée doit tenir, dicté par le meneur.
     *
     * Part à 1 : *un silence qu'on ne s'explique pas coûte plus cher qu'un son
     * trop fort.* Le meneur le renvoie à chaque changement de projection.
     */
    const [niveauSonVideo, setNiveauSonVideo] = useState(1);
    const [liveEntity, setLiveEntity] = useState<ProjectedEntity | null>(null);
    const [sessionSummary, setSessionSummary] = useState<string>('');
    const [sharedRule, setSharedRule] = useState<RegleDuHub | null>(null);
    const [latency, setLatency] = useState<number | null>(null);

    const [resolvedFavorites, setResolvedFavorites] = useState<EtatsDuHub['useFavoriteStore']['favorites']>([]);
    const [resolvedNpcs, setResolvedNpcs] = useState<EtatsDuHub['useSessionOSStore']['entities']>([]);
    const [resolvedAtlasMaps, setResolvedAtlasMaps] = useState<EtatsDuHub['useSessionOSStore']['atlasMaps']>([]);

    const socketRef = useRef<WebSocket | null>(null);

    // ─────────────────────────────────────────────
    // Lecture des magasins - voir `useMagasin` : un crochet par ligne, toujours,
    // que le magasin soit charge ou non.
    // ─────────────────────────────────────────────

    // 🛡️ Individual Selectors (Stable)
    const projections = useMagasin('useImageStore', s => s.projections, EMPTY_OBJ);
    
    const timestamp = useMagasin('useClockStore', s => s.timestamp, INSTANT_DE_REPLI);
    const mode = useMagasin('useClockStore', s => s.mode, 'realtime');
    const theme = useMagasin('useClockStore', s => s.theme, 'modern');
    /*
      **Les jauges secrètes ne quittent pas la machine du meneur** (point C1,
      2026-09-04). Ce crochet alimente le Player Hub ET les tablettes : c'est
      l'un des quatre chemins, et on caviarde à la source plutôt qu'à
      l'affichage — *ce qui n'est pas parti ne peut pas être lu.*
    */
    const toutesLesJauges = useMagasin('useClockStore', s => s.tensions, EMPTY_ARR);
    const tensions = useMemo<TensionClock[]>(
        () => jaugesVuesParLesJoueurs<TensionClock>(toutesLesJauges), [toutesLesJauges]);
    /*
      **Chacun sa visibilité** (David, 07/12/2026, § 331 — C16) : l'horloge, le
      minuteur, et chaque jauge par le filtre ci-dessus. L'ancien
      `isClockProjected` cachait les trois d'un coup.
    */
    const horlogeVueParLesJoueurs = useMagasin('useClockStore', s => s.horlogeVueParLesJoueurs, false);
    const minuteurVuParLesJoueurs = useMagasin('useClockStore', s => s.minuteurVuParLesJoueurs, false);
    /* Un minuteur jamais réglé n'a rien à montrer : `00:00` au repos n'est pas une information. */
    const minuteurPose = useMagasin('useClockStore', s => (s.timerDuration ?? 0) > 0, false);
    /*
      **L'instrument, résolu comme chez le meneur** (§ 331, T9) : son choix,
      sinon la famille du jeu, sinon le neutre et son thème historique. Trois
      valeurs simples, pour qu'un message reçu ne fabrique pas un objet neuf à
      chaque lecture.
    */
    const choixDeLHorloge = useMagasin('useClockStore', s => s.instruments?.horloge ?? null, null);
    const choixDuMinuteur = useMagasin('useClockStore', s => s.instruments?.minuteur ?? null, null);
    const familleDeLaCampagne = useMagasin('useClockStore', s => s.familleDeLaCampagne ?? null, null);
    const familleDeLHorloge = resoudreLInstrument({ choix: choixDeLHorloge, familleDuJeu: familleDeLaCampagne, theme }).famille;
    const familleDuMinuteur = resoudreLInstrument({ choix: choixDuMinuteur, familleDuJeu: familleDeLaCampagne, theme }).famille;

    const favorites = useMagasin('useFavoriteStore', s => s.favorites, EMPTY_ARR);
    
    const combatants = useMagasin('useCombatStore', s => s.combatants, EMPTY_ARR);
    const currentTurnIdx = useMagasin('useCombatStore', s => s.currentTurnIdx, 0);
    const round = useMagasin('useCombatStore', s => s.round, 0);
    const isCombatProjected = useMagasin('useCombatStore', s => s.isCombatProjected, false);

    const entities = useMagasin('useSessionOSStore', s => s.entities, EMPTY_ARR);
    const activeCampaignId = useMagasin('useSessionOSStore', s => s.activeCampaignId, null);
    const activeCampaignName = useMagasin('useSessionOSStore', s => s.activeCampaignName, '');
    const wallpaperEnvoye = useMagasin('useSessionOSStore', s => s.activeCampaignWallpaper, null);
    const campaigns = useMagasin('useSessionOSStore', s => s.campaigns, EMPTY_ARR);
    /*
      ⛔ **Le Hub attendait ce qu'il pouvait déduire.** `activeCampaignWallpaper`
      est le seul des deux champs à **ne pas être persisté** : au lancement il
      vaut `null`, et il ne se remplit qu'à l'arrivée d'une synchronisation
      complète. Pendant ce temps l'écran des joueurs restait vide, alors que
      `activeCampaignId` et `campaigns[].wallpaperUrl` étaient déjà sur son
      disque.

      ⭐ *La même vérité était déduite du côté du meneur et attendue du côté du
      Hub.* Voir `papierPeintDeLaCampagne`.
    */
    const activeCampaignWallpaper = papierPeintDeLaCampagne(wallpaperEnvoye, campaigns, activeCampaignId);
    const sessions = useMagasin('useSessionOSStore', s => s.sessions, EMPTY_ARR);
    const transferRequests = useMagasin('useSessionOSStore', s => s.transferRequests, EMPTY_ARR);
    const clues = useMagasin('useSessionOSStore', s => s.clues, EMPTY_ARR);
    const atlasMaps = useMagasin('useSessionOSStore', s => s.atlasMaps, EMPTY_ARR);
    const connectedCharacters = useMagasin('useSessionOSStore', s => s.connectedCharacters, EMPTY_OBJ);

    const deviceId = useMagasin('useClientStore', s => s.deviceId, 'guest');
    const pseudo = useMagasin('useClientStore', s => s.pseudo, '');
    const playerName = useMagasin('useClientStore', s => s.playerName, '');
    const characterId = useMagasin('useClientStore', s => s.characterId, null);
    const isOnboarded = useMagasin('useClientStore', s => s.isOnboarded, false);

    const voiceLevel = useMagasin('useSyncStore', s => s.voiceLevel, 0);
    
    const projectionTrigger = useMagasin('useDiceStore', s => s.projectionTrigger, 0);
    const isDiceProjected = useMagasin('useDiceStore', s => s.isDiceProjected, false);
    const { showDice, signalerLesDesPoses } = useAffichageDuJet(isDiceProjected, projectionTrigger);

    const host = window.location.hostname;
    const port = portDeSynchronisation();

    // ─────────────────────────────────────────────
    // Handlers
    // ─────────────────────────────────────────────
    const applySyncPayload = useCallback((valeur: unknown) => {
        const payload = lireDonneesDuHub(valeur);
        if (!payload) return;
        const { clock, combat, voiceLevel: vLevel, session, notes, dice, map, whiteboard, apparence } = payload;
        if (apparence) appliquerApparenceTablettes(apparence);
        
        const sClock = getStore('useClockStore');
        const sCombat = getStore('useCombatStore');
        const sSync = getStore('useSyncStore');
        const sDice = getStore('useDiceStore');
        const sMap = getStore('useMapStore');
        const sMapUI = getStore('useMapUIStore');
        const sWhiteboard = getStore('useWhiteboardStore');
        const sSession = getStore('useSessionOSStore');
        const sFavorite = getStore('useFavoriteStore');

        if (clock && sClock) sClock.setState(clock);
        if (combat && sCombat) sCombat.setState(combat);
        if (vLevel !== undefined && sSync) sSync.getState().setVoiceLevel(vLevel);
        if (notes?.public !== undefined) setSessionSummary(notes.public);
        if (dice && sDice) {
            const { lastRoll, ...reglages } = dice;
            sDice.setState({ ...reglages, ...(lastRoll !== undefined && {
                lastRoll: lastRoll === null ? null : jetDuMagasin(lastRoll),
            }) });
        }
        
        if (map && sMap) {
            const ui = sMapUI?.getState();
            if (ui?.isDraggingToken && ui?.selectedTokenId && map.projectedTokens) {
                const currentTokens = sMap.getState().projectedTokens || [];
                const incomingTokens = map.projectedTokens;
                const mergedTokens = incomingTokens.map((t) => {
                    if (t.id === ui.selectedTokenId) {
                        const localToken = currentTokens.find(lt => lt.id === t.id);
                        return localToken ? { ...t, x: localToken.x, y: localToken.y } : t;
                    }
                    return t;
                });
                sMap.setState({ ...map, projectedTokens: mergedTokens });
            } else {
                sMap.setState(map);
            }
        }

        if (whiteboard && sWhiteboard) {
            sWhiteboard.setState(whiteboard);
        }

        if (session && sSession) {
            sSession.setState((prev) => {
                const updates: Partial<EtatsDuHub['useSessionOSStore']> = {};
                if (session.sessions !== undefined) updates.sessions = session.sessions;
                if (session.campaigns !== undefined) updates.campaigns = session.campaigns;
                if (session.players !== undefined) updates.players = session.players;
                if (session.clues !== undefined) updates.clues = session.clues;
                if (session.entities !== undefined) updates.entities = session.entities;
                if (session.atlasMaps !== undefined) updates.atlasMaps = session.atlasMaps;
                /*
                  **Envoyés depuis toujours, appliqués par personne.**

                  `useNexusSynchronizer` sérialise `customSheetTemplates` et
                  `customGameDrivers` dans chaque diffusion — le MJ paie donc le
                  coût de les envoyer —, et cette fonction les jetait. La
                  tablette n'avait que `DEFAULT_SHEET_TEMPLATES` : toute fiche
                  de personnage y retombait sur « Generic » et ses champs
                  `stat1`, `stat2`, `info1`, quel que soit le jeu.

                  Rien ne le signalait, parce que `resolveSheetTemplate` a un
                  repli parfaitement légitime — c'est encore la même famille :
                  quelque chose qui échoue sans le dire, sous couvert d'une
                  valeur par défaut plausible.
                */
                if (session.customSheetTemplates !== undefined) updates.customSheetTemplates = session.customSheetTemplates;
                if (session.customGameDrivers !== undefined) updates.customGameDrivers = session.customGameDrivers;
                /*
                  **Les cartes tenues en main, et les manifestes qui les
                  dessinent.** Envoyés depuis le 2026-08-30, et il faut les
                  appliquer : le MJ paierait sinon le coût de les diffuser pour
                  que la tablette les jette — c'est exactement ce qui est arrivé
                  aux gabarits de fiche, et rien ne l'avait signalé.

                  Les indices des cartes face cachée ne sont pas dans la charge :
                  `mainsPourLaTable` les retire à la source.
                */
                if (session.decks !== undefined) updates.decks = session.decks;
                if (session.mainsDesPaquets !== undefined) updates.mainsDesPaquets = session.mainsDesPaquets;
                if (session.demandesDeCarte !== undefined) updates.demandesDeCarte = session.demandesDeCarte;
                // Le compte des pioches, pour que la tablette dise ce qu'il
                // reste et éteigne un paquet vide. Des nombres, jamais des
                // indices : l'ordre de la pioche ne sort pas de chez le meneur.
                if (session.cartesRestantes !== undefined) updates.cartesRestantes = session.cartesRestantes;
                // 🛡️ NexusSynchronizer sends locks as `characterLocks`, accept both keys
                if (session.characterLocks !== undefined) updates.connectedCharacters = session.characterLocks;
                if (session.connectedCharacters !== undefined) updates.connectedCharacters = session.connectedCharacters;
                
                updates.activeCampaignId = session.activeCampaignId ?? prev.activeCampaignId;
                updates.activeCampaignName = session.activeCampaignName ?? (session.campaigns || prev.campaigns).find(c => c.id === updates.activeCampaignId)?.name ?? prev.activeCampaignName;
                if (session.activeCampaignWallpaper !== undefined) updates.activeCampaignWallpaper = session.activeCampaignWallpaper;
                if (session.cosmsCourants !== undefined) updates.cosmsCourants = session.cosmsCourants;
                if (session.effetsDuRound !== undefined) updates.effetsDuRound = session.effetsDuRound;
                return { ...prev, ...updates };
            });

            if (session.favorites !== undefined && sFavorite) {
                sFavorite.setState({ favorites: session.favorites });
            }

            /*
              Les réserves de table sont rangées par campagne dans leur propre
              store — c'est ce qui évite qu'une chronique hérite l'Impulsion
              d'une autre. On réécrit **la seule campagne diffusée**, sans
              toucher aux autres : le MJ n'en diffuse qu'une, et écraser toute
              la carte effacerait ce qu'une tablette sait d'une partie en
              sommeil.
            */
            const sReserves = getStore('useRessourcesDeTableStore');
            const campagne = session.activeCampaignId;
            const reserves = session.reservesDeTable;
            if (reserves !== undefined && sReserves && campagne) {
                sReserves.setState((prev) => ({
                    reserves: { ...prev.reserves, [campagne]: reserves },
                }));
            }
        }
    }, []);

    // WebSocket Connection
    useEffect(() => {
        if (!host) return;
        const sClient = getStore('useClientStore');
        if (!sClient) return;

        let socket: WebSocket | null = null;
        let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
        let isActive = true;
        let canal: CanalDesModulesJoueur | null = null;

        const startConnection = () => {
            if (!isActive) return;
            const socketUrl = `ws://${host}:${port}`;
            socket = new WebSocket(socketUrl);
            socketRef.current = socket;
            const connexion = socket;
            canal = new CanalDesModulesJoueur(message => {
                if (connexion.readyState !== WebSocket.OPEN) throw new Error('Déconnecté.');
                connexion.send(JSON.stringify(message));
            }, () => ({ personnageId: getStore('useClientStore')?.getState().characterId ?? null,
                campagneId: getStore('useSessionOSStore')?.getState().activeCampaignId ?? null }),
            vue => useModulesDuJeuJoueur.setState({ vue }));
            useModulesDuJeuJoueur.setState({ commander: (id, commande) => canal!.commander(id, commande) });

            socket.onopen = () => {
                if (!isActive) { socket?.close(); return; }
                setStatus('connected');
                const client = sClient.getState();
                client.setStatus('active');
                socket?.send(JSON.stringify({ 
                    type: 'remote:register',
                    payload: { 
                        deviceId: client.deviceId, 
                        pseudo: client.pseudo, 
                        playerName: client.playerName, 
                        characterId: client.characterId, 
                        role: 'hub', repriseModules: lireRepriseDesModules(client.deviceId)
                    }
                }));
                socket?.send(JSON.stringify({ type: 'remote:request-sync' }));
            };

            socket.onclose = () => {
                canal?.fermer();
                if (!isActive) return;
                setStatus('error');
                sClient.getState().setStatus('disconnected');
                reconnectTimer = setTimeout(startConnection, 5000);
            };

            socket.onmessage = (event) => {
                if (!isActive) return;
                try {
                    const data: unknown = JSON.parse(event.data);
                    if (!estObjet(data)) return;
                    canal?.recevoir(data);
                    if (data.type === 'remote:registered' && estObjet(data.payload)) {
                        enregistrerRepriseDesModules(sClient.getState().deviceId, data.payload.repriseModules);
                        socket?.send(JSON.stringify({ type: 'modules:consulter' }));
                    }
                    
                    // 🛡️ Handle server-side character collision rejection
                    if (data.type === 'remote:error' && estObjet(data.payload)) {
                        const { code, message } = data.payload;
                        console.error(`[useHubSync] Server Error (${code}):`, message);
                        if (code === 'character_taken' || code === 'reprise_refusee') {
                            const sClient = getStore('useClientStore');
                            if (sClient) {
                                /*
                                  **Le refus reste affiché** (2026-10-22). `logout()` venait APRÈS
                                  l'erreur et l'effaçait : la tablette retombait sur « Aucun PJ
                                  détecté », sans un mot du refus. On sort d'abord, on dit ensuite.
                                */
                                if (code === 'reprise_refusee') sClient.getState().logout();
                                sClient.getState().setCharacterId(null);
                                sClient.getState().setLastError(
                                    typeof message === 'string' && message ? message : 'Ce personnage est déjà connecté sur un autre appareil.',
                                    code,
                                );
                            }
                        }
                    }

                    // 🛡️ Handle GM ejection
                    if (data.type === 'remote:ejected') {
                        console.warn('[useHubSync] Ejected by GM');
                        const sClient = getStore('useClientStore');
                        if (sClient) {
                            sClient.getState().resetIdentity();
                            sClient.getState().setLastError('Connexion réinitialisée par le MJ.');
                        }
                    }
                    
                    if (data.type === 'sync' && data.payload) applySyncPayload(data.payload);
                    if (data.type === 'hub-projection' && estObjet(data.payload)) {
                        const { type, data: payload } = data.payload;
                        if (type === 'image' && (typeof payload === 'string' || payload === null)) {
                            setLiveImagePath(imageApresMessage(payload));
                            setLiveMediaEstUneVideo(false);
                            /* Même discipline que le drapeau au-dessus : *un
                               réglage qu'on pose sans jamais le rendre s'applique
                               à la vidéo suivante, qui ne l'a pas demandé.* */
                            setLiveVideoBoucle(true);
                        }
                        if (type === 'video-boucle' && typeof payload === 'string') setLiveVideoBoucle(payload !== '0');
                        if (type === 'video' && (typeof payload === 'string' || payload === null)) {
                            setLiveImagePath(imageApresMessage(payload));
                            setLiveMediaEstUneVideo(!!payload);
                        }
                        if (type === 'son-video' && (typeof payload === 'string' || typeof payload === 'number')) {
                            const niveau = Number(payload);
                            if (Number.isFinite(niveau)) setNiveauSonVideo(Math.min(1, Math.max(0, niveau)));
                        }
                        if (type === 'entity') {
                            const entite = lireEntiteProjetee(payload);
                            if (entite !== undefined) setLiveEntity(entite);
                        }
                        /*
                          Le canal porte aussi un type `titre`, qui n'est pas lu
                          ici : **le storyboard ne vise pas les tablettes**
                          (décision de David le 2026-08-31). Le titre s'affiche
                          sur les écrans de projection et le Player Hub.
                        */
                    }
                    if (data.type === 'session:receive-message' && estMessageDeSeance(data.payload)) {
                        /*
                          **Une seconde porte, pas la seule** (2026-10-12) : le
                          serveur ne remet déjà à une tablette que ses messages.
                          Un message qui ne la concerne pas ne doit pas pour
                          autant entrer dans son magasin s'il arrive quand même.
                        */
                        const monPersonnage = getStore('useClientStore')?.getState().characterId ?? undefined;
                        const sSession = getStore('useSessionOSStore');
                        if (sSession && messagePourLeLecteur(data.payload, { role: 'joueur', characterId: monPersonnage })) {
                            sSession.getState().addSessionMessage(data.payload);
                        }
                    }
                    if (data.type === 'session:fil-de-messages' && Array.isArray(data.payload)) {
                        /* M3 (2026-10-12) : le fil que le meneur rend à une tablette
                           rechargée. Même seconde porte que pour un message seul. */
                        const monPersonnage = getStore('useClientStore')?.getState().characterId ?? undefined;
                        const sSession = getStore('useSessionOSStore');
                        const siens = data.payload.filter((m: unknown): m is SessionMessage =>
                            estMessageDeSeance(m) && messagePourLeLecteur(m, { role: 'joueur', characterId: monPersonnage }));
                        if (sSession && siens.length > 0) sSession.getState().fusionnerLeFil(siens);
                    }
                    if (data.type === 'remote:pong') {
                        const now = Date.now();
                        const sentAt = estObjet(data.payload) && typeof data.payload.sentAt === 'number' && Number.isFinite(data.payload.sentAt) ? data.payload.sentAt : now;
                        setLatency(now - sentAt);
                    }
                    if (data.type === 'session:display-rule') {
                        const regle = lireRegleDuHub(data.payload);
                        if (regle !== undefined) setSharedRule(regle);
                    }
                } catch (err) { console.error('[useHubSync] Sync error:', err); }
            };
        };
        startConnection();
        return () => {
            isActive = false;
            if (reconnectTimer) clearTimeout(reconnectTimer);
            if (socket) { socket.onclose = null; socket.close(); }
            socketRef.current = null;
            canal?.fermer();
        };
    }, [host, port, applySyncPayload]);

    // 🛰️ Latency / Ping Monitoring
    useEffect(() => {
        if (status !== 'connected') return;
        const interval = setInterval(() => {
            if (socketRef.current?.readyState === WebSocket.OPEN) {
                socketRef.current.send(JSON.stringify({ 
                    type: 'remote:ping', 
                    payload: { sentAt: Date.now() } 
                }));
            }
        }, 15000); // Every 15 seconds
        return () => clearInterval(interval);
    }, [status]);

    // Reactive Registration (Triggers when character selection or identity changes)
    useEffect(() => {
        if (socketRef.current?.readyState === WebSocket.OPEN) {
            socketRef.current.send(JSON.stringify({ 
                type: 'remote:register',
                payload: { deviceId, pseudo, playerName, characterId, role: 'hub', repriseModules: lireRepriseDesModules(deviceId) }
            }));
        }
    }, [deviceId, pseudo, playerName, characterId]);

    useEffect(() => {
        useModulesDuJeuJoueur.setState({ vue: null });
        if (socketRef.current?.readyState === WebSocket.OPEN) socketRef.current.send(JSON.stringify({ type: 'modules:consulter' }));
    }, [characterId, activeCampaignId]);

    // IPC & Events
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleIpcUpdate = (type: string, data: unknown) => {
            if (type === 'image' && (typeof data === 'string' || data === null)) {
                setLiveImagePath(imageApresMessage(data));
                setLiveMediaEstUneVideo(false);
            }
            else if (type === 'video' && (typeof data === 'string' || data === null)) {
                setLiveImagePath(imageApresMessage(data));
                setLiveMediaEstUneVideo(!!data);
            }
            else if (type === 'son-video' && (typeof data === 'string' || typeof data === 'number')) {
                const niveau = Number(data);
                if (Number.isFinite(niveau)) setNiveauSonVideo(Math.min(1, Math.max(0, niveau)));
            }
            else if (type === 'entity') {
                const entite = lireEntiteProjetee(data);
                if (entite !== undefined) setLiveEntity(entite);
            }
            else if (type === 'voice-level' && (typeof data === 'string' || typeof data === 'number')) {
                const sSync = getStore('useSyncStore');
                const niveau = typeof data === 'number' ? data : parseFloat(data);
                if (sSync && Number.isFinite(niveau)) sSync.getState().setVoiceLevel(niveau);
            }
            else if (type === 'map-ping') {
                // Handled via map-os canvas
            }
            else if (type === 'session:display-rule') {
                const regle = lireRegleDuHub(data);
                if (regle !== undefined) setSharedRule(regle);
            }
        };

        const handleBroadcastSync = (payload: unknown) => {
            /*
              ⭐ **Le vrai noir est un geste explicite, et lui seul pose `null`.**

              David le 2026-09-17 a voulu **garder les deux gestes** : le Hub au
              repos rend le décor de la campagne, mais il reste des moments où
              l'écran de la table doit être noir. *Deux intentions qui produisent
              le même pixel ne sont pas la même intention.*
            */
            if (estObjet(payload) && payload.type === 'BLACKOUT') {
                setLiveImagePath(null);
                setLiveEntity(null);
                setLiveMediaEstUneVideo(false);
                return;
            }

            if (estObjet(payload) && payload.type === 'FULL_RESET') {
                /*
                  ⛔ **`undefined`, et surtout pas `null`.** Les deux ne veulent
                  pas dire la même chose : `undefined` rend la main au décor de la
                  campagne, `null` éteint l'écran. Voir `fondDuPlayerHub`.

                  *`Ctrl+0` posait `null` le 2026-09-13* : David voulait fermer
                  la carte de projection, et **tout l'écran passait au noir**.
                  Une remise à zéro retire ce qu'on a posé ; elle n'éteint pas la
                  table.
                */
                setLiveImagePath(undefined);
                setLiveEntity(null);
                setLiveMediaEstUneVideo(false);
                return;
            }
            applySyncPayload(payload);
        };

        /*
          ⛔ **`map:ping` a ete retire le 2026-09-10 : ce canal IPC n'existe pas.**

          Rien, dans le processus principal, n'emet `map:ping` — le ping de carte
          voyage en `CustomEvent` du DOM (voir `PlayerHub.tsx`) et par les actions
          distantes. L'abonnement ecoutait donc le vide, et son retrait visait
          `handleIpcUpdate` alors que l'abonnement avait pose une fonction
          flechee : *deux erreurs qui s'annulaient a l'ecran et s'ajoutaient en
          memoire.*
        */
        const retraits: (() => void)[] = [];
        const image = window.appBridge?.image;
        if (image?.onSyncHubData) retraits.push(image.onSyncHubData(handleIpcUpdate));
        const distant = window.appBridge?.remote;
        if (distant?.onBroadcastSync) retraits.push(distant.onBroadcastSync(handleBroadcastSync));

        const handleSendMessage = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            socketRef.current?.send(JSON.stringify({ type: 'session:send-message', payload: detail }));
        };

        const handleRequestTransfer = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            const sSession = getStore('useSessionOSStore');
            if (sSession) sSession.getState().requestItemTransfer(detail.fromCharId, detail.toCharId, detail.item);
            socketRef.current?.send(JSON.stringify({ type: 'session:request-item-transfer', payload: detail }));
        };

        const handleRemoveItem = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            const sSession = getStore('useSessionOSStore');
            if (sSession) sSession.getState().removeInventoryItem(detail.playerId, detail.characterId, detail.itemId);
            socketRef.current?.send(JSON.stringify({ type: 'session:remove-inventory-item', payload: detail }));
        };

        const handleSubmitFeedback = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            socketRef.current?.send(JSON.stringify({ type: 'session:submit-feedback', payload: detail }));
        };

        /*
          Le geste sur une réserve commune est déjà appliqué localement par
          `ajusterDepuisLaTablette` — d'où l'absence de second appel ici,
          contrairement aux transferts d'objets. Ne reste qu'à le dire au MJ,
          qui rejouera la même règle et rediffusera la valeur qui fait foi.
        */
        const handleAjusterReserve = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            socketRef.current?.send(JSON.stringify({ type: 'table:ajuster', payload: detail }));
        };

        /*
          **Ce que la tablette a déjà appliqué chez elle, et qu'il ne reste qu'à
          dire au MJ.**

          *Le défaut trouvé le 2026-08-29, en répondant à la question de David :
          « quand je fais une mise à jour sur la fiche HTML de la tablette,
          comment cela se répercute-t-il dans GM-OS ? »* La réponse était : **ça
          ne se répercutait pas.** Le store de la tablette diffusait bien son
          `CustomEvent`, le MJ savait bien le recevoir et l'appliquer — et
          personne, entre les deux, ne le mettait sur la socket. *Le chemin
          s'arrête avant le moteur*, une fois de plus, et sans rien casser : le
          joueur voyait sa saisie chez lui.

          `session:update-character-narrative` était dans le même cas depuis
          toujours : la description et les notes saisies sur une **vraie**
          tablette n'atteignaient pas le meneur. Le Player Hub, lui, s'en tirait
          par le pont Electron — d'où un défaut invisible tant qu'on essayait
          depuis la même machine.

          Ces deux-là n'appliquent RIEN localement ici : leur store l'a déjà fait
          avant de diffuser. Les rejouer doublerait l'écriture.
        */
        const AREACHEMINER = [
            'session:update-character-vitals',
            'session:update-character-sheet-data',
            'session:update-character-narrative',
            /*
              **Ce qu'un joueur fait de ses cartes.** Même rail : le magasin du
              meneur détient la vérité du paquet, la tablette n'a qu'à dire ce
              qu'elle demande. Chaque action y vérifie que le demandeur tient
              bien la carte — le `characterId` vient du client.

              Ces quatre-là n'appliquent RIEN localement : la tablette ne
              possède pas le paquet, elle en reçoit un reflet.
            */
            'deck:piocher',
            'deck:jouer-carte',
            'deck:demander-don',
            'deck:accepter-don',
            'deck:refuser-don',
            // Torg : la Réserve d'Action et le Moment critique (2026-10-14).
            'deck:poser-en-reserve',
            'deck:moment-critique',
            /*
              **Un jet demandé depuis la fiche** (Cthulhu Hack, 2026-09-30).
              Il ne s'applique PAS ici : la tablette ne lance rien, c'est le
              meneur qui lit la fiche et lance. Voir `ficheActions.ts`.
            */
            'fiche:jet',
            /*
              **Le résultat d'un jet lancé ici** (2026-09-30) : la tablette l'a
              déjà affiché ; il ne reste qu'à le dire au meneur, pour son écran
              et son journal.
            */
            'fiche:resultat',
            'shadowrun:utilisation',
            /*
              **La fiche du groupe** — la Cabale de NOC (2026-10-13). Même rail
              que la fiche du personnage : le store de la tablette a déjà
              écrit chez lui (`remoteEcrireLeGroupe`), il ne reste qu'à le dire.
            */
            'groupe:ecrire',
        ] as const;

        const acheminer = (e: Event) => {
            socketRef.current?.send(JSON.stringify({
                type: e.type,
                payload: (e as CustomEvent).detail,
            }));
        };

        window.addEventListener('session:send-message', handleSendMessage);
        window.addEventListener('session:request-item-transfer', handleRequestTransfer);
        window.addEventListener('session:remove-inventory-item', handleRemoveItem);
        window.addEventListener('session:submit-feedback', handleSubmitFeedback);
        window.addEventListener('table:ajuster', handleAjusterReserve);
        for (const nom of AREACHEMINER) window.addEventListener(nom, acheminer);

        return () => {
            window.removeEventListener('session:send-message', handleSendMessage);
            window.removeEventListener('session:request-item-transfer', handleRequestTransfer);
            window.removeEventListener('session:remove-inventory-item', handleRemoveItem);
            window.removeEventListener('session:submit-feedback', handleSubmitFeedback);
            window.removeEventListener('table:ajuster', handleAjusterReserve);
            for (const nom of AREACHEMINER) window.removeEventListener(nom, acheminer);
            for (const retirer of retraits) retirer();
        };
    }, [applySyncPayload]);

    // Asset Resolution
    useEffect(() => {
        let mounted = true;
        const resolveAssets = async () => {
            const sharedFavs = favorites.filter(f => f.isSyncedToPlayerHub || (characterId && f.ownerId === characterId));
            const resFavs = await Promise.all(sharedFavs.map(async f => ({
                ...f,
                imageUrl: await resolveMediaToDataUrl(f.imageUrl) || f.imageUrl,
                tokenUrl: await resolveMediaToDataUrl(f.tokenUrl) || f.tokenUrl
            })));

            const activeNpcs = entities.filter(e => String(e.campaignId) === String(activeCampaignId) && e.isVisibleByPlayers);
            const resNpcs = await Promise.all(activeNpcs.map(async e => ({
                ...e,
                avatar: await resolveMediaToDataUrl(e.avatar) || e.avatar
            })));

            const activeMaps = atlasMaps.filter(m => String(m.campaignId) === String(activeCampaignId) && m.isVisited);
            const resMaps = await Promise.all(activeMaps.map(async m => ({
                ...m,
                fileUrl: await resolveMediaToDataUrl(m.fileUrl) || m.fileUrl
            })));

            if (mounted) {
                setResolvedFavorites(resFavs);
                setResolvedNpcs(resNpcs);
                setResolvedAtlasMaps(resMaps);
            }
        };
        resolveAssets();
        return () => { mounted = false; };
    }, [favorites, entities, atlasMaps, activeCampaignId, characterId]);

    /*
      ─────────────────────────────────────────────────────────────────────────
      ⭐ LE DÉROULÉ D'UN JET : LES DÉS ROULENT, S'EFFACENT, LE RÉSULTAT RESTE
      ─────────────────────────────────────────────────────────────────────────

      David le 2026-09-17 : *« les dés doivent disparaître et le résultat doit
      rester affiché 5 secondes supplémentaires après »*.

      ⛔ L'ancien déroulé n'avait **qu'une** durée : tout disparaissait cinq
      secondes après le lancer. Or en 3D le panneau n'apparaît qu'au bout de
      1,5 s — *il restait donc trois secondes et demie pour lire un résultat*,
      pendant que les dés finissaient de rouler par-dessus.

      ⭐ **Le compte de cinq secondes est armé dès le lancer**, puis réarmé à
      la pose pour couvrir le maintien, et à l'effacement pour la lecture :

      | | Ce qui se passe |
      | --- | --- |
      | Player Hub, 3D active | pose vers 2,5 s → maintien 2 s → résultat jusqu'à ~9,5 s |
      | Tablette, ou 3D coupée | personne ne signale → **la fenêtre reste celle d'aujourd'hui, 5 s** |
      | Un dé qui ne se pose jamais | la scène déclare la pose d'office à 4 s ; et même sans elle, le compte initial ferme |

      ⭐ ***Un filet qui dégrade vers le comportement existant ne peut pas
      surprendre*** : au pire, on retrouve ce qu'on avait. *Un destinataire sans
      expéditeur ne lève aucune erreur — il attend*, et ce dépôt l'a déjà payé sur
      la tablette qui guettait un `dice:result` que personne n'émettait.
    */
    return {
        status,
        liveImagePath,
        liveMediaEstUneVideo,
        liveVideoBoucle,
        niveauSonVideo,
        liveEntity,
        voiceLevel,
        sessionSummary,
        showDice,
        /**
         * À appeler quand les dés en 3D sont posés : le résultat reste alors
         * lisible {@link DUREE_DU_RESULTAT_MS} de plus.
         */
        signalerLesDesPoses,
        resolvedFavorites,
        resolvedNpcs,
        resolvedAtlasMaps,
        projections,
        timestamp,
        mode,
        theme,
        tensions,
        horlogeVueParLesJoueurs,
        minuteurVuParLesJoueurs,
        minuteurPose,
        familleDeLHorloge,
        familleDuMinuteur,
        combatants,
        currentTurnIdx,
        round,
        isCombatProjected,
        clues,
        activeCampaignId,
        activeCampaignName,
        activeCampaignWallpaper,
        sessions,
        transferRequests,
        connectedCharacters,
        isOnboarded,
        characterId,
        deviceId,
        pseudo,
        playerName,
        sharedRule,
        setSharedRule,
        latency
    };
};
