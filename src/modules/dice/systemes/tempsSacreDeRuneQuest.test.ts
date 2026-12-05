import { describe, it, expect } from 'vitest';
import {
    aDroitAuTestDePou, bilanDesRecoltes, chancesDuRevenu, competencesDesTests, depensesDeLAnnee, dimeProposee, evenementFamilial,
    malusDAbsence, modificateursDeRecolte, mortaliteInfantile, naissances, niveauDeVieDeLaFiche, occupation, occupationDeLaFiche,
    OCCUPATIONS, recoitUnPointDeMagieSpirituelle, revenuDeBaseDeLOccupation, revenuDeLAnnee, testDeConDeLIndigent, testDeMariage,
    testDeRevenu, tirerLAugure, vieillissement, type De,
} from './tempsSacreDeRuneQuest';

/**
 * **Le Temps sacré de RuneQuest** — registre § 320, lot 2, T8 (05/12/2026). Livre de base, p. 420-427,
 * tables relues en image ; exemples du livre : les récoltes d'Harmast (p. 422) et les revenus de
 * Vasana (p. 424).
 */

/** Une file de dés : chaque appel rend le résultat suivant, quel que soit le nombre de faces. */
function des(...valeurs: number[]): De {
    const file = [...valeurs];
    return () => {
        const v = file.shift();
        if (v === undefined) throw new Error('Plus de dés dans la file.');
        return v;
    };
}

describe('la Vénération (p. 420)', () => {
    it('un initié et au-dessus ont le test de gain de POU ; pas un laïque', () => {
        expect(aDroitAuTestDePou('Initié')).toBe(true);
        expect(aDroitAuTestDePou('Prêtresse runique')).toBe(true);
        expect(aDroitAuTestDePou('Laïque')).toBe(false);
        expect(aDroitAuTestDePou('  ')).toBe(false);
    });
    it('le point gratuit de magie spirituelle : Chantres sacrés, Prêtres et Seigneurs runiques (D9)', () => {
        expect(recoitUnPointDeMagieSpirituelle('Prêtre runique')).toBe(true);
        expect(recoitUnPointDeMagieSpirituelle('Chantre sacré')).toBe(true);
        expect(recoitUnPointDeMagieSpirituelle('Seigneur runique')).toBe(true);
        expect(recoitUnPointDeMagieSpirituelle('Initié')).toBe(false);
    });
});

describe('les récoltes et les augures (p. 421, C19, C25)', () => {
    it('Harmast : mauvais présages, raid limité, excellentes l’an passé → −10 ; 22 donne 12, mauvaises (p. 422)', () => {
        const m = modificateursDeRecolte({ augures: 'mauvais', raids: ['limite'], precedentes: 'excellentes' });
        expect(m.total).toBe(-10);
        expect(m.lignes.map(l => l.valeur)).toEqual([-10, -10, 10]);
        const b = bilanDesRecoltes(22, m.total);
        expect(b).toMatchObject({ total: 12, recolte: 'mauvaises', revenus: -30 });
        expect(b.ligne).toBe('Récoltes : 22 − 10 = 12 : mauvaises, revenus −30 % (p. 421).');
    });
    it('les raids se cumulent, la quête s’ajoute, les ordinaires ne comptent pas', () => {
        expect(modificateursDeRecolte({ augures: 'ordinaires', raids: ['consequent', 'broos'], quete: 15 }).total).toBe(-25);
        expect(modificateursDeRecolte({ augures: 'ordinaires' }).lignes).toEqual([]);
    });
    it('95 reste excellentes, 96 exceptionnelles (L6) ; hors de la table, les extrêmes', () => {
        expect(bilanDesRecoltes(95, 0).recolte).toBe('excellentes');
        expect(bilanDesRecoltes(96, 0).recolte).toBe('exceptionnelles');
        expect(bilanDesRecoltes(5, -40)).toMatchObject({ total: -35, recolte: 'famine', revenus: -60 });
        expect(bilanDesRecoltes(100, 25)).toMatchObject({ recolte: 'exceptionnelles', revenus: 75 });
    });
    it('les augures tirés suivent la table de la p. 421', () => {
        expect([1, 10, 11, 30, 31, 70, 71, 90, 91, 100].map(tirerLAugure)).toEqual([
            'malediction', 'malediction', 'mauvais', 'mauvais', 'ordinaires', 'ordinaires', 'bons', 'bons', 'benediction', 'benediction',
        ]);
    });
});

