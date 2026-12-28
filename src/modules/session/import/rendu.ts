import type { CardFormat, CardOrientation } from '../../../types/deck.types';

/** Les canevas de l'import — repris de `rendu.ts` de Pioche MJ (registre § 381, T4). */
export const LARGEUR_DE_CARTE = 1000;
export const LARGEUR_DE_VIGNETTE = 240;

export function toile(largeur: number, hauteur: number): HTMLCanvasElement {
    const t = document.createElement('canvas');
    t.width = Math.round(largeur);
    t.height = Math.round(hauteur);
    return t;
}

export function enWebp(t: HTMLCanvasElement): Promise<Blob> {
    return new Promise((rendre, refuser) => t.toBlob(
        // Sans encodeur WebP, le navigateur rend un PNG sans le dire.
        b => b?.type === 'image/webp' ? rendre(b) : refuser(new Error('Image WebP impossible à produire.')),
        'image/webp', 0.85,
    ));
}

/** Copie à la largeur donnée ; une image plus petite garde sa taille. */
export function reduire(source: HTMLCanvasElement | ImageBitmap, largeur: number): HTMLCanvasElement {
    const l = Math.min(largeur, source.width);
    const copie = toile(l, source.height * l / source.width);
    const dessin = copie.getContext('2d')!;
    dessin.imageSmoothingQuality = 'high';
    dessin.drawImage(source, 0, 0, copie.width, copie.height);
    return copie;
}

/** Rend la mémoire tout de suite : deux cents pages n'attendent pas le ramasse-miettes. */
export function liberer(t: HTMLCanvasElement): void {
    t.width = 0;
    t.height = 0;
}

/** Le dos d'un paquet importé sans dos : un cadre et un losange, rien à lire. */
export async function dosNeutre(format: CardFormat, orientation: CardOrientation): Promise<Blob> {
    const long = Math.round(LARGEUR_DE_CARTE * (format === 'poker' ? 3.5 / 2.5 : 4.75 / 2.75));
    const t = orientation === 'portrait' ? toile(LARGEUR_DE_CARTE, long) : toile(long, LARGEUR_DE_CARTE);
    const dessin = t.getContext('2d')!;
    dessin.fillStyle = '#17202b';
    dessin.fillRect(0, 0, t.width, t.height);
    dessin.strokeStyle = '#b08d4a';
    dessin.lineWidth = 12;
    dessin.strokeRect(50, 50, t.width - 100, t.height - 100);
    dessin.lineWidth = 4;
    dessin.strokeRect(80, 80, t.width - 160, t.height - 160);
    const [cx, cy] = [t.width / 2, t.height / 2];
    for (const rayon of [220, 150]) {
        dessin.beginPath();
        dessin.moveTo(cx, cy - rayon);
        dessin.lineTo(cx + rayon, cy);
        dessin.lineTo(cx, cy + rayon);
        dessin.lineTo(cx - rayon, cy);
        dessin.closePath();
        dessin.stroke();
    }
    const image = await enWebp(t);
    liberer(t);
    return image;
}
