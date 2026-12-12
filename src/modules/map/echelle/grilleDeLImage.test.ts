import { describe, expect, it } from 'vitest';
import { repererLaGrille } from './grilleDeLImage';

/*
 * Les images d'essai sont fabriquées ici, pixel par pixel : une luminance entre 0 et 1, une
 * grille de période et de décalage connus, et ce qui rend une vraie carte difficile — du
 * bruit, des taches (meubles, rochers, ombres), des traits en pointillé.
 */

/** Hasard reproductible : le même essai voit toujours la même image. */
function hasard(graine: number): () => number {
    let a = graine >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

interface Fabrication {
    largeur: number;
    hauteur: number;
    /** Sans période : pas de grille. */
    periode?: number;
    decalage?: { x: number; y: number };
    epaisseur?: number;
    fond?: number;
    /** Luminance du trait ; plus sombre que le fond par défaut. */
    trait?: number;
    bruit?: number;
    taches?: number;
    /** Le trait n'est dessiné qu'un pixel sur deux fois `pointille`. */
    pointille?: number;
    /** Ne dessine que les traits verticaux (un parquet, pas une grille). */
    verticalesSeules?: boolean;
    graine?: number;
}

function fabriquer(f: Fabrication): Float32Array {
    const { largeur: w, hauteur: h } = f;
    const fond = f.fond ?? 0.65;
    const trait = f.trait ?? 0.3;
    const epaisseur = f.epaisseur ?? 1;
    const tirer = hasard(f.graine ?? 7);
    const image = new Float32Array(w * h).fill(fond);

    for (let n = 0; n < (f.taches ?? 0); n++) {
        const tw = 10 + Math.floor(tirer() * 120);
        const th = 10 + Math.floor(tirer() * 120);
        const x0 = Math.floor(tirer() * w);
        const y0 = Math.floor(tirer() * h);
        const valeur = tirer();
        for (let y = y0; y < Math.min(h, y0 + th); y++) {
            for (let x = x0; x < Math.min(w, x0 + tw); x++) image[y * w + x] = valeur;
        }
    }

    const surUnTrait = (position: number, decalage: number, periode: number): boolean => {
        const phase = (((position - decalage) % periode) + periode) % periode;
        return phase < epaisseur;
    };
    const visible = (le_long: number): boolean =>
        !f.pointille || Math.floor(le_long / f.pointille) % 2 === 0;

    if (f.periode) {
        const p = f.periode;
        const d = f.decalage ?? { x: 0, y: 0 };
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const verticale = surUnTrait(x, d.x, p) && visible(y);
                const horizontale = !f.verticalesSeules && surUnTrait(y, d.y, p) && visible(x);
                if (verticale || horizontale) image[y * w + x] = trait;
            }
        }
    }

    if (f.bruit) {
        for (let i = 0; i < image.length; i++) {
            const gauss = Math.sqrt(-2 * Math.log(1 - tirer())) * Math.cos(2 * Math.PI * tirer());
            image[i] = Math.min(1, Math.max(0, image[i] + gauss * f.bruit));
        }
    }
    return image;
}

/** Écart entre deux décalages, en tenant compte qu'une grille se répète. */
function ecartCirculaire(a: number, b: number, periode: number): number {
    const d = Math.abs((((a - b) % periode) + periode) % periode);
    return Math.min(d, periode - d);
}

/** Le centre du trait dessiné, là où la grille de GM-OS doit poser sa ligne. */
function centreDuTrait(decalage: number, epaisseur: number): number {
    return decalage + (epaisseur - 1) / 2;
}

function attendreLaGrille(
    image: Float32Array,
    largeur: number,
    hauteur: number,
    attendu: { periode: number; decalage: { x: number; y: number }; epaisseur?: number },
    echelle = 1,
) {
    const r = repererLaGrille(image, largeur, hauteur, { echelle });
    expect(r, 'une grille devait être trouvée').not.toBeNull();
    if (!r) return;
    const ep = attendu.epaisseur ?? 1;
    const periode = attendu.periode * echelle;
    // La taille se cumule sur toute la carte : elle doit être juste à un demi-pixel près
    // de l'image analysée, sans quoi la grille dérive de plusieurs pixels au bout de 30 cases.
    expect(Math.abs(r.caseEnPixels - periode)).toBeLessThanOrEqual(0.5 * echelle);
    expect(ecartCirculaire(r.decalage.x, centreDuTrait(attendu.decalage.x, ep) * echelle, periode))
        .toBeLessThanOrEqual(2 * echelle);
    expect(ecartCirculaire(r.decalage.y, centreDuTrait(attendu.decalage.y, ep) * echelle, periode))
        .toBeLessThanOrEqual(2 * echelle);
    expect(r.decalage.x).toBeGreaterThanOrEqual(0);
    expect(r.decalage.x).toBeLessThan(r.caseEnPixels);
    expect(r.decalage.y).toBeGreaterThanOrEqual(0);
    expect(r.decalage.y).toBeLessThan(r.caseEnPixels);
    expect(r.confiance).toBeGreaterThan(0);
    expect(r.confiance).toBeLessThanOrEqual(1);
}

