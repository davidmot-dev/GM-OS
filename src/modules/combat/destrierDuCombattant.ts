import { useCombatStore } from './useCombatStore';
import { useJournalStore } from '../journal/useJournalStore';
import { ecrireLaFicheDuCombattant, valeursDuCombattant } from './ficheDesCombattants';
import type { Combatant } from './types';
import { blesserLeDestrier, lireLeDestrier } from './logic/destrierDePendragon';
import type { EmplacementDeCheval } from './logic/ecurieDePendragon';

/**
 * **Le destrier de `combattant` perd `points`** (armure retirée) — 02/12/2026, à la demande de David
 * (« les points de vie du destrier » ; p. 181). Écrit sur la fiche du cavalier par son écrivain, dit au
 * journal. Appelé par le bloc « Écurie », le tir qui touche le cheval et la lance plantée dans la monture.
 * Sans `emplacement`, c'est la **monture du jour** (l'écurie, 02/12/2026, § 309).
 */
export function blesserLeDestrierDu(combattant: Combatant, points: number, emplacement?: EmplacementDeCheval): string {
    const store = useCombatStore.getState();
    const actuel = store.combatants.find(c => c.id === combattant.id) ?? combattant;
    const r = blesserLeDestrier(lireLeDestrier(valeursDuCombattant(actuel), emplacement), points, store.round);
    ecrireLaFicheDuCombattant(actuel, r.maj);
    useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${actuel.name} — cheval blessé`, content: r.texte, sceneId: store.sceneId ?? undefined });
    return r.texte;
}
