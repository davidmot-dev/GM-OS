import type { IssueDePendragon, IssueOpposee, RegleDePendragon } from './pendragon';

/**
 * **Modifier un trait grâce à une passion : l'Inspiration** — 02/12/2026, à la demande de David (« passe
 * à modifier un trait par une passion »). Livre du joueur, p. 74, 76-78 (PDF = imprimée + 4).
 *
 * - Un test de passion réussi rend **Inspiré** (+5), un critique **Enflammé** (+10) ; l'Adoration donne +10
 *   dans les deux cas (p. 76, 89).
 * - Le bonus va à **une seule** compétence ou un seul trait, au choix du joueur, tant que dure la situation
 *   qui l'a fait naître ; jamais à une caractéristique ni à une autre passion (p. 74, 76).
 * - Sur un trait, il joue comme un trait dirigé : le trait opposé baisse d'autant — Sire Yvain met +10 à
 *   Couard, et son Valeureux Exalté redevient Normal (p. 78).
 *
 * L'Inspiration se garde sur la fiche, sous `CLE_INSPIRATION`, pour survivre au panneau fermé.
 */
export const CLE_INSPIRATION = '__inspirationPendragon';

export interface InspirationDePendragon {
    /** Le champ de la passion, et son nom (« Haine (Saxons) »). */
    passion: string;
    libelle: string;
    etat: 'inspire' | 'enflamme';
    bonus: number;
    /** L'Attribut qui reçoit le bonus, une fois choisi. */
    attribut?: string;
}

/** L'Inspiration que ce test de passion fait naître, ou `null` (p. 76). Une passion en opposition n'inspire pas. */
export function inspirationNee(
    issue: IssueDePendragon,
    champ: string | undefined,
    libelle: string,
    regle: RegleDePendragon | undefined,
    issueOpposee?: IssueOpposee,
): InspirationDePendragon | null {
    if (!champ || !regle?.passions?.includes(champ) || issueOpposee) return null;
    if (issue !== 'critique' && issue !== 'succes') return null;
    const adoration = /^passions_adoratio_/.test(champ);
    const etat = issue === 'critique' ? 'enflamme' : 'inspire';
    return { passion: champ, libelle, etat, bonus: adoration || etat === 'enflamme' ? 10 : 5 };
}

/** L'Inspiration en cours sur la fiche, ou `null`. */
export function lireInspiration(valeurs: Record<string, unknown>): InspirationDePendragon | null {
    const v = valeurs[CLE_INSPIRATION] as Partial<InspirationDePendragon> | undefined | null;
    return v && typeof v === 'object' && typeof v.passion === 'string' && Number.isFinite(v.bonus)
        ? v as InspirationDePendragon : null;
}

/** Ce champ peut-il recevoir l'Inspiration : une compétence ou un trait, jamais une caractéristique ni une passion (p. 74). */
export function peutRecevoirLInspiration(champ: string | undefined, regle: RegleDePendragon | undefined): boolean {
    if (!champ || !regle) return false;
    if (regle.caracteristiques?.includes(champ) || regle.passions?.includes(champ)) return false;
    return !!regle.opposes?.[champ] || /^skills_/.test(champ) || !!regle.experience?.[champ];
}

/** Le modificateur de l'Inspiration liée pour ce champ : + sur son Attribut, − sur le trait opposé (p. 78). */
export function modificateurDInspiration(
    inspiration: InspirationDePendragon | null | undefined,
    champ: string | undefined,
    regle: RegleDePendragon | undefined,
): number {
    if (!inspiration?.attribut || !champ) return 0;
    if (champ === inspiration.attribut) return inspiration.bonus;
    if (regle?.opposes?.[inspiration.attribut] === champ) return -inspiration.bonus;
    return 0;
}

export const LIBELLES_D_INSPIRATION: Record<InspirationDePendragon['etat'], string> = { inspire: 'Inspiré', enflamme: 'Enflammé' };
