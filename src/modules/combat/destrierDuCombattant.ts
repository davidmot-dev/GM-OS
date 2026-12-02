import { useCombatStore } from './useCombatStore';
import { useJournalStore } from '../journal/useJournalStore';
import { ecrireLaFicheDuCombattant, valeursDuCombattant } from './ficheDesCombattants';
import type { Combatant } from './types';
import { blesserLeDestrier, lireLeDestrier } from './logic/destrierDePendragon';

/**
 * **Le destrier de `combattant` perd `points`** (armure retirée) — 02/12/2026, à la demande de David
 * (« les points de vie du destrier » ; p. 181). Écrit sur la fiche du cavalier par son écrivain, dit au
 * journal. Appelé par le bloc « Destrier », le tir qui touche le cheval et la lance plantée dans la monture.
 */
export function blesserLeDestrierDu(combattant: Combatant, points: number): string {
    const store = useCombatStore.getState();
    const actuel = store.combatants.find(c => c.id === combattant.id) ?? combattant;
    const r = blesserLeDestrier(lireLeDestrier(valeursDuCombattant(actuel)), points, store.round);
    ecrireLaFicheDuCombattant(actuel, r.maj);
    useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${actuel.name} — destrier blessé`, content: r.texte, sceneId: store.sceneId ?? undefined });
    return r.texte;
}
