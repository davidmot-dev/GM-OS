import { describe, expect, it } from 'vitest';
import { lignesDeLaGrille } from './grilleDessinee';
import { lireDonneesDuHub } from '../../remote/lectureDuHub';

/**
 * **La grille se décale, chez le meneur comme sur la carte projetée** — chantier « L'échelle
 * des cartes et les portées des pilotes », T13 (C6).
 */

describe('les traits de la grille', () => {
    it('sans décalage : un trait toutes les cases depuis zéro, bords compris', () => {
        expect(lignesDeLaGrille(200, 100, 50, { x: 0, y: 0 })).toEqual({ xs: [0, 50, 100, 150, 200], ys: [0, 50, 100] });
    });

    it('décalée de 12 × 5 px : les traits partent du décalage', () => {
        expect(lignesDeLaGrille(200, 100, 50, { x: 12, y: 5 })).toEqual({ xs: [12, 62, 112, 162], ys: [5, 55] });
    });

    it('un décalage hors d’une case se replie (−1, 75)', () => {
        expect(lignesDeLaGrille(100, 100, 50, { x: -1, y: 75 })).toEqual({ xs: [49, 99], ys: [25, 75] });
    });

    it('une case non entière ne dérive pas (70,5 px)', () => {
        const { xs } = lignesDeLaGrille(1000, 10, 70.5, { x: 0, y: 0 });
        expect(xs[14]).toBeCloseTo(987, 6);
        expect(xs).toHaveLength(15);
    });

    it('une taille nulle, négative ou illisible ne dessine rien (pas de boucle sans fin)', () => {
        expect(lignesDeLaGrille(100, 100, 0, { x: 0, y: 0 })).toEqual({ xs: [], ys: [] });
        expect(lignesDeLaGrille(100, 100, -5, { x: 0, y: 0 })).toEqual({ xs: [], ys: [] });
        expect(lignesDeLaGrille(100, 100, Number.NaN, { x: 0, y: 0 })).toEqual({ xs: [], ys: [] });
    });

    it('un décalage illisible compte pour zéro', () => {
        expect(lignesDeLaGrille(100, 50, 50, { x: Number.NaN, y: 0 }).xs).toEqual([0, 50, 100]);
    });
});

describe('le Player Hub lit le décalage projeté', () => {
    it('le décalage voyage avec la taille de la grille', () => {
        expect(lireDonneesDuHub({ map: { projectedGridSize: 70, projectedGridDecalage: { x: 12, y: 0 } } })).toEqual({
            map: { projectedGridSize: 70, projectedGridDecalage: { x: 12, y: 0 } },
        });
    });

    it('un décalage mal formé fait refuser la carte, comme tout champ illisible', () => {
        expect(lireDonneesDuHub({ map: { projectedGridDecalage: { x: '12', y: 0 } } })).toBeNull();
        expect(lireDonneesDuHub({ map: { projectedGridDecalage: null } })).toBeNull();
    });

    it('un diff sans décalage reste sans décalage', () => {
        expect(lireDonneesDuHub({ map: { projectedGridSize: 70 } })).toEqual({ map: { projectedGridSize: 70 } });
    });
});
