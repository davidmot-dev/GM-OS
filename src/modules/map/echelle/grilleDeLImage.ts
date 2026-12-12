/**
 * Repérer une grille dessinée dans l'image d'une carte : la taille de ses cases et l'endroit
 * où elle commence (spécification du 12/12/2026, C2 —
 * `documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`).
 *
 * Pur, sans canvas : le composant fournit la luminance d'une copie réduite de l'image (une
 * valeur par pixel, ligne après ligne) et le facteur de réduction ; la réponse revient en
 * pixels de l'image d'origine. Ce n'est qu'une proposition : David l'accepte ou la corrige.
 *
 * Le principe, axe par axe :
 *  1. un trait de grille vertical change la luminance au même endroit sur presque toutes les
 *     lignes de l'image. On additionne, colonne par colonne, les écarts de luminance entre
 *     voisins ; les taches de la carte (meubles, rochers) ne tiennent que sur quelques lignes,
 *     et chaque écart est plafonné pour qu'un bord très contrasté ne pèse pas plus qu'un trait ;
 *  2. le profil obtenu se répète à la période de la grille : on la cherche par autocorrélation,
 *     en préférant la plus petite période qui explique les autres (deux cases ressemblent aussi
 *     à une grille) ; on l'affine sur un multiple lointain, pour la précision au dixième ;
 *  3. on replie le profil sur cette période : les traits s'empilent au même endroit, ce qui
 *     donne le décalage ;
 *  4. une grille a ses deux axes, et des cases carrées : un parquet (des traits dans un seul
 *     sens) n'est pas une grille.
 */

export interface GrilleReperee {
    /** La taille d'une case, en pixels de l'image d'origine. */
    caseEnPixels: number;
    /** Le centre du premier trait de chaque axe, entre 0 et la taille d'une case. */
    decalage: { x: number; y: number };
    /** De 0 à 1 : la netteté de la répétition, sur l'axe le moins net. */
    confiance: number;
}

export interface OptionsDuReperage {
    /** Combien de pixels de l'image d'origine pour un pixel du tableau analysé. 1 par défaut. */
    echelle?: number;
    /** Bornes de la case, en pixels de l'image d'origine (mêmes que pour le nom du fichier). */
    caseMin?: number;
    caseMax?: number;
}

const CASE_MIN_PX = 16;
const CASE_MAX_PX = 600;
/** La plus petite période cherchée dans le tableau, quelle que soit la réduction. */
const PERIODE_MIN_ANALYSEE = 6;
/** En deçà, la répétition n'est pas assez nette pour proposer une grille. */
const SEUIL_DE_CONFIANCE = 0.3;
/** Un sous-multiple de la meilleure période est préféré s'il en garde cette part. */
const PART_DU_SOUS_MULTIPLE = 0.7;
/** Écart toléré entre les deux axes : les cases sont carrées. */
const TOLERANCE_CARREE = 0.03;
/** Pas du repliement, en pixels du tableau. */
const PAS_DE_PHASE = 0.25;

interface Axe {
    /** Le profil, débarrassé de ses variations lentes. */
    profil: Float64Array;
    autocorrelation: (decalage: number) => number;
}

/**
 * Le profil d'un axe : pour chaque colonne (ou ligne), la moyenne des écarts de luminance avec
 * la voisine, chaque écart plafonné.
 */
function profils(
    luminance: ArrayLike<number>,
    largeur: number,
    hauteur: number,
    plafond: number,
): { colonnes: Float64Array; lignes: Float64Array } {
    const colonnes = new Float64Array(largeur);
    const lignes = new Float64Array(hauteur);
    for (let y = 0; y < hauteur; y++) {
        const ligne = y * largeur;
        for (let x = 0; x < largeur; x++) {
            const v = luminance[ligne + x];
            if (x > 0) colonnes[x] += Math.min(plafond, Math.abs(v - luminance[ligne + x - 1]));
            if (y > 0) lignes[y] += Math.min(plafond, Math.abs(v - luminance[ligne - largeur + x]));
        }
    }
    for (let x = 0; x < largeur; x++) colonnes[x] /= hauteur;
    for (let y = 0; y < hauteur; y++) lignes[y] /= largeur;
    // Le premier élément n'a pas de voisin : on lui donne la valeur du suivant.
    if (largeur > 1) colonnes[0] = colonnes[1];
    if (hauteur > 1) lignes[0] = lignes[1];
    return { colonnes, lignes };
}

