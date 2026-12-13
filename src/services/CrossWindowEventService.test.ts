import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { useMapStore } from '../modules/map/useMapStore';
import type { useMapUIStore } from '../modules/map/useMapUIStore';
import type { useWhiteboardStore, DrawingPath } from '../modules/whiteboard/useWhiteboardStore';
import type { useClockStore } from '../store/useClockStore';
import type { useCombatStore } from '../modules/combat/useCombatStore';
import type { MessageEntreFenetres } from './contratsEntreFenetres';

/**
 * Le service s'abonne à cinq stores et parle sur un BroadcastChannel. On
 * substitue les deux : ce qui est testé ici est le protocole — verrous de
 * jetons, filtrage des messages, garde anti-boucle — pas le contenu des stores.
 */
const channels = vi.hoisted(() => [] as FakeBroadcastChannel[]);

class FakeBroadcastChannel {
    public onmessage: ((event: { data: unknown }) => void) | null = null;
    public posted: MessageEntreFenetres[] = [];
    public name: string;
    constructor(name: string) {
        this.name = name;
        channels.push(this);
    }
    postMessage(data: MessageEntreFenetres) { this.posted.push(data); }
    close() { /* rien */ }
    addEventListener() { /* rien */ }
    removeEventListener() { /* rien */ }
}

vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel);

// Les magasins factices gardent seulement les champs posés par chaque scénario.
const makeStore = vi.hoisted(() => <S extends object>() => {
    let state: Partial<S> = {};
    return {
        getState: () => state,
        setState: (updater: Partial<S> | ((state: Partial<S>) => Partial<S>)) => {
            state = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
        },
        subscribe: vi.fn<(listener: (state: Partial<S>) => void) => void>(),
    };
});

const stores = vi.hoisted(() => ({
    map: makeStore<ReturnType<typeof useMapStore.getState>>(),
    mapUI: makeStore<ReturnType<typeof useMapUIStore.getState>>(),
    whiteboard: makeStore<ReturnType<typeof useWhiteboardStore.getState>>(),
    clock: makeStore<ReturnType<typeof useClockStore.getState>>(),
    combat: makeStore<ReturnType<typeof useCombatStore.getState>>(),
}));

vi.mock('../modules/map/useMapStore', () => ({ useMapStore: stores.map }));
vi.mock('../modules/map/useMapUIStore', () => ({ useMapUIStore: stores.mapUI }));
vi.mock('../modules/whiteboard/useWhiteboardStore', () => ({ useWhiteboardStore: stores.whiteboard }));
vi.mock('../store/useClockStore', () => ({ useClockStore: stores.clock }));
vi.mock('../modules/combat/useCombatStore', () => ({ useCombatStore: stores.combat }));

const { stripProjectionTarget } = await import('./CrossWindowEventService');
let { crossWindowSync } = await import('./CrossWindowEventService');

/** Le canal créé par le singleton à l'import. */
const channel = () => channels[0];

/** Identifiant d'instance, déduit du premier message émis. */
function ownInstanceId(): string {
    crossWindowSync.broadcast('clock', {});
    const msg = channel().posted.pop();
    if (!msg) throw new Error('Le service doit émettre son identifiant.');
    return msg.senderId;
}

/** Simule l'arrivée d'un message venu d'une autre fenêtre. */
function receive(type: string, payload: unknown, senderId = 'autre-fenetre') {
    channel().onmessage?.({ data: { type, payload, senderId } });
}

beforeEach(() => {
    // Rôle explicite à chaque test. Une fenêtre secondaire n'émet pas tant
    // qu'elle n'a pas reçu l'état partagé (voir « garde de démarrage » plus bas) ;
    // les tests de protocole ci-dessous portent sur l'émission, pas sur cette
    // garde, et doivent donc partir d'une instance maître.
    crossWindowSync.init(true);
    channel().posted.length = 0;
    stores.map.setState({});
    stores.mapUI.setState({});
});

afterEach(() => {
    vi.useRealTimers();
});

