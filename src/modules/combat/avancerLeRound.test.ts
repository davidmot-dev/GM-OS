import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useCombatStore } from './useCombatStore';
import { useRangsDActionStore } from './useRangsDActionStore';
import { useRoundDeDegenesisStore } from './useRoundDeDegenesisStore';
import { useRoundDuVoyageurStore } from './useRoundDuVoyageurStore';

/**
 * **« Round suivant » fait décroître les statuts** — registre § 1 bis, corrigé le 05/12/2026. Les
 * rangs d'action de RuneQuest, les rounds de Degenesis et du Voyageur avançaient le numéro sans
 * passer par `nextTurn` : un statut de trois rounds ne s'éteignait jamais. Le round d'un bloc
 * (`avancerLeRound`) fait ce que ferait un round complet de tours : chacun décroît d'un cran.
 */
const STATUTS = [
    { name: 'blinded', icon: '🕶️', duration: 2 },
    { name: 'lightning', icon: '⚡', duration: 1 },
    { name: 'dead', icon: '💀', duration: 0 },
];

beforeEach(() => {
    useCombatStore.getState().reset();
    useCombatStore.getState().addCombatant({ name: 'Vasana', init: 8, isPlayer: true, faction: 'player', statuses: STATUTS } as never);
    useCombatStore.getState().addCombatant({ name: 'Broo', init: 3, isPlayer: false, faction: 'enemy',
        statuses: [{ name: 'cursed', icon: '💀', duration: 3 }] } as never);
    useCombatStore.setState({ round: 4, currentTurnIdx: 1 });
});

const statuts = () => useCombatStore.getState().combatants.map(c => c.statuses.map(s => `${s.name}:${s.duration}`));

describe('le round d’un bloc (§ 1 bis)', () => {
    it('avancerLeRound : le numéro + 1, chaque statut décroît d’un cran, le permanent reste, le tour actif ne bouge pas', () => {
        const diffusion = vi.spyOn(useCombatStore.getState(), 'broadcastSync');
        useCombatStore.getState().avancerLeRound();
        expect(useCombatStore.getState().round).toBe(5);
        expect(useCombatStore.getState().currentTurnIdx).toBe(1);
        expect(statuts()).toEqual([['blinded:1', 'dead:0'], ['cursed:2']]);
        expect(diffusion).toHaveBeenCalled();
    });

    it.each([
        ['les rangs d’action de RuneQuest', () => useRangsDActionStore.getState().roundSuivant()],
        ['le round de Degenesis', () => useRoundDeDegenesisStore.getState().roundSuivant()],
        ['le round du Voyageur', () => useRoundDuVoyageurStore.getState().roundSuivant()],
    ])('« Round suivant » de %s passe par lui', (_jeu, roundSuivant) => {
        roundSuivant();
        expect(useCombatStore.getState().round).toBe(5);
        expect(statuts()).toEqual([['blinded:1', 'dead:0'], ['cursed:2']]);
        roundSuivant();
        roundSuivant();
        expect(useCombatStore.getState().round).toBe(7);
        expect(statuts()).toEqual([['dead:0'], []]);
    });
});
