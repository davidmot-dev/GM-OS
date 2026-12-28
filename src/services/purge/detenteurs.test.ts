import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { SessionOSState } from '../../modules/session/useSessionOSStore';
import type { Journal } from '../../modules/journal/types';
import type { StoryboardMoment } from '../../modules/storyboard/useStoryboardStore';
import type { FavoriteEntity } from '../../modules/favorite/useFavoriteStore';
import type { Playlist } from '../../modules/music/useMusicStore';
import type { Atmosphere } from '../../modules/sound/useSoundStore';
import type { GabaritDAdversaire } from '../../modules/combat/useBestiaireStore';
import type { GemDefinition } from '../../stores/useGemStore';
import type { QuestionNotee } from '../../modules/ai/lacunes/useJournalDesLacunes';
import type { CibleCampagne } from './detenteursDeLaCampagne';
import type { CiblePilote } from './detenteursDuPilote';
import type { Detenteur } from './typesDeLaPurge';
import { etatDUsine, type HorlogeDeLaCampagne } from '../../modules/clock/logic/horlogeDeLaCampagne';

/**
 * **Ce que chaque détenteur rend, et surtout ce qu'il ne rend pas.**
 *
 * Chaque cas ci-dessous correspond à un résidu réel — quelque chose qui
 * survivait à la suppression et revenait polluer la tentative suivante — ou à un
 * garde-fou dont l'absence aurait détruit plus que la cible. *Un test de purge
 * qui ne vérifie que ce qui part ne vérifie que la moitié intéressante.*
 */

/**
 * Un magasin mimé : `getState` et `setState`, c'est tout ce que les registres
 * emploient.
 *
 * ⚠️ L'état de départ est une **fabrique**, et pas une valeur. `structuredClone`
 * ne sait pas copier une fonction, et le magasin de session en porte trois
 * (`deleteCampaign` et ses voisines) : cloner aurait échoué au premier
 * remontage, pas au premier test.
 */
function magasin<T extends object>(faire: () => T) {
    let etat = faire();
    return {
        getState: () => etat,
        setState: (maj: Partial<T> | ((e: T) => Partial<T>)) => {
            etat = { ...etat, ...(typeof maj === 'function' ? maj(etat) : maj) };
        },
        remettre: () => { etat = faire(); },
        lire: () => etat,
    };
}

/* Les fixtures ne portent que les champs utiles au recensement et à la purge.
   Leurs projections reprennent les modèles réels, sans prétendre fournir les
   magasins complets. Le jeu et le titre ne servent que dans certains cas. */
type CampagneDeTest = Pick<SessionOSState['campaigns'][number], 'id' | 'name'>
    & Partial<Pick<SessionOSState['campaigns'][number], 'system'>>;
type PiloteDeTest = Pick<SessionOSState['customGameDrivers'][number], 'id' | 'name' | 'templateId'>;
type ModeleDeTest = Pick<SessionOSState['customSheetTemplates'][number], 'id'>
    & Partial<Pick<SessionOSState['customSheetTemplates'][number], 'name'>>;
type JournalDeTest = Pick<Journal, 'id' | 'campaignId'> & Partial<Pick<Journal, 'title'>>;

