import { valeurDArmeDe } from './tourDePendragon';

/**
 * **La rixe avancée de Pendragon** — 02/12/2026, à la demande de David (« passe à la rixe avancée »).
 * Livre du joueur, chapitre 7, p. 144-147 (PDF = imprimée + 4) ; table 7.3 lue sur la page rendue.
 *
 * - **Saisir** (p. 146) : gagnant, on choisit une action de la table 7.3 et on lance ses dés de dégâts
 *   (+2D6 sur un critique), sans armure. Il faut **dépasser** la valeur visée de l'adversaire ; égal ou
 *   moins, rien. Au double ou plus, on inflige aussi ses dégâts de Rixe, sans armure.
 * - **Se libérer** (p. 147) : gagnant, les dés de dégâts doivent dépasser la FOR de qui tient.
 * - **Percuter** (p. 145-146) : les dégâts normaux (+4D6 sur un critique) jugent la chute — au-delà de la
 *   TAI, les deux tombent ; au-delà du double, la cible seule —, mais la blessure ne vaut que les dégâts
 *   de Rixe, armure retirée.
 * - Les dégâts de chute ignorent l'armure (p. 194).
 *
 * La prise maintenue n'est pas mémorisée d'un tour à l'autre (choix annoncé à David le 02/12) : la carte
 * rappelle ce qu'elle permet, et la cible déclare « Se libérer » au tour suivant.
 */

export type ActionDeSaisie = 'desarmer' | 'maintenir' | 'soulever' | 'saisirArme' | 'plaquer' | 'jeter';

export interface LigneDeLaTable73 {
    libelle: string;
    /** Ce que les dés doivent dépasser, tel que le livre l'écrit. */
    cible: string;
    resultat: string;
    maintenue: boolean;
}

/** La table 7.3 (p. 146). */
export const TABLE_7_3: Record<ActionDeSaisie, LigneDeLaTable73> = {
    desarmer: { libelle: 'Désarmer', cible: 'Compétence d’arme', resultat: 'L’adversaire lâche son arme', maintenue: true },
    maintenir: { libelle: 'Maintenir au sol', cible: 'FOR', resultat: 'L’adversaire est immobilisé', maintenue: true },
    soulever: { libelle: 'Soulever', cible: 'TAI', resultat: 'L’adversaire est soulevé', maintenue: true },
    saisirArme: { libelle: 'Saisir l’arme', cible: 'Compétence d’arme + ½ FOR', resultat: 'Le personnage se saisit de l’arme de son adversaire', maintenue: false },
    plaquer: { libelle: 'Plaquer au sol', cible: 'DEX', resultat: 'L’adversaire est amené au sol avec le personnage et immobilisé ; s’il était à cheval, il subit 1D6 dégâts de chute', maintenue: true },
    jeter: { libelle: 'Jeter à terre', cible: 'aucune', resultat: 'L’adversaire, soulevé au préalable, est jeté au sol : 1D6 dégâts à pied, 2D6 s’il était monté', maintenue: false },
};

export const ACTIONS_DE_SAISIE = Object.keys(TABLE_7_3) as ActionDeSaisie[];

