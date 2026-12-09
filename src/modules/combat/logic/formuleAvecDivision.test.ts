import { describe, it, expect, vi, afterEach } from 'vitest';
import { evaluerUneFormuleDeDes, resolveInitiativeFormula } from './CombatRules';
import { DiceEngine } from '../../dice/DiceEngine';
import type { Combatant } from '../types';

/**
 * Ce que ces tests protègent : **l'initiative de Maléfices** — la moyenne
 * d'Aptitudes physiques et d'Habileté, arrondie à l'inférieur (livre de base,
 * p. 225). Le 2026-12-09, `(aptitudes_physiques + habilete) / 2` rendait 27
 * pour 14 et 13 : les parenthèses étaient effacées et la division ignorée.
 */
const combattant = { id: 'antonin', name: 'Antonin' } as Combatant;
const valeurs: Record<string, number> = { aptitudes_physiques: 14, habilete: 13 };
const resolver = (nom: string) => valeurs[nom] ?? 0;

afterEach(() => vi.restoreAllMocks());

describe('une formule qui divise', () => {
    it('rend la moyenne arrondie à l’inférieur (14 et 13 → 13)', () => {
        expect(resolveInitiativeFormula({ formula: '(aptitudes_physiques + habilete) / 2', combatant: combattant, resolver })).toBe(13);
    });

    it('respecte les priorités et les parenthèses', () => {
        expect(evaluerUneFormuleDeDes('2 + 3 * 4')).toBe(14);
        expect(evaluerUneFormuleDeDes('(2 + 3) * 4')).toBe(20);
        expect(evaluerUneFormuleDeDes('-7 / 2')).toBe(-4);
    });

    it('lance les dés avant de calculer, et lit la face selon le jeu', () => {
        vi.spyOn(DiceEngine, 'roll').mockReturnValue(10);
        expect(evaluerUneFormuleDeDes('(1d10 + 5) / 2')).toBe(7);
        expect(evaluerUneFormuleDeDes('(1d10 + 5) / 2', f => (f === 10 ? 0 : f))).toBe(2);
    });

    it('refuse une formule mal formée au lieu d’inventer un nombre', () => {
        expect(() => evaluerUneFormuleDeDes('(2 + 3')).toThrow();
        expect(() => evaluerUneFormuleDeDes('4 / 0')).toThrow();
    });

    it('une formule sans division garde le chemin d’avant', () => {
        expect(resolveInitiativeFormula({ formula: 'aptitudes_physiques + habilete', combatant: combattant, resolver })).toBe(27);
    });
});

/**
 * Pilote 2.1.0 (09/12, « oui aux deux ») : les Aptitudes physiques baissent de
 * 1 à 8 sous une Constitution de 9 (p. 230), et l'initiative les lit baissées.
 * Le facteur final annule la baisse sous 1 (coma, ou Constitution jamais saisie).
 */
describe('min et max', () => {
    const INITIATIVE_2_1_0 = '(max(0, aptitudes_physiques - min(8, max(0, 9 - constitution_score))'
        + ' * min(1, max(0, constitution_score))) + habilete) / 2';
    const initiative = (aptitudes_physiques: number, habilete: number, constitution_score?: number) =>
        resolveInitiativeFormula({
            formula: INITIATIVE_2_1_0,
            combatant: combattant,
            resolver: nom => ({ aptitudes_physiques, habilete, constitution_score } as Record<string, number | undefined>)[nom] ?? 0,
        });

    it('se calculent, imbriqués, avec plusieurs arguments', () => {
        expect(evaluerUneFormuleDeDes('min(8, 3)')).toBe(3);
        expect(evaluerUneFormuleDeDes('max(0, 2 - 5)')).toBe(0);
        expect(evaluerUneFormuleDeDes('MAX(1, min(9, 4), 2) * 2')).toBe(8);
    });

    it('refusent une fonction sans parenthèses', () => {
        expect(() => evaluerUneFormuleDeDes('max 3')).toThrow();
        expect(() => evaluerUneFormuleDeDes('min(3, 4')).toThrow();
    });

    it('l’initiative de Maléfices suit la Constitution', () => {
        expect(initiative(14, 13, 15)).toBe(13);
        // Constitution 6 : −3 aux Aptitudes physiques, (11 + 13) / 2.
        expect(initiative(14, 13, 6)).toBe(12);
        // Constitution 1 : −8, (6 + 13) / 2.
        expect(initiative(14, 13, 1)).toBe(9);
        // Jamais sous zéro.
        expect(initiative(5, 13, 1)).toBe(6);
        // Constitution absente ou au coma : pas de baisse.
        expect(initiative(14, 13)).toBe(13);
        expect(initiative(14, 13, -1)).toBe(13);
    });
});
