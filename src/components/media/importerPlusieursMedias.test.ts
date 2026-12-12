import { describe, it, expect, vi, beforeEach } from 'vitest';
import { filtreAvecLesCartesVtt, importerPlusieursMedias } from './importerPlusieursMedias';
import type { EchelleDeCarte } from '../../modules/map/echelle/echelle';

/**
 * **Ranger trente fichiers d'un coup, sans que l'un fasse tomber les autres.**
 *
 * Point H8 du § 12c, corrigé le 2026-09-05. Le Media Hub ne lisait que
 * `files?.[0]` : ranger une sonothèque se faisait fichier par fichier.
 */

const fichier = (name: string, size = 100) => ({ name, size }) as File;

beforeEach(() => vi.clearAllMocks());

describe('importer plusieurs fichiers', () => {
    it('les range tous, dans l’ordre', async () => {
        const ajouter = vi.fn(async (_f: File) => {});

        const r = await importerPlusieursMedias(
            [fichier('a.mp3'), fichier('b.mp3'), fichier('c.mp3')],
            { existants: [], ajouter, demanderPourLeDoublon: () => true },
        );

        expect(r.ranges).toBe(3);
        expect(ajouter.mock.calls.map(([f]) => f.name)).toEqual(['a.mp3', 'b.mp3', 'c.mp3']);
    });

    it('ne fait rien sur une sélection vide', async () => {
        const ajouter = vi.fn(async () => {});
        const r = await importerPlusieursMedias([], { existants: [], ajouter, demanderPourLeDoublon: () => true });

        expect(r).toEqual({ ranges: 0, echecs: [], ecartes: 0 });
        expect(ajouter).not.toHaveBeenCalled();
    });
});

describe('un échec n’arrête pas les suivants', () => {
    it('range les autres et nomme celui qui a échoué', async () => {
        const ajouter = vi.fn(async (f: File) => {
            if (f.name === 'casse.mp3') throw new Error('base pleine');
        });

        const r = await importerPlusieursMedias(
            [fichier('a.mp3'), fichier('casse.mp3'), fichier('c.mp3')],
            { existants: [], ajouter, demanderPourLeDoublon: () => true },
        );

        expect(r.ranges).toBe(2);
        expect(r.echecs).toEqual(['casse.mp3']);
    });

    it('survit à un lot entièrement en échec', async () => {
        const ajouter = vi.fn(async () => { throw new Error('non'); });

        const r = await importerPlusieursMedias(
            [fichier('a.mp3'), fichier('b.mp3')],
            { existants: [], ajouter, demanderPourLeDoublon: () => true },
        );

        expect(r.ranges).toBe(0);
        expect(r.echecs).toEqual(['a.mp3', 'b.mp3']);
    });
});

describe('la question du doublon se pose par fichier', () => {
    it('n’en demande que pour ceux qui en sont', async () => {
        const demander = vi.fn(() => true);
        const ajouter = vi.fn(async () => {});

        await importerPlusieursMedias(
            [fichier('deja.mp3', 500), fichier('neuf.mp3', 900)],
            { existants: [{ name: 'deja.mp3', size: 500 }], ajouter, demanderPourLeDoublon: demander },
        );

        expect(demander).toHaveBeenCalledTimes(1);
        expect(demander).toHaveBeenCalledWith('deja.mp3');
    });

    it('un refus ne saute QUE celui-là — le reste entre', async () => {
        const ajouter = vi.fn(async (_f: File) => {});

        const r = await importerPlusieursMedias(
            [fichier('a.mp3'), fichier('deja.mp3', 500), fichier('c.mp3')],
            {
                existants: [{ name: 'deja.mp3', size: 500 }],
                ajouter,
                demanderPourLeDoublon: () => false,
            },
        );

        expect(r.ranges).toBe(2);
        expect(r.ecartes).toBe(1);
        expect(ajouter.mock.calls.map(([f]) => f.name)).toEqual(['a.mp3', 'c.mp3']);
    });

    it('même nom mais taille différente n’est pas un doublon', async () => {
        const demander = vi.fn(() => true);

        await importerPlusieursMedias(
            [fichier('orage.mp3', 900)],
            { existants: [{ name: 'orage.mp3', size: 500 }], ajouter: async () => {}, demanderPourLeDoublon: demander },
        );

        expect(demander).not.toHaveBeenCalled();
    });
});

describe('en série, jamais en parallèle', () => {
    it('n’entame le suivant qu’une fois le précédent rangé', async () => {
        /*
          `addMedia` écrit dans IndexedDB : trente écritures lancées ensemble
          sur une base fraîchement réhydratée sont la course déjà payée ici.
        */
        let enCours = 0;
        let maximum = 0;
        const ajouter = async () => {
            enCours += 1;
            maximum = Math.max(maximum, enCours);
            await Promise.resolve();
            enCours -= 1;
        };

        await importerPlusieursMedias(
            [fichier('a'), fichier('b'), fichier('c'), fichier('d')],
            { existants: [], ajouter, demanderPourLeDoublon: () => true },
        );

        expect(maximum).toBe(1);
    });
});

/*
 * **Une carte Dungeondraft entre comme une image, avec son échelle** — chantier « L'échelle
 * des cartes et les portées des pilotes », T20, critère C19. Le `.dd2vtt` / `.uvtt` est un
 * JSON : l'image en base64 et `resolution.pixels_per_grid`. On range l'image, et l'échelle
 * sous l'identifiant que la médiathèque lui a donné.
 */
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4];

