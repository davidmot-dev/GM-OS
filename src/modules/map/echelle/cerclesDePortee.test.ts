import { describe, expect, it } from 'vitest';
import { cerclesDePortee } from './cerclesDePortee';
import { porteeEntre } from './porteeEntre';
import type { EchelleDeCarte } from './echelle';
import type { TacticalConfig } from '../../../types/drivers';

/**
 * **Les cercles de portée d'un pion** — chantier « L'échelle des cartes et les portées des
 * pilotes », T15 (C15) : ils suivent les bandes du jeu et l'échelle de la carte, et ne se
 * montrent pas sur une carte sans échelle ni pour un jeu à zones.
 */

const echelle = (valeur: number | null, unite: EchelleDeCarte['unite'] = 'm', provenance: EchelleDeCarte['provenance']['valeur'] = 'calee'): EchelleDeCarte => ({
    caseEnPixels: 50, decalage: { x: 0, y: 0 }, valeurDUneCase: valeur, unite,
    provenance: { taille: 'calee', valeur: valeur === null ? 'inconnue' : provenance }, acceptee: true,
});

const bandes = (seuils: [number, number, number, number, number], extra: Partial<TacticalConfig> = {}): TacticalConfig => ({
    useTacticalAI: true,
    ranges: {
        contact: { label: 'Contact', maxUnits: seuils[0], modifier: 0 },
        courte: { label: 'Courte', maxUnits: seuils[1], modifier: 0 },
        moyenne: { label: 'Moyenne', maxUnits: seuils[2], modifier: -2 },
        longue: { label: 'Longue', maxUnits: seuils[3], modifier: -4 },
        extreme: { label: 'Extrême', maxUnits: seuils[4], modifier: -8 },
    },
    ...extra,
});
const COC = bandes([1, 15, 50, 100, 200], { mesure: 'distance', uniteDeDistance: 'm' });

const rayons = (c: ReturnType<typeof cerclesDePortee>) => c.cercles.map(x => [x.label, Math.round(x.rayonEnPixels * 1000) / 1000]);

describe('des rayons tirés des bandes et de l’échelle (C15)', () => {
    it('jeu en mètres, 1 case = 50 px = 1,5 m : 15 m = 500 px, 50 m ≈ 1 667 px', () => {
        const c = cerclesDePortee({ echelle: echelle(1.5), gridSize: 50, tactical: COC });
        expect(c.raison).toBeNull();
        expect(rayons(c)).toEqual([
            ['Contact', 33.333], ['Courte', 500], ['Moyenne', 1666.667], ['Longue', 3333.333],
        ]);
        expect(c.auDela).toEqual({ category: 'Extrême', label: 'Extrême', modifier: -8 });
    });

    it('un jeu en pieds sur une carte en mètres convertit', () => {
        const pieds = bandes([5, 30, 60, 120, 240], { mesure: 'distance', uniteDeDistance: 'pieds' });
        // 30 pieds = 9,144 m = 6,096 cases = 304,8 px.
        expect(cerclesDePortee({ echelle: echelle(1.5), gridSize: 50, tactical: pieds }).cercles[1].rayonEnPixels).toBeCloseTo(304.8, 6);
    });

    it('un jeu qui compte en cases n’a pas besoin de la valeur d’une case (plancher du contact à 1)', () => {
        const cases = bandes([0.5, 3, 6, 12, 24], { mesure: 'distance', uniteDeDistance: 'cases' });
        expect(rayons(cerclesDePortee({ echelle: echelle(null), gridSize: 50, tactical: cases })))
            .toEqual([['Contact', 50], ['Courte', 150], ['Moyenne', 300], ['Longue', 600]]);
    });

    it('le jeu muet garde le calcul d’avant : des cases, et il est signalé', () => {
        const c = cerclesDePortee({ echelle: echelle(1.5), gridSize: 50, tactical: bandes([1, 5, 15, 30, 60]) });
        expect(c.faconNonDite).toBe(true);
        expect(rayons(c)).toEqual([['Contact', 50], ['Courte', 250], ['Moyenne', 750], ['Longue', 1500]]);
    });

    it('la valeur supposée se dit', () => {
        expect(cerclesDePortee({ echelle: echelle(1.5, 'm', 'genre'), gridSize: 50, tactical: COC }).supposee).toBe(true);
    });

    it('un cercle qui ne s’éloigne pas du précédent ne se trace pas (bandes interverties)', () => {
        const interverties = bandes([1, 15, 50, 200, 100], { mesure: 'distance', uniteDeDistance: 'm' });
        interverties.ranges.longue.maxUnits = 40;
        expect(cerclesDePortee({ echelle: echelle(1.5), gridSize: 50, tactical: interverties }).cercles.map(c => c.label))
            .toEqual(['Contact', 'Courte', 'Moyenne']);
    });
});

