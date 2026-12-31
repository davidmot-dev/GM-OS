import { describe, expect, it } from 'vitest';
import {
    compterLesMutations, corpsOuEsprit, corruptionApresMutation, direLeBareme, doitContenirLaCorruption, inscrireLaMutation, limiteFranchie, lireLaCorruption,
    lireLaRace, pointsDeLExposition, seuilDeCorruption, type ExpositionDeWarhammer,
} from './corruptionDeWarhammer';
import type { RegleDeWarhammer } from './jetDeWarhammer';
import { jugerLeTest } from './warhammer';

/** T1 (31/12/2026) : C1, C3 à C6, p. 182-185 (pages imprimées). */
const MOLLI = { forceMentale: 34, endurance: 41 };

describe('C1 — ce qu’une exposition fait gagner (p. 182-183)', () => {
    const gains = (e: ExpositionDeWarhammer) => [
        { reussi: false, dr: -3 }, { reussi: false, dr: 0 }, { reussi: true, dr: 0 }, { reussi: true, dr: 1 },
        { reussi: true, dr: 2 }, { reussi: true, dr: 3 }, { reussi: true, dr: 4 }, { reussi: true, dr: 7 },
    ].map(t => pointsDeLExposition(e, t));

    it('Mineure, Modérée, Majeure', () => {
        expect(gains('mineure')).toEqual([1, 1, 0, 0, 0, 0, 0, 0]);
        expect(gains('moderee')).toEqual([2, 2, 1, 1, 0, 0, 0, 0]);
        expect(gains('majeure')).toEqual([3, 3, 2, 2, 1, 1, 0, 0]);
    });

    it('un succès automatique reste un succès, même sur une valeur à zéro', () => {
        expect(pointsDeLExposition('majeure', jugerLeTest(3, 0))).toBe(2);
    });
});

describe('C3 — le seuil (p. 183, Âme pure p. 132)', () => {
    it('les deux Bonus, plus le niveau d’Âme pure', () => {
        expect(seuilDeCorruption(MOLLI)).toBe(7);
        expect(seuilDeCorruption(MOLLI, 2)).toBe(9);
    });

    it('au seuil, rien ; au-dessus, un Test à chaque gain', () => {
        expect(doitContenirLaCorruption(6, 7, 7)).toBe(false);
        expect(doitContenirLaCorruption(7, 8, 7)).toBe(true);
        expect(doitContenirLaCorruption(8, 9, 7)).toBe(true);
    });

    it('sans gain, pas de Test : un point perdu ou une fiche relue n’en demandent pas', () => {
        expect(doitContenirLaCorruption(9, 9, 7)).toBe(false);
        expect(doitContenirLaCorruption(10, 9, 7)).toBe(false);
    });
});

describe('C4 — la mutation (p. 183)', () => {
    it('corps ou esprit, selon la race', () => {
        expect([1, 100].map(d => corpsOuEsprit('elfe', d))).toEqual(['esprit', 'esprit']);
        expect([10, 11].map(d => corpsOuEsprit('halfling', d))).toEqual(['corps', 'esprit']);
        expect([50, 51].map(d => corpsOuEsprit('humain', d))).toEqual(['corps', 'esprit']);
        expect([5, 6].map(d => corpsOuEsprit('nain', d))).toEqual(['corps', 'esprit']);
    });

    it('un dé rendu 0 est un 00, donc 100', () => {
        expect(corpsOuEsprit('humain', 0)).toBe('esprit');
    });

    it('la race se lit sur la fiche, sinon David choisit', () => {
        expect(['Haut Elfe', 'elfe sylvain', 'Halfling', 'Humaine (Reikland)', 'NAIN'].map(lireLaRace))
            .toEqual(['elfe', 'elfe', 'halfling', 'humain', 'nain']);
        expect(['', undefined, 'Ogre', 'Inhumain', 'Nain élevé par des humains'].map(lireLaRace)).toEqual([null, null, null, null, null]);
    });

    it('elle emporte le Bonus de Force Mentale, sans passer sous 0', () => {
        expect(corruptionApresMutation(8, MOLLI)).toBe(5);
        expect(corruptionApresMutation(2, MOLLI)).toBe(0);
    });
});

describe('C5 et C6 — la case Mutation et la limite', () => {
    it('ajoute une ligne sans toucher à ce que le joueur a écrit', () => {
        expect(inscrireLaMutation('', 'corps', 'Peau d’acier')).toBe('Corps · Peau d’acier');
        expect(inscrireLaMutation('Une marque au poignet.\n', 'esprit', 'Rêves chaotiques'))
            .toBe('Une marque au poignet.\nEsprit · Rêves chaotiques');
    });

    it('compte ses lignes, et pas la prose', () => {
        const texte = 'Corps abîmé par la peste\r\nCorps · Émacié\r\n- esprit : Formication\r\nEsprit ·\r\nCorps · Émacié';
        expect(compterLesMutations(texte)).toEqual({ corps: 2, esprit: 1 });
        expect(compterLesMutations(undefined)).toEqual({ corps: 0, esprit: 0 });
    });

    it('au Bonus, l’âme tient ; au-delà, elle est perdue', () => {
        expect(limiteFranchie({ corps: 4, esprit: 3 }, MOLLI)).toBeNull();
        expect(limiteFranchie({ corps: 5, esprit: 0 }, MOLLI)).toBe('corps');
        expect(limiteFranchie({ corps: 0, esprit: 4 }, MOLLI)).toBe('esprit');
    });
});

it('le barème de chaque exposition, comme sur la carte', () => {
    expect((['mineure', 'moderee', 'majeure'] as const).map(direLeBareme))
        .toEqual(['échec : 1', 'échec : 2 · DR 0-1 : 1', 'échec : 3 · DR 0-1 : 2 · DR 2-3 : 1']);
});

describe('lire la Corruption sur la fiche', () => {
    const corruption = { points: 'pc', mutation: 'mut', race: 'race', resistance: 'res', calme: 'cal' };
    const regle = { caracteristiques: ['e', 'fm'], saisie: 'augmentations', corruption, codes: { E: 'e', FM: 'fm' }, talents: [{ nom: 't1', niveau: 'n1' }] } as RegleDeWarhammer;

    it('points, seuil, Âme pure et mutations', () => {
        expect(lireLaCorruption(regle, { e: 41, fm: 34, pc: '6', t1: 'Âme pure', n1: 1, mut: 'Une marque.\r\nCorps · Émacié\n' })).toMatchObject({
            points: 6, seuil: 8, amePure: 1, bonusDEndurance: 4, bonusDeForceMentale: 3, lignes: ['Une marque.', 'Corps · Émacié'], mutations: { corps: 1, esprit: 0 },
        });
        expect(lireLaCorruption(regle, { pc: '' })).toMatchObject({ points: 0, seuil: 0, lignes: [] });
    });

    it('rien sans le bloc du pilote, ni sans les deux Caractéristiques', () => {
        expect(lireLaCorruption({ ...regle, corruption: undefined }, {})).toBeNull();
        expect(lireLaCorruption({ ...regle, codes: { E: 'e' } }, {})).toBeNull();
    });
});
