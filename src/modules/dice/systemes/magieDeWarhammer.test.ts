import { describe, expect, it } from 'vitest';
import { lAvantageAide, type RegleDeWarhammer } from './jetDeWarhammer';
import {
    augmenterLeSort, ecrireLaFocalisation, energieDepensee, estUneIncantationCritique, focalisationPrete, focaliser, incantationImparfaite, incanter,
    interrompreLaFocalisation, lireLaFocalisation, malusDeTenue, natureDeLaMagie, niDuSort, prixDuComposant, sortsDeLaFiche,
} from './magieDeWarhammer';
import { niveauDuTalent } from './talentsDeWarhammer';
import { jugerLeTest } from './warhammer';

/**
 * T8 et T9 — la magie (31/12/2026), critères C14 à C20 et C22 à C27 de
 * `2026-12-31-warhammer-magie-prieres-corruption.md`. Livre p. 144, 154, 234-238 et errata ; pages **imprimées**.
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
        expect(incanter(jugerLeTest(12, 55), 4)).toMatchObject({ lance: true, manque: 0, ameliorations: 0 });
        expect(incanter(jugerLeTest(31, 55), 4)).toMatchObject({ lance: false, manque: 2, ameliorations: 0 });
    });

    it('un échec ne lance rien, même un Sort mineur', () => {
        expect(incanter(jugerLeTest(56, 55), 0)).toMatchObject({ lance: false, manque: 0, ameliorations: 0 });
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
        expect(incanter(test, 4)).toMatchObject({ lance: false, manque: 3, ameliorations: 0 });
        expect(incanter(jugerLeTest(54, 55, {}, -1), 0)).toMatchObject({ lance: false, manque: 1, ameliorations: 0 });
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
        expect(incanter(critique, 6, { choix: 'puissance-totale' })).toMatchObject({ lance: true, manque: 0, ameliorations: 0 });
        expect(incanter(critique, 6, { choix: 'force-ineluctable' }).lance).toBe(false);
        expect(incanter(critique, 6, { choix: 'blessure-critique' }).lance).toBe(false);
        expect(incanter(critique, 0, { choix: 'puissance-totale' }).ameliorations).toBe(1);
    });

    it('Puissance totale ne vaut que sous une Critique', () => {
        expect(incanter(jugerLeTest(34, 55), 6, { choix: 'puissance-totale' }).lance).toBe(false);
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

describe('la Focalisation (C22, C23, p. 154 et 237)', () => {
    const f = (total: number, de: number, o?: Parameters<typeof focaliser>[3], ni = 8) => focaliser(total, jugerLeTest(de, 55), ni, o);

    it('trois Rounds pour un NI 8 : 3, 5, 8, puis le Sort part à NI 0', () => {
        const rounds = [21, 36, 24].reduce<ReturnType<typeof focaliser>[]>((r, de) => [...r, f(r.at(-1)?.total ?? 0, de)], []);
        expect(rounds.map(r => [r.total, r.pret, r.imparfaite])).toEqual([[3, false, null], [5, false, null], [8, true, null]]);
        expect(incanter(jugerLeTest(51, 55), niDuSort(8, { focalise: true }))).toMatchObject({ lance: true, ameliorations: 0 });
    });

    it('un échec retire des DR, sans descendre sous 0 ; l’option « DR 0 » s’y applique', () => {
        expect([f(3, 72).total, f(1, 72).total]).toEqual([1, 0]);
        expect(focaliser(2, jugerLeTest(51, 55), 8).total).toBe(2);
        expect(focaliser(2, jugerLeTest(51, 55), 8, {}, { etenduSansZero: true }).total).toBe(3);
    });

    it('un double réussi : prêt tout de suite, au NI, et une Mineure, sauf Harmonisation aethyrique', () => {
        expect(f(0, 44)).toEqual({ total: 8, pret: true, critique: true, imparfaite: { sansComposant: 'mineure', causes: ['critique'] } });
        expect(f(0, 44, { harmonisation: true })).toEqual({ total: 8, pret: true, critique: true, imparfaite: null });
        expect(f(9, 44).total).toBe(10);
    });

    it('raté sur 00, 99, 90 ou 88 : une Majeure, que l’Harmonisation n’évite pas (p. 237)', () => {
        expect([100, 99, 90, 88].map(de => f(5, de, { harmonisation: true }).imparfaite?.sansComposant)).toEqual(['majeure', 'majeure', 'majeure', 'majeure']);
        expect([f(5, 91).imparfaite, f(5, 50).imparfaite, f(5, 10).imparfaite]).toEqual([null, null, null]);
    });

    it('un 8 aux unités près d’une Influence : Mineure seul, Majeure avec un double', () => {
        expect(f(0, 18, { influence: true }).imparfaite).toEqual({ sansComposant: 'mineure', causes: ['influence'] });
        expect(focaliser(0, jugerLeTest(88, 95), 8, { influence: true }).imparfaite?.sansComposant).toBe('majeure');
        expect(f(0, 88, { influence: true }).imparfaite).toEqual({ sansComposant: 'majeure', causes: ['maladresse', 'influence'] });
    });

    it('le Sort focalisé raté perd l’énergie et fait une Mineure, une seule même sur un double', () => {
        const rate = jugerLeTest(72, 55), double = jugerLeTest(77, 55);
        expect(incantationImparfaite(rate, { focalise: true })).toEqual({ gravite: 'mineure', sansComposant: 'mineure', causes: ['energie-perdue'] });
        expect(incantationImparfaite(double, { focalise: true })?.gravite).toBe('mineure');
        expect(incantationImparfaite(jugerLeTest(78, 55), { focalise: true, influence: true })?.gravite).toBe('majeure');
        expect(incantationImparfaite(rate)).toBeNull();
        expect(energieDepensee(rate, incanter(rate, 0))).toBe(true);
    });

    it('l’énergie part avec le Sort ; réussi sous le NI 0 par la faute de l’armure, elle reste', () => {
        const reussi = jugerLeTest(51, 55), alourdi = jugerLeTest(51, 55, {}, -2);
        expect(energieDepensee(reussi, incanter(reussi, 0))).toBe(true);
        expect(incanter(alourdi, 0).lance).toBe(false);
        expect(energieDepensee(alourdi, incanter(alourdi, 0))).toBe(false);
    });

    it('interrompu : le Calme garde tout, ou tout est perdu avec une Mineure (C24)', () => {
        expect(interrompreLaFocalisation(5, { reussi: true })).toEqual({ total: 5, imparfaite: null });
        expect(interrompreLaFocalisation(5, { reussi: false })).toEqual({ total: 0, imparfaite: 'mineure' });
    });
});

describe('la Focalisation sur la fiche (C27)', () => {
    it('s’écrit, se relit et s’efface', () => {
        const ecrit = ecrireLaFocalisation(regle, { sort: 'Dôme', dr: 5 });
        expect(ecrit).toEqual({ foc_sort: 'Dôme', foc_dr: 5 });
        expect(lireLaFocalisation(regle, ecrit)).toEqual({ sort: 'Dôme', dr: 5 });
        expect(lireLaFocalisation(regle, ecrireLaFocalisation(regle, null))).toBeNull();
    });

    it('un total sans nom de Sort ne compte pas ; un pilote sans `magie` n’écrit rien', () => {
        expect(lireLaFocalisation(regle, { foc_sort: ' ', foc_dr: 1 })).toBeNull();
        expect([lireLaFocalisation({ caracteristiques: [] }, { foc_sort: 'Dôme' }), ecrireLaFocalisation({ caracteristiques: [] }, { sort: 'Dôme', dr: 2 })]).toEqual([null, {}]);
    });

    it('elle ne sert qu’au Sort visé, une fois le NI atteint', () => {
        const cours = { sort: 'Dôme', dr: 7 };
        expect([focalisationPrete(cours, 'dome', 7), focalisationPrete(cours, 'Dôme', 14), focalisationPrete(cours, 'Carreau', 4), focalisationPrete(null, 'Dôme', 0)])
            .toEqual([true, false, false, false]);
    });

    it('les Sorts de la fiche : un NI, ou un Sort mineur ; une Bénédiction n’en est pas un', () => {
        const avec = { ...regle, sorts: [1, 2, 3, 4].map(k => ({ nom: `s${k}`, ni: `s${k}_ni`, portee: `s${k}_p` })) };
        expect(sortsDeLaFiche(avec, { s1: 'Carreau', s1_ni: '4', s1_p: '(Force Mentale) mètres', s2: 'Fléchette', s2_ni: 0, s3: 'Bénédiction de Guérison', s4_ni: 3 })).toEqual([
            { champ: 's1', nom: 'Carreau', ni: 4, portee: '(Force Mentale) mètres' }, { champ: 's2', nom: 'Fléchette', ni: 0 },
        ]);
    });
});

describe('le Contre-sort et la Résistance à la Magie (C25, p. 144 et 237)', () => {
    const sort = jugerLeTest(12, 55); // DR +4
    const contre = (dr: number, score = 50) => ({ dr, score, scoreDuLanceur: 55 });

    it('le Contre-sort l’emporte : rien ne part', () => {
        expect(incanter(sort, 0, { contreSort: contre(6) })).toEqual({ lance: false, dr: -2, manque: 0, ameliorations: 0, dissipe: true });
    });

    it('sinon, le DR final se compare au NI', () => {
        expect(incanter(sort, 3, { contreSort: contre(1) })).toMatchObject({ lance: true, dr: 3, dissipe: false });
        expect(incanter(sort, 4, { contreSort: contre(1) })).toMatchObject({ lance: false, dr: 3, manque: 1, dissipe: false });
        expect(incanter(sort, 4, { contreSort: contre(-3) })).toMatchObject({ lance: true, dr: 7, ameliorations: 1 });
    });

    it('à DR égaux, la valeur départage ; à égalité parfaite, le Sort garde un DR de 0', () => {
        expect(incanter(sort, 0, { contreSort: contre(4, 60) }).dissipe).toBe(true);
        expect(incanter(sort, 0, { contreSort: contre(4, 50) })).toMatchObject({ lance: true, dr: 0 });
        expect(incanter(sort, 0, { contreSort: contre(4, 55) })).toMatchObject({ lance: true, dr: 0 });
    });

    it('deux Tests ratés : le moins mauvais l’emporte, et son DR final compte', () => {
        expect(incanter(jugerLeTest(62, 55), 2, { contreSort: contre(-4) })).toMatchObject({ lance: true, dr: 3 });
    });

    it('Force inéluctable ignore le Contre-sort si le DR suffit ; Puissance totale peut être dissipée', () => {
        const critique = jugerLeTest(11, 55); // DR +4
        expect(incanter(critique, 4, { choix: 'force-ineluctable', contreSort: contre(9) })).toMatchObject({ lance: true, dr: 4, dissipe: false });
        expect(incanter(critique, 5, { choix: 'force-ineluctable', contreSort: contre(9) }).dissipe).toBe(true);
        expect(incanter(critique, 9, { choix: 'puissance-totale', contreSort: contre(9) }).dissipe).toBe(true);
        expect(incanter(critique, 9, { choix: 'puissance-totale', contreSort: contre(2) }).lance).toBe(true);
    });

    it('la Résistance à la Magie retire 2 DR par niveau', () => {
        expect(incanter(sort, 0, { resistance: 1 })).toMatchObject({ lance: true, dr: 2, ameliorations: 1 });
        expect(incanter(sort, 3, { resistance: 1 })).toMatchObject({ lance: false, dr: 2, manque: 1 });
        expect(incanter(sort, 3, { resistance: 1, contreSort: contre(-3) })).toMatchObject({ lance: true, dr: 5 });
    });

    it('« Résistance (Magie) » est un autre Talent', () => {
        const lignes = [{ nom: 't1', niveau: 't1_n' }, { nom: 't2', niveau: 't2_n' }];
        expect(niveauDuTalent(lignes, { t1: 'Résistance à la Magie', t1_n: 2, t2: 'Résistance (Magie)', t2_n: 1 }, 'Résistance à la Magie')).toBe(2);
    });
});