describe('stripProjectionTarget', () => {
    it('retire la cible de projection', () => {
        expect(stripProjectionTarget({ paths: [], projectionTarget: null }))
            .toEqual({ paths: [] });
    });

    it('ne modifie pas le payload d\'origine', () => {
        // Le payload reçu peut être partagé avec d'autres destinataires.
        const original = { paths: [], projectionTarget: 'hub' };
        stripProjectionTarget(original);
        expect(original.projectionTarget).toBe('hub');
    });

    it('laisse intact un payload qui n\'en porte pas', () => {
        const payload = { paths: [] };
        expect(stripProjectionTarget(payload)).toBe(payload);
    });

    it('tolère l\'absence de payload', () => {
        expect(stripProjectionTarget(undefined)).toBeUndefined();
        expect(stripProjectionTarget(null)).toBeNull();
        expect(stripProjectionTarget('texte')).toBe('texte');
    });

    it('retire même une cible valide — la décision appartient au MJ', () => {
        expect(stripProjectionTarget({ projectionTarget: 'monitor' })).toEqual({});
    });
});

describe('broadcast', () => {
    it('émet le type, le payload et son identifiant d\'émetteur', () => {
        crossWindowSync.broadcast('map', { projectionTarget: 'hub' });

        expect(channel().posted).toHaveLength(1);
        expect(channel().posted[0]).toMatchObject({
            type: 'map',
            payload: { projectionTarget: 'hub' },
        });
        expect(typeof channel().posted[0].senderId).toBe('string');
    });
});

describe('verrous de jetons', () => {
    it('accorde un verrou libre et l\'annonce', () => {
        expect(crossWindowSync.requestLock('jeton-1')).toBe(true);
        expect(channel().posted.at(-1)).toMatchObject({ type: 'map:lock', payload: { tokenId: 'jeton-1' } });
    });

    it('ne considère pas comme verrouillé un jeton qu\'on détient soi-même', () => {
        crossWindowSync.requestLock('jeton-2');
        expect(crossWindowSync.isTokenLocked('jeton-2')).toBe(false);
    });

    it('refuse un jeton verrouillé par une autre fenêtre', () => {
        receive('map:lock', { tokenId: 'jeton-3' });

        expect(crossWindowSync.isTokenLocked('jeton-3')).toBe(true);
        expect(crossWindowSync.requestLock('jeton-3')).toBe(false);
    });

    it('libère un jeton sur annonce de déverrouillage', () => {
        receive('map:lock', { tokenId: 'jeton-4' });
        expect(crossWindowSync.isTokenLocked('jeton-4')).toBe(true);

        receive('map:unlock', { tokenId: 'jeton-4' });
        expect(crossWindowSync.isTokenLocked('jeton-4')).toBe(false);
    });

    it('reprend un verrou étranger périmé au bout de cinq secondes', () => {
        // Sans cette expiration, une fenêtre fermée en cours de glisser-déposer
        // immobiliserait le jeton définitivement.
        vi.useFakeTimers();
        receive('map:lock', { tokenId: 'jeton-5' });
        expect(crossWindowSync.requestLock('jeton-5')).toBe(false);

        vi.advanceTimersByTime(5001);

        expect(crossWindowSync.isTokenLocked('jeton-5')).toBe(false);
        expect(crossWindowSync.requestLock('jeton-5')).toBe(true);
    });

    it('relâche son propre verrou et l\'annonce', () => {
        crossWindowSync.requestLock('jeton-6');
        crossWindowSync.releaseLock('jeton-6');

        expect(channel().posted.at(-1)).toMatchObject({ type: 'map:unlock', payload: { tokenId: 'jeton-6' } });
        expect(crossWindowSync.isTokenLocked('jeton-6')).toBe(false);
    });
});

