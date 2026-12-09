import { describe, it, expect } from 'vitest';
import {
    bonusDeParticipant, calculerLActe, degreDeLActe, effetSecondaire, imageDeLaLame, jetDeFluide, jugerConfrontation,
    lameDeNumero, lameNommee, lamesDuDestin, LAMES_DU_GRAND_JEU, majDeLaConfrontation, palierDEquilibre,
    resultatDeConfrontation, valeurDuTirage,
} from './grandJeuDeMalefices';
import {
    capaciteDeContact, issueDeLaDefense, jugerMalefices, modificateurDefensif, relancerMalefices, SANS_AFFRONTEMENT,
    seuilDeMalefices, type RegleDeMalefices,
} from './malefices';

/**
 * Ce que ces tests protègent : **la confrontation au surnaturel, le Grand Art et
 * l'affrontement de Maléfices** (M5 à M8, 09/12), sur les exemples du livre de base
 * (Bastien et Odette p. 238-239 et 246-247, Antonin p. 226).
 */
const regle: RegleDeMalefices = {
    lames: ['lame_destin_1', 'lame_destin_2'], lameSecrete: 'lame_secrete', destin: 'points_destin',
    spiritualite: 'spiritualite', rationalite: 'rationalite', fluide: 'fluide',
    mpmb: 'modificateur_magie_blanche', mpmn: 'modificateur_magie_noire',
    constitution: 'constitution_score', aptitudesPhysiques: 'aptitudes_physiques', habilete: 'habilete',
};

describe('les lames du Grand Jeu', () => {
    it('vingt-deux lames : 8 majeurs, 6 mineurs, 8 Métiers', () => {
        expect(LAMES_DU_GRAND_JEU).toHaveLength(22);
        const compte = (f: string) => LAMES_DU_GRAND_JEU.filter(l => l.famille === f).length;
        expect([compte('majeur'), compte('mineur'), compte('metier')]).toEqual([8, 6, 8]);
    });

    it('la valeur : le chiffre romain à l’endroit, 23 moins lui à l’envers (Lune Noire 18, Grand Livre 3, Alchimiste 4)', () => {
        expect(valeurDuTirage(18, true)).toBe(18);
        expect(valeurDuTirage(20, false)).toBe(3);
        expect(valeurDuTirage(19, false)).toBe(4);
    });

    it('lit la lame en tête d’une case de la fiche, sans l’orientation', () => {
        expect(lameNommee('XIII. La Mort — peur du noir')?.numero).toBe(13);
        expect(lameNommee('Le Grand Livre')?.numero).toBe(20);
        expect(lameNommee('lune noire')?.numero).toBe(18);
        expect(lameNommee('La Roue de la Fortune +')?.numero).toBe(10);
        expect(lameNommee('')).toBeUndefined();
    });

    it('les lames du Destin comptent la lame secrète, sans doublon', () => {
        const destin = lamesDuDestin(regle, { lame_destin_1: 'Ève +', lame_destin_2: 'le Diable', lame_secrete: 'Le Diable' });
        expect(destin.map(l => l.numero)).toEqual([3, 15]);
    });

    it('l’image : le fichier N−1.jpg', () => {
        expect(imageDeLaLame('assets/decks/malefice/grand-jeu/', 1)).toBe('assets/decks/malefice/grand-jeu/0.jpg');
        expect(imageDeLaLame('x', 22)).toBe('x/21.jpg');
    });
});

