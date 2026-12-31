import { describe, it, expect } from 'vitest';
import { caviarderPourLesJoueurs, champsDuMeneur, MASQUE, sansLesChampsDuMeneur } from './caviardageDesJoueurs';
import { CLE_PROGRESSION_ALIEN } from '../../dice/systemes/progressionAlien';

/**
 * **Ce que la table des joueurs ne reçoit jamais** — S1, S2, S5 de l'audit du
 * 2026-10-22. Chaque secret porte un marqueur ; on cherche le marqueur dans la
 * charge sérialisée, telle qu'elle partirait sur le réseau. *Un secret caviardé
 * à l'affichage est déjà déposé sur l'appareil.*
 */
const SECRETS = [
    'SECRET-NOTE-PRIVEE', 'SECRET-MESSAGE', 'SECRET-AVIS', 'SECRET-ACTE', 'SECRET-SCENE',
    'SECRET-INDICE-CACHE', 'SECRET-WIKI', 'SECRET-LIEU', 'SECRET-CAMPAGNE', 'SECRET-PERSONNAGE',
    'SECRET-ENTITE', 'SECRET-JEU-ENTITE', 'SECRET-COMBATTANT', 'SECRET-OBJECTIF-ALIEN', 'SECRET-INDICE-NON-REVELE',
    'SECRET-SEANCE-ACTIVE', 'SECRET-SEANCE-PREVUE', 'SECRET-SEANCE-TERMINEE',
];

const CHARGE = {
    notes: { public: 'Notes publiques', private: 'SECRET-NOTE-PRIVEE' },
    messages: [{ id: 'm1', texte: 'SECRET-MESSAGE' }],
    lectureDuMeneur: {
        actes: [{ id: 'a1', titre: 'Acte I', notesDuMeneur: 'SECRET-ACTE' }],
        scenes: [{ id: 's1', titre: 'Scène 1', notesDuMeneur: 'SECRET-SCENE' }],
        wikiEntries: [{ id: 'w1', contenu: 'SECRET-WIKI' }],
        clues: [{ id: 'c1', content: 'SECRET-INDICE-CACHE', isRevealed: false }],
    },
    session: {
        sessions: [
            { id: 'se1', title: 'Séance 1', status: 'active', publicSummary: 'Résumé public actif', gmSecrets: 'SECRET-SEANCE-ACTIVE', feedbacks: [{ texte: 'SECRET-AVIS' }] },
            { id: 'se2', title: 'Séance 2', status: 'planned', publicSummary: 'Résumé public prévu', gmSecrets: 'SECRET-SEANCE-PREVUE' },
            { id: 'se3', title: 'Séance 3', status: 'completed', publicSummary: 'Résumé public terminé', gmSecrets: 'SECRET-SEANCE-TERMINEE' },
        ],
        clues: [
            { id: 'i1', title: 'La lettre', content: 'Indice trouvé', isRevealed: true },
            { id: 'i2', title: 'Le registre', content: 'SECRET-INDICE-NON-REVELE', isRevealed: false },
        ],
        campaigns: [{ id: 'camp', name: 'La campagne', notes: 'Notes de campagne', gmNotes: 'SECRET-CAMPAGNE' }],
        atlasMaps: [{ id: 'lieu', isVisited: true, name: 'Le port', narrativeDescription: 'Un port gris', gmNotes: 'SECRET-LIEU' }],
        players: [{ id: 'j', characters: [{ id: 'pj', name: 'Ilya', playerNotes: 'Mes notes', gmNotes: 'SECRET-PERSONNAGE',
            sheetData: { [CLE_PROGRESSION_ALIEN]: { objectifs: { a1: 'SECRET-OBJECTIF-ALIEN' }, remis: {}, meritesActes: {} } } }] }],
        entities: [{ id: 'e', isVisibleByPlayers: true, name: 'Le Préfet', description: 'Un homme pâle', gmSecretInfo: 'SECRET-ENTITE', roleplayingNotes: 'SECRET-JEU-ENTITE' }],
    },
    combat: { combatants: [{ id: 'k', name: 'Garde', gmSecretInfo: 'SECRET-COMBATTANT', roleplayingNotes: '' }], round: 2 },
};

