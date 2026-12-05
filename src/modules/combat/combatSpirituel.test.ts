import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * **Frapper un esprit et apprendre son sort** — registre § 316, T2 (04/12/2026). Une arme
 * enchantée ou un sort retire des PM à l'esprit par la porte unique ; à 0 PM, ses paires se
 * ferment avec la retraite (Q3) et il retient son vainqueur (D3) ; le vainqueur apprend un seul
 * de ses sorts, ajouté à sa Magie spirituelle sans rien effacer (p. 368).
 */

vi.mock('../session/logic/idbStorage', () => ({
    idbStateStorage: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    onPersistedStateChanged: () => () => {},
}));
vi.mock('../voice/useVoiceStore', () => ({
    useVoiceStore: { subscribe: () => () => {}, getState: () => ({}) },
}));

const { frapperUnEsprit, apprendreUnSort, estVaincu, sortsDeLEsprit, resoudreLaPaire } = await import('./combatSpirituel');
const { useSessionOSStore } = await import('../session/useSessionOSStore');
const { useCombatStore } = await import('./useCombatStore');
const { useCombatSpirituelStore } = await import('./useCombatSpirituelStore');
const { useJournalStore } = await import('../journal/useJournalStore');

const COMBAT_SPIRITUEL = {
    mecanique: 'runequest', competence: 'combat_spirituel', pou: 'pou', cha: 'cha',
    pm: 'points_de_magie', pmMax: 'pm_max', degats: 'degats_spirituels', danse: 'danse_spirituelle',
};
const pilote = (bloc: Record<string, unknown> = { ...COMBAT_SPIRITUEL, sorts: 'sorts_spirituels', limite: 'limite_magie_spirituelle' }) => ({
    id: 'rq', name: 'RuneQuest', templateId: 'tpl', dice: { defaultDice: '1d100', logic: 'd100-low', engine: 'standard' },
    combat: { defaultHealthType: 'hp', statsToTrack: [], combatSpirituel: bloc },
});

function table(bloc?: Record<string, unknown>) {
    useSessionOSStore.setState({
        activeCampaignId: 'c', customGameDrivers: [pilote(bloc)], customSheetTemplates: [],
        campaigns: [{ id: 'c', name: 'RQ', system: 'rq' }],
        players: [{ id: 'j', realName: 'Léa', avatarUrl: '', isOnline: false, characters: [
            { id: 'vasana', name: 'Vasana', campaignId: 'c', sheetData: {
                combat_spirituel: 75, pou: 14, cha: 13, points_de_magie: 12, pm_max: 14, degats_spirituels: '1D6+3',
                sorts_spirituels: 'Disruption\nSoins 1', limite_magie_spirituelle: 13,
            } },
        ] }],
        entities: [],
    } as never);
    useCombatStore.setState({
        round: 2, sceneId: null,
        combatants: [
            { id: 'cb-ombre', name: 'Ombre', init: 12, isPlayer: false, faction: 'enemy', statuses: [], desincarne: true,
                sheetData: { pou: 18, cha: 12, points_de_magie: 18, pm_max: 18, combat_spirituel: 50, degats_spirituels: '1D6+3', sorts_spirituels: 'Soins 2, Démoralisation' } },
            { id: 'cb-vasana', name: 'Vasana', init: 0, isPlayer: true, faction: 'player', sourcePlayerId: 'vasana', statuses: [] },
            { id: 'cb-harald', name: 'Harald', init: 0, isPlayer: false, faction: 'player', statuses: [], sheetData: { points_de_magie: 9 } },
        ],
    } as never);
}

const consigne = vi.fn();
const journal = useJournalStore.getState().addEvent;
const consignes = () => consigne.mock.calls.map(c => `${c[0]?.title}\n${c[0]?.content}`).join('\n');
const pmDe = (id: string) => useCombatStore.getState().combatants.find(c => c.id === id)!.sheetData?.points_de_magie;
const ombre = () => useCombatStore.getState().combatants.find(c => c.id === 'cb-ombre')!;
const sortsDeVasana = () => useSessionOSStore.getState().players[0].characters[0].sheetData?.sorts_spirituels;
const regle = () => useSessionOSStore.getState().getActiveDriver()!.combat!.combatSpirituel!;

beforeEach(() => {
    useCombatSpirituelStore.getState().clore();
    table();
    consigne.mockClear();
    useJournalStore.setState({ addEvent: consigne } as never);
});
afterEach(() => { useJournalStore.setState({ addEvent: journal } as never); vi.restoreAllMocks(); });

