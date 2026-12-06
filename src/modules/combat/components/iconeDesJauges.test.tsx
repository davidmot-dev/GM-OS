import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

/**
 * **L'icône d'un champ devant sa jauge, sur la carte de combat** (registre § 322, 06/12/2026).
 *
 * David : « Partout où le champ s'affiche », « Le pilote le déclare ». La jauge ne porte que
 * l'identifiant du champ ; l'icône se lit sur le champ du gabarit (`SheetField.icone`).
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

const GABARIT = { id: 't', name: 'Essai', emoji: '', sections: [{ id: 's', label: 'S', fields: [
    { id: 'mentale', label: 'Santé Mentale', type: 'number', defaultValue: 10, icone: 'sante-mentale' },
    { id: 'usure', label: 'Torche', type: 'text', defaultValue: 'd8', icone: 'sante-mentale' },
    { id: 'stress', label: 'Stress', type: 'number', defaultValue: 10 },
] }] };

const ouvrirLaTable = (combat: object, uiConfig?: object, sheetData: Record<string, unknown> = { mentale: 6, stress: 2, usure: 'd8' }) => useSessionOSStore.setState({
    activeCampaignId: 'c-1',
    campaigns: [{ id: 'c-1', name: 'Essai', system: 'jeu-test' }],
    customGameDrivers: [{
        id: 'jeu-test', name: 'Jeu d’essai', templateId: 't',
        dice: { defaultDice: '1d6', logic: 'count-success', engine: 'standard' },
        combat, ...(uiConfig ? { ui_config: uiConfig } : {}),
    }],
    customSheetTemplates: [GABARIT],
    players: [{ id: 'j1', realName: 'Joueuse', avatarUrl: '', isOnline: true, characters: [
        { id: 'p1', name: 'Ada', campaignId: 'c-1', templateId: 't', portraitUrl: '', sheetData },
    ] }],
} as never);

const ADA = { id: 'cb-1', name: 'Ada', init: 12, isPlayer: true, faction: 'player', sourcePlayerId: 'p1', statuses: [], hp: 10, hpMax: 12 };

afterEach(() => cleanup());

describe('l’icône du champ devant sa jauge (C3)', () => {
    it.each(['segmented', 'neon', 'bar'] as const)('jauge du pilote, style %s', style => {
        ouvrirLaTable({ statsToTrack: [] }, { gauges: [
            { fieldId: 'mentale', label: 'Santé Mentale', style },
            { fieldId: 'stress', label: 'Stress', style },
        ] });
        const { container } = render(<CombatCard combatant={ADA as never} isActive={false} />);
        expect(container.querySelectorAll('[data-icone-du-champ="sante-mentale"]')).toHaveLength(1);
        expect(container.querySelector('[data-icone-repli="sante-mentale"] svg')).not.toBeNull();
    });

    it('jauge suivie par le pilote, sans configuration d’affichage', () => {
        ouvrirLaTable({ statsToTrack: [
            { fieldId: 'mentale', label: 'Santé Mentale', isMainHP: false, isResource: true },
            { fieldId: 'stress', label: 'Stress', isMainHP: false, isResource: false },
        ] });
        const { container } = render(<CombatCard combatant={ADA as never} isActive={false} />);
        expect(container.querySelectorAll('[data-icone-du-champ="sante-mentale"]')).toHaveLength(1);
    });

    it('un dé d’usure (Cthulhu Hack) porte l’icône de son champ', () => {
        ouvrirLaTable({ statsToTrack: [{ fieldId: 'usure', label: 'Torche', isMainHP: false, isResource: true }] });
        const { container } = render(<CombatCard combatant={ADA as never} isActive={false} />);
        const bouton = container.querySelector('button[title^="Lancer Torche"]');
        expect(bouton?.querySelector('[data-icone-du-champ="sante-mentale"]')).not.toBeNull();
    });

    it('un champ sans icône n’en reçoit aucune', () => {
        ouvrirLaTable({ statsToTrack: [{ fieldId: 'stress', label: 'Stress', isMainHP: false, isResource: false }] });
        const { container } = render(<CombatCard combatant={ADA as never} isActive={false} />);
        expect(container.querySelector('[data-icone-du-champ]')).toBeNull();
    });
});
