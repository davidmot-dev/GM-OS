import { perdreLesPoints, type SuiteDeLaPerte } from '../dice/systemes/degatsDeWarhammer';
import { etatDeWarhammer, etatsPortes } from '../dice/systemes/etatsDeWarhammer';
import { useSessionOSStore } from '../session/useSessionOSStore';
import { totalDuCombattant } from './blessuresQuiDurent';
import { perdreAuTotal } from './coupsLocalises';
import { valeursDuCombattant } from './ficheDesCombattants';
import type { Combatant } from './types';
import { useCombatStore } from './useCombatStore';

/**
 * **« Porter le coup » de Warhammer** — 30/12/2026, tâche T6 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md` (critères C11 et C14). Rien n'écrit
 * sur la cible en dehors d'ici : le panneau calcule, David touche le bouton.
 *
 * Le coup passe par la porte commune des dégâts (`perdreAuTotal`) : la fiche d'un PJ, d'un PNJ de la
 * Galerie, ou le plateau. L'Avantage de la cible tombe seul, le plateau est observé (`useCombatStore`).
 */

/** Le combattant dans son état du moment : celui qu'un écran garde peut dater d'avant le coup. */
const auPlateau = (id: string): Combatant | undefined => useCombatStore.getState().combatants.find(c => c.id === id);

/** Ses Points de Blessure : ceux de sa fiche, sinon ceux du plateau. */
export function pointsDeBlessure(c: Combatant): number | undefined {
    return totalDuCombattant(useSessionOSStore.getState().getActiveDriver(), valeursDuCombattant(c), c.hp);
}

/** Rend ce que le coup a fait, ou `null` quand la cible n'est plus là ou n'a pas de Points de Blessure. */
export function porterUnCoupDeWarhammer({ cible, perte, zone, calcul }: {
    cible: string;
    perte: number;
    /** « Bras droit », pour le journal. */
    zone?: string;
    calcul?: string;
}): SuiteDeLaPerte | null {
    const c = auPlateau(cible);
    const avant = c && pointsDeBlessure(c);
    if (!c || avant === undefined || perte <= 0) return null;
    const suite = perdreLesPoints(avant, perte);
    const combat = useCombatStore.getState();
    combat.consignerLOuvertureDuCombat();
    const pnj = !c.isPlayer && c.sourceEntityId ? c.sourceEntityId : undefined;
    perdreAuTotal(c, perte, { ...(zone ? { location: zone } : {}), ...(calcul ? { calcul } : {}) });
    const touche = auPlateau(cible);
    const aTerre = etatDeWarhammer('À Terre')!;
    if (suite.aTerre && touche && !etatsPortes(touche.statuses).some(e => e.nom === aTerre.nom)) {
        combat.addStatus(cible, { name: aTerre.nom, icon: aTerre.icone, duration: 0 });
    } else if (pnj) {
        // À 0, la Galerie marque un PNJ mort ; ici il est À Terre (p. 172). Sans État neuf, on le redit.
        combat.syncCombatantToSession(cible);
    }
    return suite;
}
