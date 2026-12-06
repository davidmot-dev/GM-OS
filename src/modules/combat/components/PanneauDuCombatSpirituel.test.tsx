import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within, act } from '@testing-library/react';

/**
 * **Le panneau du combat spirituel de RuneQuest** — registre § 315, T6 (04/12/2026). Un esprit
 * paraît et s'engage ; au RA 12, l'opposition se résout ; les PM se retirent sur la fiche du
 * perdant par la porte unique (PJ, PNJ de la Galerie, combattant autonome), les PV d'une
 * spéciale par les coups localisés ; 0 PM ferme la paire ; une paire ne se résout qu'une fois
 * par round ; Danse spirituelle et désengagement annoncé ; échecs critiques appliqués.
 * Les D100 sont saisis, comme ceux d'un joueur qui lance les siens ; les autres dés sont fixés.
 */

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (cle: string) => cle, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('../../session/logic/idbStorage', () => ({
    idbStateStorage: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    onPersistedStateChanged: () => () => {},
}));
vi.mock('../../voice/useVoiceStore', () => ({
    useVoiceStore: { subscribe: () => () => {}, getState: () => ({}) },
}));

const { default: PanneauDuCombatSpirituel } = await import('./PanneauDuCombatSpirituel');
const { useSessionOSStore } = await import('../../session/useSessionOSStore');
const { useCombatStore } = await import('../useCombatStore');
const { useCombatSpirituelStore } = await import('../useCombatSpirituelStore');
const { useJournalStore } = await import('../../journal/useJournalStore');
const { DiceEngine } = await import('../../dice/DiceEngine');

const ZONES = ['jambe_droite', 'jambe_gauche', 'abdomen', 'poitrine', 'bras_droit', 'bras_gauche', 'tete'];
const COMBAT_SPIRITUEL = {
    mecanique: 'runequest', competence: 'combat_spirituel', pou: 'pou', cha: 'cha',
    pm: 'points_de_magie', pmMax: 'pm_max', degats: 'degats_spirituels', danse: 'danse_spirituelle',
};
const pilote = (avecLeBloc = true) => ({
    id: 'rq', name: 'RuneQuest', templateId: 'tpl', dice: { defaultDice: '1d100', logic: 'd100-low', engine: 'standard' },
    combat: {
        defaultHealthType: 'hp', statsToTrack: [],
        coupsLocalises: { mecanique: 'runequest', zones: Object.fromEntries(ZONES.map(z => [z.replace('_', '-'), { pv: `pv_${z}`, armure: `pa_${z}`, degats: `degats_${z}` }])) },
        ...(avecLeBloc ? { combatSpirituel: COMBAT_SPIRITUEL } : {}),
    },
});

const impact = vi.fn();
function table(avecLeBloc = true) {
    useSessionOSStore.setState({
        activeCampaignId: 'c', customGameDrivers: [pilote(avecLeBloc)], customSheetTemplates: [],
        campaigns: [{ id: 'c', name: 'RQ', system: 'rq' }],
        players: [{ id: 'j', realName: 'Léa', avatarUrl: '', isOnline: false, characters: [
            { id: 'vasana', name: 'Vasana', campaignId: 'c', sheetData: {
                combat_spirituel: 75, pou: 14, cha: 13, points_de_magie: 12, pm_max: 14,
                degats_spirituels: '1D6+3', danse_spirituelle: 60, pv_tete: 5,
            } },
        ] }],
        entities: [{ id: 'broo', name: 'Broo', type: 'npc', sheetData: { combat_spirituel: 30, pou: 9, cha: 7, points_de_magie: 3, pm_max: 9 } }],
        handleApplyImpact: impact,
    } as never);
    useCombatStore.setState({
        round: 1, sceneId: null,
        combatants: [
            { id: 'cb-esprit', name: 'Fantôme', init: 12, isPlayer: false, faction: 'enemy', statuses: [], desincarne: true,
                sheetData: { pou: 18, cha: 12, points_de_magie: 18, pm_max: 18, combat_spirituel: 50, degats_spirituels: '1D6+3' } },
            { id: 'cb-vasana', name: 'Vasana', init: 0, isPlayer: true, faction: 'player', sourcePlayerId: 'vasana', statuses: [] },
            { id: 'cb-broo', name: 'Broo', init: 0, isPlayer: false, faction: 'enemy', sourceEntityId: 'broo', statuses: [] },
        ],
    } as never);
}

