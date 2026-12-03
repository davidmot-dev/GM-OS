import { describe, expect, it } from 'vitest';
import {
    ARMURES_DE_CHEVAL, armureNommee, avertissementDuHarnois, caracteristiquesDuDestrier, epuisement, FOR_DOUTEUSE, guerisonDuCheval, lireLeCheval, montureDuJour, pansage, TABLE_DES_CHEVAUX, typeDeCheval,
} from './ecurieDePendragon';
import { lireLeDestrier, semaineDuCheval } from './destrierDePendragon';
import { degatsNormauxDuCheval } from './montureDePendragon';
import { lireLesDegats } from './tourDePendragon';

// L'écurie de Pendragon (02/12/2026, § 309) — tables 10.1 à 10.6, p. 180-189.

describe('la table des chevaux (tables 10.2 à 10.4, p. 183)', () => {
    it('dix-neuf types, les chevaux de combat seuls entraînés et seuls à charger', () => {
        expect(TABLE_DES_CHEVAUX).toHaveLength(19);
        expect(TABLE_DES_CHEVAUX.filter(l => l.entraine).map(l => l.nom)).toEqual(['Hobby', 'Destrier, petit', 'Destrier, normal', 'Cheval féerique']);
        expect(TABLE_DES_CHEVAUX.filter(l => l.charge !== null)).toHaveLength(4);
    });

    it('le type écrit sur la fiche : « Roncin » = roncin normal, « roncin grand », « Destrier » = normal, « Âne », « Cheval d’attelage »', () => {
        expect(typeDeCheval('Roncin')?.nom).toBe('Roncin, normal');
        expect(typeDeCheval('roncin grand')?.nom).toBe('Roncin, grand');
        expect(typeDeCheval('Destrier')?.nom).toBe('Destrier, normal');
        expect(typeDeCheval('Âne')?.nom).toBe('Âne');
        expect(typeDeCheval('Cheval d’attelage')?.nom).toBe('Cheval d’attelage');
        expect(typeDeCheval('Sommier, fort')?.nom).toBe('Sommier, fort');
        expect(typeDeCheval('licorne')).toBeNull();
    });
});

describe('les chevaux de la fiche', () => {
    it('le destrier garde ses caractéristiques ; la meilleure monture, sa CON et ses PV saisis', () => {
        const v = { horses_war_hp: 50, horses_war_damage: 6, horses_best_type: 'Coursier', horses_best_hp: 52 };
        expect(lireLeCheval(v, 'war')).toMatchObject({ present: true, entraine: true, pv: 50, degatsCharge: 6, degatsNormaux: 3 });
        expect(lireLeCheval(v, 'best')).toMatchObject({ present: true, entraine: false, pv: 52, con: 15, mouvement: 20, degatsCharge: null, degatsNormaux: 2 });
        expect(lireLeCheval(v, 'squire').present).toBe(false);
    });

    it('le petit destrier garde sa FOR 10, signalée', () => {
        expect(lireLeCheval({ horses_squire_type: 'Destrier, petit' }, 'squire')).toMatchObject({ for: 10, douteux: FOR_DOUTEUSE });
        expect(caracteristiquesDuDestrier(typeDeCheval('Destrier, petit')!)).toMatchObject({ horses_war_strength: 10, horses_war_hp: 44, horses_war_damage: 5 });
    });

    it('C1 : la monture du jour, retenue sur la fiche ; vide ou sans cheval, le destrier', () => {
        expect(montureDuJour({ ecurie_monture: 'best', horses_best_type: 'Roncin' })).toBe('best');
        expect(montureDuJour({ ecurie_monture: 'best' })).toBe('war');
        expect(montureDuJour({})).toBe('war');
    });

    it('C1, C2 : la charge et les dégâts normaux suivent la monture du jour ; un roncin ne charge pas', () => {
        const v = { horses_war_damage: 6, horses_best_type: 'Roncin', ecurie_monture: 'best' };
        expect(lireLesDegats('Charge du cheval', v).des).toBe(0);
        expect(degatsNormauxDuCheval(v).des).toBe(3);
        expect(lireLesDegats('Charge du cheval', { ...v, ecurie_monture: 'war' }).des).toBe(6);
        expect(lireLeDestrier({ ...v, ecurie_best_perdus: 4 }).perdus).toBe(4);
    });
});

describe('épuisement, pansage, guérison', () => {
    it('C3 : la table 10.1', () => {
        expect(epuisement('critique').etat).toBe('');
        expect(epuisement('succes').etat).toBe('fatigue');
        expect(epuisement('echec').etat).toBe('epuise');
        expect(epuisement('echec-critique').etat).toBe('mort');
    });
    it('C5 : la table 10.6', () => {
        expect(pansage('succes').malus).toBe(0);
        expect(pansage('echec').malus).toBe(-5);
        expect(pansage('echec-critique').malus).toBe(-10);
    });
    it('C4 : CON/5 ; la semaine rend la guérison et efface la fatigue, pas l’épuisement', () => {
        expect(guerisonDuCheval(18)).toBe(3);
        const fatigue = lireLeDestrier({ horses_best_type: 'Roncin', ecurie_best_perdus: 2, ecurie_best_etat: 'fatigue' }, 'best');
        expect(semaineDuCheval(fatigue).maj).toEqual({ ecurie_best_perdus: 0, ecurie_best_etat: '' });
        const epuise = lireLeDestrier({ horses_best_type: 'Roncin', ecurie_best_perdus: 5, ecurie_best_etat: 'epuise' }, 'best');
        expect(semaineDuCheval(epuise).maj).toEqual({ ecurie_best_perdus: 2 });
    });
});

/** L'armure des chevaux (03/12/2026, « fait l'armure des cheveaux ») : table 10.7, p. 187. */
describe('l’armure portée (table 10.7)', () => {
    it('six armures : trois caparaçons décoratifs, matelassage 1 (FOR 30), demi-gambison 2 (FOR 32), gambison complet 4 (FOR 34)', () => {
        expect(ARMURES_DE_CHEVAL.map(a => [a.armure, a.forMinimum])).toEqual([[0, null], [0, null], [0, null], [1, 30], [2, 32], [4, 34]]);
    });
    it('l’armure du cheval = naturelle + portée ; le tir et la lance la lisent', () => {
        const v = { horses_war_armour: 5, horses_war_strength: 34, horses_war_hp: 55, destrier_harnois: 'Gambison, complet' };
        expect(lireLeCheval(v, 'war')).toMatchObject({ armureNaturelle: 5, armure: 9, harnois: { nom: 'Gambison, complet' } });
        expect(lireLeCheval(v, 'war').harnoisTropLourd).toBeUndefined();
    });
    it('avertir sans refuser : le destrier normal (FOR 32) sous un gambison complet ; une FOR inconnue ; un caparaçon jamais', () => {
        expect(lireLeCheval({ horses_war_armour: 5, horses_war_strength: 32, destrier_harnois: 'gambison, complet' }, 'war'))
            .toMatchObject({ armure: 9, harnoisTropLourd: expect.stringMatching(/demande FOR 34, le cheval n'a que 32/) });
        expect(avertissementDuHarnois(armureNommee('Matelassage, complet')!, null)).toMatch(/n'est pas connue/);
        expect(avertissementDuHarnois(armureNommee('Caparaçon, complet')!, 10)).toBeUndefined();
        const roncin = lireLeCheval({ horses_best_type: 'Roncin', ecurie_best_harnois: 'Matelassage, complet' }, 'best');
        expect(roncin.armure).toBe(5);
        expect(roncin.harnoisTropLourd).toBeUndefined();
    });
});
