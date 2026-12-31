import { inverserLeDe, localiserLeCoup, type ZoneDeWarhammer } from '../../dice/systemes/degatsDeWarhammer';
import { etatsPortes } from '../../dice/systemes/etatsDeWarhammer';
import type { SituationDeWarhammer } from '../../dice/systemes/jetDeWarhammer';
import { bonusDeCaracteristique } from '../../dice/systemes/warhammer';
import type { Combatant } from '../types';
import { compterLeCoup, silhouetteDe, type CoupDeWarhammer, type RegleDesBlessuresDeWarhammer } from './coupsDeWarhammer';

/**
 * **L'Empoignade de Warhammer** — 01/01/2027, tâche T13 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (critères C28 à C30).
 *
 * Livre de base, p. 163 et 168 ; pages **imprimées** (PDF = imprimée + 2). Tout est pur : le magasin garde
 * qui tient qui (`warhammer.empoigneAvec`), l'écran écrit sur le geste de David.
 */

export const EMPETRE = 'Empêtré';

type SurLePlateau = Pick<Combatant, 'id' | 'warhammer'>;

/**
 * Celui avec qui il est Empoigné. Le lien doit être **réciproque** : un combattant retiré du plateau, ou
 * dont l'Empoignade vient de finir, libère donc l'autre sans qu'on ait à le nettoyer.
 */
export function empoigneAvec<C extends SurLePlateau>(plateau: readonly C[], id: string | undefined): C | undefined {
    const lien = id ? plateau.find(c => c.id === id)?.warhammer?.empoigneAvec : undefined;
    const autre = lien ? plateau.find(c => c.id === lien) : undefined;
    return autre?.warhammer?.empoigneAvec === id ? autre : undefined;
}

/** Rompre sans Test demande un Avantage **supérieur** : l'égalité ne suffit pas. */
export const peutRompreSansTest = (sien: number, celuiDeLAutre: number): boolean => sien > celuiDeLAutre;

/** Combien de fois il est Empêtré. */
export const niveauDEmpetre = (statuts: readonly { name: string }[] | undefined): number =>
    etatsPortes(statuts).find(e => e.nom === EMPETRE)?.niveau ?? 0;

/**
 * Ce que gagne un tiers pour toucher un Empoigné : + 20 contre celui qui a le moins d'Avantage, + 10 contre
 * l'autre. À égalité le livre se tait : + 10 contre chacun, décision de David du 31/12/2026. Rien pour les
 * deux Empoignés eux-mêmes.
 */
export function bonusContreUnEmpoigne(plateau: readonly SurLePlateau[], cible: string | undefined, attaquant: string | undefined): SituationDeWarhammer | null {
    const autre = empoigneAvec(plateau, cible);
    if (!autre || autre.id === attaquant) return null;
    const sien = plateau.find(c => c.id === cible)!.warhammer!.avantage, celuiDeLAutre = autre.warhammer!.avantage;
    return sien < celuiDeLAutre ? { libelle: 'Empoigné, le moins d’Avantage', points: 20 }
        : { libelle: sien > celuiDeLAutre ? 'Empoigné, le plus d’Avantage' : 'Empoigné, à égalité d’Avantage', points: 10 };
}

/** Les trois suites d'un Test de Force gagné : il en choisit une. */
export type SuiteDeLEmpoignade = 'blesser' | 'empetrer' | 'defaire';

export interface SuitesDeLEmpoignade {
    /** BF + DR Dégâts, à la zone de son dé de Force ; l'armure ne compte pas, l'Endurance si. */
    blesser: { bonusDeForce: number; zone: ZoneDeWarhammer; zoneLue: number; coup: CoupDeWarhammer };
    empetrer: { avant: number; apres: number };
    /** Un État retiré, et un de plus par DR obtenu. `avant` à 0 : cette suite ne se propose pas. */
    defaire: { avant: number; apres: number };
}

export function suitesDeLEmpoignade({ regle, de, dr, vainqueur, cible }: {
    regle: RegleDesBlessuresDeWarhammer;
    /** Son dé de Force, tel que lancé. */
    de: number;
    /** Le DR final du Test opposé. */
    dr: number;
    vainqueur: { valeurs: Record<string, unknown>; empetre: number };
    cible: { valeurs: Record<string, unknown>; empetre: number; pointsDeBlessure?: number };
}): SuitesDeLEmpoignade {
    const bonusDeForce = bonusDeCaracteristique(Number(vainqueur.valeurs[regle.force]) || 0);
    const zone = localiserLeCoup(de, silhouetteDe(regle, cible.valeurs).silhouette);
    return {
        blesser: {
            bonusDeForce, zone, zoneLue: inverserLeDe(de),
            coup: compterLeCoup({
                regle, degatsDArme: bonusDeForce, dr, zone, valeursDeLaCible: cible.valeurs, ignore: { armure: Infinity },
                ...(cible.pointsDeBlessure === undefined ? {} : { pointsDeBlessure: cible.pointsDeBlessure }),
            }),
        },
        empetrer: { avant: cible.empetre, apres: cible.empetre + 1 },
        defaire: { avant: vainqueur.empetre, apres: Math.max(0, vainqueur.empetre - 1 - Math.max(0, dr)) },
    };
}
