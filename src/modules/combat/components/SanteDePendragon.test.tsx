// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { SanteDePendragon } from './SanteDePendragon';
import { useCombatStore } from '../useCombatStore';
import { DiceEngine } from '../../dice/DiceEngine';
import type { Combatant } from '../types';

/**
 * **La santé de Pendragon sur la carte de combat** (C3, 02/12/2026) : un sergent du plateau blessé par
 * C1, soigné par les Premiers soins, aggravé, puis une semaine de repos (p. 192-199).
 */
const REGLE = {
    mecanique: 'pendragon' as const, cases: ['wounds_0_value', 'wounds_1_value'], pointsDeVie: 'combat_current_hp', total: 'combat_max_hp',
    affaibli: 'combat_weakened', constitution: 'attributes_constitution', inconscience: 'combat_unconscious',
    aggravation: 'wounds_aggravation', guerison: 'combat_healing_rate',
};
let de: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    useCombatStore.getState().reset();
    (window as unknown as { useSessionOSStore: unknown }).useSessionOSStore = {
        getState: () => ({ players: [], entities: [], getActiveDriver: () => ({ id: 'pendragon', jet: { pendragon: {} }, combat: { blessuresPendragon: REGLE, statsToTrack: [] } }) }),
    };
    useCombatStore.getState().addCombatant({ name: 'Sergent', init: 5, isPlayer: false, faction: 'enemy', statuses: [], hp: 24, hpMax: 24,
        sheetData: { attributes_constitution: 12, combat_max_hp: 24, combat_current_hp: 24, combat_unconscious: 6, combat_healing_rate: 2,
            wounds_0_value: '', wounds_1_value: '', skills_first_aid_value: 12 } } as never);
    de = vi.spyOn(DiceEngine, 'roll');
});
afterEach(() => { cleanup(); de.mockRestore(); delete (window as unknown as { useSessionOSStore?: unknown }).useSessionOSStore; });
const sergent = () => useCombatStore.getState().combatants[0] as Combatant;
const carte = () => render(<SanteDePendragon combattant={sergent()} regle={REGLE} valeurs={sergent().sheetData ?? {}} />);

describe('la santé de Pendragon (C3)', () => {
    it('indemne : la carte ne paraît pas', () => {
        carte();
        expect(document.querySelector('[data-sante-de-pendragon]')).toBeNull();
    });

    it('5 de blessure, Premiers soins réussis (un 7 sous 12) : 2 rendus, la case effacée', () => {
        useCombatStore.getState().applyDamage(5, 'Dégâts', [sergent().id]);
        carte();
        expect(document.querySelector('[data-blessures-de-pendragon]')!.textContent).toContain('1 : 5');
        de.mockReturnValueOnce(7);
        fireEvent.click(screen.getByText('Soigner'));
        expect(sergent().sheetData).toMatchObject({ wounds_0_value: '', combat_current_hp: 21 });
        expect(sergent().hp).toBe(21);
        expect(document.querySelector('[data-dernier-soin]')!.textContent).toMatch(/Succès — 7 sur 12\. Premiers soins réussis : 2 points rendus/);
    });

    it('aggravation : 2 points sans blessure, ajoutés à leur ligne', () => {
        useCombatStore.getState().applyDamage(5, 'Dégâts', [sergent().id]);
        carte();
        fireEvent.change(screen.getByLabelText('Points d’aggravation'), { target: { value: '2' } });
        fireEvent.click(screen.getByText('Aggravation'));
        expect(sergent().sheetData).toMatchObject({ wounds_0_value: 5, wounds_1_value: '', wounds_aggravation: 2, combat_current_hp: 17 });
    });

    it('dimanche midi en Bonne Santé : la Vitesse de guérison revient', () => {
        useCombatStore.getState().applyDamage(5, 'Dégâts', [sergent().id]);
        carte();
        fireEvent.click(screen.getByText('Dimanche midi'));
        expect(sergent().sheetData).toMatchObject({ combat_current_hp: 21 });
    });
});