describe('frapper un esprit (p. 369, § 316)', () => {
    it('retire les PM sur la fiche de l’esprit : 7 points, de 18 à 11 (exemple p. 370), au RA de l’attaquant (C7, C11)', () => {
        const r = frapperUnEsprit('cb-ombre', 7, 'Épée en fer enchanté : 7 (arme enchantée, sans bonus).', 'cb-vasana');
        expect(r).toMatchObject({ ok: true, avant: 18, apres: 11, zero: [] });
        expect(pmDe('cb-ombre')).toBe(11);
        expect(consignes()).toContain('Vasana frappe Ombre');
        expect(consignes()).toContain('Round 2, RA de l’attaquant');
        expect(consignes()).toContain('PM de Ombre : 18 → 11.');
        expect(useCombatSpirituelStore.getState().vaincus).toEqual({});
    });

    it('refuse un combattant incarné, et le dit', () => {
        const r = frapperUnEsprit('cb-harald', 3, 'motif');
        expect(r).toMatchObject({ ok: false });
        expect(pmDe('cb-harald')).toBe(9);
        expect(consigne).not.toHaveBeenCalled();
    });

    it('à 0 PM, l’esprit bat en retraite : toutes ses paires se ferment, retraite d’un round, vainqueur retenu (C8, Q3, D3)', () => {
        const s = useCombatSpirituelStore.getState();
        s.engager('cb-ombre', 'cb-vasana', 2);
        s.engager('cb-ombre', 'cb-harald', 2);
        const r = frapperUnEsprit('cb-ombre', 25, 'Disruption.', 'cb-harald');
        expect(r).toMatchObject({ ok: true, apres: 0 });
        if (!r.ok) return;
        expect(r.zero[0]).toContain('bat en retraite');
        const apres = useCombatSpirituelStore.getState();
        expect(apres.paires).toEqual({});
        expect(apres.retraites['cb-ombre']).toBe(2);
        expect(apres.engager('cb-ombre', 'cb-vasana', 2)).toMatchObject({ ok: false });
        expect(apres.vaincus['cb-ombre']).toEqual({ par: 'cb-harald' });
        expect(estVaincu(ombre(), regle())).toBe(true);
    });

    it('un esprit vaincu au combat spirituel retient l’incarné qui l’a battu (D3)', () => {
        useCombatStore.getState().updateCombatant('cb-ombre', { sheetData: { ...ombre().sheetData, points_de_magie: 2 } });
        const id = useCombatSpirituelStore.getState().engager('cb-ombre', 'cb-vasana', 2);
        if (!id.ok) throw new Error(id.raison);
        // Vasana 01 (critique contre 75 %), l'Ombre 99 : les dégâts de Vasana (1D6+3, deux fois) passent les 2 PM.
        resoudreLaPaire(id.id, { a: 99, b: 1 }, () => 3);
        expect(pmDe('cb-ombre')).toBe(0);
        expect(useCombatSpirituelStore.getState().vaincus['cb-ombre']).toEqual({ par: 'cb-vasana' });
    });
});

describe('apprendre un sort de l’esprit vaincu (p. 368, § 316)', () => {
    const vaincre = () => frapperUnEsprit('cb-ombre', 30, 'Disruption.', 'cb-vasana');

    it('lit les sorts de l’esprit sur sa fiche de plateau', () => {
        expect(sortsDeLEsprit(ombre(), regle())).toEqual(['Soins 2', 'Démoralisation']);
    });

    it('refuse tant que l’esprit a des PM', () => {
        expect(apprendreUnSort('cb-ombre', 'cb-vasana', 'Soins 2')).toMatchObject({ ok: false });
        expect(sortsDeVasana()).toBe('Disruption\nSoins 1');
    });

    it('ajoute le sort à la Magie spirituelle du vainqueur, sans rien effacer, et rappelle la limite (C9, C10)', () => {
        vaincre();
        const r = apprendreUnSort('cb-ombre', 'cb-vasana', 'Soins 2');
        expect(r).toMatchObject({ ok: true });
        expect(sortsDeVasana()).toBe('Disruption\nSoins 1\nSoins 2 (appris de Ombre)');
        if (!r.ok) return;
        expect(r.lignes.join(' ')).toContain('connaissait déjà Soins 1');
        expect(r.lignes.join(' ')).toContain('Limite de magie spirituelle de la fiche : 13');
        expect(consignes()).toContain('un sort appris');
        expect(useCombatSpirituelStore.getState().vaincus['cb-ombre']).toEqual({ par: 'cb-vasana', appris: 'Soins 2' });
    });

    it('un seul sort par esprit vaincu (D3)', () => {
        vaincre();
        apprendreUnSort('cb-ombre', 'cb-vasana', 'Soins 2');
        expect(apprendreUnSort('cb-ombre', 'cb-vasana', 'Démoralisation')).toMatchObject({ ok: false });
        expect(sortsDeVasana()).toBe('Disruption\nSoins 1\nSoins 2 (appris de Ombre)');
    });

    it('la meneuse peut choisir un autre incarné ; jamais un esprit (D3)', () => {
        vaincre();
        expect(apprendreUnSort('cb-ombre', 'cb-ombre', 'Soins 2')).toMatchObject({ ok: false });
        expect(apprendreUnSort('cb-ombre', 'cb-harald', 'Démoralisation')).toMatchObject({ ok: true });
        expect(useCombatStore.getState().combatants.find(c => c.id === 'cb-harald')!.sheetData?.sorts_spirituels).toBe('Démoralisation (appris de Ombre)');
    });

    it('sans le champ du pilote 2.5.0, le dit au lieu d’écrire', () => {
        table(COMBAT_SPIRITUEL);
        vaincre();
        const r = apprendreUnSort('cb-ombre', 'cb-vasana', 'Soins 2');
        expect(r).toMatchObject({ ok: false });
        if (!r.ok) expect(r.raison).toContain('2.5.0');
        expect(sortsDeVasana()).toBe('Disruption\nSoins 1');
    });

    it('« Clore » oublie les esprits vaincus', () => {
        vaincre();
        useCombatSpirituelStore.getState().clore();
        expect(useCombatSpirituelStore.getState().vaincus).toEqual({});
    });
});
