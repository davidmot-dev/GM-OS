import { describe, expect, it } from 'vitest';
import { lAvantageAide, type RegleDeWarhammer } from './jetDeWarhammer';
import {
    augmenterLeSort, estUneIncantationCritique, incantationImparfaite, incanter, malusDeTenue, natureDeLaMagie, niDuSort, prixDuComposant,
} from './magieDeWarhammer';
import { jugerLeTest } from './warhammer';

/**
 * T8 — l'incantation (31/12/2026), critères C14 à C20 et C26 de
 * `2026-12-31-warhammer-magie-prieres-corruption.md`. Livre p. 234-238 et errata ; pages **imprimées**.
 */
const regle: RegleDeWarhammer = {
    caracteristiques: ['int', 'fm'], codes: { Int: 'int', FM: 'fm' }, combat: { corpsACorps: ['melee'] },
    lignes: { l1: { nom: 'l1_nom' }, l2: { nom: 'l2_nom' }, l3: { nom: 'l3_nom' } },
    magie: { focalisation: { sort: 'foc_sort', dr: 'foc_dr' } },
};
const fiche = { l1_nom: 'Langue (Magick)', l2_nom: 'Focalisation (Aqshy)', l3_nom: 'Langue (Bretonnien)' };

describe('quel Test est-ce', () => {
    it('Langue (Magick) incante, Focalisation focalise, une autre Langue se parle', () => {
        expect(['l1', 'l2', 'l3', 'melee', undefined].map(c => natureDeLaMagie(regle, c, fiche))).toEqual(['incantation', 'focalisation', null, null, null]);
        expect(natureDeLaMagie(regle, 'langue_magick', {}, 'Langue (Magick)')).toBe('incantation');
    });

    it('un pilote sans le bloc `magie` ne voit rien (C37)', () => {
        const { magie: _, ...sans } = regle;
        expect(natureDeLaMagie(sans, 'l1', fiche)).toBeNull();
        expect(lAvantageAide(sans, 'l1', fiche)).toBe(false);
    });

    it('l’Avantage compte pour l’Incantation, jamais pour la Focalisation (C26, p. 236)', () => {
        expect(['l1', 'l2', 'l3'].map(c => lAvantageAide(regle, c, fiche))).toEqual([true, false, false]);
    });
});

describe('le Sort part-il (C14, C15, C20)', () => {
    it('réussi et au NI : il part ; réussi sous le NI : rien, et l’écart se dit', () => {
        expect(incanter(jugerLeTest(12, 55), 4)).toEqual({ lance: true, manque: 0, ameliorations: 0 });
        expect(incanter(jugerLeTest(31, 55), 4)).toEqual({ lance: false, manque: 2, ameliorations: 0 });
    });

    it('un échec ne lance rien, même un Sort mineur', () => {
        expect(incanter(jugerLeTest(56, 55), 0)).toEqual({ lance: false, manque: 0, ameliorations: 0 });
    });

    it('les améliorations se comptent au-delà du NI (p. 238)', () => {
        const dr6 = { double: false, reussi: true, de: 3, dr: 6 };
        expect([0, 1, 2, 3, 4, 5, 6].map(ni => incanter(dr6, ni).ameliorations)).toEqual([3, 2, 2, 1, 1, 0, 0]);
    });

    it('un grimoire double le NI, la magie focalisée l’annule', () => {
        expect([niDuSort(4), niDuSort(4, { grimoire: true }), niDuSort(4, { focalise: true, grimoire: true }), niDuSort(0, { grimoire: true })]).toEqual([4, 8, 0, 0]);
    });

    it('la tenue retire des DR sans changer un succès en échec, mais le NI peut manquer', () => {
        const test = jugerLeTest(12, 55, {}, malusDeTenue([1, 0, 2], false));
        expect(test).toMatchObject({ reussi: true, dr: 1 });
        expect(incanter(test, 4)).toEqual({ lance: false, manque: 3, ameliorations: 0 });
        expect(incanter(jugerLeTest(54, 55, {}, -1), 0)).toEqual({ lance: false, manque: 1, ameliorations: 0 });
    });
});

describe('l’armure et la tenue (C16, p. 237 et errata)', () => {
    it('la zone la mieux protégée, pas la somme ; une case vide ne compte pas', () => {
        expect([malusDeTenue([]), malusDeTenue([1, 1, 1, 1]), malusDeTenue([0, 3, 1]), malusDeTenue([Number.NaN, 2]), malusDeTenue([0], false), malusDeTenue([2], false)])
            .toEqual([0, -1, -3, -2, -1, -3]);
    });
});