describe('repererLaGrille — une grille nette', () => {
    it('trouve une case de 50 px qui commence au bord', () => {
        const image = fabriquer({ largeur: 600, hauteur: 400, periode: 50 });
        attendreLaGrille(image, 600, 400, { periode: 50, decalage: { x: 0, y: 0 } });
    });

    it.each([
        { periode: 40, decalage: { x: 13, y: 27 }, epaisseur: 1 },
        { periode: 73, decalage: { x: 50, y: 5 }, epaisseur: 2 },
        { periode: 100, decalage: { x: 99, y: 61 }, epaisseur: 3 },
        { periode: 150, decalage: { x: 31, y: 140 }, epaisseur: 2 },
    ])('trouve une case de $periode px décalée de ($decalage.x, $decalage.y)', (cas) => {
        const image = fabriquer({ largeur: 1000, hauteur: 800, ...cas });
        attendreLaGrille(image, 1000, 800, cas);
    });

    it('ne prend pas deux cases pour une quand la case ne tombe pas sur un pixel entier', () => {
        // 89,49 px : les traits fins glissent d'un demi-pixel d'une case à l'autre, et la
        // répétition se lisait mieux sur deux cases (179 px). Vu sur une sonde, le 12/12.
        const cas = { periode: 89.49, decalage: { x: 20.3, y: 60.7 }, epaisseur: 2 };
        const image = fabriquer({
            largeur: 1000, hauteur: 800, ...cas, bruit: 0.07, taches: 19, graine: 2,
        });
        attendreLaGrille(image, 1000, 800, cas);
    });

    it('lit des traits clairs sur un fond sombre', () => {
        const cas = { periode: 64, decalage: { x: 20, y: 44 } };
        const image = fabriquer({ largeur: 800, hauteur: 600, fond: 0.15, trait: 0.8, ...cas });
        attendreLaGrille(image, 800, 600, cas);
    });
});

describe('repererLaGrille — une vraie carte est sale', () => {
    it('voit la grille sous du bruit et des taches', () => {
        const cas = { periode: 70, decalage: { x: 33, y: 9 }, epaisseur: 2 };
        const image = fabriquer({
            largeur: 1000, hauteur: 800, ...cas,
            fond: 0.55, trait: 0.35, bruit: 0.12, taches: 60, graine: 11,
        });
        attendreLaGrille(image, 1000, 800, cas);
    });

    it('voit une grille en pointillé', () => {
        const cas = { periode: 56, decalage: { x: 40, y: 17 } };
        const image = fabriquer({
            largeur: 900, hauteur: 700, ...cas, pointille: 4, bruit: 0.05, taches: 25, graine: 3,
        });
        attendreLaGrille(image, 900, 700, cas);
    });

    it('rend la taille et le décalage en pixels de l’image d’origine, depuis une copie réduite', () => {
        // Une carte de 4000 px analysée sur une copie de 1000 px : la case de 140 px y en fait 35.
        const cas = { periode: 35, decalage: { x: 12, y: 30 } };
        const image = fabriquer({ largeur: 1000, hauteur: 700, ...cas, bruit: 0.04 });
        attendreLaGrille(image, 1000, 700, cas, 4);
    });
});

describe('repererLaGrille — ne rien inventer', () => {
    it('ne voit pas de grille dans une carte sans grille', () => {
        const image = fabriquer({ largeur: 1000, hauteur: 800, bruit: 0.1, taches: 80, graine: 5 });
        expect(repererLaGrille(image, 1000, 800)).toBeNull();
    });

    it('ne voit pas de grille dans une image unie', () => {
        const image = fabriquer({ largeur: 500, hauteur: 500 });
        expect(repererLaGrille(image, 500, 500)).toBeNull();
    });

    it('ne prend pas un parquet (des traits dans un seul sens) pour une grille', () => {
        const image = fabriquer({
            largeur: 800, hauteur: 600, periode: 45, verticalesSeules: true, bruit: 0.05,
        });
        expect(repererLaGrille(image, 800, 600)).toBeNull();
    });

    it('ne cherche pas dans une image trop petite pour contenir trois cases', () => {
        const image = fabriquer({ largeur: 40, hauteur: 40, periode: 20 });
        expect(repererLaGrille(image, 40, 40)).toBeNull();
    });

    it('refuse un tableau qui ne correspond pas aux dimensions annoncées', () => {
        expect(repererLaGrille(new Float32Array(10), 600, 400)).toBeNull();
        expect(repererLaGrille(new Float32Array(0), 0, 0)).toBeNull();
    });
});
