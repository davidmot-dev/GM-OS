import { competenceDuLivre, net } from './competencesDeWarhammer';
import { critiqueOuMaladresse } from './degatsDeWarhammer';
import type { RegleDeWarhammer } from './jetDeWarhammer';
import { augmenterLaPriere, natureDeLaPriere, type AxeDePriere } from './prieresDeWarhammer';
import { cumulerLeTestEtendu, opposerLesTests, type OptionsDeWarhammer, type TestDeWarhammer } from './warhammer';

/**
 * **La magie de Warhammer : incanter, focaliser, contrer** — 31/12/2026, tâches T8 et T9 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (critères C14 à C20 et C22 à C27), à la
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
    /** Le DR du Sort : après le Contre-sort et la Résistance à la Magie de la cible. */
    dr: number;
    /** Les DR qui manquent pour atteindre le NI ; 0 quand le Sort part, est dissipé, ou que le Test échoue. */
    manque: number;
    /** Une par tranche de 2 DR **au-delà** du NI (p. 238 : l'exemple dit « au-dessus du Niveau d'Incantation »). */
    ameliorations: number;
    /** Un Contre-sort l'a emporté. */
    dissipe: boolean;
}

/** Un autre lanceur s'oppose : son DR, et les deux valeurs **nues**, qui départagent (p. 154 et 237). */
export interface ContreSort { dr: number; score: number; scoreDuLanceur: number }

/**
 * Le Sort part-il ? Le Test réussi **et** le DR au NI (p. 234). `ni` : celui de {@link niDuSort}. `test.dr` porte déjà
 * la tenue.
 *
 * - **Contre-sort** (p. 237) : un Test opposé. Perdu, rien ne part ; gagné, ou à égalité parfaite, le Sort prend le **DR
 *   final** de l'opposition, et c'est lui seul qui se compare au NI, puisqu'un Test opposé se gagne même raté (p. 154).
 * - **Résistance à la Magie** (p. 144) : 2 DR de moins par niveau, le plus haut parmi les cibles.
 * - **Force inéluctable** : si le DR suffit, le Contre-sort ne compte pas. **Puissance totale** se passe du NI, pas du
 *   Contre-sort (p. 234).
 */
export function incanter(
    test: Pick<TestDeWarhammer, 'double' | 'reussi' | 'de' | 'dr'>,
    ni: number,
    { choix, resistance = 0, contreSort }: { choix?: ChoixDuCritique; resistance?: number; contreSort?: ContreSort } = {},
): IssueDeLIncantation {
    const critique = estUneIncantationCritique(test);
    const perdus = 2 * Math.max(0, resistance);
    const sansContre = test.dr - perdus;
    const ineluctable = critique && choix === 'force-ineluctable' && sansContre >= ni;
    const opposition = contreSort && !ineluctable
        ? opposerLesTests({ dr: test.dr, score: contreSort.scoreDuLanceur }, { dr: contreSort.dr, score: contreSort.score }) : null;
    const dr = opposition ? opposition.dr - perdus : sansContre;
    if (opposition?.vainqueur === 'second') return { lance: false, dr: -opposition.dr, manque: 0, ameliorations: 0, dissipe: true };

    const reussi = test.reussi || !!opposition;
    const suffit = reussi && dr >= ni;
    const force = critique && choix === 'puissance-totale';
    return {
        lance: suffit || force,
        dr,
        manque: reussi && !suffit && !force ? ni - dr : 0,
        ameliorations: suffit ? Math.floor((dr - ni) / 2) : 0,
        dissipe: false,
    };
}

export type GraviteImparfaite = 'mineure' | 'majeure';
export type CauseImparfaite = 'critique' | 'maladresse' | 'energie-perdue' | 'influence';

export interface IncantationImparfaite {
    /** Le tableau à tirer ; `null` : le composant a tout absorbé. */
    gravite: GraviteImparfaite | null;
    /** Avant le composant. */
    sansComposant: GraviteImparfaite;
    causes: CauseImparfaite[];
}

/** Un 8 aux unités près d'une Influence corruptrice : une Mineure, ou l'aggravation de celle qui est déjà là (p. 236). */
function peserLesCauses(causes: CauseImparfaite[], de: number, influence: boolean, base: GraviteImparfaite = 'mineure'): Omit<IncantationImparfaite, 'gravite'> | null {
    const huit = influence && de % 10 === 8;
    if (!causes.length && !huit) return null;
    return { sansComposant: !causes.length ? 'mineure' : huit ? 'majeure' : base, causes: huit ? [...causes, 'influence'] : causes };
}

/**
 * L'Incantation est-elle Imparfaite (p. 234 et 236) ? Sur un double raté ; sur un double réussi, sauf Diction
 * instinctive (p. 136) ; et sur un 8 aux unités près d'une Influence corruptrice, qui aggrave en Majeure celle qui
 * serait là sans lui. Un composant ramène une Majeure à une Mineure et efface une Mineure.
 *
 * `focalise` : le Sort portait une magie focalisée. Raté, elle se libère, et c'est une Mineure (p. 237) ; un double raté
 * n'en fait pas une seconde.
 */
