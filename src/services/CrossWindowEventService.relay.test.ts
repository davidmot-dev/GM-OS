import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { installWindowRelay, type RelayTarget } from '../../electron/WindowRelay';
import type { RelayRole } from '../../electron/relayPolicy';

const pontInitial = window.appBridge;

/**
 * Harnais à deux fenêtres, pour reproduire la panne du tableau blanc sur le
 * Player Hub (bascule `1ae1936`, annulée par `79610ac`).
 *
 * **Pourquoi un harnais et pas un test ordinaire.** Deux fenêtres doivent avoir
 * des stores *indépendants*, or les stores Zustand sont des singletons de module.
 * Chaque « fenêtre » est donc un graphe de modules chargé séparément
 * (`vi.resetModules()` + import dynamique), avec son propre service et ses
 * propres stores.
 *
 * **Fidélité.** La livraison passe par le vrai `relayToOthers` du process
 * principal — même exclusion de l'émetteur qu'en production — et reste
 * asynchrone, comme l'IPC.
 *
 * **Pourquoi le transport est tout de même sous-classé.** Les deux graphes de
 * modules partagent le `window` de jsdom, donc le même `window.appBridge`. Le
 * vrai `WindowTransport` relit ce pont à chaque `publish` : après le chargement
 * de la seconde fenêtre, la première publierait sous l'identité de la seconde et
 * le relais ne l'exclurait plus. La sous-classe fige le pont au chargement, ce
 * qu'un process de rendu distinct fait naturellement en production. Elle ne
 * change ni l'aiguillage ni l'encodage.
 */

/**
 * Persistance neutralisée pour tout le fichier.
 *
 * Les deux graphes de modules partagent le `localStorage` de jsdom, donc la même
 * clé de persistance : leurs écritures se disputaient, et la réhydratation de la
 * seconde fenêtre récupérait ce que la première venait d'écrire. Ce harnais porte
 * sur le protocole de synchronisation, pas sur la persistance.
 */
vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: () => { /* rien */ },
    removeItem: () => { /* rien */ },
    clear: () => { /* rien */ },
    key: () => null,
    length: 0,
});

/**
 * Relais partagé : route les messages entre les fenêtres enregistrées.
 *
 * La publication passe par le **vrai** `installWindowRelay`, branché sur un
 * `ipcMain` factice — donc par la politique de rôle, comme en production. Un
 * message refusé n'atteint personne, et le refus est consultable dans `denials`.
 */
function createRelayHub(roleOf: (windowId: number) => RelayRole = () => 'gm') {
    const subscribers = new Map<number, Set<(message: string, senderRole?: string) => void>>();
    // Les services d'un test précédent restent vivants — rien ne les arrête — et
    // le `relayTimer` de 50 ms du maître se déclenche pendant le test suivant,
    // publiant l'état d'avant dans les nouvelles fenêtres. Une génération rend
    // les anciens ponts inertes.
    let generation = 0;

    const denials: Array<{ role: RelayRole; type: string; detail: string }> = [];
    /** Ce qui a réellement été livré, et à qui (le message brut, pour lire sa charge). */
    const delivered: Array<{ to: number; type: string; message: string }> = [];

    const targets = (): RelayTarget[] =>
        [...subscribers.keys()].map(id => ({
            id,
            role: roleOf(id),
            isDestroyed: () => false,
            send: (_channel: string, message: string, senderRole: RelayRole) => {
                try {
                    delivered.push({ to: id, type: JSON.parse(message).type, message });
                } catch { /* message illisible : hors sujet ici */ }
                // L'IPC est asynchrone : livrer de façon synchrone créerait une
                // réentrance qui n'existe pas en production.
                queueMicrotask(() => subscribers.get(id)?.forEach(cb => cb(message, senderRole)));
            },
        }));

    let handler: ((event: { sender: { id: number } }, type: unknown, message: unknown) => void) | null = null;

    installWindowRelay(
        { on: (_channel: string, listener: typeof handler) => { handler = listener; } },
        targets,
        {
            resolveRole: roleOf,
            onDenied: (role, type, detail) => denials.push({ role, type, detail }),
        },
    );

    return {
        denials,
        delivered,
        bridgeFor(windowId: number) {
            const myGeneration = generation;
            if (!subscribers.has(windowId)) subscribers.set(windowId, new Set());
            return {
                relay: {
                    publish: (type: string, message: string) => {
                        if (myGeneration !== generation) return;
                        handler?.({ sender: { id: windowId } }, type, message);
                    },
                    onMessage: (cb: (message: string, senderRole?: string) => void) => {
                        const set = subscribers.get(windowId)!;
                        set.add(cb);
                        return () => set.delete(cb);
                    },
                },
            };
        },
        reset() {
            generation += 1;
            subscribers.clear();
            denials.length = 0;
            delivered.length = 0;
        },
    };
}

