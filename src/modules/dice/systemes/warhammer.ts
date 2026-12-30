/**
 * **Le Test de Warhammer** — 30/12/2026, à la demande de David (« je vais commencer Warhammer (V4) »).
 *
 * Livre de base de la 4e édition, version française, et son errata ; pages **imprimées**
 * (PDF = imprimée + 2). Critères C1 à C8 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`.
 *
 * - Un d100 sous la valeur **modifiée** ; 01-05 réussit toujours, 96-00 échoue toujours (p. 149-150).
 * - Les Degrés de Réussite (DR) : dizaine de la valeur modifiée moins dizaine du dé, négatif compris
 *   (p. 152). Le dé qui décide seul donne au moins +1, ou au plus −1 (p. 153).
 *
 * **Pourquoi pas l'échelle `doubles` de `degresDeReussite.ts`.** Elle compte un 96 sous 100 comme une
 * réussite, ignore 02-05, et sa marge est la dizaine du dé : c'est l'option « DR rapide » du livre,
 * pas sa règle.
 *
 * Deux silences du livre, tranchés dans la spécification : la dizaine de « 00 » vaut 10, puisque 00 se
 * lit 100 ; une valeur modifiée négative compte pour 0 dans le DR.
 *
 * Tout ici est pur : des nombres entrent, un résultat sort. Le panneau de jet lance le dé.
 */

/** Le Tableau de Difficulté (p. 153). */
export const DIFFICULTES_DE_WARHAMMER = [
    { cle: 'tres-facile', label: 'Très Facile', modificateur: 60 },
    { cle: 'facile', label: 'Facile', modificateur: 40 },
    { cle: 'accessible', label: 'Accessible', modificateur: 20 },
    { cle: 'intermediaire', label: 'Intermédiaire', modificateur: 0 },
    { cle: 'complexe', label: 'Complexe', modificateur: -10 },
    { cle: 'difficile', label: 'Difficile', modificateur: -20 },
    { cle: 'tres-difficile', label: 'Très Difficile', modificateur: -30 },
] as const;

export type DifficulteDeWarhammer = typeof DIFFICULTES_DE_WARHAMMER[number]['cle'];

/** Les bornes des difficultés combinées (p. 162). */
const DIFFICULTE_MIN = -30;
const DIFFICULTE_MAX = 60;

/** Le Tableau des Résultats (p. 152), du meilleur au pire. */
export type ResultatDeWarhammer =
    | 'succes-stupefiant' | 'succes-impressionnant' | 'succes' | 'succes-minime'
    | 'echec-minime' | 'echec' | 'echec-impressionnant' | 'echec-stupefiant';

export const LIBELLES_DES_RESULTATS: Record<ResultatDeWarhammer, string> = {
    'succes-stupefiant': 'Succès Stupéfiant',
    'succes-impressionnant': 'Succès Impressionnant',
    succes: 'Succès',
    'succes-minime': 'Succès Minime',
    'echec-minime': 'Échec Minime',
    echec: 'Échec',
    'echec-impressionnant': 'Échec Impressionnant',
    'echec-stupefiant': 'Échec Stupéfiant',
};

/** Les DR de chaque ligne du Tableau des Résultats (p. 152), tels que le panneau les affiche. */
export const DR_DES_RESULTATS: Record<ResultatDeWarhammer, string> = {
    'succes-stupefiant': '+6 et plus',
    'succes-impressionnant': '+4 à +5',
    succes: '+2 à +3',
    'succes-minime': '0 à +1',
    'echec-minime': '0 à −1',
    echec: '−2 à −3',
    'echec-impressionnant': '−4 à −5',
    'echec-stupefiant': '−6 et moins',
};

/** Les règles optionnelles du livre, toutes éteintes au départ (décision de David du 30/12/2026, Q2). */
export interface OptionsDeWarhammer {
    /** « Calculer rapidement un DR » : la dizaine du dé sur un succès (p. 152). */
    drRapide?: boolean;
    /** « Critiques et Maladresses » à tous les Tests : un double fait un résultat Stupéfiant (p. 153). */
    critiquesHorsCombat?: boolean;
    /** « Tests étendus et DR 0 » : un succès compte +1 au moins, un échec −1 au plus (p. 155). */
    etenduSansZero?: boolean;
}

/** La dizaine d'un nombre ; 100 en a dix, un négatif n'en a aucune. */
function dizaine(n: number): number {
    return Math.floor(Math.max(0, n) / 10);
}

/** Le Bonus d'une Caractéristique : sa dizaine (p. 34, errata). */
export function bonusDeCaracteristique(caracteristique: number): number {
    return dizaine(caracteristique);
}

/** Un d100 rendu 0 est un « 00 », donc 100. */
function lireLeDe(de: number): number {
    return de === 0 ? 100 : de;
}

/** Les deux chiffres sont identiques (p. 150) ; 00 en est un, comme le montre la p. 237. */
export function estUnDouble(de: number): boolean {
    const d = lireLeDe(de);
    return d === 100 || (d > 10 && d % 11 === 0);
}

/**
 * La valeur nue d'une Compétence, ou `null` quand le Test n'est pas permis : une Compétence de Base se
 * teste sur sa Caractéristique, une Avancée demande au moins une Augmentation (p. 118).
 */
export function valeurDeCompetence({ caracteristique, augmentations, avancee }: {
    caracteristique: number;
    augmentations: number;
    avancee: boolean;
}): number | null {
    if (avancee && augmentations < 1) return null;
    return caracteristique + augmentations;
}

/**
 * +10 par personnage qui aide, sans dépasser le Bonus de la Caractéristique appropriée (p. 155). Que
 * chacun ait une Augmentation, soit adjacent, et que le Test s'y prête : au meneur d'en juger.
 */
