import { describe, it, expect } from 'vitest';
import {
    enregistrer, familleDeLAventurier, rejouer, revenusDeLAventurier, scoreDeLaCompetence, venerationDeLAventurier, vieillissementDeLAventurier,
    type SaisieDeLaFamille, type SaisieDesRevenus,
} from './phasesDuTempsSacre';
import { CLE_ETAT_RUNEQUEST } from '../../dice/systemes/progressionDeRuneQuest';
import type { RegleDeRuneQuest } from '../../dice/systemes/runequest';
import type { SheetSection } from '../../../data/defaultSheetTemplates';

/**
 * **Les calculs des phases 1 et 4 du Temps sacré, sur une fiche** — registre § 320, lot 2, T10
 * (05/12/2026) : la Vénération (C17, L7, D9) et les revenus (C20, C21, L12-L14), avec les dés gardés
 * et rejoués (D7).
 */

const CARS = { for: 'for', con: 'con', tai: 'tai', dex: 'dex', int: 'int', pou: 'pou', cha: 'cha' } as const;
const RQ: RegleDeRuneQuest = {
    derives: { caracteristiques: CARS },
    magie: {
        pm: 'points_de_magie', pmMax: 'pm_max', pou: 'pou',
        cultes: [
            { nom: 'culte', rang: 'culte_rang', pr: 'points_de_rune', prMax: 'pr_max', veneration: 'veneration' },
            { nom: 'culte_2', rang: 'culte_2_rang', pr: 'points_de_rune_2', prMax: 'pr_max_2', veneration: 'veneration_2' },
        ],
    },
    progression: { runes: [], opposees: [], passions: [], categories: { competences: 'mod_manipulation' } },
    saison: { richesse: 'richesse_lunars', niveauDeVie: 'niveau_de_vie', rancon: 'rancon', age: 'age' },
};
const SECTIONS = [
    { id: 'competences', label: 'Compétences', fields: [
        { id: 'agriculture', label: 'Agriculture', type: 'number' }, { id: 'intendance', label: 'Intendance', type: 'number' },
        { id: 'artisanat_forgeron', label: 'Artisanat (forgeron)', type: 'number' },
    ] },
    { id: 'modificateurs', label: 'Modificateurs', fields: [{ id: 'mod_manipulation', label: 'Manipulation', type: 'number' }] },
] as unknown as SheetSection[];
const VASANA = {
    pou: 15, con: 12, points_de_magie: 9, pm_max: 15, culte: 'Orlanth', culte_rang: 'Initiée', points_de_rune: 1, pr_max: 4, veneration: 60,
    richesse_lunars: 145, niveau_de_vie: 'Noble', rancon: 1000, agriculture: 40, intendance: 25, artisanat_forgeron: 55, mod_manipulation: 5,
};
/** Des dés en file, par nombre de faces. */
const des = (files: Record<number, number[]>) => (faces: number) => files[faces]?.shift() ?? 1;

describe('les dés gardés et rejoués (D7, C16)', () => {
    it('un calcul rejoué sur les dés gardés rend le même résultat ; un dé corrigé change le calcul', () => {
        const r = enregistrer(des({ 100: [30, 70], 3: [3] }));
        const premier = venerationDeLAventurier(RQ, VASANA, r.de, 'de');
        expect(r.tires).toEqual([30, 1, 1, 70, 3]);
        expect(r.faces).toEqual([100, 6, 6, 100, 3]);
        expect(venerationDeLAventurier(RQ, VASANA, rejouer(r.tires, () => 1), 'de')).toEqual(premier);
        const corrige = venerationDeLAventurier(RQ, VASANA, rejouer([90, 1, 1, 70, 3], () => 1), 'de');
        expect(corrige.ligne).toContain('Vénération ratée');
    });
});

