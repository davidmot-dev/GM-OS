import { describe, it, expect } from 'vitest';
import {
    aptitudesPhysiquesEffectives, baisseDuSeuilParLaConstitution, jugerMalefices, lamesDeLaFiche, lancerMalefices,
    malusDesAptitudesPhysiques, relancePossible, relancerMalefices, seuilDeReussiteParticuliere,
} from './malefices';

/**
 * Ce que ces tests protègent : **le jet d'action de Maléfices tel que le livre
 * le décrit** (livre de base, p. 222-224), que le moteur générique ne savait
 * pas dire — la réussite particulière et les lames de la Chance et de la Mort.
 */
const aucune = { chance: false, mort: false };

describe('la réussite particulière (tableau p. 224)', () => {
    it('suit le tableau : rien à 5 et moins, puis 2, 3, 4, 5, 6', () => {
        expect([5, 6, 8, 9, 11, 12, 14, 15, 17, 18, 20].map(seuilDeReussiteParticuliere))
            .toEqual([null, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
    });

    it('l’exemple d’Annette : seuil 9, un 7 est une réussite normale, un 3 l’aurait rendue particulière', () => {
        expect(jugerMalefices(7, 9, aucune).issue).toBe('reussite');
        expect(jugerMalefices(3, 9, aucune).issue).toBe('particuliere');
        expect(jugerMalefices(10, 9, aucune).issue).toBe('echec');
    });

    it('sous un seuil de 6, aucune particulière : seul le 1, critique', () => {
        expect(jugerMalefices(2, 5, aucune).issue).toBe('reussite');
        expect(jugerMalefices(1, 5, aucune).issue).toBe('critique');
    });
});

describe('le 1, le 20 et les lames', () => {
    it('le 1 est toujours critique, le 20 toujours un échec critique, quel que soit le seuil', () => {
        expect(jugerMalefices(1, 0, aucune).issue).toBe('critique');
        expect(jugerMalefices(20, 23, aucune).issue).toBe('echec-critique');
    });

    it('la Chance change le 20 en échec normal ; la Mort, le 1 en réussite particulière', () => {
        expect(jugerMalefices(20, 12, { chance: true, mort: false })).toMatchObject({ issue: 'echec', changePar: 'chance' });
        expect(jugerMalefices(1, 12, { chance: false, mort: true })).toMatchObject({ issue: 'particuliere', changePar: 'mort' });
    });

    it('les deux lames ensemble s’annulent', () => {
        const les2 = { chance: true, mort: true };
        expect(jugerMalefices(20, 12, les2).issue).toBe('echec-critique');
        expect(jugerMalefices(1, 12, les2).issue).toBe('critique');
    });

    it('les lames se lisent sur la fiche, sans casse ni accents', () => {
        const regle = { lames: ['lame_destin_1', 'lame_destin_2'] };
        expect(lamesDeLaFiche(regle, { lame_destin_1: 'La Chance', lame_destin_2: 'Le Diable' })).toEqual({ chance: true, mort: false });
        expect(lamesDeLaFiche(regle, { lame_destin_2: 'LA MORT (XIII)' })).toEqual({ chance: false, mort: true });
        // « Mortel » ou « malchance » ne sont pas les lames.
        expect(lamesDeLaFiche(regle, { lame_destin_1: 'Malchance', lame_destin_2: 'Mortel' })).toEqual({ chance: false, mort: false });
    });

    // Pilote 2.1.0 : une seule case « Lame du Destin N et orientation », comme sur la fiche de PJ.
    it('la lame se lit en tête de la case, pas dans l’orientation', () => {
        const regle = { lames: ['lame_destin_1'] };
        expect(lamesDeLaFiche(regle, { lame_destin_1: 'XIII. La Mort — peur du noir' })).toEqual({ chance: false, mort: true });
        expect(lamesDeLaFiche(regle, { lame_destin_1: '13 - la mort' })).toEqual({ chance: false, mort: true });
        expect(lamesDeLaFiche(regle, { lame_destin_1: 'Lame du Destin XIII : la Mort' })).toEqual({ chance: false, mort: true });
        expect(lamesDeLaFiche(regle, { lame_destin_1: 'Chance : goût du jeu' })).toEqual({ chance: true, mort: false });
        expect(lamesDeLaFiche(regle, { lame_destin_1: 'La Lune — hantée par la mort de sa sœur' })).toEqual({ chance: false, mort: false });
        expect(lamesDeLaFiche(regle, { lame_destin_1: 'Le Bateleur, croit en sa chance' })).toEqual({ chance: false, mort: false });
    });
});

describe('la Constitution baisse les Aptitudes physiques (p. 230)', () => {
    it('de −1 à 8 jusqu’à −8 à 1, rien de 9 à 20', () => {
        expect([20, 9, 8, 5, 1].map(malusDesAptitudesPhysiques)).toEqual([0, 0, 1, 4, 8]);
    });

    it('rien sous 1 (coma, mort) ni pour une Constitution vide', () => {
        expect([0, -1, '', undefined, 'abc'].map(malusDesAptitudesPhysiques)).toEqual([0, 0, 0, 0, 0]);
    });

    it('les Aptitudes ne descendent jamais sous zéro', () => {
        expect(aptitudesPhysiquesEffectives(14, 6)).toBe(11);
        expect(aptitudesPhysiquesEffectives(5, 1)).toBe(0);
    });

    it('le seuil ne baisse que pour un jet sur les Aptitudes physiques', () => {
        const regle = { constitution: 'constitution_score', aptitudesPhysiques: 'aptitudes_physiques' };
        const valeurs = { aptitudes_physiques: 14, habilete: 13, constitution_score: 6 };
        expect(baisseDuSeuilParLaConstitution(regle, 'aptitudes_physiques', valeurs)).toBe(3);
        expect(baisseDuSeuilParLaConstitution(regle, 'habilete', valeurs)).toBe(0);
        expect(baisseDuSeuilParLaConstitution(regle, 'aptitudes_physiques', { ...valeurs, aptitudes_physiques: 2, constitution_score: 1 })).toBe(2);
        expect(baisseDuSeuilParLaConstitution({}, 'aptitudes_physiques', valeurs)).toBe(0);
    });
});

describe('le résultat et la relance', () => {
    it('porte le degré commun et les mots du livre', () => {
        const r = lancerMalefices(9, () => 3, aucune);
        expect(r).toMatchObject({ tagSuccess: true, degre: 'reussite-significative', libelleDuDegre: 'Réussite particulière' });
        expect(lancerMalefices(12, () => 20, { chance: true, mort: false }).libelleDuDegre).toBe('Échec (la Chance)');
    });

    it('un point de Destin relance une seule fois', () => {
        const premier = lancerMalefices(9, () => 15, aucune).malefices;
        expect(relancePossible(premier, 1)).toBe(true);
        expect(relancePossible(premier, 0)).toBe(false);
        const second = relancerMalefices(premier, () => 4).malefices;
        expect(second).toMatchObject({ issue: 'reussite', relance: true, seuil: 9 });
        expect(relancePossible(second, 3)).toBe(false);
    });
});
