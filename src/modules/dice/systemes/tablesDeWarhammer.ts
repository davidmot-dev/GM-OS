/**
 * **Quelle table tirer après un double ou une chute à 0, à Warhammer** — 30/12/2026, à la demande de
 * David (« enchaîne avec les tables »). Critères C26 à C28 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`.
 *
 * Les lignes vivent dans Table-OS, `databases/tables/Warhammer/`, comme celles d'Alien et de Blade
 * Runner : David les corrige dans l'Atelier, et la télécommande y tire. Ici, seulement le choix de la
 * table et la lecture du dé. GM-OS affiche la ligne, le meneur applique.
 *
 * Livre de base de la 4e édition, version française, et son errata ; pages **imprimées** (PDF =
 * imprimée + 2). Tout est pur.
 */

import type { NatureDeMutation } from './corruptionDeWarhammer';
import type { ZoneDeWarhammer } from './degatsDeWarhammer';
import { critiqueOuMaladresse } from './degatsDeWarhammer';
import type { GraviteImparfaite } from './magieDeWarhammer';
import type { TestDeWarhammer } from './warhammer';

/** Une table de Table-OS, telle que les pilotes la citent. */
export interface RefDeTable {
    univers: string;
    table: string;
}

const UNIVERS = 'Warhammer';

/** Le Tableau des Oups !, pour toute Maladresse de combat (p. 160). */
export const TABLE_DES_OUPS: RefDeTable = { univers: UNIVERS, table: 'oups' };

const CRITIQUES: Record<ZoneDeWarhammer, string> = {
    tete: 'critiques_tete',
    brasGauche: 'critiques_bras',
    brasDroit: 'critiques_bras',
    corps: 'critiques_torse',
    jambeGauche: 'critiques_jambe',
    jambeDroite: 'critiques_jambe',
};

/** Le Tableau des Critiques d'une zone (p. 174-178). */
export function tableDesCritiques(zone: ZoneDeWarhammer): RefDeTable {
    return { univers: UNIVERS, table: CRITIQUES[zone] };
}

/** Les Tableaux de Corruption physique (p. 184) et mentale (p. 185) — 31/12/2026, second chantier, T1. */
export const TABLES_DE_CORRUPTION: Record<NatureDeMutation, RefDeTable> = {
    corps: { univers: UNIVERS, table: 'corruption_physique' },
    esprit: { univers: UNIVERS, table: 'corruption_mentale' },
};

/** Le Tableau de la Colère des dieux (p. 218-219), lu à `lireLaColere` — 31/12/2026, second chantier, T5. */
export const TABLE_DE_LA_COLERE: RefDeTable = { univers: UNIVERS, table: 'colere_des_dieux' };

/** Les deux Tableaux des Incantations Imparfaites (p. 234-235) — 31/12/2026, second chantier, T8. */
export const TABLES_IMPARFAITES: Record<GraviteImparfaite, RefDeTable> = {
    mineure: { univers: UNIVERS, table: 'incantations_imparfaites_mineures' },
    majeure: { univers: UNIVERS, table: 'incantations_imparfaites_majeures' },
};

/**
 * Le nombre à lire sur le Tableau des Critiques.
 *
 * Une cible passée sous 0 de **moins** que son Bonus d'Endurance retire 20, sans descendre sous 01
 * (p. 172, errata). Le livre se contredit : sa phrase vise un petit dépassement, sa parenthèse un grand.
 * David a tranché pour le petit le 30/12/2026.
 *
 * Un Coup Critique n'a pas de dépassement : son dé se lit tel quel.
 */
export function lireLeCritique(
    de: number,
    chute?: { depassement: number; bonusDEndurance: number },
): number {
    const d = de === 0 ? 100 : de;
    const legere = !!chute && chute.depassement > 0 && chute.depassement < chute.bonusDEndurance;
    return legere ? Math.max(1, d - 20) : d;
}

/**
 * « Incident de tir ! » (p. 160) : une Maladresse **paire** avec une arme à Poudre noire, mécanique ou
 * explosive. L'arme est détruite, et le tireur subit ses Dégâts au bras principal, le chiffre des unités
 * servant de DR. `null` sinon. À l'appelant de savoir si l'arme est de celles-là.
 */
export function incidentDeTir(test: Pick<TestDeWarhammer, 'de' | 'double' | 'reussi'>): { dr: number } | null {
    if (critiqueOuMaladresse(test) !== 'maladresse' || test.de % 2 !== 0) return null;
    return { dr: test.de % 10 };
}
