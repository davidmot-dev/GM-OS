import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * **La possession et l'exorcisme** — registre § 319, T2 (05/12/2026). Un incarné tombé à 0 PM face
 * à un esprit devient vulnérable (L1) ; le meneur choisit la possession, dominante ou secrète, ou
 * l'inconscience (Q1) ; la possession s'écrit sur la fiche de l'hôte et l'esprit quitte le plateau
 * (Q2, L2). L'exorcisme le fait reparaître contre l'exorciste (C6, L3) : à 0 PM, il libère l'hôte
 * sans butin (C7, Q4) ; sa paire défaite autrement, il rentre avec les PM qu'il lui reste (C8, L4).
 */

vi.mock('../session/logic/idbStorage', () => ({
    idbStateStorage: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    onPersistedStateChanged: () => () => {},
}));
vi.mock('../voice/useVoiceStore', () => ({
    useVoiceStore: { subscribe: () => () => {}, getState: () => ({}) },
}));

const {
    resoudreLaPaire, frapperUnEsprit, posseder, laisserInconscient, exorciser, defaireLaPaire, cloreLeCombatSpirituel,
    possessionDuCombattant, exorcismeEnCours,
} = await import('./combatSpirituel');
const { useSessionOSStore } = await import('../session/useSessionOSStore');
const { useCombatStore } = await import('./useCombatStore');
const { useCombatSpirituelStore, vulnerablesAuPlateau } = await import('./useCombatSpirituelStore');
const { useJournalStore } = await import('../journal/useJournalStore');
const { CLE_POSSESSION_RUNEQUEST } = await import('./logic/possessionDeRuneQuest');

const COMBAT_SPIRITUEL = {
    mecanique: 'runequest', competence: 'combat_spirituel', pou: 'pou', cha: 'cha',
    pm: 'points_de_magie', pmMax: 'pm_max', degats: 'degats_spirituels', danse: 'danse_spirituelle', sorts: 'sorts_spirituels',
};
const pilote = {
    id: 'rq', name: 'RuneQuest', templateId: 'tpl', dice: { defaultDice: '1d100', logic: 'd100-low', engine: 'standard' },
    combat: { defaultHealthType: 'hp', statsToTrack: [], combatSpirituel: COMBAT_SPIRITUEL },
};