const session = magasin(() => ({
    campaigns: [] as CampagneDeTest[],
    scenes: [] as Pick<SessionOSState['scenes'][number], 'id' | 'campaignId'>[],
    sessions: [] as SessionOSState['sessions'],
    entities: [] as SessionOSState['entities'],
    atlasMaps: [] as SessionOSState['atlasMaps'],
    wikiEntries: [] as SessionOSState['wikiEntries'],
    timelineEvents: [] as SessionOSState['timelineEvents'],
    clues: [] as SessionOSState['clues'],
    actes: [] as SessionOSState['actes'],
    players: [] as SessionOSState['players'],
    lootPool: [] as SessionOSState['lootPool'],
    lootHistory: [] as SessionOSState['lootHistory'],
    decks: [] as Pick<SessionOSState['decks'][number], 'id' | 'systemId' | 'importe'>[],
    deckStates: {} as Record<string, unknown>,
    customGameDrivers: [] as PiloteDeTest[],
    customSheetTemplates: [] as ModeleDeTest[],
    deleteCampaign: vi.fn<SessionOSState['deleteCampaign']>(),
    deleteGameDriver: vi.fn<SessionOSState['deleteGameDriver']>(),
    deleteSheetTemplate: vi.fn<SessionOSState['deleteSheetTemplate']>(),
}));
const journal = magasin(() => ({ journals: [] as JournalDeTest[] }));
const storyboard = magasin(() => ({ moments: [] as Pick<StoryboardMoment, 'id' | 'campaignId'>[] }));
const ressources = magasin(() => ({ reserves: {} as Record<string, unknown> }));
const favoris = magasin(() => ({ favorites: [] as FavoriteEntity[] }));
const musique = magasin(() => ({ playlists: [] as Pick<Playlist, 'id' | 'name' | 'campagneId'>[] }));
const combat = magasin(() => ({ combatsGares: {} as Record<string, unknown> }));
const son = magasin(() => ({ atmospheres: [] as Pick<Atmosphere, 'id' | 'name' | 'campagneId'>[] }));
const lumiere = magasin(() => ({ scenes: {} as Record<string, { id: string; campagneId?: string | null; lightStates?: Record<string, unknown> | null }> }));
const bestiaire = magasin(() => ({
    gabarits: [] as Pick<GabaritDAdversaire, 'id' | 'jeuId'>[],
    repartitions: {} as Record<string, unknown>,
}));
const gemmes = magasin(() => ({ gems: [] as Pick<GemDefinition, 'id' | 'name' | 'systemOverrides'>[] }));
const ulanzi = magasin(() => ({ selection: {} as Record<string, unknown> }));
const lacunes = magasin(() => ({ questions: [] as QuestionNotee[] }));
const horloges = magasin(() => ({ ...etatDUsine(1_000), campagneDeLHorloge: null as string | null, parCampagne: {} as Record<string, HorlogeDeLaCampagne>, calendars: {} }));

vi.mock('../../modules/session/useSessionOSStore', () => ({ useSessionOSStore: session }));
vi.mock('../../modules/journal/useJournalStore', () => ({ useJournalStore: journal }));
vi.mock('../../modules/storyboard/useStoryboardStore', () => ({ useStoryboardStore: storyboard }));
vi.mock('../../modules/table/useRessourcesDeTableStore', () => ({ useRessourcesDeTableStore: ressources }));
vi.mock('../../modules/favorite/useFavoriteStore', () => ({ useFavoriteStore: favoris }));
vi.mock('../../modules/music/useMusicStore', () => ({ useMusicStore: musique }));
vi.mock('../../modules/combat/useCombatStore', () => ({ useCombatStore: combat }));
vi.mock('../../modules/sound/useSoundStore', () => ({ useSoundStore: son }));
vi.mock('../../modules/light/useLightStore', () => ({ useLightStore: lumiere }));
vi.mock('../../modules/combat/useBestiaireStore', () => ({ useBestiaireStore: bestiaire }));
vi.mock('../../stores/useGemStore', () => ({ useGemStore: gemmes }));
vi.mock('../../modules/ulanzi/useUlanziStore', () => ({ useUlanziStore: ulanzi }));
vi.mock('../../modules/ai/lacunes/useJournalDesLacunes', () => ({ useJournalDesLacunes: lacunes }));
vi.mock('../../store/useClockStore', () => ({ useClockStore: horloges }));
vi.mock('../../data/defaultSheetTemplates', () => ({
    DEFAULT_SHEET_TEMPLATES: [{ id: 'tpl-integre', name: 'Référence', isBuiltin: true }],
}));
vi.mock('../../modules/session/store/tousLesPilotes', () => ({
    tousLesPilotes: (customs: PiloteDeTest[]) => customs,
}));