describe('la Vénération (C17, L7, D9)', () => {
    it('une réussite rend tous les PR et coûte 2 PM ; l’initiée fait un test de POU', () => {
        const r = venerationDeLAventurier(RQ, VASANA, des({ 100: [30, 20], 3: [3] }), 'de');
        expect(r.maj).toEqual({ points_de_magie: 7, points_de_rune: 4, pou: 17 });
        expect(r.ligne).toContain('Vénération 30 / 60 %');
        expect(r.ligne).toContain('Test de gain de POU : 20 contre 30 % : réussi');
    });
    it('un échec rend 2D6 PR, plafonnés au maximum ; un POU raté ne s’écrit pas', () => {
        const r = venerationDeLAventurier(RQ, VASANA, des({ 100: [80, 95], 6: [1, 1] }), 'de');
        expect(r.maj).toEqual({ points_de_magie: 7, points_de_rune: 3 });
        expect(r.ligne).toContain('2D6 = 1 + 1 = 2');
    });
    it('deux cultes : deux cérémonies, deux fois 2 PM, un seul test de POU ; un prêtre reçoit le point de magie spirituelle', () => {
        const deux = { ...VASANA, culte_2: 'Ernalda', culte_2_rang: 'Prêtresse runique', points_de_rune_2: 0, pr_max_2: 3, veneration_2: 50 };
        const r = venerationDeLAventurier(RQ, deux, des({ 100: [10, 10, 99] }), 'de');
        expect(r.maj).toMatchObject({ points_de_magie: 5, points_de_rune: 4, points_de_rune_2: 3 });
        expect(r.ligne.match(/Test de gain de POU/g)).toHaveLength(1);
        expect(r.ligne).toContain('Ernalda : 1 point gratuit de magie spirituelle du culte');
    });
    it('le test de POU vaut la coche de POU de la saison, qui s’efface (L7)', () => {
        const coche = { ...VASANA, [CLE_ETAT_RUNEQUEST]: { version: 1, malusDesRunes: {}, runesInspirees: [], coches: [], testDePou: true } };
        const r = venerationDeLAventurier(RQ, coche, des({ 100: [30, 99] }), 'de');
        expect((r.maj[CLE_ETAT_RUNEQUEST] as { testDePou: boolean }).testDePou).toBe(false);
        expect(r.ligne).toContain('coche de POU de la saison, qui s\'efface');
    });
    it('un laïc n’a pas de test de POU ; sans 2 PM, la cérémonie est refusée', () => {
        const laic = venerationDeLAventurier(RQ, { ...VASANA, culte_rang: 'Laïque' }, des({ 100: [30] }), 'de');
        expect(laic.ligne).not.toContain('POU');
        const sansPm = venerationDeLAventurier(RQ, { ...VASANA, points_de_magie: 1 }, des({ 100: [30, 99] }), 'de');
        expect(sansPm.maj).toEqual({});
        expect(sansPm.ligne).toContain('au moins 2 points de magie');
    });
    it('sans culte, rien ne se lance', () => {
        const de = enregistrer(des({}));
        expect(venerationDeLAventurier(RQ, { ...VASANA, culte: '' }, de.de, 'de').ligne).toBe('Aucun culte sur la fiche.');
        expect(de.tires).toEqual([]);
    });
});

describe('les compétences de la fiche (C20)', () => {
    it('par leur libellé, accents et spécialité compris', () => {
        expect(scoreDeLaCompetence(RQ, SECTIONS, VASANA, 'Agriculture')).toBe(40);
        expect(scoreDeLaCompetence(RQ, SECTIONS, VASANA, 'Artisanat')).toBe(55);
        expect(scoreDeLaCompetence(RQ, SECTIONS, VASANA, 'Élevage')).toBeUndefined();
    });
});

const FERMIERE: SaisieDesRevenus = {
    occupation: 'fermier', competence: 'Agriculture', scores: { Agriculture: 45, Intendance: 30 }, base: 80, unites: 2,
    semaines: 0, touteLAnnee: false, dime: 0, niveau: 'libre', auService: false,
};

