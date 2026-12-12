/**
 * **Ce que Map-OS peut proposer comme échelle**, avant que le meneur la règle.
 *
 * Chantier « L'échelle des cartes et les portées des pilotes », T2 (le nom du
 * fichier) et T4 (le genre de la carte de l'Atlas, l'ordre des sources). Pur :
 * on lui donne ce qu'on sait de la carte, il rend une proposition ou rien.
 *
 * *Une proposition n'est jamais appliquée seule* : elle s'affiche, grille posée
 * sur l'image, et attend l'accord du meneur (critère C5).
 */
import type {
    EchelleDeCarte,
    ProvenanceDeLaTaille,
    ProvenanceDeLaValeur,
    UniteDeCarte,
} from './echelle';
import type { GrilleReperee } from './grilleDeLImage';

export interface DimensionsEnCases { colonnes: number; lignes: number }

export interface PropositionDeTaille {
    caseEnPixels: number;
    provenance: ProvenanceDeLaTaille;
    /** Ce qu'on a lu, tel qu'écrit — pour le dire au meneur (« lu : 30x20 »). */
    lu: string;
}

/*
  **Les bornes d'une case de jeu.** Au-delà de 200 colonnes, un « 1920x1080 » est
  une résolution d'image, pas une carte en cases. Sous 16 px, une case ne se
  verrait pas ; au-dessus de 600 px, deux nombres d'un nom (« lot 2x3 ») tombent
  par hasard sur une image cohérente — 4200 ÷ 3 = 2800 ÷ 2 — sans être une grille.
*/
const COLONNES_MAX = 200;
const CASE_MIN_PX = 16;
const CASE_MAX_PX = 600;
/** Écart toléré entre la case tirée de la largeur et celle tirée de la hauteur. */
const TOLERANCE = 0.02;

