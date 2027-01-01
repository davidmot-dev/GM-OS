import { describe, it, expect } from 'vitest';
import type { SheetField } from '../../../data/defaultSheetTemplates';
import { fabriquer, hasardDeGraine, nommerLExemplaire } from './fabriqueDAdversaire';
import { ARCHETYPES, archetypeParId, proposerLesChamps, RANGS, rangParId } from './archetypes';

/**
 * **La fabrique d'adversaires, éprouvée sur les échelles de vrais jeux.**
 *
 * *Chantier demandé par David le 2026-09-03.*
 *
 * Ce qui doit être prouvé n'est pas « ça produit quelque chose » — c'est que
 * **ce qui sort est jouable dans le jeu** : dans les bornes du gabarit, plus
 * fort quand le rang monte, et conforme à l'archétype demandé. Un adversaire
 * hors échelle ne se voit pas à l'écran : il se découvre en pleine séance, au
 * moment où il encaisse trois fois trop.
 */

/** Les cinq attributs de Dune : moyenne 4, plafond 8. */
const CHAMPS_DUNE: SheetField[] = [
    { id: 'analyse', label: 'Analyse', type: 'number', defaultValue: 4, max: 8 },
    { id: 'combat', label: 'Combat', type: 'number', defaultValue: 4, max: 8 },
    { id: 'discipline', label: 'Discipline', type: 'number', defaultValue: 4, max: 8 },
    { id: 'mobilite', label: 'Mobilité', type: 'number', defaultValue: 4, max: 8 },
    { id: 'rhetorique', label: 'Rhétorique', type: 'number', defaultValue: 4, max: 8 },
];

/** Blade Runner : des lettres, rangées de la meilleure à la pire. */
const CHAMPS_LETTRES: SheetField[] = [
    { id: 'force', label: 'Force', type: 'select', defaultValue: 'C (D8)', options: ['A (D12)', 'B (D10)', 'C (D8)', 'D (D6)'] },
    { id: 'agilite', label: 'Agilité', type: 'select', defaultValue: 'C (D8)', options: ['A (D12)', 'B (D10)', 'C (D8)', 'D (D6)'] },
    { id: 'nom', label: 'Nom', type: 'text', defaultValue: '' },
];

const brute = archetypeParId('brute');

/** Fabrique `n` adversaires et rend la valeur moyenne d'un champ. */
function moyenneDuChamp(champs: SheetField[], archetypeId: string, rangId: string, champ: string, n = 200): number {
    const archetype = archetypeParId(archetypeId);
    const repartition = proposerLesChamps(archetype, champs);
    let somme = 0;
    for (let i = 0; i < n; i++) {
        const { sheetData } = fabriquer({
            champs, repartition, archetypeId, rangId, hasard: hasardDeGraine(i + 1),
        });
        somme += Number(sheetData[champ]);
    }
    return somme / n;
}

describe('proposerLesChamps', () => {
    it('reconnaît ce qui sert une brute chez Dune', () => {
        const { favorises, negliges } = proposerLesChamps(brute, CHAMPS_DUNE);
        expect(favorises).toContain('combat');
        expect(negliges).toContain('mobilite');
        expect(negliges).toContain('analyse');
    });

    it('ne classe pas ce qu’il ne reconnaît pas', () => {
        /*
          Un champ dont le libellé ne dit rien reste neutre. L'absence de
          correspondance est une information : c'est ce que l'atelier montre au
          meneur pour qu'il tranche.
        */
        const champs: SheetField[] = [{ id: 'ferveur', label: 'Ferveur', type: 'number', defaultValue: 3, max: 6 }];
        const { favorises, negliges } = proposerLesChamps(brute, champs);
        expect(favorises).toHaveLength(0);
        expect(negliges).toHaveLength(0);
    });

    it('tranche en faveur du favorisé quand un libellé évoque les deux', () => {
        const champs: SheetField[] = [{ id: 'x', label: 'Agilité au combat', type: 'number', defaultValue: 4, max: 8 }];
        expect(proposerLesChamps(brute, champs).favorises).toContain('x');
    });

    it('ne favorise pas un compteur d’atteintes, même quand son libellé évoque la force', () => {
        /* Libellés de Crimes, COC et Nephilim : une brute y naissait blessée (registre § 1 bis). */
        const champs: SheetField[] = ['Physique — blessures', 'Physique — épuisement', 'Échelle de santé — échelons noircis', 'Cases temporaires physiques']
            .map((label, i) => ({ id: `c${i}`, label, type: 'number', defaultValue: 0 }));
        expect(proposerLesChamps(brute, champs).favorises).toEqual([]);
        // Un vrai trait du même nom part d'une valeur : il reste favorisé.
        expect(proposerLesChamps(brute, [{ id: 'p', label: 'Physique', type: 'number', defaultValue: 3 } as SheetField]).favorises).toEqual(['p']);
    });

    it('ne favorise rien pour le figurant quelconque', () => {
        const quelconque = archetypeParId('quelconque');
        const { favorises, negliges } = proposerLesChamps(quelconque, CHAMPS_DUNE);
        expect(favorises).toHaveLength(0);
        expect(negliges).toHaveLength(0);
    });
});

