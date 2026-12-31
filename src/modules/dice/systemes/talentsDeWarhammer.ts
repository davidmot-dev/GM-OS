import { net } from './competencesDeWarhammer';

/**
 * **Un Talent lu par son nom** — 31/12/2026, tâche T1 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md`.
 *
 * La fiche a douze lignes libres, un nom et un niveau. Âme pure, Diction instinctive ou Résistance à la
 * Magie changent une règle : on les cherche là, comme les Compétences libres (`competencesDeWarhammer.ts`).
 */
export interface LigneDeTalent {
    /** Le champ du nom. */
    nom: string;
    /** Le champ du niveau. */
    niveau?: string;
}

/**
 * Le niveau d'un Talent, 0 quand la fiche ne le porte pas. Une ligne nommée sans niveau en vaut un : la case
 * vide d'un nombre s'affiche 0, et un Talent inscrit est un Talent acquis.
 */
export function niveauDuTalent(lignes: readonly LigneDeTalent[] | undefined, valeurs: Record<string, unknown>, talent: string): number {
    const cherche = net(talent);
    return (lignes ?? []).reduce((total, ligne) => {
        const lu = net(String(valeurs[ligne.nom] ?? ''));
        if (lu !== cherche && !lu.startsWith(`${cherche} `)) return total;
        const niveau = Math.floor(Number(ligne.niveau === undefined ? 1 : valeurs[ligne.niveau]));
        return total + (Number.isFinite(niveau) ? Math.max(1, niveau) : 1);
    }, 0);
}