describe('l’Incantation Critique (C17, p. 234)', () => {
    const critique = jugerLeTest(33, 55);

    it('un double réussi, même sous le NI ; un double raté n’en est pas une', () => {
        expect([33, 34, 66].map(de => estUneIncantationCritique(jugerLeTest(de, 55)))).toEqual([true, false, false]);
    });

    it('Puissance totale lance sous le NI, sans amélioration ; les deux autres demandent le NI', () => {
        expect(incanter(critique, 6, 'puissance-totale')).toEqual({ lance: true, manque: 0, ameliorations: 0 });
        expect(incanter(critique, 6, 'force-ineluctable').lance).toBe(false);
        expect(incanter(critique, 6, 'blessure-critique').lance).toBe(false);
        expect(incanter(critique, 0, 'puissance-totale').ameliorations).toBe(1);
    });

    it('Puissance totale ne vaut que sous une Critique', () => {
        expect(incanter(jugerLeTest(34, 55), 6, 'puissance-totale').lance).toBe(false);
    });
});

describe('l’Incantation Imparfaite (C17 à C19, p. 234 et 236)', () => {
    const lire = (de: number, o?: Parameters<typeof incantationImparfaite>[1]) => incantationImparfaite(jugerLeTest(de, 55), o);

    it('un double raté ou réussi : Mineure ; sans double : rien', () => {
        expect(lire(77)).toEqual({ gravite: 'mineure', sansComposant: 'mineure', causes: ['maladresse'] });
        expect(lire(33)).toEqual({ gravite: 'mineure', sansComposant: 'mineure', causes: ['critique'] });
        expect([lire(34), lire(76), lire(28)]).toEqual([null, null, null]);
    });

    it('00 est un double raté', () => {
        expect(lire(100)?.causes).toEqual(['maladresse']);
    });

    it('Diction instinctive protège du double réussi, pas du double raté', () => {
        expect(lire(33, { dictionInstinctive: true })).toBeNull();
        expect(lire(77, { dictionInstinctive: true })?.gravite).toBe('mineure');
    });

    it('près d’une Influence, un 8 aux unités fait une Mineure ; avec un double, une Majeure', () => {
        expect([lire(18, { influence: true })?.gravite, lire(78, { influence: true })?.gravite]).toEqual(['mineure', 'mineure']);
        expect(lire(88, { influence: true })).toEqual({ gravite: 'majeure', sansComposant: 'majeure', causes: ['maladresse', 'influence'] });
        expect(lire(77, { influence: true })?.gravite).toBe('mineure');
    });

    it('un 88 réussi avec Diction instinctive ne garde que le 8 : Mineure', () => {
        expect(incantationImparfaite(jugerLeTest(88, 95), { influence: true, dictionInstinctive: true })).toMatchObject({ gravite: 'mineure', causes: ['influence'] });
        expect(incantationImparfaite(jugerLeTest(88, 95), { influence: true })?.gravite).toBe('majeure');
    });

    it('un composant efface une Mineure et ramène une Majeure à une Mineure ; il coûte le NI en pistoles', () => {
        expect(lire(77, { composant: true })).toEqual({ gravite: null, sansComposant: 'mineure', causes: ['maladresse'] });
        expect(lire(88, { composant: true, influence: true })).toMatchObject({ gravite: 'mineure', sansComposant: 'majeure' });
        expect(lire(34, { composant: true })).toBeNull();
        expect([prixDuComposant(4), prixDuComposant(0)]).toEqual([4, 0]);
    });
});

describe('la Surincantation (C15, p. 238)', () => {
    it('la valeur initiale s’ajoute : 4 DR au-dessus du NI, trois cibles', () => {
        expect(augmenterLeSort('cible', '1', incanter({ double: false, reussi: true, de: 3, dr: 8 }, 4).ameliorations)).toBe('3');
        expect(augmenterLeSort('duree', '1 Round', 1)).toBe('2 Rounds');
        expect(augmenterLeSort('portee', '(Force Mentale) mètres', 1)).toBe('(Force Mentale) mètres × 2');
        expect(augmenterLeSort('cible', 'ZdE (Bonus de Force Mentale) mètres', 2)).toBe('ZdE (Bonus de Force Mentale) mètres × 3');
    });

    it('« Vous », « Contact » et « Instantané » ne s’allongent pas', () => {
        expect([augmenterLeSort('portee', 'Vous', 1), augmenterLeSort('cible', 'Vous', 1), augmenterLeSort('portee', 'Contact', 1), augmenterLeSort('duree', 'Instantané', 1)])
            .toEqual([null, null, null, null]);
    });

    it('le « + » d’une durée qui se prolonge n’entre pas dans le compte', () => {
        expect(augmenterLeSort('duree', '(Bonus de Force Mentale) Rounds +', 0)).toBe('(Bonus de Force Mentale) Rounds +');
        expect(augmenterLeSort('duree', '(Bonus de Force Mentale) Rounds +', 1)).toBe('(Bonus de Force Mentale) Rounds × 2');
    });
});
