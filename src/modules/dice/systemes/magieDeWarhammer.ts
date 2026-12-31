import { competenceDuLivre, net } from './competencesDeWarhammer';
import { critiqueOuMaladresse } from './degatsDeWarhammer';
import type { RegleDeWarhammer } from './jetDeWarhammer';
import { augmenterLaPriere, type AxeDePriere } from './prieresDeWarhammer';
import type { TestDeWarhammer } from './warhammer';

/**
 * **L'incantation d'un Sort de Warhammer** — 31/12/2026, tâche T8 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (critères C14 à C20 et C26), à la
 * demande de David (« enchaîne avec T8 »).
 *
 * Livre de base de la 4e édition, version française, p. 234-238, et son errata ; pages **imprimées** (PDF =
 * imprimée + 2). Les deux Tableaux des Incantations Imparfaites vivent dans Table-OS (`TABLES_IMPARFAITES`,
 * `tablesDeWarhammer.ts`).
 *
 * Tout est pur : rien ici n'écrit sur une fiche ni ne lance un dé.
 */

export type NatureDeMagie = 'incantation' | 'focalisation';

/**
 * Langue (Magick) incante, Focalisation focalise ; toute autre Langue se parle. `libelle` : le nom du champ, quand la
 * Compétence n'est pas sur une ligne libre. `null` sans le bloc `magie` du pilote (C37).
 */
export function natureDeLaMagie(regle: RegleDeWarhammer, champ: string | undefined, valeurs: Record<string, unknown>, libelle?: string): NatureDeMagie | null {
    if (!regle.magie || !champ) return null;
    const ligne = regle.lignes?.[champ];
    const nom = String((ligne ? valeurs[ligne.nom] : libelle) ?? '');
    const competence = competenceDuLivre(nom)?.nom;
    if (competence === 'Focalisation') return 'focalisation';
    return competence === 'Langue' && net(nom).split(' ').includes('magick') ? 'incantation' : null;
}

/** Le NI à atteindre : doublé depuis un grimoire (p. 236), nul une fois la magie focalisée (p. 237). */
export const niDuSort = (ni: number, { grimoire = false, focalise = false }: { grimoire?: boolean; focalise?: boolean } = {}): number =>
    focalise ? 0 : Math.max(0, ni) * (grimoire ? 2 : 1);

/**
 * Ce que l'armure et la tenue retirent au DR (p. 237) : 1 par Point d'Armure de la zone la mieux protégée, 1 sans
 * tenue du Domaine. C'est une **proposition** : la fiche ne dit pas si une armure est de métal ou de cuir, et
 * seul le Domaine du Métal ignore l'une, celui de la Bête l'autre (C16).
 */
export function malusDeTenue(armures: readonly number[], tenueAppropriee = true): number {
    const pa = armures.reduce((max, n) => (Number.isFinite(n) ? Math.max(max, Math.floor(n)) : max), 0);
    return 0 - pa - (tenueAppropriee ? 0 : 1);
}

/** Ce qu'une Incantation Critique offre au choix (p. 234). */
export type ChoixDuCritique = 'blessure-critique' | 'puissance-totale' | 'force-ineluctable';

export const CHOIX_DU_CRITIQUE: readonly { cle: ChoixDuCritique; label: string; aide: string }[] = [
    { cle: 'blessure-critique', label: 'Incantation Critique', aide: 'Si le Sort inflige des Dégâts, il inflige aussi une Blessure critique.' },
    { cle: 'puissance-totale', label: 'Puissance totale', aide: 'Le Sort part, quels que soient son NI et le DR. Il peut être dissipé.' },
    { cle: 'force-ineluctable', label: 'Force inéluctable', aide: 'Si le DR suffit, le Sort ne peut pas être dissipé.' },
];

/** Un double réussi ouvre ce choix, même quand le DR reste sous le NI. */
export const estUneIncantationCritique = (test: Pick<TestDeWarhammer, 'double' | 'reussi' | 'de'>): boolean => critiqueOuMaladresse(test) === 'critique';

export interface IssueDeLIncantation {
    /** Le Sort part. */
    lance: boolean;
    /** Les DR qui manquent à un Test **réussi** pour atteindre le NI ; 0 quand le Sort part ou que le Test échoue. */
    manque: number;
    /** Une par tranche de 2 DR **au-delà** du NI (p. 238 : l'exemple dit « au-dessus du Niveau d'Incantation »). */
    ameliorations: number;
}

/** Le Test réussi **et** le DR au NI (p. 234). `ni` : celui de {@link niDuSort}. `test.dr` porte déjà la tenue. */
export function incanter(test: Pick<TestDeWarhammer, 'double' | 'reussi' | 'de' | 'dr'>, ni: number, choix?: ChoixDuCritique): IssueDeLIncantation {
    const suffit = test.reussi && test.dr >= ni;
    const force = choix === 'puissance-totale' && estUneIncantationCritique(test);
    return {
        lance: suffit || force,
        manque: test.reussi && !suffit && !force ? ni - test.dr : 0,
        ameliorations: suffit ? Math.floor((test.dr - ni) / 2) : 0,
    };
}

export type GraviteImparfaite = 'mineure' | 'majeure';
export type CauseImparfaite = 'critique' | 'maladresse' | 'influence';

export interface IncantationImparfaite {
    /** Le tableau à tirer ; `null` : le composant a tout absorbé. */
    gravite: GraviteImparfaite | null;
    /** Avant le composant. */
    sansComposant: GraviteImparfaite;
    causes: CauseImparfaite[];
}

/**
 * L'Incantation est-elle Imparfaite (p. 234 et 236) ? Sur un double raté ; sur un double réussi, sauf Diction
 * instinctive (p. 136) ; et sur un 8 aux unités près d'une Influence corruptrice, qui aggrave en Majeure celle qui
 * serait là sans lui. Un composant ramène une Majeure à une Mineure et efface une Mineure.
 */
export function incantationImparfaite(
    test: Pick<TestDeWarhammer, 'double' | 'reussi' | 'de'>,
    { dictionInstinctive = false, influence = false, composant = false }: { dictionInstinctive?: boolean; influence?: boolean; composant?: boolean } = {},
): IncantationImparfaite | null {
    const double = critiqueOuMaladresse(test);
    const causes: CauseImparfaite[] = [];
    if (double && !(double === 'critique' && dictionInstinctive)) causes.push(double);
    if (influence && test.de % 10 === 8) causes.push('influence');
    if (!causes.length) return null;
    const sansComposant = causes.length > 1 ? 'majeure' : 'mineure';
    return { gravite: !composant ? sansComposant : sansComposant === 'majeure' ? 'mineure' : null, sansComposant, causes };
}

/** Le prix d'un composant, en pistoles d'argent : le NI du Sort (p. 236), sans le doublement du grimoire. */
export const prixDuComposant = (ni: number): number => Math.max(0, ni);

/**
 * La portée, la cible, la zone ou la durée d'un Sort après `fois` améliorations (p. 238) : sa valeur initiale s'ajoute,
 * comme pour un Miracle. `null` : « Vous », « Contact » et « Instantané » ne s'allongent pas.
 */
export function augmenterLeSort(axe: AxeDePriere, base: string | undefined, fois: number): string | null {
    // Le « + » d'une durée (« (Bonus de Force Mentale) Rounds + ») dit qu'elle se prolonge ; ce n'est pas un nombre.
    return augmenterLaPriere('miracle', axe, fois < 1 ? base : base?.replace(/\s*\+\s*$/, ''), fois);
}
