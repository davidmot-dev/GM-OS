import { describe, expect, it } from 'vitest';
import brut from '../../../../docs/systems/warhammer/sorts/catalogue.json?raw';
import { lireLeReferentiel, type EntreeDeReferentiel } from '../../session/logic/referentiels';
import { augmenterLeSort } from './magieDeWarhammer';
import { augmenterLaPriere, natureDeLaPriere } from './prieresDeWarhammer';
import { estUnSortDeContact, lireLeProjectile } from './projectileDeWarhammer';

/**
 * **Le catalogue des Sorts et des prières** (01/01/2027, tâche T15, critère C38) : livre de base français, p. 221 à 257,
 * errata compris. Le compte vient du livre ; les règles de GM-OS lisent ce que le catalogue écrit sur la fiche.
 */
const entrees = lireLeReferentiel(JSON.parse(brut))!.entrees;
const liste = (e: EntreeDeReferentiel) => String(e.details?.Liste);
const benedictions = entrees.filter(e => liste(e) === 'Bénédiction');
const miracles = entrees.filter(e => liste(e).startsWith('Miracle'));
const sorts = entrees.filter(e => !benedictions.includes(e) && !miracles.includes(e));
const trouver = (nom: string) => entrees.find(e => e.nom === nom)!;

describe('C38 — le compte', () => {
    it('135 Sorts, 19 Bénédictions, 60 Miracles', () => {
        expect([sorts.length, benedictions.length, miracles.length]).toEqual([135, 19, 60]);
    });

    it('chaque liste porte son nombre', () => {
        const comptes: Record<string, number> = {};
        for (const e of entrees) comptes[liste(e)] = (comptes[liste(e)] ?? 0) + 1;
        const huit = ['de la Bête', 'de la Lumière', 'de la Mort', 'de la Vie', 'des Cieux', 'des Ombres', 'du Feu', 'du Métal'];
        expect(comptes).toEqual({
            Bénédiction: 19, 'Sort mineur': 25, 'Sort d’Arcane': 23, ...Object.fromEntries(huit.map(d => [`Domaine ${d}`, 8])),
            'Domaine de la Magie naturelle': 6, 'Domaine de la Sorcellerie': 6, 'Domaine de la Démonologie': 4, 'Domaine de la Nécromancie': 4,
            'Domaine de Nurgle': 1, 'Domaine de Slaanesh': 1, 'Domaine de Tzeentch': 1, 'Miracle d’Ulric': 6,
            ...Object.fromEntries(['Manann', 'Morr', 'Myrmidia', 'Ranald', 'Rhya', 'Shallya', 'Sigmar', 'Taal', 'Verena'].map(d => [`Miracle de ${d}`, 6])),
        });
    });

    it('tout est rempli ; seul un Sort a un NI, et un nom ne revient pas dans sa liste', () => {
        for (const e of entrees) {
            const d = e.details!;
            expect([d['Portée'], d.Cible, d['Durée'], e.description].every(v => typeof v === 'string' && v.trim() !== ''), e.nom).toBe(true);
            expect(Number(d.Page) >= 221 && Number(d.Page) <= 257 && e.description!.endsWith(`(p. ${d.Page})`), e.nom).toBe(true);
            expect(typeof d.NI, e.nom).toBe(sorts.includes(e) ? 'number' : 'undefined');
        }
        expect(new Set(entrees.map(e => `${liste(e)}|${e.nom}`)).size).toBe(214);
    });

    it.each([
        ['Encalminé', 'Portée', '(Bonus d’Initiative) kilomètres'], ['Vents favorables', 'Portée', '(Bonus d’Initiative) kilomètres'],
        ['Créer un petit animal', 'Durée', 'Instantané'], ['Déplacement d’objet', 'Portée', '(Force Mentale) mètres'],
        ['Comète de Cassandora', 'Cible', 'ZdE (Bonus d’Initiative) mètres'], ['Ironie du Destin', 'Cible', 'ZdE (Bonus d’Initiative) mètres'],
        ['Pensée rapide', 'Durée', '(Bonus de Force Mentale) Rounds'], ['L’Or des fous', 'Durée', '(Force Mentale) minutes'],
    ])('l’errata y est : %s, %s', (nom, detail, valeur) => {
        expect(trouver(nom).details![detail]).toBe(valeur);
    });
});

describe('les règles lisent ce que le catalogue écrit', () => {
    it('les Projectiles magiques, et eux seuls, avec leurs Dégâts', () => {
        const lus = Object.fromEntries(sorts.flatMap(e => {
            const p = lireLeProjectile(e.description);
            return p ? [[e.nom, `${p.degats ?? 'à saisir'}${p.ignoreArmure ? ' sans PA' : ''}${p.ignoreEndurance ? ' sans BE' : ''}`]] : [];
        }));
        expect(lus).toEqual({
            Drain: '0 sans PA', Fléchette: '0', 'Attaques en chaîne': '4', Carreau: '4', Explosion: '3', Souffle: 'à saisir',
            'La lance d’Ambre': '12', 'Arc de T’Essla': '10', 'Comète de Cassandora': '12', 'Grands feux d’U’Zhul': '10 sans PA',
            'Mur de feu': 'à saisir', 'Creuset de Chamon': 'à saisir sans BE', 'Transmutation de Chamon': 'à saisir sans BE',
            'Caresse de Laniph': '6 sans PA sans BE', 'Vol de vie': '6 sans PA', 'Vortex d’âmes': '10 sans PA sans BE',
            'Crâne hurlant': 'à saisir', 'Flot de Corruption': 'à saisir sans PA',
        });
    });

    it('une Bénédiction se reconnaît à son nom, un Miracle aussi', () => {
        expect(benedictions.filter(e => natureDeLaPriere(e.nom) !== 'benediction')).toEqual([]);
        expect(miracles.filter(e => natureDeLaPriere(e.nom) !== 'miracle').map(e => e.nom)).toEqual([]);
    });

    it('seule une valeur s’allonge : ni « Toucher », ni « Spécial », ni « Jusqu’au lever du soleil »', () => {
        const allongees = (axe: 'portee' | 'cible' | 'duree', detail: string) => new Set(sorts.concat(miracles).flatMap(e => {
            const base = String(e.details![detail]);
            return (sorts.includes(e) ? augmenterLeSort(axe, base, 1) : augmenterLaPriere('miracle', axe, base, 1)) === null ? [] : [base];
        }));
        for (const [axe, detail] of [['portee', 'Portée'], ['cible', 'Cible'], ['duree', 'Durée']] as const) {
            for (const base of allongees(axe, detail)) expect(base, detail).toMatch(/^\d|^(ZdE )?\((Bonus|Force|Sociab|Initia|Intell|diam)/);
        }
        expect(augmenterLeSort('portee', 'Toucher', 1)).toBeNull();
        expect(augmenterLeSort('duree', '(Bonus de Force Mentale) Rounds +', 1)).toBe('(Bonus de Force Mentale) Rounds × 2');
    });

    it('« Toucher » et « Contact » sont des Sorts de contact', () => {
        expect(sorts.filter(e => /^(Contact|Toucher)$/.test(String(e.details!['Portée']))).every(e => estUnSortDeContact({ portee: String(e.details!['Portée']) }))).toBe(true);
    });
});
