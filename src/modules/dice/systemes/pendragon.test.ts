import { describe, it, expect } from 'vitest';
import {
    jugerPendragon, opposerPendragon, contreUneValeurFixe, reduireLesBonusOpposes, lancerPendragon,
    notationDeLaValeur, zonesDuTest, CHOIX_DE_PENDRAGON, caseDExperience, modificateursDesActions, modificateursDeHauteur, modificateurDuTir, valeurDuTestDeGloire, traitOpposeATester, issueDuSecondTest, type RegleDePendragon,
} from './pendragon';

/**
 * Les exemples du Livre du joueur de Pendragon, chapitre 2 (pages imprimées ; PDF = + 4).
 * Ce que ces tests protègent : le pilote forgé lançait un « d20 sous ou égal » générique,
 * qui écrivait « réussite critique » sur chaque 1 et ignorait le critique du livre — le dé
 * qui ÉGALE la valeur.
 */
const des = (...suite: number[]) => { let i = 0; return () => suite[i++]; };

describe('jugerPendragon — sans opposition (p. 28-31)', () => {
    it('Charge 17 et un 17 : succès critique, croix d’expérience (p. 28)', () => {
        const t = jugerPendragon(17, 17);
        expect([t.issue, t.croixDExperience]).toEqual(['critique', true]);
    });

    it('compétence 6 modifiée de +5 : il faut 11 ; un 6 n’est qu’un succès (p. 28)', () => {
        expect(jugerPendragon(11, 6 + 5).issue).toBe('critique');
        expect(jugerPendragon(6, 6 + 5).issue).toBe('succes');
    });

    it('Vigilance 10 + 5 et un 15 : succès critique (Sire Clarion, p. 31)', () => {
        expect(jugerPendragon(15, 15).issue).toBe('critique');
    });

    it('un 1 n’est qu’un succès ; au-dessus, échec ; un 20, échec critique', () => {
        expect(jugerPendragon(1, 12).issue).toBe('succes');
        expect(jugerPendragon(13, 12).issue).toBe('echec');
        expect(jugerPendragon(20, 12).issue).toBe('echec-critique');
    });

    it('une valeur de 20 fait du 20 un critique et efface l’échec critique (p. 28)', () => {
        const t = jugerPendragon(20, 20);
        expect([t.issue, t.echecCritiqueDes]).toEqual(['critique', null]);
    });

    it('Épée 20 (+4) et un 16 : 16 + 4 = 20, succès critique (p. 31)', () => {
        const t = jugerPendragon(16, 24);
        expect([t.bonusDeCritique, t.resultat, t.issue]).toEqual([4, 20, 'critique']);
        expect(jugerPendragon(15, 24).issue).toBe('succes');
    });

    it('Épée 16 à cheval contre un piéton (+5) : 20 (+1), plus d’échec critique (p. 31)', () => {
        const t = jugerPendragon(20, 21);
        expect([t.issue, t.echecCritiqueDes, notationDeLaValeur(21)]).toEqual(['critique', null, '20 (+1)']);
    });

    it('Danse 8 à −10 : échec automatique, échec critique sur 18-20 (p. 30)', () => {
        expect(jugerPendragon(17, 8 - 10).issue).toBe('echec');
        expect(jugerPendragon(18, 8 - 10).issue).toBe('echec-critique');
        expect(jugerPendragon(1, 0).issue).toBe('echec');
        expect(jugerPendragon(20, 0).issue).toBe('echec-critique');
    });

    it('une caractéristique garde son critique pour l’opposition, sans croix (p. 28)', () => {
        const t = jugerPendragon(15, 15, { caracteristique: true });
        expect([t.issue, t.croixDExperience]).toEqual(['critique', false]);
    });
});

describe('opposerPendragon — les cinq issues (p. 28-29)', () => {
    it('Sire Clarion (Épée 15) contre le voleur (Épée 12)', () => {
        // Premier tour : le voleur fait 13 et échoue, Clarion 1 et réussit.
        expect(opposerPendragon(jugerPendragon(1, 15), jugerPendragon(13, 12))).toBe('victoire');
        // Tour suivant : 12 contre 11, les deux réussissent ; le voleur garde un succès partiel.
        expect(opposerPendragon(jugerPendragon(12, 15), jugerPendragon(11, 12))).toBe('victoire');
        expect(opposerPendragon(jugerPendragon(11, 12), jugerPendragon(12, 15))).toBe('succes-partiel');
    });

    it('un critique, même un 1 sur une valeur de 1, bat tout succès normal', () => {
        expect(opposerPendragon(jugerPendragon(1, 1), jugerPendragon(18, 19))).toBe('victoire');
    });

    it('deux critiques font égalité, même 21 contre 30 (p. 31)', () => {
        expect(opposerPendragon(jugerPendragon(18, 23), jugerPendragon(20, 30))).toBe('egalite');
    });

    it('deux échecs : échec mutuel ; un échec contre un succès : défaite', () => {
        expect(opposerPendragon(jugerPendragon(15, 10), jugerPendragon(16, 12))).toBe('echec-mutuel');
        expect(opposerPendragon(jugerPendragon(15, 10), jugerPendragon(5, 12))).toBe('defaite');
    });

    it('même résultat, deux succès : égalité', () => {
        expect(opposerPendragon(jugerPendragon(9, 15), jugerPendragon(9, 12))).toBe('egalite');
    });
});

