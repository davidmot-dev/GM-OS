import type { SheetField } from '../../../data/defaultSheetTemplates';

/**
 * **Les bornes d'un champ nombre** (`SheetField.bornes`) — Rêve de Dragon, 2026-12-09 :
 * la Destinée de 0 à 7, le Moral de −3 à +3. Le plafond lu sur un autre champ
 * (`maxSur`, la Stase au Ka dominant) s'y ajoute : le plus bas des deux l'emporte.
 *
 * Une borne qui n'est pas un nombre fini est ignorée — mieux vaut ne pas borner que
 * borner faux. Des bornes inversées (min > max) ne bornent rien non plus : le contrôle
 * du pilote les signale (`controlesDuPilote.ts`).
 */
export interface Bornes {
    min?: number;
    max?: number;
}

const fini = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

export function bornesDuChamp(field: Pick<SheetField, 'bornes'>, plafond?: number): Bornes {
    const bas = field.bornes?.min, haut = field.bornes?.max;
    const min = fini(bas) ? bas : undefined;
    let max = fini(haut) ? haut : undefined;
    if (min !== undefined && max !== undefined && min > max) return fini(plafond) ? { max: plafond } : {};
    if (fini(plafond)) max = max === undefined ? plafond : Math.min(max, plafond);
    return { ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}) };
}

/** La saisie ramenée entre les bornes ; une saisie illisible (vide, NaN) passe telle quelle. */
export function borner(valeur: number, bornes: Bornes): number {
    if (!Number.isFinite(valeur)) return valeur;
    if (bornes.max !== undefined && valeur > bornes.max) return bornes.max;
    if (bornes.min !== undefined && valeur < bornes.min) return bornes.min;
    return valeur;
}

/** Une valeur déjà hors bornes (le pilote les a posées après coup) : à montrer en alerte. */
export function horsBornes(valeur: number, bornes: Bornes): boolean {
    return Number.isFinite(valeur)
        && ((bornes.max !== undefined && valeur > bornes.max) || (bornes.min !== undefined && valeur < bornes.min));
}