describe('filtrage des messages', () => {
    it('ignore des verrous mal formés sans interrompre le message suivant', () => {
        const version = crossWindowSync.getLocksVersion();
        for (const payload of [undefined, null, [], 'jeton', { tokenId: 42 }]) {
            expect(() => receive('map:lock', payload)).not.toThrow();
            expect(() => receive('map:unlock', payload)).not.toThrow();
        }
        expect(crossWindowSync.getLocksVersion()).toBe(version);
        receive('map:lock', { tokenId: 'apres-invalide' });
        expect(crossWindowSync.isTokenLocked('apres-invalide')).toBe(true);
    });

    it('un diff ne remplace pas les méthodes du magasin', () => {
        crossWindowSync.init(false);
        const modifier = vi.fn();
        stores.clock.setState({ timerRemaining: 8, setTimestamp: modifier });
        receive('clock', { timerRemaining: 0, setTimestamp: 'remplacer' });
        expect(stores.clock.getState().timerRemaining).toBe(0);
        expect(stores.clock.getState().setTimestamp).toBe(modifier);
    });

    it('ignore ses propres messages', () => {
        // Garde essentielle : sans elle, chaque diffusion se réappliquerait
        // localement et relancerait une diffusion.
        const self = ownInstanceId();
        channel().posted.length = 0;

        receive('map:lock', { tokenId: 'jeton-echo' }, self);

        expect(crossWindowSync.isTokenLocked('jeton-echo')).toBe(false);
    });

    it('applique la mise à jour d\'une autre fenêtre', () => {
        crossWindowSync.init(false); // fenêtre secondaire
        receive('clock', { timerRemaining: 42 });

        expect(stores.clock.getState().timerRemaining).toBe(42);
    });

    /*
      § 350, T3 (Clock-OS voyage avec la campagne) : après un changement de campagne, une fenêtre
      secondaire peut encore tenir les jauges de l'ancienne. Le meneur ne les reprend pas, et ce
      qu'il diffuse ne porte pas le rangement des autres campagnes.
    */
    it('le meneur n’adopte pas les jauges d’une fenêtre secondaire (§ 350)', () => {
        crossWindowSync.init(true);
        const deB = [{ id: 'b', name: 'B', totalSegments: 4, filledSegments: 1 }];
        stores.clock.setState({ tensions: deB });
        receive('clock', { tensions: [{ id: 'a', name: 'A', totalSegments: 4, filledSegments: 3 }] });
        expect(stores.clock.getState().tensions).toEqual(deB);
    });

    it('la diffusion de l’horloge ne porte pas le rangement des campagnes (§ 350)', () => {
        crossWindowSync.init(true);
        channel().posted.length = 0;
        stores.clock.setState({ tensions: [], campagneDeLHorloge: 'a', parCampagne: { b: { tensions: [] } } } as never);
        // Le magasin factice n'appelle pas ses abonnés : on appelle celui que le relais a posé.
        stores.clock.subscribe.mock.calls.at(-1)![0](stores.clock.getState());
        const envoi = channel().posted.filter(m => m.type === 'clock').pop();
        expect(envoi).toBeDefined();
        expect(envoi!.payload).not.toHaveProperty('parCampagne');
        expect(envoi!.payload).not.toHaveProperty('campagneDeLHorloge');
    });

    it('une fenêtre secondaire dessine la règle que le meneur lui envoie (T18)', () => {
        crossWindowSync.init(false);
        const mesure = { regle: null, cercles: { centre: { x: 5, y: 5 }, cercles: [{ category: 'Courte', label: 'Courte', rayonEnPixels: 40 }], auDela: null } };
        receive('map', { projectedMesure: mesure }, 'meneur');
        expect(stores.map.getState().projectedMesure).toEqual(mesure);
    });
});

/**
 * **La cible de projection de la carte appartient au MJ.**
 *
 * Trouvé par David le 2026-09-25 : un moment projetait sa carte sur le Player
 * Hub, et 24 ms plus tard le MJ adoptait le `projectionTarget: null` d'une
 * fenêtre secondaire — la carte « apparaît une seconde puis disparaît ». Le
 * tableau blanc avait déjà cette garde ; la carte, non.
 */