const {
    LES_DETENTEURS_DE_CAMPAGNE, cibleDeLaCampagne,
} = await import('./detenteursDeLaCampagne');
const {
    LES_DETENTEURS_DE_PILOTE, cibleDuPilote, campagnesDuPilote, modeleAEmporter,
} = await import('./detenteursDuPilote');
const { recenserLesDetenteurs, purgerLesDetenteurs } = await import('./typesDeLaPurge');

const tous = [session, journal, storyboard, ressources, favoris, musique, combat, son, lumiere,
    bestiaire, gemmes, ulanzi, lacunes, horloges];

beforeEach(() => {
    tous.forEach(m => m.remettre());
    vi.clearAllMocks();
});

function detenteur<Cible>(liste: readonly Detenteur<Cible>[], nom: string): Detenteur<Cible> {
    const trouve = liste.find(d => d.module === nom);
    if (!trouve) throw new Error(`Détenteur absent du registre : ${nom}`);
    return trouve;
}

describe('la cible d’une campagne fige ses scènes', () => {
    it('emporte la liste des scènes, parce que Session-OS va les effacer', () => {
        session.setState({
            campaigns: [{ id: 'c1', name: 'Milo' }],
            scenes: [{ id: 's1', campaignId: 'c1' }, { id: 's2', campaignId: 'c2' }],
        });
        expect(cibleDeLaCampagne('c1')).toEqual({ id: 'c1', nom: 'Milo', sceneIds: ['s1'] });
    });

    it('rend null pour une campagne qui n’existe plus', () => {
        expect(cibleDeLaCampagne('fantome')).toBeNull();
    });
});