describe('contreUneValeurFixe — la porte de 15 (p. 29)', () => {
    it('FOR 15 ne l’enfonce que sur un critique', () => {
        expect(contreUneValeurFixe(jugerPendragon(14, 15), 15)).toBe('succes-partiel');
        expect(contreUneValeurFixe(jugerPendragon(15, 15), 15)).toBe('victoire');
    });

    it('FOR 18 l’enfonce sur 16 ou 17', () => {
        expect(contreUneValeurFixe(jugerPendragon(16, 18), 15)).toBe('victoire');
    });
});

describe('règle optionnelle des bonus de critique opposés (p. 31)', () => {
    it('20 (+3) contre 20 (+5) devient 20 contre 20 (+2)', () => {
        expect(reduireLesBonusOpposes(23, 25)).toEqual([20, 22]);
    });

    it('sans effet si l’un des deux n’a pas de bonus', () => {
        expect(reduireLesBonusOpposes(18, 25)).toEqual([18, 25]);
    });
});

describe('lancerPendragon — le résultat rendu au panneau et à la tablette', () => {
    it('dit le critique dans les mots du livre et le marque sur le dé', () => {
        const r = lancerPendragon(17, des(17));
        expect(r.tagSuccess).toBe(true);
        expect(r.degre).toBe('reussite-particuliere');
        expect(r.rolls[0].isCritMax).toBe(true);
        expect(r.totalDisplay).toContain('Succès critique');
    });

    it('un 1 n’est jamais marqué critique', () => {
        const r = lancerPendragon(12, des(1));
        expect([r.rolls[0].isCritMax, r.degre]).toEqual([false, 'reussite-normale']);
    });

    it('le critique d’une caractéristique se lit ordinaire', () => {
        const r = lancerPendragon(12, des(12), { caracteristique: true });
        expect(r.degre).toBe('reussite-normale');
        expect(r.totalDisplay).toContain('sans effet propre');
    });

    it('contre un adversaire, lance son d20 et ne réussit que sur une victoire', () => {
        const r = lancerPendragon(12, des(11, 12), { choix: { ...CHOIX_DE_PENDRAGON, opposition: 'adversaire', valeurAdverse: 15 } });
        expect(r.pendragon.opposition?.issue).toBe('succes-partiel');
        expect(r.tagSuccess).toBe(false);
        expect(r.rolls).toHaveLength(2);
    });

    it('la règle optionnelle s’applique avant de juger', () => {
        const r = lancerPendragon(23, des(17, 1), { choix: { opposition: 'adversaire', valeurAdverse: 25, reduireLesBonus: true, testDeGloire: false } });
        // 23 devient 20 : un 17 n'est plus un critique (17 + 3 l'aurait été).
        expect([r.pendragon.valeur, r.pendragon.issue]).toEqual([20, 'succes']);
        expect(r.pendragon.opposition?.adverse?.valeur).toBe(22);
    });
});

describe('zonesDuTest — ce que la carte dit avant de lancer', () => {
    it('dit le critique, l’échec critique, le bonus et l’échec automatique', () => {
        expect(zonesDuTest(17)).toBe('Succès sur 1–16, critique sur 17, échec critique sur 20 (p. 28).');
        expect(zonesDuTest(1)).toBe('Critique sur 1, échec critique sur 20 (p. 28).');
        expect(zonesDuTest(24)).toContain('critique sur 16 et plus');
        expect(zonesDuTest(-2)).toContain('18–20');
        expect(zonesDuTest(0)).toContain('échec critique sur 20');
    });
});

