import { describe, expect, it } from 'vitest';
import { atoutsEnVigueur, bonusDePrecision, direLesEffetsSurLeTest, drDeLArme, lireLArmeDuTest, lireLesAtouts, type ArmeDuTest } from './atoutsDeWarhammer';
import {
    CHOIX_DE_WARHAMMER, calculerWarhammer, changerLArmeDuCamp, direLeChoixDeWarhammer, echelleDeWarhammer, jugerLeCamp, lireLeChoixDeWarhammer,
    nommerLeJetDeWarhammer, opposerWarhammer,
} from './jetDeWarhammer';

/** Les Atouts et Défauts d'arme de Warhammer (T8, 31/12/2026), p. 296-299 **imprimées**. */
const arme = (atouts: ArmeDuTest['atouts'], plus: Partial<ArmeDuTest> = {}): ArmeDuTest => ({ nom: 'Rapière', atouts, ...plus });

describe('la case de la fiche', () => {
    it.each([
        ['Défensive, Empaleuse', ['defensive', 'empaleuse'], []],
        ['PERCUTANTE ; devastatrice / Épuisante', ['devastatrice', 'percutante', 'epuisante'], []],
        ['Protectrice 2, Défensive', ['defensive'], ['Protectrice 2']],
        ['Imprécise', ['imprecise'], []],
        ['Précise et Pointue', ['pointue', 'precise'], []],
        ['Pénétrante', ['perforante'], []],
        ['À Enroulement, Assommante', [], ['À Enroulement', 'Assommante']],
        ['–', [], []], ['Aucun', [], []], ['', [], []], [undefined, [], []],
    ])('« %s »', (texte, atouts, autres) => {
        expect(lireLesAtouts(texte)).toEqual({ atouts, autres });
    });
});

describe('ce qui joue vraiment', () => {
    it('Inoffensive annule Dévastatrice et Percutante, Imprécise annule Précise (p. 298-299)', () => {
        expect([...atoutsEnVigueur(arme(['devastatrice', 'percutante', 'precise', 'inoffensive', 'imprecise']))]).toEqual(['inoffensive', 'imprecise']);
    });
    it('sans Augmentation dans le Groupe, les Défauts restent seuls (p. 296)', () => {
        const a = arme(['precise', 'pointue', 'imprecise'], { sansMaitrise: true });
        expect([bonusDePrecision(a), drDeLArme(a, true)]).toEqual([0, -1]);
        expect(direLesEffetsSurLeTest(a)).toEqual(['Imprécise : −1 DR']);
    });
    it.each([
        ['Pointue, Test réussi', arme(['pointue']), true, 1], ['Pointue, Test raté', arme(['pointue']), false, 0],
        ['Imprécise, raté ou non', arme(['imprecise']), false, -1], ['Défensive en attaquant', arme(['defensive']), true, 0],
        ['Défensive en parant', arme(['defensive'], { enDefense: true }), false, 1],
        ['Pointue et Imprécise en parant', arme(['pointue', 'imprecise'], { enDefense: true }), true, 0], ['aucune arme', undefined, true, 0],
    ])('%s', (_nom, a, reussi, dr) => {
        expect(drDeLArme(a, reussi)).toBe(dr);
    });
});

describe('l’arme dans le Test', () => {
    it('Précise ajoute 10 à la valeur, et le dit', () => {
        const c = calculerWarhammer({ caracteristiques: ['cc'], saisie: 'augmentations' }, { champ: 'cc', score: 45 }, { ...CHOIX_DE_WARHAMMER, arme: arme(['precise']) }, {});
        expect([c.valeur, c.explication]).toEqual([55, '45 + 10 (Rapière, Précise)']);
    });
    it('le DR de l’arme se dit au journal, à côté de celui de la Chance', () => {
        const brut = { total: 21, modifier: 0, rolls: [], totalDisplay: '21' };
        expect(nommerLeJetDeWarhammer(brut, echelleDeWarhammer(54), {}, 1, arme(['pointue'])).totalDisplay)
            .toBe('Succès Impressionnant, DR +5 (Chance +1, Rapière +1) — 21 contre 54');
    });
    it('Défensive peut renverser une opposition', () => {
        const camp = (nom: string, de: number, a?: ArmeDuTest) => ({ nom, de, valeur: 50, score: nom === 'A' ? 50 : 40, ...(a ? { arme: a } : {}) });
        expect(opposerWarhammer(camp('A', 30), camp('B', 30)).vainqueur).toBe('premier');
        expect(opposerWarhammer(camp('A', 30), camp('B', 30, arme(['defensive'], { enDefense: true })))).toMatchObject({ vainqueur: 'second', dr: 1 });
    });
    it('changer d’arme retire le + 10 de la précédente', () => {
        const camp = { valeur: 65, arme: arme(['precise']) };
        expect(changerLArmeDuCamp(camp, arme([])).valeur).toBe(55);
        expect(changerLArmeDuCamp({ valeur: 55 }, arme(['precise'])).valeur).toBe(65);
        // 60 passe de réussi à raté.
        expect(jugerLeCamp({ ...camp, de: 60 }).reussi).toBe(true);
        expect(jugerLeCamp({ ...changerLArmeDuCamp(camp, undefined), de: 60 }).reussi).toBe(false);
    });
});

describe('l’arme voyage avec la demande du meneur', () => {
    const choix = { ...CHOIX_DE_WARHAMMER, arme: arme(['precise'], { sansMaitrise: true }) };
    it('elle arrive entière, et la bannière la nomme', () => {
        expect(lireLeChoixDeWarhammer(JSON.parse(JSON.stringify(choix)))).toEqual(choix);
        expect(direLeChoixDeWarhammer(choix)).toBe('Intermédiaire +0 · Rapière');
    });
    it.each([{ nom: '', atouts: [] }, { nom: 'X', atouts: ['vorpale'] }, { nom: 'X' }, 'Rapière', null])('une forme fausse est refusée : %j', faux => {
        expect(lireLArmeDuTest(faux)).toBeUndefined();
        expect(lireLeChoixDeWarhammer({ ...CHOIX_DE_WARHAMMER, arme: faux })).toBeUndefined();
    });
});
