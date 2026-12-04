import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

/**
 * **La carte d'un esprit désincarné** — RuneQuest, registre § 315, T4 (04/12/2026, C16). Un esprit
 * n'a ni points de vie ni corps (p. 365) : sa carte n'affiche ni la console de santé, ni les
 * coups localisés — sept zones vides à 0/0 —, ni les jauges qu'il n'a pas. Ses PM, oui.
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

const { default: CombatCard } = await import('./CombatCard');
const { useSessionOSStore } = await import('../../session/useSessionOSStore');

const ZONES = ['jambe_droite', 'jambe_gauche', 'abdomen', 'poitrine', 'bras_droit', 'bras_gauche', 'tete'];
const RQ = {
    id: 'rq', name: 'RuneQuest', templateId: 'tpl',
    dice: { defaultDice: '1d100', logic: 'd100-low', engine: 'standard' },
    combat: {
        defaultHealthType: 'hp', initiativeFormula: 'ra_dex + ra_tai',
        statsToTrack: [
            { fieldId: 'points_de_vie', label: 'Points de vie', isMainHP: true, isResource: true, max: 'pv_max' },
            { fieldId: 'points_de_magie', label: 'Points de magie (PM)', isMainHP: false, isResource: true, max: 'pm_max' },
        ],
        coupsLocalises: { mecanique: 'runequest', zones: Object.fromEntries(ZONES.map(z => [z.replace('_', '-'), { pv: `pv_${z}`, armure: `pa_${z}`, degats: `degats_${z}` }])) },
        combatSpirituel: { mecanique: 'runequest', competence: 'combat_spirituel', pou: 'pou', cha: 'cha', pm: 'points_de_magie', pmMax: 'pm_max' },
    },
    ui_config: { gauges: [
        { fieldId: 'points_de_vie', label: 'Points de vie', color: '#ef4444', style: 'bar' },
        { fieldId: 'points_de_magie', label: 'Points de magie (PM)', color: '#3b82f6', style: 'bar' },
        { fieldId: 'points_de_rune', label: 'Points de Rune (PR)', color: '#a855f7', style: 'bar' },
    ] },
};

const ouvrirLaTable = () => useSessionOSStore.setState({
    activeCampaignId: 'c', customGameDrivers: [RQ],
    campaigns: [{ id: 'c', name: 'RQ', system: 'rq' }], players: [], entities: [],
} as never);

const ESPRIT = {
    id: 'cb-esprit', name: 'Fantôme', init: 12, isPlayer: false, faction: 'enemy', statuses: [], desincarne: true,
    sheetData: { pou: 18, cha: 12, points_de_magie: 14, pm_max: 18, combat_spirituel: 70, degats_spirituels: '1D6+1' },
};
const BROO = {
    id: 'cb-broo', name: 'Broo', init: 4, isPlayer: false, faction: 'enemy', statuses: [], hp: 12, hpMax: 12,
    sheetData: { points_de_vie: 12, pv_max: 12, points_de_magie: 9, pm_max: 9, pv_tete: 4, pv_poitrine: 5 },
};

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('la carte d’un esprit désincarné', () => {
    it('dit qu’il n’a pas de corps, et n’a ni coups localisés ni jauge de PV ou de Rune ; ses PM, oui', () => {
        ouvrirLaTable();
        const { container } = render(<CombatCard combatant={ESPRIT as never} isActive={false} />);
        expect(container.querySelector('[data-esprit-desincarne]')).not.toBeNull();
        expect(container.querySelector('[data-coups-localises]')).toBeNull();
        expect(screen.queryByText('Points de vie')).toBeNull();
        expect(screen.queryByText('Points de Rune (PR)')).toBeNull();
        expect(screen.getByText('Points de magie (PM)')).toBeTruthy();
    });

    it('témoin : un broo garde ses coups localisés et sa jauge de PV', () => {
        ouvrirLaTable();
        const { container } = render(<CombatCard combatant={BROO as never} isActive={false} />);
        expect(container.querySelector('[data-esprit-desincarne]')).toBeNull();
        expect(container.querySelector('[data-coups-localises]')).not.toBeNull();
        expect(screen.getAllByText('Points de vie').length).toBeGreaterThan(0);
    });
});
