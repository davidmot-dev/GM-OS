import { describe, expect, it } from 'vitest';
import { ETATS_DE_WARHAMMER, etatsPortes, malusDesEtats } from './etatsDeWarhammer';
import { calculerWarhammer, direLeChoixDeWarhammer, lAvantageAide, lireLeChoixDeWarhammer, natureDuTest, CHOIX_DE_WARHAMMER, type RegleDeWarhammer } from './jetDeWarhammer';

/** Les États de Warhammer (T6, 30/12/2026, p. 167-169) — critère C22 et l'Avantage des bons Tests (C15). */
const porter = (...noms: string[]) => etatsPortes(noms.map(name => ({ name })));

describe('les États (C22)', () => {
    it('ce sont les douze du livre', () => {
        expect(ETATS_DE_WARHAMMER.map(e => e.nom)).toEqual(['À Terre', 'Assourdi', 'Aveuglé', 'Brisé', 'Empêtré', 'Empoisonné', 'En flammes', 'Exténué', 'Hémorragique', 'Inconscient', 'Sonné', 'Surpris']);
    });

    it('le même État cumulé additionne ses malus : trois Exténué, −30 (p. 167)', () => {
        expect(malusDesEtats(porter('Exténué', 'Exténué', 'Exténué'))).toEqual({ points: -30, etat: 'Exténué 3' });
    });

    it('Exténué et À Terre : −20, et non −30 (p. 167)', () => {
        expect(malusDesEtats(porter('Exténué', 'À Terre'), { 'À Terre': true })).toEqual({ points: -20, etat: 'À Terre' });
    });

    it('un malus limité à certains Tests attend le meneur, un malus général peut s’écarter', () => {
        expect(malusDesEtats(porter('Aveuglé'))).toEqual({ points: 0 });
        expect(malusDesEtats(porter('Sonné'), { Sonné: false })).toEqual({ points: 0 });
    });

    it('À Terre ne se prend qu’une fois ; un statut étranger au livre ne compte pas', () => {
        expect(porter('à terre', 'À Terre', 'Béni').map(e => [e.nom, e.niveau])).toEqual([['À Terre', 1]]);
        expect(etatsPortes(undefined)).toEqual([]);
    });
});

describe('au Test', () => {
    const regle: RegleDeWarhammer = { caracteristiques: ['cc', 'ct', 'fm'], combat: { corpsACorps: ['melee'], projectiles: ['arc'], avantage: ['esquive', 'calme'] } };

    it('le malus des États s’ajoute hors des bornes de la difficulté, et se dit', () => {
        const calcul = calculerWarhammer(regle, { champ: 'cc', score: 45 }, { ...CHOIX_DE_WARHAMMER, difficultes: ['tres-difficile'], etats: -20 }, {});
        expect(calcul.valeur).toBe(-5);
        expect(calcul.explication).toBe('45 − 30 (Très Difficile) − 20 (États)');
    });

    it('la préparation envoyée à la tablette le garde, et refuse un bonus déguisé', () => {
        expect(lireLeChoixDeWarhammer({ ...CHOIX_DE_WARHAMMER, etats: -10 })).toEqual({ ...CHOIX_DE_WARHAMMER, etats: -10 });
        expect(lireLeChoixDeWarhammer({ ...CHOIX_DE_WARHAMMER, etats: 10 })).toBeUndefined();
        expect(lireLeChoixDeWarhammer(CHOIX_DE_WARHAMMER)).toEqual(CHOIX_DE_WARHAMMER);
        expect(direLeChoixDeWarhammer({ ...CHOIX_DE_WARHAMMER, etats: -10 })).toContain('États −10');
    });

    it('l’Avantage aide les Tests de combat et de psychologie, pas les autres (C15)', () => {
        expect(['melee', 'arc', 'esquive', 'calme', 'athletisme', undefined].map(c => lAvantageAide(regle, c, {}))).toEqual([true, true, true, true, false, false]);
        expect([natureDuTest(regle, 'melee', {}), natureDuTest(regle, 'arc', {}), natureDuTest(regle, 'esquive', {})]).toEqual(['corps-a-corps', 'projectiles', null]);
        expect(lAvantageAide({ caracteristiques: [] }, 'melee', {})).toBe(false);
    });
});
