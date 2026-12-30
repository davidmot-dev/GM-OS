import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

/**
 * **Warhammer au pupitre du meneur** (T4, 30/12/2026) : le même dé y donne le même DR que sur la fiche
 * (critère C23). Le modificateur du pupitre est la difficulté : il s'ajoute à la valeur, pas au dé.
 */

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (cle: string) => cle, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('../session/logic/idbStorage', () => ({
    idbStateStorage: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    onPersistedStateChanged: () => () => {},
}));
vi.mock('../voice/useVoiceStore', () => ({
    useVoiceStore: { subscribe: () => () => {}, getState: () => ({}) },
}));
vi.mock('../journal/consignerLeJet', () => ({ consignerLeJet: () => {} }));

const { default: DiceBoard } = await import('./DiceBoard');
const { useSessionOSStore } = await import('../session/useSessionOSStore');
const { useDiceStore } = await import('../../stores/useDiceStore');

// Le sélecteur ≥ / ≤ et le champ du seuil portent le même libellé : on vise le nombre.
const seuil = () => screen.getAllByLabelText('dice.inputs.threshold_rule').find(e => e.tagName === 'INPUT') as HTMLInputElement;
const lancer = () => fireEvent.click(screen.getByText('dice.actions.roll'));
const dernierJet = () => useDiceStore.getState().history[0];
// Le d100 se tire en deux d10 : dizaines puis unités, chacun sur Math.random.
const tirer = (dizaines: number, unites: number) => {
    const suite = [dizaines / 10 + 0.05, unites / 10 + 0.05];
    vi.spyOn(Math, 'random').mockImplementation(() => suite.shift() ?? 0.5);
};

beforeEach(() => {
    useDiceStore.getState().clearHistory();
    useSessionOSStore.setState({
        activeCampaignId: 'c-1',
        campaigns: [{ id: 'c-1', name: 'Ennemi intérieur', system: 'wh-test' }],
        customGameDrivers: [{
            id: 'wh-test', name: 'Warhammer',
            dice: { defaultDice: '1d100', logic: 'd100-low', engine: 'standard' },
            jet: { sens: 'sous-ou-egal', reserve: { base: 1, max: 1, faces: 100 },
                seuil: [{ id: 'competence', label: 'Compétence', sectionId: 'competences' }],
                warhammer: { caracteristiques: ['ag'] } },
            combat: { statsToTrack: [] },
        }],
        players: [],
    } as never);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('le Test de Warhammer au pupitre (p. 149-153)', () => {
    it('le pilote ouvre le mode « seuil », sous 30', () => {
        render(<DiceBoard />);
        expect((screen.getByLabelText('dice.inputs.mode') as HTMLSelectElement).value).toBe('threshold');
        expect(seuil().value).toBe('30');
    });

    it('21 contre 54 : Succès, DR +3 ; 97 contre 100 : échec automatique', () => {
        render(<DiceBoard />);
        fireEvent.change(seuil(), { target: { value: '54' } });
        tirer(2, 1);
        lancer();
        expect(dernierJet().totalDisplay).toBe('Succès, DR +3 — 21 contre 54');
        fireEvent.change(seuil(), { target: { value: '100' } });
        tirer(9, 7);
        lancer();
        expect(dernierJet().totalDisplay).toBe('Échec Minime, DR −1 — 97 contre 100, échec automatique');
    });

    it('le modificateur du pupitre s’ajoute à la valeur, jamais au dé', () => {
        render(<DiceBoard />);
        fireEvent.change(seuil(), { target: { value: '34' } });
        fireEvent.change(screen.getAllByLabelText('dice.inputs.mod').find(e => e.tagName === 'INPUT')!, { target: { value: '20' } });
        tirer(2, 1);
        lancer();
        expect(dernierJet().totalDisplay).toBe('Succès, DR +3 — 21 contre 54');
    });
});
