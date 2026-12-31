import { inverserLeDe, libelleDeZone, localiserLeCoup } from './degatsDeWarhammer';

/**
 * **Le Projectile magique de Warhammer** — 31/12/2026, tâche T11 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (critère C21), à la demande de David
 * (« enchaîne avec T11 »).
 *
 * Livre de base de la 4e édition, version française, p. 236 ; pages **imprimées** (PDF = imprimée + 2).
 *
 * - Zone : le dé de Langue (Magick) **inversé** ; pour un Sort de contact, celui du Corps à corps (Bagarre).
 * - Dégâts = Dégâts du Sort + DR de Langue (Magick) + Bonus de Force Mentale, réduits par l'Endurance et les PA.
 *
 * Pur : la fiche se lit, David corrige, rien ne s'écrit.
 */

/** Ce que les « Effets » d'un Sort disent de ses Dégâts. */
export interface ProjectileMagique {
    /** « Dégâts +4 » ; `null` : le texte ne donne pas de nombre, David le saisit. */
    degats: number | null;
    ignoreArmure: boolean;
    ignoreEndurance: boolean;
}

const DEGATS = 'd[ée]g[âa]ts?';
/** « Dégâts +4 », « Dégâts de +12 », « +3 Dégâts ». Le `(?<![\d])` écarte « 1d10+6 Dégâts ». */
const NOMBRE = new RegExp(`${DEGATS}\\s*:?\\s*(?:de\\s+)?([+-]?\\s?\\d+)(?!\\s*d\\d|\\d*d\\d)|(?<!\\d)([+-]\\s?\\d+)\\s+${DEGATS}`, 'i');
/** « Dégâts égaux à votre Bonus de Force Mentale », « une valeur de Dégâts égale à… » : pas de nombre à lire. */
const EGAL = new RegExp(`${DEGATS}\\s+(?:[ée]gal|[ée]gaux|[ée]quivalent)`, 'i');

/**
 * `null` : ce Sort n'est pas un Projectile magique. Le livre écrit « Il s'agit d'un Projectile magique avec Dégâts +4 » ;
 * une fiche peut ne garder que « Dégâts +4 ». Un Sort qui crée une **arme** a aussi des Dégâts, et n'en est pas un.
 */
export function lireLeProjectile(effets: string | undefined): ProjectileMagique | null {
    const texte = (effets ?? '').replace(/[−–]/g, '-').replace(/\s+/g, ' ');
    const nombre = NOMBRE.exec(texte), egal = EGAL.exec(texte);
    // « Dégâts égaux au Bonus… Pour chaque + 2 DR, + 2 Dégâts » : le premier des deux dit les Dégâts du Sort.
    const lu = nombre && !(egal && egal.index <= nombre.index) ? Number((nombre[1] ?? nombre[2]).replace(/\s/g, '')) : null;
    if (!/projectiles? magiques?/i.test(texte) && (lu === null || /(?<!\p{L})(arme|lame|[ée]p[ée]e|faux)(?!\p{L})/iu.test(texte))) return null;
    return {
        degats: lu,
        // « Les PA des armures en métal » n'est qu'une partie des PA : David la compte.
        ignoreArmure: /ignor[^.;]*\bPA\b(?!\s+(?:des?|du|d[’'])\b)/i.test(texte),
        ignoreEndurance: /ignor[^.;]*endurance/i.test(texte),
    };
}

/** Sa portée est « Contact » ou « Toucher » : il faut atteindre la cible (p. 236). */
export const estUnSortDeContact = ({ portee }: { portee?: string }): boolean => /^\s*(contact|toucher)\b/i.test(portee ?? '');

/**
 * Pour le journal, et pour le joueur : « 14 Dégâts, bras droit (31) », avant l'Endurance et l'armure de la cible. Le nombre
 * reste : la tablette ne sait pas si la cible est un serpent, le meneur si.
 */
export function direLeProjectile({ degats, bonusFM, dr, de, contact }: {
    degats: number; bonusFM: number; dr: number; /** Le dé de Langue (Magick). */ de: number; contact: boolean;
}): string {
    return `${degats + bonusFM + dr} Dégâts, ${contact ? 'zone au Corps à corps (Bagarre)' : `${libelleDeZone(localiserLeCoup(de)).toLowerCase()} (${String(inverserLeDe(de) % 100).padStart(2, '0')})`}`;
}