describe('les revenus (p. 422-425, C20)', () => {
    it('la table compte dix-sept occupations', () => {
        expect(OCCUPATIONS).toHaveLength(17);
    });
    it('l’occupation de la fiche se rapproche de la table', () => {
        expect(occupationDeLaFiche('Guerrière')?.cle).toBe('guerrier');
        expect(occupationDeLaFiche('Fermière libre')?.cle).toBe('fermier');
        expect(occupationDeLaFiche('Prêtresse d’Ernalda')?.cle).toBe('pretre');
        expect(occupationDeLaFiche('Conducteur de char')?.cle).toBe('conducteur-de-char');
        expect(occupationDeLaFiche('Forgeron')?.cle).toBe('artisan');
        expect(occupationDeLaFiche('')).toBeUndefined();
    });
    it('le revenu de base : la fiche d’abord, puis la table (D6)', () => {
        expect(revenuDeBaseDeLOccupation(occupation('scribe'), 0, 'Bureaucratie')).toBe(200);
        expect(revenuDeBaseDeLOccupation(occupation('scribe'), 0, 'Lecture/Écriture')).toBe(120);
        expect(revenuDeBaseDeLOccupation(occupation('scribe'), 75, 'Bureaucratie')).toBe(75);
        expect(revenuDeBaseDeLOccupation(occupation('marchand'), 0, 'Marchandage', 1000)).toBe(100);
        expect(revenuDeBaseDeLOccupation(occupation('bandit'), 0, '')).toBe(0);
    });
    it('un test par carucate ou par atelier (L14)', () => {
        expect(competencesDesTests(occupation('fermier'), 'Agriculture', 3)).toEqual(['Agriculture', 'Intendance', 'Intendance']);
        expect(competencesDesTests(occupation('artisan'), 'Artisanat', 2)).toEqual(['Artisanat', 'Intendance']);
        expect(competencesDesTests(occupation('noble'), 'Intendance', 5)).toEqual(Array(5).fill('Intendance'));
        expect(competencesDesTests(occupation('pecheur'), 'Nage', 4)).toEqual(['Nage']);
    });
    it('l’absence : −20 % par période de trois semaines commencée au-delà de trois (L13)', () => {
        expect(malusDAbsence(3)).toEqual({ malus: 0, aucunTest: false });
        expect(malusDAbsence(4).malus).toBe(-20);
        expect(malusDAbsence(6).malus).toBe(-20);
        expect(malusDAbsence(7).malus).toBe(-40);
        expect(malusDAbsence(0, true)).toEqual({ malus: 0, aucunTest: true });
    });
    it('les récoltes ne touchent ni le guerrier ni le scribe', () => {
        expect(chancesDuRevenu(50, occupation('noble'), -30, 0)).toBe(20);
        expect(chancesDuRevenu(60, occupation('guerrier'), -30, -20)).toBe(40);
    });
    it('Vasana : 5 carucates de noble à 20 %, 81, 39, 50, 36 et 09 → 120 L (p. 424)', () => {
        const tests = [81, 39, 50, 36, 9].map(d => testDeRevenu('Intendance', 20, 40, d));
        expect(tests.map(t => t.niveau)).toEqual(['echec', 'echec', 'echec', 'echec', 'reussite']);
        const r = revenuDeLAnnee(tests);
        expect(r).toMatchObject({ revenu: 120, dette: 0 });
        expect(r.detail).toContain('Intendance 09 / 20 % : réussite');
    });
    it('critique ×2, spéciale ×1,5 ; un échec critique ne rapporte rien et endette de moitié', () => {
        expect(testDeRevenu('Bataille', 60, 60, 1)).toMatchObject({ niveau: 'reussite-critique', revenu: 120, dette: 0 });
        expect(testDeRevenu('Bataille', 60, 60, 10)).toMatchObject({ niveau: 'reussite-speciale', revenu: 90 });
        expect(testDeRevenu('Bataille', 60, 60, 100)).toMatchObject({ niveau: 'echec-critique', revenu: 0, dette: 30 });
    });
    it('la dîme proposée : 20 % de la ferme ; sinon à la meneuse', () => {
        expect(dimeProposee(occupation('fermier'), 120)).toBe(24);
        expect(dimeProposee(occupation('noble'), 120)).toBe(0);
    });
});

