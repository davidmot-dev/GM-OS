import { describe, expect, it } from 'vitest';
import { COMPETENCES_DU_LIVRE, competenceDuLivre, lireLeCodeDeCaracteristique } from './competencesDeWarhammer';
import { lAvantageAide, lireLeScore, natureDuTest, seProposeAuJet, type RegleDeWarhammer } from './jetDeWarhammer';

/** Les lignes libres de la feuille (T9, 31/12/2026), p. 118 à 133. */
describe('les Compétences du livre', () => {
    it('vingt-cinq de Base et vingt Avancées (p. 118)', () => {
        expect(COMPETENCES_DU_LIVRE.filter(c => !c.avancee)).toHaveLength(25);
        expect(COMPETENCES_DU_LIVRE.filter(c => c.avancee)).toHaveLength(20);
    });

    it.each([
        ['Projectiles (Arc)', 'Projectiles', 'CT', true],
        ['savoir (loi)', 'Savoir', 'Int', true],
        ['Resistance a l\'alcool', 'Résistance à l’alcool', 'E', false],
        ['Résistance', 'Résistance', 'E', false],
        ['Corps à corps (Escrime)', 'Corps à corps', 'CC', false],
        ['Métier : forgeron', 'Métier', 'Dex', true],
    ])('« %s »', (ecrit, nom, caracteristique, avancee) => {
        expect(competenceDuLivre(ecrit)).toEqual({ nom, caracteristique, avancee });
    });

    it('un nom voisin n’est pas reconnu', () => {
        expect(['Artillerie', 'Voilier', '', undefined].map(competenceDuLivre)).toEqual([null, null, null, null]);
    });

    it('la colonne Caractéristique se lit, un nombre seul ne dit rien', () => {
        expect(['Ag', 'fm 34', '34 Int', '34', 'Agilité', '', undefined].map(lireLeCodeDeCaracteristique)).toEqual(['Ag', 'FM', 'Int', null, null, null, null]);
    });
});

describe('une ligne libre au jet', () => {
    const regle: RegleDeWarhammer = {
        caracteristiques: ['cc', 'ct', 'intelligence', 'agilite'], saisie: 'augmentations', combat: { corpsACorps: [] },
        codes: { CC: 'cc', CT: 'ct', Int: 'intelligence', Ag: 'agilite' },
        lignes: { l1: { nom: 'l1_nom', caracteristique: 'l1_car' } },
    };
    const fiche = (l1_nom: string, l1: number | string, l1_car = '') => ({ cc: 31, ct: 40, intelligence: 36, agilite: 28, l1_nom, l1, l1_car });

    it('un arc : CT, Avancée, et il porte un tir', () => {
        const arc = fiche('Projectiles (Arc)', 5);
        expect(lireLeScore(regle, 'l1', arc)).toMatchObject({ score: 45, augmentations: 5, caracteristique: { champ: 'ct', valeur: 40 } });
        expect([natureDuTest(regle, 'l1', arc), lAvantageAide(regle, 'l1', arc)]).toEqual(['projectiles', true]);
        expect(seProposeAuJet(regle, 'l1', fiche('Projectiles (Arc)', ''))).toBe(false);
    });

    it('une seconde mêlée est de Base : elle se teste sans Augmentation', () => {
        const melee = fiche('Corps à corps (Parade)', '');
        expect(lireLeScore(regle, 'l1', melee)?.score).toBe(31);
        expect([natureDuTest(regle, 'l1', melee), seProposeAuJet(regle, 'l1', melee)]).toEqual(['corps-a-corps', true]);
    });

    it('la Caractéristique écrite sur la ligne passe avant le livre', () => {
        expect(lireLeScore(regle, 'l1', fiche('Savoir (Loi)', 10, 'Ag'))).toMatchObject({ score: 38, caracteristique: { champ: 'agilite' } });
        expect(natureDuTest(regle, 'l1', fiche('Savoir (Loi)', 10))).toBeNull();
    });

    it('un nom inconnu sans Caractéristique ne se lance pas sous ses seules Augmentations', () => {
        const lu = lireLeScore(regle, 'l1', fiche('Cuisine de Halfling', 10));
        expect(lu?.score).toBeNull();
        expect(lu?.refus).toContain('« Cuisine de Halfling »'.slice(2, -2));
        expect(lireLeScore(regle, 'l1', fiche('Cuisine de Halfling', 10, 'Int'))?.score).toBe(46);
    });
});
