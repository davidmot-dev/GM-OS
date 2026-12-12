/**
 * **L'échelle d'une carte** — ce que vaut une case de Map-OS, et d'où on le sait.
 *
 * Chantier « L'échelle des cartes et les portées des pilotes », T1
 * (`documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`).
 *
 * Jusqu'ici la grille ne connaissait que des pixels (`gridSize`), et les trois
 * lecteurs des portées divisaient une distance en pixels par cette taille pour la
 * comparer aux seuils des pilotes — qui, eux, comptent en mètres, en zones ou en
 * multiples de la portée d'une arme. *Un pilote qui écrit « Courte ≤ 50 m »
 * voyait 50 cases.*
 *
 * Ce module est pur : ni magasin, ni écran. Il dit trois choses :
 * - combien mesure, dans l'unité du jeu, un trait tiré sur la carte ;
 * - ce qu'on en **sait** et ce qu'on en **suppose** ;
 * - comment lire une échelle rangée ou importée sans croire ce qu'elle promet.
 */

/** Les longueurs qu'on sait convertir entre elles, plus la case elle-même. */
export type UniteDeLongueur = 'm' | 'km' | 'pieds' | 'yards' | 'cases';

/** L'unité dans laquelle on dit ce que vaut une case : une vraie longueur. */
export type UniteDeCarte = Exclude<UniteDeLongueur, 'cases'>;

/**
 * D'où vient la taille d'une case en pixels.
 *
 * - `fichier-vtt` : écrite dans un `.dd2vtt` / `.uvtt` (`pixels_per_grid`) ;
 * - `nom-du-fichier` : `taverne_30x20.jpg` → largeur ÷ 30 ;
 * - `grille-reperee` : trouvée dans l'image par l'analyse de la grille dessinée ;
 * - `calee` : réglée par le calage ;
 * - `a-la-main` : tapée ou glissée par le meneur ;
 * - `ancien-preset` : le `gridSize` d'un preset d'avant ce chantier.
 */
export type ProvenanceDeLaTaille =
    | 'fichier-vtt' | 'nom-du-fichier' | 'grille-reperee' | 'calee' | 'a-la-main' | 'ancien-preset';

/**
 * D'où vient ce que vaut une case.
 *
 * **Deux provenances et non une** : la taille et la valeur viennent souvent de
 * deux sources — une grille repérée dans l'image (taille sûre) et le genre de la
 * carte (valeur supposée). Une seule provenance aurait obligé à choisir entre
 * dire « repérée » et mentir sur la valeur, ou dire « supposée » et douter d'une
 * taille exacte.
 *
 * - `calee` : tirée d'un trait de longueur connue ;
 * - `a-la-main` : tapée par le meneur ;
 * - `genre` : déduite du genre de la carte de l'Atlas (combat 1,5 m…) — supposée ;
 * - `convention` : la convention d'un format (5 pieds la case en VTT) — supposée ;
 * - `inconnue` : personne ne le sait, et on ne fait pas semblant.
 */
export type ProvenanceDeLaValeur = 'calee' | 'a-la-main' | 'genre' | 'convention' | 'inconnue';

export interface EchelleDeCarte {
    /** La taille d'une case, en pixels de l'image d'origine. */
    caseEnPixels: number;
    /** Où commence la grille, en pixels : sert à la poser sur une grille dessinée. */
    decalage: { x: number; y: number };
    /** Ce que vaut une case dans `unite` ; `null` quand on ne le sait pas. */
    valeurDUneCase: number | null;
    unite: UniteDeCarte;
    provenance: { taille: ProvenanceDeLaTaille; valeur: ProvenanceDeLaValeur };
    /**
     * Le meneur l'a-t-il acceptée ? Une proposition n'est qu'une proposition : rien
     * ne s'applique sans son accord (critère C5).
     */
    acceptee: boolean;
}

/** Un point de la carte, en pixels de l'image d'origine. */
export interface PointDeCarte { x: number; y: number }

const METRES_PAR_UNITE: Record<UniteDeCarte, number> = {
    m: 1,
    km: 1000,
    pieds: 0.3048,
    yards: 0.9144,
};

