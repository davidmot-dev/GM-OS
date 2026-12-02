import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useCombatStore } from './useCombatStore';

/**
 * **Pendragon, C1** (02/12/2026) : un adversaire posé sur le plateau, sans fiche de campagne, encaisse
 * comme un PJ — la blessure dans sa case, la Blessure majeure, Affaibli (p. 190) — et ses points de
 * vie suivent sur sa fiche.
 */
const REGLE = {
    mecanique: 'pendragon', cases: ['wounds_0_value', 'wounds_1_value'], pointsDeVie: 'combat_current_hp', total: 'combat_max_hp',
    affaibli: 'combat_weakened', constitution: 'attributes_constitution', inconscience: 'combat_unconscious',
};
describe('un sergent saxon blessé dans Combat-OS', () => {
    beforeEach(() => {
        useCombatStore.getState().reset();
        (window as unknown as { useSessionOSStore: unknown }).useSessionOSStore = {
            getState: () => ({ players: [], entities: [], getActiveDriver: () => ({ id: 'pendragon', jet: { pendragon: {} }, combat: { blessuresPendragon: REGLE, statsToTrack: [] } }) }),
        };
        useCombatStore.getState().addCombatant({ name: 'Sergent', init: 5, isPlayer: false, faction: 'enemy', statuses: [], hp: 24, hpMax: 24,
            sheetData: { attributes_constitution: 12, combat_max_hp: 24, combat_current_hp: 24, combat_unconscious: 6, wounds_0_value: '', wounds_1_value: '' } } as never);
    });
    afterEach(() => { delete (window as unknown as { useSessionOSStore?: unknown }).useSessionOSStore; });
    const sergent = () => useCombatStore.getState().combatants[0]!;

    it('5 puis 12 : une blessure mineure, puis une majeure — deux cases, Affaibli, 7 PV', () => {
        useCombatStore.getState().applyDamage(5, 'Dégâts', [sergent().id]);
        expect(sergent().sheetData).toMatchObject({ wounds_0_value: 5, combat_current_hp: 19 });
        expect(sergent().sheetData?.combat_weakened).toBeUndefined();
        useCombatStore.getState().applyDamage(12, 'Dégâts', [sergent().id]);
        expect(sergent().sheetData).toMatchObject({ wounds_1_value: 12, combat_current_hp: 7, combat_weakened: true });
        expect(sergent().hp).toBe(7);
    });
});