describe('pas de cercles quand la carte ne peut pas les tracer (C15)', () => {
    it('carte sans échelle', () => {
        expect(cerclesDePortee({ echelle: echelle(null), gridSize: 50, tactical: COC })).toMatchObject({ cercles: [], raison: 'sans-valeur' });
    });

    it('jeu à zones, jeu abstrait', () => {
        expect(cerclesDePortee({ echelle: echelle(1.5), gridSize: 50, tactical: bandes([1, 2, 3, 4, 5], { mesure: 'zones' }) }))
            .toMatchObject({ cercles: [], raison: 'zones' });
        expect(cerclesDePortee({ echelle: echelle(1.5), gridSize: 50, tactical: bandes([1, 2, 3, 4, 5], { mesure: 'abstraite' }) }))
            .toMatchObject({ cercles: [], raison: 'abstraite' });
    });

    it('jeu à portée d’arme : les cercles dépendent de l’arme, choisie au pupitre', () => {
        expect(cerclesDePortee({ echelle: echelle(1.5), gridSize: 50, tactical: bandes([1, 1, 2, 4, 8], { mesure: 'arme', uniteDeDistance: 'm' }) }))
            .toMatchObject({ cercles: [], raison: 'arme' });
    });

    it('unité du jeu illisible', () => {
        expect(cerclesDePortee({ echelle: echelle(1.5), gridSize: 50, tactical: bandes([1, 15, 50, 100, 200], { mesure: 'distance', uniteDeDistance: 'lieues' }) }))
            .toMatchObject({ cercles: [], raison: 'unite-inconnue' });
    });
});

// La règle arrondit la distance au dixième d'unité : on s'écarte de 10 % de part et d'autre.
describe('les cercles disent la même chose que la règle', () => {
    const cas: [string, TacticalConfig, EchelleDeCarte][] = [
        ['mètres', COC, echelle(1.5)],
        // Pas de contact à 0,1 km : la règle arrondit au dixième de l'unité du jeu (100 m en km).
        ['kilomètres sur carte en km', bandes([0.5, 1, 5, 20, 80], { mesure: 'distance', uniteDeDistance: 'km' }), echelle(1, 'km')],
        ['muet', bandes([1, 5, 15, 30, 60]), echelle(1.5)],
    ];
    it.each(cas)('%s : juste en deçà d’un cercle, sa bande ; juste au-delà, la suivante', (_nom, tactical, e) => {
        const { cercles, auDela } = cerclesDePortee({ echelle: e, gridSize: 50, tactical });
        const suivantes = [...cercles.slice(1).map(c => c.category), auDela!.category];
        cercles.forEach((cercle, i) => {
            const dedans = porteeEntre({ x: 0, y: 0 }, { x: cercle.rayonEnPixels * 0.9, y: 0 }, { echelle: e, gridSize: 50, tactical });
            const dehors = porteeEntre({ x: 0, y: 0 }, { x: cercle.rayonEnPixels * 1.1, y: 0 }, { echelle: e, gridSize: 50, tactical });
            expect(dedans.bande?.category).toBe(cercle.category);
            expect(dehors.bande?.category).toBe(suivantes[i]);
        });
    });
});