/** Laisse le temps aux livraisons asynchrones de s'effectuer. */
const settle = async (turns = 6) => {
    for (let i = 0; i < turns; i++) await Promise.resolve();
    await new Promise(resolve => setTimeout(resolve, 0));
};

/**
 * Attend au-delà des 50 ms du `relayTimer` du maître, qui reprogramme un
 * `broadcastFullState()` après chaque message reçu d'une fenêtre secondaire.
 * Sans cette attente, tout le chemin de rediffusion reste inexercé.
 */
const settleWithRelayTimer = async () => {
    await new Promise(resolve => setTimeout(resolve, 120));
    await settle();
};

/** Charge un graphe de modules complet pour une fenêtre, branché sur `relais`. */
async function chargerUneFenetre(relais: ReturnType<typeof createRelayHub>, windowId: number) {
    vi.resetModules();
    // Ce harnais n'expose que le relais : aucun autre service du pont.
    vi.stubGlobal('appBridge', relais.bridgeFor(windowId));

    vi.doMock('./windowTransport', async (importOriginal) => {
        const actual = await importOriginal<typeof import('./windowTransport')>();
        const capturedRelay = window.appBridge?.relay;

        class HarnessTransport extends actual.WindowTransport {
            publish(message: import('./windowTransport').WindowMessage) {
                if (capturedRelay && actual.RELAYED_TYPES.has(message.type)) {
                    capturedRelay.publish(message.type, JSON.stringify(message));
                    return;
                }
                super.publish(message);
            }
        }

        return { ...actual, WindowTransport: HarnessTransport };
    });

    const service = (await import('./CrossWindowEventService')).crossWindowSync;
    const store = (await import('../modules/whiteboard/useWhiteboardStore')).useWhiteboardStore;
    const carte = (await import('../modules/map/useMapStore')).useMapStore;
    return { service, store, carte };
}

