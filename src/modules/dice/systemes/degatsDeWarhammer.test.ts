import { describe, it, expect } from 'vitest';
import {
    ZONES_DE_WARHAMMER, critiqueOuMaladresse, degatsDuCoup, inverserLeDe, localiser, localiserLeCoup,
    localiserLeCoupCritique, perdreLesPoints, perteDeBlessures,
} from './degatsDeWarhammer';
import { jugerLeTest, opposerLesTests } from './warhammer';

/**
 * Le coup de Warhammer (4e édition, livre de base français, pages **imprimées** ; PDF = imprimée + 2).
 * Critères C9 à C13 de `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`.
 */

describe('C9 — la localisation, sur le dé inversé (p. 159)', () => {
    it('inverse les deux chiffres ; 00 reste 00', () => {
        expect([23, 5, 10, 90, 99, 100, 0].map(inverserLeDe)).toEqual([32, 50, 1, 9, 99, 100, 100]);
    });

    it('23 devient 32, bras droit ; 05 devient 50, corps ; 00 reste 00, jambe droite', () => {
        expect(localiserLeCoup(23)).toBe('brasDroit');
        expect(localiserLeCoup(5)).toBe('corps');
        expect(localiserLeCoup(100)).toBe('jambeDroite');
        expect(localiserLeCoup(0)).toBe('jambeDroite');
    });

    it.each([
        ['tete', 1, 9], ['brasGauche', 10, 24], ['brasDroit', 25, 44],
        ['corps', 45, 79], ['jambeGauche', 80, 89], ['jambeDroite', 90, 100],
    ])('%s : de %i à %i', (zone, de, a) => {
        expect(localiser(de)).toBe(zone);
        expect(localiser(a)).toBe(zone);
    });

    it('les six zones couvrent les cent faces, sans trou ni recouvrement', () => {
        const comptes = Object.fromEntries(ZONES_DE_WARHAMMER.map(z => [z.cle, 0]));
        for (let de = 1; de <= 100; de++) comptes[localiser(de)]++;
        expect(comptes).toEqual({ tete: 9, brasGauche: 15, brasDroit: 20, corps: 35, jambeGauche: 10, jambeDroite: 11 });
    });
});

describe('C10 — les dégâts et la perte (p. 159, 172)', () => {
    it('Dégâts = Dégâts d’Arme + DR', () => {
        expect(degatsDuCoup(7, 3)).toBe(10);
    });

    it('10 Dégâts, BE 3, cuir à 1 PA : 6 Points de Blessure', () => {
        expect(perteDeBlessures({ degats: 10, bonusDEndurance: 3, armure: 1 })).toBe(6);
    });

    it('zéro ou moins : la cible perd quand même 1 point', () => {
        expect(perteDeBlessures({ degats: 5, bonusDEndurance: 3, armure: 2 })).toBe(1);
        expect(perteDeBlessures({ degats: 2, bonusDEndurance: 4, armure: 5 })).toBe(1);
    });

    it('sans armure sur la zone, seul le BE protège', () => {
        expect(perteDeBlessures({ degats: 8, bonusDEndurance: 3 })).toBe(5);
    });
});

describe('C11 — la jauge s’arrête à 0 (p. 159, 172)', () => {
    it('5 de perte pour 2 restants : 0, À Terre et Blessure critique', () => {
        expect(perdreLesPoints(2, 5)).toEqual({ restants: 0, aTerre: true, blessureCritique: true, depassement: 3 });
    });

    it('la perte exacte met À Terre, sans Blessure critique', () => {
        expect(perdreLesPoints(5, 5)).toEqual({ restants: 0, aTerre: true, blessureCritique: false, depassement: 0 });
    });

    it('tant qu’il reste un point, rien d’autre', () => {
        expect(perdreLesPoints(12, 6)).toEqual({ restants: 6, aTerre: false, blessureCritique: false, depassement: 0 });
    });

    it('déjà à 0, tout nouveau point perdu fait une Blessure critique', () => {
        expect(perdreLesPoints(0, 1)).toMatchObject({ restants: 0, blessureCritique: true, depassement: 1 });
    });
});

describe('C12 — Critique et Maladresse (p. 159-160)', () => {
    it('un double réussi est un Critique, un double raté une Maladresse', () => {
        expect(critiqueOuMaladresse(jugerLeTest(33, 50))).toBe('critique');
        expect(critiqueOuMaladresse(jugerLeTest(66, 50))).toBe('maladresse');
        expect(critiqueOuMaladresse(jugerLeTest(34, 50))).toBeNull();
    });

    it('00 est toujours une Maladresse, 99 aussi, même à 120', () => {
        expect(critiqueOuMaladresse(jugerLeTest(100, 120))).toBe('maladresse');
        expect(critiqueOuMaladresse(jugerLeTest(99, 120))).toBe('maladresse');
    });

    it('sans Critique possible, la Maladresse reste', () => {
        // Se défendre avec Esquive ou Intimidation, ou retenir ses coups (p. 159 et errata, p. 173).
        expect(critiqueOuMaladresse(jugerLeTest(33, 50), { sansCritique: true })).toBeNull();
        expect(critiqueOuMaladresse(jugerLeTest(66, 50), { sansCritique: true })).toBe('maladresse');
    });

    it('le défenseur battu porte quand même son Critique', () => {
        const attaque = jugerLeTest(4, 60);
        const defense = jugerLeTest(33, 45);
        expect(opposerLesTests({ dr: attaque.dr, score: 60 }, { dr: defense.dr, score: 45 }).vainqueur).toBe('premier');
        expect(critiqueOuMaladresse(attaque)).toBeNull();
        expect(critiqueOuMaladresse(defense)).toBe('critique');
    });

    it('Molli : 66 est une Maladresse à −3, et elle l’emporte de 2 sur un 92 à −5 (p. 160)', () => {
        const molli = jugerLeTest(66, 34);
        const adversaire = jugerLeTest(92, 45);
        expect([molli.dr, adversaire.dr]).toEqual([-3, -5]);
        expect(critiqueOuMaladresse(molli)).toBe('maladresse');
        expect(critiqueOuMaladresse(adversaire)).toBeNull();
        expect(opposerLesTests({ dr: molli.dr, score: 34 }, { dr: adversaire.dr, score: 45 }))
            .toMatchObject({ vainqueur: 'premier', dr: 2 });
    });
});

describe('C13 — la localisation d’un Coup Critique (p. 174)', () => {
    it('se lit sur un nouveau d100, sans l’inverser', () => {
        expect(localiserLeCoupCritique(23)).toBe('brasGauche');
        expect(localiserLeCoup(23)).toBe('brasDroit');
        expect(localiserLeCoupCritique(0)).toBe('jambeDroite');
    });
});
