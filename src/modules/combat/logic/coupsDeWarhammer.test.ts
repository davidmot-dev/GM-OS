import { describe, expect, it } from 'vitest';
import type { ArmeDuTest } from '../../dice/systemes/atoutsDeWarhammer';
import {
    armeDuTest, armesDeWarhammer, armesDuTest, avantageApresLOpposition, avantagesPerdus, compterLeCoup, finDuRoundDeWarhammer, issueDuCoup, lireLesDegatsDArme,
    type CampDuCoup, type RegleDesBlessuresDeWarhammer,
} from './coupsDeWarhammer';

/** Le coup de Warhammer (T6, 30/12/2026) : critères C10, C11, C16 et C17. Pages imprimées. */
const REGLE: RegleDesBlessuresDeWarhammer = {
    mecanique: 'warhammer', endurance: 'e', force: 'f', armures: { brasDroit: 'pa_bras' },
    armes: [{ nom: 'a1', degats: 'd1', atouts: 't1' }, { nom: 'a2', degats: 'd2' }],
};

describe('les Dégâts d’une arme (p. 294-295)', () => {
    it.each([
        ['+BF +4', 7, 'Bonus de Force 3 + 4'], ['+BF+4', 7, 'Bonus de Force 3 + 4'], ['BF', 3, 'Bonus de Force 3'],
        ['+BF +6*', 9, 'Bonus de Force 3 + 6'], ['+BF −1', 2, 'Bonus de Force 3 − 1'], ['+9', 9, undefined], ['9', 9, undefined], [7, 7, undefined],
    ])('%s, Force 38 : %i', (texte, total, detail) => {
        expect(lireLesDegatsDArme(texte, 38)).toEqual({ total, ...(detail ? { detail } : {}) });
    });
    it.each(['', '—', '1d10', 'BF4', undefined, 'spécial'])('« %s » ne se devine pas', texte => {
        expect(lireLesDegatsDArme(texte, 38)).toBeNull();
    });
    it('les lignes nommées, puis les mains nues ; une arme illisible reste au menu', () => {
        expect(armesDeWarhammer(REGLE, { f: 38, a1: 'Épée', d1: '+BF +4', t1: 'Percutante, Taille', a2: 'Filet', d2: '' })).toEqual([
            { nom: 'Épée', degats: { total: 7, detail: 'Bonus de Force 3 + 4' }, atouts: ['percutante'], autres: ['Taille'] },
            { nom: 'Filet', degats: null, atouts: [], autres: [] },
            { nom: 'Mains nues', degats: { total: 3, detail: 'Bonus de Force 3' }, atouts: ['inoffensive'], autres: [] },
        ]);
        expect(armesDeWarhammer(REGLE, {}).map(a => a.nom)).toEqual(['Mains nues']);
        expect(armesDeWarhammer(undefined, {})).toEqual([]);
    });
});

describe('l’arme du Test (T8)', () => {
    const fiche = { f: 38, a1: 'Arc', d1: '+BF +3', a2: 'Arbalète', d2: '+9', t1: 'Empaleuse' };
    const melee = armesDuTest(REGLE, fiche, 'corps-a-corps'), tir = armesDuTest(REGLE, fiche, 'projectiles');
    it('au contact, la première qui ajoute la Force ; au tir, la première à valeur fixe, jamais les mains nues', () => {
        expect(tir.map(a => a.nom)).toEqual(['Arc', 'Arbalète']);
        expect(armeDuTest(melee, 'corps-a-corps', {})?.nom).toBe('Arc');
        expect(armeDuTest(tir, 'projectiles', {})?.nom).toBe('Arbalète');
        expect(armesDuTest(REGLE, fiche, null)).toEqual([]);
    });
    it('un choix tient, « aucune » aussi ; une arme disparue de la fiche rend la main à la proposition', () => {
        expect(armeDuTest(tir, 'projectiles', { nom: 'Arc' })).toEqual({ nom: 'Arc', atouts: ['empaleuse'] });
        expect(armeDuTest(tir, 'projectiles', { nom: '' })).toBeUndefined();
        expect(armeDuTest(tir, 'projectiles', { nom: 'Fronde' })?.nom).toBe('Arbalète');
    });
    it('sans Augmentation, les Atouts sont perdus d’office ; David peut les rendre', () => {
        const sans = { sansAugmentation: true, enDefense: true };
        expect(armeDuTest(melee, 'corps-a-corps', {}, sans)).toMatchObject({ sansMaitrise: true, enDefense: true });
        expect(armeDuTest(melee, 'corps-a-corps', { nom: 'Arc', sansMaitrise: false }, sans)).not.toHaveProperty('sansMaitrise');
    });
});