/** 2.2.0 (02/12/2026) : la case d'expérience (p. 28, 32, 63, 76) et le test de Gloire (p. 34). */
describe('la case d’expérience', () => {
    const REGLE: RegleDePendragon = {
        caracteristiques: ['attributes_strength'],
        experience: {
            skills_sword_value: 'experience_skills_sword', traits_valorous: 'experience_traits_valorous',
            traits_cowardly: 'experience_traits_cowardly', identity_honour: 'experience_honour',
        },
        passions: ['identity_honour'],
        opposes: { traits_valorous: 'traits_cowardly', traits_cowardly: 'traits_valorous' },
    };

    it('p. 28 : un critique coche d’office ; jamais une caractéristique', () => {
        expect(caseDExperience('critique', 'skills_sword_value', REGLE).auto).toMatchObject({ champ: 'experience_skills_sword' });
        expect(caseDExperience('critique', 'attributes_strength', REGLE)).toEqual({ auto: null, proposee: null });
    });

    it('table 4.2 : un succès sur une passion (l’Honneur) la coche aussi', () => {
        expect(caseDExperience('succes', 'identity_honour', REGLE).auto).toMatchObject({ champ: 'experience_honour' });
    });

    it('p. 63 : l’échec critique sur Valeureux coche Couard', () => {
        expect(caseDExperience('echec-critique', 'traits_valorous', REGLE).auto)
            .toMatchObject({ champ: 'experience_traits_cowardly', attribut: 'traits_cowardly' });
    });

    it('p. 32, 63 : un succès d’Épée ou de Valeureux, un échec critique d’Épée — au gré du meneur', () => {
        expect(caseDExperience('succes', 'skills_sword_value', REGLE)).toMatchObject({ auto: null, proposee: { champ: 'experience_skills_sword' } });
        expect(caseDExperience('succes', 'traits_valorous', REGLE).proposee).toMatchObject({ champ: 'experience_traits_valorous' });
        expect(caseDExperience('echec-critique', 'skills_sword_value', REGLE).proposee).toMatchObject({ champ: 'experience_skills_sword' });
        expect(caseDExperience('echec', 'skills_sword_value', REGLE)).toEqual({ auto: null, proposee: null });
    });
});

describe('le test de Gloire', () => {
    it('p. 34 : 3755 points de Gloire, un test sur 4 ; sans Gloire saisie, pas de test', () => {
        expect(valeurDuTestDeGloire(3755)).toBe(4);
        expect(valeurDuTestDeGloire('1499')).toBe(1);
        expect(valeurDuTestDeGloire('')).toBeNull();
    });

    it('il ne coche rien, même sur un critique', () => {
        const r = lancerPendragon(4, () => 4, { sansCroix: true });
        expect([r.pendragon.issue, r.pendragon.croixDExperience]).toEqual(['critique', false]);
    });
});

