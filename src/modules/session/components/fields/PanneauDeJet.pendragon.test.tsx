import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import { DiceEngine } from '../../../dice/DiceEngine';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';

/**
 * **Pendragon 2.2.0 au panneau** (02/12/2026) : la case d'expérience cochée par le test (p. 28, 32, 63,
 * 76) et le test de Gloire (p. 34). Même forme de jet que le pilote.
 */
const JET: DescripteurDeJet = {
    sens: 'sous-ou-egal',
    seuil: [{ id: 'attribut', label: 'Attribut', sectionId: 'competences', sectionsSupplementaires: ['traits', 'passions'], motif: '^(?!experience_)' }],
    reserve: { base: 1, max: 1, faces: 20 },
    pendragon: {
        caracteristiques: [],
        experience: {
            skills_sword_value: 'experience_skills_sword', traits_valorous: 'experience_traits_valorous', traits_cowardly: 'experience_traits_cowardly',
            traits_modest: 'experience_traits_modest', traits_proud: 'experience_traits_proud',
            traits_merciful: 'experience_traits_merciful', traits_cruel: 'experience_traits_cruel', passions_fervor_1_value: 'experience_passions_fervor_1',
        },
        passions: ['passions_fervor_1_value'],
        opposes: {
            traits_valorous: 'traits_cowardly', traits_cowardly: 'traits_valorous', traits_modest: 'traits_proud', traits_proud: 'traits_modest',
            traits_merciful: 'traits_cruel', traits_cruel: 'traits_merciful',
        },
        gloire: 'identity_glory',
    },
} as DescripteurDeJet;
const DICE = { defaultDice: '1d20', logic: 'highest', engine: 'standard' } as unknown as DiceConfig;
const FICHE = {
    id: 'tpl', name: 'Chevalier',
    sections: [
        { id: 'competences', label: 'Compétences', fields: [
            { id: 'skills_sword_value', label: 'Épée', type: 'number', defaultValue: 0 },
            { id: 'experience_skills_sword', label: 'Expérience — Épée', type: 'checkbox', defaultValue: false },
        ] },
        { id: 'traits', label: 'Traits', fields: [
            { id: 'traits_valorous', label: 'Valeureux', type: 'number', defaultValue: 10 },
            { id: 'traits_cowardly', label: 'Couard', type: 'number', defaultValue: 10 },
            { id: 'experience_traits_valorous', label: 'Expérience — Valeureux', type: 'checkbox', defaultValue: false },
            { id: 'experience_traits_cowardly', label: 'Expérience — Couard', type: 'checkbox', defaultValue: false },
            { id: 'traits_modest', label: 'Modeste', type: 'number', defaultValue: 10 },
            { id: 'traits_proud', label: 'Fier', type: 'number', defaultValue: 10 },
            { id: 'traits_merciful', label: 'Miséricordieux', type: 'number', defaultValue: 10 },
            { id: 'traits_cruel', label: 'Cruel', type: 'number', defaultValue: 10 },
            { id: 'experience_traits_modest', label: 'Expérience — Modeste', type: 'checkbox', defaultValue: false },
            { id: 'experience_traits_proud', label: 'Expérience — Fier', type: 'checkbox', defaultValue: false },
            { id: 'experience_traits_merciful', label: 'Expérience — Miséricordieux', type: 'checkbox', defaultValue: false },
            { id: 'experience_traits_cruel', label: 'Expérience — Cruel', type: 'checkbox', defaultValue: false },
        ] },
        { id: 'passions', label: 'Passions', fields: [
            { id: 'passions_fervor_1_name', label: 'Passion — nom', type: 'text', defaultValue: '' },
            { id: 'passions_fervor_1_value', label: 'Passion', type: 'number', defaultValue: 0, libelleSur: 'passions_fervor_1_name' },
            { id: 'experience_passions_fervor_1', label: 'Expérience — passion', type: 'checkbox', defaultValue: false },
        ] },
        { id: 'chevalier', label: 'Chevalier', fields: [{ id: 'identity_glory', label: 'Gloire', type: 'number', defaultValue: 0 }] },
    ],
} as unknown as SheetTemplate;
const VALEURS = {
    skills_sword_value: 15, traits_valorous: 15, traits_cowardly: 5, identity_glory: 3755,
    traits_modest: 13, traits_proud: 7, combat_movement: 16, traits_merciful: 12, traits_cruel: 8, passions_fervor_1_name: 'Haine (Saxons)', passions_fervor_1_value: 18,
};

let de: ReturnType<typeof vi.spyOn>;
const faces = (...f: number[]) => de.mockImplementation(() => f.shift() ?? 1);
beforeEach(() => { de = vi.spyOn(DiceEngine, 'roll'); consigner.mockClear(); });
afterEach(() => { cleanup(); de.mockRestore(); });

const monter = (champ?: string) => {
    const ecrire = vi.fn();
    const panneau = render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={VALEURS} ecrireSurLaFiche={ecrire} />).container;
    if (champ) fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: champ } });
    return { panneau, ecrire };
};
const lancer = () => fireEvent.click(screen.getByText('Lancer', { exact: true }));

