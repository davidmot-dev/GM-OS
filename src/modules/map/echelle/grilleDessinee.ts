/**
 * **Où tracer les traits de la grille** — chantier « L'échelle des cartes et les portées des
 * pilotes », T13 (C6). La même règle pour la toile du meneur (`MapCanvas`), la carte projetée
 * (`PlayerMapCanvas`) et la grille proposée par-dessus l'image.
 *
 * Avant : un trait toutes les `gridSize` px depuis zéro, et une boucle sans fin pour une taille
 * nulle. Le décalage pose la grille sur celle que l'image porte déjà.
 */

export interface LignesDeLaGrille {
    /** Abscisses des traits verticaux, en pixels de l'image. */
    xs: number[];
    /** Ordonnées des traits horizontaux. */
    ys: number[];
}

function traits(longueur: number, taille: number, decalage: number): number[] {
    const depart = Number.isFinite(decalage) ? ((decalage % taille) + taille) % taille : 0;
    const lus: number[] = [];
    // Par multiplication et non par addition : 70,5 px ne dérive pas au fil de la carte.
    for (let i = 0; ; i++) {
        const p = depart + i * taille;
        if (p > longueur + 1e-9) break;
        lus.push(p);
    }
    return lus;
}

export function lignesDeLaGrille(
    largeur: number,
    hauteur: number,
    taille: number,
    decalage: { x: number; y: number },
): LignesDeLaGrille {
    if (!(Number.isFinite(taille) && taille > 0) || !(largeur > 0) || !(hauteur > 0)) return { xs: [], ys: [] };
    return { xs: traits(largeur, taille, decalage.x), ys: traits(hauteur, taille, decalage.y) };
}

/** Trace la grille sur un contexte 2D déjà préparé (couleur, opacité, épaisseur). */
export function tracerLaGrille(
    ctx: CanvasRenderingContext2D,
    largeur: number,
    hauteur: number,
    taille: number,
    decalage: { x: number; y: number },
): void {
    const { xs, ys } = lignesDeLaGrille(largeur, hauteur, taille, decalage);
    ctx.beginPath();
    for (const x of xs) { ctx.moveTo(x, 0); ctx.lineTo(x, hauteur); }
    for (const y of ys) { ctx.moveTo(0, y); ctx.lineTo(largeur, y); }
    ctx.stroke();
}