export function bonusDeSoutien(aides: number, caracteristique: number): number {
    return 10 * Math.min(Math.max(0, aides), bonusDeCaracteristique(caracteristique));
}

/** Ce qui s'ajoute à la Compétence ou à la Caractéristique avant de lancer. */
export interface ModificateursDeWarhammer {
    valeur: number;
    /** Les difficultés à combiner, en points : leur **somme** reste entre −30 et +60 (p. 162). */
    difficultes?: readonly number[];
    /** Les points d'Avantage : +10 chacun (p. 164). */
    avantage?: number;
    /** Le bonus de {@link bonusDeSoutien}, déjà en points. */
    soutien?: number;
    /** Ce que le meneur ajoute au-delà du tableau, « dans des situations exceptionnelles » (p. 153). */
    exceptionnel?: number;
}

export function valeurModifiee({
    valeur, difficultes = [], avantage = 0, soutien = 0, exceptionnel = 0,
}: ModificateursDeWarhammer): { total: number; difficulte: number } {
    const somme = difficultes.reduce((a, b) => a + b, 0);
    const difficulte = Math.min(DIFFICULTE_MAX, Math.max(DIFFICULTE_MIN, somme));
    return { total: valeur + difficulte + 10 * avantage + soutien + exceptionnel, difficulte };
}

export interface TestDeWarhammer {
    /** Le d100, de 1 à 100. */
    de: number;
    /** La valeur modifiée, telle quelle : elle peut dépasser 100 ou passer sous zéro. */
    valeur: number;
    reussi: boolean;
    /** Les Degrés de Réussite, négatifs compris. */
    dr: number;
    /** La ligne du Tableau des Résultats. En combat, seul le DR compte (p. 159). */
    resultat: ResultatDeWarhammer;
    /** 01-05 ou 96-00 a **renversé** le verdict de la valeur ; `null` quand elle suffisait. */
    automatique: 'succes' | 'echec' | null;
    /** Un double : Critique ou Maladresse en combat (p. 159-160). */
    double: boolean;
}

function lireLeTableau(reussi: boolean, dr: number): ResultatDeWarhammer {
    if (reussi) {
        if (dr >= 6) return 'succes-stupefiant';
        if (dr >= 4) return 'succes-impressionnant';
        return dr >= 2 ? 'succes' : 'succes-minime';
    }
    if (dr <= -6) return 'echec-stupefiant';
    if (dr <= -4) return 'echec-impressionnant';
    return dr <= -2 ? 'echec' : 'echec-minime';
}

/**
 * Juge un d100 contre une valeur déjà modifiée ({@link valeurModifiee}). `bonusDR` : les DR ajoutés après
 * coup, un par point de Chance (p. 170). Ils ne changent pas un échec en réussite.
 */
export function jugerLeTest(deLance: number, valeur: number, options: OptionsDeWarhammer = {}, bonusDR = 0): TestDeWarhammer {
    const de = lireLeDe(deLance);
    const sousLaValeur = de <= valeur;
    const reussi = de <= 5 || (de < 96 && sousLaValeur);

    let dr = options.drRapide && reussi ? dizaine(de) : dizaine(valeur) - dizaine(de);
    if (de <= 5) dr = Math.max(1, dr);
    if (de >= 96) dr = Math.min(-1, dr);
    dr += bonusDR;

    const double = estUnDouble(de);
    const stupefiant = reussi ? 'succes-stupefiant' : 'echec-stupefiant';
    return {
        de,
        valeur,
        reussi,
        dr,
        resultat: options.critiquesHorsCombat && double ? stupefiant : lireLeTableau(reussi, dr),
        automatique: reussi === sousLaValeur ? null : reussi ? 'succes' : 'echec',
        double,
    };
}

/** Un camp d'un Test opposé. */
export interface CampOppose {
    /** Son DR, celui de {@link jugerLeTest}. */
    dr: number;
    /** Sa Compétence ou sa Caractéristique, **sans** les modificateurs : elle ne sert qu'à départager. */
    score: number;
}

export interface OppositionDeWarhammer {
    /** `null` : tout est égal. Le meneur garde le statu quo ou fait relancer les deux camps (p. 154). */
    vainqueur: 'premier' | 'second' | null;
    /** Le DR final : l'écart entre les deux DR, jamais négatif. */
    dr: number;
    /** Les DR étaient égaux : c'est le score qui a départagé. */
    auScore: boolean;
}

/**
 * Oppose deux Tests (p. 154) : le DR le plus élevé l'emporte, **même si les deux ont échoué** (p. 259),
 * et même sur une Maladresse (p. 160). La réussite de chacun n'entre donc pas en compte.
 *
 * À DR égal, le livre départage par « la Compétence ou la Caractéristique la plus élevée ». Il ne parle
 * pas de modificateurs : on compare les scores nus, ceux que portent les fiches (critère C7).
 */
export function opposerLesTests(premier: CampOppose, second: CampOppose): OppositionDeWarhammer {
    const ecart = premier.dr - second.dr;
    const auScore = ecart === 0 && premier.score !== second.score;
    const sens = ecart || premier.score - second.score;
    return {
        vainqueur: sens === 0 ? null : sens > 0 ? 'premier' : 'second',
        dr: Math.abs(ecart),
        auScore,
    };
}

/** Le nouveau total d'un Test étendu ; sous zéro, on recommence depuis le début (p. 154). */
export function cumulerLeTestEtendu(
    total: number,
    test: Pick<TestDeWarhammer, 'reussi' | 'dr'>,
    options: OptionsDeWarhammer = {},
): number {
    let dr = test.dr;
    if (options.etenduSansZero && dr === 0) dr = test.reussi ? 1 : -1;
    return Math.max(0, total + dr);
}
