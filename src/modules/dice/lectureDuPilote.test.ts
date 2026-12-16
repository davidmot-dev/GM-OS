import { describe, it, expect, vi, afterEach } from 'vitest';
import { estUneSauvegarde, decrireLeJetDuPilote, lireLaNotation } from './lectureDuPilote';
import { DiceEngine } from './DiceEngine';
import { caracteristiquesDeSauvegarde } from './jetDepuisLaFiche';
import { composerPourLaTablette } from './demandeDeJet';

/**
 * **Le pilote de Cthulhu Hack de David, tel quel** — relevé dans la sauvegarde
 * du 2026-09-30. Il était juste ; c'est sa lecture qui ne l'était pas.
 */
const CTHULHU_HACK = {
    dice: { defaultDice: '1d20', logic: 'count-success', engine: 'standard' },
    jet: {
        sens: 'sous-ou-egal',
        seuil: [{ id: 'sauvegarde', label: 'Sauvegarde', sectionId: 'sauvegardes' }],
        reserve: { base: 1, max: 1, faces: 20 },
        critique: 1,
        complication: 20,
    },
};

afterEach(() => vi.restoreAllMocks());

describe('lire le jet principal d’un pilote', () => {
    it('reconnaît la Sauvegarde de Cthulhu Hack, sans qu’elle soit nommée', () => {
        expect(estUneSauvegarde(decrireLeJetDuPilote(CTHULHU_HACK))).toBe(true);
    });

    it('et quand le pilote la nomme', () => {
        expect(estUneSauvegarde({ engine: 'sauvegarde' })).toBe(true);
    });

    it('pas Dune : plusieurs d20 sous le seuil, c’est une réserve 2d20', () => {
        expect(estUneSauvegarde(decrireLeJetDuPilote({
            dice: { defaultDice: '2d20', engine: '2d20' },
            jet: { sens: 'sous-ou-egal', reserve: { max: 5, faces: 20 } },
        }))).toBe(false);
    });

    it('pas un d20 AU-DESSUS d’une difficulté', () => {
        expect(estUneSauvegarde(decrireLeJetDuPilote({
            dice: { defaultDice: '1d20', engine: 'standard' },
            jet: { sens: 'superieur-ou-egal' },
        }))).toBe(false);
    });

    it('pas un pourcentage sous la compétence', () => {
        expect(estUneSauvegarde(decrireLeJetDuPilote({
            dice: { defaultDice: '1d100', engine: 'standard' },
            jet: { sens: 'sous-ou-egal' },
        }))).toBe(false);
    });

    it('un moteur explicite garde la main', () => {
        expect(estUneSauvegarde({ engine: 'pool', sens: 'sous-ou-egal', faces: 20, nombre: 1 })).toBe(false);
    });

    it('lit les notations', () => {
        expect(lireLaNotation('1d20')).toEqual({ nombre: 1, faces: 20 });
        expect(lireLaNotation('d20')).toEqual({ nombre: 1, faces: 20 });
        expect(lireLaNotation('3d6')).toEqual({ nombre: 3, faces: 6 });
        expect(lireLaNotation(undefined)).toEqual({});
    });
});

describe('le moteur lance la Sauvegarde que le pilote décrit', () => {
    /**
     * La télécommande et la fiche passent par `rollFromConfig` : le même
     * pilote doit y rendre une Sauvegarde, critiques compris — plus « 1 succès ».
     */
    it('avec la caractéristique de l’appelant, et le critique', () => {
        vi.spyOn(DiceEngine, 'roll').mockImplementation(() => 1);
        const r = DiceEngine.rollFromConfig(
            { ...CTHULHU_HACK.dice, sens: 'sous-ou-egal' } as never,
            { targetOverwrite: 11 },
        );
        expect(r.totalDisplay).toBe('1 / 11 — réussite critique');
        expect(r.tagSuccess).toBe(true);
    });
});

/**
 * **Maléfices juge son d20 lui-même** — 2026-12-16, demande de David (« corrige le jet de
 * Maléfices »). Le pilote 2.3.0 décrit un seul d20 « sous ou égal » : sans `reglePropre`, la
 * tablette en faisait une Sauvegarde (Normal, Avantage, Désavantage) et le joueur perdait la
 * biographie, la Chance et la Mort, l'Affrontement et la relance par le Destin. Le pilote est
 * celui de David, relevé dans `Export Dirvers/corriges/Malefices-2.3.0.gmos-driver`.
 */
describe('Maléfices n’est pas une Sauvegarde', () => {
    const MALEFICES = {
        dice: { defaultDice: '1d20', logic: 'count-success', engine: 'standard' },
        jet: {
            seuil: [{ id: 'capacite', label: 'Capacité', sectionId: 'capacites' }],
            reserve: { base: 1, max: 1, faces: 20 },
            sens: 'sous-ou-egal', critique: 1, complication: 20,
            modificateurDuSeuil: { min: -3, max: 3, defaut: 0 },
            malefices: { lames: ['lame_destin_1'], destin: 'points_destin', biographie: { min: -3, max: 3 } },
        },
    };
    const CAPACITES = [{ id: 'capacites', label: 'Les capacités', fields: [
        { id: 'perception', label: 'Perception', type: 'number', defaultValue: 10 },
        { id: 'habilete', label: 'Habileté', type: 'number', defaultValue: 10 },
    ] }];

    it('le jet décrit n’est pas une Sauvegarde', () => {
        expect(estUneSauvegarde(decrireLeJetDuPilote(MALEFICES))).toBe(false);
    });

    it('la tablette n’offre pas les capacités en Sauvegardes', () => {
        expect(caracteristiquesDeSauvegarde(MALEFICES as never, { sections: CAPACITES })).toEqual([]);
    });

    it('la demande de la tablette est un test, pas une Sauvegarde', () => {
        const demande = composerPourLaTablette({
            id: 'd', characterId: 'clemence', emiseLe: 1, dice: MALEFICES.dice,
            descripteur: MALEFICES.jet as never, sections: CAPACITES as never, valeurs: { perception: 13 },
            composition: { champs: { capacite: 'perception' } },
        });
        expect(demande?.genre).toBe('test');
    });

    it('sans le bloc `malefices`, le même d20 reste une Sauvegarde (Cthulhu Hack)', () => {
        const { malefices: _, ...jet } = MALEFICES.jet;
        expect(estUneSauvegarde(decrireLeJetDuPilote({ ...MALEFICES, jet }))).toBe(true);
    });
});
