/**
 * **Lire un export pour table virtuelle** (`.dd2vtt` de Dungeondraft, `.df2vtt` de DungeonFog,
 * `.uvtt` « Universal VTT ») — chantier « L'échelle des cartes et les portées des pilotes »,
 * T5, critère C19 (`documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`).
 *
 * Le fichier est un JSON : `resolution.pixels_per_grid` (la taille exacte d'une case),
 * `resolution.map_size` (la carte en cases), l'image en base64 dans `image`, et des murs, des
 * portes et des lumières que GM-OS ne lit pas. Le format ne dit pas ce que vaut une case : les
 * outils qui l'exportent suivent la convention de 5 pieds, que GM-OS propose donc comme
 * « supposée » (provenance `convention`).
 *
 * Pur : on lui donne le texte du fichier, il rend l'image (ses octets, jamais décodés) et
 * l'échelle, ou rien. L'import dans la médiathèque est T20.
 */
import type { PropositionDuFichierVtt } from './propositionsDEchelle';

export interface ImageDuVtt {
    octets: Uint8Array;
    type: 'image/png' | 'image/webp' | 'image/jpeg';
    extension: 'png' | 'webp' | 'jpg';
}

export interface CarteVttLue {
    image: ImageDuVtt;
    echelle: PropositionDuFichierVtt;
    /** La carte en cases, `null` si le fichier ne le dit pas lisiblement. */
    colonnes: number | null;
    lignes: number | null;
    /** En pixels, déduits des cases : `null` sans elles. */
    largeur: number | null;
    hauteur: number | null;
}

/** La convention des exports VTT : une case vaut 5 pieds. */
const PIEDS_PAR_CASE = 5;

/** Un export pour table virtuelle, à son extension. */
export function estUnFichierVtt(nom: string): boolean {
    return /[^\\/]\.(dd2vtt|df2vtt|uvtt)$/i.test(nom);
}

function estObjet(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function nombrePositif(v: unknown): number | null {
    return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null;
}

/** Les octets d'un base64, avec ou sans en-tête « data: », sauts de ligne compris. */
function decoderLeBase64(texte: string): Uint8Array | null {
    const sansEnTete = texte.replace(/^data:[^,]*,/, '');
    const propre = sansEnTete.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (propre.length === 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(propre)) return null;
    let binaire: string;
    try {
        binaire = atob(propre);
    } catch {
        return null;
    }
    const octets = new Uint8Array(binaire.length);
    for (let i = 0; i < binaire.length; i++) octets[i] = binaire.charCodeAt(i);
    return octets;
}

/** Le genre d'image, à ses premiers octets ; `null` pour ce qui n'est pas une image connue. */
function genreDImage(o: Uint8Array): Omit<ImageDuVtt, 'octets'> | null {
    if (o.length >= 8 && o[0] === 0x89 && o[1] === 0x50 && o[2] === 0x4e && o[3] === 0x47) {
        return { type: 'image/png', extension: 'png' };
    }
    if (o.length >= 12 && o[0] === 0x52 && o[1] === 0x49 && o[2] === 0x46 && o[3] === 0x46
        && o[8] === 0x57 && o[9] === 0x45 && o[10] === 0x42 && o[11] === 0x50) {
        return { type: 'image/webp', extension: 'webp' };
    }
    if (o.length >= 3 && o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff) {
        return { type: 'image/jpeg', extension: 'jpg' };
    }
    return null;
}

/**
 * Lit le texte d'un export VTT. Rend `null` sans taille de case (l'échelle exacte est tout
 * l'intérêt du fichier) ou sans image reconnue (rien à mettre dans la médiathèque). Des
 * dimensions en cases illisibles ne font pas refuser le fichier.
 */
export function lireUnFichierVtt(texte: string): CarteVttLue | null {
    let donnees: unknown;
    try {
        donnees = JSON.parse(texte);
    } catch {
        return null;
    }
    if (!estObjet(donnees) || !estObjet(donnees.resolution)) return null;

    const caseEnPixels = nombrePositif(donnees.resolution.pixels_per_grid);
    if (caseEnPixels === null) return null;
    if (typeof donnees.image !== 'string') return null;
    const octets = decoderLeBase64(donnees.image);
    if (!octets) return null;
    const genre = genreDImage(octets);
    if (!genre) return null;

    const taille = estObjet(donnees.resolution.map_size) ? donnees.resolution.map_size : {};
    const colonnes = nombrePositif(taille.x);
    const lignes = nombrePositif(taille.y);

    return {
        image: { octets, ...genre },
        echelle: {
            caseEnPixels,
            valeurDUneCase: PIEDS_PAR_CASE,
            unite: 'pieds',
            provenanceValeur: 'convention',
        },
        colonnes,
        lignes,
        largeur: colonnes !== null ? colonnes * caseEnPixels : null,
        hauteur: lignes !== null ? lignes * caseEnPixels : null,
    };
}

/**
 * L'image de l'export, en fichier prêt pour la médiathèque : même nom que l'export, extension
 * de l'image (`La taverne 30x20.dd2vtt` → `La taverne 30x20.png`, ce qui garde aussi les cases
 * écrites dans le nom).
 */
export function versUnFichierImage(lue: CarteVttLue, nomDeLExport: string): File {
    const nom = nomDeLExport.split(/[\\/]/).pop() ?? '';
    const base = nom.replace(/\.[^.]*$/, '').trim() || 'carte';
    const octets = new Uint8Array(lue.image.octets);
    return new File([octets], `${base}.${lue.image.extension}`, { type: lue.image.type });
}