describe('ce que la table des joueurs ne reçoit jamais', () => {
    const serialise = JSON.stringify(caviarderPourLesJoueurs(CHARGE));

    it.each(SECRETS)('« %s » ne part pas', secret => {
        expect(serialise).not.toContain(secret);
    });

    it('la trame du meneur et son fil ne partent pas du tout', () => {
        const c = caviarderPourLesJoueurs(CHARGE) as Record<string, unknown>;
        expect(c).not.toHaveProperty('lectureDuMeneur');
        expect(c).not.toHaveProperty('messages');
    });

    it('ce qui est public reste, et les champs gardent leur place', () => {
        const c = caviarderPourLesJoueurs(CHARGE);
        expect(c.notes).toEqual({ public: 'Notes publiques', private: MASQUE });
        expect(c.session.campaigns[0]).toEqual({ id: 'camp', name: 'La campagne', notes: 'Notes de campagne', gmNotes: '' });
        expect(c.session.atlasMaps[0].narrativeDescription).toBe('Un port gris');
        expect(c.session.players[0].characters[0].playerNotes).toBe('Mes notes');
        expect(c.session.entities[0]).toMatchObject({ description: 'Un homme pâle', gmSecretInfo: MASQUE, roleplayingNotes: MASQUE });
        expect(c.session.sessions).toEqual(CHARGE.session.sessions.map(({ feedbacks: _avis, ...s }) => ({ ...s, gmSecrets: '' })));
        expect(c.session.clues).toEqual([{ id: 'i1', title: 'La lettre', content: 'Indice trouvé', isRevealed: true }]);
        expect(c.combat.round).toBe(2);
    });

    it('ne touche pas la charge reçue : le meneur garde la sienne', () => {
        const copie = JSON.parse(JSON.stringify(CHARGE));
        caviarderPourLesJoueurs(CHARGE);
        expect(CHARGE).toEqual(copie);
    });

    it('laisse passer les ordres sans secret, tels quels', () => {
        expect(caviarderPourLesJoueurs({ type: 'FULL_RESET' })).toEqual({ type: 'FULL_RESET' });
        expect(caviarderPourLesJoueurs(null)).toBeNull();
        expect(caviarderPourLesJoueurs('texte')).toBe('texte');
    });
});

/** GM-05 : le même filtre protège les messages complets, partiels et déjà caviardés. */
describe('secrets de séance GM-05', () => {
    it.each([
        { session: { sessions: [{ id: 'active', gmSecrets: 'SECRET-GM05-PARTIEL', publicSummary: 'Public' }] } },
        { session: { sessions: [{ id: 'active', gmSecrets: 'SECRET-GM05-PARTIEL' }] } },
        { enveloppe: { session: { sessions: [{ gmSecrets: 'SECRET-GM05-PARTIEL' }] } } },
    ])('retire le texte secret à toute profondeur sans modifier le message MJ', charge => {
        const avant = structuredClone(charge);
        const publique = caviarderPourLesJoueurs(charge);
        expect(JSON.stringify(publique)).not.toContain('SECRET-GM05-PARTIEL');
        expect(charge).toEqual(avant);
    });

    it('reste idempotent entre renderer, serveur et fenêtre publique', () => {
        const premiere = caviarderPourLesJoueurs(CHARGE);
        const suivante = caviarderPourLesJoueurs(premiere, null);
        expect(suivante).toEqual(premiere);
        expect(suivante.session.sessions[0].gmSecrets).toBe('');
        expect(suivante.session.sessions[0].publicSummary).toBe('Résumé public actif');
    });
});

