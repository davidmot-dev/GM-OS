import { describe, expect, it } from 'vitest';
import {
    CHOIX_DARKEOS, audaceDeLaFiche, chanceDuD6, effetDuD10, etatDuHeros, lancerArkeos, libelleDeLaMarge,
    prendDesRisques, resoudreArkeos, seuilDeRisque, tenterLaBaraka, tirerLaFortune,
} from './arkeos';

/** Les cas témoins viennent du *Manuel du Héros*, pages imprimées (17/12/2026). */
describe('Arkeos — la mise contre le Danger', () => {
    it('prend des risques au-delà de la moitié, arrondie en faveur du héros (p. 40, 46)', () => {
        expect(seuilDeRisque(12)).toBe(6);
        expect(prendDesRisques(7, 12, CHOIX_DARKEOS)).toBe(true);
        expect(prendDesRisques(6, 12, CHOIX_DARKEOS)).toBe(false);
        expect(prendDesRisques(5, 8, CHOIX_DARKEOS)).toBe(true);
        // 7 disponibles : la moitié, 3,5, s'arrondit à 4 ; 4 se mise sans risque.
        expect(prendDesRisques(4, 7, CHOIX_DARKEOS)).toBe(false);
        expect(prendDesRisques(5, 7, CHOIX_DARKEOS)).toBe(true);
    });

    it('une Ressource qui relève le seuil retarde le risque (Brodequins, p. 19)', () => {
        expect(prendDesRisques(7, 12, { ...CHOIX_DARKEOS, seuilEnPlus: 1 })).toBe(false);
    });

    it('la Réminiscience fixe le risque sur un artefact, jusqu’à 6 (p. 52)', () => {
        const artefact = { ...CHOIX_DARKEOS, antediluvien: true };
        // Harry, prudent, mise 5 sans Réminiscience : il tire quand même une carte.
        expect(prendDesRisques(5, 12, artefact, 0)).toBe(true);
        // Avec 4 points, il mise 4 sans risque.
        expect(prendDesRisques(4, 12, artefact, 4)).toBe(false);
        expect(prendDesRisques(5, 12, artefact, 4)).toBe(true);
        // Au-delà de 6, la règle usuelle.
        expect(prendDesRisques(6, 12, artefact, 8)).toBe(false);
    });

    it('les bonus n’entrent pas dans le risque, mais dans la mise (p. 41)', () => {
        const choix = { ...CHOIX_DARKEOS, mise: 6, atout: true, ressource: 2, danger: 10 };
        const jet = lancerArkeos(1, choix, { disponible: 12, reserve: 12, reminiscience: 0 }, () => { throw new Error('aucun dé'); }, () => 1);
        expect(jet.arkeos.risque).toBe(false);
        expect(jet.rolls).toEqual([]);
        expect(jet.arkeos.mises).toBe(11);
        expect(jet.arkeos.marge).toBe(1);
        expect(jet.libelleDuDegre).toBe('Ouf ! De justesse');
        expect(jet.tagSuccess).toBe(true);
    });

    it('exemple de partie : 12 contre 8, marge de 4 (p. 73)', () => {
        const jet = resoudreArkeos(0, { ...CHOIX_DARKEOS, mise: 12, danger: 8 }, false, 12);
        expect(jet.arkeos.marge).toBe(4);
        expect(jet.arkeos.touches).toBe(4);
        expect(jet.arkeos.subies).toBe(false);
        expect(jet.arkeos.libelle).toBe('Très bien !');
    });

    it('l’égalité : Statu quo ou Baraka, puis pile ou face (p. 53, 76)', () => {
        const jet = resoudreArkeos(0, { ...CHOIX_DARKEOS, mise: 10, autre: 2, danger: 12 }, false, 12);
        expect(jet.arkeos.bilan).toBe('egalite');
        expect(jet.tagSuccess).toBe(false);
        expect(jet.arkeos.touches).toBe(0);
        expect(tenterLaBaraka(jet, true).arkeos.baraka).toBe('danger');
        expect(tenterLaBaraka(jet, false).arkeos.baraka).toBe('audace');
        expect(tenterLaBaraka(jet, false).tagSuccess).toBe(false);
    });

    it('l’échec : la marge devient des Touches subies, la blessure grave au-delà de la moitié (p. 56, 62)', () => {
        const jet = resoudreArkeos(0, { ...CHOIX_DARKEOS, mise: 3, danger: 10 }, false, 12);
        expect(jet.arkeos.bilan).toBe('echec');
        expect(jet.arkeos.touches).toBe(7);
        expect(jet.arkeos.subies).toBe(true);
        expect(jet.arkeos.blessureGrave).toBe(true);
        expect(jet.arkeos.libelle).toBe('Là, j’me suis bien planté !');
    });

    it('l’Amplitude : Thompson (2) contre T-Rex (5), marge 2, à peine égratigné (p. 59)', () => {
        const jet = resoudreArkeos(0, { ...CHOIX_DARKEOS, mise: 10, danger: 8, ecartDAmplitude: -3 }, false, 12);
        expect(jet.arkeos.touches).toBe(0);
        expect(jet.arkeos.egratigne).toBe(true);
        // Thompson (2) contre humain (0) : bonus de 2.
        const humain = resoudreArkeos(0, { ...CHOIX_DARKEOS, mise: 10, danger: 8, ecartDAmplitude: 2 }, false, 12);
        expect(humain.arkeos.touches).toBe(4);
    });
});