/** Traits face aux passions (02/12/2026) : le second test (p. 63-65) et le conflit intérieur (p. 77). */
describe('traits face aux passions', () => {
    const REGLE: RegleDePendragon = {
        experience: { traits_modest: 'experience_traits_modest', traits_proud: 'experience_traits_proud', passions_fervor_1_value: 'experience_passions_fervor_1' },
        passions: ['passions_fervor_1_value'],
        opposes: { traits_modest: 'traits_proud', traits_proud: 'traits_modest', traits_merciful: 'traits_cruel', traits_cruel: 'traits_merciful' },
    };

    it('p. 63 : Dame Lynelle, Modeste 13, un 17 — on teste Fier ; un 20, non : elle agit déjà selon Fier', () => {
        expect(traitOpposeATester({ issue: 'echec' }, 'traits_modest', REGLE)).toEqual({ perdant: 'traits_modest', oppose: 'traits_proud', cause: 'echec' });
        expect(traitOpposeATester({ issue: 'echec-critique' }, 'traits_modest', REGLE)).toBeNull();
        expect(traitOpposeATester({ issue: 'succes' }, 'traits_modest', REGLE)).toBeNull();
        expect(traitOpposeATester({ issue: 'echec' }, 'passions_fervor_1_value', REGLE)).toBeNull();
    });

    it('p. 63-64 : le second test — succès ou critique, Fier ; échec, le joueur ; échec critique, Modeste', () => {
        expect(issueDuSecondTest('succes', 'traits_modest', 'traits_proud')).toEqual({ agit: 'oppose', fortement: false, coche: 'traits_proud' });
        expect(issueDuSecondTest('critique', 'traits_modest', 'traits_proud')).toMatchObject({ agit: 'oppose', fortement: true, coche: 'traits_proud' });
        expect(issueDuSecondTest('echec', 'traits_modest', 'traits_proud')).toMatchObject({ agit: 'libre', coche: null });
        expect(issueDuSecondTest('echec-critique', 'traits_modest', 'traits_proud')).toMatchObject({ agit: 'initial', coche: 'traits_modest' });
    });

    it('p. 65 : Sire Asterius, Prudent contre la Haine de Lynelle — s’il perd, il teste Téméraire', () => {
        const regle = { ...REGLE, opposes: { traits_prudent: 'traits_reckless' } };
        const perdu = { issue: 'succes' as const, opposition: { genre: 'adversaire' as const, issue: 'succes-partiel' as const } };
        expect(traitOpposeATester(perdu, 'traits_prudent', regle)).toMatchObject({ oppose: 'traits_reckless', cause: 'opposition-perdue' });
        const gagne = { issue: 'succes' as const, opposition: { genre: 'adversaire' as const, issue: 'victoire' as const } };
        expect(traitOpposeATester(gagne, 'traits_prudent', regle)).toBeNull();
        const egalite = { issue: 'succes' as const, opposition: { genre: 'adversaire' as const, issue: 'egalite' as const } };
        expect(traitOpposeATester(egalite, 'traits_prudent', regle)).toBeNull();
    });

    it('p. 77 : Sire Clydno, Haine 18 contre Miséricordieux 12 — si la Haine l’emporte, Miséricordieux perd et l’on teste Cruel', () => {
        const haineGagne = { issue: 'succes' as const, opposition: { genre: 'interieur' as const, issue: 'victoire' as const } };
        expect(traitOpposeATester(haineGagne, 'passions_fervor_1_value', REGLE, 'traits_merciful'))
            .toEqual({ perdant: 'traits_merciful', oppose: 'traits_cruel', cause: 'opposition-perdue' });
        const miseriGagne = { issue: 'succes' as const, opposition: { genre: 'interieur' as const, issue: 'succes-partiel' as const } };
        expect(traitOpposeATester(miseriGagne, 'passions_fervor_1_value', REGLE, 'traits_merciful')).toBeNull();
    });

    it('p. 77 : en opposition, la passion ne se coche sur un succès que si elle l’emporte', () => {
        expect(caseDExperience('succes', 'passions_fervor_1_value', REGLE, 'victoire').auto).toMatchObject({ champ: 'experience_passions_fervor_1' });
        expect(caseDExperience('succes', 'passions_fervor_1_value', REGLE, 'succes-partiel').auto).toBeNull();
    });

    it('le conflit intérieur lance deux d20 et se dit au journal', () => {
        const r = lancerPendragon(18, des(12, 15), { choix: { ...CHOIX_DE_PENDRAGON, opposition: 'interieur', valeurAdverse: 12, libelleInterieur: 'Miséricordieux' } });
        expect(r.pendragon.opposition).toMatchObject({ genre: 'interieur', issue: 'victoire', libelle: 'Miséricordieux' });
        expect(r.totalDisplay).toMatch(/contre Miséricordieux \(conflit intérieur : échec, 15 sur 12\)/);
    });
});

/** La rixe avancée (02/12/2026, « passe à la rixe avancée ») : p. 145-147. */
describe('les modificateurs de la rixe', () => {
    it('p. 147 : se libérer, −10 à qui se libère, +10 à qui le tient', () => {
        expect(modificateursDesActions('liberer', 'attaquer')).toEqual({ personnage: -10, adversaire: 10 });
        expect(modificateursDesActions('saisir', 'liberer')).toEqual({ personnage: 10, adversaire: -10 });
    });

    it('p. 145-146 : percuter de loin +5, au corps à corps −5, au bouclier +5 ; saisir à une main −5', () => {
        expect(modificateursDesActions('percuter', 'attaquer', { distance: 'longue', bouclier: true }).personnage).toBe(10);
        expect(modificateursDesActions('percuter', 'attaquer', { distance: 'rapproche' }).personnage).toBe(-5);
        expect(modificateursDesActions('saisir', 'attaquer', { uneMain: true }).personnage).toBe(-5);
        // Les options d'une autre action ne comptent pas.
        expect(modificateursDesActions('attaquer', 'attaquer', { distance: 'longue', uneMain: true }).personnage).toBe(0);
    });

    it('le jet les applique : Saisir à une main, Rixe 13 → 8', () => {
        const r = lancerPendragon(13, des(5, 10), { choix: { ...CHOIX_DE_PENDRAGON, opposition: 'adversaire', valeurAdverse: 12, action: 'saisir', rixe: { uneMain: true } } });
        expect(r.pendragon.valeur).toBe(8);
        expect(r.totalDisplay).toMatch(/Saisir \(Rixe\) contre Attaquer/);
    });
});