const OMBRE = { id: 'cb-ombre', name: 'Ombre', init: 12, isPlayer: false, faction: 'enemy', statuses: [], desincarne: true,
    sheetData: { pou: 10, cha: 8, points_de_magie: 10, pm_max: 10, combat_spirituel: 50, degats_spirituels: '1D6' } };

/** Les dés qui ne sont pas saisis : dégâts, D20 de la zone, table des échecs critiques. */
let des: number[] = [];
const consigne = vi.fn();
const journal = useJournalStore.getState().addEvent;
const consignes = () => consigne.mock.calls.map(c => String(c[0]?.content)).join('\n');

beforeEach(() => {
    useCombatSpirituelStore.setState({ paires: {}, statuts: {}, armures: {}, retraites: {}, moities: {}, vaincus: {}, vulnerables: {}, possesseurs: {} });
    table();
    impact.mockClear(); consigne.mockClear();
    useJournalStore.setState({ addEvent: consigne } as never);
    des = [];
    vi.spyOn(DiceEngine, 'roll').mockImplementation(() => {
        const d = des.shift();
        if (d === undefined) throw new Error('Un dé de trop a été lancé.');
        return d;
    });
});
afterEach(() => { useJournalStore.setState({ addEvent: journal } as never); cleanup(); vi.restoreAllMocks(); });

const engager = (a: string, b: string) => act(() => { useCombatSpirituelStore.getState().engager(a, b, useCombatStore.getState().round); });
const paire = (titre: string) => screen.getByLabelText(`Paire ${titre}`);
const resoudre = (titre: string, d100: Record<string, string>) => {
    const p = paire(titre);
    for (const [nom, v] of Object.entries(d100)) fireEvent.change(within(p).getByLabelText(`D100 de ${nom}`), { target: { value: v } });
    fireEvent.click(within(p).getByText('Résoudre au RA 12'));
};
const combattant = (id: string) => useCombatStore.getState().combatants.find(c => c.id === id)!;
const pmDeVasana = () => useSessionOSStore.getState().players[0].characters[0].sheetData?.points_de_magie;