describe('Arkeos — la Fortune', () => {
    it('le d6 : 1-2 Bonne, 3-4 Neutre (le livre imprime « 2-4 »), 5-6 Mauvaise (p. 46)', () => {
        expect([1, 2, 3, 4, 5, 6].map(chanceDuD6)).toEqual(['bonne', 'bonne', 'neutre', 'neutre', 'mauvaise', 'mauvaise']);
    });

    it('5 au d6 et 3 au d10 : Mauvaise Fortune — Maladresse (p. 46)', () => {
        expect(tirerLaFortune(5, 3).effet?.nom).toBe('Maladresse');
        expect(effetDuD10('mauvaise', 10)?.nom).toBe('Raté splendide');
        expect(effetDuD10('bonne', 10)?.nom).toBe('Retournement');
        expect(effetDuD10('neutre', 4)).toBeUndefined();
    });

    it('une Mauvaise Fortune fait échouer, quelle que soit la mise (p. 46, 77)', () => {
        const jet = lancerArkeos(0, { ...CHOIX_DARKEOS, mise: 8, danger: 4 }, { disponible: 12, reserve: 12, reminiscience: 0 }, () => 6, () => 6);
        expect(jet.arkeos.risque).toBe(true);
        expect(jet.arkeos.bilan).toBe('mauvaise-fortune');
        expect(jet.tagSuccess).toBe(false);
        // La mise dépassait le Danger : pas de Touches comptées, le Meneur juge (p. 77).
        expect(jet.arkeos.touches).toBe(0);
        expect(jet.rolls.map(d => d.val)).toEqual([6, 6]);
        expect(jet.totalDisplay).toContain('Renfort');
    });

    it('Point sensible ajoute 2 à l’action, Action d’éclat 2 à la marge (p. 47)', () => {
        const base = { ...CHOIX_DARKEOS, mise: 7, danger: 10 };
        const audace = { disponible: 12, reserve: 12, reminiscience: 0 };
        expect(lancerArkeos(0, base, audace, () => 1, () => 7).arkeos.mises).toBe(9);
        const eclat = lancerArkeos(0, base, audace, () => 1, () => 3);
        expect(eclat.arkeos.mises).toBe(7);
        expect(eclat.arkeos.marge).toBe(-1);
    });
});

describe('Arkeos — la fiche', () => {
    it('lit l’Audace disponible, immobilisés retirés (p. 41, 45)', () => {
        const regle = { audace: 'audace', immobilises: 'audace_immobilisee', reminiscience: 'reminiscience' };
        expect(audaceDeLaFiche(regle, { audace: 12, audace_immobilisee: 2, reminiscience: 1 }))
            .toEqual({ reserve: 12, immobilises: 2, disponible: 10, reminiscience: 1 });
        expect(audaceDeLaFiche({}, {}).disponible).toBe(12);
    });

    it('les mots de la marge et de l’état (p. 37, 61)', () => {
        expect([7, 4, 3, 0, -2, -4, -6].map(libelleDeLaMarge)).toEqual([
            'Magnifique !', 'Très bien !', 'Ouf ! De justesse', 'Statu quo ou Baraka', 'À un cheveu', 'Et merde !', 'Là, j’me suis bien planté !',
        ]);
        expect([12, 9, 6, 3, 0].map(etatDuHeros)).toEqual(['En pleine forme', 'Égratigné', 'Diminué', 'Affaibli', 'HS']);
    });
});
