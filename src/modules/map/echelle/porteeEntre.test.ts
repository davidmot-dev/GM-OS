import { describe, expect, it } from 'vitest';
import { porteeEntre } from './porteeEntre';
import type { EchelleDeCarte } from './echelle';
import type { TacticalConfig } from '../../../types/drivers';
import { GridEngine } from '../../tactical-ai/logic/GridEngine';

/*
 * **La seule fonction qui dit la portée** — chantier « L'échelle des cartes et les portées
 * des pilotes », T8 (C11 à C14). Les pions sont posés en pixels ; la carte dit combien vaut
 * une case ; le pilote dit comment son jeu compte.
 */

/** 70 px la case, 1,5 m la case : une carte de combat calée. */
const carte: EchelleDeCarte = {
    caseEnPixels: 70,
    decalage: { x: 0, y: 0 },
    valeurDUneCase: 1.5,
    unite: 'm',
    provenance: { taille: 'calee', valeur: 'calee' },
    acceptee: true,
};

/** Deux points séparés de `cases` cases de cette carte, à l'horizontale. */
const aCases = (cases: number, caseEnPixels = 70) =>
    [{ x: 0, y: 0 }, { x: cases * caseEnPixels, y: 0 }] as const;

const bandes = (
    unite: string | undefined,
    mesure: TacticalConfig['mesure'],
    seuils: [number, number, number, number, number],
): TacticalConfig => ({
    ...(unite !== undefined ? { uniteDeDistance: unite } : {}),
    ...(mesure !== undefined ? { mesure } : {}),
    useTacticalAI: true,
    ranges: {
        contact: { label: 'Au contact', maxUnits: seuils[0], modifier: 0 },
        courte: { label: 'Courte', maxUnits: seuils[1], modifier: 0 },
        moyenne: { label: 'Moyenne', maxUnits: seuils[2], modifier: -1 },
        longue: { label: 'Longue', maxUnits: seuils[3], modifier: -2 },
        extreme: { label: 'Extrême', maxUnits: seuils[4], modifier: -3 },
    },
});

/** Un jeu à distance fixe en mètres, à la manière de L'Appel de Cthulhu. */
const enMetres = bandes('mètres', 'distance', [2, 50, 100, 200, 400]);