/**
 * Le plafond des écarts : un écart que seuls les bords les plus contrastés dépassent. Lu sur
 * un échantillon, pour ne pas trier un million de valeurs.
 *
 * ⚠️ L'échantillon est tiré au hasard, pas à pas fixe : un pas fixe peut tomber en phase avec
 * la grille (un pixel sur 40 dans une grille de 40) et ne jamais voir un trait. Constaté au
 * premier essai, le 12/12.
 */
function plafondDesEcarts(luminance: ArrayLike<number>, largeur: number, hauteur: number): number {
    const total = largeur * hauteur;
    const taille = Math.min(20000, total);
    const echantillon: number[] = [];
    let graine = 0x9e3779b9;
    for (let n = 0; n < taille; n++) {
        // Générateur congruentiel : reproductible, la même image donne la même proposition.
        graine = (Math.imul(graine, 1664525) + 1013904223) >>> 0;
        const i = graine % total;
        if (i % largeur === 0) continue;
        echantillon.push(Math.abs(luminance[i] - luminance[i - 1]));
    }
    if (echantillon.length === 0) return 0;
    echantillon.sort((a, b) => a - b);
    const quantile = echantillon[Math.floor(echantillon.length * 0.98)];
    // Une image presque unie (des traits fins sur un fond net) : moins de 2 % d'écarts non
    // nuls. Le plus grand écart vu sert alors de plafond.
    return quantile > 0 ? quantile : echantillon[echantillon.length - 1];
}

/** Retire les variations lentes (une moitié de carte plus sombre que l'autre). */
function sansVariationsLentes(profil: Float64Array, rayon: number): Float64Array {
    const n = profil.length;
    const cumul = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) cumul[i + 1] = cumul[i] + profil[i];
    const sortie = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - rayon);
        const b = Math.min(n, i + rayon + 1);
        sortie[i] = profil[i] - (cumul[b] - cumul[a]) / (b - a);
    }
    return sortie;
}

/**
 * Adoucit le profil (noyau binomial, un pixel d'écart type). Une case qui ne tombe pas sur un
 * nombre entier de pixels (89,5 px) décale ses traits fins d'un demi-pixel d'une case à
 * l'autre : sans cet adoucissement, ils ne se superposent plus et la répétition se lit mieux
 * sur deux cases que sur une. Constaté sur 16 grilles tirées au hasard sur 120, le 12/12.
 * Symétrique : le centre des traits ne bouge pas.
 */
function adouci(profil: Float64Array): Float64Array {
    const n = profil.length;
    const noyau = [1, 4, 6, 4, 1];
    const sortie = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        let somme = 0, poids = 0;
        for (let k = -2; k <= 2; k++) {
            const j = i + k;
            if (j < 0 || j >= n) continue;
            somme += profil[j] * noyau[k + 2];
            poids += noyau[k + 2];
        }
        sortie[i] = somme / poids;
    }
    return sortie;
}

function preparerLAxe(brut: Float64Array, periodeMin: number): Axe {
    const profil = adouci(sansVariationsLentes(brut, Math.max(4, Math.round(periodeMin))));
    const n = profil.length;
    const memo = new Map<number, number>();
    const autocorrelation = (decalage: number): number => {
        if (decalage <= 0 || decalage >= n) return 0;
        const deja = memo.get(decalage);
        if (deja !== undefined) return deja;
        let produit = 0, a2 = 0, b2 = 0;
        for (let i = 0; i + decalage < n; i++) {
            const a = profil[i], b = profil[i + decalage];
            produit += a * b; a2 += a * a; b2 += b * b;
        }
        const r = a2 > 0 && b2 > 0 ? produit / Math.sqrt(a2 * b2) : 0;
        memo.set(decalage, r);
        return r;
    };
    return { profil, autocorrelation };
}

