import { describe, it, expect } from 'vitest';
import { premiersSoins, semaineDePendragon } from './soinsDePendragon';

/** Les soins de Pendragon (C3, 02/12/2026) : chapitre 11, p. 192-199 (pages imprimées). */
describe('les Premiers soins (p. 199)', () => {
    it('succès : la Vitesse de guérison, bornée à la blessure ; critique : le double', () => {
        expect(premiersSoins({ issue: 'succes' }, 3, 9, () => 1)).toMatchObject({ rendus: 3, perte: 0, affaibli: false });
        expect(premiersSoins({ issue: 'critique' }, 3, 9, () => 1)).toMatchObject({ rendus: 6 });
        expect(premiersSoins({ issue: 'critique' }, 3, 4, () => 1)).toMatchObject({ rendus: 4 });
    });

    it('échec : rien ; échec critique : 1D3 perdus sans blessure, et Affaibli', () => {
        expect(premiersSoins({ issue: 'echec' }, 3, 9, () => 1)).toMatchObject({ rendus: 0, perte: 0, affaibli: false });
        expect(premiersSoins({ issue: 'echec-critique' }, 3, 9, () => 2)).toMatchObject({ rendus: 0, perte: 2, affaibli: true });
    });
});

describe('la semaine, le dimanche à midi (p. 190, 194, 198-199)', () => {
    const d6 = (...des: number[]) => { let i = 0; return () => des[i++]; };

    it('p. 193 : Sire Cadwallon, en Bonne Santé, gagne sa Vitesse de guérison (3)', () => {
        expect(semaineDePendragon({ affaibli: false, chirurgie: null, guerison: 3, pv: 15, total: 28, d6: d6() }))
            .toMatchObject({ deterioration: 0, gain: 3, pvApres: 18, gueri: false });
    });

    it('Affaibli, Chirurgie ratée : 1D6 de détérioration avant la guérison', () => {
        expect(semaineDePendragon({ affaibli: true, chirurgie: { issue: 'echec' }, guerison: 3, pv: 10, total: 28, d6: d6(4) }))
            .toMatchObject({ deterioration: 4, gain: 3, pvApres: 9, gueri: false });
    });

    it('échec critique de Chirurgie : la détérioration et 1D6 de plus', () => {
        expect(semaineDePendragon({ affaibli: true, chirurgie: { issue: 'echec-critique' }, guerison: 3, pv: 10, total: 28, d6: d6(2, 5) }))
            .toMatchObject({ deterioration: 7, pvApres: 6 });
    });

    it('Chirurgie critique : la Vitesse de guérison en plus ; à la moitié des points de vie, Affaibli se décoche', () => {
        const r = semaineDePendragon({ affaibli: true, chirurgie: { issue: 'critique' }, guerison: 3, pv: 9, total: 28, d6: d6() });
        expect(r).toMatchObject({ deterioration: 0, gain: 6, pvApres: 15, gueri: true });
        expect(r.texte).toContain('Affaibli décoché');
    });

    it('Chirurgie réussie mais sous la moitié : toujours Affaibli ; la guérison ne dépasse pas le total', () => {
        expect(semaineDePendragon({ affaibli: true, chirurgie: { issue: 'succes' }, guerison: 3, pv: 5, total: 28, d6: d6() })).toMatchObject({ pvApres: 8, gueri: false });
        expect(semaineDePendragon({ affaibli: false, chirurgie: null, guerison: 5, pv: 27, total: 28, d6: d6() })).toMatchObject({ gain: 1, pvApres: 28 });
    });
});
