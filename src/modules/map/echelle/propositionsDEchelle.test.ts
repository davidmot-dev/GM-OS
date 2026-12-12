import { describe, it, expect } from 'vitest';
import {
    composerLaProposition,
    dimensionsDansLeNom,
    propositionParLeNom,
    valeurParLeGenre,
} from './propositionsDEchelle';
import { echelleDUnAncienPreset, type EchelleDeCarte } from './echelle';

describe('Les dimensions en cases écrites dans le nom', () => {
    it('lit les écritures courantes des cartes du commerce', () => {
        expect(dimensionsDansLeNom('taverne_30x20.jpg')).toEqual([{ colonnes: 30, lignes: 20 }]);
        expect(dimensionsDansLeNom('crypte 24x18.png')).toEqual([{ colonnes: 24, lignes: 18 }]);
        expect(dimensionsDansLeNom('Forest Road [40 x 30] gridless.webp')).toEqual([{ colonnes: 40, lignes: 30 }]);
        expect(dimensionsDansLeNom('ruines-22×16')).toEqual([{ colonnes: 22, lignes: 16 }]);
        expect(dimensionsDansLeNom('Cave_32X24_day')).toEqual([{ colonnes: 32, lignes: 24 }]);
    });

    it("ne prend pas une résolution d'image pour une taille en cases", () => {
        expect(dimensionsDansLeNom('map_1920x1080.jpg')).toEqual([]);
        expect(dimensionsDansLeNom('village 4096x4096')).toEqual([]);
    });

    it('ne lit rien dans un nom sans dimensions', () => {
        expect(dimensionsDansLeNom('Taverne du Poney')).toEqual([]);
        expect(dimensionsDansLeNom('portrait@2x.png')).toEqual([]);
        expect(dimensionsDansLeNom('')).toEqual([]);
    });

    it("lit le nom au bout d'un chemin ou d'une adresse", () => {
        expect(dimensionsDansLeNom('C:\\Cartes\\Donjons\\crypte_24x18.png')).toEqual([{ colonnes: 24, lignes: 18 }]);
        expect(dimensionsDansLeNom('http://192.168.1.10:3001/media/Crypte%2024x18.png')).toEqual([{ colonnes: 24, lignes: 18 }]);
    });

    it('garde toutes les dimensions candidates, dans leur ordre', () => {
        expect(dimensionsDansLeNom('lot 2x3 - salle 30x20')).toEqual([
            { colonnes: 2, lignes: 3 },
            { colonnes: 30, lignes: 20 },
        ]);
    });
});

describe('La proposition tirée du nom (C1)', () => {
    it('propose largeur ÷ colonnes quand la hauteur concorde', () => {
        const p = propositionParLeNom('taverne_30x20.jpg', 4200, 2800);
        expect(p).toEqual({ caseEnPixels: 140, provenance: 'nom-du-fichier', lu: '30x20' });
    });

    it('accepte une taille de case non entière', () => {
        const p = propositionParLeNom('crypte 30x20.png', 4000, 2667);
        expect(p?.caseEnPixels).toBeCloseTo(133.33, 2);
    });

    it("comprend un nom écrit dans l'autre sens que l'image", () => {
        // 20x30 dans le nom, image en paysage : 30 colonnes, 20 lignes.
        expect(propositionParLeNom('salle_20x30.jpg', 4200, 2800)?.caseEnPixels).toBe(140);
    });

    it("écarte des nombres qui ne concordent pas avec l'image", () => {
        // 30x20 sur une image carrée : ce ne sont pas des cases.
        expect(propositionParLeNom('carte 30x20', 3000, 3000)).toBeNull();
    });

    it('choisit, parmi plusieurs candidats, celui qui concorde', () => {
        const p = propositionParLeNom('lot 2x3 - salle 30x20', 4200, 2800);
        expect(p).toEqual({ caseEnPixels: 140, provenance: 'nom-du-fichier', lu: '30x20' });
    });

    it('se contente de la largeur quand la hauteur est inconnue', () => {
        expect(propositionParLeNom('taverne_30x20.jpg', 4200, 0)?.caseEnPixels).toBe(140);
    });

    it('lit « 140ppi » : un pouce vaut une case dans les outils de table virtuelle', () => {
        expect(propositionParLeNom('Taverne_gridless_140ppi.jpg', 4200, 2800))
            .toEqual({ caseEnPixels: 140, provenance: 'nom-du-fichier', lu: '140ppi' });
        expect(propositionParLeNom('Bridge 70 PPI', 0, 0)?.caseEnPixels).toBe(70);
    });

    it('préfère les cases du nom aux ppi quand les deux sont écrits et concordent', () => {
        expect(propositionParLeNom('salle_30x20_140ppi.jpg', 4200, 2800)?.lu).toBe('30x20');
    });

    it('ne propose rien sans image mesurée ni ppi', () => {
        expect(propositionParLeNom('taverne_30x20.jpg', 0, 0)).toBeNull();
        expect(propositionParLeNom('Taverne du Poney', 4200, 2800)).toBeNull();
    });

    it('refuse une case trop petite pour être une case', () => {
        // 99 colonnes sur 500 px : 5 px la case, ce n'est pas une grille de jeu.
        expect(propositionParLeNom('plan 99x60', 500, 303)).toBeNull();
    });
});

