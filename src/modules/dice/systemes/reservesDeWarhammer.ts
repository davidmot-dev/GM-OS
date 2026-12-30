import type { GestesDesHeros, MouvementDeFiche } from '../../../types/drivers';

/**
 * **La Chance, le Destin, la Détermination et la Résilience** — 30/12/2026, tâche T7 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md` (critères C19 à C21).
 *
 * Deux paires (p. 170-172) : le Destin plafonne la Chance, la Résilience plafonne la Détermination. Les
 * deux grandes se perdent **pour de bon**, et leur réserve rétrécit avec elles.
 *
 * GM-OS compte les points et rappelle ce qu'ils achètent. Seuls la relance et le +1 DR agissent sur un
 * jet ; le reste se joue à la table. Pages **imprimées** (PDF = imprimée + 2).
 */
export interface ReservesDeWarhammer {
    /** Les champs de la fiche, en points **restants**. */
    chance: string;
    destin: string;
    determination: string;
    resilience: string;
    /** Le niveau du Talent Chanceux, qui s'ajoute au maximum de Chance. */
    chanceux?: string;
    /** Le niveau du Talent Obstiné, qui s'ajoute au maximum de Détermination. */
    obstine?: string;
}

export type CleDeReserve = 'chance' | 'destin' | 'determination' | 'resilience';
export const CLES_DES_RESERVES: readonly CleDeReserve[] = ['chance', 'destin', 'determination', 'resilience'];

export const NOMS_DES_RESERVES: Record<CleDeReserve, string> = {
    chance: 'Chance', destin: 'Destin', determination: 'Détermination', resilience: 'Résilience',
};

/** Ce que chaque point achète, hors du jet lui-même (p. 170-171). */
export const DEPENSES_DE_WARHAMMER: readonly { reserve: CleDeReserve; nom: string; effet: string }[] = [
    { reserve: 'chance', nom: 'Choisir quand agir', effet: 'Au début du Round, agir au moment voulu, sans tenir compte de l’Initiative.' },
    { reserve: 'determination', nom: 'Tenir bon', effet: 'Immunisé à la Psychologie jusqu’à la fin du prochain Round.' },
    { reserve: 'determination', nom: 'Ignorer ses blessures', effet: 'Aucun modificateur de Blessure critique jusqu’au début du prochain Round.' },
    { reserve: 'determination', nom: 'Retirer un État', effet: 'Pour À Terre, regagner 1 Point de Blessure en se relevant.' },
    { reserve: 'destin', nom: 'Meurs un autre jour', effet: 'Hors-jeu pour cette rencontre, mais vivant.' },
    { reserve: 'destin', nom: 'Comment ça a pu rater ?', effet: 'Éviter complètement les Dégâts et continuer.' },
    { reserve: 'resilience', nom: 'Je te renie !', effet: 'Ne pas développer la mutation ; les Points de Corruption restent.' },
    { reserve: 'resilience', nom: 'Je ne faillirai pas !', effet: 'Choisir le résultat du dé, même après un échec. Un Test opposé se gagne avec au moins DR +1.' },
];

/** Le Destin et la Résilience se perdent pour de bon. */
export const estPermanente = (cle: CleDeReserve): boolean => cle === 'destin' || cle === 'resilience';

const entier = (brut: unknown): number => {
    const n = Math.floor(Number(brut));
    return Number.isFinite(n) ? Math.max(0, n) : 0;
};

/** Les points restants de chaque réserve ; une case vide vaut 0. */
export function pointsDesReserves(r: ReservesDeWarhammer, valeurs: Record<string, unknown>): Record<CleDeReserve, number> {
    return { chance: entier(valeurs[r.chance]), destin: entier(valeurs[r.destin]), determination: entier(valeurs[r.determination]), resilience: entier(valeurs[r.resilience]) };
}

/** Le maximum de la Chance et de la Détermination, Talents compris (p. 171-172). */
export function plafondsDesReserves(r: ReservesDeWarhammer, valeurs: Record<string, unknown>): { chance: number; determination: number } {
    const niveau = (champ?: string) => (champ ? entier(valeurs[champ]) : 0);
    return { chance: entier(valeurs[r.destin]) + niveau(r.chanceux), determination: entier(valeurs[r.resilience]) + niveau(r.obstine) };
}

/** La fiche tient-elle au moins un point ? La plupart des PNJ n'en ont pas (p. 170) : la carte s'efface. */
export const aDesReserves = (reserves: ReservesDeWarhammer, valeurs: Record<string, unknown>): boolean =>
    [...Object.values(pointsDesReserves(reserves, valeurs)), ...Object.values(plafondsDesReserves(reserves, valeurs))].some(n => n > 0);

/**
 * Ce qu'écrit la dépense d'un point ; `null` quand la réserve est vide. Perdre un point de Destin ou de
 * Résilience réduit « la taille de la réserve correspondante » (p. 170) : les points en trop s'en vont.
 */
export function depenserUneReserve(r: ReservesDeWarhammer, cle: CleDeReserve, valeurs: Record<string, unknown>): Record<string, number> | null {
    const points = pointsDesReserves(r, valeurs);
    if (points[cle] < 1) return null;
    const maj: Record<string, number> = { [r[cle]]: points[cle] - 1 };
    if (estPermanente(cle)) {
        const liee = cle === 'destin' ? 'chance' : 'determination';
        const plafond = plafondsDesReserves(r, { ...valeurs, ...maj })[liee];
        if (points[liee] > plafond) maj[r[liee]] = plafond;
    }
    return maj;
}

/** Un point de Détermination regagné en suivant sa Motivation (p. 172) ; `null` au maximum. */
export function regagnerLaDetermination(r: ReservesDeWarhammer, valeurs: Record<string, unknown>): Record<string, number> | null {
    const { determination } = pointsDesReserves(r, valeurs);
    return determination < plafondsDesReserves(r, valeurs).determination ? { [r.determination]: determination + 1 } : null;
}

/**
 * « Vous regagnez tous vos Points de Chance au début de chaque session » (p. 171). Le geste est celui du
 * bandeau, « Début de séance » ; le pilote n'a pas à le redire. Pour une longue séance, le meneur le refait.
 */
export function gestesAvecLaChance(gestes: GestesDesHeros | undefined, reserves: ReservesDeWarhammer | undefined): GestesDesHeros | undefined {
    if (!reserves || gestes?.debutDeSeance?.some(m => m.champ === reserves.chance)) return gestes;
    const chance: MouvementDeFiche = {
        champ: reserves.chance, label: NOMS_DES_RESERVES.chance, delta: 'plein',
        max: { champ: reserves.destin, ...(reserves.chanceux ? { plusChamp: reserves.chanceux } : {}) },
    };
    return { ...gestes, debutDeSeance: [...(gestes?.debutDeSeance ?? []), chance] };
}