describe('le compte du coup (C10, C11)', () => {
    const coup = (plus: Partial<Parameters<typeof compterLeCoup>[0]> = {}) => compterLeCoup({
        regle: REGLE, degatsDArme: 7, dr: 5, zone: 'brasDroit', valeursDeLaCible: { e: 35, pa_bras: 1 }, pointsDeBlessure: 11, ...plus,
    });
    it('la maquette de David : 12 dégâts, Endurance 3, armure 1, 8 perdus, 11 → 3', () => {
        expect(coup()).toEqual({ degats: 12, bonusDEndurance: 3, armure: 1, perte: 8, suite: { restants: 3, aTerre: false, blessureCritique: false, depassement: 0 } });
    });
    it('une zone sans armure n’en a pas ; tout absorbé, il reste 1', () => {
        expect(coup({ zone: 'corps' }).perte).toBe(9);
        expect(coup({ degatsDArme: 3, dr: -4 }).perte).toBe(1);
    });
    it('au-delà de ce qui reste : 0, À Terre, Blessure critique', () => {
        expect(coup({ pointsDeBlessure: 5 }).suite).toEqual({ restants: 0, aTerre: true, blessureCritique: true, depassement: 3 });
    });
    it('les Atouts et Défauts entrent dans le compte, et disent ce qu’ils ont changé (T8)', () => {
        const arme = (...atouts: ArmeDuTest['atouts']) => ({ nom: 'x', atouts });
        // 34 : DR 2 ; dévastatrice 4, percutante + 4 ; perforante : le seul PA tombe.
        expect(coup({ dr: 2, de: 34, arme: arme('devastatrice', 'percutante', 'perforante') }))
            .toMatchObject({ degats: 15, uniteALaPlaceDuDR: 4, percutante: 4, armure: 0, armureDeLaFiche: 1, perte: 12 });
        expect(coup({ degatsDArme: 3, dr: 1, arme: arme('inoffensive') })).toMatchObject({ armure: 2, armureDeLaFiche: 1, perte: 0, suite: { restants: 11 } });
        expect(coup({ de: 34, arme: arme('defensive') })).toEqual(coup());
    });
    it('sans Points de Blessure connus, le compte se fait, la jauge se tait', () => {
        expect(coup({ pointsDeBlessure: undefined })).not.toHaveProperty('suite');
    });
});

describe('l’Avantage (C16)', () => {
    it.each([
        ['premier', 'corps-a-corps', 2, 0], ['second', 'corps-a-corps', 0, 2], [null, 'corps-a-corps', 1, 1],
        ['premier', 'projectiles', 2, 0], ['second', 'projectiles', 0, 1],
    ] as const)('%s l’emporte, %s : %i et %i', (vainqueur, nature, premier, second) => {
        expect(avantageApresLOpposition({ premier: 1, second: 1 }, vainqueur, nature)).toEqual({ premier, second });
    });

    const avec = (hp: number, statuses: { id: string; name: string }[], warhammer: { avantage: number }) => [{ id: 'c', hp, statuses, warhammer }] as never;
    const deux = { avantage: 2 };
    it.each([
        ['un Point de Blessure perdu', avec(10, [], deux), avec(9, [], deux), ['c']],
        ['un État subi', avec(10, [], deux), avec(10, [{ id: 's', name: 'Sonné' }], deux), ['c']],
        ['un soin', avec(9, [], deux), avec(10, [], deux), []],
        ['un État retiré', avec(9, [{ id: 's', name: 'Sonné' }], deux), avec(9, [], deux), []],
        ['une étiquette étrangère au livre', avec(9, [], deux), avec(9, [{ id: 's', name: 'hidden' }], deux), []],
        ['un plateau restauré', avec(10, [], deux), avec(4, [], { avantage: 2 }), []],
        ['rien à perdre', avec(10, [], { avantage: 0 }), avec(9, [], { avantage: 0 }), []],
    ])('%s', (_nom, avant, apres, perdus) => {
        expect(avantagesPerdus(avant, apres)).toEqual(perdus);
    });
});