describe('La valeur d’une case selon le genre de la carte de l’Atlas', () => {
    it('donne les valeurs décidées le 12/12, toutes supposées', () => {
        expect(valeurParLeGenre('battlemap')).toEqual({ valeurDUneCase: 1.5, unite: 'm' });
        expect(valeurParLeGenre('dungeon')).toEqual({ valeurDUneCase: 1.5, unite: 'm' });
        expect(valeurParLeGenre('city')).toEqual({ valeurDUneCase: 10, unite: 'm' });
        expect(valeurParLeGenre('region')).toEqual({ valeurDUneCase: 1, unite: 'km' });
        expect(valeurParLeGenre('world-map')).toEqual({ valeurDUneCase: 50, unite: 'km' });
    });

    it('ne devine rien pour un genre inconnu ou absent (un export ancien)', () => {
        expect(valeurParLeGenre('planete')).toBeNull();
        expect(valeurParLeGenre(undefined)).toBeNull();
        expect(valeurParLeGenre(null)).toBeNull();
        expect(valeurParLeGenre('')).toBeNull();
    });
});

describe('L’ordre des sources d’une proposition', () => {
    const nom = { caseEnPixels: 140, provenance: 'nom-du-fichier' as const, lu: '30x20' };
    const grille = { caseEnPixels: 140.4, decalage: { x: 12, y: 70 }, confiance: 0.9 };
    const vtt = {
        caseEnPixels: 256,
        valeurDUneCase: 5,
        unite: 'pieds' as const,
        provenanceValeur: 'convention' as const,
    };

    it('ne propose rien sans aucune taille de case', () => {
        expect(composerLaProposition({})).toBeNull();
        // Le genre seul donne une valeur, pas une taille : il faut une case à qui la donner.
        expect(composerLaProposition({ genre: 'city' })).toBeNull();
    });

    it('prend le fichier VTT avant le nom et la grille repérée', () => {
        const e = composerLaProposition({ fichierVtt: vtt, nom, grille, genre: 'battlemap' });
        expect(e).toMatchObject({
            caseEnPixels: 256,
            decalage: { x: 0, y: 0 },
            valeurDUneCase: 5,
            unite: 'pieds',
            provenance: { taille: 'fichier-vtt', valeur: 'convention' },
            acceptee: false,
        });
    });

    it('prend le nom avant la grille, et garde le décalage de la grille quand elle concorde', () => {
        const e = composerLaProposition({ nom, grille, genre: 'dungeon' });
        expect(e).toMatchObject({
            caseEnPixels: 140,
            decalage: { x: 12, y: 70 },
            valeurDUneCase: 1.5,
            unite: 'm',
            provenance: { taille: 'nom-du-fichier', valeur: 'genre' },
            acceptee: false,
        });
    });

    it('ne prend pas le décalage d’une grille qui ne concorde pas avec le nom', () => {
        const autre = { ...grille, caseEnPixels: 70 };
        const e = composerLaProposition({ nom, grille: autre });
        expect(e?.caseEnPixels).toBe(140);
        expect(e?.decalage).toEqual({ x: 0, y: 0 });
    });

    it('prend la grille repérée quand le nom ne dit rien', () => {
        const e = composerLaProposition({ grille, genre: 'region' });
        expect(e).toMatchObject({
            caseEnPixels: 140.4,
            decalage: { x: 12, y: 70 },
            valeurDUneCase: 1,
            unite: 'km',
            provenance: { taille: 'grille-reperee', valeur: 'genre' },
        });
    });

    it('laisse la valeur inconnue sans fichier VTT ni genre', () => {
        const e = composerLaProposition({ nom });
        expect(e).toMatchObject({ valeurDUneCase: null, provenance: { taille: 'nom-du-fichier', valeur: 'inconnue' } });
    });

    it('le calage du meneur l’emporte toujours, taille et valeur chacune de son côté', () => {
        const calee: EchelleDeCarte = {
            caseEnPixels: 72,
            decalage: { x: 3, y: 4 },
            valeurDUneCase: 2,
            unite: 'm',
            provenance: { taille: 'a-la-main', valeur: 'calee' },
            acceptee: true,
        };
        // Rien ne change : la même échelle revient, toujours acceptée.
        expect(composerLaProposition({ existante: calee, fichierVtt: vtt, nom, grille, genre: 'city' })).toBe(calee);

        // Seule la taille est du meneur : la valeur vient du genre.
        const tailleSeule: EchelleDeCarte = {
            ...calee, valeurDUneCase: null, provenance: { taille: 'calee', valeur: 'inconnue' },
        };
        expect(composerLaProposition({ existante: tailleSeule, nom, genre: 'city' })).toMatchObject({
            caseEnPixels: 72,
            decalage: { x: 3, y: 4 },
            valeurDUneCase: 10,
            provenance: { taille: 'calee', valeur: 'genre' },
            acceptee: false,
        });

        // Seule la valeur est du meneur : la taille vient du nom.
        const valeurSeule: EchelleDeCarte = {
            ...calee, provenance: { taille: 'ancien-preset', valeur: 'a-la-main' },
        };
        expect(composerLaProposition({ existante: valeurSeule, nom, genre: 'city' })).toMatchObject({
            caseEnPixels: 140,
            valeurDUneCase: 2,
            unite: 'm',
            provenance: { taille: 'nom-du-fichier', valeur: 'a-la-main' },
        });
    });

    it('un ancien preset garde sa case quand rien de mieux ne vient, et reçoit la valeur du genre', () => {
        const ancienne = echelleDUnAncienPreset(50);
        expect(composerLaProposition({ existante: ancienne })).toBe(ancienne);
        expect(composerLaProposition({ existante: ancienne, genre: 'battlemap' })).toMatchObject({
            caseEnPixels: 50,
            valeurDUneCase: 1.5,
            provenance: { taille: 'ancien-preset', valeur: 'genre' },
            acceptee: false,
        });
        expect(composerLaProposition({ existante: ancienne, nom })).toMatchObject({
            caseEnPixels: 140,
            provenance: { taille: 'nom-du-fichier' },
        });
    });

    it('une proposition déjà en place qui revient à l’identique reste telle quelle', () => {
        const premiere = composerLaProposition({ nom, genre: 'dungeon' });
        expect(premiere).not.toBeNull();
        const acceptee = { ...premiere!, acceptee: true };
        expect(composerLaProposition({ existante: acceptee, nom, genre: 'dungeon' })).toBe(acceptee);
    });
});