describe('un jeu à distance fixe (C12)', () => {
    it('à 60 m sur une carte à 1,5 m la case : Moyenne ; à 40 m : Courte', () => {
        const [a, b] = aCases(40); // 40 cases × 1,5 m = 60 m
        const loin = porteeEntre(a, b, { echelle: carte, gridSize: 70, tactical: enMetres });
        expect(loin.distance.valeur).toBeCloseTo(60);
        expect(loin.distance.unite).toBe('m');
        expect(loin.unitesComparees).toBeCloseTo(60);
        expect(loin.bande?.category).toBe('Moyenne');
        expect(loin.bande?.modifier).toBe(-1);
        expect(loin.raison).toBeNull();
        expect(loin.faconNonDite).toBe(false);

        const [c, d] = aCases(40 / 1.5); // 40 m
        expect(porteeEntre(c, d, { echelle: carte, gridSize: 70, tactical: enMetres }).bande?.category).toBe('Courte');
    });

    it('un jeu en pieds convertit les mètres de la carte', () => {
        const enPieds = bandes('pieds', 'distance', [5, 30, 120, 300, 600]);
        const [a, b] = aCases(20); // 30 m ≈ 98,4 pieds
        const p = porteeEntre(a, b, { echelle: carte, gridSize: 70, tactical: enPieds });
        expect(p.distance.unite).toBe('pieds');
        expect(p.unitesComparees).toBeCloseTo(98.4, 1);
        expect(p.bande?.category).toBe('Moyenne');
    });

    it('un jeu qui compte en cases n’a pas besoin de la valeur d’une case', () => {
        const enCases = bandes('cases', 'distance', [1, 4, 8, 16, 32]);
        const sansValeur = { ...carte, valeurDUneCase: null, provenance: { taille: 'calee' as const, valeur: 'inconnue' as const } };
        const [a, b] = aCases(6);
        const p = porteeEntre(a, b, { echelle: sansValeur, gridSize: 70, tactical: enCases });
        expect(p.unitesComparees).toBe(6);
        expect(p.bande?.category).toBe('Moyenne');
    });

    it('le plancher du contact (au moins une case) ne vaut que pour les cases, pas pour les kilomètres', () => {
        const enCases = bandes('cases', 'distance', [0.45, 4, 8, 16, 32]);
        const [a, b] = aCases(0.9);
        expect(porteeEntre(a, b, { echelle: carte, gridSize: 70, tactical: enCases }).bande?.category).toBe('Contact');

        const region: EchelleDeCarte = { ...carte, valeurDUneCase: 1, unite: 'km' };
        const enKm = bandes('km', 'distance', [0.05, 1, 5, 20, 100]);
        const [c, d] = aCases(0.5); // 0,5 km
        expect(porteeEntre(c, d, { echelle: region, gridSize: 70, tactical: enKm }).bande?.category).toBe('Courte');
    });

    it('dit quand la distance n’est que supposée', () => {
        const supposee = { ...carte, provenance: { taille: 'grille-reperee' as const, valeur: 'genre' as const } };
        const [a, b] = aCases(10);
        expect(porteeEntre(a, b, { echelle: supposee, gridSize: 70, tactical: enMetres }).distance.supposee).toBe(true);
        expect(porteeEntre(a, b, { echelle: carte, gridSize: 70, tactical: enMetres }).distance.supposee).toBe(false);
    });

    it('sur une carte sans valeur d’une case : des cases, et aucune portée', () => {
        const sansValeur = { ...carte, valeurDUneCase: null, provenance: { taille: 'calee' as const, valeur: 'inconnue' as const } };
        const [a, b] = aCases(12);
        const p = porteeEntre(a, b, { echelle: sansValeur, gridSize: 70, tactical: enMetres });
        expect(p.distance.cases).toBeCloseTo(12);
        expect(p.distance.valeur).toBeNull();
        expect(p.bande).toBeNull();
        expect(p.unitesComparees).toBeNull();
        expect(p.raison).toBe('sans-valeur');
    });

    it('sans échelle rangée, sur une carte jamais vue : la grille affichée, des cases, aucune portée', () => {
        const [a, b] = aCases(5, 50);
        const p = porteeEntre(a, b, { echelle: null, gridSize: 50, tactical: enMetres });
        expect(p.distance.cases).toBeCloseTo(5);
        expect(p.bande).toBeNull();
        expect(p.raison).toBe('sans-valeur');
    });

    it('une unité que le pilote écrit mais qu’on ne sait pas lire : aucune portée inventée', () => {
        const illisible = bandes('encablures', 'distance', [1, 2, 3, 4, 5]);
        const [a, b] = aCases(3);
        const p = porteeEntre(a, b, { echelle: carte, gridSize: 70, tactical: illisible });
        expect(p.bande).toBeNull();
        expect(p.raison).toBe('unite-inconnue');
    });
});

describe('un jeu à zones, abstrait ou à portée d’arme (C13, calcul)', () => {
    it.each([
        ['zones', 'zones'],
        ['abstraite', 'abstraite'],
        ['arme', 'arme'],
    ] as const)('« %s » : aucune bande calculée par la distance, les cinq bandes du jeu à choisir', (mesure, raison) => {
        const tactical = bandes('zones', mesure, [1, 2, 3, 4, 5]);
        const [a, b] = aCases(2);
        const p = porteeEntre(a, b, { echelle: carte, gridSize: 70, tactical });
        expect(p.bande).toBeNull();
        expect(p.raison).toBe(raison);
        expect(p.distance.valeur).toBeCloseTo(3);
        expect(p.aChoisir.map(x => [x.category, x.label, x.modifier])).toEqual([
            ['Contact', 'Au contact', 0],
            ['Courte', 'Courte', 0],
            ['Moyenne', 'Moyenne', -1],
            ['Longue', 'Longue', -2],
            ['Extrême', 'Extrême', -3],
        ]);
    });

    it('une bande qui calcule ne propose rien à choisir', () => {
        const [a, b] = aCases(10);
        expect(porteeEntre(a, b, { echelle: carte, gridSize: 70, tactical: enMetres }).aChoisir).toEqual([]);
    });
});