function table() {
    useSessionOSStore.setState({
        activeCampaignId: 'c', customGameDrivers: [pilote], customSheetTemplates: [],
        campaigns: [{ id: 'c', name: 'RQ', system: 'rq' }],
        players: [{ id: 'j', realName: 'Léa', avatarUrl: '', isOnline: false, characters: [
            { id: 'vasana', name: 'Vasana', campaignId: 'c', sheetData: {
                combat_spirituel: 75, pou: 14, cha: 13, points_de_magie: 2, pm_max: 14, degats_spirituels: '1D6+3',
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
            { id: 'cb-vishi', name: 'Vishi', init: 0, isPlayer: false, faction: 'player', statuses: [],
                sheetData: { pou: 15, cha: 14, points_de_magie: 9, combat_spirituel: 90, degats_spirituels: '1D6+3' } },
        ],
    } as never);
}

const consigne = vi.fn();
const journal = useJournalStore.getState().addEvent;
const consignes = () => consigne.mock.calls.map(c => `${c[0]?.title}\n${c[0]?.content}`).join('\n');
const combattant = (id: string) => useCombatStore.getState().combatants.find(c => c.id === id);
const ficheDeVasana = () => useSessionOSStore.getState().players[0].characters[0].sheetData ?? {};
const spirituel = () => useCombatSpirituelStore.getState();
const LE_5_DECEMBRE = new Date('2026-12-05T20:00:00.000Z');

/** L'Ombre (01, critique) fait tomber Vasana (90, échec) de 2 PM à 0. */
function vasanaTombe() {
    const e = spirituel().engager('cb-ombre', 'cb-vasana', 2);
    if (!e.ok) throw new Error(e.raison);
    resoudreLaPaire(e.id, { a: 1, b: 90 }, () => 3);
}
function vasanaPossedee() {
    vasanaTombe();
    const r = posseder('cb-vasana', 'dominante', LE_5_DECEMBRE);
    if (!r.ok) throw new Error(r.raison);
}
/** Vishi exorcise Vasana : l'Ombre reparaît, engagée contre lui. */
function exorcisme() {
    vasanaPossedee();
    const r = exorciser('cb-vasana', 'cb-vishi');
    if (!r.ok) throw new Error(r.raison);
    return r.id;
}
const pairesDe = (id: string) => Object.values(spirituel().paires).filter(p => p.attaquantId === id || p.cibleId === id);

beforeEach(() => {
    spirituel().clore();
    table();
    consigne.mockClear();
    useJournalStore.setState({ addEvent: consigne } as never);
});
afterEach(() => { useJournalStore.setState({ addEvent: journal } as never); vi.restoreAllMocks(); });

describe('vulnérable à la possession (p. 368, 370 ; L1, C1)', () => {
    it('l’incarné tombé à 0 PM face à un esprit y entre, une fois, avec l’esprit et le round', () => {
        vasanaTombe();
        expect(ficheDeVasana().points_de_magie).toBe(0);
        expect(spirituel().vulnerables).toEqual({ 'cb-vasana': { espritId: 'cb-ombre', round: 2 } });
        spirituel().noterLeVulnerable('cb-vasana', 'autre-esprit', 3);
        expect(spirituel().vulnerables['cb-vasana']).toEqual({ espritId: 'cb-ombre', round: 2 });
        expect(vulnerablesAuPlateau(spirituel().vulnerables, ['cb-ombre', 'cb-vasana'])).toEqual([{ incarneId: 'cb-vasana', espritId: 'cb-ombre', round: 2 }]);
        expect(vulnerablesAuPlateau(spirituel().vulnerables, ['cb-vasana'])).toEqual([]);
    });

    it('un esprit tombé à 0 PM n’y entre pas', () => {
        useCombatStore.getState().updateCombatant('cb-ombre', { sheetData: { ...combattant('cb-ombre')!.sheetData, points_de_magie: 2 } });
        const e = spirituel().engager('cb-ombre', 'cb-vasana', 2);
        if (!e.ok) throw new Error(e.raison);
        resoudreLaPaire(e.id, { a: 80, b: 1 }, () => 3);
        expect(combattant('cb-ombre')!.sheetData?.points_de_magie).toBe(0);
        expect(spirituel().vulnerables).toEqual({});
    });

    it('« Clore » oublie les vulnérables et les possesseurs, et les deux se gardent au redémarrage', () => {
        vasanaTombe();
        const garde = useCombatSpirituelStore.persist.getOptions().partialize!(spirituel()) as Record<string, unknown>;
        expect(garde.vulnerables).toEqual({ 'cb-vasana': { espritId: 'cb-ombre', round: 2 } });
        expect(garde.possesseurs).toEqual({});
        spirituel().clore();
        expect(spirituel().vulnerables).toEqual({});
    });
});

describe('posséder (p. 370 ; Q1, Q2, L2, C2)', () => {
    it('dominante : écrite sur la fiche de Vasana, l’Ombre quitte le plateau avec ses PM gardés, le journal le dit', () => {
        vasanaPossedee();
        expect(ficheDeVasana()[CLE_POSSESSION_RUNEQUEST]).toEqual({
            version: 1, genre: 'dominante', depuis: '2026-12-05T20:00:00.000Z',
            esprit: { nom: 'Ombre', pou: 18, cha: 12, competence: 50, pm: 18, sorts: 'Soins 2, Démoralisation' },
        });
        expect(possessionDuCombattant(combattant('cb-vasana')!)?.genre).toBe('dominante');
        expect(combattant('cb-ombre')).toBeUndefined();
        expect(spirituel().paires).toEqual({});
        expect(spirituel().vulnerables).toEqual({});
        expect(consignes()).toContain('Ombre prend possession du corps de Vasana : possession dominante (p. 370)');
        expect(consignes()).toContain('ses 18 PM sont gardés');
    });

    it('rien sans vulnérable, et pas deux possessions dans le même corps', () => {
        expect(posseder('cb-vasana', 'secrete')).toMatchObject({ ok: false });
        vasanaPossedee();
        spirituel().noterLeVulnerable('cb-vasana', 'cb-vishi', 2);
        expect(posseder('cb-vasana', 'secrete')).toMatchObject({ ok: false, raison: expect.stringContaining('occupe déjà le corps de Vasana') });
    });

    it('secrète, sur un combattant autonome : sa fiche de plateau la porte', () => {
        useCombatStore.getState().updateCombatant('cb-vishi', { sheetData: { ...combattant('cb-vishi')!.sheetData, points_de_magie: 1 } });
        const e = spirituel().engager('cb-ombre', 'cb-vishi', 2);
        if (!e.ok) throw new Error(e.raison);
        resoudreLaPaire(e.id, { a: 1, b: 95 }, () => 3);
        expect(posseder('cb-vishi', 'secrete')).toMatchObject({ ok: true });
        expect(possessionDuCombattant(combattant('cb-vishi')!)?.genre).toBe('secrete');
    });
});

describe('inconscient (p. 368 ; L5, C9)', () => {
    it('pose le statut 💤 sans durée, oublie le vulnérable et le consigne', () => {
        vasanaTombe();
        expect(laisserInconscient('cb-vasana')).toMatchObject({ ok: true });
        expect(combattant('cb-vasana')!.statuses).toEqual([expect.objectContaining({ name: 'Inconscient', icon: '💤', duration: 0 })]);
        expect(spirituel().vulnerables).toEqual({});
        expect(combattant('cb-ombre')).toBeDefined();
        expect(consignes()).toContain('Vasana perd connaissance jusqu’à récupérer 1 point de magie (p. 368)');
    });
});

describe('exorciser (p. 358, 371 ; L3, C6)', () => {
    it('l’Ombre reparaît avec ses PM gardés, engagée contre Vishi ; un seul exorcisme à la fois', () => {
        const id = exorcisme();
        const ombre = combattant(id)!;
        expect(ombre).toMatchObject({ name: 'Ombre', desincarne: true });
        expect(ombre.sheetData).toMatchObject({ pou: 18, cha: 12, combat_spirituel: 50, points_de_magie: 18, sorts_spirituels: 'Soins 2, Démoralisation' });
        expect(pairesDe(id)).toEqual([expect.objectContaining({ attaquantId: id, cibleId: 'cb-vishi' })]);
        expect(spirituel().possesseurs).toEqual({ [id]: { hoteId: 'cb-vasana' } });
        expect(exorcismeEnCours('cb-vasana')?.id).toBe(id);
        expect(exorciser('cb-vasana', 'cb-vishi')).toMatchObject({ ok: false, raison: expect.stringContaining('un seul exorcisme à la fois') });
        expect(consignes()).toContain('Vishi affronte Ombre, qui possède Vasana (p. 358)');
    });

    it('refuse l’hôte comme exorciste, et un corps qui n’est pas possédé', () => {
        vasanaPossedee();
        expect(exorciser('cb-vasana', 'cb-vasana')).toMatchObject({ ok: false });
        expect(exorciser('cb-vishi', 'cb-vasana')).toMatchObject({ ok: false });
    });
});

describe('l’exorcisme réussi : l’hôte libéré, sans butin (p. 371 ; Q4, C7)', () => {
    it('par une arme ou un sort qui fait tomber l’Ombre à 0 PM', () => {
        const id = exorcisme();
        const r = frapperUnEsprit(id, 30, 'Disruption.', 'cb-vishi');
        expect(r).toMatchObject({ ok: true, apres: 0 });
        if (!r.ok) return;
        expect(r.zero.join(' ')).toContain('Exorcisme réussi : Ombre est renvoyé dans le monde des Esprits et quitte le corps de Vasana');
        expect(ficheDeVasana()[CLE_POSSESSION_RUNEQUEST]).toBeNull();
        expect(possessionDuCombattant(combattant('cb-vasana')!)).toBeUndefined();
        expect(combattant(id)).toBeUndefined();
        expect(spirituel().vaincus).toEqual({});
        expect(spirituel().possesseurs).toEqual({});
    });

    it('au combat spirituel', () => {
        const id = exorcisme();
        useCombatStore.getState().updateCombatant(id, { sheetData: { ...combattant(id)!.sheetData, points_de_magie: 2 } });
        const r = resoudreLaPaire(pairesDe(id)[0].id, { a: 80, b: 1 }, () => 3);
        expect(r?.zero.join(' ')).toContain('Exorcisme réussi');
        expect(possessionDuCombattant(combattant('cb-vasana')!)).toBeUndefined();
        expect(combattant(id)).toBeUndefined();
        expect(spirituel().vaincus).toEqual({});
    });
});

describe('l’exorcisme manqué : l’esprit rentre avec ses PM du moment (p. 371 ; L4, C8)', () => {
    it('la paire défaite à la main', () => {
        const id = exorcisme();
        frapperUnEsprit(id, 5, 'Épée enchantée.', 'cb-vishi');
        const lignes = defaireLaPaire(pairesDe(id)[0].id);
        expect(lignes).toEqual(['Exorcisme manqué : Ombre rentre dans le corps de Vasana, avec 13 PM (p. 371).']);
        expect(possessionDuCombattant(combattant('cb-vasana')!)).toMatchObject({ genre: 'dominante', esprit: { pm: 13 } });
        expect(combattant(id)).toBeUndefined();
        expect(spirituel().possesseurs).toEqual({});
    });

    it('l’exorciste tombé à 0 PM : il n’est pas vulnérable, l’esprit retourne dans son hôte', () => {
        const id = exorcisme();
        useCombatStore.getState().updateCombatant('cb-vishi', { sheetData: { ...combattant('cb-vishi')!.sheetData, points_de_magie: 2 } });
        const r = resoudreLaPaire(pairesDe(id)[0].id, { a: 1, b: 95 }, () => 3);
        expect(r?.zero.join(' ')).toContain('Exorcisme manqué : Ombre rentre dans le corps de Vasana, avec 18 PM');
        expect(spirituel().vulnerables).toEqual({});
        expect(combattant(id)).toBeUndefined();
    });

    it('« Clore » pendant l’exorcisme : la possession reste, l’esprit rentre', () => {
        const id = exorcisme();
        expect(cloreLeCombatSpirituel()).toEqual(['Exorcisme manqué : Ombre rentre dans le corps de Vasana, avec 18 PM (p. 371).']);
        expect(possessionDuCombattant(combattant('cb-vasana')!)?.genre).toBe('dominante');
        expect(combattant(id)).toBeUndefined();
        expect(spirituel()).toMatchObject({ paires: {}, possesseurs: {}, vulnerables: {} });
    });
});