describe('les résidus d’une campagne', () => {
    const cible: CibleCampagne = { id: 'c1', nom: 'Milo', sceneIds: ['s1', 's2'] };

    it('Combat-OS rend les combats garés de SES scènes, et laisse les autres', () => {
        /*
          Le cas qui justifie la cible figée : les combats garés sont rangés par
          `sceneId`, et Session-OS efface les scènes. Un détenteur qui relirait
          le magasin après lui ne trouverait plus rien à rendre.
        */
        combat.setState({ combatsGares: { s1: {}, s2: {}, sAutre: {} } });
        const d = detenteur(LES_DETENTEURS_DE_CAMPAGNE, 'Combat-OS');

        expect(d.recenser(cible)).toEqual([{ sujet: 'combats garés sur ses scènes', compte: 2 }]);
        d.purger(cible);
        expect(Object.keys(combat.lire().combatsGares)).toEqual(['sAutre']);
    });

    it('Music-OS DÉTACHE la playlist au lieu de l’effacer', () => {
        /*
          Une playlist est un travail d'écoute et de niveaux, réutilisable ;
          l'étiquette de campagne est un tri, pas une cloison. Sans étiquette,
          elle est commune — c'est la règle d'août, pas une exception d'ici.
        */
        musique.setState({
            playlists: [
                { id: 'p1', name: 'Tension', campagneId: 'c1' },
                { id: 'p2', name: 'Voyage', campagneId: null },
            ],
        });
        const d = detenteur(LES_DETENTEURS_DE_CAMPAGNE, 'Music-OS');

        expect(d.recenser(cible)).toEqual([{ sujet: 'playlists étiquetées', compte: 1 }]);
        d.purger(cible);
        expect(musique.lire().playlists).toHaveLength(2);
        expect(musique.lire().playlists[0].campagneId).toBeNull();
    });

    it('Sound DÉTACHE l’ambiance, comme Music-OS', () => {
        son.setState({ atmospheres: [
            { id: 'a1', name: 'Pluie de néon', campagneId: 'c1' },
            { id: 'a2', name: 'Taverne', campagneId: null },
        ] });
        const d = detenteur(LES_DETENTEURS_DE_CAMPAGNE, 'Sound');
        expect(d.recenser(cible)).toEqual([{ sujet: 'ambiances étiquetées', compte: 1 }]);
        d.purger(cible);
        expect(son.lire().atmospheres.map(a => a.campagneId)).toEqual([null, null]);
    });

    it('Light-OS rend communes ses tuiles réglées et retire les cases vides de son râtelier', () => {
        lumiere.setState({ scenes: {
            t1: { id: 't1', campagneId: 'c1', lightStates: { lampe: { on: true } } },
            t2: { id: 't2', campagneId: 'c1', lightStates: {} },
            t3: { id: 't3', campagneId: 'cAutre', lightStates: {} },
            t4: { id: 't4', campagneId: null, lightStates: { lampe: { on: false } } },
        } });
        const d = detenteur(LES_DETENTEURS_DE_CAMPAGNE, 'Light-OS');
        expect(d.recenser(cible)).toEqual([
            { sujet: 'tuiles réglées (rendues communes)', compte: 1 },
            { sujet: 'cases vides de son râtelier', compte: 1 },
        ]);
        d.purger(cible);
        const apres = lumiere.lire().scenes;
        expect(Object.keys(apres).sort()).toEqual(['t1', 't3', 't4']);
        expect(apres.t1.campagneId).toBeNull();
        expect(apres.t3.campagneId).toBe('cAutre');
    });

    it('le journal ne part que s’il porte l’identifiant, jamais sur un nom qui se ressemble', () => {
        journal.setState({
            journals: [
                { id: 'j1', title: 'Milo - 12/09', campaignId: 'c1' },
                { id: 'j2', title: 'Milo - 03/08' },            // d'avant le rattachement
                { id: 'j3', title: 'Autre', campaignId: 'c9' },
            ],
        });
        const d = detenteur(LES_DETENTEURS_DE_CAMPAGNE, 'Journal de séance');

        expect(d.recenser(cible)).toEqual([{ sujet: 'journaux', compte: 1 }]);
        d.purger(cible);
        expect(journal.lire().journals.map(j => j.id)).toEqual(['j2', 'j3']);
    });

    it('les réserves de table partent par campagne, et elles seules', () => {
        ressources.setState({ reserves: { c1: { impulsion: 3 }, c2: { impulsion: 1 } } });
        const d = detenteur(LES_DETENTEURS_DE_CAMPAGNE, 'Réserves de table');

        expect(d.recenser(cible)).toEqual([{ sujet: 'réserves suivies', compte: 1 }]);
        d.purger(cible);
        expect(Object.keys(ressources.lire().reserves)).toEqual(['c2']);
    });

    /* Clock-OS, § 350, T6 (C11) : l'horloge de la campagne part avec elle. */
    it('Clock-OS rend l’horloge rangée de la campagne, et laisse celles des autres', () => {
        const jauges = [{ id: 'j1', name: 'Rituel', totalSegments: 8, filledSegments: 3 }, { id: 'j2', name: 'Garde', totalSegments: 4, filledSegments: 0 }];
        horloges.setState({ campagneDeLHorloge: 'c2', parCampagne: { c1: { ...etatDUsine(5), tensions: jauges }, c3: etatDUsine(6) } });
        const d = detenteur(LES_DETENTEURS_DE_CAMPAGNE, 'Clock-OS');

        expect(d.recenser(cible)).toEqual([
            { sujet: 'horloge (heure, minuteur, réglages)', compte: 1 },
            { sujet: 'jauges', compte: 2 },
        ]);
        d.purger(cible);
        expect(Object.keys(horloges.lire().parCampagne)).toEqual(['c3']);
        expect(horloges.lire().campagneDeLHorloge).toBe('c2');
    });

    it('Clock-OS remet à l’usine, sans propriétaire, l’horloge ouverte de la campagne supprimée', () => {
        horloges.setState({ campagneDeLHorloge: 'c1', tensions: [{ id: 'j1', name: 'Rituel', totalSegments: 8, filledSegments: 3 }], timerLabel: 'Bombe' });
        const d = detenteur(LES_DETENTEURS_DE_CAMPAGNE, 'Clock-OS');

        expect(d.recenser(cible)).toEqual([
            { sujet: 'horloge (heure, minuteur, réglages)', compte: 1 },
            { sujet: 'jauges', compte: 1 },
        ]);
        d.purger(cible);
        expect(horloges.lire()).toMatchObject({ campagneDeLHorloge: null, tensions: [], timerLabel: '' });
    });

    it('Clock-OS ne recense rien pour une campagne qui n’a jamais eu d’horloge', () => {
        horloges.setState({ campagneDeLHorloge: 'c2', parCampagne: {} });
        expect(detenteur(LES_DETENTEURS_DE_CAMPAGNE, 'Clock-OS').recenser(cible)).toEqual([]);
    });

    it('le recensement ne montre aucun module qui n’a rien', () => {
        // Un module à zéro dans la liste ferait croire qu'il reste à décider.
        const recensement = recenserLesDetenteurs(LES_DETENTEURS_DE_CAMPAGNE, cible);
        expect(recensement.modules.every(m => m.total > 0)).toBe(true);
    });

    it('un module muet rend le recensement incomplet, et il est nommé', () => {
        const fautif: Detenteur<CibleCampagne>[] = [{
            module: 'Fautif',
            recenser: () => { throw new Error('magasin illisible'); },
            purger: () => undefined,
        }];
        const recensement = recenserLesDetenteurs(fautif, cible);
        expect(recensement.complet).toBe(false);
        expect(recensement.modulesEnEchec).toEqual(['Fautif']);
    });

    it('purger ne touche QUE les modules cochés', () => {
        journal.setState({ journals: [{ id: 'j1', campaignId: 'c1' }] });
        storyboard.setState({ moments: [{ id: 'm1', campaignId: 'c1' }] });

        purgerLesDetenteurs(LES_DETENTEURS_DE_CAMPAGNE, cible, ['Storyboard']);

        expect(storyboard.lire().moments).toEqual([]);
        expect(journal.lire().journals).toHaveLength(1);
    });
});

