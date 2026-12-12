/**
 * **Lire l'image d'une carte** pour lui proposer une échelle : ses dimensions, et la grille
 * qu'elle porte peut-être (T12 du chantier des échelles, à partir de `repererLaGrille`, T3).
 *
 * Le repérage travaille sur une copie réduite (au plus `COTE_ANALYSE` pixels de côté) : il
 * rend des pixels de l'image d'origine. Une image qu'on ne peut pas lire (vidéo, image d'un
 * autre site sans en-têtes CORS, canvas absent) donne ses dimensions sans grille, ou rien.
 */

import { repererLaGrille, type GrilleReperee } from './grilleDeLImage';

export interface ImageDeLaCarte {
    largeur: number;
    hauteur: number;
    grille: GrilleReperee | null;
}

const COTE_ANALYSE = 1600;

function chargerLImage(adresse: string): Promise<HTMLImageElement | null> {
    return new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = adresse;
    });
}

function grilleDe(img: HTMLImageElement, largeur: number, hauteur: number): GrilleReperee | null {
    try {
        const reduction = Math.max(1, Math.max(largeur, hauteur) / COTE_ANALYSE);
        const l = Math.max(1, Math.round(largeur / reduction));
        const h = Math.max(1, Math.round(hauteur / reduction));
        const canvas = document.createElement('canvas');
        canvas.width = l;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return null;
        ctx.drawImage(img, 0, 0, l, h);
        const { data } = ctx.getImageData(0, 0, l, h);
        const luminance = new Float32Array(l * h);
        for (let i = 0, p = 0; i < luminance.length; i++, p += 4) {
            luminance[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
        }
        return repererLaGrille(luminance, l, h, { echelle: largeur / l });
    } catch {
        // Une image « teintée » (autre origine) refuse `getImageData` : pas de grille, pas d'erreur.
        return null;
    }
}

export async function lireLImageDeLaCarte(adresse: string): Promise<ImageDeLaCarte | null> {
    const img = await chargerLImage(adresse);
    if (!img) return null;
    const largeur = img.naturalWidth || img.width;
    const hauteur = img.naturalHeight || img.height;
    if (!(largeur > 0) || !(hauteur > 0)) return null;
    return { largeur, hauteur, grille: grilleDe(img, largeur, hauteur) };
}
