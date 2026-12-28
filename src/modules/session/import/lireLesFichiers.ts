import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import type { PageLue } from './construireLesPaquets';
import { enWebp, LARGEUR_DE_CARTE, LARGEUR_DE_VIGNETTE, liberer, reduire, toile } from './rendu';

/**
 * **Du fichier choisi aux pages lues** — repris de `pdf.ts` et `images.ts` de Pioche
 * MJ (registre § 381, T4). Un PDF, une carte par page, ou des images.
 */
export interface PageAffichable extends PageLue {
    vignette: Blob;
}

export interface SuiviDeLecture {
    /** Appelée avant la première page, puis après chacune, avec la page lue. */
    progression?: (faites: number, total: number, page?: PageAffichable) => void;
    /** Interrompt la lecture entre deux pages, par une `AbortError`. */
    signal?: AbortSignal;
}

/** Ce qu'on dit au meneur : `choix`, un PDF seul ou des images ; `lecture`, le fichier ne s'ouvre pas. */
export class FichierRefuse extends Error {
    readonly motif: 'choix' | 'lecture';
    constructor(motif: 'choix' | 'lecture', cause?: unknown) {
        super(motif, { cause });
        this.motif = motif;
    }
}

const estUnPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);

export async function lireLesFichiers(fichiers: File[], suivi: SuiviDeLecture = {}): Promise<PageAffichable[]> {
    const pdfs = fichiers.filter(estUnPdf).length;
    if (fichiers.length === 0 || (pdfs > 0 && fichiers.length > 1)) throw new FichierRefuse('choix');
    try {
        return pdfs ? await lireUnPdf(fichiers[0], suivi) : await lireDesImages(fichiers, suivi);
    } catch (err) {
        suivi.signal?.throwIfAborted();
        throw new FichierRefuse('lecture', err);
    }
}

/** Les morceaux de texte d'une page, en lignes : de haut en bas, puis de gauche à droite. */
export function lignesDeLaPage(morceaux: Pick<TextItem, 'str' | 'transform'>[]): string[] {
    const lignes: { y: number; mots: { x: number; mot: string }[] }[] = [];
    for (const { str, transform } of morceaux) {
        if (!str.trim()) continue;
        const [x, y] = [transform[4] as number, transform[5] as number];
        let ligne = lignes.find(l => Math.abs(l.y - y) < 3);
        if (!ligne) lignes.push(ligne = { y, mots: [] });
        ligne.mots.push({ x, mot: str });
    }
    return lignes
        .sort((a, b) => b.y - a.y)
        .map(l => l.mots.sort((a, b) => a.x - b.x).map(m => m.mot).join(' ').replace(/\s+/g, ' ').trim());
}

/** L'image et la vignette d'une page ; le canevas donné est libéré. */
async function pageDepuis(t: HTMLCanvasElement, page: number, lignes: string[]): Promise<PageAffichable> {
    const petite = reduire(t, LARGEUR_DE_VIGNETTE);
    try {
        return { page, lignes, largeur: t.width, hauteur: t.height, image: await enWebp(t), vignette: await enWebp(petite) };
    } finally {
        liberer(t);
        liberer(petite);
    }
}

async function lireUnPdf(fichier: File, { progression, signal }: SuiviDeLecture): Promise<PageAffichable[]> {
    const pdfjs = await import('pdfjs-dist');
    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
    }
    // `isEvalSupported: false` : un PDF ne fait jamais exécuter de code construit à la volée.
    const chargement = pdfjs.getDocument({ data: new Uint8Array(await fichier.arrayBuffer()), isEvalSupported: false });
    try {
        const document = await chargement.promise;
        const pages: PageAffichable[] = [];
        progression?.(0, document.numPages);
        for (let n = 1; n <= document.numPages; n++) {
            signal?.throwIfAborted();
            const page = await document.getPage(n);
            const viewport = page.getViewport({ scale: LARGEUR_DE_CARTE / page.getViewport({ scale: 1 }).width });
            const t = toile(viewport.width, viewport.height);
            await page.render({ canvas: t, viewport }).promise;
            const { items } = await page.getTextContent();
            pages.push(await pageDepuis(t, n, lignesDeLaPage(items.filter((i): i is TextItem => 'str' in i))));
            page.cleanup();
            progression?.(n, document.numPages, pages.at(-1));
        }
        return pages;
    } finally {
        await chargement.destroy();
    }
}

async function lireDesImages(fichiers: File[], { progression, signal }: SuiviDeLecture): Promise<PageAffichable[]> {
    const pages: PageAffichable[] = [];
    progression?.(0, fichiers.length);
    for (const [i, fichier] of fichiers.entries()) {
        signal?.throwIfAborted();
        const image = await createImageBitmap(fichier);
        const t = reduire(image, LARGEUR_DE_CARTE);
        image.close();
        pages.push(await pageDepuis(t, i + 1, []));
        progression?.(i + 1, fichiers.length, pages.at(-1));
    }
    return pages;
}
