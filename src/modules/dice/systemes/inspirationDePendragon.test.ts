import { describe, it, expect } from 'vitest';
import { CLE_INSPIRATION, inspirationNee, lireInspiration, modificateurDInspiration, peutRecevoirLInspiration } from './inspirationDePendragon';
import type { RegleDePendragon } from './pendragon';

/** L'Inspiration (02/12/2026) : Livre du joueur, p. 74, 76-78 (pages imprimées). */
const REGLE: RegleDePendragon = {
    caracteristiques: ['attributes_strength'],
    passions: ['identity_honour', 'passions_fidelitas_1_value', 'passions_adoratio_0_value'],
    opposes: { traits_valorous: 'traits_cowardly', traits_cowardly: 'traits_valorous' },
    experience: { skills_sword_value: 'experience_skills_sword' },
};

describe('l’Inspiration', () => {
    it('p. 76 : succès d’une passion, Inspiré +5 ; critique, Enflammé +10 ; l’Adoration, +10 dans les deux cas', () => {
        expect(inspirationNee('succes', 'passions_fidelitas_1_value', 'Hommage (Arthur)', REGLE)).toEqual({ passion: 'passions_fidelitas_1_value', libelle: 'Hommage (Arthur)', etat: 'inspire', bonus: 5 });
        expect(inspirationNee('critique', 'passions_fidelitas_1_value', 'Hommage (Arthur)', REGLE)).toMatchObject({ etat: 'enflamme', bonus: 10 });
        expect(inspirationNee('succes', 'passions_adoratio_0_value', 'Adoration (Guenièvre)', REGLE)).toMatchObject({ etat: 'inspire', bonus: 10 });
    });

    it('un échec, un trait, une passion en opposition n’inspirent pas', () => {
        expect(inspirationNee('echec', 'passions_fidelitas_1_value', '', REGLE)).toBeNull();
        expect(inspirationNee('succes', 'traits_valorous', '', REGLE)).toBeNull();
        expect(inspirationNee('succes', 'passions_fidelitas_1_value', '', REGLE, 'victoire')).toBeNull();
    });

    it('p. 74 : une compétence ou un trait la reçoit, jamais une caractéristique ni une passion', () => {
        expect(peutRecevoirLInspiration('skills_sword_value', REGLE)).toBe(true);
        expect(peutRecevoirLInspiration('traits_cowardly', REGLE)).toBe(true);
        expect(peutRecevoirLInspiration('attributes_strength', REGLE)).toBe(false);
        expect(peutRecevoirLInspiration('identity_honour', REGLE)).toBe(false);
    });

    it('p. 78 : Sire Yvain, Enflammé, met +10 à Couard — Valeureux baisse d’autant', () => {
        const yvain = { passion: 'passions_fidelitas_1_value', libelle: 'Hommage (Arthur)', etat: 'enflamme' as const, bonus: 10, attribut: 'traits_cowardly' };
        expect(modificateurDInspiration(yvain, 'traits_cowardly', REGLE)).toBe(10);
        expect(modificateurDInspiration(yvain, 'traits_valorous', REGLE)).toBe(-10);
        expect(modificateurDInspiration(yvain, 'skills_sword_value', REGLE)).toBe(0);
        expect(modificateurDInspiration({ ...yvain, attribut: undefined }, 'traits_cowardly', REGLE)).toBe(0);
    });

    it('elle se lit sur la fiche, et s’efface', () => {
        expect(lireInspiration({ [CLE_INSPIRATION]: { passion: 'p', libelle: 'P', etat: 'inspire', bonus: 5 } })).toMatchObject({ bonus: 5 });
        expect(lireInspiration({ [CLE_INSPIRATION]: null })).toBeNull();
        expect(lireInspiration({})).toBeNull();
    });
});
