import { describe, it, expect } from 'vitest';
import {
    ZONES_DE_WARHAMMER, armureContreLArme, critiqueOuMaladresse, degatsDuCoup, effetsSurLesDegats, inverserLeDe, localiser, localiserLeCoup,
    SILHOUETTES_DE_WARHAMMER, libelleDeZone, lireLaSilhouette, localiserLeCoupCritique, perdreLesPoints, perteDeBlessures, zonesDe, type SilhouetteDeWarhammer,
} from './degatsDeWarhammer';
import type { AtoutDArme } from './atoutsDeWarhammer';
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

describe('C10 — les Atouts et Défauts qui changent le compte (T8, p. 298-299)', () => {
    const avec = (...cles: AtoutDArme[]) => new Set(cles);

    it('Dévastatrice : 34 contre 52, le DR 2 ou l’unité 4, le plus haut', () => {
        expect(jugerLeTest(34, 52).dr).toBe(2);
        expect(effetsSurLesDegats(avec('devastatrice'), { de: 34, dr: 2 })).toEqual({ dr: 4, percutante: 0 });
        expect(effetsSurLesDegats(avec('devastatrice'), { de: 32, dr: 5 })).toEqual({ dr: 5, percutante: 0 });
    });

    it('Percutante ajoute l’unité au DR ; un 0 n’ajoute rien', () => {
        expect(effetsSurLesDegats(avec('percutante'), { de: 34, dr: 2 })).toEqual({ dr: 2, percutante: 4 });
        expect(effetsSurLesDegats(avec('percutante'), { de: 40, dr: 2 })).toEqual({ dr: 2, percutante: 0 });
        expect(effetsSurLesDegats(avec('percutante', 'devastatrice'), { de: 34, dr: 2 })).toEqual({ dr: 4, percutante: 4 });
    });

    it('Épuisante ne les donne que le Tour d’une Charge', () => {
        const atouts = avec('percutante', 'devastatrice', 'epuisante');
        expect(effetsSurLesDegats(atouts, { de: 34, dr: 2 })).toEqual({ dr: 2, percutante: 0 });
        expect(effetsSurLesDegats(atouts, { de: 34, dr: 2, charge: true })).toEqual({ dr: 4, percutante: 4 });
    });

    it.each([
        ['maille, 3 PA', 3, 0, 2], ['cuir seul', 1, 1, 0], ['cuir sous maille', 3, 1, 1], ['sans armure', 0, 0, 0], ['plus de cuir que de PA', 1, 4, 0],
    ])('Perforante : %s', (_nom, armure, sansMetal, reste) => {
        expect(armureContreLArme(armure, avec('perforante'), sansMetal)).toBe(reste);
    });

    it('Inoffensive double les PA, et peut ne rien retirer', () => {
        expect(armureContreLArme(2, avec('inoffensive'))).toBe(4);
        expect(perteDeBlessures({ degats: 5, bonusDEndurance: 3, armure: 4, inoffensive: true })).toBe(0);
        expect(armureContreLArme(2, avec())).toBe(2);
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

    it('Empaleuse : un multiple de 10 réussi aussi ; raté, ce n’est pas une Maladresse (p. 298)', () => {
        const empaleuse = { empaleuse: true };
        expect(critiqueOuMaladresse(jugerLeTest(30, 50))).toBeNull();
        expect(critiqueOuMaladresse(jugerLeTest(30, 50), empaleuse)).toBe('critique');
        expect(critiqueOuMaladresse(jugerLeTest(60, 50), empaleuse)).toBeNull();
        expect(critiqueOuMaladresse(jugerLeTest(33, 50), empaleuse)).toBe('critique');
        expect(critiqueOuMaladresse(jugerLeTest(100, 120), empaleuse)).toBe('maladresse');
        expect(critiqueOuMaladresse(jugerLeTest(30, 50), { ...empaleuse, sansCritique: true })).toBeNull();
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

describe('les silhouettes des créatures (T12, C33, C34, p. 310)', () => {
    const dit = (de: number, s: SilhouetteDeWarhammer) => libelleDeZone(localiser(de, s), s);
    it.each<[SilhouetteDeWarhammer, [number, number, string][]]>([
        ['serpent', [[1, 19, 'Tête'], [20, 100, 'Corps']]],
        ['araignee', [[1, 9, 'Tête'], [10, 79, 'Pattes'], [80, 100, 'Abdomen']]],
        ['quadrupede', [[1, 9, 'Tête'], [10, 24, 'Patte avant gauche'], [25, 44, 'Patte avant droite'], [45, 79, 'Corps'], [80, 89, 'Patte arrière gauche'], [90, 100, 'Patte arrière droite']]],
        ['oiseau', [[1, 9, 'Tête'], [10, 24, 'Aile gauche'], [25, 44, 'Aile droite'], [45, 79, 'Corps'], [80, 89, 'Patte gauche'], [90, 100, 'Patte droite']]],
    ])('%s : chaque face du d100 a sa zone', (silhouette, attendu) => {
        for (const [de, a, zone] of attendu) for (let n = de; n <= a; n++) expect(dit(n, silhouette)).toBe(zone);
        expect(zonesDe(silhouette)).toHaveLength(attendu.length);
    });

    it('le dé d’attaque s’inverse, celui d’un Coup Critique non', () => {
        // 81 se lit 18 : la tête d'un serpent, le bras gauche d'un humanoïde.
        expect([localiserLeCoup(81, 'serpent'), localiserLeCoup(81)]).toEqual(['tete', 'brasGauche']);
        expect(libelleDeZone(localiserLeCoupCritique(81, 'araignee'), 'araignee')).toBe('Abdomen');
        expect(localiser(0, 'serpent')).toBe('corps');
    });

    it('une aile est un bras : son armure, et le Tableau des Critiques des bras (C34)', () => {
        expect(zonesDe('oiseau').filter(z => z.label.startsWith('Aile')).map(z => z.cle)).toEqual(['brasGauche', 'brasDroit']);
    });

    it('la fiche la dit en toutes lettres ; vide, un humanoïde ; un mot inconnu se signale', () => {
        expect(['Quadrupède', ' araignée géante', 'SERPENT', 'oiseau', 'Humanoïde', '', undefined, 'dragon'].map(lireLaSilhouette))
            .toEqual(['quadrupede', 'araignee', 'serpent', 'oiseau', 'humanoide', 'humanoide', 'humanoide', null]);
        expect(Object.values(SILHOUETTES_DE_WARHAMMER).map(s => lireLaSilhouette(s.label))).toEqual(Object.keys(SILHOUETTES_DE_WARHAMMER));
    });
});