/** **L'indice connu d'un seul enquêteur** (Crimes, C5, 2026-10-22). */
describe('l’indice révélé à un seul personnage', () => {
    const charge = { session: { clues: [
        { id: 'pub', isRevealed: true },
        { id: 'prive', isRevealed: false, connuDe: ['pj'], content: 'À ILYA SEUL' },
        { id: 'secret', isRevealed: false, content: 'SECRET' },
    ] } };
    it('part vers sa tablette, pas vers les autres ni vers les fenêtres publiques', () => {
        const pour = (lecteur?: string | null) => (caviarderPourLesJoueurs(charge, lecteur).session.clues as { id: string }[]).map(c => c.id);
        expect(pour('pj')).toEqual(['pub', 'prive']);
        expect(pour('autre')).toEqual(['pub']);
        expect(pour(null)).toEqual(['pub']);
        // À l'émission, sans lecteur : le serveur resserre ensuite tablette par tablette.
        expect(pour()).toEqual(['pub', 'prive']);
    });
});

/** **CRI-A01 — la loyauté des contacts de Crimes reste au meneur** (24/11/2026, livre p. 430). */
describe('les contacts de Crimes', () => {
    const fiche = { contacts_0_name: 'Goron', contacts_0_rating: 3, contacts_0_appels: 1, contacts_0_influence: 2,
        contacts_7_rating: 1, physique: 5 };
    const charge = { session: { players: [{ id: 'p-1', characters: [{ id: 'jet', sheetData: fiche }] }], entities: [{ id: 'pnj', sheetData: fiche }] } };
    const fiches = (c: typeof charge) => [c.session.players[0].characters[0].sheetData];
    it('la loyauté et les appels ne partent pas ; le nom, l’influence et le reste de la fiche, si', () => {
        const avant = structuredClone(charge);
        for (const lecteur of [undefined, 'jet', null]) {
            const c = caviarderPourLesJoueurs(charge, lecteur);
            for (const sheet of fiches(c)) {
                expect(sheet).not.toHaveProperty('contacts_0_rating');
                expect(sheet).not.toHaveProperty('contacts_0_appels');
                expect(sheet).not.toHaveProperty('contacts_7_rating');
                expect(sheet).toMatchObject({ contacts_0_name: 'Goron', contacts_0_influence: 2, physique: 5 });
            }
        }
        // La copie du meneur n'est pas touchée.
        expect(charge).toEqual(avant);
    });
});