describe('le niveau de vie et la fortune (p. 422, C21)', () => {
    it('Vasana, noble : 120 L de revenu, 200 L de niveau de vie, la réserve paie 80 L', () => {
        const d = depensesDeLAnnee({ revenu: 120, dette: 0, dime: 0, niveau: 'noble', lunars: 145 });
        expect(d).toMatchObject({ reste: -80, lunarsApres: 65, manque: 0, rancon: undefined });
        expect(d.ligne).toBe('revenu 120 L, noble 200 L : reste −80 L ; lunars 145 → 65 (p. 422).');
    });
    it('la dette passe après le reste ; ce que la réserve ne couvre pas reste une dette (L12)', () => {
        const d = depensesDeLAnnee({ revenu: 0, dette: 30, dime: 0, niveau: 'libre', lunars: 20 });
        expect(d).toMatchObject({ reste: -60, lunarsApres: 0, manque: 70, rancon: 500 });
        expect(d.ligne).toContain('il manque 70 L, dette au bilan');
    });
    it('au service d’un maître, le niveau de vie ne coûte rien ; la dîme se retire', () => {
        expect(depensesDeLAnnee({ revenu: 60, dette: 0, dime: 6, niveau: 'libre', auService: true, lunars: 0 })).toMatchObject({ reste: 54, lunarsApres: 54 });
    });
    it('la rançon des trois premiers niveaux (L8)', () => {
        expect(depensesDeLAnnee({ revenu: 0, dette: 0, dime: 0, niveau: 'indigent', lunars: 0 }).rancon).toBe(0);
        expect(depensesDeLAnnee({ revenu: 15, dette: 0, dime: 0, niveau: 'pauvre', lunars: 0 }).rancon).toBe(250);
        expect(depensesDeLAnnee({ revenu: 600, dette: 0, dime: 0, niveau: 'roitelet', lunars: 0 }).rancon).toBeUndefined();
    });
    it('indigent : CON×5, ou un point de CON perdu', () => {
        expect(testDeConDeLIndigent(10, 50)).toMatchObject({ reussi: true, conApres: 10 });
        expect(testDeConDeLIndigent(10, 51)).toMatchObject({ reussi: false, conApres: 9 });
    });
    it('le niveau de vie de la fiche se lit sans casse ni accents', () => {
        expect(niveauDeVieDeLaFiche('Libre')).toBe('libre');
        expect(niveauDeVieDeLaFiche('noble')).toBe('noble');
        expect(niveauDeVieDeLaFiche('?')).toBeUndefined();
    });
});