describe('les garde-fous d’un pilote', () => {
    it('refuse d’emporter un modèle de fiche que partage un autre pilote', () => {
        session.setState({
            customGameDrivers: [
                { id: 'jeu-a', name: 'A', templateId: 'tpl-1' },
                { id: 'jeu-b', name: 'B', templateId: 'tpl-1' },
            ],
            customSheetTemplates: [{ id: 'tpl-1', name: 'Commun' }],
        });
        expect(modeleAEmporter('jeu-a')).toBeUndefined();
    });

    it('refuse d’emporter un modèle intégré au code', () => {
        session.setState({
            customGameDrivers: [{ id: 'jeu-a', name: 'A', templateId: 'tpl-integre' }],
            customSheetTemplates: [],
        });
        expect(modeleAEmporter('jeu-a')).toBeUndefined();
    });

    it('emporte le modèle qui n’appartient qu’à lui', () => {
        session.setState({
            customGameDrivers: [{ id: 'jeu-a', name: 'A', templateId: 'tpl-1' }],
            customSheetTemplates: [{ id: 'tpl-1', name: 'À lui' }],
        });
        expect(modeleAEmporter('jeu-a')).toBe('tpl-1');
    });

    it('nomme les campagnes qui jouent encore ce pilote', () => {
        session.setState({
            campaigns: [
                { id: 'c1', name: 'Milo', system: 'jeu-a' },
                { id: 'c2', name: 'Hadley', system: 'jeu-b' },
            ],
        });
        expect(campagnesDuPilote('jeu-a')).toEqual([{ id: 'c1', nom: 'Milo' }]);
    });
});

