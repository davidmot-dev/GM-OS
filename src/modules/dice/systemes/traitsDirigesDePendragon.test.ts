import { describe, it, expect } from 'vitest';
import { avariceParLeBonus, issueDeLaTable41, ligneLibre, modificateurDirige, naissancePossible, nouvelleValeurDObsession, traitsDiriges, valeurDeDepart } from './traitsDirigesDePendragon';

/** Traits dirigés et Obsessions (02/12/2026) : Livre du joueur, p. 71-73 (pages imprimées). */
const SECTIONS = [{ fields: [
    { id: 'traits_trusting', label: 'Confiant' }, { id: 'traits_suspicious', label: 'Méfiant' },
    { id: 'traits_valorous', label: 'Valeureux' }, { id: 'traits_cowardly', label: 'Couard' },
    { id: 'traits_selfish', label: 'Égoïste' }, { id: 'traits_generous', label: 'Généreux' },
    { id: 'passions_adoratio_0_value', label: 'Adoration' },
    { id: 'traits_directed_0_name', label: 'Trait dirigé 1' }, { id: 'traits_directed_0_value', label: 'Trait dirigé 1' },
    { id: 'traits_directed_1_name', label: 'Trait dirigé 2' }, { id: 'traits_directed_1_value', label: 'Trait dirigé 2' },
] }];
const OPPOSES = {
    traits_trusting: 'traits_suspicious', traits_suspicious: 'traits_trusting', traits_valorous: 'traits_cowardly', traits_cowardly: 'traits_valorous',
    traits_selfish: 'traits_generous', traits_generous: 'traits_selfish',
};

describe('les traits dirigés', () => {
    it('p. 71 : « *Méfiant (roi Marc) + 5 » — Confiant 14 / Méfiant 6 deviennent 9 / 11 face au roi Marc', () => {
        const [d] = traitsDiriges({ traits_directed_0_name: '*Méfiant (roi Marc)', traits_directed_0_value: 5 }, SECTIONS, OPPOSES);
        expect(d).toMatchObject({ ligne: 0, trait: 'traits_suspicious', oppose: 'traits_trusting', cible: 'roi Marc', valeur: 5, obsession: null, libelle: 'Méfiant (roi Marc) +5' });
        expect(6 + modificateurDirige(d, 'traits_suspicious')).toBe(11);
        expect(14 + modificateurDirige(d, 'traits_trusting')).toBe(9);
        expect(modificateurDirige(d, 'traits_valorous')).toBe(0);
    });

    it('p. 72-73 : une Obsession se relie à son trait — Peur à Couard, Avarice à Égoïste', () => {
        const lignes = traitsDiriges({
            traits_directed_0_name: 'Peur (dragon)', traits_directed_0_value: 9, traits_directed_1_name: 'Avarice (l’épée de Gauvain)', traits_directed_1_value: 7,
        }, SECTIONS, OPPOSES);
        expect(lignes.map(l => [l.obsession, l.trait, l.cible])).toEqual([['peur', 'traits_cowardly', 'dragon'], ['avarice', 'traits_selfish', 'l’épée de Gauvain']]);
    });

    it('une ligne vide, sans valeur ou au trait inconnu est ignorée', () => {
        expect(traitsDiriges({ traits_directed_0_name: 'Méfiant (roi Marc)', traits_directed_0_value: '' }, SECTIONS, OPPOSES)).toEqual([]);
        expect(traitsDiriges({ traits_directed_0_name: 'Gourmand (tartes)', traits_directed_0_value: 3 }, SECTIONS, OPPOSES)).toEqual([]);
    });
});

describe('table 4.1 : surmonter une Obsession (p. 72)', () => {
    it('les six issues, du côté de l’Honneur', () => {
        expect(issueDeLaTable41('critique', 'victoire')).toBe('retiree');
        expect(issueDeLaTable41('succes', 'victoire')).toBe('moitie');
        expect(issueDeLaTable41('succes', 'egalite')).toBe('retenter');
        expect(issueDeLaTable41('succes', 'succes-partiel')).toBe('moins-un');
        expect(issueDeLaTable41('echec', 'defaite')).toBe('plus-moitie');
        expect(issueDeLaTable41('echec', 'echec-mutuel')).toBe('plus-moitie');
        expect(issueDeLaTable41('echec-critique', 'defaite')).toBe('double');
    });

    it('les valeurs, arrondies comme le livre', () => {
        expect([nouvelleValeurDObsession(9, 'moitie'), nouvelleValeurDObsession(9, 'plus-moitie'), nouvelleValeurDObsession(9, 'double')]).toEqual([5, 14, 18]);
        expect([nouvelleValeurDObsession(9, 'moins-un'), nouvelleValeurDObsession(9, 'retiree'), nouvelleValeurDObsession(9, 'retenter')]).toEqual([8, null, 9]);
    });
});

describe('la naissance d’une Obsession (p. 72-73)', () => {
    it('un échec critique de Valeureux, de Généreux ou de Confiant propose de tester Couard, Égoïste ou Méfiant', () => {
        expect(naissancePossible('traits_valorous', 'echec-critique', SECTIONS)).toMatchObject({ obsession: 'peur', aTester: 'traits_cowardly' });
        expect(naissancePossible('traits_generous', 'echec-critique', SECTIONS)).toMatchObject({ obsession: 'avarice', aTester: 'traits_selfish' });
        expect(naissancePossible('traits_trusting', 'echec-critique', SECTIONS)).toMatchObject({ obsession: 'jalousie', aTester: 'traits_suspicious' });
    });

    it('l’échec critique d’une Adoration fait naître la Jalousie d’office ; un simple échec, ou un autre trait, rien', () => {
        expect(naissancePossible('passions_adoratio_0_value', 'echec-critique', SECTIONS)).toMatchObject({ obsession: 'jalousie' });
        expect(naissancePossible('passions_adoratio_0_value', 'echec-critique', SECTIONS)!.aTester).toBeUndefined();
        expect(naissancePossible('traits_valorous', 'echec', SECTIONS)).toBeNull();
        expect(naissancePossible('traits_cowardly', 'echec-critique', SECTIONS)).toBeNull();
    });

    it('la valeur de départ : Peur +1D6+5, Avarice et Jalousie +2D6', () => {
        expect(valeurDeDepart('peur', () => 4)).toBe(9);
        expect(valeurDeDepart('avarice', () => 4)).toBe(8);
    });

    it('la première ligne « Trait dirigé » libre ; aucune quand les deux sont prises', () => {
        expect(ligneLibre({ traits_directed_0_name: 'Méfiant (roi Marc)' }, SECTIONS)).toEqual({ champNom: 'traits_directed_1_name', champValeur: 'traits_directed_1_value' });
        expect(ligneLibre({ traits_directed_0_name: 'a', traits_directed_1_name: 'b' }, SECTIONS)).toBeNull();
    });

    it('p. 72 : Égoïste au-delà de 20 appelle l’Avarice', () => {
        expect(avariceParLeBonus('traits_selfish', 21, SECTIONS)).toBe(true);
        expect(avariceParLeBonus('traits_selfish', 20, SECTIONS)).toBe(false);
        expect(avariceParLeBonus('traits_suspicious', 22, SECTIONS)).toBe(false);
    });
});