describe('les revenus (C20, C21, L8, L12-L14)', () => {
    it('un test par carucate, le bilan des récoltes, la dîme et le niveau de vie ; les lunars et la rançon s’écrivent', () => {
        const r = revenusDeLAventurier(RQ, VASANA, { ...FERMIERE, dime: 20 }, -30, des({ 100: [10, 50, 99] }));
        expect(r.tests.map(t => [t.competence, t.chances, t.niveau])).toEqual([['Agriculture', 15, 'reussite'], ['Intendance', 0, 'echec']]);
        expect(r.revenu).toBe(120);
        expect(r.maj).toEqual({ richesse_lunars: 185, niveau_de_vie: 'Libre', rancon: 500 });
    });
    it('une dîme laissée vide : celle de l’occupation, 20 % du revenu pour un fermier (C21)', () => {
        const r = revenusDeLAventurier(RQ, VASANA, { ...FERMIERE, dime: undefined }, -30, des({ 100: [10, 50] }));
        expect(r.ligne).toContain('dîme 24 L');
        expect(r.maj.richesse_lunars).toBe(181);
    });
    it('un noble garde la rançon de sa fiche (L8)', () => {
        const r = revenusDeLAventurier(RQ, VASANA, { ...FERMIERE, niveau: 'noble' }, 0, des({ 100: [10, 10] }));
        expect(r.maj).not.toHaveProperty('rancon');
    });
    it('l’absence : −20 % par période commencée au-delà de trois semaines ; absent toute l’année, aucun test (L13)', () => {
        const r = revenusDeLAventurier(RQ, VASANA, { ...FERMIERE, semaines: 7 }, 0, des({ 100: [10, 10] }));
        expect(r.tests.map(t => t.chances)).toEqual([5, -10]);
        expect(r.ligne).toContain('(absence -40 %)');
        const absent = revenusDeLAventurier(RQ, VASANA, { ...FERMIERE, touteLAnnee: true }, 0, des({}));
        expect(absent.tests).toEqual([]);
        expect(absent.ligne).toContain('absent toute l\'année');
    });
    it('un échec critique fait une dette, prise sur les lunars ; ce qui manque reste au bilan (L12)', () => {
        const pauvre = { ...VASANA, richesse_lunars: 10 };
        const r = revenusDeLAventurier(RQ, pauvre, { ...FERMIERE, unites: 1, scores: { Agriculture: 20 } }, 0, des({ 100: [100] }));
        expect(r.dette).toBe(40);
        expect(r.maj.richesse_lunars).toBe(0);
        expect(r.manque).toBe(90);
        expect(r.ligne).toContain('il manque 90 L');
    });
    it('un guerrier au service d’un maître ne paie pas son niveau de vie ; les récoltes ne le touchent pas', () => {
        const g = revenusDeLAventurier(RQ, VASANA, { ...FERMIERE, occupation: 'guerrier', competence: 'Bataille', scores: { Bataille: 50 }, base: 60, unites: 1, auService: true }, -60, des({ 100: [40] }));
        expect(g.tests[0].chances).toBe(50);
        expect(g.maj.richesse_lunars).toBe(205);
    });
    it('un indigent teste sa CON : ratée, il perd un point ; le dé de CON est toujours tiré, en dernier', () => {
        const de = enregistrer(des({ 100: [10, 90] }));
        const r = revenusDeLAventurier(RQ, VASANA, { ...FERMIERE, unites: 1, niveau: 'indigent' }, 0, de.de);
        expect(de.tires).toEqual([10, 90]);
        expect(r.maj).toMatchObject({ con: 11, niveau_de_vie: 'Indigent', rancon: 0 });
        const libre = enregistrer(des({ 100: [10, 90] }));
        revenusDeLAventurier(RQ, VASANA, { ...FERMIERE, unites: 1 }, 0, libre.de);
        expect(libre.tires).toEqual([10, 90]);
    });
    it('sans lunars nommés par le pilote, la fortune se corrige à la main', () => {
        const r = revenusDeLAventurier({ ...RQ, saison: undefined }, VASANA, FERMIERE, 0, des({ 100: [10, 10] }));
        expect(r.maj).toEqual({});
        expect(r.ligne).toContain('la fortune se corrige à la main');
    });
});

