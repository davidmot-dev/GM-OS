import { describe, it, expect } from 'vitest';
import {
    DIFFICULTES_DE_WARHAMMER, LIBELLES_DES_RESULTATS, bonusDeCaracteristique, bonusDeSoutien, cumulerLeTestEtendu,
    estUnDouble, jugerLeTest, opposerLesTests, valeurDeCompetence, valeurModifiee, type ResultatDeWarhammer,
} from './warhammer';

/**
 * Le Test de Warhammer (4e édition, livre de base français, pages **imprimées** ; PDF = imprimée + 2).
 * Critères C1 à C8 de `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`.
 */

describe('les exemples du livre', () => {
    it.each([
        // page, valeur modifiée, dé, réussi, DR
        [152, 49, 21, true, 2],
        [152, 39, 82, false, -5],
        [153, 11, 35, false, -2],
        [154, 47, 4, true, 4],
        [154, 46, 16, true, 3],
        [154, 45, 21, true, 2],
        [154, 63, 91, false, -3],
        [154, 58, 63, false, -1],
        [154, 58, 11, true, 4],
        [155, 58, 42, true, 1],
        [158, 54, 21, true, 3],
    ])('p. %i : %i contre un dé de %i', (_page, valeur, de, reussi, dr) => {
        const test = jugerLeTest(de, valeur);
        expect([test.reussi, test.dr]).toEqual([reussi, dr]);
    });

    it('p. 155 : 59 en Perception, Complexe, deux soutiens — 69, et 74 échoue', () => {
        const v = valeurModifiee({ valeur: 59, difficultes: [-10], soutien: 20 });
        expect(v.total).toBe(69);
        expect(jugerLeTest(74, v.total).reussi).toBe(false);
    });
});

describe('C1 — réussir ou échouer (p. 149-150)', () => {
    it('réussit au seuil, échoue juste au-dessus', () => {
        expect(jugerLeTest(42, 42).reussi).toBe(true);
        expect(jugerLeTest(43, 42).reussi).toBe(false);
    });

    it('01-05 réussit toujours, même sous une valeur nulle ou négative', () => {
        for (const valeur of [0, -20, 3]) {
            expect(jugerLeTest(5, valeur).reussi).toBe(true);
            expect(jugerLeTest(6, valeur).reussi).toBe(false);
        }
    });

    it('96-00 échoue toujours, même au-delà de 100', () => {
        expect(jugerLeTest(95, 140).reussi).toBe(true);
        for (const de of [96, 99, 100]) expect(jugerLeTest(de, 140).reussi).toBe(false);
    });

    it('un 00 se lit 100, que le dé rende 0 ou 100', () => {
        expect(jugerLeTest(0, 50)).toEqual(jugerLeTest(100, 50));
        expect(jugerLeTest(0, 50).de).toBe(100);
    });

    it('dit quand le dé a décidé seul', () => {
        expect(jugerLeTest(3, 0).automatique).toBe('succes');
        expect(jugerLeTest(97, 120).automatique).toBe('echec');
        // Le verdict aurait été le même sans la règle : rien à signaler.
        expect(jugerLeTest(3, 50).automatique).toBeNull();
        expect(jugerLeTest(97, 50).automatique).toBeNull();
    });
});

describe('C2 — les Degrés de Réussite (p. 152-153)', () => {
    it('succès automatique : +1 au moins, ou le DR du lancer s’il est meilleur', () => {
        expect(jugerLeTest(4, 2).dr).toBe(1);
        expect(jugerLeTest(4, 50).dr).toBe(5);
    });

    it('échec automatique : −1 au plus, ou le DR du lancer s’il est pire', () => {
        expect(jugerLeTest(96, 120).dr).toBe(-1);
        expect(jugerLeTest(96, 30).dr).toBe(-6);
    });

    it('la dizaine de 00 vaut 10, et une valeur négative compte pour 0', () => {
        expect(jugerLeTest(100, 50).dr).toBe(-5);
        expect(jugerLeTest(35, -15).dr).toBe(-3);
    });

    it('un DR nul est zéro, jamais « −0 »', () => {
        expect(Object.is(jugerLeTest(45, 42).dr, 0)).toBe(true);
    });
});

