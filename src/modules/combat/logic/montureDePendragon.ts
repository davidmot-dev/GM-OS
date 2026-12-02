import type { IssueDePendragon } from '../../dice/systemes/pendragon';
import type { DegatsDePendragon } from './tourDePendragon';

/**
 * **Les chevaux de Pendragon au combat** — 02/12/2026, à la demande de David (« passe aux chevaux »).
 * Livre du joueur, p. 139-141, 147-151, 180-183 (PDF = imprimée + 4) ; tables 7.4 et 10.2 lues en image.
 *
 * - **Limite d'Équitation** (p. 149) : à cheval, la valeur de base d'une compétence d'arme ne dépasse pas
 *   l'Équitation ; les modificateurs s'ajoutent ensuite.
 * - **Contrôler sa monture** (p. 139, 181) : succès, une autre action ce tour ; critique, sous contrôle
 *   pour le combat ; échec, aucune autre action ; échec critique, désarçonné.
 * - **Piétiner** (p. 141) : les dégâts **normaux** du cheval (table 10.2). La fiche n'a qu'un champ
 *   « Destrier — Dommages », lu comme les dégâts de charge : les dégâts normaux s'en déduisent par la
 *   table 10.2 (choix annoncé à David le 02/12), et se corrigent dans la carte.
 * - **Chute contrôlée** (table 7.4, p. 150-151) : un test d'Équitation au moment de tomber.
 */

/** Les compétences d'arme que l'Équitation plafonne à cheval (p. 149). */
export const ARMES_A_CHEVAL: readonly string[] = [
    'skills_sword_value', 'skills_spear_value', 'skills_axes_maces_value', 'skills_long_weapons_value', 'skills_brawling_value',
    'skills_other_combat_value', 'skills_charge_value', 'skills_bow_value', 'skills_crossbow_value', 'skills_thrown_value',
];

/** La valeur de base d'une arme à cheval : au plus l'Équitation (p. 149). */
export function plafondDEquitation(champ: string | undefined, base: number, equitation: number | null): number {
    if (equitation === null || !champ || !ARMES_A_CHEVAL.includes(champ)) return base;
    return Math.min(base, equitation);
}

const nombre = (v: unknown): number | null => {
    if (v === undefined || v === null || String(v).trim() === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
};

/**
 * Les dégâts normaux d'un cheval de combat, d'après ses dégâts de charge (table 10.2, p. 183) : hobby
 * 4D6 → 2D6 ; destriers 5D6 ou 6D6 → 3D6 ; cheval féerique 7D6 → 4D6. Sans charge lisible, 0.
 */
export function degatsNormauxDuCheval(valeurs: Record<string, unknown>): DegatsDePendragon {
    const charge = Math.trunc(nombre(valeurs.horses_war_damage) ?? 0);
    const des = charge <= 0 ? 0 : charge <= 4 ? 2 : charge <= 6 ? 3 : 4;
    return { des, fixe: 0, libelle: 'Dégâts normaux du cheval' };
}

/** Ce que dit un test de Contrôler sa monture (p. 139, 181). */
export function direLeControle(issue: IssueDePendragon): string {
    switch (issue) {
        case 'critique': return 'Le cheval reste sous contrôle pour le reste du combat, sauf s’il est blessé ; une autre action est possible ce tour (p. 139).';
        case 'succes': return 'Le cheval est sous contrôle : une autre action est possible ce tour (p. 139).';
        case 'echec': return 'Le cheval n’obéit pas : aucune autre action ce tour (p. 139).';
        case 'echec-critique': return 'Le cavalier est désarçonné : il tente une Chute contrôlée (p. 139, 150).';
    }
}

export interface ChuteControlee {
    /** Les d6 de chute, sans armure (p. 194). */
    des: 0 | 1 | 2;
    armesLachees: boolean;
    texte: string;
}

/** La table 7.4 : Chute contrôlée (p. 151). */
export function chuteControlee(issue: IssueDePendragon): ChuteControlee {
    switch (issue) {
        case 'critique': return { des: 0, armesLachees: false, texte: 'Il retombe sur ses pieds, debout au tour suivant s’il est conscient ; aucun dégât de chute, il garde ses armes.' };
        case 'succes': return { des: 0, armesLachees: true, texte: 'Il retombe sur ses pieds, debout au tour suivant s’il est conscient ; aucun dégât de chute, mais il lâche les armes qu’il avait en main.' };
        case 'echec': return { des: 1, armesLachees: true, texte: 'Il se reçoit mal : 1D6 dégâts de chute, et il lâche les armes qu’il avait en main.' };
        case 'echec-critique': return { des: 2, armesLachees: true, texte: 'Il subit 2D6 dégâts de chute et lâche ses armes ; si le cheval est tombé lui aussi, il s’effondre sur lui : les dégâts normaux du cheval, armure comprise.' };
    }
}

/**
 * **Le cheval qui tombe** (p. 150) : si les dégâts reçus par le cavalier dépassent la TAI du cheval, le
 * cheval teste sa DEX pour rester debout. Un rappel chiffré, `''` quand il n'y a pas lieu.
 */
export function rappelDuChevalQuiTombe(degats: number, valeursDuCavalier: Record<string, unknown>): string {
    const tai = nombre(valeursDuCavalier.horses_war_size);
    if (tai === null || degats <= tai) return '';
    const dex = nombre(valeursDuCavalier.horses_war_dexterity);
    return `Au-delà de la TAI du cheval (${tai}) : il teste sa DEX${dex !== null ? ` (${dex})` : ''} pour rester debout ; s’il tombe et que la Chute contrôlée échoue, il écrase son cavalier — ses dégâts normaux, armure comprise (p. 150).`;
}

export interface CoupALaMonture {
    /** Les dégâts qui passent l'armure du cheval. */
    netCheval: number;
    tue: boolean;
    /** Ce qui reste une fois le cheval tué, avant l'armure du cavalier. */
    surplus: number;
    /** La blessure du cavalier : le surplus moins son armure — une blessure ordinaire (choix annoncé à David le 02/12). */
    netCavalier: number;
}

/**
 * **La lance plantée dans la monture** (p. 142) : l'armure du cheval se retire ; si les dégâts le tuent
 * — ses points de vie de la fiche, que la carte laisse corriger —, le reste passe au cavalier.
 */
export function coupALaMonture(entree: { base: number; armureCheval: number; pvCheval: number; armureCavalier: number }): CoupALaMonture {
    const netCheval = Math.max(0, entree.base - entree.armureCheval);
    const tue = entree.pvCheval > 0 && netCheval >= entree.pvCheval;
    const surplus = tue ? netCheval - entree.pvCheval : 0;
    return { netCheval, tue, surplus, netCavalier: Math.max(0, surplus - entree.armureCavalier) };
}