describe('le vieillissement (C23, L9)', () => {
    it('sous 40 ans, un an de plus et aucun dé', () => {
        const de = enregistrer(des({}));
        const r = vieillissementDeLAventurier(RQ, { ...VASANA, age: 21 }, de.de);
        expect(r.maj).toEqual({ age: 22 });
        expect(de.tires).toEqual([]);
    });
    it('à 40 ans, l’année ajoutée : 2D6, puis un D10 par caractéristique touchée ; les dés sont tirés d’avance', () => {
        const de = enregistrer(des({ 6: [2, 2], 10: [5, 7, 1, 1] }));
        const r = vieillissementDeLAventurier(RQ, { ...VASANA, age: 39, for: 14, dex: 12, tai: 13 }, de.de);
        expect(de.faces).toEqual([6, 6, 10, 10, 10, 10]);
        // 2D6 = 4 : deux caractéristiques ; 5 → FOR, 7 → CON.
        expect(r.maj).toEqual({ age: 40, for: 13, con: 11 });
        expect(r.ligne).toContain('2D6 = 4 : 2 caractéristiques');
    });
    it('sans âge sur la fiche, il se saisit ; une caractéristique à 0 laisse décider la meneuse', () => {
        expect(vieillissementDeLAventurier(RQ, VASANA, des({})).ligne).toContain('Âge inconnu');
        const r = vieillissementDeLAventurier(RQ, { ...VASANA, con: 1 }, des({ 6: [1, 3], 10: [7] }), 60);
        expect(r.maj).toMatchObject({ age: 61, con: 0 });
        expect(r.ligne).toContain('La meneuse décide');
    });
});

const FAMILLE: SaisieDeLaFamille = { mariage: 'non', modRune: 0, niveau: 'libre', anterieurs: 0 };

describe('la famille (C24, L10, L11, D5)', () => {
    it('rien sur la fiche ; une naissance ajoute l’enfant de l’année, que la mortalité infantile juge aussitôt', () => {
        // mariage (tiré, non demandé) 50 ; naissance 60 ; sexes 3, 4 ; événement 80 (rien) ; nouveau-nés 70, 70.
        const r = familleDeLAventurier(RQ, VASANA, undefined, 1625, FAMILLE, des({ 100: [50, 60, 80, 1, 1, 70, 70], 6: [3, 4] }));
        expect(r.maj).toEqual({});
        expect(r.enfants).toEqual([1625]);
        expect(r.ligne).toContain('un enfant (une fille)');
        expect(r.ligne).toContain('nouveau-né 70 : l\'enfant vit');
        expect(r.ligne).not.toContain('Mariage');
    });
    it('les enfants d’avant, saisis, passent chacun la mortalité ; un enfant mort sort de la liste', () => {
        const r = familleDeLAventurier(RQ, VASANA, undefined, 1625, { ...FAMILLE, anterieurs: 2, niveau: 'pauvre' },
            des({ 100: [50, 10, 80, 1, 1, 70, 70, 90, 12] }));
        // pauvre −15 : 90 → 75 vit ; 12 → −3 meurt.
        expect(r.enfants).toEqual([null]);
        expect(r.ligne).toContain('enfant d\'avant 12 −15 = -3 : l\'enfant meurt');
    });
    it('le mariage demandé se lance sur CHA×5 ; un indigent n’a pas d’enfant', () => {
        const r = familleDeLAventurier(RQ, { ...VASANA, cha: 12 }, undefined, 1625, { ...FAMILLE, mariage: 'cha', niveau: 'indigent' },
            des({ 100: [40, 99, 80] }));
        expect(r.ligne).toContain('Mariage : CHA×5 60 %, 40');
        expect(r.ligne).toContain('indigent, aucun enfant');
    });
    it('célibataire pour l’année : pas de naissance (p. 425) ; les dés restent dans le même ordre', () => {
        const de = enregistrer(des({ 100: [50, 99, 80] }));
        const r = familleDeLAventurier(RQ, VASANA, undefined, 1625, { ...FAMILLE, naissances: false }, de.de);
        expect(r.enfants).toEqual([]);
        expect(r.ligne).toContain('Naissances : laissées de côté');
        expect(de.faces).toEqual([100, 100, 6, 6, 100, 100, 100, 100, 100]);
    });
    it('un enfant né par l’écran sort du compte à 15 ans et ne passe plus la mortalité', () => {
        const r = familleDeLAventurier(RQ, VASANA, { enfants: [1610] }, 1625, FAMILLE, des({ 100: [50, 10, 80] }));
        expect(r.ligne).not.toContain('Mortalité');
        expect(r.enfants).toEqual([1610]);
    });
});