describe('flux de la carte — ce qu’une fenêtre secondaire peut dire', () => {
    const token = { id: 't1', name: 'PJ', avatar: '', x: 10, y: 20, size: 1 };

    it('le MJ remonte les positions et pings sans modifier une charge gelée', () => {
        stores.mapUI.setState({ isDraggingToken: false, selectedTokenId: null });
        stores.map.setState({ tokens: [token], projectedTokens: [token], projectionTarget: 'hub' });
        const ping = { id: 'p1', x: 3, y: 4, color: '#fff', createdAt: 1 };
        const charge = Object.freeze({
            projectionTarget: null,
            projectedTokens: Object.freeze([{ ...token, x: 70, y: 80 }]),
            projectedPings: Object.freeze([ping]),
        });
        expect(() => receive('map', charge)).not.toThrow();
        expect(stores.map.getState().tokens).toEqual([{ ...token, x: 70, y: 80 }]);
        expect(stores.map.getState().pings).toEqual([ping]);
        expect(stores.map.getState().projectionTarget).toBe('hub');
        expect(charge).not.toHaveProperty('tokens');
        expect(charge).not.toHaveProperty('pings');
        expect(charge.projectionTarget).toBeNull();
    });

    it('la fenêtre secondaire garde les deux positions locales du jeton saisi', () => {
        crossWindowSync.init(false);
        stores.mapUI.setState({ isDraggingToken: true, selectedTokenId: token.id });
        stores.map.setState({ tokens: [token], projectedTokens: [{ ...token, x: 30, y: 40 }] });
        const charge = Object.freeze({
            tokens: Object.freeze([{ ...token, x: 70, y: 80 }]),
            projectedTokens: Object.freeze([{ ...token, x: 90, y: 100 }]),
        });
        expect(() => receive('map', charge)).not.toThrow();
        expect(stores.map.getState().tokens).toEqual([token]);
        expect(stores.map.getState().projectedTokens).toEqual([{ ...token, x: 30, y: 40 }]);
        expect(charge.tokens[0].x).toBe(70);
        expect(charge.projectedTokens[0].x).toBe(90);
        stores.mapUI.setState({ isDraggingToken: false });
    });

    it('conserve météo, brouillard et effets tout en refusant les scalaires invalides', () => {
        crossWindowSync.init(false);
        const charge = { projectedWeatherType: 'snow', projectedWeatherIntensity: 0,
            projectedTimeOfDay: 'night', projectedFogDataUrl: null,
            projectedDangerZones: [], projectedMagicEffects: [], projectedIsMapMuted: false };
        receive('map', charge);
        expect(stores.map.getState()).toMatchObject(charge);
        receive('map', { projectedWeatherType: 'pluie-inventée', projectedTimeOfDay: 'day' });
        expect(stores.map.getState().projectedTimeOfDay).toBe('night');
    });

    it('le MJ garde SA cible quand une fenêtre secondaire en envoie une autre', () => {
        stores.map.setState({ projectionTarget: 'hub', projectedMapUrl: 'carte-egouts' });

        receive('map', { projectionTarget: null });

        expect(stores.map.getState().projectionTarget).toBe('hub');
    });

    it('ni SON moniteur — la carte ne change pas d’écran sur la parole d’une autre fenêtre', () => {
        stores.map.setState({ projectionTarget: 'monitor', ecranDeLaCarte: 'moniteur-2' });

        receive('map', { projectionTarget: 'monitor', ecranDeLaCarte: null });

        expect(stores.map.getState().ecranDeLaCarte).toBe('moniteur-2');
    });

    it('mais adopte ses pings — ça, c’est légitime', () => {
        stores.map.setState({ projectionTarget: 'hub', projectedPings: [] });
        const ping = { id: 'p-1', x: 10, y: 20, color: '#06b6d4', createdAt: 123 };

        receive('map', { projectionTarget: null, projectedPings: [ping] });

        expect(stores.map.getState().projectedPings).toEqual([ping]);
        expect(stores.map.getState().projectionTarget).toBe('hub');
    });

    /*
     * Chantier des échelles, T6, C22 : l'échelle de chaque carte appartient au meneur. Le
     * contrat entre fenêtres ne lit que les champs qu'il connaît ; cet essai garde qu'il
     * n'apprenne jamais ceux de l'échelle — un écho du Player Hub remettrait sinon une
     * échelle périmée.
     */
    it('ni l’échelle des cartes, ni la taille de la grille — elles appartiennent au meneur', () => {
        const echelle = { caseEnPixels: 72, decalage: { x: 0, y: 0 }, valeurDUneCase: 1.5, unite: 'm' as const,
            provenance: { taille: 'calee' as const, valeur: 'calee' as const }, acceptee: true };
        stores.map.setState({ projectionTarget: 'hub', echellesDesCartes: { 'a.jpg': echelle },
            echelle, propositionDEchelle: null, gridSize: 72 });

        receive('map', {
            projectedPings: [],
            echellesDesCartes: {},
            echelle: null,
            propositionDEchelle: { mapUrl: 'a.jpg', echelle: { ...echelle, caseEnPixels: 10 } },
            gridSize: 10,
        });

        expect(stores.map.getState().echellesDesCartes).toEqual({ 'a.jpg': echelle });
        expect(stores.map.getState().echelle).toEqual(echelle);
        expect(stores.map.getState().propositionDEchelle).toBeNull();
        expect(stores.map.getState().gridSize).toBe(72);
    });

    /**
     * T13 : le décalage de la grille projetée part du meneur. L'écho d'une fenêtre secondaire
     * (ou d'une fenêtre qui ne se déclare pas MJ) ne le remet pas à sa valeur d'avant.
     */
    it('le décalage de la grille projetée n’est pas repris d’un écho', () => {
        stores.map.setState({ projectionTarget: 'hub', projectedGridDecalage: { x: 12, y: 0 }, projectedGridSize: 70 });
        receive('map', { projectedPings: [], projectedGridDecalage: { x: 0, y: 0 } });
        expect(stores.map.getState().projectedGridDecalage).toEqual({ x: 12, y: 0 });
    });

    /**
     * T18 (C22) : la règle et les cercles du meneur partent vers les fenêtres ; l'écho d'une
     * fenêtre secondaire ne remet pas une règle qu'il vient de poser.
     */
    const mesure = { regle: { a: { x: 0, y: 0 }, b: { x: 1200, y: 0 }, texte: '36 m — Moyenne (−2)' }, cercles: null };

    it('la règle du meneur n’est pas reprise d’un écho', () => {
        stores.map.setState({ projectionTarget: 'hub', projectedMesure: null });
        receive('map', { projectedPings: [], projectedMesure: mesure });
        expect(stores.map.getState().projectedMesure).toBeNull();
    });

    it('la règle du meneur part vers les fenêtres quand elle change', () => {
        const abonne = stores.map.subscribe.mock.calls.at(-1)![0];
        // Une copie neuve : le magasin factice garde l'état de l'essai d'avant.
        const nouvelle = { ...mesure, regle: { ...mesure.regle } };
        stores.map.setState({ projectionTarget: 'hub', projectedMesure: nouvelle });
        abonne(stores.map.getState());
        const envoi = channel().posted.filter(m => m.type === 'map').at(-1);
        expect((envoi?.payload as { projectedMesure?: unknown }).projectedMesure).toEqual(mesure);
    });
});