/** Le meilleur décalage entier dans [centre − rayon, centre + rayon]. */
function meilleurAutour(axe: Axe, centre: number, rayon: number): { decalage: number; r: number } {
    let meilleur = { decalage: Math.round(centre), r: -Infinity };
    for (let d = Math.floor(centre - rayon); d <= Math.ceil(centre + rayon); d++) {
        const r = axe.autocorrelation(d);
        if (r > meilleur.r) meilleur = { decalage: d, r };
    }
    return meilleur;
}

/**
 * La période d'un axe, au dixième de pixel, et la netteté de sa répétition ; `null` si rien
 * ne se répète dans les bornes.
 */
function periodeDeLAxe(axe: Axe, min: number, max: number): { periode: number; r: number } | null {
    const n = axe.profil.length;
    const haut = Math.min(Math.floor(max), Math.floor(n / 3));
    const bas = Math.max(2, Math.ceil(min));
    if (haut < bas) return null;

    let meilleure = { decalage: 0, r: -Infinity };
    for (let d = bas; d <= haut; d++) {
        const r = axe.autocorrelation(d);
        if (r > meilleure.r) meilleure = { decalage: d, r };
    }
    if (!(meilleure.r > 0)) return null;

    // Deux cases se répètent aussi : on garde la plus petite période qui tient encore.
    let fondamentale = meilleure;
    for (let k = Math.floor(meilleure.decalage / bas); k >= 2; k--) {
        const candidate = meilleurAutour(axe, meilleure.decalage / k, 1);
        if (candidate.decalage >= bas && candidate.r >= PART_DU_SOUS_MULTIPLE * meilleure.r) {
            fondamentale = candidate;
            break;
        }
    }

    // Affiner sur le multiple le plus lointain qui laisse un recouvrement des deux tiers :
    // l'erreur d'un pixel s'y divise par le nombre de cases.
    const approchee = affiner(axe, fondamentale.decalage, 1);
    const multiple = Math.max(1, Math.floor((2 * n) / 3 / approchee));
    const periode = multiple > 1 ? affiner(axe, approchee * multiple, Math.max(2, multiple * 0.6)) / multiple : approchee;
    return { periode, r: fondamentale.r };
}

/** Le sommet de l'autocorrélation près de `centre`, à la parabole près. */
function affiner(axe: Axe, centre: number, rayon: number): number {
    const { decalage } = meilleurAutour(axe, centre, rayon);
    const g = axe.autocorrelation(decalage - 1);
    const m = axe.autocorrelation(decalage);
    const d = axe.autocorrelation(decalage + 1);
    const courbure = g - 2 * m + d;
    if (courbure >= 0) return decalage;
    const glissement = (0.5 * (g - d)) / courbure;
    return decalage + Math.max(-0.5, Math.min(0.5, glissement));
}

/** La valeur du profil à une position non entière, entre ses deux voisins. */
function valeurEntre(profil: Float64Array, position: number): number {
    const i = Math.floor(position);
    if (i < 0 || i + 1 >= profil.length) return 0;
    const t = position - i;
    return profil[i] * (1 - t) + profil[i + 1] * t;
}

/**
 * Le centre des traits, une fois le profil replié sur la période. Chaque trait donne deux
 * écarts (en entrant, en sortant) : on prend le barycentre du pic replié, pas son sommet.
 */