/** **Le combat vu par la table** — essai T15 sur la Fire (25/11/2026) : sans les cachés, avec le bon actif. */
describe('le combat de la table', () => {
    const combattants = [
        { id: 'nel', name: 'Nel Varga', isPlayer: true, statuses: [] },
        { id: 'rodeur', name: 'Rôdeur', isPlayer: false, statuses: [{ name: 'Caché' }] },
        { id: 'wilson', name: 'Wilson', isPlayer: true, statuses: [] },
    ];
    const vu = (currentTurnIdx: number) => caviarderPourLesJoueurs({ combat: { combatants: combattants, currentTurnIdx, round: 1 } }).combat;

    it('retire le caché et garde le combattant actif sous le même nom', () => {
        expect(vu(2).combatants.map(c => c.id)).toEqual(['nel', 'wilson']);
        expect(vu(2).combatants[vu(2).currentTurnIdx].name).toBe('Wilson');
        expect(vu(0).currentTurnIdx).toBe(0);
    });

    it('quand le caché joue, la table ne voit personne d’actif', () => {
        expect(vu(1).currentTurnIdx).toBe(-1);
    });

    it('l’Avantage de Warhammer : celui d’un PJ se voit, celui d’un adversaire reste au meneur (30/12/2026)', () => {
        const plateau = [
            { id: 'salundra', isPlayer: true, statuses: [], warhammer: { avantage: 2, empoigneAvec: 'garde' } },
            { id: 'garde', isPlayer: false, statuses: [], warhammer: { avantage: 1 } },
        ];
        const table = caviarderPourLesJoueurs({ combat: { combatants: plateau, currentTurnIdx: 1 } }).combat;
        expect(table.combatants[0]).toHaveProperty('warhammer.avantage', 2);
        // T13 : qui le tient peut être un adversaire caché.
        expect(table.combatants[0]).not.toHaveProperty('warhammer.empoigneAvec');
        expect(table.combatants[1]).not.toHaveProperty('warhammer');
        expect(table.currentTurnIdx).toBe(1);
        expect(plateau[1]).toHaveProperty('warhammer.avantage', 1);
    });

    it('la fiche et les points de vie d’un adversaire restent au meneur, ceux d’un PJ partent (30/12/2026)', () => {
        const hp = { type: 'hp', data: { current: 3, max: 11 }, state: 'healthy' };
        const horloge = { type: 'clocks', data: { filled: 1, segments: 4 }, state: 'healthy' };
        const plateau = [
            { id: 'pj', isPlayer: true, statuses: [], hp: 9, hpMax: 12, healthSystem: hp, sheetData: { cc: 45 }, targetId: 'garde' },
            { id: 'garde', name: 'Garde', isPlayer: false, statuses: [], hp: 3, hpMax: 11, healthSystem: hp, sheetData: { cc: 35 }, extraStats: {}, auSol: true, desincarne: true },
            { id: 'boss', isPlayer: false, statuses: [], healthSystem: horloge },
        ];
        const charge = { combat: { combatants: plateau, currentTurnIdx: 0 }, session: { entities: [{ id: 'e', isVisibleByPlayers: true, name: 'Garde', description: 'Un garde', hp: 3, maxHp: 11, healthSystem: hp, sheetData: { cc: 35 } }] } };
        const table = caviarderPourLesJoueurs(charge);
        expect(table.combat.combatants[0]).toEqual(plateau[0]);
        expect(table.combat.combatants[1]).toEqual({ id: 'garde', name: 'Garde', isPlayer: false, statuses: [], auSol: true, desincarne: true });
        expect(table.combat.combatants[2]).toEqual(plateau[2]);
        expect(table.session.entities).toEqual([{ id: 'e', isVisibleByPlayers: true, name: 'Garde', description: 'Un garde' }]);
        expect(plateau[1]).toHaveProperty('sheetData.cc', 35);
    });

    it('la voie rapide, sans indice ni liste, passe sans se briser ; la copie du meneur reste entière', () => {
        expect(caviarderPourLesJoueurs({ combat: { round: 2 } }).combat).toEqual({ round: 2 });
        expect(caviarderPourLesJoueurs({ combat: { combatants: [], currentTurnIdx: 0 } }).combat).toEqual({ combatants: [], currentTurnIdx: 0 });
        vu(1);
        expect(combattants).toHaveLength(3);
    });
});

/** **Les PNJ cachés aux joueurs** — 31/12/2026, demande de David. */
describe('un PNJ caché aux joueurs', () => {
    const charge = { session: {
        entities: [
            { id: 'vu', name: 'Greta', description: 'L’aubergiste', isVisibleByPlayers: true, relations: [{ targetId: 'traitre', description: 'SECRET : sa sœur' }] },
            { id: 'traitre', name: 'SECRET : le Baron', description: 'SECRET : le traître', isVisibleByPlayers: false },
            { id: 'neuf', name: 'SECRET : jamais montré' },
            { id: 'ancien', name: 'SECRET : Ilya', description: 'SECRET : possédé', isVisibleByPlayers: false, reserveDeTransformation: { pj: { playerNotes: 'SECRET' } } },
        ],
        players: [{ id: 'j', characters: [{ id: 'pj', name: 'Molli', relations: [{ targetId: 'traitre', description: 'SECRET : la surveille' }], sheetData: { relations: 'Ma tante' } }] }],
    } };

    it('ne part ni avec son nom, ni par les liens des autres ; ceux qu’on a montrés restent', () => {
        const avant = structuredClone(charge);
        const recu = caviarderPourLesJoueurs(charge);
        expect(JSON.stringify(recu)).not.toContain('SECRET');
        expect(recu.session.entities[0]).toEqual({ id: 'vu', name: 'Greta', description: 'L’aubergiste', isVisibleByPlayers: true });
        // La case « relations » d'une fiche est au joueur, pas au graphe social.
        expect(recu.session.players[0].characters[0]).toEqual({ id: 'pj', name: 'Molli', sheetData: { relations: 'Ma tante' } });
        expect(charge).toEqual(avant);
    });

    it('ne part pas non plus dans l’instantané d’une séance', () => {
        const seance = { session: { sessions: [{ id: 's', publicSummary: 'La foire', moduleSnapshot: { combat: { combatants: [{ id: 'x', name: 'SECRET', isVisible: false }] } } }] } };
        expect(caviarderPourLesJoueurs(seance).session.sessions).toEqual([{ id: 's', publicSummary: 'La foire' }]);
        expect(seance.session.sessions[0].moduleSnapshot.combat.combatants).toHaveLength(1);
    });

    it('un ancien personnage de joueur garde son seul identifiant, même après le filtre du serveur', () => {
        const unique = caviarderPourLesJoueurs(charge), deuxFois = caviarderPourLesJoueurs(unique, 'pj');
        for (const recu of [unique, deuxFois]) {
            expect(recu.session.entities.map(e => e.id)).toEqual(['vu', 'ancien']);
            expect(recu.session.entities[1]).toEqual({ id: 'ancien', name: MASQUE, ancienPersonnage: true });
        }
    });
});

