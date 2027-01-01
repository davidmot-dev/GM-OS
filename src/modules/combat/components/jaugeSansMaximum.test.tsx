import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

/**
 * **Une jauge dont le jeu ne fixe pas de maximum ne montre que son chiffre** (01/01/2027, § 1 bis ;
 * David : « oui, commite et corrige le « / 10 » »).
 *
 * La carte mettait 10 d'office : Destin et Résilience de Warhammer, Honneur de Pendragon, Stress d'Alien
 * s'affichaient « 2 / 10 ». Elle prenait aussi la valeur de départ d'un champ pour un maximum.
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
const { maximumAffiche, maximumDeLaJauge } = await import('../logic/SanteDuCombattant');
const { useSessionOSStore } = await import('../../session/useSessionOSStore');
const { useCombatStore } = await import('../useCombatStore');

const CHAMPS = [
    { id: 'pv', label: 'PV', type: 'number', defaultValue: 12 },
    { id: 'destin', label: 'Destin', type: 'number', defaultValue: 0 },
    { id: 'argent', label: 'Argent', type: 'number', defaultValue: 5 },
    { id: 'soif', label: 'Soif', type: 'gauge', defaultValue: 0, max: 5 },
    { id: 'choc', label: 'Choc', type: 'number', defaultValue: 0 },
    { id: 'esprit', label: 'Esprit', type: 'number', defaultValue: 8 },
    { id: 'chance', label: 'Chance', type: 'number', defaultValue: 0 },
    { id: 'chanceux', label: 'Chanceux', type: 'number', defaultValue: 0 },
];
const SUIVIS = [
    { fieldId: 'pv', label: 'PV', isMainHP: true },
    { fieldId: 'destin', label: 'Destin', isMainHP: false },
    { fieldId: 'argent', label: 'Argent', isMainHP: false },
    { fieldId: 'soif', label: 'Soif', isMainHP: false },
    { fieldId: 'choc', label: 'Choc', isMainHP: false, max: 'esprit' },
    { fieldId: 'chance', label: 'Chance', isMainHP: false, max: 'chanceux' },
];

const ouvrirLaTable = (style: string | null) => useSessionOSStore.setState({
    activeCampaignId: 'c-1',
    campaigns: [{ id: 'c-1', name: 'Essai', system: 'essai' }],
    customSheetTemplates: [{ id: 't-1', name: 'Essai', emoji: '', sections: [{ id: 's', label: 'S', fields: CHAMPS }] }],
    customGameDrivers: [{
        id: 'essai', name: 'Essai', templateId: 't-1',
        dice: { defaultDice: '1d100', logic: 'sum', engine: 'standard' },
        combat: { statsToTrack: SUIVIS },
        ...(style ? { ui_config: { gauges: SUIVIS.map(s => ({ fieldId: s.fieldId, label: s.label, color: '#d97706', style })) } } : {}),
    }],
    players: [],
} as never);

const COMBATTANT = { id: 'cb-1', name: 'Essai', init: 1, isPlayer: false, faction: 'enemy', statuses: [], hp: 9, hpMax: 12,
    sheetData: { pv: 9, destin: 2, argent: 7, soif: 1, choc: 3, esprit: 8, chance: 0, chanceux: 0 } };

const monter = (style: string | null) => {
    ouvrirLaTable(style);
    useCombatStore.setState({ combatants: [COMBATTANT] } as never);
    const { container } = render(<CombatCard combatant={COMBATTANT as never} isActive={false} />);
    return (champ: string) => container.querySelector(`[data-reglage-de-jauge="${champ}"]`)!;
};
/** Le chiffre seul, sans les boutons − et +. */
const chiffre = (e: Element) => e.textContent!.replace(/[−+]/g, '').replace(/\s+/g, ' ').trim();

afterEach(() => cleanup());

describe.each(['segmented', 'neon', 'bar', null])('style %s', style => {
    it('sans maximum déclaré : le chiffre seul, sans barre', () => {
        const jauge = monter(style);
        expect(chiffre(jauge('destin'))).toBe('2');
        expect(jauge('destin').closest('[title]:not([data-reglage-de-jauge])')!.getAttribute('title')).not.toContain('/10');
        expect(jauge('destin').closest('[data-jauge-sans-maximum]')).not.toBeNull();
    });

    it('la valeur de départ n’est pas un maximum', () => {
        expect(chiffre(monter(style)('argent'))).toBe('7');
    });

    it('un maximum du pilote reste affiché', () => {
        expect(chiffre(monter(style)('choc'))).toBe('3 / 8');
    });

    it('un maximum calculé à 0 dit 0, pas 1, et la barre reste vide', () => {
        const jauge = monter(style)('chance');
        expect(chiffre(jauge)).toBe('0 / 0');
        const bloc = jauge.closest('[title^="Chance: 0/0"]')!;
        expect(bloc.querySelector('.bg-accent, [style*="background-color"]:not([style*="width: 0%"])')).toBeNull();
        expect(bloc.outerHTML).not.toContain('NaN');
    });

    it('− et + règlent toujours la jauge', () => {
        const jauge = monter(style);
        fireEvent.click(jauge('destin').querySelector('[aria-label="Destin : ajouter 1"]')!);
        expect(useCombatStore.getState().combatants[0]!.sheetData!.destin).toBe(3);
    });
});

it('un maximum du champ reste affiché', () => {
    expect(chiffre(monter('segmented')('soif'))).toBe('1 / 5');
    cleanup();
    expect(chiffre(monter(null)('soif'))).toBe('1 / 5');
});

it('une santé principale, et les règles qui lisent la formule, ne descendent pas sous 1', () => {
    const suivis = [{ fieldId: 'pv', max: 'esprit', isMainHP: true }, { fieldId: 'choc', max: 'esprit' }];
    expect(maximumAffiche({ fieldId: 'pv', valeur: 0 }, undefined, suivis, { esprit: 0 })).toBe(1);
    expect(maximumDeLaJauge('choc', suivis, { esprit: 0 })).toBe(1);
    expect(maximumAffiche({ fieldId: 'choc', valeur: 0 }, undefined, suivis, { esprit: 0 })).toBe(0);
});

it('la santé principale garde la valeur de départ de son champ pour maximum', () => {
    expect(chiffre(monter('bar')('pv'))).toBe('9 / 12');
});