describe('flux du tableau blanc — volume du payload', () => {
    /**
     * Abonné réel du store, récupéré depuis le `subscribe` substitué.
     * `init()` en réenregistre un à chaque test ; le dernier est celui de
     * l'instance dans son état courant.
     */
    const subscriber = () => stores.whiteboard.subscribe.mock.calls.at(-1)![0];

    const trace = (id: string): DrawingPath => ({ id, points: [], color: '#fff', width: 2, tool: 'brush' });

    /** État de tableau blanc minimal, hors tracé en cours pour éviter l'étranglement. */
    const wbState = (paths: DrawingPath[], extra: Partial<ReturnType<typeof useWhiteboardStore.getState>> = {}):
        Partial<ReturnType<typeof useWhiteboardStore.getState>> => ({
        paths,
        activePath: null,
        laserPointer: null,
        activeDrawerId: null,
        version: 1,
        projectionTarget: 'hub',
        ...extra,
    });

    const lastWhiteboard = () => {
        const message = channel().posted.filter(m => m.type === 'whiteboard').at(-1);
        if (!message) throw new Error('Aucun message de tableau blanc émis.');
        return message;
    };

    beforeEach(async () => {
        // Une instance neuve remet garde et cache à leur état de démarrage,
        // sans modifier les champs privés du service depuis le test.
        vi.resetModules();
        channels.length = 0;
        crossWindowSync = (await import('./CrossWindowEventService')).crossWindowSync;
        crossWindowSync.init(true);
    });

    it('un flux inconnu ou mal formé ne lève pas la garde de démarrage', () => {
        crossWindowSync.init(false);
        channel().posted.length = 0;
        receive('inconnu', {});
        receive('clock', { timerRemaining: 'non' });
        receive('map', null);
        subscriber()(wbState([]));
        expect(channel().posted).toHaveLength(0);
        receive('clock', { timerRemaining: 0 });
        subscriber()(wbState([]));
        expect(lastWhiteboard()).toBeDefined();
    });

    it('envoie les tracés au premier passage', () => {
        const paths = [trace('p1')];
        subscriber()(wbState(paths));

        expect(lastWhiteboard().payload.paths).toBe(paths);
    });

    it('les omet tant qu\'ils n\'ont pas changé', () => {
        // Le cas courant : c'est `activePath` ou `laserPointer` qui bouge, pas
        // les tracés. Les renvoyer coûtait 106 Ko par mise à jour.
        const paths = [trace('p1')];
        subscriber()(wbState(paths));
        subscriber()(wbState(paths, { laserPointer: { x: 0.5, y: 0.5 } }));

        const sent = lastWhiteboard().payload;
        expect(sent).not.toHaveProperty('paths');
        expect(sent.laserPointer).toEqual({ x: 0.5, y: 0.5 });
    });

    it('les renvoie dès que le tableau change', () => {
        const paths = [trace('p1')];
        subscriber()(wbState(paths));
        const suivants = [trace('p1'), trace('p2')];
        subscriber()(wbState(suivants));

        expect(lastWhiteboard().payload.paths).toBe(suivants);
    });

    it('renvoie aussi un tableau vidé — la référence change', () => {
        // Effacer le tableau produit un nouveau tableau vide. Sans cela, un
        // effacement serait le seul changement jamais transmis.
        subscriber()(wbState([trace('p1')]));
        subscriber()(wbState([]));

        expect(lastWhiteboard().payload.paths).toEqual([]);
    });

    it('ne considère pas comme envoyés des tracés retenus par la garde de démarrage', () => {
        // Une fenêtre secondaire n'émet rien avant d'avoir reçu l'état partagé.
        // Si elle notait quand même ce qu'elle « a envoyé », les tracés
        // manqueraient définitivement une fois la garde levée.
        crossWindowSync.init(false);
        channel().posted.length = 0;

        const paths = [trace('p1')];
        subscriber()(wbState(paths));
        expect(channel().posted).toHaveLength(0);

        receive('clock', { timerRemaining: 1 }); // lève la garde
        subscriber()(wbState(paths));

        expect(lastWhiteboard().payload.paths).toBe(paths);
    });
});