/** **Ce que la tablette n'affichait pas, et recevait** — 31/12/2026, David : « oui, retire-les aussi ». */
describe('la préparation du meneur', () => {
    const favorites = [
        { id: 'pnj', type: 'npc', name: 'SECRET' }, { id: 'objet', type: 'item', name: 'SECRET' },
        { id: 'partage', type: 'npc', name: 'Greta', lore: 'L’aubergiste', isSyncedToPlayerHub: true, secretNotes: 'SECRET', dialoguePrep: ['SECRET'] },
        { id: 'dague', type: 'item', name: 'Une dague', ownerId: 'pj', secretNotes: 'SECRET' },
    ];
    const recus = (lecteur?: string | null) => caviarderPourLesJoueurs({ session: { favorites } }, lecteur).session.favorites;

    it('un favori ne part que partagé, ou vers le personnage à qui il est confié ; jamais ses notes', () => {
        expect(recus().map(f => f.id)).toEqual(['partage', 'dague']);
        expect(recus('pj').map(f => f.id)).toEqual(['partage', 'dague']);
        expect(recus('un-autre').map(f => f.id)).toEqual(['partage']);
        expect(recus(null).map(f => f.id)).toEqual(['partage']);
        expect(JSON.stringify(recus())).not.toContain('SECRET');
        expect(recus()[0]).toMatchObject({ name: 'Greta', lore: 'L’aubergiste' });
        expect(favorites[2].secretNotes).toBe('SECRET');
    });

    it('les lieux non visités, la checklist et les notes de séance restent au meneur', () => {
        const charge = { session: {
            atlasMaps: [{ id: 'port', name: 'Le port', isVisited: true }, { id: 'crypte', name: 'SECRET', isVisited: false }, { id: 'neuf', name: 'SECRET' }],
            sessions: [{ id: 's', status: 'active', publicSummary: 'La foire', checklist: [{ id: 'c', text: 'SECRET' }], sessionNotes: 'SECRET' }],
        } };
        const recu = caviarderPourLesJoueurs(caviarderPourLesJoueurs(charge), 'pj');
        expect(recu.session.atlasMaps).toEqual([{ id: 'port', name: 'Le port', isVisited: true }]);
        expect(recu.session.sessions).toEqual([{ id: 's', status: 'active', publicSummary: 'La foire' }]);
        expect(charge.session.atlasMaps).toHaveLength(3);
    });
});

/** **Le Temps sacré de RuneQuest** — registre § 320, lot 2, C28 (05/12/2026) : il reste chez le meneur. */
describe('le Temps sacré de RuneQuest', () => {
    const charge = { session: { campaigns: [{ id: 'c-1', name: 'Les Colymar', tempsSacreRuneQuest: { version: 1, bilans: [{ annee: 1625, lignes: ['SECRET-SCANDALE'] }] } }] } };
    it('ne part vers aucune tablette ; la campagne, si', () => {
        const avant = structuredClone(charge);
        for (const lecteur of [undefined, 'vasana', null]) {
            const c = caviarderPourLesJoueurs(charge, lecteur);
            expect(c.session.campaigns[0]).not.toHaveProperty('tempsSacreRuneQuest');
            expect(c.session.campaigns[0]).toMatchObject({ id: 'c-1', name: 'Les Colymar' });
            expect(JSON.stringify(c)).not.toContain('SECRET-SCANDALE');
        }
        expect(charge).toEqual(avant);
    });
});