describe('le panneau du combat spirituel (§ 315, T6)', () => {
    it('n’apparaît pas pour un pilote qui ne déclare pas le combat spirituel (C13)', () => {
        table(false);
        const { container } = render(<PanneauDuCombatSpirituel />);
        expect(container.querySelector('[data-combat-spirituel]')).toBeNull();
    });

    it('fait paraître un esprit et l’engage : PM = POU, dégâts de la table, compétence suggérée POU×5 (C16)', () => {
        render(<PanneauDuCombatSpirituel />);
        fireEvent.click(screen.getByText('Faire paraître un esprit'));
        fireEvent.change(screen.getByLabelText('Nom de l’esprit'), { target: { value: 'Ombre' } });
        fireEvent.change(screen.getByLabelText('POU de l’esprit'), { target: { value: '15' } });
        fireEvent.change(screen.getByLabelText('CHA de l’esprit'), { target: { value: '10' } });
        expect(screen.getByLabelText('Combat spirituel de l’esprit').getAttribute('placeholder')).toBe('75 = POU×5');
        fireEvent.change(screen.getByLabelText('Engager l’esprit contre'), { target: { value: 'cb-vasana' } });
        fireEvent.click(screen.getByText('Paraître'));
        const ombre = useCombatStore.getState().combatants.find(c => c.name === 'Ombre')!;
        expect(ombre.desincarne).toBe(true);
        expect(ombre.sheetData).toMatchObject({ points_de_magie: 15, pm_max: 15, combat_spirituel: 75, degats_spirituels: '1D6+1' });
        expect(paire('Ombre ⟷ Vasana')).toBeTruthy();
        expect(consignes()).toContain('Ombre paraît : POU 15, CHA 10, Combat spirituel 75 %, 15 PM — il engage Vasana');
    });

    it('le PJ gagne sur une spéciale : dégâts doublés retirés aux PM de l’esprit autonome, aucun PV (C3, C5)', () => {
        engager('cb-esprit', 'cb-vasana');
        render(<PanneauDuCombatSpirituel />);
        des = [4];
        resoudre('Fantôme ⟷ Vasana', { Fantôme: '71', Vasana: '12' });
        expect(combattant('cb-esprit').sheetData?.points_de_magie).toBe(4);
        expect(impact).not.toHaveBeenCalled();
        const issue = paire('Fantôme ⟷ Vasana').querySelector('[data-issue]')!.textContent!;
        expect(issue).toContain('Vasana : réussite spéciale (12 contre 75 %)');
        expect(issue).toContain('Vasana l’emporte');
        expect(consignes()).toContain('PM de Fantôme : 18 → 4.');
    });

    it('l’esprit gagne sur une spéciale contre un PJ : armure spirituelle retirée, PM sur la fiche, 1 PV localisé sans armure (C4, C5, C6)', () => {
        engager('cb-esprit', 'cb-vasana');
        render(<PanneauDuCombatSpirituel />);
        fireEvent.change(screen.getByLabelText('Armure spirituelle de Vasana'), { target: { value: '2' } });
        des = [2, 20];
        resoudre('Fantôme ⟷ Vasana', { Fantôme: '8', Vasana: '80' });
        // 1D6+3 = 5, doublés : 10, armure 2 : 8 PM ; 12 → 4.
        expect(pmDeVasana()).toBe(4);
        expect(impact).toHaveBeenCalledWith('vasana', 'pc', expect.objectContaining({ value: 1, location: 'tete', sansArmure: true, isRecovery: false }));
        expect(consignes()).toContain('armure spirituelle 2 : 8 PM');
    });

    it('un PNJ de la Galerie tombe à 0 PM : la fiche le garde, la paire se ferme, l’écran et le journal le disent (C5, C9)', () => {
        engager('cb-esprit', 'cb-broo');
        render(<PanneauDuCombatSpirituel />);
        des = [3];
        resoudre('Fantôme ⟷ Broo', { Fantôme: '30', Broo: '90' });
        expect(useSessionOSStore.getState().entities[0].sheetData?.points_de_magie).toBe(0);
        expect(screen.queryByLabelText('Paire Fantôme ⟷ Broo')).toBeNull();
        expect(screen.getByLabelText('Paire défaite Fantôme ⟷ Broo').querySelector('[data-zero-pm]')?.textContent).toContain('inconscient');
        expect(consignes()).toContain('Broo réduit à 0 point de magie');
        expect(Object.keys(useCombatSpirituelStore.getState().paires)).toHaveLength(0);
    });

    it('deux esprits contre un PJ : une opposition par attaque, les PM débités à chaque fois (C10)', () => {
        useCombatStore.setState(s => ({ combatants: [...s.combatants, OMBRE] }) as never);
        engager('cb-esprit', 'cb-vasana');
        engager('cb-ombre', 'cb-vasana');
        render(<PanneauDuCombatSpirituel />);
        des = [1];
        resoudre('Fantôme ⟷ Vasana', { Fantôme: '30', Vasana: '90' });
        expect(pmDeVasana()).toBe(8);
        des = [2];
        resoudre('Ombre ⟷ Vasana', { Ombre: '30', Vasana: '95' });
        expect(pmDeVasana()).toBe(6);
    });

    it('une paire ne se résout qu’une fois par round ; le round suivant la rouvre (C18)', () => {
        engager('cb-esprit', 'cb-vasana');
        render(<PanneauDuCombatSpirituel />);
        resoudre('Fantôme ⟷ Vasana', { Fantôme: '90', Vasana: '90' });
        expect(within(paire('Fantôme ⟷ Vasana')).queryByText('Résoudre au RA 12')).toBeNull();
        expect(paire('Fantôme ⟷ Vasana').querySelector('[data-deja-resolue]')).not.toBeNull();
        act(() => { useCombatStore.setState({ round: 2 }); });
        expect(within(paire('Fantôme ⟷ Vasana')).getByText('Résoudre au RA 12')).toBeTruthy();
    });

    it('la Danse spirituelle réussie désengage, et l’esprit ne réengage pas ce round (C11)', () => {
        engager('cb-esprit', 'cb-vasana');
        render(<PanneauDuCombatSpirituel />);
        des = [30];
        fireEvent.click(within(paire('Fantôme ⟷ Vasana')).getByText('Danse spirituelle (Vasana)'));
        expect(screen.queryByLabelText('Paire Fantôme ⟷ Vasana')).toBeNull();
        expect(useCombatSpirituelStore.getState().engager('cb-esprit', 'cb-vasana', 1).ok).toBe(false);
        expect(useCombatSpirituelStore.getState().engager('cb-esprit', 'cb-vasana', 2).ok).toBe(true);
    });

    it('le désengagement annoncé puis gagné défait la paire (C11)', () => {
        engager('cb-esprit', 'cb-vasana');
        render(<PanneauDuCombatSpirituel />);
        fireEvent.click(screen.getByLabelText('Désengagement annoncé par Vasana'));
        des = [1];
        resoudre('Fantôme ⟷ Vasana', { Fantôme: '71', Vasana: '40' });
        expect(screen.queryByLabelText('Paire Fantôme ⟷ Vasana')).toBeNull();
        expect(consignes()).toContain('avait annoncé son désengagement et gagne l’opposition');
    });

    it('un échec critique tire la table p. 370 : 61-75, l’esprit perd encore 1D6 PM (C8)', () => {
        engager('cb-esprit', 'cb-vasana');
        render(<PanneauDuCombatSpirituel />);
        // Vasana gagne : 1D6+3 = 7 ; puis la table : 70, et 1D6 = 3.
        des = [4, 70, 3];
        resoudre('Fantôme ⟷ Vasana', { Fantôme: '00', Vasana: '50' });
        expect(combattant('cb-esprit').sheetData?.points_de_magie).toBe(8);
        expect(consignes()).toContain('Fantôme, échec critique — table p. 370, D100 70 (61-75)');
        expect(consignes()).toContain('1D6 = 3 : PM de Fantôme : 11 → 8.');
    });

    it('un échec critique 76-79 réduit la compétence de moitié aux deux rounds suivants', () => {
        engager('cb-esprit', 'cb-vasana');
        render(<PanneauDuCombatSpirituel />);
        des = [77];
        resoudre('Fantôme ⟷ Vasana', { Fantôme: '00', Vasana: '90' });
        const csDeLEsprit = () => paire('Fantôme ⟷ Vasana').querySelector('[data-cote="esprit"]')!.textContent;
        expect(csDeLEsprit()).toContain('50 %');
        act(() => { useCombatStore.setState({ round: 2 }); });
        expect(csDeLEsprit()).toContain('25 %');
        act(() => { useCombatStore.setState({ round: 4 }); });
        expect(csDeLEsprit()).toContain('50 %');
    });

    it('« Clore » défait toutes les paires ; les PM perdus restent sur les fiches', () => {
        engager('cb-esprit', 'cb-vasana');
        render(<PanneauDuCombatSpirituel />);
        des = [1];
        resoudre('Fantôme ⟷ Vasana', { Fantôme: '30', Vasana: '90' });
        fireEvent.click(screen.getByText('Clore le combat spirituel'));
        expect(screen.queryByLabelText('Paire Fantôme ⟷ Vasana')).toBeNull();
        expect(pmDeVasana()).toBe(8);
    });
});