export function incantationImparfaite(
    test: Pick<TestDeWarhammer, 'double' | 'reussi' | 'de'>,
    { dictionInstinctive = false, influence = false, composant = false, focalise = false }: {
        dictionInstinctive?: boolean; influence?: boolean; composant?: boolean; focalise?: boolean;
    } = {},
): IncantationImparfaite | null {
    const double = critiqueOuMaladresse(test);
    const causes: CauseImparfaite[] = [];
    if (double && !(double === 'critique' && dictionInstinctive)) causes.push(double);
    if (focalise && !test.reussi) causes.push('energie-perdue');
    const pesee = peserLesCauses(causes, test.de, influence);
    return pesee && { ...pesee, gravite: !composant ? pesee.sansComposant : pesee.sansComposant === 'majeure' ? 'mineure' : null };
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

/** Un Sort inscrit sur la fiche ; `champ` est celui de son nom, il le désigne. */
export interface SortDeLaFiche extends Partial<Record<AxeDePriere, string>> {
    champ: string;
    nom: string;
    ni: number;
    effets?: string;
}

/**
 * Les Sorts de la table « Sorts et Prières ». Sans NI, ce peut être un Sort mineur, NI 0, ou une prière : seules les
 * Bénédictions se reconnaissent à leur nom, et sortent de la liste.
 */
export function sortsDeLaFiche({ sorts }: RegleDeWarhammer, valeurs: Record<string, unknown>): SortDeLaFiche[] {
    const lire = (champ?: string) => (champ ? String(valeurs[champ] ?? '').trim() : '');
    return (sorts ?? []).flatMap(s => {
        const nom = lire(s.nom), ni = Math.max(0, Math.floor(Number(lire(s.ni))) || 0);
        if (!nom || (ni === 0 && natureDeLaPriere(nom) === 'benediction')) return [];
        const details = Object.fromEntries((['portee', 'cible', 'duree', 'effets'] as const).map(cle => [cle, lire(s[cle])]).filter(([, v]) => v));
        return [{ champ: s.nom, nom, ni, ...details }];
    });
}

/** La Focalisation en cours, gardée sur la fiche : elle survit à la fermeture et au redémarrage (C27). */
export interface FocalisationEnCours {
    /** Le nom du Sort visé. */
    sort: string;
    /** Le total des DR. */
    dr: number;
}

/** `null` sans Sort nommé : un total seul ne dit rien (un adversaire fabriqué avant le 01/01/2027 porte 1 partout). */
export function lireLaFocalisation({ magie }: RegleDeWarhammer, valeurs: Record<string, unknown>): FocalisationEnCours | null {
    if (!magie) return null;
    const sort = String(valeurs[magie.focalisation.sort] ?? '').trim();
    return sort ? { sort, dr: Math.max(0, Math.floor(Number(valeurs[magie.focalisation.dr])) || 0) } : null;
}

/** Ce qu'il faut écrire sur la fiche ; `null` : l'énergie est dépensée ou perdue. */
export function ecrireLaFocalisation({ magie }: RegleDeWarhammer, enCours: FocalisationEnCours | null): Record<string, unknown> {
    return magie ? { [magie.focalisation.sort]: enCours?.sort ?? '', [magie.focalisation.dr]: enCours?.dr ?? 0 } : {};
}

/** Le Sort se lancera à NI 0. Viser un autre Sort repart de rien : la magie s'attire « pour un Sort » (p. 237). */
export const focalisationPrete = (enCours: FocalisationEnCours | null, sort: string, ni: number): boolean =>
    !!enCours && net(enCours.sort) === net(sort) && enCours.dr >= ni;

export interface IssueDeLaFocalisation {
    total: number;
    /** Le Sort peut se lancer au **prochain** Round. */
    pret: boolean;
    critique: boolean;
    /** Le tableau à tirer, et pourquoi. */
    imparfaite: Omit<IncantationImparfaite, 'gravite'> | null;
}

/**
 * Un Round de Focalisation, un Test étendu (p. 154 et 237). `ni` : celui à atteindre, doublé depuis un grimoire.
 *
 * - Un double réussi rend le Sort prêt, quel que soit le total ; celui-ci monte alors au NI, pour que la fiche le garde. Il
 *   fait une Mineure, sauf Harmonisation aethyrique (p. 138, errata).
 * - Raté sur un double **ou un nombre finissant par 0** : une Majeure.
 *
 * Pas de composant ici : il protège « quand vous incantez » (p. 236).
 */
export function focaliser(
    total: number, test: TestDeWarhammer, ni: number,
    { harmonisation = false, influence = false }: { harmonisation?: boolean; influence?: boolean } = {},
    options: OptionsDeWarhammer = {},
): IssueDeLaFocalisation {
    const critique = estUneIncantationCritique(test);
    const maladresse = !test.reussi && (test.double || test.de % 10 === 0);
    const cumul = cumulerLeTestEtendu(total, test, options);
    const nouveau = critique ? Math.max(cumul, ni) : cumul;
    const causes: CauseImparfaite[] = maladresse ? ['maladresse'] : critique && !harmonisation ? ['critique'] : [];
    return { total: nouveau, pret: nouveau >= ni, critique, imparfaite: peserLesCauses(causes, test.de, influence, maladresse ? 'majeure' : 'mineure') };
}

/** « Interrompu » : un Test de Calme Difficile. Raté, une Mineure, et tous les DR sont perdus (p. 237). */
export const interrompreLaFocalisation = (total: number, calme: Pick<TestDeWarhammer, 'reussi'>): { total: number; imparfaite: GraviteImparfaite | null } =>
    (calme.reussi ? { total, imparfaite: null } : { total: 0, imparfaite: 'mineure' });

/** Après l'Incantation d'un Sort focalisé : l'énergie part avec lui, ou se perd sur un Test raté ou un Contre-sort (p. 237). */
export const energieDepensee = (test: Pick<TestDeWarhammer, 'reussi'>, issue: Pick<IssueDeLIncantation, 'lance' | 'dissipe'>): boolean =>
    issue.lance || issue.dissipe || !test.reussi;