describe('le vieillissement (p. 425, C23)', () => {
    const carac = { tai: 13, dex: 12, for: 14, con: 11 };
    it('avant 40 ans, un an de plus, rien d’autre', () => {
        expect(vieillissement(30, carac, des())).toMatchObject({ age: 31, lance: false, apres: carac });
    });
    it('à 40 ans, l’année ajoutée (L9) : 2D6 = 2, quatre caractéristiques, 1D10 chacune', () => {
        const v = vieillissement(39, carac, des(1, 1, 1, 3, 5, 9));
        expect(v).toMatchObject({ age: 40, lance: true, d2d6: 2, touchees: 4, apres: { tai: 12, dex: 11, for: 13, con: 11 }, morts: [] });
        expect(v.ligne).toBe('Âge 39 → 40 ; 2D6 = 2 : 4 caractéristiques (1 : −1 TAI, 3 : −1 DEX, 5 : −1 FOR, 9 : aucune perte) (p. 425).');
    });
    it('6 à 8 : rien ne change', () => {
        expect(vieillissement(50, carac, des(3, 4))).toMatchObject({ touchees: 0, apres: carac });
    });
    it('la TAI ne descend pas sous 8 : la perte se relance', () => {
        const v = vieillissement(60, { ...carac, tai: 8 }, des(4, 1, 2, 7));
        expect(v.apres).toMatchObject({ tai: 8, con: 10 });
        expect(v.pertes).toEqual([{ d10: 2, car: 'tai', relance: true }, { d10: 7, car: 'con' }]);
    });
    it('une caractéristique à 0 est annoncée', () => {
        const v = vieillissement(70, { ...carac, con: 1 }, des(4, 1, 7));
        expect(v.morts).toEqual(['con']);
        expect(v.ligne).toContain('CON à 0 : le personnage meurt');
    });
});

describe('la famille (p. 425-427, C24)', () => {
    it('le mariage : CHA×5 ou Coutumes', () => {
        expect(testDeMariage('cha', 12, 40)).toMatchObject({ chances: 60, reussi: true });
        expect(testDeMariage('coutumes', 35, 80)).toMatchObject({ chances: 35, reussi: false });
    });
    it('un indigent n’a aucun enfant, sans lancer', () => {
        expect(naissances('indigent', 99, 0, des())).toMatchObject({ resultat: 'aucun', enfants: [] });
    });
    it('le niveau de vie aide la naissance (L10) ; 1D6 impair, une fille', () => {
        const n = naissances('noble', 35, 0, des(3));
        expect(n).toMatchObject({ total: 50, resultat: 'un-enfant', enfants: ['fille'] });
        expect(n.ligne).toBe('Naissances : 35 +15 = 50 : un enfant (une fille) (p. 426).');
        expect(naissances('libre', 46, 0, des()).resultat).toBe('mort-ne');
        expect(naissances('libre', 96, 0, des(2, 5)).enfants).toEqual(['garcon', 'fille']);
        expect(naissances('libre', 50, -10, des()).resultat).toBe('aucun');
    });
    it('la mortalité infantile : le niveau de vie s’ajoute au dé, 5 ou moins il meurt (L11)', () => {
        expect(mortaliteInfantile('indigent', 80).issue).toBe('meurt');
        expect(mortaliteInfantile('libre', 5).issue).toBe('meurt');
        expect(mortaliteInfantile('libre', 6).issue).toBe('malade');
        expect(mortaliteInfantile('roitelet', 40).issue).toBe('vit');
    });
    it('un scandale de 97-00 se relance et devient vrai', () => {
        const e = evenementFamilial(des(95, 20, 98, 16));
        expect(e).toMatchObject({ evenement: 'scandale', membre: 'Mère', scandale: 'Accusé d\'adultère', vrai: true });
        expect(e.ligne).toBe('Événement familial : 95, scandale — mère : accusé d\'adultère, et c\'est vrai (p. 426-427).');
    });
    it('une bénédiction nomme le membre et la bénédiction ; 76-90, rien', () => {
        expect(evenementFamilial(des(70, 100, 17))).toMatchObject({ evenement: 'benediction', membre: 'Grand-parent', benediction: 'Acquisition d\'un objet magique' });
        expect(evenementFamilial(des(80))).toMatchObject({ evenement: 'rien' });
    });
});