describe('C3 — la Difficulté (p. 153, 162)', () => {
    it('les sept de la table', () => {
        expect(DIFFICULTES_DE_WARHAMMER.map(d => [d.label, d.modificateur])).toEqual([
            ['Très Facile', 60], ['Facile', 40], ['Accessible', 20], ['Intermédiaire', 0],
            ['Complexe', -10], ['Difficile', -20], ['Très Difficile', -30],
        ]);
    });

    it('combinées, elles restent entre −30 et +60', () => {
        expect(valeurModifiee({ valeur: 50, difficultes: [-20, -20] })).toEqual({ total: 20, difficulte: -30 });
        expect(valeurModifiee({ valeur: 30, difficultes: [40, 40] })).toEqual({ total: 90, difficulte: 60 });
        // L'exemple de la p. 162 : la neige (−30) et la cible À Terre (+20).
        expect(valeurModifiee({ valeur: 50, difficultes: [-30, 20] })).toEqual({ total: 40, difficulte: -10 });
    });

    it('on borne la somme, pas chaque pas', () => {
        expect(valeurModifiee({ valeur: 50, difficultes: [-20, -20, 40] }).difficulte).toBe(0);
    });

    it('l’Avantage et le Soutien s’ajoutent hors de la borne', () => {
        expect(valeurModifiee({ valeur: 40, difficultes: [60], avantage: 5, soutien: 10 }))
            .toEqual({ total: 160, difficulte: 60 });
    });

    it('un modificateur exceptionnel du MJ aussi (p. 153)', () => {
        expect(valeurModifiee({ valeur: 40, difficultes: [-30], exceptionnel: -20 }).total).toBe(-10);
    });

    it('sans rien, la valeur nue', () => {
        expect(valeurModifiee({ valeur: 42 })).toEqual({ total: 42, difficulte: 0 });
    });
});

describe('C4 — le Tableau des Résultats (p. 152)', () => {
    it.each<[number, number, ResultatDeWarhammer]>([
        [70, 8, 'succes-stupefiant'], [70, 11, 'succes-stupefiant'],
        [70, 21, 'succes-impressionnant'], [70, 31, 'succes-impressionnant'],
        [70, 41, 'succes'], [70, 51, 'succes'],
        [70, 61, 'succes-minime'], [70, 70, 'succes-minime'],
        [42, 45, 'echec-minime'], [42, 51, 'echec-minime'],
        [42, 61, 'echec'], [42, 71, 'echec'],
        [42, 81, 'echec-impressionnant'], [42, 91, 'echec-impressionnant'],
        [32, 95, 'echec-stupefiant'],
    ])('valeur %i, dé %i : %s', (valeur, de, resultat) => {
        expect(jugerLeTest(de, valeur).resultat).toBe(resultat);
    });

    it('un DR 0 distingue le succès minime de l’échec minime', () => {
        expect(jugerLeTest(41, 42)).toMatchObject({ dr: 0, resultat: 'succes-minime' });
        expect(jugerLeTest(43, 42)).toMatchObject({ dr: 0, resultat: 'echec-minime' });
    });

    it('chaque ligne a son nom', () => {
        expect(Object.values(LIBELLES_DES_RESULTATS)).toHaveLength(8);
        expect(LIBELLES_DES_RESULTATS['echec-stupefiant']).toBe('Échec Stupéfiant');
    });
});

describe('C5 — le Soutien (p. 155)', () => {
    it('+10 par personnage, dans la limite du Bonus de Caractéristique', () => {
        expect(bonusDeSoutien(2, 36)).toBe(20);
        expect(bonusDeSoutien(5, 36)).toBe(30);
        expect(bonusDeSoutien(0, 36)).toBe(0);
        expect(bonusDeSoutien(-1, 36)).toBe(0);
        expect(bonusDeSoutien(2, 9)).toBe(0);
    });

    it('le Bonus de Caractéristique est sa dizaine', () => {
        expect([36, 40, 9, 105, -5].map(bonusDeCaracteristique)).toEqual([3, 4, 0, 10, 0]);
    });
});

describe('C6 — compétences de Base et Avancées (p. 118)', () => {
    it('Adhémar, Intelligence 36 : Pari à 36, Guérison hors de portée', () => {
        expect(valeurDeCompetence({ caracteristique: 36, augmentations: 0, avancee: false })).toBe(36);
        expect(valeurDeCompetence({ caracteristique: 36, augmentations: 0, avancee: true })).toBeNull();
    });

    it('Sigrid, Sociabilité 41, 8 Augmentations : 49', () => {
        expect(valeurDeCompetence({ caracteristique: 41, augmentations: 8, avancee: false })).toBe(49);
        expect(valeurDeCompetence({ caracteristique: 36, augmentations: 1, avancee: true })).toBe(37);
    });
});

describe('le double (p. 150)', () => {
    it('11 à 99, et 00', () => {
        expect([11, 55, 99, 100, 0].every(estUnDouble)).toBe(true);
        expect([1, 10, 12, 90].some(estUnDouble)).toBe(false);
        expect(jugerLeTest(33, 50).double).toBe(true);
    });
});

