import { describe, expect, it } from 'vitest';
import { niveauDuTalent } from './talentsDeWarhammer';

const LIGNES = [{ nom: 't1', niveau: 'n1' }, { nom: 't2', niveau: 'n2' }];

describe('un Talent se lit par son nom', () => {
    it('sans casse ni accents, avec son niveau', () => {
        expect(niveauDuTalent(LIGNES, { t1: 'ame PURE', n1: 2 }, 'Âme pure')).toBe(2);
        expect(niveauDuTalent(LIGNES, { t2: 'Magie des Arcanes (Feu)', n2: '1' }, 'Magie des Arcanes')).toBe(1);
    });

    it('nommé sans niveau, il en vaut un ; absent, zéro', () => {
        expect(niveauDuTalent(LIGNES, { t1: 'Âme pure' }, 'Âme pure')).toBe(1);
        expect(niveauDuTalent(LIGNES, { t1: 'Âme pure', n1: 0 }, 'Âme pure')).toBe(1);
        expect(niveauDuTalent(LIGNES, { n1: 3 }, 'Âme pure')).toBe(0);
        expect(niveauDuTalent(undefined, { t1: 'Âme pure' }, 'Âme pure')).toBe(0);
    });

    it('ne confond pas deux Talents qui commencent pareil', () => {
        expect(niveauDuTalent(LIGNES, { t1: 'Bénignité', n1: 1 }, 'Béni')).toBe(0);
    });
});
