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
            skills_sword_value: 'experience_skills_sword', skills_brawling_value: 'experience_skills_brawling',
            skills_horsemanship_value: 'experience_skills_horsemanship', traits_valorous: 'experience_traits_valorous', traits_cowardly: 'experience_traits_cowardly',
            traits_modest: 'experience_traits_modest', traits_proud: 'experience_traits_proud',
            traits_merciful: 'experience_traits_merciful', traits_cruel: 'experience_traits_cruel', passions_fervor_1_value: 'experience_passions_fervor_1',
            identity_honour: 'experience_honour',
        },
        passions: ['passions_fervor_1_value', 'identity_honour'],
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
            { id: 'skills_brawling_value', label: 'Rixe', type: 'number', defaultValue: 0 },
            { id: 'skills_horsemanship_value', label: 'Équitation', type: 'number', defaultValue: 0 },
            { id: 'experience_skills_horsemanship', label: 'Expérience — Équitation', type: 'checkbox', defaultValue: false },
            { id: 'experience_skills_brawling', label: 'Expérience — Rixe', type: 'checkbox', defaultValue: false },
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
            { id: 'traits_directed_0_name', label: 'Trait dirigé 1', type: 'text', defaultValue: '' },
            { id: 'traits_directed_0_value', label: 'Trait dirigé 1', type: 'number', defaultValue: 0 },
            { id: 'traits_directed_1_name', label: 'Trait dirigé 2', type: 'text', defaultValue: '' },
            { id: 'traits_directed_1_value', label: 'Trait dirigé 2', type: 'number', defaultValue: 0 },
        ] },
        { id: 'passions', label: 'Passions', fields: [
            { id: 'passions_fervor_1_name', label: 'Passion — nom', type: 'text', defaultValue: '' },
            { id: 'passions_fervor_1_value', label: 'Passion', type: 'number', defaultValue: 0, libelleSur: 'passions_fervor_1_name' },
            { id: 'experience_passions_fervor_1', label: 'Expérience — passion', type: 'checkbox', defaultValue: false },
            { id: 'identity_honour', label: 'Honneur', type: 'number', defaultValue: 0 },
            { id: 'experience_honour', label: 'Expérience — Honneur', type: 'checkbox', defaultValue: false },
        ] },
        { id: 'chevalier', label: 'Chevalier', fields: [{ id: 'identity_glory', label: 'Gloire', type: 'number', defaultValue: 0 }] },
    ],
} as unknown as SheetTemplate;
const VALEURS = {
    skills_sword_value: 15, skills_brawling_value: 12, skills_horsemanship_value: 12, traits_valorous: 15, traits_cowardly: 5, identity_glory: 3755,
    traits_modest: 13, traits_proud: 7, combat_movement: 16, traits_merciful: 12, traits_cruel: 8, passions_fervor_1_name: 'Haine (Saxons)', passions_fervor_1_value: 18,
    traits_directed_0_name: 'Peur (dragon)', traits_directed_0_value: 9, identity_honour: 15,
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

describe('les registres Pendragon au panneau natif', () => {
    const suivi = { jour: '510-été-2', usages: [], afflictions: [], crise: null, malheurAnnees: [] };
    it('M2 : conserve l’invocation avec son Inspiration et empêche le double clic', () => {
        const ecrire = vi.fn();
        render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={{ ...VALEURS, __passionsPendragon: suivi }} ecrireSurLaFiche={ecrire} />);
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'passions_fervor_1_value' } });
        faces(10); lancer();
        expect(ecrire).toHaveBeenCalledWith(expect.objectContaining({ __passionsPendragon: expect.objectContaining({ usages: [{ jour: suivi.jour, passion: 'passions_fervor_1_value' }] }), __inspirationPendragon: expect.objectContaining({ bonus: 5 }) }));
        const nombreDeDes = de.mock.calls.length; lancer(); expect(de.mock.calls.length).toBe(nombreDeDes);
    });
    it('M2 : une passion utilisée ne lance aucun nouveau dé après réouverture', () => {
        render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={{ ...VALEURS, __passionsPendragon: { ...suivi, usages: [{ jour: suivi.jour, passion: 'passions_fervor_1_value' }] } }} ecrireSurLaFiche={vi.fn()} />);
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'passions_fervor_1_value' } });
        lancer(); expect(de).not.toHaveBeenCalled();
    });
    it('M2 : un test de décision reste possible sans consommer une invocation ni produire d’Inspiration', () => {
        const ecrire = vi.fn();
        render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={{ ...VALEURS, __passionsPendragon: { ...suivi, usages: [{ jour: suivi.jour, passion: 'passions_fervor_1_value' }] } }} ecrireSurLaFiche={ecrire} />);
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'passions_fervor_1_value' } });
        fireEvent.click(screen.getByLabelText('Test de décision (sans invocation)')); faces(10); lancer();
        expect(de).toHaveBeenCalled(); expect(ecrire).not.toHaveBeenCalledWith(expect.objectContaining({ __passionsPendragon: expect.anything() }));
        expect(ecrire).not.toHaveBeenCalledWith(expect.objectContaining({ __inspirationPendragon: expect.anything() }));
    });
    it('M2 : Mélancolie et Malheur se cumulent sur les compétences', () => {
        const afflictions = ['melancolie', 'malheur'].map((type, i) => ({ id: `a${i}`, type, origine: 'passion', restant: 2, unite: 'jour', reportee: false }));
        const panneau = render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={{ ...VALEURS, __passionsPendragon: { ...suivi, afflictions } }} ecrireSurLaFiche={vi.fn()} />).container;
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'skills_sword_value' } });
        expect(panneau.querySelector('[data-zones-pendragon]')!.textContent).toMatch(/critique sur 8/);
    });
    it('M3 : le malus secret modifie le test sans modifier l’Honneur public', () => {
        const ecrire = vi.fn();
        const panneau = render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={{ ...VALEURS, __honneurPendragon: { malus: 2 } }} ecrireSurLaFiche={ecrire} />).container;
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'identity_honour' } });
        expect(panneau.querySelector('[data-zones-pendragon]')!.textContent).toMatch(/critique sur 13/);
        faces(13); lancer(); expect(ecrire).not.toHaveBeenCalledWith(expect.objectContaining({ identity_honour: expect.anything() }));
    });
});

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

    // La rixe avancée (02/12/2026, « passe à la rixe avancée ») : p. 144-147.
    it('p. 146 : Saisir, ouvert depuis Épée 15, se lance avec la Rixe 12 — un 12 est un critique, la case de Rixe se coche', () => {
        const { ecrire } = monter('skills_sword_value');
        fireEvent.change(screen.getByLabelText('Opposition'), { target: { value: 'adversaire' } });
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'saisir' } });
        expect(screen.getByText(/Saisir \(Rixe\) se lance avec la Rixe \(12\), et coche sa case/)).toBeTruthy();
        faces(12, 5);
        lancer();
        expect((consigner.mock.calls[0][0] as { titre: string }).titre).toMatch(/Saisir \(Rixe\) \(Rixe 12\)/);
        expect(ecrire).toHaveBeenCalledWith({ experience_skills_brawling: true });
        expect(ecrire).not.toHaveBeenCalledWith({ experience_skills_sword: true });
    });

    it('p. 146 : Saisir à une main, −5 — la Rixe 12 vaut 7, dit avant de lancer', () => {
        monter('skills_sword_value');
        fireEvent.change(screen.getByLabelText('Opposition'), { target: { value: 'adversaire' } });
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'saisir' } });
        fireEvent.click(screen.getByLabelText('Saisir à une main'));
        expect(screen.getByText(/Votre valeur : -5 \(Saisir \(Rixe\) -5\)/)).toBeTruthy();
        faces(7, 15);
        lancer();
        // Un 7 sur 7 : le critique de la Rixe à une main.
        expect(screen.getAllByText(/critique/i).length).toBeGreaterThan(0);
    });

    it('p. 147 : se libérer — −10 à soi, +10 à qui tient, dits avant de lancer', () => {
        monter('skills_sword_value');
        fireEvent.change(screen.getByLabelText('Opposition'), { target: { value: 'adversaire' } });
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'liberer' } });
        expect(screen.getByText(/Votre valeur : -10 \(se libérer −10\)/)).toBeTruthy();
        expect(screen.getByText(/Valeur adverse : \+10 \(vous vous libérez : \+10\)/)).toBeTruthy();
    });

    // Les chevaux (02/12/2026, « passe aux chevaux ») : p. 139, 141, 147, 149.
    it('p. 149 : à cheval, Épée 15 plafonnée par l’Équitation 12 ; contre un piéton, +5 — un 17 est un critique, la case d’Épée se coche', () => {
        const { ecrire } = monter('skills_sword_value');
        fireEvent.click(screen.getByLabelText('À cheval'));
        fireEvent.change(screen.getByLabelText('Opposition'), { target: { value: 'adversaire' } });
        expect(screen.getByText(/Votre valeur : \+5 \(hauteur \+5\)/)).toBeTruthy();
        expect(screen.getByText(/Valeur adverse : -5 \(hauteur -5\)/)).toBeTruthy();
        faces(17, 5);
        lancer();
        expect((consigner.mock.calls[0][0] as { titre: string }).titre).toMatch(/Épée à cheval, plafonnée par l’Équitation \(12\)/);
        expect(ecrire).toHaveBeenCalledWith({ experience_skills_sword: true });
    });

    it('p. 139 : contrôler sa monture — Équitation 12, non entraînée −5, cheval blessé de 2 : 5 ; un 20 désarçonne, la Chute contrôlée s’ouvre', () => {
        const { panneau } = monter('skills_sword_value');
        fireEvent.click(screen.getByLabelText('À cheval'));
        fireEvent.click(screen.getByLabelText('Contrôler sa monture'));
        fireEvent.click(screen.getByLabelText('Monture non entraînée'));
        fireEvent.change(screen.getByLabelText('Points perdus par le cheval'), { target: { value: '2' } });
        expect(screen.queryByLabelText('Opposition')).toBeNull();
        faces(20);
        lancer();
        expect((consigner.mock.calls[0][0] as { titre: string }).titre).toMatch(/Contrôler sa monture \(Équitation 12\)/);
        expect(panneau.querySelector('[data-controle-de-monture="echec-critique"]')).toBeTruthy();
        expect(panneau.querySelector('[data-chute-controlee]')).toBeTruthy();
    });

    // Le tir, le zigzag et le destrier (02/12/2026) : p. 143, 151, 181.
    it('p. 151 : une volée à l’Épée 15 — chaque tir à 8 (la moitié), sans opposition ; un 8 est un critique', () => {
        const { panneau } = monter('skills_sword_value');
        fireEvent.click(screen.getByLabelText('Tir à distance'));
        fireEvent.click(screen.getByLabelText('Volée'));
        faces(8);
        lancer();
        expect((consigner.mock.calls[0][0] as { titre: string }).titre).toMatch(/Volée : Épée \(15, la moitié par tir\)/);
        expect(panneau.querySelector('[data-tir-de-pendragon]')).toBeTruthy();
        expect(screen.getByText(/Second tir de la volée \(8\)/)).toBeTruthy();
    });

    it('p. 143 : se mouvoir en zigzag sans armure — Mouvement 16 + 5 ; un 10 : le tireur prendra −5', () => {
        const { panneau, ecrire } = monter();
        fireEvent.click(screen.getByLabelText('Se mouvoir en zigzag'));
        fireEvent.click(screen.getByLabelText('Sans armure'));
        faces(10);
        lancer();
        expect((consigner.mock.calls[0][0] as { titre: string }).titre).toMatch(/Se mouvoir en zigzag \(Mouvement 16, \+5 sans armure\)/);
        expect(panneau.querySelector('[data-zigzag-de-pendragon="succes"]')!.textContent).toMatch(/−5/);
        expect(ecrire).not.toHaveBeenCalled();
    });

    it('p. 181 : contrôler sa monture — les 3 points perdus par le destrier se lisent sur la fiche ; réussi, le cheval se calme', () => {
        const ecrire = vi.fn();
        render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={{ ...VALEURS, destrier_pv_perdus: 3 }} ecrireSurLaFiche={ecrire} />);
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'skills_sword_value' } });
        fireEvent.click(screen.getByLabelText('À cheval'));
        fireEvent.click(screen.getByLabelText('Contrôler sa monture'));
        expect((screen.getByLabelText('Points perdus par le cheval') as HTMLInputElement).value).toBe('3');
        faces(6);
        lancer();
        expect(ecrire).toHaveBeenCalledWith({ destrier_calme: true });
    });

    // L'écurie (02/12/2026, § 309) : C1, C2, C5.
    it('l’écurie : sur son roncin (non entraîné, pansage −5), Contrôler sa monture se lance à 12 − 5 − 5 = 2, proposé d’office', () => {
        render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} ecrireSurLaFiche={vi.fn()}
            valeurs={{ ...VALEURS, horses_best_type: 'Roncin', ecurie_monture: 'best', ecurie_best_pansage: -5 }} />);
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'skills_sword_value' } });
        fireEvent.click(screen.getByLabelText('À cheval'));
        expect(screen.getByText(/À cheval \(Équitation 12\) — Roncin, non entraîné au combat, pansage -5/)).toBeTruthy();
        fireEvent.click(screen.getByLabelText('Contrôler sa monture'));
        expect((screen.getByLabelText('Monture non entraînée') as HTMLInputElement).checked).toBe(true);
        faces(2);
        lancer();
        expect((consigner.mock.calls[0][0] as { titre: string }).titre).toMatch(/Contrôler sa monture \(Équitation 7\)/);
        expect(screen.getAllByText(/critique/i).length).toBeGreaterThan(0);
    });

    it('p. 141 : piétiner se lance avec l’Équitation 12, sans bonus de hauteur ; l’adversaire au sol prend −5 et −5', () => {
        monter('skills_sword_value');
        fireEvent.click(screen.getByLabelText('À cheval'));
        fireEvent.change(screen.getByLabelText('Opposition'), { target: { value: 'adversaire' } });
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'pietiner' } });
        expect(screen.getByText(/Valeur adverse : -10 \(piétiné −5, hauteur -5\)/)).toBeTruthy();
        faces(9, 5);
        lancer();
        expect((consigner.mock.calls[0][0] as { titre: string }).titre).toMatch(/Piétiner \(Équitation\) \(Équitation 12\)/);
    });

    it('p. 73 : Peur (dragon) +9 — face au dragon, Couard 5 vaut 14 et la Peur se rappelle ; un 14 est un critique', () => {
        const { panneau } = monter('traits_cowardly');
        fireEvent.click(screen.getByLabelText('Face à dragon'));
        expect(panneau.querySelector('[data-traits-diriges-pendragon]')!.textContent).toMatch(/Couard \+9 \(Peur \(dragon\) \+9\).*critique, il fuit de terreur/);
        expect(panneau.querySelector('[data-zones-pendragon]')!.textContent).toMatch(/critique sur 14/);
        faces(14);
        lancer();
        expect((consigner.mock.calls[0][0] as { totalDisplay: string }).totalDisplay).toMatch(/Succès critique — 14 sur 14/);
    });

    it('p. 71 : face au dragon, Valeureux 15 baisse d’autant — 6 ; et le second test de Couard prend +9', () => {
        const { panneau, ecrire } = monter('traits_valorous');
        fireEvent.click(screen.getByLabelText('Face à dragon'));
        expect(panneau.querySelector('[data-zones-pendragon]')!.textContent).toMatch(/critique sur 6/);
        faces(10, 13);
        lancer();
        // Valeureux 6 raté sur un 10 : Couard 5 + 9 = 14, un 13 réussit.
        expect(panneau.querySelector('[data-second-test-pendragon]')!.textContent).toMatch(/Succès — 13 sur 14 : il agit selon Couard/);
        expect(ecrire).toHaveBeenCalledWith({ experience_traits_cowardly: true });
    });

    it('p. 72 : l’Honneur 15 contre la Peur +9 — un 12 bat un 5 : l’Obsession divisée par deux, 9 → 5', () => {
        const { panneau, ecrire } = monter('identity_honour');
        fireEvent.change(screen.getByLabelText('Opposition'), { target: { value: 'interieur' } });
        fireEvent.change(screen.getByLabelText('Attribut du conflit intérieur'), { target: { value: 'obsession:0' } });
        faces(12, 5);
        lancer();
        expect(ecrire).toHaveBeenCalledWith({ traits_directed_0_value: 5 });
        expect(panneau.querySelector('[data-obsession-pendragon="moitie"]')!.textContent).toMatch(/Obsession Peur \(dragon\) \+9 .*divisée par deux — 9 → 5/);
    });

    it('p. 73 : Valeureux 15 sur un 20, test requis — Couard 5 sur un 3 : la Peur (wyverne) naît, 4 + 5, sur la ligne libre', () => {
        const { panneau, ecrire } = monter('traits_valorous');
        faces(20);
        lancer();
        expect(panneau.querySelector('[data-naissance-obsession="peur"]')!.textContent).toMatch(/Si ce test de Valeureux était requis : on teste Couard \(5\)/);
        fireEvent.change(screen.getByLabelText('Objet de l’Obsession'), { target: { value: 'wyverne' } });
        faces(3, 4);
        fireEvent.click(screen.getByText('Tester Couard'));
        expect(ecrire).toHaveBeenCalledWith({ traits_directed_1_name: 'Peur (wyverne)', traits_directed_1_value: 9 });
        expect(panneau.querySelector('[data-naissance-faite]')!.textContent).toMatch(/Couard : Succès — 3 sur 5\. Peur \(wyverne\) \+9 est née/);
    });

    it('le second test raté : pas d’Obsession, rien d’écrit', () => {
        const { panneau, ecrire } = monter('traits_valorous');
        faces(20);
        lancer();
        faces(12);
        fireEvent.click(screen.getByText('Tester Couard'));
        expect(ecrire).not.toHaveBeenCalledWith(expect.objectContaining({ traits_directed_1_name: expect.anything() }));
        expect(panneau.querySelector('[data-naissance-faite]')!.textContent).toMatch(/Pas d’Obsession/);
    });

    it('p. 76 : Haine (Saxons) 18, un 10 — Inspiré, +5 retenu sur la fiche', () => {
        const { panneau, ecrire } = monter('passions_fervor_1_value');
        faces(10);
        lancer();
        expect(ecrire).toHaveBeenCalledWith({ __inspirationPendragon: { passion: 'passions_fervor_1_value', libelle: 'Haine (Saxons)', etat: 'inspire', bonus: 5 } });
        expect(panneau.querySelector('[data-inspiration-pendragon="inspire"]')!.textContent).toMatch(/Inspiré par Haine \(Saxons\) : \+5/);
    });

    it('p. 78 : Enflammé (+10), lié à Couard 5 au premier test — 15, un 15 est un critique', () => {
        const ecrire = vi.fn();
        const valeurs = { ...VALEURS, __inspirationPendragon: { passion: 'passions_fervor_1_value', libelle: 'Haine (Saxons)', etat: 'enflamme', bonus: 10 } };
        const panneau = render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={valeurs} ecrireSurLaFiche={ecrire} />).container;
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'traits_cowardly' } });
        expect(panneau.querySelector('[data-inspiration-en-cours]')!.textContent).toMatch(/Enflammé par Haine \(Saxons\), \+10 — à lier/);
        fireEvent.click(screen.getByLabelText('Appliquer l’Inspiration à ce test'));
        expect(panneau.querySelector('[data-zones-pendragon]')!.textContent).toMatch(/critique sur 15/);
        faces(15);
        lancer();
        expect(ecrire).toHaveBeenCalledWith({ __inspirationPendragon: expect.objectContaining({ attribut: 'traits_cowardly', bonus: 10 }) });
    });

    it('liée à Couard, l’Inspiration ôte 10 à Valeureux 15 ; « Fin de l’Inspiration » l’efface', () => {
        const ecrire = vi.fn();
        const valeurs = { ...VALEURS, __inspirationPendragon: { passion: 'passions_fervor_1_value', libelle: 'Haine (Saxons)', etat: 'enflamme', bonus: 10, attribut: 'traits_cowardly' } };
        const panneau = render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={valeurs} ecrireSurLaFiche={ecrire} />).container;
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'traits_valorous' } });
        expect(panneau.querySelector('[data-inspiration-en-cours]')!.textContent).toMatch(/liée à Couard : -10 à ce test/);
        expect(panneau.querySelector('[data-zones-pendragon]')!.textContent).toMatch(/critique sur 5/);
        fireEvent.click(screen.getByText('Fin de l’Inspiration'));
        expect(ecrire).toHaveBeenCalledWith({ __inspirationPendragon: null });
    });
});