describe('la fin du Round (C17)', () => {
    const c = (id: string, warhammer?: object, ...etats: string[]) => ({ id, name: id, warhammer, statuses: etats.map((name, i) => ({ id: `${id}${i}`, name, duration: 0, icon: '' })) }) as never;
    it('propose −1 à qui n’a rien gagné, pas à l’autre ; rappelle les États', () => {
        const fin = finDuRoundDeWarhammer([c('gagnant', { avantage: 2, gagneAuRound: 3 }), c('passif', { avantage: 1, gagneAuRound: 2 }), c('blesse', undefined, 'Hémorragique', 'Hémorragique', 'Exténué')], 4)!;
        expect(fin.round).toBe(3);
        expect(fin.avantages.map(a => [a.id, a.perd])).toEqual([['gagnant', false], ['passif', true]]);
        expect(fin.rappels.map(r => [r.id, r.etat])).toEqual([['blesse', 'Hémorragique 2']]);
    });
    it('un gain du Round déjà entamé n’est pas une inaction', () => {
        expect(finDuRoundDeWarhammer([c('a', { avantage: 1, gagneAuRound: 4 })], 4)!.avantages[0].perd).toBe(false);
    });
    it('se tait au premier Round, une fois réglé, et quand il n’y a rien à dire', () => {
        expect(finDuRoundDeWarhammer([c('a', { avantage: 1 })], 1)).toBeNull();
        expect(finDuRoundDeWarhammer([c('a', { avantage: 1, regleAuRound: 3 })], 4)).toBeNull();
        expect(finDuRoundDeWarhammer([c('a')], 4)).toBeNull();
    });
});

describe('qui attaque, et qui l’emporte (p. 159)', () => {
    const camp = (nom: string, nature: CampDuCoup['nature'], test?: CampDuCoup['test']): CampDuCoup => ({ nom, nature, valeurs: {}, ...(test ? { test } : {}) });
    it('celui qui lance attaque ; s’il esquivait, c’est l’autre', () => {
        const melee = camp('Salundra', 'corps-a-corps', { de: 23, valeur: 55, score: 55 });
        const esquive = camp('Garde', null, { de: 61, valeur: 40, score: 40 });
        for (const issue of [issueDuCoup(melee, esquive), issueDuCoup(esquive, melee)]) {
            expect(issue).toMatchObject({ attaquant: { nom: 'Salundra' }, defenseur: { nom: 'Garde' }, vainqueur: 'attaquant', dr: 5 });
        }
    });
    it('sans défense, l’attaque se juge seule ; hors du combat, rien', () => {
        expect(issueDuCoup(camp('A', 'projectiles', { de: 23, valeur: 50, score: 50 }), camp('B', null))).toMatchObject({ vainqueur: 'attaquant', dr: 3 });
        expect(issueDuCoup(camp('A', 'projectiles', { de: 71, valeur: 50, score: 50 }), camp('B', null))).toMatchObject({ vainqueur: null });
        expect(issueDuCoup(camp('A', null, { de: 23, valeur: 50, score: 50 }), camp('B', null, { de: 61, valeur: 40, score: 40 }))).toBeNull();
    });
});

describe('un Sort qui ignore l’armure ou l’Endurance (T11, C21)', () => {
    const regle = { mecanique: 'warhammer' as const, endurance: 'e', force: 'f', armures: { corps: 'pa' } };
    const compter = (ignore?: { armure?: number; endurance?: boolean }) =>
        compterLeCoup({ regle, degatsDArme: 8, dr: 6, zone: 'corps', valeursDeLaCible: { e: 35, pa: 2 }, ignore });
    it('14 Dégâts, 3 d’Endurance, 2 PA', () => {
        expect(compter()).toEqual({ degats: 14, bonusDEndurance: 3, armure: 2, perte: 9 });
        expect(compter({ armure: 1 })).toEqual({ degats: 14, bonusDEndurance: 3, armure: 1, armureDeLaFiche: 2, perte: 10 });
        expect(compter({ armure: 9, endurance: true })).toEqual({ degats: 14, bonusDEndurance: 0, armure: 0, armureDeLaFiche: 2, perte: 14 });
    });
});
