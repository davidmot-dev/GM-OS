import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';

/**
 * **Le Test de Warhammer au panneau** (T4, 30/12/2026) : le même panneau sert au poste et à la tablette.
 * Le bloc `dice` est volontairement faux : le jet du livre ne doit pas en dépendre.
 */
const JET: DescripteurDeJet = {
    sens: 'sous-ou-egal',
    seuil: [{ id: 'test', label: 'Test', sectionId: 'competences', sectionsSupplementaires: ['caracteristiques'] }],
    reserve: { base: 1, max: 1, faces: 100 },
    warhammer: { caracteristiques: ['ag', 'int'], saisie: 'augmentations', competences: { athletisme: { caracteristique: 'ag' }, guerison: { caracteristique: 'int', avancee: true } } },
};
const DICE = { defaultDice: '1d100', logic: 'count-success', engine: 'standard' } as unknown as DiceConfig;
const FICHE = { id: 'tpl-wh', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: [{ id: 'ag', label: 'Agilité', type: 'number' }, { id: 'int', label: 'Intelligence', type: 'number' }] },
    { id: 'competences', label: 'Compétences', fields: [{ id: 'athletisme', label: 'Athlétisme', type: 'number' }, { id: 'guerison', label: 'Guérison', type: 'number' }] },
] } as unknown as SheetTemplate;

const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
beforeEach(() => { file.length = 0; hasard = vi.spyOn(Math, 'random').mockImplementation(() => file.shift() ?? 0.5); consigner.mockClear(); });
afterEach(() => { cleanup(); hasard.mockRestore(); });
const lancerUn = (de: number) => {
    file.push(Math.floor((de % 100) / 10) / 10 + 0.001, (de % 10) / 10 + 0.001);
    fireEvent.click(screen.getByText('Lancer', { exact: true }));
    return consigner.mock.calls.at(-1)![0] as { tagSuccess: boolean; totalDisplay: string; libelleDuDegre: string };
};

describe.each([['poste', false], ['tablette', true]])('au %s', (_ou, pourLesJoueurs) => {
    const monter = (valeurs: Record<string, unknown>, champ: string) => {
        render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={valeurs} pourLesJoueurs={pourLesJoueurs} />);
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: champ } });
    };

    it('Athlétisme 34 : 21 réussit d’un DR, 97 échoue', () => {
        monter({ ag: 30, int: 36, athletisme: 4 }, 'athletisme');
        expect(lancerUn(21)).toMatchObject({ tagSuccess: true, libelleDuDegre: 'Succès Minime', totalDisplay: 'Succès Minime, DR +1 — 21 contre 34' });
        expect(lancerUn(97)).toMatchObject({ tagSuccess: false, totalDisplay: 'Échec Stupéfiant, DR −6 — 97 contre 34' });
    });

    it('le menu tait Guérison sans Augmentation (p. 118)', () => {
        monter({ ag: 30, int: 36 }, 'ag');
        expect(screen.queryByText(/Guérison/)).toBeNull();
        expect(screen.getByText(/Athlétisme/)).toBeTruthy();
    });

    it('une valeur de 0 se lance quand même : 03 réussit toujours (p. 149)', () => {
        monter({ ag: 0, int: 36 }, 'ag');
        expect(lancerUn(3)).toMatchObject({ tagSuccess: true, totalDisplay: 'Succès Minime, DR +1 — 03 contre 0, succès automatique' });
    });
});