describe('les règles optionnelles, éteintes au départ (Q2)', () => {
    it('DR rapide (p. 152) : la dizaine du dé sur un succès, le calcul normal sur un échec', () => {
        expect(jugerLeTest(36, 58, { drRapide: true }).dr).toBe(3);
        expect(jugerLeTest(82, 39, { drRapide: true }).dr).toBe(-5);
        // Le succès automatique garde son plancher de +1.
        expect(jugerLeTest(4, 58, { drRapide: true }).dr).toBe(1);
    });

    it('Critiques et Maladresses hors combat (p. 153) : Stupéfiant, sans toucher au DR', () => {
        expect(jugerLeTest(44, 45).resultat).toBe('succes-minime');
        expect(jugerLeTest(44, 45, { critiquesHorsCombat: true })).toMatchObject({ resultat: 'succes-stupefiant', dr: 0 });
        expect(jugerLeTest(55, 45, { critiquesHorsCombat: true })).toMatchObject({ resultat: 'echec-stupefiant', dr: -1 });
        expect(jugerLeTest(43, 45, { critiquesHorsCombat: true }).resultat).toBe('succes-minime');
    });
});

describe('le Test étendu (p. 154-155)', () => {
    it('Molli et la serrure : −1 repart de zéro, puis 4, puis 5', () => {
        const totaux: number[] = [];
        [63, 11, 42].reduce((total, de) => {
            const suivant = cumulerLeTestEtendu(total, jugerLeTest(de, 58));
            totaux.push(suivant);
            return suivant;
        }, 0);
        expect(totaux).toEqual([0, 4, 5]);
    });

    it('un DR 0 ne change rien, sauf avec l’option de la p. 155', () => {
        const succes = jugerLeTest(41, 42);
        const echec = jugerLeTest(43, 42);
        expect([cumulerLeTestEtendu(3, succes), cumulerLeTestEtendu(3, echec)]).toEqual([3, 3]);
        const options = { etenduSansZero: true };
        expect([cumulerLeTestEtendu(3, succes, options), cumulerLeTestEtendu(3, echec, options)]).toEqual([4, 2]);
    });
});

describe('C7, C8 — le Test opposé (p. 153-154)', () => {
    /** Un camp : son dé contre sa valeur modifiée, et son score nu pour le départage. */
    const camp = (de: number, score: number, modificateur = 0) => ({ dr: jugerLeTest(de, score + modificateur).dr, score });

    it('Salundra intimide l’officier : 04 sous 47 contre 16 sous 46, DR 4 contre 3', () => {
        expect(opposerLesTests(camp(4, 47), camp(16, 46))).toEqual({ vainqueur: 'premier', dr: 1, auScore: false });
    });

    it('les tourtes : 21 sous 45 contre 91 sous 63, DR final 5', () => {
        expect(opposerLesTests(camp(21, 45), camp(91, 63))).toEqual({ vainqueur: 'premier', dr: 5, auScore: false });
    });

    it('la Maladresse de Molli l’emporte : −3 contre −5, DR final 2 (p. 160)', () => {
        expect(opposerLesTests({ dr: -3, score: 40 }, { dr: -5, score: 60 })).toEqual({ vainqueur: 'premier', dr: 2, auScore: false });
    });

    it('à DR 0 des deux côtés, un échec peut battre un succès : le score parle, pas la réussite', () => {
        // 49 sous 48 est raté, 41 sous 42 est réussi.
        expect(opposerLesTests(camp(49, 48), camp(41, 42))).toEqual({ vainqueur: 'premier', dr: 0, auScore: true });
    });

    it('à DR égal, le score nu décide, pas la valeur modifiée', () => {
        // 30 + 20 = 50 lance 22 : DR 3. 45 lance 11 : DR 3. La valeur modifiée la plus haute perd.
        expect(opposerLesTests(camp(22, 30, 20), camp(11, 45))).toEqual({ vainqueur: 'second', dr: 0, auScore: true });
    });

    it('encore égal : aucun vainqueur, au meneur de choisir', () => {
        expect(opposerLesTests({ dr: 2, score: 45 }, { dr: 2, score: 45 })).toEqual({ vainqueur: null, dr: 0, auScore: false });
    });

    it('l’ordre des camps ne change ni le vainqueur ni l’écart', () => {
        const a = { dr: 2, score: 45 };
        const b = { dr: -3, score: 63 };
        expect(opposerLesTests(b, a)).toEqual({ vainqueur: 'second', dr: 5, auScore: false });
        expect(opposerLesTests({ dr: 1, score: 30 }, { dr: 1, score: 50 }).vainqueur).toBe('second');
    });
});
