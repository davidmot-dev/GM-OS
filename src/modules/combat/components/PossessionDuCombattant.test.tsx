import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';

/**
 * **La possession à l'écran** — RuneQuest, registre § 319, T4 (05/12/2026), sur les dessins Stitch
 * choisis par David. Au panneau : la section « Vulnérable à la possession » et ses trois boutons
 * (Q1, C1, C2, C9). Sur la carte : le bandeau, neutre, avec les PM gardés, puis Exorciser contre
 * l'exorciste choisi, ou l'exorcisme en cours (C4, C5, C6, L3).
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

const { default: PossessionDuCombattant } = await import('./PossessionDuCombattant');
const { default: PanneauDuCombatSpirituel } = await import('./PanneauDuCombatSpirituel');
const { useSessionOSStore } = await import('../../session/useSessionOSStore');
const { useCombatStore } = await import('../useCombatStore');
const { useCombatSpirituelStore } = await import('../useCombatSpirituelStore');
const { useJournalStore } = await import('../../journal/useJournalStore');
const { valeursDuCombattant } = await import('../ficheDesCombattants');
const { CLE_POSSESSION_RUNEQUEST } = await import('../logic/possessionDeRuneQuest');

const COMBAT_SPIRITUEL = {
    mecanique: 'runequest', competence: 'combat_spirituel', pou: 'pou', cha: 'cha',
    pm: 'points_de_magie', pmMax: 'pm_max', degats: 'degats_spirituels', sorts: 'sorts_spirituels',
};
const pilote = {
    id: 'rq', name: 'RuneQuest', templateId: 'tpl', dice: { defaultDice: '1d100', logic: 'd100-low', engine: 'standard' },
    combat: { defaultHealthType: 'hp', statsToTrack: [], combatSpirituel: COMBAT_SPIRITUEL },
};
const POSSESSION = {
    version: 1, genre: 'dominante', depuis: '2026-12-05T20:00:00.000Z',
    esprit: { nom: 'Ombre du tumulus', pou: 18, cha: 12, competence: 50, pm: 18 },
};

function table(possession?: Record<string, unknown>) {
    useSessionOSStore.setState({
        activeCampaignId: 'c', customGameDrivers: [pilote], customSheetTemplates: [],
        campaigns: [{ id: 'c', name: 'RQ', system: 'rq' }],
        players: [{ id: 'j', realName: 'Léa', avatarUrl: '', isOnline: false, characters: [
            { id: 'vasana', name: 'Vasana', campaignId: 'c', sheetData: {
                combat_spirituel: 75, pou: 14, cha: 13, points_de_magie: 0, pm_max: 14,
                ...(possession ? { [CLE_POSSESSION_RUNEQUEST]: possession } : {}),
            } },
        ] }],
        entities: [],
    } as never);
    useCombatStore.setState({
        round: 3, sceneId: null,
        combatants: [
            { id: 'cb-ombre', name: 'Ombre du tumulus', init: 12, isPlayer: false, faction: 'enemy', statuses: [], desincarne: true,
                sheetData: { pou: 18, cha: 12, points_de_magie: 18, pm_max: 18, combat_spirituel: 50 } },
            { id: 'cb-vasana', name: 'Vasana', init: 0, isPlayer: true, faction: 'player', sourcePlayerId: 'vasana', statuses: [] },
            { id: 'cb-vishi', name: 'Vishi', init: 0, isPlayer: false, faction: 'player', statuses: [],
                sheetData: { pou: 15, cha: 14, points_de_magie: 9, combat_spirituel: 90 } },
        ],
    } as never);
}

const consigne = vi.fn();
const journal = useJournalStore.getState().addEvent;
const combattant = (id: string) => useCombatStore.getState().combatants.find(c => c.id === id);
const carteDeVasana = () => {
    const vasana = combattant('cb-vasana')!;
    return render(<PossessionDuCombattant combatant={vasana} valeurs={valeursDuCombattant(vasana)} />);
};

beforeEach(() => {
    useCombatSpirituelStore.getState().clore();
    consigne.mockClear();
    useJournalStore.setState({ addEvent: consigne } as never);
});
afterEach(() => { cleanup(); useJournalStore.setState({ addEvent: journal } as never); vi.restoreAllMocks(); });

describe('au panneau : vulnérable à la possession (Q1, C1)', () => {
    beforeEach(() => {
        table();
        useCombatSpirituelStore.getState().noterLeVulnerable('cb-vasana', 'cb-ombre', 3);
    });

    it('une carte par incarné : nom, 0 PM, l’esprit et les pages, trois boutons, le rappel', () => {
        render(<PanneauDuCombatSpirituel />);
        const section = screen.getByRole('region', { name: 'Vulnérable à la possession' });
        const carte = within(section).getByRole('region', { name: 'Vasana, vulnérable à la possession' });
        expect(carte.textContent).toContain('0 PM face à Ombre du tumulus (p. 368, 370)');
        expect(within(carte).getAllByRole('button').map(b => b.textContent)).toEqual(['Possession dominante', 'Possession secrète', '💤 Inconscient']);
        expect(carte.textContent).toContain('Dominante : chances de base seulement, ni guérison ni PM.');
        expect(screen.getByRole('button', { name: 'Clore le combat spirituel' })).toBeTruthy();
    });

    it('Possession dominante : la fiche de Vasana la porte, l’Ombre quitte le plateau, la section disparaît (C2)', () => {
        render(<PanneauDuCombatSpirituel />);
        fireEvent.click(screen.getByRole('button', { name: 'Possession dominante' }));
        const fiche = useSessionOSStore.getState().players[0].characters[0].sheetData!;
        expect(fiche[CLE_POSSESSION_RUNEQUEST]).toMatchObject({ genre: 'dominante', esprit: { nom: 'Ombre du tumulus', pm: 18 } });
        expect(combattant('cb-ombre')).toBeUndefined();
        expect(screen.queryByRole('region', { name: 'Vulnérable à la possession' })).toBeNull();
    });

    it('Inconscient : le statut 💤 sur la carte (C9)', () => {
        render(<PanneauDuCombatSpirituel />);
        // Le 💤 est caché aux lecteurs d'écran : le nom du bouton est « Inconscient ».
        fireEvent.click(screen.getByRole('button', { name: 'Inconscient' }));
        expect(combattant('cb-vasana')!.statuses).toEqual([expect.objectContaining({ name: 'Inconscient', icon: '💤' })]);
        expect(screen.queryByRole('region', { name: 'Vulnérable à la possession' })).toBeNull();
    });

    it('un esprit parti du plateau : plus rien à choisir', () => {
        useCombatStore.getState().removeCombatant('cb-ombre');
        render(<PanneauDuCombatSpirituel />);
        expect(screen.queryByRole('region', { name: 'Vulnérable à la possession' })).toBeNull();
    });
});

describe('sur la carte : le bandeau et Exorciser (C4, C5, C6)', () => {
    it('sans possession, rien', () => {
        table();
        const { container } = carteDeVasana();
        expect(container.querySelector('[data-possession]')).toBeNull();
    });

    it('dominante : titre neutre, effet, PM gardés ; les exorcistes possibles sans l’hôte', () => {
        table(POSSESSION);
        const { container } = carteDeVasana();
        const bandeau = container.querySelector('[data-bandeau-de-possession="dominante"]')!;
        expect(bandeau.textContent).toContain('Possession dominante — Ombre du tumulus');
        expect(bandeau.textContent).toContain('ne guérit pas et ne récupère pas de PM');
        expect(bandeau.textContent).toContain('18 PM gardés');
        const liste = screen.getByLabelText('Qui affronte le possesseur ? (un chaman, ou un esprit adéquat, p. 358)') as HTMLSelectElement;
        expect([...liste.options].map(o => o.textContent)).toEqual(['Ombre du tumulus', 'Vishi']);
    });

    it('secrète : « partage le corps sans l’influencer »', () => {
        table({ ...POSSESSION, genre: 'secrete' });
        const { container } = carteDeVasana();
        expect(container.querySelector('[data-bandeau-de-possession="secrete"]')!.textContent).toContain('partage le corps sans l');
    });

    it('Exorciser : l’esprit reparaît contre Vishi, et la carte dit l’exorcisme en cours', () => {
        table(POSSESSION);
        useCombatStore.getState().removeCombatant('cb-ombre');
        carteDeVasana();
        fireEvent.change(screen.getByLabelText(/Qui affronte le possesseur/), { target: { value: 'cb-vishi' } });
        fireEvent.click(screen.getByRole('button', { name: 'Exorciser' }));
        const esprit = useCombatStore.getState().combatants.find(c => c.desincarne)!;
        expect(esprit).toMatchObject({ name: 'Ombre du tumulus' });
        expect(useCombatSpirituelStore.getState().possesseurs).toEqual({ [esprit.id]: { hoteId: 'cb-vasana' } });
        expect(screen.getByText(/Exorcisme en cours/).textContent).toBe('Exorcisme en cours : Vishi affronte Ombre du tumulus au combat spirituel.');
        expect(screen.queryByRole('button', { name: 'Exorciser' })).toBeNull();
    });
});