describe('relais — deux fenêtres, tableau blanc', () => {
    // La fenêtre 1 est le MJ, la fenêtre 2 le Player Hub : la politique de rôle
    // s'applique donc ici comme en production.
    const hub = createRelayHub((id) => (id === 1 ? 'gm' : 'hub'));

    type FenetreDuHarnais = Awaited<ReturnType<typeof loadWindow>>;
    let gm: FenetreDuHarnais['service'];
    let hubWin: FenetreDuHarnais['service'];
    let wbGm: FenetreDuHarnais['store'];
    let wbHub: FenetreDuHarnais['store'];

    const loadWindow = (windowId: number) => chargerUneFenetre(hub, windowId);

    beforeEach(async () => {
        hub.reset();

        const a = await loadWindow(1);
        gm = a.service;
        wbGm = a.store;

        const b = await loadWindow(2);
        hubWin = b.service;
        wbHub = b.store;

        gm.init(true);       // fenêtre MJ — maître
        hubWin.init(false);  // Player Hub — esclave
        await settle();
    });

    afterEach(() => {
        vi.doUnmock('./windowTransport');
        vi.stubGlobal('appBridge', pontInitial);
    });

    it('les deux fenêtres ont bien des stores indépendants', () => {
        // Garde-fou du harnais lui-même : sans cela, tout le reste ne prouverait rien.
        wbGm.setState({ version: 111 });
        expect(wbHub.getState().version).not.toBe(111);
    });

    it('le MJ projette vers le hub : le hub reçoit la cible et les tracés', async () => {
        wbGm.getState().addPath({
            id: 'p1', points: [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.2 }],
            color: '#fff', width: 4, tool: 'brush',
        });
        wbGm.setState({ projectionTarget: 'hub' });
        await settle();

        expect(wbHub.getState().projectionTarget).toBe('hub');
        expect(wbHub.getState().paths.map(p => p.id)).toContain('p1');
    });

    it('le hub dessine à son tour : la projection ne doit pas s\'éteindre', async () => {
        // C'est la topologie propre au tableau blanc — le Player Hub est le seul
        // flux basculé dont la fenêtre secondaire est aussi ÉMETTRICE.
        wbGm.setState({ projectionTarget: 'hub' });
        await settle();
        expect(wbHub.getState().projectionTarget).toBe('hub');

        wbHub.getState().setActivePath({
            id: 'active', points: [{ x: 0.3, y: 0.3 }, { x: 0.4, y: 0.4 }],
            color: '#f00', width: 2, tool: 'brush',
        }, 'dessinateur-hub');
        await settle();

        expect(wbGm.getState().activePath?.id).toBe('active');
        expect(wbHub.getState().projectionTarget).toBe('hub');
        expect(wbGm.getState().projectionTarget).toBe('hub');
    });

    it("le dessin d'un joueur ne fait plus repartir la carte", async () => {
        // La rediffusion du MJ renvoyait tout l'état, carte comprise — dont
        // `projectedFogDataUrl`, un PNG en base64 de plusieurs centaines de
        // kilooctets — parce qu'un joueur avait tracé un trait.
        wbGm.setState({ projectionTarget: 'hub' });
        await settleWithRelayTimer();
        hub.delivered.length = 0;

        for (const n of [1, 2, 3]) {
            wbHub.getState().setActivePath({
                id: `trait-${n}`, points: [{ x: n / 10, y: n / 10 }],
                color: '#f00', width: 2, tool: 'brush',
            }, 'dessinateur-hub');
        }
        await settleWithRelayTimer();

        const types = hub.delivered.map(d => d.type);
        expect(types).toContain('whiteboard');
        expect(types).not.toContain('map');
    });

    it('le hub termine son tracé : les deux fenêtres convergent', async () => {
        wbGm.setState({ projectionTarget: 'hub' });
        await settle();

        wbHub.getState().finishDrawing({
            id: 'trace-hub', points: [{ x: 0.5, y: 0.5 }, { x: 0.6, y: 0.6 }],
            color: '#0f0', width: 3, tool: 'brush',
        });
        await settle();

        expect(wbGm.getState().paths.map(p => p.id)).toContain('trace-hub');
        expect(wbHub.getState().paths.map(p => p.id)).toContain('trace-hub');
        expect(wbHub.getState().projectionTarget).toBe('hub');
    });

    it('le hub s\'annonce : le maître lui envoie l\'état complet', async () => {
        // Chemin de synchronisation initiale : le hub publie `hub:ready`, le
        // maître répond par broadcastFullState(). Depuis la bascule de ce type,
        // l'annonce et la réponse empruntent le même canal — c'est la propriété
        // recherchée : l'annonce ne peut plus doubler l'état qu'elle déclenche.
        wbGm.getState().addPath({
            id: 'deja-la', points: [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.2 }],
            color: '#fff', width: 4, tool: 'brush',
        });
        wbGm.setState({ projectionTarget: 'hub' });
        wbHub.setState({ paths: [], projectionTarget: null });
        await settle();

        hubWin.notifyReady();
        await settleWithRelayTimer();

        expect(wbHub.getState().projectionTarget).toBe('hub');
        expect(wbHub.getState().paths.map(p => p.id)).toContain('deja-la');
    });

    it('la rediffusion du maître n\'efface pas le tracé en cours du hub', async () => {
        // Le maître reprogramme un broadcastFullState() 50 ms après chaque
        // message reçu. Si sa vue est en retard, elle peut écraser celle du hub.
        wbGm.setState({ projectionTarget: 'hub' });
        await settle();

        wbHub.getState().finishDrawing({
            id: 'trace-hub', points: [{ x: 0.5, y: 0.5 }, { x: 0.6, y: 0.6 }],
            color: '#0f0', width: 3, tool: 'brush',
        });
        await settleWithRelayTimer();

        expect(wbHub.getState().paths.map(p => p.id)).toContain('trace-hub');
        expect(wbGm.getState().paths.map(p => p.id)).toContain('trace-hub');
        expect(wbHub.getState().projectionTarget).toBe('hub');
    });

    it('une fenêtre secondaire n\'émet rien avant d\'avoir reçu l\'état partagé', async () => {
        // La garde de démarrage. Elle est testée ici plutôt que dans les tests de
        // protocole parce qu'elle ne vaut qu'une fois par instance : il faut un
        // service neuf, donc un graphe de modules neuf.
        const vuParLeMaitre: string[] = [];
        wbGm.subscribe(s => vuParLeMaitre.push(...s.paths.map(p => p.id)));

        wbHub.getState().addPath({
            id: 'avant-sync', points: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
            color: '#fff', width: 2, tool: 'brush',
        });
        await settleWithRelayTimer();

        expect(vuParLeMaitre).not.toContain('avant-sync');
        expect(wbGm.getState().paths.map(p => p.id)).not.toContain('avant-sync');
    });

    it('elle émet dès qu\'elle a reçu l\'état partagé', async () => {
        wbGm.setState({ projectionTarget: 'hub' });
        await settle();

        wbHub.getState().addPath({
            id: 'apres-sync', points: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
            color: '#fff', width: 2, tool: 'brush',
        });
        await settle();

        expect(wbGm.getState().paths.map(p => p.id)).toContain('apres-sync');
    });

    it('les verrous échappent à la garde de démarrage', async () => {
        // Les retenir laisserait un jeton saisissable deux fois pendant les
        // premières secondes d'une fenêtre.
        expect(hubWin.requestLock('jeton-1')).toBe(true);
        await settle();

        expect(gm.isTokenLocked('jeton-1')).toBe(true);
    });

    it('les échanges se stabilisent au lieu de boucler', async () => {
        wbGm.setState({ projectionTarget: 'hub' });
        await settle();

        wbHub.getState().finishDrawing({
            id: 't1', points: [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.2 }],
            color: '#fff', width: 3, tool: 'brush',
        });
        await settle(30);

        const versionApres = wbGm.getState().version;
        await settle(30);

        // Si les deux fenêtres se renvoyaient indéfiniment leurs mises à jour,
        // la version continuerait de grimper sans que personne n'agisse.
        expect(wbGm.getState().version).toBe(versionApres);
    });
});