describe('un pilote qui ne dit pas comment il compte (C14)', () => {
    const ancien = bandes('zones', undefined, [1, 2, 3, 4, 5]);

    it('garde le calcul d’aujourd’hui — des cases comparées aux seuils — et le signale', () => {
        for (const cases of [0.5, 1, 1.8, 2.5, 3.5, 4.5, 10]) {
            const [a, b] = aCases(cases);
            const p = porteeEntre(a, b, { echelle: carte, gridSize: 70, tactical: ancien });
            const aujourdhui = GridEngine.getRangeInfo(GridEngine.pxToUnits(cases * 70, 70), ancien);
            expect(p.bande?.category, `à ${cases} cases`).toBe(aujourdhui.category);
            expect(p.bande?.modifier, `à ${cases} cases`).toBe(aujourdhui.modifier);
            expect(p.faconNonDite).toBe(true);
            expect(p.raison).toBeNull();
        }
    });

    it('sans pilote du tout, les bandes par défaut, comme aujourd’hui', () => {
        const [a, b] = aCases(3);
        const p = porteeEntre(a, b, { echelle: null, gridSize: 70 });
        expect(p.bande?.category).toBe(GridEngine.getRangeInfo(3).category);
        expect(p.faconNonDite).toBe(true);
    });

    it('la taille de case de l’échelle passe avant la grille affichée', () => {
        const [a, b] = aCases(3, 70);
        const p = porteeEntre(a, b, { echelle: carte, gridSize: 50, tactical: ancien });
        expect(p.unitesComparees).toBeCloseTo(3);
    });
});

/*
 * **C20 — la portée relative à l'arme** (T9). La carte mesure, l'arme dit ses seuils : une
 * bande à multiple vaut N fois la portée de base, une bande à rang prend le N-ième segment de
 * la portée écrite. Une portée qui ne se lit pas fait demander la portée de base au meneur.
 */