/**
 * **Le butin de l'esprit vaincu** — registre § 316, T6 (05/12/2026), pilote 2.5.0. Les sorts se
 * saisissent à l'apparition ; l'esprit vaincu en enseigne un à son vainqueur, proposé par défaut
 * (D3) ; la ligne s'ajoute à la Magie spirituelle de l'élève (C9) ; la limite est rappelée (C10).
 */
describe('le butin de l’esprit vaincu (§ 316, T6)', () => {
    const SORTS = { ...COMBAT_SPIRITUEL, sorts: 'sorts_spirituels', limite: 'limite_magie_spirituelle' };
    const pilote25 = () => {
        const p = pilote();
        return { ...p, combat: { ...p.combat, combatSpirituel: SORTS } };
    };
    const vaincu = (sorts = 'Soins 2, Démoralisation') => {
        useSessionOSStore.setState(s => ({
            customGameDrivers: [pilote25()],
            players: s.players.map(j => ({ ...j, characters: j.characters.map(c => ({ ...c, sheetData: { ...c.sheetData, sorts_spirituels: 'Disruption\nSoins 1', limite_magie_spirituelle: 13 } })) })),
        }) as never);
        useCombatStore.setState(s => ({ combatants: s.combatants.map(c => c.id === 'cb-esprit'
            ? { ...c, sheetData: { ...c.sheetData, points_de_magie: 0, ...(sorts ? { sorts_spirituels: sorts } : {}) } } : c) }) as never);
        useCombatSpirituelStore.getState().noterLeVaincu('cb-esprit', 'cb-vasana');
    };
    const carte = () => screen.getByLabelText('Butin de Fantôme');
    const magieDeVasana = () => useSessionOSStore.getState().players[0].characters[0].sheetData?.sorts_spirituels;

    it('le champ « Sorts » à l’apparition écrit la liste sur la fiche de l’esprit (C9)', () => {
        useSessionOSStore.setState({ customGameDrivers: [pilote25()] } as never);
        render(<PanneauDuCombatSpirituel />);
        fireEvent.click(screen.getByText('Faire paraître un esprit'));
        fireEvent.change(screen.getByLabelText('Nom de l’esprit'), { target: { value: 'Ombre' } });
        fireEvent.change(screen.getByLabelText('POU de l’esprit'), { target: { value: '15' } });
        fireEvent.change(screen.getByLabelText('CHA de l’esprit'), { target: { value: '10' } });
        fireEvent.change(screen.getByLabelText('Sorts de l’esprit'), { target: { value: 'Soins 2, Démoralisation' } });
        fireEvent.click(screen.getByText('Paraître'));
        const ombre = useCombatStore.getState().combatants.find(c => c.name === 'Ombre')!;
        expect(ombre.sheetData?.sorts_spirituels).toBe('Soins 2, Démoralisation');
    });

    it('pilote 2.4.0 : ni champ « Sorts », ni section « Butin », même pour un esprit vaincu', () => {
        vaincu();
        useSessionOSStore.setState({ customGameDrivers: [pilote()] } as never);
        render(<PanneauDuCombatSpirituel />);
        fireEvent.click(screen.getByText('Faire paraître un esprit'));
        expect(screen.queryByLabelText('Sorts de l’esprit')).toBeNull();
        expect(document.querySelector('[data-section-butin]')).toBeNull();
    });

    it('le vainqueur apprend un sort : une ligne ajoutée, la limite et le doublon rappelés, la carte se grise (C9, C10, D3)', () => {
        vaincu();
        render(<PanneauDuCombatSpirituel />);
        expect(carte().textContent).toContain('0 PM · vaincu');
        expect(carte().querySelector('[data-vainqueur]')?.textContent).toBe('Vaincu par Vasana');
        expect((within(carte()).getByLabelText('Soins 2') as HTMLInputElement).checked).toBe(true);
        expect((within(carte()).getByLabelText('Élève de Fantôme') as HTMLSelectElement).value).toBe('cb-vasana');
        // Les incarnés seulement : l'esprit ne s'enseigne pas à lui-même.
        expect([...(within(carte()).getByLabelText('Élève de Fantôme') as HTMLSelectElement).options].map(o => o.textContent)).toEqual(['Vasana', 'Broo']);
        expect(carte().querySelector('[data-rappel-limite]')?.textContent).toBe('Magie spirituelle de Vasana : Disruption, Soins 1 · limite (CHA) 13 — à vérifier.');
        expect(carte().querySelector('[data-deja-connu]')?.textContent).toBe('Vasana connaît déjà Soins 1 : les deux lignes resteront.');
        fireEvent.click(within(carte()).getByText('Apprendre le sort'));
        expect(magieDeVasana()).toBe('Disruption\nSoins 1\nSoins 2 (appris de Fantôme)');
        expect(carte().hasAttribute('data-butin-pille')).toBe(true);
        expect(carte().textContent).toContain('Soins 2 appris par Vasana');
        expect(within(carte()).queryByText('Apprendre le sort')).toBeNull();
        expect(consignes()).toContain('Vasana oblige Fantôme à lui enseigner Soins 2 (p. 368)');
        expect(consignes()).toContain('Limite de magie spirituelle de la fiche : 13 — à vérifier.');
    });

    it('la meneuse choisit un autre sort et un autre élève : rien chez le vainqueur', () => {
        vaincu();
        render(<PanneauDuCombatSpirituel />);
        fireEvent.click(within(carte()).getByLabelText('Démoralisation'));
        fireEvent.change(within(carte()).getByLabelText('Élève de Fantôme'), { target: { value: 'cb-broo' } });
        expect(carte().querySelector('[data-rappel-limite]')?.textContent).toBe('Magie spirituelle de Broo : aucune.');
        expect(carte().querySelector('[data-deja-connu]')).toBeNull();
        fireEvent.click(within(carte()).getByText('Apprendre le sort'));
        expect(useSessionOSStore.getState().entities[0].sheetData?.sorts_spirituels).toBe('Démoralisation (appris de Fantôme)');
        expect(magieDeVasana()).toBe('Disruption\nSoins 1');
        expect(carte().textContent).toContain('Démoralisation appris par Broo');
    });

    it('un esprit vaincu sans sorts saisis : rien à apprendre', () => {
        vaincu('');
        render(<PanneauDuCombatSpirituel />);
        expect(carte().textContent).toContain('Aucun sort saisi à son apparition');
        expect(within(carte()).queryByText('Apprendre le sort')).toBeNull();
    });

    it('« Clore le combat spirituel » vide la section', () => {
        vaincu();
        render(<PanneauDuCombatSpirituel />);
        fireEvent.click(screen.getByText('Clore le combat spirituel'));
        expect(document.querySelector('[data-section-butin]')).toBeNull();
    });
});

