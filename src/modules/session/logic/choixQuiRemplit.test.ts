import { describe, expect, it } from 'vitest';
import { valeursQueLeChoixRemplit } from './choixQuiRemplit';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';

/**
 * **L'Archétype pose les Traits** (18/12/2026, Arkeos, pilote 2.1.0) : Le balèze vaut Action 2,
 * Réflexion 0, Interaction 0 (p. 7). Le pilote le déclare par `remplit` sur le menu.
 */
const FICHE = { sections: [{ id: 'archetype', label: 'Archétype et Traits', fields: [
    { id: 'archetype', label: 'Archétype', type: 'select', defaultValue: 'Le malin', options: ['Le balèze', 'Le malin'], remplit: {
        'Le balèze': { trait_action: 2, trait_reflexion: 0, trait_interaction: 0 },
        'Le malin': { trait_action: 1, trait_reflexion: 1, trait_interaction: 0, champ_fantome: 5, archetype: 'Le balèze' },
    } },
    { id: 'trait_action', label: 'Action', type: 'number', defaultValue: 1 },
    { id: 'trait_reflexion', label: 'Réflexion', type: 'number', defaultValue: 1 },
    { id: 'trait_interaction', label: 'Interaction', type: 'number', defaultValue: 0 },
] }] } as unknown as SheetTemplate;

describe('ce qu’une option choisie écrit sur la fiche', () => {
    it('Le balèze pose 2, 0, 0', () => {
        expect(valeursQueLeChoixRemplit(FICHE, 'archetype', 'Le balèze')).toEqual({ trait_action: 2, trait_reflexion: 0, trait_interaction: 0 });
    });

    it('ni un champ absent de la fiche, ni le menu lui-même', () => {
        expect(valeursQueLeChoixRemplit(FICHE, 'archetype', 'Le malin')).toEqual({ trait_action: 1, trait_reflexion: 1, trait_interaction: 0 });
    });

    it('rien pour un autre champ, une option sans valeurs ou sans gabarit', () => {
        expect(valeursQueLeChoixRemplit(FICHE, 'trait_action', 2)).toEqual({});
        expect(valeursQueLeChoixRemplit(FICHE, 'archetype', 'Le cérébral')).toEqual({});
        expect(valeursQueLeChoixRemplit(null, 'archetype', 'Le balèze')).toEqual({});
    });
});