/** Les chevaux (02/12/2026, « passe aux chevaux ») : p. 139, 141, 147. */
describe('les chevaux au jet', () => {
    it('p. 147 : un cavalier contre un adversaire à pied, +5/−5 ; deux cavaliers, rien', () => {
        expect(modificateursDeHauteur({ personnage: true, adversaire: false }, 'attaquer', 'attaquer')).toEqual({ personnage: 5, adversaire: -5 });
        expect(modificateursDeHauteur({ personnage: false, adversaire: true }, 'attaquer', 'attaquer')).toEqual({ personnage: -5, adversaire: 5 });
        expect(modificateursDeHauteur({ personnage: true, adversaire: true }, 'attaquer', 'attaquer')).toEqual({ personnage: 0, adversaire: 0 });
    });

    it('p. 141 : piétiner — l’adversaire −5, et le cavalier sans son bonus de hauteur', () => {
        expect(modificateursDesActions('pietiner', 'attaquer', undefined, { personnage: true, adversaire: false })).toEqual({ personnage: 0, adversaire: -10 });
    });

    it('p. 139 : contrôler sa monture — sans opposition, −5 non entraînée, moins les points perdus par le cheval', () => {
        const r = lancerPendragon(15, des(7, 1), { choix: {
            ...CHOIX_DE_PENDRAGON, opposition: 'adversaire', valeurAdverse: 12, controlerSaMonture: true, montureNonEntrainee: true, pointsPerdusDuCheval: 3,
        } });
        expect(r.pendragon.valeur).toBe(7);
        expect(r.pendragon.issue).toBe('critique');
        expect(r.pendragon.opposition).toBeUndefined();
        expect(r.pendragon.controleDeMonture).toBe(true);
    });

    it('le jet garde qui était à cheval, pour le tour de combat', () => {
        const r = lancerPendragon(15, des(5, 10), { choix: { ...CHOIX_DE_PENDRAGON, opposition: 'adversaire', valeurAdverse: 12, montures: { personnage: false, adversaire: true } } });
        expect(r.pendragon.opposition!.montures).toEqual({ personnage: false, adversaire: true });
        expect(r.pendragon.valeur).toBe(10);
        expect(r.pendragon.opposition!.valeur).toBe(17);
    });
});

/** Planter sa lance (02/12/2026) : p. 142. */
describe('Planter sa lance au jet', () => {
    it('la lance à deux mains se garde sur le jet, pour la seule lance plantée', () => {
        const avec = (action: 'planter' | 'attaquer') => lancerPendragon(10, des(5, 10), { choix: {
            ...CHOIX_DE_PENDRAGON, opposition: 'adversaire', valeurAdverse: 12, action, actionAdverse: 'charge', lanceADeuxMains: true,
        } }).pendragon.opposition!;
        expect(avec('planter').lanceADeuxMains).toBe(true);
        expect(avec('attaquer').lanceADeuxMains).toBeUndefined();
    });
});

/** Le tir à distance et le zigzag (02/12/2026, « passe aux actions à distance ») : p. 143, 151-153. */
describe('le tir à distance au jet', () => {
    it('p. 152 : portée, bouclier, couvert, vent, zigzag, surprise ; une cible immobile ôte 5 à la pénalité de distance', () => {
        expect(modificateurDuTir({ portee: 'longue', bouclier: -10, couvert: -5 })).toBe(-25);
        expect(modificateurDuTir({ portee: 'moyenne', immobile: true })).toBe(0);
        expect(modificateurDuTir({ portee: 'longue', immobile: true, surprise: true })).toBe(0);
        expect(modificateurDuTir({ vent: -10, armeLancee: true, zigzag: -5 })).toBe(-5);
    });

    it('p. 151 : une volée, chaque tir à la moitié — Arc 15 → 8, à portée moyenne 3 ; sans opposition', () => {
        const r = lancerPendragon(15, des(3, 1), { choix: { ...CHOIX_DE_PENDRAGON, opposition: 'adversaire', valeurAdverse: 12, tirADistance: true, tir: { volee: true, portee: 'moyenne' } } });
        expect(r.pendragon.valeur).toBe(3);
        expect(r.pendragon.issue).toBe('critique');
        expect(r.pendragon.opposition).toBeUndefined();
        expect(r.pendragon.tir).toEqual({ volee: true });
    });

    it('p. 143 : se mouvoir en zigzag — +5 sans armure, sans opposition', () => {
        const r = lancerPendragon(16, des(10), { choix: { ...CHOIX_DE_PENDRAGON, zigzag: true, sansArmure: true } });
        expect(r.pendragon.valeur).toBe(21);
        expect(r.pendragon.zigzag).toBe(true);
    });
});
