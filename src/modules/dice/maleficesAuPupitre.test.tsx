import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

/**
 * **Maléfices au pupitre de Dice-OS** — 2026-12-16.
 *
 * Le jet de Maléfices a cessé d'être lu comme une Sauvegarde (`lectureDuPilote`,
 * `reglePropre`) pour que la tablette offre au joueur son vrai panneau de jet. Le pupitre,
 * lui, s'ouvrait déjà en Sauvegarde pour ce pilote — un d20 sous une valeur, 1 et 20
 * critiques — et c'est ainsi que David s'en sert depuis le 09/12. Sans garde, il serait
 * tombé dans « count-success » : une réserve de dés au seuil 8, le défaut que Cthulhu Hack
 * a payé le 30/09.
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

const { default: DiceBoard } = await import('./DiceBoard');
const { useSessionOSStore } = await import('../session/useSessionOSStore');

beforeEach(() => {
    useSessionOSStore.setState({ activeCampaignId: null, campaigns: [], customGameDrivers: [] } as never);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('le pupitre avec le pilote de Maléfices', () => {
    it('s’ouvre en Sauvegarde, pas en réserve de dés', () => {
        useSessionOSStore.setState({
            activeCampaignId: 'c-1',
            campaigns: [{ id: 'c-1', name: 'Le Secret de Milo', system: 'malefices-test' }],
            customGameDrivers: [{
                id: 'malefices-test', name: 'Maléfices',
                dice: { defaultDice: '1d20', logic: 'count-success', engine: 'standard' },
                jet: {
                    seuil: [{ id: 'capacite', label: 'Capacité', sectionId: 'capacites' }],
                    reserve: { base: 1, max: 1, faces: 20 }, sens: 'sous-ou-egal', critique: 1, complication: 20,
                    malefices: { lames: ['lame_destin_1'], destin: 'points_destin' },
                },
            }],
        } as never);
        render(<DiceBoard />);
        expect((screen.getByLabelText('dice.inputs.mode') as HTMLSelectElement).value).toBe('sauvegarde');
    });
});