function exportVtt(nom: string, champs: Record<string, unknown> = {}): File {
    const texte = JSON.stringify({
        format: 0.3,
        resolution: { map_origin: { x: 0, y: 0 }, map_size: { x: 30, y: 20 }, pixels_per_grid: 140 },
        image: btoa(String.fromCharCode(...PNG)),
        ...champs,
    });
    return new File([texte], nom, { type: '' });
}

describe('un export pour table virtuelle (C19)', () => {
    it('range l’image, sous le nom de l’export, et pas le JSON', async () => {
        const ajouter = vi.fn(async (_f: File) => 'm-1');

        const r = await importerPlusieursMedias(
            [exportVtt('La taverne 30x20.dd2vtt')],
            { existants: [], ajouter, demanderPourLeDoublon: () => true, rangerLEchelle: () => {} },
        );

        expect(r).toEqual({ ranges: 1, echecs: [], ecartes: 0 });
        const range = ajouter.mock.calls[0][0];
        expect(range.name).toBe('La taverne 30x20.png');
        expect(range.type).toBe('image/png');
        expect(Array.from(new Uint8Array(await range.arrayBuffer()))).toEqual(PNG);
    });

    it('range son échelle sous l’identifiant du média : taille exacte, 5 pieds supposés, acceptée', async () => {
        const rangerLEchelle = vi.fn((_adresse: string, _echelle: EchelleDeCarte) => {});

        await importerPlusieursMedias(
            [exportVtt('crypte.uvtt')],
            { existants: [], ajouter: async () => 'm-42', demanderPourLeDoublon: () => true, rangerLEchelle },
        );

        expect(rangerLEchelle).toHaveBeenCalledTimes(1);
        expect(rangerLEchelle).toHaveBeenCalledWith('m-42', {
            caseEnPixels: 140,
            decalage: { x: 0, y: 0 },
            valeurDUneCase: 5,
            unite: 'pieds',
            provenance: { taille: 'fichier-vtt', valeur: 'convention' },
            acceptee: true,
        });
    });

    it('ne range aucune échelle pour une image ordinaire', async () => {
        const rangerLEchelle = vi.fn();

        await importerPlusieursMedias(
            [fichier('taverne.png')],
            { existants: [], ajouter: async () => 'm-1', demanderPourLeDoublon: () => true, rangerLEchelle },
        );

        expect(rangerLEchelle).not.toHaveBeenCalled();
    });

    it('un export illisible est un échec nommé, et n’arrête pas les suivants', async () => {
        const ajouter = vi.fn(async (_f: File) => 'm-1');
        const rangerLEchelle = vi.fn();

        const r = await importerPlusieursMedias(
            [new File(['pas du json'], 'casse.dd2vtt'), exportVtt('sans-image.dd2vtt', { image: '' }), fichier('b.png')],
            { existants: [], ajouter, demanderPourLeDoublon: () => true, rangerLEchelle },
        );

        expect(r.ranges).toBe(1);
        expect(r.echecs).toEqual(['casse.dd2vtt', 'sans-image.dd2vtt']);
        expect(ajouter.mock.calls.map(([f]) => f.name)).toEqual(['b.png']);
        expect(rangerLEchelle).not.toHaveBeenCalled();
    });

    it('le doublon se juge sur l’image qui entrerait, pas sur l’export', async () => {
        const demander = vi.fn(() => false);
        const ajouter = vi.fn(async () => 'm-1');

        const r = await importerPlusieursMedias(
            [exportVtt('taverne.dd2vtt')],
            { existants: [{ name: 'taverne.png', size: PNG.length }], ajouter, demanderPourLeDoublon: demander, rangerLEchelle: () => {} },
        );

        expect(demander).toHaveBeenCalledWith('taverne.png');
        expect(r).toEqual({ ranges: 0, echecs: [], ecartes: 1 });
        expect(ajouter).not.toHaveBeenCalled();
    });

    it('une image refusée par la base ne range pas d’échelle', async () => {
        const rangerLEchelle = vi.fn();

        const r = await importerPlusieursMedias(
            [exportVtt('taverne.dd2vtt')],
            { existants: [], ajouter: async () => { throw new Error('base pleine'); }, demanderPourLeDoublon: () => true, rangerLEchelle },
        );

        expect(r.echecs).toEqual(['taverne.dd2vtt']);
        expect(rangerLEchelle).not.toHaveBeenCalled();
    });
});

describe('le sélecteur laisse passer les exports VTT là où il prend des images', () => {
    it('ajoute les trois extensions à un filtre qui prend des images', () => {
        expect(filtreAvecLesCartesVtt('image/*')).toBe('image/*,.dd2vtt,.df2vtt,.uvtt');
        expect(filtreAvecLesCartesVtt('image/*,video/*')).toBe('image/*,video/*,.dd2vtt,.df2vtt,.uvtt');
    });

    it('ne touche ni un filtre ouvert à tout, ni un filtre sans images', () => {
        expect(filtreAvecLesCartesVtt('*/*')).toBe('*/*');
        expect(filtreAvecLesCartesVtt('audio/*')).toBe('audio/*');
    });
});
