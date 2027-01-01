import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '../../../i18n';

/** Warhammer, 01/01/2027 (T15, C38) : le Sort d'un PNJ se choisit dans le catalogue et remplit sa ligne, comme celui d'un PJ. */
vi.mock('../logic/idbStorage', () => ({
    idbStateStorage: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    onPersistedStateChanged: () => () => {},
}));
vi.mock('../../voice/useVoiceStore', () => ({ useVoiceStore: Object.assign(() => ({}), { subscribe: () => () => {}, getState: () => ({}) }) }));
vi.mock('../../voice/hooks/useVoiceAutomation', () => ({ useVoiceAutomation: () => ({}) }));
vi.mock('../logic/banniereDuPilote', () => ({ racineDuPilote: async () => 'systems/warhammer' }));

const { default: NpcDetail } = await import('./NpcDetail');
const { useSessionOSStore } = await import('../useSessionOSStore');

const champ = (id: string, type = 'text', reste = {}) => ({ id, label: id, type, defaultValue: type === 'number' ? 0 : '', ...reste });

beforeEach(() => {
    (window as { appBridge?: unknown }).appBridge = {};
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, text: async () => JSON.stringify({ referentiel: 'Sorts', entrees: [
        { nom: 'Carreau', details: { Liste: 'Sort d’Arcane', NI: 4, Durée: 'Instantané', Page: 243 }, description: 'Projectile magique, Dégâts +4.' }] }) })));
    useSessionOSStore.setState({
        activeCampaignId: 'c1', campaigns: [{ id: 'c1', name: 'Le pont', system: 'wh', activeLocationIds: [] }], players: [], scenes: [], rencontres: [],
        customGameDrivers: [{ id: 'wh', name: 'Warhammer', corpusId: 'warhammer', templateId: 'tpl-wh', combat: { initiativeFormula: '', statsToTrack: [] } }],
        customSheetTemplates: [{ id: 'tpl-wh', name: 'Warhammer', emoji: '', sections: [{ id: 'sorts', label: 'Sorts', fields: [
            champ('sort_1', 'text', { referentiel: 'sorts/pnj.json', referentielRemplit: { sort_1_ni: 'NI', sort_1_duree: 'Durée', sort_1_effets: 'description' } }),
            champ('sort_1_ni', 'number'), champ('sort_1_duree'), champ('sort_1_effets')] }] }],
        selectedEntityId: 'e-mage', entities: [{ id: 'e-mage', name: 'Mage', type: 'npc', role: 'hostile', status: 'alive', avatar: '', hp: 7, maxHp: 10, ac: 0, speed: 0,
            initiative: 0, description: '', roleplayingNotes: '', gmSecretInfo: '', linkedMapIds: [], campaignId: 'c1', templateId: 'tpl-wh', sheetData: {} }],
    } as never);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); delete (window as { appBridge?: unknown }).appBridge; });

it('le Sort choisi pose son NI, sa durée et ses effets sur la fiche du PNJ', async () => {
    const { container } = render(<NpcDetail />);
    await vi.waitFor(() => expect(container.querySelectorAll('datalist option')).toHaveLength(1));
    fireEvent.change(screen.getByLabelText('sort_1'), { target: { value: 'Carreau' } });
    expect(useSessionOSStore.getState().entities[0].sheetData).toEqual({
        sort_1: 'Carreau', sort_1_ni: 4, sort_1_duree: 'Instantané', sort_1_effets: 'Projectile magique, Dégâts +4.',
    });
});