describe('la confrontation (p. 237-239)', () => {
    it('Bastien : Spiritualité 12, degré 2, la Lune Noire à l’endroit (18) — échec, −2', () => {
        const r = jugerConfrontation({ caracteristique: 'spiritualite', score: 12, degre: 2, ajustement: 0 }, 18, true, []);
        expect(r).toMatchObject({ seuil: 10, valeur: 18, reussie: false, variation: -2, hebete: false });
        expect(r.effet).toBeUndefined();
        expect(majDeLaConfrontation(regle, { spiritualite: 12 }, r)).toEqual({ spiritualite: 10 });
    });

    it('Odette : Spiritualité 8, degré 1, le Grand Livre à l’envers (3) — +1, et +1 Fluide secret, la lame étant à son Destin', () => {
        const destin = lamesDuDestin(regle, { lame_destin_1: 'Le Grand Livre' });
        const r = jugerConfrontation({ caracteristique: 'spiritualite', score: 8, degre: 1, ajustement: 0 }, 20, false, destin);
        expect(r).toMatchObject({ seuil: 7, valeur: 3, reussie: true, critique: false, variation: 1 });
        expect(r.effet).toMatchObject({ secret: true, gain: { cle: 'fluide', points: 1 } });
        expect(majDeLaConfrontation(regle, { spiritualite: 8, fluide: 5 }, r)).toEqual({ spiritualite: 9, fluide: 6 });
    });

    it('Odette, après le Breuvage : Rationalité 14, degré 1, l’Alchimiste à l’envers (4) — réussie', () => {
        const r = jugerConfrontation({ caracteristique: 'rationalite', score: 14, degre: degreDeLActe(11), ajustement: 0 }, 19, false, []);
        expect(r).toMatchObject({ valeur: 4, reussie: true });
    });

    it('la valeur 1 est critique et rapporte un point de plus (décision de David)', () => {
        const r = jugerConfrontation({ caracteristique: 'rationalite', score: 10, degre: 3, ajustement: 0 }, 1, true, []);
        expect(r).toMatchObject({ valeur: 1, critique: true, variation: 3 });
        expect(jugerConfrontation({ caracteristique: 'rationalite', score: 10, degre: 3, ajustement: 0 }, 22, false, []).critique).toBe(true);
    });

    it('l’ajustement du meneur change le seuil, pas les points perdus ; les bornes du livre tiennent', () => {
        const r = jugerConfrontation({ caracteristique: 'spiritualite', score: 10, degre: 9, ajustement: -4 }, 15, true, []);
        expect(r).toMatchObject({ degre: 5, ajustement: -1, seuil: 4, variation: -5 });
    });

    it('un échec au degré 0 laisse hébété, sans rien coûter', () => {
        const r = jugerConfrontation({ caracteristique: 'spiritualite', score: 10, degre: 0, ajustement: 0 }, 15, true, []);
        expect(r).toMatchObject({ reussie: false, variation: 0, hebete: true });
        expect(majDeLaConfrontation(regle, { spiritualite: 10 }, r)).toEqual({});
    });

    it('un arcane majeur hors du Destin, ou une lame de Métier du Destin, n’a pas d’effet', () => {
        const destin = lamesDuDestin(regle, { lame_destin_1: 'Le Juge' });
        expect(jugerConfrontation({ caracteristique: 'spiritualite', score: 10, degre: 1, ajustement: 0 }, 8, true, destin).effet).toBeUndefined();
        expect(jugerConfrontation({ caracteristique: 'spiritualite', score: 10, degre: 1, ajustement: 0 }, 2, true, destin).effet).toBeUndefined();
    });

    it('la Chance du Destin donne un point de Destin ; le Diable, de la Rationalité bornée à 22', () => {
        const chance = lamesDuDestin(regle, { lame_destin_1: 'La Chance' });
        const r = jugerConfrontation({ caracteristique: 'spiritualite', score: 10, degre: 1, ajustement: 0 }, 7, true, chance);
        expect(majDeLaConfrontation(regle, { spiritualite: 10, points_destin: 2 }, r)).toEqual({ spiritualite: 11, points_destin: 3 });
        const diable = lamesDuDestin(regle, { lame_secrete: 'Le Diable' });
        const d = jugerConfrontation({ caracteristique: 'rationalite', score: 22, degre: 1, ajustement: 0 }, 15, false, diable);
        expect(majDeLaConfrontation(regle, { rationalite: 22 }, d)).toEqual({ rationalite: 22 });
    });

    it('un champ que la règle ne nomme pas n’est pas écrit', () => {
        const destin = lamesDuDestin(regle, { lame_destin_1: 'Le Sorcier' });
        // Le Sorcier à l'envers vaut 1 : réussite critique, +1 et +1.
        const r = jugerConfrontation({ caracteristique: 'spiritualite', score: 10, degre: 1, ajustement: 0 }, 22, false, destin);
        expect(r.effet?.gain?.cle).toBe('mpmn');
        expect(majDeLaConfrontation({ spiritualite: 'spiritualite' }, { spiritualite: 10 }, r)).toEqual({ spiritualite: 12 });
    });

    it('l’équilibre mental : altéré dès 3 et dès 19, perdu à 0 et à 22', () => {
        expect([0, 1, 3, 4, 18, 19, 21, 22].map(palierDEquilibre)).toEqual(['perdu', 'altere', 'altere', null, null, 'altere', 'altere', 'perdu']);
    });

    it('se dit comme un jet dans l’historique', () => {
        const r = jugerConfrontation({ caracteristique: 'spiritualite', score: 12, degre: 2, ajustement: 0 }, 18, true, []);
        expect(resultatDeConfrontation(r)).toMatchObject({ total: 18, tagSuccess: false, libelleDuDegre: 'Échec' });
        expect(resultatDeConfrontation(r).totalDisplay).toContain('Spiritualité −2');
    });
});

