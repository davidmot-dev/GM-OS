import { describe, it, expect } from 'vitest';
import {
    cocherEntreLesAventures, cocherLeTestDePou, commencer, coutDeLEntrainement, entrainementDeCaracteristique, etapeDeLActivite,
    finDeLaRecherche, finDeLEntrainement, marquerLAbsence, paiement, refusDeLActivite, saisonSuivante, testDeGainDeCaracteristique,
    testDePouALancer, type ActiviteDeLaSaison,
} from './saisonDeRuneQuest';
import { appliquerLExperience, cocher, decocher, effacerLesCoches, ecrireLEtat, lireLEtat, type RegleDeLaProgression } from './progressionDeRuneQuest';

/**
 * **La fin de saison de RuneQuest** — registre § 320, lot 1, T1 (05/12/2026). Livre de base,
 * « Entre les aventures », p. 416-418 ; exemples du livre : Sorala (Rune de l'Air, +5 %), Vasana
 * (lance, 1D6−2 = −1), Yanioth (POU 15 : 30 %), Harmast (DEX 18 : 15 %).
 */

const vide = () => lireLEtat({});
const REGLE: RegleDeLaProgression = { runes: ['rune_air', 'rune_terre'], opposees: [['rune_mouvement', 'rune_stase']], passions: ['passion_honneur'], categories: {} };

describe('le coût de l’entraînement (p. 417, C4)', () => {
    it('suit la table par tranche et par catégorie', () => {
        expect(coutDeLEntrainement(1, 'commune')).toBe(10);
        expect(coutDeLEntrainement(25, 'commune')).toBe(10);
        expect(coutDeLEntrainement(26, 'professionnelle')).toBe(60);
        expect(coutDeLEntrainement(75, 'rare')).toBe(200);
        expect(coutDeLEntrainement(76, 'rare')).toBe(500);
    });
    it('une commune au-dessus de 75 % n’a pas de prix ; au-delà de 100 non plus', () => {
        expect(coutDeLEntrainement(80, 'commune')).toBeUndefined();
        expect(coutDeLEntrainement(101, 'rare')).toBeUndefined();
    });
    it('moitié prix pour une compétence de culte', () => {
        expect(coutDeLEntrainement(40, 'professionnelle', true)).toBe(30);
        expect(coutDeLEntrainement(10, 'commune', true)).toBe(5);
    });
});

describe('le paiement à « Commencer » (D2, C4)', () => {
    it('retire le coût, ou dit la somme manquante', () => {
        expect(paiement(100, 60)).toEqual({ reste: 40 });
        expect(paiement(45, 60)).toEqual({ refus: 'Il manque 15 L : 60 L demandés, 45 L sur la fiche.' });
    });
    it('un coût nul (un service) passe même sans lunars', () => {
        expect(paiement(0, 0)).toEqual({ reste: 0 });
    });
});