function decalageDeLAxe(profil: Float64Array, periode: number): number {
    const cases = Math.max(1, Math.round(periode / PAS_DE_PHASE));
    const pas = periode / cases;
    const replie = new Float64Array(cases);
    for (let c = 0; c < cases; c++) {
        let somme = 0;
        for (let position = c * pas; position < profil.length - 1; position += periode) {
            somme += valeurEntre(profil, position);
        }
        replie[c] = somme;
    }

    let sommet = 0;
    for (let c = 1; c < cases; c++) if (replie[c] > replie[sommet]) sommet = c;

    // Barycentre de ce qui dépasse la médiane, dans un huitième de case autour du sommet.
    const tries = Array.from(replie).sort((a, b) => a - b);
    const mediane = tries[Math.floor(cases / 2)];
    const rayon = Math.max(1, Math.round(cases / 8));
    let poids = 0, moment = 0;
    for (let k = -rayon; k <= rayon; k++) {
        const c = (((sommet + k) % cases) + cases) % cases;
        const w = Math.max(0, replie[c] - mediane);
        poids += w; moment += w * k;
    }
    const centre = (sommet + (poids > 0 ? moment / poids : 0)) * pas;
    // L'écart entre les colonnes x − 1 et x se place à x − 0,5.
    return (((centre - 0.5) % periode) + periode) % periode;
}

/** La netteté d'une période imposée sur un axe (pour départager deux axes en désaccord). */
function netteteA(axe: Axe, periode: number): number {
    return meilleurAutour(axe, periode, 1).r;
}

export function repererLaGrille(
    luminance: ArrayLike<number>,
    largeur: number,
    hauteur: number,
    options: OptionsDuReperage = {},
): GrilleReperee | null {
    if (!(largeur > 0) || !(hauteur > 0) || luminance.length !== largeur * hauteur) return null;
    const echelle = options.echelle && options.echelle > 0 ? options.echelle : 1;
    const min = Math.max(PERIODE_MIN_ANALYSEE, (options.caseMin ?? CASE_MIN_PX) / echelle);
    const max = (options.caseMax ?? CASE_MAX_PX) / echelle;
    // Trois cases au moins dans chaque sens, sinon rien ne se répète.
    if (largeur < 3 * min || hauteur < 3 * min) return null;

    const plafond = plafondDesEcarts(luminance, largeur, hauteur);
    if (!(plafond > 0)) return null;
    const { colonnes, lignes } = profils(luminance, largeur, hauteur, plafond);
    const axeX = preparerLAxe(colonnes, min);
    const axeY = preparerLAxe(lignes, min);

    const px = periodeDeLAxe(axeX, min, max);
    const py = periodeDeLAxe(axeY, min, max);
    if (!px || !py) return null;

    let periode: number;
    let confiance: number;
    if (Math.abs(px.periode - py.periode) <= TOLERANCE_CARREE * Math.min(px.periode, py.periode)) {
        periode = (px.periode + py.periode) / 2;
        confiance = Math.min(px.r, py.r);
    } else {
        // Les axes ne s'accordent pas (l'un a pu prendre deux cases pour une) : on garde la
        // période de l'un qui se répète aussi nettement sur l'autre, la plus petite d'abord.
        const essais = [px.periode, py.periode]
            .sort((a, b) => a - b)
            .map((p) => ({ p, r: Math.min(netteteA(axeX, p), netteteA(axeY, p)) }))
            .filter((e) => e.r >= SEUIL_DE_CONFIANCE);
        if (essais.length === 0) return null;
        periode = essais[0].p;
        confiance = essais[0].r;
    }
    if (confiance < SEUIL_DE_CONFIANCE) return null;

    const dx = decalageDeLAxe(axeX.profil, periode);
    const dy = decalageDeLAxe(axeY.profil, periode);
    const caseEnPixels = periode * echelle;
    const borne = (v: number) => Math.min(Math.max(0, v * echelle), caseEnPixels - 1e-9);
    return {
        caseEnPixels,
        decalage: { x: borne(dx), y: borne(dy) },
        confiance: Math.min(1, confiance),
    };
}