describe('le Grand Art (p. 245-247)', () => {
    it('le bonus des participants selon leur Fluide', () => {
        expect([4, 5, 8, 9, 11, 12, 14, 15, 17, 18, 20, 21].map(bonusDeParticipant)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6]);
    });

    it('le degré de la confrontation suit le Seuil de pratique ; sous 10, le degré 1', () => {
        expect([6, 10, 11, 12, 13, 14, 15, 16, 17, 18, 25].map(degreDeLActe)).toEqual([1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
    });

    it('Bastien et l’amulette : 6 − 2 + 1 + 2 = 7 contre 11, l’acte échoue ; le Diable déclenche l’effet secondaire', () => {
        const c = calculerLActe({ nature: 'blanche', seuilDePratique: 11, fluide: 6, mpmb: 2, mpmn: 0, participants: [], bonus: -1, conditionsReunies: true });
        expect(c).toMatchObject({ total: 7, reussi: false, degre: 1, caracteristique: 'spiritualite' });
        expect(effetSecondaire(15, 'blanche', false)).toMatchObject({ effetDeLActe: true, fluide: 0 });
    });

    it('Odette et le Breuvage : 5 + 1 = 6 contre 11 ; l’Archange contre la magie noire', () => {
        const c = calculerLActe({ nature: 'noire', seuilDePratique: 11, fluide: 5, mpmb: -1, mpmn: 1, participants: [], bonus: 0, conditionsReunies: true });
        expect(c).toMatchObject({ total: 6, reussi: false, caracteristique: 'rationalite' });
        expect(effetSecondaire(2, 'noire', false).effetDeLActe).toBe(true);
    });

    it('des conditions matérielles manquantes font échouer quel que soit le total ; un acte neutre ne prend aucun modificateur', () => {
        expect(calculerLActe({ nature: 'blanche', seuilDePratique: 5, fluide: 15, mpmb: 0, mpmn: 0, participants: [], bonus: 0, conditionsReunies: false }).reussi).toBe(false);
        const n = calculerLActe({ nature: 'neutre', seuilDePratique: 12, fluide: 8, mpmb: 3, mpmn: 3, participants: [9, 4], bonus: 0, conditionsReunies: true });
        expect(n).toMatchObject({ total: 10, modificateurDePratique: 0, bonusDesParticipants: 2, reussi: false });
        expect(n.caracteristique).toBeUndefined();
    });

    it('la lame des effets secondaires', () => {
        expect(effetSecondaire(1, 'blanche', true)).toMatchObject({ fluide: 0 });
        expect(effetSecondaire(20, 'blanche', true)).toMatchObject({ fluide: 1 });
        expect(effetSecondaire(20, 'blanche', false)).toMatchObject({ fluide: 0 });
        expect(effetSecondaire(22, 'blanche', true).effetDeLActe).toBe(true);
        expect(effetSecondaire(7, 'noire', false)).toMatchObject({ fluide: 1 });
        expect(effetSecondaire(13, 'noire', true).texte).toContain('crise cardiaque');
        expect(effetSecondaire(3, 'noire', true)).toMatchObject({ fluide: 0 });
        expect(effetSecondaire(18, 'neutre', true).effetDeLActe).toBe(true);
    });

    it('le jet de Fluide : un d20 au-dessus du Fluide en fait gagner 1', () => {
        expect([jetDeFluide(6, 6), jetDeFluide(7, 6)]).toEqual([0, 1]);
    });

    it('toutes les lames ont un numéro connu', () => {
        expect(lameDeNumero(0)).toBeUndefined();
        expect(() => jugerConfrontation({ caracteristique: 'spiritualite', score: 10, degre: 1, ajustement: 0 }, 23, true, [])).toThrow();
    });
});

describe('l’affrontement (p. 225-227)', () => {
    it('le modificateur défensif selon l’Habileté de l’attaquant', () => {
        expect([3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 18].map(modificateurDefensif)).toEqual([3, 3, 2, 2, 1, 1, 0, -1, -1, -2, -2, -3, -3]);
    });

    it('Antonin contre l’apache : la défense à 15 − 2 = 13 réussit sur 10, l’attaque passe de 14 à 11', () => {
        const defense = seuilDeMalefices({ capacite: 15, modificateurs: 0, biographie: 0, affrontement: { ...SANS_AFFRONTEMENT, mode: 'defense', habileteAdverse: 13 } });
        expect(defense).toBe(13);
        const issue = issueDeLaDefense(jugerMalefices(10, defense, { chance: false, mort: false }, 'defense').issue);
        expect(issue).toBe('reussie');
        expect(seuilDeMalefices({ capacite: 13, modificateurs: 0, biographie: 1, affrontement: { ...SANS_AFFRONTEMENT, mode: 'contact', defenseAdverse: issue } })).toBe(11);
    });

    it('au contact, la moyenne des Aptitudes physiques (baissées par la Constitution) et de l’Habileté, arrondie à l’inférieur', () => {
        expect(capaciteDeContact(regle, { aptitudes_physiques: 14, habilete: 11, constitution_score: 12 })).toBe(12);
        expect(capaciteDeContact(regle, { aptitudes_physiques: 14, habilete: 11, constitution_score: 6 })).toBe(11);
        expect(capaciteDeContact({ aptitudesPhysiques: 'aptitudes_physiques' }, { aptitudes_physiques: 14 })).toBeUndefined();
        const seuil = seuilDeMalefices({ capacite: 11, contact: 12, modificateurs: 1, biographie: 0, affrontement: { ...SANS_AFFRONTEMENT, mode: 'contact' } });
        expect(seuil).toBe(13);
    });

    it('la défense de la cible : critique −6, échec critique +3, échec rien ; à distance aussi', () => {
        const a = (defenseAdverse: 'critique' | 'echec-critique' | 'aucune') => seuilDeMalefices({ capacite: 12, modificateurs: 0, biographie: 0, affrontement: { ...SANS_AFFRONTEMENT, mode: 'distance', defenseAdverse } });
        expect([a('critique'), a('echec-critique'), a('aucune')]).toEqual([6, 15, 12]);
        expect([issueDeLaDefense('critique'), issueDeLaDefense('echec-critique'), issueDeLaDefense('echec'), issueDeLaDefense('particuliere')])
            .toEqual(['critique', 'echec-critique', 'aucune', 'reussie']);
    });

    it('une défense n’a pas de réussite particulière, même par la Mort, et le garde à la relance', () => {
        expect(jugerMalefices(3, 12, { chance: false, mort: false }, 'defense')).toMatchObject({ issue: 'reussite', seuilParticulier: null, affrontement: 'defense' });
        expect(jugerMalefices(1, 12, { chance: false, mort: true }, 'defense').issue).toBe('reussite');
        expect(jugerMalefices(3, 12, { chance: false, mort: false }, 'contact').issue).toBe('particuliere');
        const premier = jugerMalefices(15, 12, { chance: false, mort: false }, 'defense');
        expect(relancerMalefices(premier, () => 3).malefices).toMatchObject({ issue: 'reussite', affrontement: 'defense', relance: true });
    });

    it('sans affrontement, le seuil ne change pas et le jet ne porte rien de plus', () => {
        expect(seuilDeMalefices({ capacite: 12, contact: 9, modificateurs: -1, biographie: 2, affrontement: SANS_AFFRONTEMENT })).toBe(13);
        expect(jugerMalefices(3, 12, { chance: false, mort: false }, 'aucun').affrontement).toBeUndefined();
    });
});