/** Le nom au bout d'un chemin ou d'une adresse, sans requête ni encodage. */
function nomSeul(nom: string): string {
    const sansRequete = nom.split(/[?#]/)[0];
    const dernier = sansRequete.split(/[\\/]/).pop() ?? '';
    try {
        return decodeURIComponent(dernier);
    } catch {
        return dernier;
    }
}

/**
 * Les dimensions en cases que le nom annonce (`30x20`, `30 x 20`, `30×20`,
 * `30X20`), dans l'ordre où elles sont écrites. Les résolutions d'image sont
 * écartées. Plusieurs candidats peuvent rester : c'est l'image qui tranche.
 */
export function dimensionsDansLeNom(nom: string): DimensionsEnCases[] {
    const trouvees: DimensionsEnCases[] = [];
    for (const m of nomSeul(nom).matchAll(/(?<![\d.])(\d{1,4})\s*[x×]\s*(\d{1,4})(?!\d)/gi)) {
        const colonnes = Number(m[1]);
        const lignes = Number(m[2]);
        if (colonnes >= 1 && lignes >= 1 && colonnes <= COLONNES_MAX && lignes <= COLONNES_MAX) {
            trouvees.push({ colonnes, lignes });
        }
    }
    return trouvees;
}

function caseAcceptable(px: number): boolean {
    return px >= CASE_MIN_PX && px <= CASE_MAX_PX;
}

/** La case que donnent ces dimensions, si la largeur et la hauteur concordent. */
function caseConcordante(colonnes: number, lignes: number, largeur: number, hauteur: number): number | null {
    const parLaLargeur = largeur / colonnes;
    if (!caseAcceptable(parLaLargeur)) return null;
    if (!(hauteur > 0)) return parLaLargeur;
    const parLaHauteur = hauteur / lignes;
    return Math.abs(parLaLargeur - parLaHauteur) / parLaLargeur <= TOLERANCE ? parLaLargeur : null;
}

/**
 * La taille de case que le nom du fichier permet de proposer (critère C1).
 *
 * @param largeur largeur de l'image en pixels (0 si inconnue)
 * @param hauteur hauteur de l'image en pixels (0 si inconnue : la largeur suffit)
 *
 * Les cases du nom passent avant les ppi : elles se vérifient contre l'image,
 * les ppi non. Un nom écrit dans l'autre sens que l'image (« 20x30 » sur un
 * paysage) se lit dans les deux sens, mais seulement quand la hauteur est connue —
 * sans elle, rien ne dit quel sens est le bon.
 */
export function propositionParLeNom(nom: string, largeur: number, hauteur: number): PropositionDeTaille | null {
    if (largeur > 0) {
        for (const { colonnes, lignes } of dimensionsDansLeNom(nom)) {
            const lu = `${colonnes}x${lignes}`;
            const dansLeSens = caseConcordante(colonnes, lignes, largeur, hauteur);
            if (dansLeSens !== null) return { caseEnPixels: dansLeSens, provenance: 'nom-du-fichier', lu };
            if (hauteur > 0) {
                const aLEnvers = caseConcordante(lignes, colonnes, largeur, hauteur);
                if (aLEnvers !== null) return { caseEnPixels: aLEnvers, provenance: 'nom-du-fichier', lu };
            }
        }
    }

    /*
      « 140ppi » : dans les outils de table virtuelle, un pouce vaut une case. Les
      vendeurs de cartes l'écrivent dans le nom pour dire la taille de la grille.
    */
    const ppi = nomSeul(nom).match(/(?<!\d)(\d{2,4})\s*ppi(?![a-z])/i);
    if (ppi) {
        const px = Number(ppi[1]);
        if (caseAcceptable(px)) return { caseEnPixels: px, provenance: 'nom-du-fichier', lu: `${px}ppi` };
    }
    return null;
}

/*
  **La valeur d'une case selon le genre de la carte** (décision du 12/12, C4). Ce
  n'est qu'une supposition : une ville peut être dessinée à 5 m la case. Elle
  s'affiche donc « environ » (provenance `genre`) tant que le meneur ne l'a pas
  calée.
*/
const VALEURS_PAR_GENRE: Record<string, { valeurDUneCase: number; unite: UniteDeCarte }> = {
    battlemap: { valeurDUneCase: 1.5, unite: 'm' },
    dungeon: { valeurDUneCase: 1.5, unite: 'm' },
    city: { valeurDUneCase: 10, unite: 'm' },
    region: { valeurDUneCase: 1, unite: 'km' },
    'world-map': { valeurDUneCase: 50, unite: 'km' },
};

/**
 * La valeur supposée d'une case pour un genre de carte de l'Atlas (`AtlasMap.type`).
 * Un genre inconnu ou absent — un export ancien — ne donne rien.
 */
export function valeurParLeGenre(
    genre: string | null | undefined,
): { valeurDUneCase: number; unite: UniteDeCarte } | null {
    if (!genre || !Object.prototype.hasOwnProperty.call(VALEURS_PAR_GENRE, genre)) return null;
    return { ...VALEURS_PAR_GENRE[genre] };
}

/** Ce qu'un fichier `.dd2vtt` / `.uvtt` dit de sa grille (lu en T5). */
export interface PropositionDuFichierVtt {
    caseEnPixels: number;
    valeurDUneCase: number | null;
    unite: UniteDeCarte;
    provenanceValeur: ProvenanceDeLaValeur;
}

export interface SourcesDEchelle {
    /** L'échelle déjà rangée pour cette carte, acceptée ou non. */
    existante?: EchelleDeCarte | null;
    fichierVtt?: PropositionDuFichierVtt | null;
    nom?: PropositionDeTaille | null;
    /** Absente pour une carte vidéo : on n'en lit pas l'image. */
    grille?: GrilleReperee | null;
    /** Le genre de la carte de l'Atlas, quand elle vient de l'Atlas. */
    genre?: string | null;
}

/** Ce que le meneur a posé lui-même : aucune proposition ne le remplace. */
const TAILLES_DU_MENEUR: ReadonlySet<ProvenanceDeLaTaille> = new Set(['calee', 'a-la-main']);
const VALEURS_DU_MENEUR: ReadonlySet<ProvenanceDeLaValeur> = new Set(['calee', 'a-la-main']);

function concordent(a: number, b: number): boolean {
    return Math.abs(a - b) / Math.max(a, b) <= TOLERANCE;
}

function memeEchelle(a: EchelleDeCarte, b: EchelleDeCarte): boolean {
    return a.caseEnPixels === b.caseEnPixels
        && a.decalage.x === b.decalage.x
        && a.decalage.y === b.decalage.y
        && a.valeurDUneCase === b.valeurDUneCase
        && a.unite === b.unite
        && a.provenance.taille === b.provenance.taille
        && a.provenance.valeur === b.provenance.valeur;
}

/**
 * **L'échelle à proposer pour une carte**, d'après tout ce qu'on en sait (C4, et
 * l'ordre décidé le 12/12).
 *
 * La taille de case et la valeur d'une case se choisissent chacune de leur côté :
 *  - la taille : celle que le meneur a calée ou réglée, puis le fichier VTT, le
 *    nom du fichier, la grille repérée dans l'image, et enfin la taille déjà rangée
 *    (un ancien preset) ;
 *  - la valeur : celle du meneur, puis celle du fichier VTT, celle du genre de la
 *    carte, et enfin la valeur déjà rangée.
 *
 * Le décalage suit la taille : celui du meneur avec sa taille, zéro pour un fichier
 * VTT, celui de la grille repérée quand elle concorde avec la taille retenue.
 *
 * Rend `null` sans aucune taille (le genre seul ne dit pas combien de pixels fait
 * une case), et **l'échelle existante elle-même** quand rien ne change — acceptée,
 * elle le reste. Toute autre réponse est une proposition, `acceptee: false`.
 */
export function composerLaProposition(sources: SourcesDEchelle): EchelleDeCarte | null {
    const { existante, fichierVtt, nom, grille } = sources;
    const grilleUtile = grille && grille.caseEnPixels > 0 ? grille : null;

    let taille: { caseEnPixels: number; decalage: { x: number; y: number }; provenance: ProvenanceDeLaTaille } | null = null;
    if (existante && TAILLES_DU_MENEUR.has(existante.provenance.taille)) {
        taille = { caseEnPixels: existante.caseEnPixels, decalage: { ...existante.decalage }, provenance: existante.provenance.taille };
    } else if (fichierVtt && fichierVtt.caseEnPixels > 0) {
        taille = { caseEnPixels: fichierVtt.caseEnPixels, decalage: { x: 0, y: 0 }, provenance: 'fichier-vtt' };
    } else if (nom && nom.caseEnPixels > 0) {
        const decalage = grilleUtile && concordent(grilleUtile.caseEnPixels, nom.caseEnPixels)
            ? { ...grilleUtile.decalage }
            : { x: 0, y: 0 };
        taille = { caseEnPixels: nom.caseEnPixels, decalage, provenance: nom.provenance };
    } else if (grilleUtile) {
        taille = { caseEnPixels: grilleUtile.caseEnPixels, decalage: { ...grilleUtile.decalage }, provenance: 'grille-reperee' };
    } else if (existante) {
        taille = { caseEnPixels: existante.caseEnPixels, decalage: { ...existante.decalage }, provenance: existante.provenance.taille };
    }
    if (!taille) return null;

    let valeur: { valeurDUneCase: number | null; unite: UniteDeCarte; provenance: ProvenanceDeLaValeur };
    const parLeGenre = valeurParLeGenre(sources.genre);
    if (existante && VALEURS_DU_MENEUR.has(existante.provenance.valeur)) {
        valeur = { valeurDUneCase: existante.valeurDUneCase, unite: existante.unite, provenance: existante.provenance.valeur };
    } else if (fichierVtt && fichierVtt.valeurDUneCase !== null && fichierVtt.valeurDUneCase > 0) {
        valeur = { valeurDUneCase: fichierVtt.valeurDUneCase, unite: fichierVtt.unite, provenance: fichierVtt.provenanceValeur };
    } else if (parLeGenre) {
        valeur = { ...parLeGenre, provenance: 'genre' };
    } else if (existante) {
        valeur = { valeurDUneCase: existante.valeurDUneCase, unite: existante.unite, provenance: existante.provenance.valeur };
    } else {
        valeur = { valeurDUneCase: null, unite: 'm', provenance: 'inconnue' };
    }

    const proposition: EchelleDeCarte = {
        caseEnPixels: taille.caseEnPixels,
        decalage: taille.decalage,
        valeurDUneCase: valeur.valeurDUneCase,
        unite: valeur.unite,
        provenance: { taille: taille.provenance, valeur: valeur.provenance },
        acceptee: false,
    };
    return existante && memeEchelle(existante, proposition) ? existante : proposition;
}