describe('Pendragon 2.2.0 au panneau', () => {
    it('p. 28 : Épée 15, un 15 — critique, la case d’Épée cochée d’office', () => {
        const { panneau, ecrire } = monter('skills_sword_value');
        faces(15);
        lancer();
        expect(ecrire).toHaveBeenCalledWith({ experience_skills_sword: true });
        expect(panneau.querySelector('[data-croix-pendragon="auto"]')!.textContent).toMatch(/Épée cochée — critique/);
    });

    it('p. 32 : Épée 15, un 9 — succès, la case est proposée et se coche d’un geste', () => {
        const { ecrire } = monter('skills_sword_value');
        faces(9);
        lancer();
        expect(ecrire).not.toHaveBeenCalledWith({ experience_skills_sword: true });
        fireEvent.click(screen.getByText('Cocher'));
        expect(ecrire).toHaveBeenCalledWith({ experience_skills_sword: true });
    });

    it('p. 63 : Valeureux 15, un 20 — échec critique, c’est Couard qui se coche', () => {
        const { ecrire } = monter('traits_valorous');
        faces(20);
        lancer();
        expect(ecrire).toHaveBeenCalledWith({ experience_traits_cowardly: true });
    });

    it('p. 34 : le test de Gloire part sans Attribut — 3755 points, un 4 est un critique, rien ne se coche', () => {
        const { panneau, ecrire } = monter();
        fireEvent.click(screen.getByLabelText('Test de Gloire'));
        expect(screen.getByText(/Test de Gloire \(4\)/)).toBeTruthy();
        faces(4);
        lancer();
        expect((consigner.mock.calls[0][0] as { titre: string }).titre).toMatch(/Test de Gloire \(4\)/);
        expect(ecrire).not.toHaveBeenCalled();
        expect(panneau.querySelector('[data-croix-pendragon]')).toBeNull();
    });

    it('p. 63 : Dame Lynelle, Modeste 13, un 17 — Fier 7 se teste aussitôt ; un 5, elle fait étalage et coche Fier', () => {
        const { panneau, ecrire } = monter('traits_modest');
        faces(17, 5);
        lancer();
        expect(ecrire).toHaveBeenCalledWith({ experience_traits_proud: true });
        expect(panneau.querySelector('[data-second-test-pendragon="oppose"]')!.textContent)
            .toMatch(/Modeste raté : on teste Fier \(p\. 63\)\. Succès — 5 sur 7 : il agit selon Fier, Fier coché/);
        expect(consigner.mock.calls.some(([e]) => (e as { titre: string }).titre === 'Second test : Fier')).toBe(true);
    });

    it('p. 77 : Sire Clydno, Haine (Saxons) 18 contre Miséricordieux 12 — la Haine l’emporte, se coche, et l’on teste Cruel', () => {
        const { panneau, ecrire } = monter('passions_fervor_1_value');
        fireEvent.change(screen.getByLabelText('Opposition'), { target: { value: 'interieur' } });
        expect(screen.getByText('Lancer', { exact: true }).hasAttribute('disabled')).toBe(true);
        fireEvent.change(screen.getByLabelText('Attribut du conflit intérieur'), { target: { value: 'traits_merciful' } });
        faces(10, 14, 3);
        lancer();
        expect(ecrire).toHaveBeenCalledWith({ experience_passions_fervor_1: true });
        expect(ecrire).toHaveBeenCalledWith({ experience_traits_cruel: true });
        expect(panneau.querySelector('[data-second-test-pendragon]')!.textContent).toMatch(/Miséricordieux a perdu : on teste Cruel \(p\. 65\)/);
    });

    it('p. 77 : la Miséricorde l’emporte — la Haine ne se coche pas, il épargne, sans second test', () => {
        const { panneau, ecrire } = monter('passions_fervor_1_value');
        fireEvent.change(screen.getByLabelText('Opposition'), { target: { value: 'interieur' } });
        fireEvent.change(screen.getByLabelText('Attribut du conflit intérieur'), { target: { value: 'traits_merciful' } });
        faces(5, 11);
        lancer();
        expect(ecrire).not.toHaveBeenCalledWith({ experience_passions_fervor_1: true });
        expect(panneau.querySelector('[data-second-test-pendragon]')).toBeNull();
    });

    it('p. 140 : esquiver se lance contre le Mouvement (16), sans Attribut à choisir ni case', () => {
        const { ecrire } = monter();
        fireEvent.change(screen.getByLabelText('Opposition'), { target: { value: 'adversaire' } });
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'esquiver' } });
        expect(screen.getByText(/Esquiver se lance contre le Mouvement \(16\), à pied seulement/)).toBeTruthy();
        faces(16, 5);
        lancer();
        expect((consigner.mock.calls[0][0] as { titre: string }).titre).toMatch(/Esquiver \(Mouvement 16\)/);
        expect(ecrire).not.toHaveBeenCalled();
    });
});