describe('les résidus d’un pilote', () => {
    const cible: CiblePilote = { id: 'alien', nom: 'Alien' };

    it('le bestiaire rend ses gabarits et ses répartitions', () => {
        bestiaire.setState({
            gabarits: [{ id: 'g1', jeuId: 'alien' }, { id: 'g2', jeuId: 'dune' }],
            repartitions: { 'alien:brute': {}, 'dune:brute': {} },
        });
        const d = detenteur(LES_DETENTEURS_DE_PILOTE, 'Bestiaire');

        expect(d.recenser(cible)).toEqual([
            { sujet: 'gabarits d’adversaires', compte: 1 },
            { sujet: 'répartitions de champs validées', compte: 1 },
        ]);
        d.purger(cible);
        expect(bestiaire.lire().gabarits).toHaveLength(1);
        expect(Object.keys(bestiaire.lire().repartitions)).toEqual(['dune:brute']);
    });

    it('un identifiant préfixe d’un autre n’emporte pas ses répartitions', () => {
        // `dnd` ne doit pas emporter `dnd-5e` : la clé est `jeuId:archetype`,
        // donc c'est le deux-points qui fait la frontière, pas une inclusion.
        bestiaire.setState({ gabarits: [], repartitions: { 'dnd-5e:brute': {} } });
        detenteur(LES_DETENTEURS_DE_PILOTE, 'Bestiaire').purger({ id: 'dnd', nom: 'D&D' });
        expect(Object.keys(bestiaire.lire().repartitions)).toEqual(['dnd-5e:brute']);
    });

    it('le cortex perd sa consigne pour ce jeu, et reste debout', () => {
        gemmes.setState({
            gems: [{ id: 'sage', name: 'Sage', systemOverrides: { alien: 'parle bas', dune: 'parle sec' } }],
        });
        const d = detenteur(LES_DETENTEURS_DE_PILOTE, 'Cortex — consignes du jeu');

        expect(d.recenser(cible)).toEqual([{ sujet: 'cortex portant une consigne pour ce jeu', compte: 1 }]);
        d.purger(cible);
        expect(gemmes.lire().gems).toHaveLength(1);
        expect(gemmes.lire().gems[0].systemOverrides).toEqual({ dune: 'parle sec' });
    });

    it('Deck-OS rend les paquets du jeu ET l’état de ces paquets', () => {
        /*
          Le paquet dit `systemId` là où la campagne dit `system` : deux noms
          pour la même chose. Et l'état d'un paquet vit dans une carte à part —
          l'oublier laisserait des mains de cartes sans paquet.
        */
        session.setState({
            decks: [{ id: 'd1', systemId: 'alien' }, { id: 'd2', systemId: 'dune' }],
            deckStates: { d1: { piochees: 3 }, d2: { piochees: 0 } },
        });
        const d = detenteur(LES_DETENTEURS_DE_PILOTE, 'Deck-OS');

        expect(d.recenser(cible)).toEqual([{ sujet: 'paquets de ce jeu', compte: 1 }]);
        d.purger(cible);
        expect(session.lire().decks.map(x => x.id)).toEqual(['d2']);
        expect(Object.keys(session.lire().deckStates)).toEqual(['d2']);
    });

    it('Deck-OS efface les images des paquets importés du jeu, sauf celles qu’un autre jeu cite', () => {
        const effacer = vi.fn().mockResolvedValue(true);
        vi.stubGlobal('window', Object.assign(window, { appBridge: { paquets: { effacer } } }));
        session.setState({
            decks: [
                { id: 'd1', systemId: 'alien', importe: { dossierId: 'x', le: 0 } },
                { id: 'd2', systemId: 'dune', importe: { dossierId: 'y', le: 0 } },
            ],
            deckStates: {},
        });
        detenteur(LES_DETENTEURS_DE_PILOTE, 'Deck-OS').purger(cible);
        expect(effacer).toHaveBeenCalledWith('x', ['y']);
        vi.unstubAllGlobals();
        delete window.appBridge;
    });

    it('la Forge retire le modèle AVANT le pilote', () => {
        /*
          L'ordre compte : une fois le pilote parti, plus rien ne sait à qui le
          modèle appartenait. La cible le porte, donc l'ordre est tenu ici — le
          test garde la raison visible.
        */
        session.setState({
            customGameDrivers: [{ id: 'alien', name: 'Alien', templateId: 'tpl-1' }],
            customSheetTemplates: [{ id: 'tpl-1' }],
        });
        const pilote = cibleDuPilote('alien', 'systems/alien');
        expect(pilote?.templateIdAEmporter).toBe('tpl-1');

        detenteur(LES_DETENTEURS_DE_PILOTE, 'Forge — pilote et modèle').purger(pilote!);
        expect(session.lire().deleteSheetTemplate).toHaveBeenCalledWith('tpl-1');
        expect(session.lire().deleteGameDriver).toHaveBeenCalledWith('alien');
    });
});
