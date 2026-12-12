import { describe, expect, it } from 'vitest';
import { estUnFichierVtt, lireUnFichierVtt, versUnFichierImage } from './fichierVtt';
import { composerLaProposition } from './propositionsDEchelle';

/*
 * Les fichiers d'essai sont fabriqués ici, au format Universal VTT (Dungeondraft, DungeonFog,
 * Arkenforge) : un JSON avec `resolution` et l'image en base64. L'image n'est jamais décodée :
 * seuls ses premiers octets disent si c'est un PNG, un WebP ou un JPEG.
 */

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4];
const WEBP = [0x52, 0x49, 0x46, 0x46, 0x10, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 9, 9];
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 7, 7];

function base64(octets: number[]): string {
    return btoa(String.fromCharCode(...octets));
}

function fabriquer(champs: Record<string, unknown> = {}): string {
    return JSON.stringify({
        format: 0.3,
        resolution: {
            map_origin: { x: 0, y: 0 },
            map_size: { x: 30, y: 20 },
            pixels_per_grid: 256,
        },
        line_of_sight: [],
        portals: [],
        lights: [],
        image: base64(PNG),
        ...champs,
    });
}

describe('estUnFichierVtt', () => {
    it('reconnaît les extensions des exports pour table virtuelle', () => {
        expect(estUnFichierVtt('taverne.dd2vtt')).toBe(true);
        expect(estUnFichierVtt('Crypte.UVTT')).toBe(true);
        expect(estUnFichierVtt('C:\\Cartes\\port.df2vtt')).toBe(true);
        expect(estUnFichierVtt('taverne.png')).toBe(false);
        expect(estUnFichierVtt('dd2vtt')).toBe(false);
        expect(estUnFichierVtt('')).toBe(false);
    });
});

describe('lireUnFichierVtt', () => {
    it('lit la taille de case, les dimensions et l’image d’un export Dungeondraft', () => {
        const lue = lireUnFichierVtt(fabriquer());
        expect(lue).not.toBeNull();
        expect(lue!.colonnes).toBe(30);
        expect(lue!.lignes).toBe(20);
        expect(lue!.largeur).toBe(7680);
        expect(lue!.hauteur).toBe(5120);
        expect(lue!.image.type).toBe('image/png');
        expect(lue!.image.extension).toBe('png');
        expect(Array.from(lue!.image.octets)).toEqual(PNG);
    });

    it('propose 1 case = 5 pieds, par convention, donc supposée', () => {
        expect(lireUnFichierVtt(fabriquer())!.echelle).toEqual({
            caseEnPixels: 256,
            valeurDUneCase: 5,
            unite: 'pieds',
            provenanceValeur: 'convention',
        });
    });

    it('donne de quoi composer une proposition, avant le nom et la grille', () => {
        const lue = lireUnFichierVtt(fabriquer())!;
        expect(composerLaProposition({ fichierVtt: lue.echelle, genre: 'city' })).toMatchObject({
            caseEnPixels: 256,
            decalage: { x: 0, y: 0 },
            valeurDUneCase: 5,
            unite: 'pieds',
            provenance: { taille: 'fichier-vtt', valeur: 'convention' },
            acceptee: false,
        });
    });

    it('reconnaît une image WebP ou JPEG, et une image écrite en adresse « data: »', () => {
        expect(lireUnFichierVtt(fabriquer({ image: base64(WEBP) }))!.image).toMatchObject({
            type: 'image/webp', extension: 'webp',
        });
        expect(lireUnFichierVtt(fabriquer({ image: base64(JPEG) }))!.image).toMatchObject({
            type: 'image/jpeg', extension: 'jpg',
        });
        const enData = lireUnFichierVtt(fabriquer({ image: `data:image/png;base64,${base64(PNG)}` }));
        expect(Array.from(enData!.image.octets)).toEqual(PNG);
    });

    it('tolère des sauts de ligne dans le base64', () => {
        const b = base64(PNG);
        const lue = lireUnFichierVtt(fabriquer({ image: `${b.slice(0, 6)}\r\n${b.slice(6)}` }));
        expect(Array.from(lue!.image.octets)).toEqual(PNG);
    });

    it('lit le fichier sans ses dimensions en cases, qui ne sont pas indispensables', () => {
        const lue = lireUnFichierVtt(fabriquer({ resolution: { pixels_per_grid: 140 } }));
        expect(lue!.echelle.caseEnPixels).toBe(140);
        expect(lue!.colonnes).toBeNull();
        expect(lue!.lignes).toBeNull();
        expect(lue!.largeur).toBeNull();
        expect(lue!.hauteur).toBeNull();
    });

    it('refuse ce qui n’est pas un export lisible', () => {
        expect(lireUnFichierVtt('pas du JSON')).toBeNull();
        expect(lireUnFichierVtt('null')).toBeNull();
        expect(lireUnFichierVtt('[]')).toBeNull();
        // Sans taille de case, l'échelle exacte était tout l'intérêt du fichier.
        expect(lireUnFichierVtt(fabriquer({ resolution: { map_size: { x: 30, y: 20 } } }))).toBeNull();
        expect(lireUnFichierVtt(fabriquer({ resolution: { pixels_per_grid: 0 } }))).toBeNull();
        expect(lireUnFichierVtt(fabriquer({ resolution: { pixels_per_grid: -70 } }))).toBeNull();
        expect(lireUnFichierVtt(fabriquer({ resolution: { pixels_per_grid: '256' } }))).toBeNull();
        expect(lireUnFichierVtt(fabriquer({ resolution: null }))).toBeNull();
        // Sans image, il n'y a rien à mettre dans la médiathèque.
        expect(lireUnFichierVtt(fabriquer({ image: undefined }))).toBeNull();
        expect(lireUnFichierVtt(fabriquer({ image: '' }))).toBeNull();
        expect(lireUnFichierVtt(fabriquer({ image: 'ceci n’est pas du base64 !' }))).toBeNull();
        expect(lireUnFichierVtt(fabriquer({ image: base64([1, 2, 3, 4, 5, 6, 7, 8]) }))).toBeNull();
    });

    it('ignore des dimensions en cases illisibles sans refuser le fichier', () => {
        const lue = lireUnFichierVtt(fabriquer({
            resolution: { pixels_per_grid: 100, map_size: { x: 'trente', y: -2 } },
        }));
        expect(lue!.colonnes).toBeNull();
        expect(lue!.lignes).toBeNull();
    });
});

describe('versUnFichierImage', () => {
    it('donne un fichier image nommé comme l’export, prêt pour la médiathèque', async () => {
        const lue = lireUnFichierVtt(fabriquer())!;
        const fichier = versUnFichierImage(lue, 'C:\\Cartes\\La taverne 30x20.dd2vtt');
        expect(fichier.name).toBe('La taverne 30x20.png');
        expect(fichier.type).toBe('image/png');
        expect(fichier.size).toBe(PNG.length);
        expect(Array.from(new Uint8Array(await fichier.arrayBuffer()))).toEqual(PNG);
    });

    it('nomme « carte » un export sans nom', () => {
        const lue = lireUnFichierVtt(fabriquer({ image: base64(WEBP) }))!;
        expect(versUnFichierImage(lue, '.uvtt').name).toBe('carte.webp');
    });
});
