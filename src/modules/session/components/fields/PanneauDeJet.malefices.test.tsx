import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: vi.fn() }));

import PanneauDeJet from './PanneauDeJet';
import { DiceEngine } from '../../../dice/DiceEngine';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';

/**
 * **Maléfices au panneau** — 2026-12-16, demande de David (« corrige le jet de Maléfices »).
 * Le même panneau sert au meneur et, depuis ce jour, à la tablette (le jet n'est plus lu comme
 * une Sauvegarde). Le livre n'a ni avantage ni désavantage (p. 222-224) : le menu « Tirage »,
 * qui double le d20, ne doit pas s'y offrir. Forme du jet : le pilote 2.3.0 de David.
 */
const JET = {
    sens: 'sous-ou-egal',
    seuil: [{ id: 'capacite', label: 'Capacité', sectionId: 'capacites' }],
    reserve: { base: 1, max: 1, faces: 20 },
    critique: 1, complication: 20,
    modificateurDuSeuil: { min: -3, max: 3, defaut: 0 },
    malefices: { lames: ['lame_destin_1'], destin: 'points_destin', biographie: { min: -3, max: 3 } },
} as unknown as DescripteurDeJet;
const DICE = { defaultDice: '1d20', logic: 'count-success', engine: 'standard' } as unknown as DiceConfig;
const FICHE = {
    id: 'tpl', name: 'Maléfices',
    sections: [{ id: 'capacites', label: 'Les capacités', fields: [
        { id: 'perception', label: 'Perception', type: 'number', defaultValue: 10 },
        { id: 'habilete', label: 'Habileté', type: 'number', defaultValue: 10 },
    ] }],
} as unknown as SheetTemplate;
const VALEURS = { perception: 13, habilete: 12, lame_destin_1: 'VI. Le Médium — positive', points_destin: 1 };

let de: ReturnType<typeof vi.spyOn>;
beforeEach(() => { de = vi.spyOn(DiceEngine, 'roll'); });
afterEach(() => { cleanup(); de.mockRestore(); });

const monter = () => {
    render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={VALEURS} ecrireSurLaFiche={vi.fn()} />);
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'perception' } });
};

describe('le jet de Maléfices au panneau', () => {
    it('pas de Tirage : le livre ne double pas le d20', () => {
        monter();
        expect(screen.queryByText('Tirage')).toBeNull();
    });

    it('un 3 sous Perception 13 est une réussite particulière (tiers du seuil : 4)', () => {
        de.mockImplementation(() => 3);
        monter();
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(screen.getAllByText(/particulière/i).length).toBeGreaterThan(0);
        expect(de).toHaveBeenCalledTimes(1);
    });

    it('un échec n’est pas un « fléau » : le mot ne s’affiche pas', () => {
        de.mockImplementation(() => 14);
        monter();
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(screen.getAllByText('Échec').length).toBeGreaterThan(0);
        expect(screen.queryByText(/fléau/i)).toBeNull();
    });
});