describe('un jeu à portée relative à l’arme (C20, calcul)', () => {
    /** À la manière de BRP : portée de base, double, quadruple. */
    const brp: TacticalConfig = {
        uniteDeDistance: 'mètres',
        mesure: 'arme',
        useTacticalAI: true,
        ranges: {
            contact: { label: 'au contact', maxUnits: 1, modifier: 0 },
            courte: { label: 'portée de base', maxUnits: 0, modifier: 0, multipleDeLaPortee: 1 },
            moyenne: { label: "jusqu'au double", maxUnits: 0, modifier: -20, multipleDeLaPortee: 2 },
            longue: { label: "jusqu'au quadruple", maxUnits: 0, modifier: -40, multipleDeLaPortee: 4 },
            extreme: { label: 'au-delà', maxUnits: 0, modifier: -80, multipleDeLaPortee: 8 },
        },
    };
    /** À la manière de Torg : la portée écrite « courte/moyenne/longue ». */
    const torg: TacticalConfig = {
        uniteDeDistance: 'mètres',
        mesure: 'arme',
        useTacticalAI: true,
        ranges: {
            contact: { label: 'au corps à corps', maxUnits: 1, modifier: 0 },
            courte: { label: 'Portée Courte', maxUnits: 0, modifier: 0, rangDansLaPortee: 1 },
            moyenne: { label: 'Portée Moyenne', maxUnits: 0, modifier: -2, rangDansLaPortee: 2 },
            longue: { label: 'Portée Longue', maxUnits: 0, modifier: -4, rangDansLaPortee: 3 },
            extreme: { label: 'Portée Extrême', maxUnits: 0, modifier: -8 },
        },
    };
    const aMetres = (metres: number) => aCases(metres / 1.5);
    const viser = (metres: number, tactical: TacticalConfig, arme: { nom: string; portee: string; porteeSaisie?: string } | null) => {
        const [a, b] = aMetres(metres);
        return porteeEntre(a, b, { echelle: carte, gridSize: 70, tactical, arme });
    };

    it('BRP, arme de portée de base 50 m, cible à 80 m : « jusqu’au double »', () => {
        const p = viser(80, brp, { nom: 'Fusil', portee: '50 m' });
        expect(p.raison).toBeNull();
        expect(p.unitesComparees).toBeCloseTo(80);
        expect(p.bande?.label).toBe("jusqu'au double");
        expect(p.bande?.modifier).toBe(-20);
        expect(p.porteeDeLArme).toEqual({ segments: [50], unite: 'm' });
        expect(viser(40, brp, { nom: 'Fusil', portee: '50 m' }).bande?.category).toBe('Courte');
        expect(viser(1, brp, { nom: 'Fusil', portee: '50 m' }).bande?.category).toBe('Contact');
    });

    it('Torg, arme « 3-10/25/40 », cible à 30 m : « Longue »', () => {
        const arme = { nom: 'Pistolet', portee: '3-10/25/40' };
        expect(viser(30, torg, arme).bande?.category).toBe('Longue');
        expect(viser(9, torg, arme).bande?.category).toBe('Courte');
        expect(viser(24, torg, arme).bande?.category).toBe('Moyenne');
        // L'extrême de ce pilote n'a pas de rang : il ramasse ce qui est au-delà de 40 m.
        expect(viser(60, torg, arme).bande?.category).toBe('Extrême');
    });

    it('au-delà de la dernière bande à facteur, l’arme ne porte plus : aucune bande', () => {
        const p = viser(500, brp, { nom: 'Fusil', portee: '50 m' }); // 8 × 50 = 400 m
        expect(p.bande).toBeNull();
        expect(p.raison).toBe('hors-de-portee');
        expect(p.unitesComparees).toBeCloseTo(500);
    });

    it('une portée illisible fait demander la portée de base au meneur', () => {
        const p = viser(80, brp, { nom: 'Arc', portee: 'Courte' });
        expect(p.bande).toBeNull();
        expect(p.raison).toBe('portee-illisible');
        expect(p.porteeDeLArme).toBeNull();
    });

    it('la portée tapée par le meneur remplace celle de la fiche', () => {
        const p = viser(80, brp, { nom: 'Arc', portee: 'Courte', porteeSaisie: '50' });
        expect(p.raison).toBeNull();
        expect(p.bande?.label).toBe("jusqu'au double");
        // Elle prime même sur une portée lisible : c'est le meneur qui tranche.
        expect(viser(80, brp, { nom: 'Fusil', portee: '50 m', porteeSaisie: '100' }).bande?.category).toBe('Courte');
    });

    it('sans arme choisie, pas de bande : les bandes du jeu sont à choisir', () => {
        const p = viser(80, brp, null);
        expect(p.bande).toBeNull();
        expect(p.raison).toBe('arme');
        expect(p.aChoisir.map((b) => b.label)).toEqual(['au contact', 'portée de base', "jusqu'au double", "jusqu'au quadruple", 'au-delà']);
    });

    it('une portée en pieds se compare en pieds', () => {
        const p = viser(30, brp, { nom: 'Arc', portee: '60 pieds' }); // 30 m ≈ 98,4 pieds
        expect(p.distance.unite).toBe('pieds');
        expect(p.unitesComparees).toBeCloseTo(98.4, 1);
        expect(p.bande?.category).toBe('Moyenne'); // entre 60 et 120 pieds
    });

    it('sans unité écrite ni lisible chez le pilote : aucune portée inventée', () => {
        const illisible = { ...brp, uniteDeDistance: "bande de portée de l'arme" };
        expect(viser(80, illisible, { nom: 'Fusil', portee: '50' }).raison).toBe('unite-inconnue');
        // L'unité écrite sur l'arme suffit.
        expect(viser(80, illisible, { nom: 'Fusil', portee: '50 m' }).bande?.category).toBe('Moyenne');
    });

    it('sur une carte sans valeur d’une case : des cases, et aucune portée', () => {
        const sansValeur = { ...carte, valeurDUneCase: null, provenance: { taille: 'calee' as const, valeur: 'inconnue' as const } };
        const [a, b] = aMetres(80);
        const p = porteeEntre(a, b, { echelle: sansValeur, gridSize: 70, tactical: brp, arme: { nom: 'Fusil', portee: '50 m' } });
        expect(p.raison).toBe('sans-valeur');
        expect(p.bande).toBeNull();
    });
});