/**
 * PRV-02 (09/12/2026) : les champs d'une section réservée au meneur (`reserveeAuMJ`) — la « Fiche
 * du meneur » de Maléfices — ne partent pas vers la table, même si la tablette ne les affiche pas.
 */
describe('les sections réservées au meneur (PRV-02)', () => {
    const malefices = {
        id: 'tpl-malefices',
        sections: [
            { id: 'capacites', fields: [{ id: 'habilete' }] },
            { id: 'fiche_meneur_secret', reserveeAuMJ: true, fields: [
                { id: 'fluide' }, { id: 'modificateur_magie_blanche' }, { id: 'modificateur_magie_noire' }, { id: 'lame_secrete' }, { id: 'notes' }] },
        ],
    };
    const autre = { id: 'tpl-autre', sections: [{ id: 'notes', fields: [{ id: 'notes' }] }] };
    const fiche = { habilete: 12, fluide: 9, modificateur_magie_blanche: -3, modificateur_magie_noire: 2, lame_secrete: 'Le Diable', notes: 'SECRET-PRV' };
    const personnages = [
        { id: 'diane', templateId: 'tpl-malefices', sheetData: { ...fiche } },
        { id: 'autre', templateId: 'tpl-autre', sheetData: { notes: 'publiques' } },
    ];
    const secrets = ['fluide', 'modificateur_magie_blanche', 'modificateur_magie_noire', 'lame_secrete', 'notes'];

    it('une synchronisation complète porte ses gabarits : les cinq champs ne partent pas', () => {
        const charge = { session: { players: [{ id: 'p', characters: personnages }], customSheetTemplates: [malefices, autre] } };
        const avant = JSON.stringify(charge);
        const c = caviarderPourLesJoueurs(charge, 'diane');
        const diane = c.session.players[0].characters[0].sheetData as Record<string, unknown>;
        expect(secrets.filter(k => k in diane)).toEqual([]);
        expect(diane.habilete).toBe(12);
        // Un autre jeu garde ses notes : la règle va gabarit par gabarit.
        expect(c.session.players[0].characters[1].sheetData).toEqual({ notes: 'publiques' });
        expect(JSON.stringify(c)).not.toContain('SECRET-PRV');
        expect(JSON.stringify(charge)).toBe(avant);
    });

    it('un envoi différentiel sans gabarits : l’émetteur passe les champs lus dans le magasin', () => {
        const charge = { session: { players: [{ id: 'p', characters: personnages }] } };
        expect(JSON.stringify(caviarderPourLesJoueurs(charge))).toContain('SECRET-PRV');
        const c = caviarderPourLesJoueurs(charge, undefined, champsDuMeneur([malefices, autre], 'tpl-malefices'));
        expect(JSON.stringify(c)).not.toContain('SECRET-PRV');
        expect(c.session.players[0].characters[1].sheetData).toEqual({ notes: 'publiques' });
    });

    it('un combattant sans gabarit prend celui du pilote actif ; la diffusion du combat est filtrée', () => {
        const charge = { combat: { combatants: [{ id: 'c1', isPlayer: false, statuses: [], sheetData: { ...fiche } }], round: 1 } };
        const c = sansLesChampsDuMeneur(charge, champsDuMeneur([malefices], 'tpl-malefices'));
        expect(c.combat.combatants[0].sheetData).toEqual({ habilete: 12 });
        // Sans pilote actif connu, rien n'est retiré à une fiche sans gabarit.
        expect(sansLesChampsDuMeneur(charge, champsDuMeneur([malefices])).combat.combatants[0].sheetData).toEqual(fiche);
    });

    it('les champs se lisent section par section ; un gabarit sans section réservée n’en a aucun', () => {
        expect(champsDuMeneur([malefices, autre], 'tpl-autre')).toEqual({ parGabarit: { 'tpl-malefices': secrets } });
    });
});