const nombre = (v: unknown): number | null => {
    if (v === undefined || v === null || String(v).trim() === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
};

/** Arrondi du livre : 0,5 et plus au supérieur (p. 30). */
const arrondi = (n: number) => Math.floor(n + 0.5);

/**
 * La valeur que les dés de la saisie doivent dépasser, lue sur la fiche de la cible ; `null` quand la
 * fiche ne la porte pas (à saisir à la main), ou pour « Jeter à terre », qui n'en a pas.
 */
export function valeurVisee(action: ActionDeSaisie, cible: Record<string, unknown>): number | null {
    const forc = nombre(cible.attributes_strength);
    switch (action) {
        case 'desarmer': return valeurDArmeDe(cible)?.valeur ?? null;
        case 'maintenir': return forc;
        case 'soulever': return nombre(cible.attributes_size);
        case 'saisirArme': {
            const arme = valeurDArmeDe(cible)?.valeur;
            return arme === undefined || forc === null ? null : arme + arrondi(forc / 2);
        }
        case 'plaquer': return nombre(cible.attributes_dexterity);
        case 'jeter': return null;
    }
}

/** `rate` : égal ou moins ; `reussie` : au-dessus ; `double` : au double ou plus — les dégâts de Rixe en prime (p. 146). */
export type IssueDeSaisie = 'rate' | 'reussie' | 'double';

export function jugerLaSaisie(total: number, visee: number): IssueDeSaisie {
    if (total <= visee) return 'rate';
    return total >= 2 * visee ? 'double' : 'reussie';
}

/** Les d6 de chute de l'action (p. 146) : Plaquer un cavalier 1D6 ; Jeter à terre 1D6 à pied, 2D6 monté. */
export function desDeChute(action: ActionDeSaisie, cibleMontee: boolean): number {
    if (action === 'jeter') return cibleMontee ? 2 : 1;
    if (action === 'plaquer') return cibleMontee ? 1 : 0;
    return 0;
}

/** Les dégâts de Rixe d'un combattant, un nombre fixe (p. 33). */
export function degatsDeRixe(valeurs: Record<string, unknown>): number {
    return Math.max(0, Math.trunc(nombre(valeurs.combat_brawl_damage) ?? 0));
}

/** Ce que la saisie fait, dit en une phrase pour la carte. */
export function direLaSaisie(action: ActionDeSaisie, issue: IssueDeSaisie, critique: boolean, auteur: string, cible: string, rixe: number): string {
    if (issue === 'rate') return `${TABLE_7_3[action].libelle} : les dés ne dépassent pas la valeur visée, il ne se passe rien (p. 146).`;
    const ligne = TABLE_7_3[action];
    const effet = action === 'desarmer' && critique
        ? `${cible} lâche son arme, projetée hors d’atteinte (critique)`
        : action === 'desarmer' ? `${cible} lâche son arme, à ses pieds`
        : ligne.resultat.replace(/^L’adversaire/, cible).replace(/^Le personnage/, auteur);
    const tenue = ligne.maintenue
        ? ` Prise maintenue : aux tours suivants, ${auteur} enchaîne une autre action de Saisie sans test, tant que ${cible} n’essaie pas de se libérer.`
        : '';
    const immobile = action === 'maintenir' || action === 'plaquer'
        ? ` ${cible} ne peut guère que tenter de se libérer, à −10/+10 (p. 147).` : '';
    const double = issue === 'double' ? ` Au double : ${auteur} inflige aussi ses dégâts de Rixe (${rixe}), sans armure.` : '';
    return `${effet}.${double}${tenue}${immobile}`;
}

/** Se libérer : les dés dépassent-ils la FOR de qui tient (p. 147) ? */
export function seLibere(total: number, forDuTenant: number): boolean {
    return total > forDuTenant;
}

export interface Percussion {
    lances: number[];
    /** Les dégâts lancés, qui jugent la chute. */
    total: number;
    chute: 'rien' | 'ensemble' | 'cible';
    rixe: number;
    armure: number;
    bouclier: number;
    /** La blessure : les dégâts de Rixe moins la protection. */
    net: number;
}

/** Percuter (p. 146) : la chute sur les dégâts lancés, la blessure sur les dégâts de Rixe. */
export function calculerLaPercussion(entree: { lances: number[]; fixe?: number; tai: number | null; rixe: number; armure: number; bouclier: number }): Percussion {
    const total = entree.lances.reduce((s, d) => s + d, 0) + (entree.fixe ?? 0);
    const tai = entree.tai ?? 0;
    const chute = tai > 0 && total > 2 * tai ? 'cible' : tai > 0 && total > tai ? 'ensemble' : 'rien';
    return { lances: entree.lances, total, chute, rixe: entree.rixe, armure: entree.armure, bouclier: entree.bouclier, net: Math.max(0, entree.rixe - entree.armure - entree.bouclier) };
}

export function direLaPercussion(chute: Percussion['chute'], auteur: string, cible: string): string {
    if (chute === 'cible') return `Au-delà du double de sa TAI : ${cible} seul est mis à terre (p. 146).`;
    if (chute === 'ensemble') return `Au-delà de sa TAI : ${auteur} et ${cible} tombent au sol ensemble (p. 146).`;
    return `${cible} reste debout (pas au-delà de sa TAI).`;
}
