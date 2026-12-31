import { etatDeWarhammer } from '../dice/systemes/etatsDeWarhammer';
import { EMPETRE, niveauDEmpetre } from './logic/empoignadeDeWarhammer';
import { useCombatStore } from './useCombatStore';

/**
 * Amène un combattant à ce nombre d'États Empêtré (Warhammer, T13, 01/01/2027, p. 163). Un par un, par les
 * portes du menu des États : la perte d'Avantage d'un État subi s'observe là (p. 167).
 */
export function changerLEmpetrement(id: string, vise: number): void {
    const lui = () => useCombatStore.getState().combatants.find(c => c.id === id);
    const { addStatus, removeStatus } = useCombatStore.getState();
    const depart = lui();
    if (!depart) return;
    const avant = niveauDEmpetre(depart.statuses);
    for (let n = avant; n < vise; n++) addStatus(id, { name: EMPETRE, icon: etatDeWarhammer(EMPETRE)!.icone, duration: 0 });
    const enTrop = depart.statuses.filter(s => s.name.trim().toLowerCase() === EMPETRE.toLowerCase()).slice(Math.max(0, vise));
    for (const s of enTrop) removeStatus(id, s.id);
}
