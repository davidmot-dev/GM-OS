import { describe, it, expect } from 'vitest';
import { bornesDuChamp, borner, horsBornes } from './bornesDuChamp';

/**
 * **Les bornes d'un champ nombre, sur demande du pilote** — Rêve de Dragon, 09/12/2026 :
 * la Destinée de 0 à 7, le Moral de −3 à +3 (livre 2.3.1). Choix de David : « sur demande
 * du pilote » ; le `max` des pilotes forgés reste sans effet.
 */
describe('bornesDuChamp', () => {
    it('le Moral de Rêve de Dragon : de −3 à +3', () => {
        const b = bornesDuChamp({ bornes: { min: -3, max: 3 } });
        expect(b).toEqual({ min: -3, max: 3 });
        expect(borner(5, b)).toBe(3);
        expect(borner(-4, b)).toBe(-3);
        expect(borner(-2, b)).toBe(-2);
    });

    it('la Destinée : au dixième près, de 0 à 7', () => {
        const b = bornesDuChamp({ bornes: { min: 0, max: 7 } });
        expect(borner(6.5, b)).toBe(6.5);
        expect(borner(9, b)).toBe(7);
        expect(borner(-1, b)).toBe(0);
    });

    it('sans bornes, rien n’est borné : le max d’un pilote forgé reste sans effet', () => {
        const b = bornesDuChamp({});
        expect(b).toEqual({});
        expect(borner(42, b)).toBe(42);
        expect(horsBornes(42, b)).toBe(false);
    });

    it('le plafond lu sur un autre champ (maxSur) s’ajoute : le plus bas l’emporte', () => {
        expect(bornesDuChamp({ bornes: { min: 0, max: 7 } }, 4)).toEqual({ min: 0, max: 4 });
        expect(bornesDuChamp({ bornes: { min: 0, max: 7 } }, 9)).toEqual({ min: 0, max: 7 });
        expect(bornesDuChamp({}, 5)).toEqual({ max: 5 });
    });

    it('des bornes inversées ou illisibles ne bornent rien (le contrôle du pilote les signale)', () => {
        expect(bornesDuChamp({ bornes: { min: 5, max: 1 } })).toEqual({});
        expect(bornesDuChamp({ bornes: { min: 5, max: 1 } }, 3)).toEqual({ max: 3 });
        expect(bornesDuChamp({ bornes: { min: Number.NaN, max: '7' as unknown as number } })).toEqual({});
    });

    it('une valeur déjà hors bornes se signale ; une saisie illisible passe telle quelle', () => {
        const b = { min: -3, max: 3 };
        expect(horsBornes(4, b)).toBe(true);
        expect(horsBornes(-3, b)).toBe(false);
        expect(Number.isNaN(borner(Number.NaN, b))).toBe(true);
    });
});