/*
  Les mots que les pilotes écrivent dans `tactical.uniteDeDistance`, ramenés sans
  accent ni majuscule. **Correspondance exacte, jamais « contient »** : Degenesis
  écrit « bande de portée de l'arme », qui contient « portée » sans être une
  longueur — et une conversion inventée serait pire qu'aucune.
*/
const MOTS_DES_UNITES: Record<string, UniteDeLongueur> = {
    m: 'm', metre: 'm', metres: 'm', meter: 'm', meters: 'm',
    km: 'km', kilometre: 'km', kilometres: 'km', kilometer: 'km', kilometers: 'km',
    pied: 'pieds', pieds: 'pieds', ft: 'pieds', foot: 'pieds', feet: 'pieds',
    yard: 'yards', yards: 'yards', yd: 'yards', verge: 'yards', verges: 'yards',
    case: 'cases', cases: 'cases', carre: 'cases', carres: 'cases', square: 'cases', squares: 'cases',
};

function sansAccent(texte: string): string {
    return texte.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/**
 * L'unité que le pilote déclare, si c'est une longueur qu'on sait convertir.
 *
 * `null` pour les zones, les phrases et le silence : la carte ne doit alors
 * prétendre à aucune distance dans l'unité du jeu.
 */
export function lireUniteDuJeu(texte: string | undefined | null): UniteDeLongueur | null {
    if (!texte) return null;
    return MOTS_DES_UNITES[sansAccent(texte).trim().toLowerCase()] ?? null;
}

/**
 * Convertit une longueur. Les cases ne se convertissent qu'en cases : une case ne
 * vaut rien sans l'échelle de la carte, et c'est `distanceEntre` qui la connaît.
 */
export function convertir(valeur: number, de: UniteDeLongueur, vers: UniteDeLongueur): number | null {
    if (de === vers) return valeur;
    if (de === 'cases' || vers === 'cases') return null;
    return (valeur * METRES_PAR_UNITE[de]) / METRES_PAR_UNITE[vers];
}

/** La valeur d'une case est-elle supposée plutôt que sue ? Décide du « environ ». */
export function valeurEstSupposee(echelle: EchelleDeCarte): boolean {
    return echelle.provenance.valeur === 'genre' || echelle.provenance.valeur === 'convention';
}

export interface DistanceMesuree {
    pixels: number;
    cases: number;
    /**
     * La distance dans `unite`, ou `null` quand on ne sait que les cases (valeur
     * d'une case inconnue).
     */
    valeur: number | null;
    /** `cases` quand la valeur d'une case manque ou que le jeu compte en cases. */
    unite: UniteDeLongueur;
    /** À dire « environ » : la valeur d'une case n'est que supposée. */
    supposee: boolean;
}

/**
 * La distance entre deux points, à vol d'oiseau, dans l'unité du jeu.
 *
 * @param uniteDuJeu ce que rend `lireUniteDuJeu` pour le pilote ; `null` quand le
 *   jeu ne dit pas comment il compte — on parle alors dans l'unité de la carte.
 *
 * Le décalage de la grille n'entre pas dans le calcul : il déplace la grille, pas
 * les points.
 */
export function distanceEntre(
    a: PointDeCarte,
    b: PointDeCarte,
    echelle: EchelleDeCarte,
    uniteDuJeu: UniteDeLongueur | null,
): DistanceMesuree {
    const pixels = Math.hypot(b.x - a.x, b.y - a.y);
    const cases = pixels / echelle.caseEnPixels;

    // Un jeu qui compte en cases n'a besoin d'aucune longueur : rien à supposer.
    if (uniteDuJeu === 'cases') {
        return { pixels, cases, valeur: cases, unite: 'cases', supposee: false };
    }
    if (echelle.valeurDUneCase === null) {
        return { pixels, cases, valeur: null, unite: 'cases', supposee: false };
    }

    const surLaCarte = cases * echelle.valeurDUneCase;
    const unite = uniteDuJeu ?? echelle.unite;
    return {
        pixels,
        cases,
        // `convertir` ne rend `null` que pour les cases, écartées plus haut.
        valeur: convertir(surLaCarte, echelle.unite, unite) ?? surLaCarte,
        unite,
        supposee: valeurEstSupposee(echelle),
    };
}

/**
 * Le calage : un trait de longueur connue donne ce que vaut une case.
 *
 * `valeur d'une case = longueur réelle × taille de case ÷ longueur du trait`.
 * `null` pour un trait nul, une longueur nulle ou négative, ou un nombre illisible :
 * on ne cale pas sur rien.
 */
export function calerParUnTrait({ longueurEnPixels, longueurReelle, caseEnPixels }: {
    longueurEnPixels: number;
    longueurReelle: number;
    caseEnPixels: number;
}): number | null {
    if (!(longueurEnPixels > 0) || !(longueurReelle > 0) || !(caseEnPixels > 0)) return null;
    return (longueurReelle * caseEnPixels) / longueurEnPixels;
}

/**
 * L'échelle d'un preset d'avant ce chantier : sa taille de case, rien de plus.
 *
 * *Le `gridSize` d'un ancien preset a peut-être été réglé, peut-être pas* — on le
 * garde (la grille dessinée ne bouge pas chez David) sans en tirer de longueur.
 */
export function echelleDUnAncienPreset(gridSize: number): EchelleDeCarte {
    return {
        caseEnPixels: gridSize,
        decalage: { x: 0, y: 0 },
        valeurDUneCase: null,
        unite: 'm',
        provenance: { taille: 'ancien-preset', valeur: 'inconnue' },
        acceptee: true,
    };
}

const TAILLES: readonly ProvenanceDeLaTaille[] =
    ['fichier-vtt', 'nom-du-fichier', 'grille-reperee', 'calee', 'a-la-main', 'ancien-preset'];
const VALEURS: readonly ProvenanceDeLaValeur[] = ['calee', 'a-la-main', 'genre', 'convention', 'inconnue'];

function estObjet(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function nombreFini(v: unknown): v is number {
    return typeof v === 'number' && Number.isFinite(v);
}

/**
 * Lit une échelle rangée (localStorage, preset) ou importée (`.gmos`).
 *
 * *Ce que le type promet du modèle, il ne le promet pas des données déjà écrites.*
 * Sans taille de case utilisable, il n'y a pas d'échelle (`null`). Une valeur
 * d'une case ou une unité illisibles retombent sur « inconnue » : on garde la
 * grille, on n'invente pas de longueur.
 */
export function lireEchelle(v: unknown): EchelleDeCarte | null {
    if (!estObjet(v) || !nombreFini(v.caseEnPixels) || v.caseEnPixels <= 0) return null;

    const decalage = estObjet(v.decalage) ? v.decalage : {};
    const provenance = estObjet(v.provenance) ? v.provenance : {};
    const unite = typeof v.unite === 'string' && v.unite in METRES_PAR_UNITE ? v.unite as UniteDeCarte : null;
    const valeurLisible = nombreFini(v.valeurDUneCase) && v.valeurDUneCase > 0 && unite !== null;

    const taille = TAILLES.includes(provenance.taille as ProvenanceDeLaTaille)
        ? provenance.taille as ProvenanceDeLaTaille
        : 'a-la-main';
    const valeurDeclaree = VALEURS.includes(provenance.valeur as ProvenanceDeLaValeur)
        ? provenance.valeur as ProvenanceDeLaValeur
        : 'a-la-main';

    return {
        caseEnPixels: v.caseEnPixels,
        decalage: {
            x: nombreFini(decalage.x) ? decalage.x : 0,
            y: nombreFini(decalage.y) ? decalage.y : 0,
        },
        valeurDUneCase: valeurLisible ? v.valeurDUneCase as number : null,
        unite: valeurLisible ? unite : 'm',
        provenance: {
            taille,
            // Une valeur absente ne peut pas se dire « calée » : la provenance suit la donnée.
            valeur: valeurLisible ? (valeurDeclaree === 'inconnue' ? 'a-la-main' : valeurDeclaree) : 'inconnue',
        },
        acceptee: v.acceptee === true,
    };
}