describe('fabriquer', () => {
    it('⭐ reste TOUJOURS dans les bornes du gabarit', () => {
        /*
          Le test qui compte. Une valeur hors échelle ne se voit pas à l'écran —
          elle se découvre quand l'adversaire encaisse trois fois trop, en pleine
          séance. On balaie tous les archétypes et tous les rangs.
        */
        for (const archetype of ARCHETYPES) {
            for (const rang of RANGS) {
                const repartition = proposerLesChamps(archetype, CHAMPS_DUNE);
                for (let graine = 1; graine <= 60; graine++) {
                    const { sheetData } = fabriquer({
                        champs: CHAMPS_DUNE, repartition,
                        archetypeId: archetype.id, rangId: rang.id,
                        hasard: hasardDeGraine(graine),
                    });
                    for (const champ of CHAMPS_DUNE) {
                        const valeur = Number(sheetData[champ.id]);
                        expect(valeur).toBeGreaterThanOrEqual(1);
                        expect(valeur).toBeLessThanOrEqual(champ.max as number);
                        expect(Number.isInteger(valeur)).toBe(true);
                    }
                }
            }
        }
    });

    it('donne le même adversaire pour la même graine', () => {
        const repartition = proposerLesChamps(brute, CHAMPS_DUNE);
        const demande = { champs: CHAMPS_DUNE, repartition, archetypeId: 'brute', rangId: 'elite' };
        const a = fabriquer({ ...demande, hasard: hasardDeGraine(42) });
        const b = fabriquer({ ...demande, hasard: hasardDeGraine(42) });
        expect(a.sheetData).toEqual(b.sheetData);
    });

    it('rend une brute plus forte au combat qu’un figurant', () => {
        const brutale = moyenneDuChamp(CHAMPS_DUNE, 'brute', 'elite', 'combat');
        const figurant = moyenneDuChamp(CHAMPS_DUNE, 'quelconque', 'pietaille', 'combat');
        expect(brutale).toBeGreaterThan(figurant + 1);
    });

    it('rend une brute PLUS LENTE qu’un figurant — ce qu’elle néglige compte aussi', () => {
        const brutale = moyenneDuChamp(CHAMPS_DUNE, 'brute', 'pietaille', 'mobilite');
        const figurant = moyenneDuChamp(CHAMPS_DUNE, 'quelconque', 'pietaille', 'mobilite');
        expect(brutale).toBeLessThan(figurant);
    });

    it('monte avec le rang, sans jamais dépasser le plafond', () => {
        const suite = RANGS.map(r => moyenneDuChamp(CHAMPS_DUNE, 'brute', r.id, 'combat'));
        for (let i = 1; i < suite.length; i++) {
            expect(suite[i]).toBeGreaterThan(suite[i - 1]);
        }
        expect(suite[suite.length - 1]).toBeLessThanOrEqual(8);
    });

    it('⭐ un boss n’est nul nulle part, même dans ce qu’il néglige', () => {
        /* Le plancher du rang : un boss médiocre partout n'est pas un boss. */
        const repartition = proposerLesChamps(brute, CHAMPS_DUNE);
        for (let graine = 1; graine <= 80; graine++) {
            const { sheetData } = fabriquer({
                champs: CHAMPS_DUNE, repartition, archetypeId: 'brute', rangId: 'boss',
                hasard: hasardDeGraine(graine),
            });
            for (const champ of CHAMPS_DUNE) {
                expect(Number(sheetData[champ.id])).toBeGreaterThanOrEqual(4);
            }
        }
    });

    it('choisit des échelons valides sur une échelle en lettres', () => {
        const repartition = proposerLesChamps(brute, CHAMPS_LETTRES);
        const options = CHAMPS_LETTRES[0].options as string[];
        for (let graine = 1; graine <= 50; graine++) {
            const { sheetData } = fabriquer({
                champs: CHAMPS_LETTRES, repartition, archetypeId: 'brute', rangId: 'elite',
                hasard: hasardDeGraine(graine),
            });
            expect(options).toContain(sheetData.force);
            expect(options).toContain(sheetData.agilite);
        }
    });

    it('donne de meilleures lettres à une brute forte qu’à un figurant', () => {
        /* Sur une échelle en lettres, « meilleur » veut dire plus près de A. */
        const rang = (id: string, archetypeId: string) => {
            const repartition = proposerLesChamps(archetypeParId(archetypeId), CHAMPS_LETTRES);
            const options = CHAMPS_LETTRES[0].options as string[];
            let somme = 0;
            for (let graine = 1; graine <= 120; graine++) {
                const { sheetData } = fabriquer({
                    champs: CHAMPS_LETTRES, repartition, archetypeId, rangId: id,
                    hasard: hasardDeGraine(graine),
                });
                somme += options.indexOf(String(sheetData.force));
            }
            return somme / 120;
        };
        expect(rang('boss', 'brute')).toBeLessThan(rang('pietaille', 'quelconque'));
    });

    it('laisse le texte au meneur, et ne touche pas aux formules', () => {
        const champs: SheetField[] = [
            { id: 'nom', label: 'Nom', type: 'text', defaultValue: '' },
            { id: 'total', label: 'Total', type: 'formula', defaultValue: 0, formula: 'combat + 2' },
        ];
        const { sheetData } = fabriquer({
            champs, repartition: { favorises: [], negliges: [] },
            archetypeId: 'brute', rangId: 'elite', hasard: hasardDeGraine(1),
        });
        expect(sheetData.nom).toBe('');
        expect(sheetData).not.toHaveProperty('total');
    });

    /*
      Registre § 1 bis, 31/12/2026 : le plancher de 1 valait aussi pour un champ à 0. Un adversaire
      Warhammer naissait « Petit », avec 1 PA partout et 1 Point de Corruption.
    */
    it.each(RANGS.map(r => r.id))('⭐ laisse à sa valeur un champ neutre ou négligé qui part de 0 ou de moins (%s)', (rangId) => {
        const champs: SheetField[] = [
            { id: 'petit', label: 'Petit : 1 pour un halfling', type: 'number', defaultValue: 0 },
            { id: 'radiation', label: 'Radiation', type: 'gauge', defaultValue: 0, max: 10 },
            { id: 'natation', label: 'Natation (-11)', type: 'number', defaultValue: -11, max: 11 },
            { id: 'agilite', label: 'Agilité', type: 'number', defaultValue: 0, max: 5 },
        ];
        for (let graine = 1; graine <= 60; graine++) {
            const { sheetData, pointsFaibles } = fabriquer({
                champs, repartition: { favorises: [], negliges: ['agilite'] },
                archetypeId: 'brute', rangId, hasard: hasardDeGraine(graine),
            });
            expect(sheetData).toEqual({ petit: 0, radiation: 0, natation: -11, agilite: 0 });
            expect(pointsFaibles).toEqual([]);
        }
    });

    it('donne au moins 1 à un champ favorisé qui part de 0 : l’archétype sait le faire', () => {
        /* Chez Degenesis et Barbarians, une compétence moyenne vaut 0. Une brute doit savoir frapper. */
        const champs: SheetField[] = [{ id: 'melee', label: 'Mêlée', type: 'number', defaultValue: 0, max: 5 }];
        const tirer = (rangId: string) => Array.from({ length: 60 }, (_, i) => Number(fabriquer({
            champs, repartition: { favorises: ['melee'], negliges: [] },
            archetypeId: 'brute', rangId, hasard: hasardDeGraine(i + 1),
        }).sheetData.melee));
        expect(Math.min(...tirer('pietaille'))).toBeGreaterThanOrEqual(1);
        expect(Math.min(...tirer('boss'))).toBeGreaterThanOrEqual(2);
    });

    it('une jauge sans valeur déclarée part de 0, un nombre sans valeur garde 1', () => {
        /* NOC : Blessures et Trauma ne déclarent rien. Alien : la Force non plus, et elle se tire. */
        const champs = [
            { id: 'blessures', label: 'Blessures', type: 'gauge', max: 10 },
            { id: 'force', label: 'Force', type: 'number' },
        ] as unknown as SheetField[];
        const { sheetData } = fabriquer({
            champs, repartition: { favorises: [], negliges: [] },
            archetypeId: 'quelconque', rangId: 'pietaille', hasard: hasardDeGraine(4),
        });
        expect(sheetData.blessures).toBe(0);
        expect(Number(sheetData.force)).toBeGreaterThanOrEqual(1);
    });

    it('supporte un gabarit sans plafond déclaré', () => {
        /* `max` est facultatif dans le gabarit : il ne doit pas rendre NaN. */
        const champs: SheetField[] = [{ id: 'vigueur', label: 'Vigueur', type: 'number', defaultValue: 3 }];
        const { sheetData } = fabriquer({
            champs, repartition: { favorises: ['vigueur'], negliges: [] },
            archetypeId: 'brute', rangId: 'boss', hasard: hasardDeGraine(9),
        });
        expect(Number.isFinite(Number(sheetData.vigueur))).toBe(true);
        expect(Number(sheetData.vigueur)).toBeGreaterThanOrEqual(1);
    });
});

describe('nommerLExemplaire', () => {
    it('numérote seulement quand il y en a plusieurs', () => {
        expect(nommerLExemplaire('Pillard', 0, 1)).toBe('Pillard');
        expect(nommerLExemplaire('Pillard', 0, 3)).toBe('Pillard 1');
        expect(nommerLExemplaire('Pillard', 2, 3)).toBe('Pillard 3');
    });
});

describe('rangParId', () => {
    it('retombe sur la piétaille plutôt que de rendre undefined', () => {
        expect(rangParId('inconnu').id).toBe('pietaille');
        expect(rangParId(null).id).toBe('pietaille');
    });
});