describe('une seule activité, et ses bornes (p. 416-418, C3, C5, C10)', () => {
    const lance = { genre: 'entrainement' as const, champ: 'lance', libelle: 'Lance à deux mains', score: 75, aptitude: 'competence' as const };
    it('75 % s’entraîne encore (L1), 76 % non', () => {
        expect(refusDeLActivite(vide(), lance)).toBeUndefined();
        expect(refusDeLActivite(vide(), { ...lance, score: 76 })).toBe(
            'Lance à deux mains est à 76 % : au-dessus de 75 %, elle ne progresse plus que par l\'expérience (p. 416-417).');
        expect(refusDeLActivite(vide(), { ...lance, genre: 'recherche', score: 80 })).toMatch(/au-dessus de 75 %/);
    });
    it('une Passion ne s’entraîne pas', () => {
        expect(refusDeLActivite(vide(), { ...lance, aptitude: 'passion', libelle: 'Honneur', score: 60 })).toMatch(/Passion ne progresse que par l'expérience/);
    });
    it('INT et TAI : la magie seule', () => {
        expect(refusDeLActivite(vide(), { genre: 'caracteristique', car: 'int', libelle: 'INT' })).toMatch(/seuls des moyens magiques/);
        expect(refusDeLActivite(vide(), { genre: 'caracteristique', car: 'dex', libelle: 'DEX' })).toBeUndefined();
    });
    it('une activité en cours ferme les autres, POU au temple compris (L5)', () => {
        const etat = commencer(vide(), { genre: 'pou-temple', cout: 500 });
        expect(refusDeLActivite(etat, lance)).toBe('Une seule activité par saison : pou au temple déjà en cours (p. 416-418).');
    });
});

describe('les coches entre les aventures (p. 416, C1, C2)', () => {
    it('quatre au plus, et pas une aptitude déjà cochée', () => {
        let etat = cocher(vide(), 'eloquence');
        expect(cocherEntreLesAventures(etat, 'eloquence', 'Éloquence')).toEqual({ refus: 'Éloquence est déjà cochée cette saison (p. 416).' });
        for (const c of ['marchandage', 'intendance', 'agriculture', 'elevage']) {
            const r = cocherEntreLesAventures(etat, c, c);
            if (!('etat' in r)) throw new Error(r.refus);
            etat = r.etat;
        }
        expect(etat.coches).toEqual(['eloquence', 'marchandage', 'intendance', 'agriculture', 'elevage']);
        expect(etat.entreLesAventures).toHaveLength(4);
        expect(cocherEntreLesAventures(etat, 'chant', 'Chant')).toEqual({ refus: 'Quatre compétences au plus entre les aventures (p. 416).' });
    });
    it('l’absence ferme et retire les coches entre les aventures, pas celles de l’aventure', () => {
        const r = cocherEntreLesAventures(cocher(vide(), 'esquive'), 'marchandage', 'Marchandage');
        if (!('etat' in r)) throw new Error(r.refus);
        const absent = marquerLAbsence(r.etat, true);
        expect(absent.coches).toEqual(['esquive']);
        expect(absent.entreLesAventures).toEqual([]);
        expect(cocherEntreLesAventures(absent, 'chant', 'Chant')).toEqual({ refus: 'Absent plus d’une demi-saison : aucune coche entre les aventures cette saison (p. 416).' });
        expect(marquerLAbsence(absent, false).absentDemiSaison).toBe(false);
    });
    it('décocher et effacer les coches retirent aussi la marque', () => {
        const r = cocherEntreLesAventures(vide(), 'marchandage', 'Marchandage');
        if (!('etat' in r)) throw new Error(r.refus);
        expect(decocher(r.etat, 'marchandage').entreLesAventures).toEqual([]);
        expect(effacerLesCoches(r.etat)).toMatchObject({ coches: [], entreLesAventures: [] });
    });
});

describe('la fin d’un entraînement et d’une recherche (p. 416-417, C6, C7)', () => {
    it('entraînement : 1D6−1 (Sorala, 6 → +5 %) ou +2 %', () => {
        expect(finDeLEntrainement('rune_air', 'de', 6)).toMatchObject({ gain: 5 });
        expect(finDeLEntrainement('rune_air', 'fixe', 1)).toMatchObject({ gain: 2 });
        expect(appliquerLExperience(REGLE, { rune_air: 40 }, finDeLEntrainement('rune_air', 'de', 6))).toEqual({ maj: { rune_air: 45 }, ligne: '+5 % → 45 %' });
    });
    it('une Rune d’une paire reste à 99 % au plus, et l’opposée baisse d’autant', () => {
        expect(appliquerLExperience(REGLE, { rune_mouvement: 98, rune_stase: 2 }, finDeLEntrainement('rune_mouvement', 'fixe', 0)).maj)
            .toEqual({ rune_mouvement: 99, rune_stase: 1 });
    });
    it('recherche réussie : 1D6−2 peut faire perdre 1 % (Vasana)', () => {
        const t = finDeLaRecherche('lance', 40, 5, 60, 'de', 1);
        expect(t).toMatchObject({ reussi: true, total: 65, gain: -1 });
        expect(appliquerLExperience(REGLE, { lance: 40 }, t)).toEqual({ maj: { lance: 39 }, ligne: '−1 % → 39 %' });
    });
    it('recherche : +1 % annoncé avant, ou rien sur un test raté', () => {
        expect(finDeLaRecherche('lance', 40, 5, 60, 'fixe', 6)).toMatchObject({ gain: 1 });
        expect(finDeLaRecherche('lance', 40, 0, 30, 'de', 6)).toMatchObject({ reussi: false, gain: 0 });
    });
    it('une Rune opposée qui perd 1 % ne descend pas sous 1 %', () => {
        expect(appliquerLExperience(REGLE, { rune_mouvement: 1, rune_stase: 99 }, { champ: 'rune_mouvement', gain: -1 }).maj)
            .toEqual({ rune_mouvement: 1, rune_stase: 99 });
    });
});

describe('les caractéristiques (p. 418, C8, C10)', () => {
    it('POU 15 : 30 % (Yanioth) ; 12 réussit ; +1 annoncé avant', () => {
        expect(testDeGainDeCaracteristique('pou', 15, 12, 'fixe', 3)).toMatchObject({ chances: 30, reussi: true, apres: 16 });
        expect(testDeGainDeCaracteristique('pou', 15, 31, 'de', 3)).toMatchObject({ reussi: false, apres: 15 });
    });
    it('DEX 18 : 15 % (Harmast) ; 1D3−1 peut ne rien donner', () => {
        expect(testDeGainDeCaracteristique('dex', 18, 10, 'de', 1)).toMatchObject({ chances: 15, reussi: true, apres: 18 });
    });
    it('rien au-delà de 21 : le point excédentaire est perdu', () => {
        const r = testDeGainDeCaracteristique('pou', 20, 2, 'de', 3);
        expect(r).toMatchObject({ chances: 5, apres: 21 });
        expect(r.detail).toMatch(/au-delà de 21, perdu/);
        expect(testDeGainDeCaracteristique('pou', 21, 1, 'fixe', 3)).toMatchObject({ chances: 0, reussi: false });
    });
    it('entraînement d’une caractéristique : 1D3−1, sans test', () => {
        const r = entrainementDeCaracteristique('for', 12, 3);
        expect(r).toMatchObject({ apres: 14, reussi: true });
        expect(r.chances).toBeUndefined();
    });
    it('le test de POU se lance s’il est coché ou au temple', () => {
        expect(testDePouALancer(vide())).toBe(false);
        expect(testDePouALancer(cocherLeTestDePou(vide(), true))).toBe(true);
        expect(testDePouALancer(commencer(vide(), { genre: 'pou-temple', cout: 500 }))).toBe(true);
    });
});

describe('d’une saison à l’autre (C10, C12)', () => {
    const dex: ActiviteDeLaSaison = { genre: 'caracteristique', car: 'dex', champ: 'dex', voie: 'etude', saison: 1, cout: 0 };
    it('une caractéristique avance à sa seconde saison, puis se lance et se clôt', () => {
        const un = commencer(vide(), dex);
        expect(etapeDeLActivite(un.activite)).toBe('avancer');
        const deux = saisonSuivante(un);
        expect(deux.activite).toMatchObject({ saison: 2 });
        expect(etapeDeLActivite(deux.activite)).toBe('lancer');
        expect(saisonSuivante(deux).activite).toBeUndefined();
    });
    it('la saison suivante remet l’absence et le test de POU à zéro', () => {
        const etat = saisonSuivante(cocherLeTestDePou(marquerLAbsence(vide(), true), true));
        expect(etat).toMatchObject({ absentDemiSaison: false, testDePou: false });
    });
    it('l’état de la saison survit à l’écriture et à un « Cocher » depuis le jet', () => {
        const etat = cocherLeTestDePou(commencer(vide(), dex), true);
        const relu = lireLEtat(ecrireLEtat(cocher(lireLEtat(ecrireLEtat(etat)), 'esquive')));
        expect(relu).toMatchObject({ activite: dex, testDePou: true, coches: ['esquive'] });
    });
});