describe('garde anti-boucle', () => {
    it('signale une synchronisation en cours pendant l\'application', () => {
        crossWindowSync.init(false);

        // isSyncing doit être vrai *pendant* l'application, pour que les
        // abonnés aux stores n'en rediffusent pas l'effet.
        let seenDuringApply: boolean | null = null;
        const setStateInitial = stores.combat.setState;
        stores.combat.setState = () => {
            seenDuringApply = crossWindowSync.isSyncing();
        };
        try {
            receive('combat', { round: 3 });
        } finally {
            stores.combat.setState = setStateInitial;
        }

        expect(seenDuringApply).toBe(true);
        expect(crossWindowSync.isSyncing()).toBe(false);
    });
});

/*
  § 351, T5 (13/12/2026) : le Player Hub d'Electron relit Clock-OS à son ouverture seulement. La
  date du monde, lue chez le meneur, part avec l'horloge ; une fenêtre secondaire ne la renvoie pas.
*/
describe('la date du calendrier entre les fenêtres', () => {
    const HEURES = ['Le Vaisseau', 'La Sirène', 'Le Faucon', 'La Couronne', 'Le Dragon', 'Les Épées',
        'La Lyre', 'Le Serpent', 'Le Poisson Acrobate', "L'Araignée", 'Le Roseau', 'Le Château Dormant'];
    const horlogeDuMeneur = (visible: boolean) => ({
        mode: 'fantasy', horlogeVueParLesJoueurs: visible, activeCalendarId: 'reve', tensions: [],
        calendars: { reve: { id: 'reve', name: 'Rêve', daysPerWeek: 7, hoursPerDay: 12, minutesPerHour: 120,
            months: [{ name: 'Vaisseau', days: 28 }], nomsDesHeures: HEURES } },
        getFantasyDate: () => ({ year: 1, monthIndex: 0, day: 14, hour: 2, minute: 45, second: 30 }),
    }) as never;
    const diffuser = () => {
        channel().posted.length = 0;
        stores.clock.subscribe.mock.calls.at(-1)![0](stores.clock.getState());
        return channel().posted.filter(m => m.type === 'clock').pop()?.payload as Record<string, unknown> | undefined;
    };

    it('le meneur diffuse la date déjà lue', () => {
        crossWindowSync.init(true);
        stores.clock.setState(horlogeDuMeneur(true));
        const envoi = diffuser();
        expect(envoi?.dateDuCalendrier).toMatchObject({ ligne: '14 Vaisseau 1 · Le Faucon', hh: '03', minutesParHeure: 120, nomsDesHeures: HEURES });
    });

    it('⛔ horloge cachée : le meneur diffuse une lecture vide, qui efface la précédente', () => {
        crossWindowSync.init(true);
        stores.clock.setState(horlogeDuMeneur(false));
        const envoi = diffuser();
        expect(envoi).toHaveProperty('dateDuCalendrier', null);
    });

    it('une fenêtre secondaire ne la renvoie pas', () => {
        crossWindowSync.init(false);
        receive('clock', { timerRemaining: 1 }); // lève la garde de démarrage
        stores.clock.setState(horlogeDuMeneur(true));
        const envoi = diffuser();
        expect(envoi).toBeDefined();
        expect(envoi).not.toHaveProperty('dateDuCalendrier');
    });

    it('une fenêtre secondaire range la date reçue, et refuse une date malformée', () => {
        crossWindowSync.init(false);
        stores.clock.setState({ dateDuCalendrier: undefined });
        const lecture = { ligne: '14 Vaisseau 1 · Le Faucon', h: 2, m: 45, s: 30, hh: '03', minutesParHeure: 120, heuresParTour: 12 };
        receive('clock', { dateDuCalendrier: lecture }, 'meneur');
        expect(stores.clock.getState().dateDuCalendrier).toEqual(lecture);
        receive('clock', { dateDuCalendrier: { ...lecture, minutesParHeure: 0 } }, 'meneur');
        expect(stores.clock.getState().dateDuCalendrier).toEqual(lecture);
        receive('clock', { dateDuCalendrier: null }, 'meneur');
        expect(stores.clock.getState().dateDuCalendrier).toBeNull();
    });
});
