import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

/**
 * **Un champ vide reste vide, sur la tablette** — registre, § 1 bis du 15/12/2026.
 * La vue synthétique écrivait `String(valeur)` : un champ que la fiche n'a pas
 * rempli, et qui n'a pas de valeur par défaut, s'affichait « undefined » sous les
 * yeux du joueur (Alien, Blade Runner, Crimes, NOC, Star Trek, Symbaroum dans les
 * captures des guides des joueurs).
 */

vi.mock('../../modules/session/logic/idbStorage', () => ({
    idbStateStorage: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    onPersistedStateChanged: () => () => {},
}));
vi.mock('../../modules/voice/useVoiceStore', () => ({
    useVoiceStore: { subscribe: () => () => {}, getState: () => ({}) },
}));

const { default: HubCharacterSheet } = await import('./HubCharacterSheet');
const { useSessionOSStore } = await import('../../modules/session/useSessionOSStore');
const { useClientStore } = await import('../../stores/useClientStore');

const FICHE = {
    id: 'tpl-vide', name: 'Essai', emoji: '🎲',
    sections: [{ id: 'identite', label: 'Identité', fields: [
        { id: 'nom', label: 'Nom', type: 'text' },
        { id: 'grade', label: 'Grade', type: 'text' },
        { id: 'tension', label: 'Tension', type: 'gauge' },
        { id: 'force', label: 'Force', type: 'number', defaultValue: 0 },
    ] }],
};
const PJ = {
    id: 'pj-vide', name: 'Dana', templateId: 'tpl-vide', systemId: 'essai-vide',
    sheetData: { nom: 'Dana' }, hp: 10, maxHp: 10,
};

beforeEach(() => {
    useClientStore.setState({ characterId: 'pj-vide' } as never);
    useSessionOSStore.setState({
        players: [{ id: 'j1', name: 'David', characters: [PJ] }],
        campaigns: [], activeCampaignId: null,
        customSheetTemplates: [FICHE], customGameDrivers: [],
        messages: [],
    } as never);
});
afterEach(() => cleanup());

describe('la vue synthétique de la tablette', () => {
    it("n'écrit pas « undefined » dans un champ que la fiche n'a pas rempli", () => {
        render(<HubCharacterSheet onClose={() => {}} />);
        expect(screen.getByText('Grade')).toBeTruthy();
        expect(screen.getByText('Dana', { selector: 'span' })).toBeTruthy();
        expect(document.body.textContent).not.toContain('undefined');
    });
});