/**
 * **Les esprits du livre** — registre § 325, T4 (06/12/2026), pilote 2.7.0. Le menu « Esprit du
 * livre » remplit le formulaire aux moyennes du *Bestiaire de Glorantha* ; « Tirer les dés » lance
 * les formules ; les aptitudes se lisent, aucune n'est jouée ; « Paraître » ne change pas.
 */
describe('les esprits du livre (§ 325, T4)', () => {
    const ESPRITS = [
        { id: 'fantome', nom: 'Fantôme', page: 182, pou: { formule: '4D6', moyenne: 14 }, cha: { formule: '3D6', moyenne: 10 },
            int: { formule: '2D6+6', moyenne: 13 }, competence: 70, aptitudes: 'Lié à son site ; possède l’ennemi réduit à 0 PM.' },
        { id: 'maladie', nom: 'Esprit de maladie', page: 169, pou: { formule: '3D6+6', moyenne: 16 }, cha: { formule: '3D6', moyenne: 10 },
            competence: 75, deduit: ['cha'] },
        { id: 'wyter', nom: 'Wyter', page: 184, competence: 'pou×5', deduit: ['competence'], variantes: [
            { groupe: 'Taille', nom: 'sanctuaire', pou: { formule: '4D6+6', moyenne: 20 }, cha: { formule: '3D6', moyenne: 10 }, dansLeNom: true },
            { groupe: 'Taille', nom: 'clan', pou: { formule: '6D6+6', moyenne: 27 }, cha: { formule: '4D6', moyenne: 14 }, dansLeNom: true },
        ] },
        { id: 'table', nom: 'Esprit', page: 165, competence: 'pou×5', variantes: [
            { groupe: 'Puissance', nom: '1D6 / 1D3', pou: { formule: '1D6', moyenne: 3 }, cha: { formule: '1D3', moyenne: 2 }, de: [1, 35] },
            { groupe: 'Puissance', nom: '3D6+6 / 3D6', pou: { formule: '3D6+6', moyenne: 16 }, cha: { formule: '3D6', moyenne: 10 }, de: [36, 100] },
        ] },
    ];
    const pilote27 = () => {
        const p = pilote();
        return { ...p, combat: { ...p.combat, combatSpirituel: { ...COMBAT_SPIRITUEL, sorts: 'sorts_spirituels', esprits: ESPRITS } } };
    };
    const ouvrir = () => {
        useSessionOSStore.setState({ customGameDrivers: [pilote27()] } as never);
        render(<PanneauDuCombatSpirituel />);
        fireEvent.click(screen.getByText('Faire paraître un esprit'));
    };
    const valeur = (libelle: string) => (screen.getByLabelText(libelle) as HTMLInputElement).value;
    const aptitudes = () => document.querySelector('[data-aptitudes-de-l-esprit]')?.textContent ?? '';

    it('C8 : sans liste dans le pilote, le formulaire est celui d’aujourd’hui', () => {
        render(<PanneauDuCombatSpirituel />);
        fireEvent.click(screen.getByText('Faire paraître un esprit'));
        expect(screen.queryByLabelText('Esprit du livre')).toBeNull();
        expect(screen.queryByText('Tirer les dés')).toBeNull();
        expect(screen.getByLabelText('Nom de l’esprit')).toBeTruthy();
    });

    it('C1, C2, C6 : le fantôme remplit nom, POU, CHA, compétence ; ses aptitudes se lisent avec la page', () => {
        ouvrir();
        const options = [...(screen.getByLabelText('Esprit du livre') as HTMLSelectElement).options].map(o => o.textContent);
        expect(options).toEqual(['— saisi à la main —', 'Fantôme (p. 182)', 'Esprit de maladie (p. 169)', 'Wyter (p. 184)', 'Esprit (p. 165)']);
        fireEvent.change(screen.getByLabelText('Esprit du livre'), { target: { value: 'fantome' } });
        expect([valeur('Nom de l’esprit'), valeur('POU de l’esprit'), valeur('CHA de l’esprit'), valeur('Combat spirituel de l’esprit')])
            .toEqual(['Fantôme', '14', '10', '70']);
        expect(aptitudes()).toContain('Bestiaire de Glorantha, p. 182');
        expect(aptitudes()).toContain('INT 2D6+6 (13)');
        expect(aptitudes()).toContain('possède l’ennemi réduit à 0 PM');
    });

    it('C5 : une valeur déduite le dit à côté du formulaire', () => {
        ouvrir();
        fireEvent.change(screen.getByLabelText('Esprit du livre'), { target: { value: 'maladie' } });
        expect(aptitudes()).toContain('CHA non donné par le profil');
    });

    it('C3 : la taille du wyter remplit POU, CHA et le nom ; la compétence suit POU × 5', () => {
        ouvrir();
        fireEvent.change(screen.getByLabelText('Esprit du livre'), { target: { value: 'wyter' } });
        expect(valeur('POU de l’esprit')).toBe('');
        fireEvent.change(screen.getByLabelText('Taille de l’esprit'), { target: { value: 'clan' } });
        expect([valeur('Nom de l’esprit'), valeur('POU de l’esprit'), valeur('CHA de l’esprit'), valeur('Combat spirituel de l’esprit')])
            .toEqual(['Wyter (clan)', '27', '14', '']);
        expect(screen.getByLabelText('Combat spirituel de l’esprit').getAttribute('placeholder')).toBe('135 = POU×5');
        expect(aptitudes()).toContain('POU × 5 %');
    });

    it('C4 : « Tirer les dés » tire la ligne au D100, puis le POU et le CHA, et le dit', () => {
        ouvrir();
        fireEvent.change(screen.getByLabelText('Esprit du livre'), { target: { value: 'table' } });
        expect((screen.getByLabelText('Puissance de l’esprit') as HTMLSelectElement).options[0].textContent).toBe('— au hasard (D100) —');
        des = [42, 4, 4, 4, 3, 3, 3];
        fireEvent.click(screen.getByText('Tirer les dés'));
        expect([valeur('POU de l’esprit'), valeur('CHA de l’esprit')]).toEqual(['18', '9']);
        expect(valeur('Puissance de l’esprit')).toBe('3D6+6 / 3D6');
        expect(screen.getByRole('status').textContent).toBe('D100 = 42 → 3D6+6 / 3D6 ; POU 3D6+6 = 18 ; CHA 3D6 = 9');
    });

    it('C7 : « Paraître » fait le même combattant qu’à la main, puis le formulaire revient à zéro', () => {
        ouvrir();
        fireEvent.change(screen.getByLabelText('Esprit du livre'), { target: { value: 'fantome' } });
        fireEvent.change(screen.getByLabelText('Engager l’esprit contre'), { target: { value: 'cb-vasana' } });
        fireEvent.click(screen.getByText('Paraître'));
        const fantomes = useCombatStore.getState().combatants.filter(c => c.name === 'Fantôme' && c.id !== 'cb-esprit');
        expect(fantomes).toHaveLength(1);
        expect(fantomes[0].desincarne).toBe(true);
        expect(fantomes[0].sheetData).toMatchObject({ points_de_magie: 14, pm_max: 14, combat_spirituel: 70 });
        expect(consignes()).toContain('Fantôme paraît : POU 14, CHA 10, Combat spirituel 70 %, 14 PM — il engage Vasana');
        fireEvent.click(screen.getByText('Faire paraître un esprit'));
        expect([valeur('Esprit du livre'), valeur('Nom de l’esprit'), valeur('POU de l’esprit')]).toEqual(['', '', '']);
        expect(document.querySelector('[data-aptitudes-de-l-esprit]')).toBeNull();
    });
});
