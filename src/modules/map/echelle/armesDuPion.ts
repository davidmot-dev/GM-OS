/**
 * **La fiche derrière un pion, et les armes qu'elle écrit** — chantier « L'échelle des cartes
 * et les portées des pilotes », T16 (C20).
 *
 * Un pion de Map-OS mène à son combattant (`linkedCombatantId`), qui mène à un personnage
 * (`sourcePlayerId`) ou à une entité (`sourceEntityId`) : c'est leur fiche qui écrit les armes
 * et leurs portées, aux champs que le pilote déclare (`champsDesArmes`).
 */

import type { GameDriver } from '../../../types/drivers';
import { armesDeLaFiche, champsDesArmes } from './porteeDeLArme';

interface PionLie { linkedCombatantId?: string }
interface CombattantLie { id: string; sourcePlayerId?: string; sourceEntityId?: string }
interface PorteurDeFiche { id: string; sheetData?: Record<string, unknown> }

export function ficheDuPion(
    pion: PionLie | null | undefined,
    combattants: readonly CombattantLie[],
    personnages: readonly PorteurDeFiche[],
    entites: readonly PorteurDeFiche[],
): Record<string, unknown> | null {
    if (!pion?.linkedCombatantId) return null;
    const combattant = combattants.find(c => c.id === pion.linkedCombatantId);
    if (!combattant) return null;
    if (combattant.sourcePlayerId) {
        return personnages.find(p => p.id === combattant.sourcePlayerId)?.sheetData ?? null;
    }
    if (combattant.sourceEntityId) {
        return entites.find(e => e.id === combattant.sourceEntityId)?.sheetData ?? null;
    }
    return null;
}

/** Les armes de la fiche d'un pion, dans l'ordre où elle les écrit ; aucune sans fiche ou sans champs. */
export function armesDuPion(
    fiche: Record<string, unknown> | null,
    driver: Partial<Pick<GameDriver, 'tactical' | 'jet' | 'combat'>> | null | undefined,
): { nom: string; portee: string }[] {
    if (!fiche) return [];
    return armesDeLaFiche(fiche, champsDesArmes(driver));
}