/**
 * § 352, T2 (13/12/2026) : les échos de la carte, de bout en bout — deux fenêtres, leurs vrais
 * magasins, le vrai relais. Le ping du joueur est posé directement dans la copie projetée du
 * Player Hub : `addPing` appelle `syncToPlayers`, dont la garde lit l'adresse de la fenêtre, et
 * jsdom n'a pas l'adresse d'un Player Hub.
 */
describe('relais — la carte projetée et les échos', () => {
    let roleDeLaFenetre2: RelayRole = 'hub';
    const relais = createRelayHub((id) => (id === 1 ? 'gm' : roleDeLaFenetre2));

    type Fenetre = Awaited<ReturnType<typeof chargerUneFenetre>>;
    let carteDuMeneur: Fenetre['carte'];
    let carteDuHub: Fenetre['carte'];
    /* Daté de l'instant de chaque essai, comme un vrai ping : le meneur écarte ceux qui ont
       passé leurs trois secondes (§ 1 bis du 13/12, deux pings presque simultanés). */
    let ping = { id: 'ping-joueur', x: 5, y: 6, color: '#0f0', createdAt: Date.now() };
    beforeEach(() => { ping = { ...ping, createdAt: Date.now() }; });
    const jeton = { id: 'pj-1', name: 'PJ', avatar: '', x: 10, y: 20, size: 1 };

    /** Les charges `map` que le relais a livrées au meneur (fenêtre 1). */
    const chargesRecuesParLeMeneur = () => relais.delivered
        .filter(d => d.to === 1 && d.type === 'map')
        .map(d => JSON.parse(d.message).payload as Record<string, unknown>);

    async function ouvrir(role: RelayRole) {
        roleDeLaFenetre2 = role;
        relais.reset();
        const meneur = await chargerUneFenetre(relais, 1);
        const hub = await chargerUneFenetre(relais, 2);
        carteDuMeneur = meneur.carte;
        carteDuHub = hub.carte;
        meneur.service.init(true);
        hub.service.init(false);
        await settle();

        // Le meneur projette une carte et sa grille ; le Player Hub la reçoit.
        carteDuMeneur.setState({ projectionTarget: 'hub', projectedMapUrl: 'carte.jpg',
            projectedFogDataUrl: 'data:image/png;base64,BROUILLARD',
            projectedIsGridEnabled: true, projectedGridSize: 70,
            projectedGridColor: '#123456', projectedGridOpacity: 0.4,
            tokens: [jeton], projectedTokens: [jeton] });
        await settleWithRelayTimer();
        expect(carteDuHub.getState().projectedGridColor).toBe('#123456');
    }

    afterEach(() => {
        vi.doUnmock('./windowTransport');
        vi.stubGlobal('appBridge', pontInitial);
    });

    it('la couleur changée par le meneur tient après le ping d’un joueur', async () => {
        await ouvrir('hub');

        // Le ping part avant que le Player Hub ait reçu la nouvelle couleur.
        carteDuMeneur.setState({ projectedGridColor: '#ff0000' });
        carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, ping] }));
        await settleWithRelayTimer();

        expect(carteDuMeneur.getState().projectedPings).toContainEqual(ping);
        expect(carteDuMeneur.getState().projectedGridColor).toBe('#ff0000');
        expect(carteDuHub.getState().projectedGridColor).toBe('#ff0000');
    });

    /*
     * Le rôle `gm` n'est porté, en production, que par la fenêtre du meneur elle-même
     * (`resolveRelayRole`, electron/main.ts) ; depuis T3, une fenêtre secondaire n'envoie plus que
     * pings et jetons. Le message est donc publié brut, au nom de la fenêtre au rôle de meneur.
     */
    it('un message au rôle de meneur est cru entier, comme avant', async () => {
        await ouvrir('gm');

        relais.bridgeFor(2).relay.publish('map', JSON.stringify({
            type: 'map', senderId: 'fenetre-du-meneur', payload: { projectedGridColor: '#00ff00' },
        }));
        await settleWithRelayTimer();

        expect(carteDuMeneur.getState().projectedGridColor).toBe('#00ff00');
    });

    /*
     * § 352, T3 (C9) : une fenêtre secondaire n'envoie que ce qu'elle a fait elle-même. Son
     * message portait tout ce qui avait changé depuis une référence jamais tenue à jour — la carte,
     * le brouillard (une image de plusieurs centaines de kilooctets), la grille, les jetons reçus.
     */
    it('le ping d’un joueur ne fait partir que son ping', async () => {
        await ouvrir('hub');
        relais.delivered.length = 0;

        carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, ping] }));
        await settleWithRelayTimer();

        expect(chargesRecuesParLeMeneur()).toEqual([{ projectedPings: [ping] }]);
        expect(carteDuMeneur.getState().pings).toContainEqual(ping);
    });

    it('un jeton déplacé au projecteur ne fait partir que les jetons, et se reporte chez le meneur', async () => {
        await ouvrir('hub');
        relais.delivered.length = 0;

        carteDuHub.setState(s => ({ projectedTokens: s.projectedTokens.map(t => ({ ...t, x: 99 })) }));
        await settleWithRelayTimer();

        expect(chargesRecuesParLeMeneur()).toEqual([{ projectedTokens: [{ ...jeton, x: 99 }] }]);
        expect(carteDuMeneur.getState().tokens).toEqual([{ ...jeton, x: 99 }]);
    });

    it('un ping reçu du meneur ne repart pas avec le jeton déplacé ensuite', async () => {
        await ouvrir('hub');
        const pingDuMeneur = { ...ping, id: 'ping-meneur' };
        carteDuMeneur.setState(s => ({ projectedPings: [...s.projectedPings, pingDuMeneur] }));
        await settleWithRelayTimer();
        expect(carteDuHub.getState().projectedPings).toContainEqual(pingDuMeneur);
        relais.delivered.length = 0;

        carteDuHub.setState(s => ({ projectedTokens: s.projectedTokens.map(t => ({ ...t, x: 99 })) }));
        await settleWithRelayTimer();

        expect(chargesRecuesParLeMeneur()).toEqual([{ projectedTokens: [{ ...jeton, x: 99 }] }]);
    });

    /*
     * 18/12/2026 (§ 1 bis) : ces essais dépendent de l'ordre de deux minuteurs — l'envoi différé
     * d'une fenêtre (33 ms) et l'écho du meneur (50 ms après ce qu'il reçoit). En temps réel, la
     * charge de la suite complète décidait de cet ordre : l'essai ci-dessous a refusé un push. Ils
     * tournent donc sur une horloge simulée, où chaque délai tombe à sa milliseconde.
     */
    async function avecUneHorlogeSimulee(essai: () => Promise<void>) {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
        try { await essai(); } finally { vi.useRealTimers(); }
    }
    const avancer = (ms: number) => vi.advanceTimersByTimeAsync(ms);

    it('un ping déjà envoyé ne repart pas avec le jeton déplacé ensuite', async () => {
        await ouvrir('hub');
        await avecUneHorlogeSimulee(async () => {
            carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, ping] }));
            await avancer(0);
            relais.delivered.length = 0;

            // Dans les 33 ms du ping : le jeton part à 33 ms, avant l'écho du meneur (50 ms).
            carteDuHub.setState(s => ({ projectedTokens: s.projectedTokens.map(t => ({ ...t, x: 99 })) }));
            await avancer(200);

            expect(chargesRecuesParLeMeneur()[0]).toEqual({ projectedTokens: [{ ...jeton, x: 99 }] });
        });
    });

    /*
     * 18/12/2026 (§ 1 bis) : le défaut que cachait l'essai instable. L'envoi d'un jeton déplacé
     * 20 ms après un ping est différé jusqu'à 53 ms ; l'écho du meneur arrive à 50 ms avec
     * l'ancienne position. La fenêtre la prenait, la croyait « connue », et n'envoyait plus rien :
     * le jeton revenait en arrière chez le joueur, et le meneur ne le voyait jamais bouger.
     */
    it('un jeton déplacé juste avant l’écho du meneur garde sa place et part quand même', async () => {
        await ouvrir('hub');
        await avecUneHorlogeSimulee(async () => {
            carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, ping] }));
            await avancer(20);
            relais.delivered.length = 0;

            carteDuHub.setState(s => ({ projectedTokens: s.projectedTokens.map(t => ({ ...t, x: 99 })) }));
            await avancer(200);

            expect(carteDuHub.getState().projectedTokens).toEqual([{ ...jeton, x: 99 }]);
            expect(chargesRecuesParLeMeneur()).toContainEqual({ projectedTokens: [{ ...jeton, x: 99 }] });
            expect(carteDuMeneur.getState().tokens).toEqual([{ ...jeton, x: 99 }]);
        });
    });

    it('un ping fait juste avant l’écho du meneur reste et part quand même', async () => {
        await ouvrir('hub');
        await avecUneHorlogeSimulee(async () => {
            const pingTardif = { ...ping, id: 'ping-tardif', createdAt: Date.now() };
            carteDuHub.setState(s => ({ projectedTokens: s.projectedTokens.map(t => ({ ...t, x: 99 })) }));
            await avancer(20);

            carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, pingTardif] }));
            await avancer(200);

            expect(carteDuHub.getState().projectedPings).toContainEqual(pingTardif);
            expect(carteDuMeneur.getState().pings).toContainEqual(pingTardif);
        });
    });

    /*
     * Revue du 13/12 (§ 352), point 2 : l'aller était allégé, pas le retour. 50 ms après le ping
     * d'un joueur, le meneur renvoyait à toutes les fenêtres la carte entière — brouillard compris.
     */
    it('après le ping d’un joueur, le meneur ne renvoie que pings et jetons', async () => {
        await ouvrir('hub');
        relais.delivered.length = 0;

        carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, ping] }));
        await settleWithRelayTimer();

        const renvois = relais.delivered.filter(d => d.to === 2 && d.type === 'map')
            .map(d => JSON.parse(d.message).payload as Record<string, unknown>);
        expect(renvois.length).toBeGreaterThan(0);
        for (const charge of renvois) {
            expect(Object.keys(charge).sort()).toEqual(['projectedPings', 'projectedTokens']);
        }
        expect(renvois.at(-1)!.projectedPings).toContainEqual(ping);
        expect(carteDuHub.getState().projectedFogDataUrl).toBe('data:image/png;base64,BROUILLARD');
    });

    /*
     * Revue du 13/12, point 3 : le minuteur d'une fenêtre secondaire (33 ms) envoyait l'état du
     * moment du geste. Si le meneur avait déplacé un jeton entre-temps, la fenêtre lui renvoyait
     * l'ancienne position, et le meneur la reprenait.
     */
    it('un jeton déplacé par le meneur pendant le délai d’une fenêtre ne revient pas en arrière', async () => {
        await ouvrir('hub');
        const autre = { ...jeton, id: 'pnj-1', name: 'PNJ', x: 40 };
        carteDuMeneur.setState({ tokens: [jeton, autre], projectedTokens: [jeton, autre] });
        await settleWithRelayTimer();

        // Le joueur pingue (envoyé tout de suite), puis déplace son jeton dans les 33 ms : différé.
        carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, ping] }));
        carteDuHub.setState(s => ({ projectedTokens: s.projectedTokens.map(t => t.id === 'pj-1' ? { ...t, x: 99 } : t) }));
        // Pendant ce délai, le meneur déplace le PNJ ; la fenêtre le reçoit avant son envoi différé.
        carteDuMeneur.setState(s => ({
            tokens: s.tokens.map(t => t.id === 'pnj-1' ? { ...t, x: 77 } : t),
            projectedTokens: s.projectedTokens.map(t => t.id === 'pnj-1' ? { ...t, x: 77 } : t),
        }));
        await settleWithRelayTimer();

        expect(carteDuMeneur.getState().tokens.find(t => t.id === 'pnj-1')!.x).toBe(77);
        expect(carteDuHub.getState().projectedTokens.find(t => t.id === 'pnj-1')!.x).toBe(77);
        // 18/12 (§ 1 bis) : le jeton du joueur, déplacé pendant ce délai, n'est pas perdu non plus.
        expect(carteDuHub.getState().projectedTokens.find(t => t.id === 'pj-1')!.x).toBe(99);
        expect(carteDuMeneur.getState().tokens.find(t => t.id === 'pj-1')!.x).toBe(99);
    });

    it('un ping fait avant l’état partagé part dès que la fenêtre peut parler', async () => {
        roleDeLaFenetre2 = 'hub';
        relais.reset();
        const meneur = await chargerUneFenetre(relais, 1);
        const hub = await chargerUneFenetre(relais, 2);
        carteDuMeneur = meneur.carte;
        carteDuHub = hub.carte;
        // Le Player Hub s'ouvre avant le meneur : son annonce reste sans réponse.
        hub.service.init(false);
        await settle();
        meneur.service.init(true);
        await settle();

        carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, ping] }));
        await settleWithRelayTimer();
        expect(chargesRecuesParLeMeneur()).toEqual([]);

        // Le meneur parle (la grille) : la fenêtre a l'état partagé, puis bouge un jeton.
        carteDuMeneur.setState({ projectionTarget: 'hub', projectedGridColor: '#abcdef', tokens: [jeton], projectedTokens: [jeton] });
        await settleWithRelayTimer();
        carteDuHub.setState(s => ({ projectedTokens: s.projectedTokens.map(t => ({ ...t, x: 99 })) }));
        await settleWithRelayTimer();

        expect(carteDuMeneur.getState().pings).toContainEqual(ping);
    });

    it('un jeton déplacé avant l’état partagé part avec le geste suivant', async () => {
        roleDeLaFenetre2 = 'hub';
        relais.reset();
        const meneur = await chargerUneFenetre(relais, 1);
        const hub = await chargerUneFenetre(relais, 2);
        carteDuMeneur = meneur.carte;
        carteDuHub = hub.carte;
        hub.service.init(false);
        await settle();
        meneur.service.init(true);
        await settle();

        carteDuHub.setState({ projectedTokens: [{ ...jeton, x: 99 }] });
        await settleWithRelayTimer();
        // Le meneur ne parle que de la grille : les jetons de la fenêtre restent à envoyer.
        carteDuMeneur.setState({ projectionTarget: 'hub', projectedGridColor: '#abcdef' });
        await settleWithRelayTimer();
        relais.delivered.length = 0;
        carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, ping] }));
        await settleWithRelayTimer();

        expect(chargesRecuesParLeMeneur()).toContainEqual({ projectedPings: [ping], projectedTokens: [{ ...jeton, x: 99 }] });
    });

    /*
     * § 1 bis du 13/12 (revue du § 352) : le meneur remplaçait ses pings par la liste de la fenêtre.
     * Un ping du meneur pas encore arrivé au projecteur disparaissait quand un joueur pinguait.
     */
    it('deux pings presque simultanés : le meneur garde le sien', async () => {
        await ouvrir('hub');
        const pingDuMeneur = { ...ping, id: 'ping-meneur' };
        carteDuMeneur.setState(s => ({ pings: [...s.pings, pingDuMeneur], projectedPings: [...s.projectedPings, pingDuMeneur] }));
        carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, ping] }));
        await settleWithRelayTimer();

        for (const carte of [carteDuMeneur, carteDuHub]) {
            expect(carte.getState().projectedPings.map(p => p.id).sort()).toEqual(['ping-joueur', 'ping-meneur']);
        }
        expect(carteDuMeneur.getState().pings.map(p => p.id).sort()).toEqual(['ping-joueur', 'ping-meneur']);
    });

    it('le ping d’un joueur s’éteint chez le meneur, même si sa fenêtre ne le retire jamais', async () => {
        await ouvrir('hub');
        const presqueFini = { ...ping, createdAt: Date.now() - 2_900 };
        carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, presqueFini] }));
        await settleWithRelayTimer();
        await new Promise(resolve => setTimeout(resolve, 150));
        await settleWithRelayTimer();

        expect(carteDuMeneur.getState().pings).toEqual([]);
        expect(carteDuMeneur.getState().projectedPings).toEqual([]);
        expect(carteDuHub.getState().projectedPings).toEqual([]);
    });

    it('un ping expiré ne revient pas avec la liste d’une fenêtre', async () => {
        await ouvrir('hub');
        const expire = { ...ping, id: 'ping-ancien', createdAt: Date.now() - 5_000 };
        // Tout ce que le meneur a tenu, pas seulement son état final : il ne doit jamais l'avoir eu.
        const vus = new Set<string>();
        const arreter = carteDuMeneur.subscribe(s => s.projectedPings.forEach(p => vus.add(p.id)));
        carteDuHub.setState(s => ({ projectedPings: [...s.projectedPings, expire, ping] }));
        await settleWithRelayTimer();
        arreter();

        expect([...vus]).toEqual(['ping-joueur']);
        expect(carteDuMeneur.getState().projectedPings.map(p => p.id)).toEqual(['ping-joueur']);
    });
});
