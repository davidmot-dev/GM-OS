import { describe, it, expect } from 'vitest';
import { caviarderPourLesJoueurs, MASQUE } from './caviardageDesJoueurs';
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
        atlasMaps: [{ id: 'lieu', name: 'Le port', narrativeDescription: 'Un port gris', gmNotes: 'SECRET-LIEU' }],
        players: [{ id: 'j', characters: [{ id: 'pj', name: 'Ilya', playerNotes: 'Mes notes', gmNotes: 'SECRET-PERSONNAGE',
            sheetData: { [CLE_PROGRESSION_ALIEN]: { objectifs: { a1: 'SECRET-OBJECTIF-ALIEN' }, remis: {}, meritesActes: {} } } }] }],
        entities: [{ id: 'e', name: 'Le Préfet', description: 'Un homme pâle', gmSecretInfo: 'SECRET-ENTITE', roleplayingNotes: 'SECRET-JEU-ENTITE' }],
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
    it('la loyauté et les appels ne partent pas ; le nom, l’influence et le reste de la fiche, si', () => {
        const avant = structuredClone(charge);
        for (const lecteur of [undefined, 'jet', null]) {
            const c = caviarderPourLesJoueurs(charge, lecteur);
            for (const sheet of [c.session.players[0].characters[0].sheetData, c.session.entities[0].sheetData]) {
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

    it('la voie rapide, sans indice ni liste, passe sans se briser ; la copie du meneur reste entière', () => {
        expect(caviarderPourLesJoueurs({ combat: { round: 2 } }).combat).toEqual({ round: 2 });
        expect(caviarderPourLesJoueurs({ combat: { combatants: [], currentTurnIdx: 0 } }).combat).toEqual({ combatants: [], currentTurnIdx: 0 });
        vu(1);
        expect(combattants).toHaveLength(3);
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
