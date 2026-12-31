import { describe, expect, it } from 'vitest';
import { CHOIX_DE_WARHAMMER, calculerWarhammer, direLeChoixDeWarhammer, lireLeChoixDeWarhammer } from '../../dice/systemes/jetDeWarhammer';
import type { RegleDesBlessuresDeWarhammer } from './coupsDeWarhammer';
import { bonusContreUnEmpoigne, empoigneAvec, niveauDEmpetre, peutRompreSansTest, suitesDeLEmpoignade } from './empoignadeDeWarhammer';

/** L'Empoignade (T13, 01/01/2027) : critères C28 à C30, sur les nombres de la maquette A. Pages imprimées. */
const c = (id: string, avantage: number, avec?: string) => ({ id, warhammer: { avantage, ...(avec ? { empoigneAvec: avec } : {}) } });

describe('qui tient qui', () => {
    it('le lien ne vaut que réciproque', () => {
        expect(empoigneAvec([c('a', 1, 'b'), c('b', 0, 'a')], 'a')?.id).toBe('b');
        expect(empoigneAvec([c('a', 1, 'b'), c('b', 0)], 'a')).toBeUndefined();
        expect(empoigneAvec([c('a', 1, 'b')], 'a')).toBeUndefined();
        expect(empoigneAvec([c('a', 1, 'b'), c('b', 0, 'x')], 'a')).toBeUndefined();
        expect(empoigneAvec([c('a', 1)], undefined)).toBeUndefined();
    });
    it('rompre sans Test demande un Avantage supérieur, pas égal (p. 163)', () => {
        expect([peutRompreSansTest(1, 0), peutRompreSansTest(1, 1), peutRompreSansTest(0, 1)]).toEqual([true, false, false]);
    });
    it('compte les États Empêtré, quel que soit le reste', () => {
        expect(niveauDEmpetre([{ name: 'Empêtré' }, { name: 'Sonné' }, { name: 'empêtré' }])).toBe(2);
        expect(niveauDEmpetre(undefined)).toBe(0);
    });
});

describe('les tiers (C30)', () => {
    const plateau = [c('a', 1, 'b'), c('b', 0, 'a'), c('t', 0)];
    it('+ 20 contre le plus faible Avantage, + 10 contre l’autre', () => {
        expect(bonusContreUnEmpoigne(plateau, 'b', 't')).toEqual({ libelle: 'Empoigné, le moins d’Avantage', points: 20 });
        expect(bonusContreUnEmpoigne(plateau, 'a', 't')).toEqual({ libelle: 'Empoigné, le plus d’Avantage', points: 10 });
    });
    it('+ 10 contre chacun à égalité (décision de David)', () => {
        const egal = [c('a', 1, 'b'), c('b', 1, 'a')];
        expect([bonusContreUnEmpoigne(egal, 'a', 't')?.points, bonusContreUnEmpoigne(egal, 'b', 't')?.points]).toEqual([10, 10]);
    });
    it('rien entre les deux Empoignés, ni contre un combattant libre', () => {
        expect(bonusContreUnEmpoigne(plateau, 'b', 'a')).toBeNull();
        expect(bonusContreUnEmpoigne(plateau, 't', 'a')).toBeNull();
        expect(bonusContreUnEmpoigne(plateau, undefined, 'a')).toBeNull();
    });
    it('entre au Test sous le plafond des difficultés, et traverse vers la tablette (p. 162)', () => {
        const regle = { caracteristiques: ['cc'] }, situations = [{ libelle: 'Empoigné, le moins d’Avantage', points: 20 }];
        const calcul = (difficultes: (typeof CHOIX_DE_WARHAMMER)['difficultes']) => calculerWarhammer(regle, { champ: 'cc', score: 45 }, { ...CHOIX_DE_WARHAMMER, difficultes, situations }, {});
        expect(calcul([])).toMatchObject({ valeur: 65, explication: '45 + 20 (Empoigné, le moins d’Avantage)' });
        expect(calcul(['tres-facile']).valeur).toBe(105);
        const choix = { ...CHOIX_DE_WARHAMMER, situations };
        expect(lireLeChoixDeWarhammer(JSON.parse(JSON.stringify(choix)))).toEqual(choix);
        expect(direLeChoixDeWarhammer(choix)).toContain('Empoigné, le moins d’Avantage +20');
        for (const faux of ['x', [{ libelle: 'a' }], [{ libelle: 3, points: 10 }], [{ libelle: 'a', points: 90 }], Array(7).fill(situations[0])]) {
            expect(lireLeChoixDeWarhammer({ ...CHOIX_DE_WARHAMMER, situations: faux })).toBeUndefined();
        }
    });
});

describe('les suites d’un Test de Force gagné (C29)', () => {
    const REGLE: RegleDesBlessuresDeWarhammer = { mecanique: 'warhammer', endurance: 'e', force: 'f', armures: { jambeGauche: 'pa' }, silhouette: 'sil' };
    const suites = (plus: { dr?: number; de?: number; empetre?: number; cible?: Record<string, unknown> } = {}) => suitesDeLEmpoignade({
        regle: REGLE, de: plus.de ?? 18, dr: plus.dr ?? 5, vainqueur: { valeurs: { f: 35 }, empetre: plus.empetre ?? 0 },
        cible: { valeurs: { e: 30, pa: 4, ...plus.cible }, empetre: 1, pointsDeBlessure: 12 },
    });
    it('faire mal : BF + DR, sans armure mais avec l’Endurance, à la zone du dé de Force', () => {
        const { blesser } = suites();
        expect(blesser).toMatchObject({ bonusDeForce: 3, zone: 'jambeGauche', zoneLue: 81, coup: { degats: 8, bonusDEndurance: 3, armure: 0, perte: 5, suite: { restants: 7 } } });
    });
    it('1 Point de Blessure au moins ; la zone suit la silhouette de la cible', () => {
        expect(suites({ dr: 0, cible: { e: 60 } }).blesser.coup.perte).toBe(1);
        expect(suites({ cible: { sil: 'serpent' } }).blesser.zone).not.toBe('jambeGauche');
    });
    it('empêtrer d’un de plus ; se défaire du sien et d’un de plus par DR', () => {
        expect(suites().empetrer).toEqual({ avant: 1, apres: 2 });
        expect(suites({ empetre: 4, dr: 2 }).defaire).toEqual({ avant: 4, apres: 1 });
        expect(suites({ empetre: 1, dr: 0 }).defaire).toEqual({ avant: 1, apres: 0 });
        expect(suites({ empetre: 2, dr: 5 }).defaire.apres).toBe(0);
    });
});
