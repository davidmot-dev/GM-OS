// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

vi.mock('../../journal/consignerLeJet', () => ({ consignerLeJet: () => {} }));

import { JetDuCombattant } from './JetDuCombattant';
import { DestrierDePendragon } from './DestrierDePendragon';
import { useCombatStore } from '../useCombatStore';
import { DiceEngine } from '../../dice/DiceEngine';
import { jeuDuCombat, jetDuCombattantPossible } from '../logic/jetDuCombattant';
import type { Combatant } from '../types';
import type { GameDriver } from '../../../types/drivers';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';

/**
 * **« Attaquer » un adversaire de Pendragon** — C2, 02/12/2026 : la compétence d'arme contre celle de la
 * cible (p. 132), la table 7.1, les dégâts +4D6 sur un critique, la Chute, l'armure et le bouclier du
 * perdant sur un succès partiel (p. 133-134). Même forme de jet que le pilote 2.1.0.
 */
const PILOTE = {
    id: 'pendragon', templateId: 'tpl', name: 'Pendragon',
    dice: { defaultDice: '1d20', logic: 'highest', engine: 'standard' },
    jet: {
        sens: 'sous-ou-egal',
        seuil: [{ id: 'attribut', label: 'Attribut', sectionId: 'competences_combat' }],
        reserve: { base: 1, max: 1, faces: 20 },
        modificateurDuSeuil: { min: -20, max: 20, defaut: 0 },
        pendragon: { caracteristiques: [] },
    },
    combat: { statsToTrack: [{ fieldId: 'combat_current_hp', label: 'Points de vie', isMainHP: true, max: 'combat_max_hp' }] },
} as unknown as GameDriver;
const nombre = (id: string, label: string) => ({ id, label, type: 'number', defaultValue: 0 });
const FICHE = {
    id: 'tpl', name: 'Chevalier', sections: [
        { id: 'competences_combat', label: 'Compétences de combat', fields: [nombre('skills_sword_value', 'Épée'), nombre('skills_spear_value', 'Lance')] },
    ],
} as unknown as SheetTemplate;
// Hunwulf le Rouge (p. 190) : FOR 18 ; Épée 17, Dégâts 6D6.
const HUNWULF = { skills_sword_value: 17, skills_spear_value: 10, combat_weapon_damage: 6, attacks_0_weapon: 'Épée', attacks_0_value: 17, attacks_0_damage: 'Personnage',
    skills_brawling_value: 12, combat_brawl_damage: 6, skills_horsemanship_value: 14, horses_war_damage: 6, attributes_strength: 18,
    attacks_1_weapon: 'Arc de guerre', attacks_1_value: 15, attacks_1_damage: 'Personnage –1D6 Maximum 5D6' };
const CLARION = { skills_sword_value: 15, combat_weapon_damage: 5, attacks_0_weapon: 'Épée', attacks_0_value: 15, armour_total: 10, armour_shield: 'Écu', attributes_size: 12,
    skills_horsemanship_value: 14, horses_war_size: 40, horses_war_dexterity: 13, horses_war_damage: 6, horses_war_armour: 5, horses_war_hp: 55 };

let de: ReturnType<typeof vi.spyOn>;
const applique = vi.fn();
beforeEach(() => {
    useCombatStore.getState().reset();
    useCombatStore.getState().addCombatant({ name: 'Sire Clarion', init: 8, hp: 25, hpMax: 25, isPlayer: false, faction: 'player', statuses: [], sheetData: CLARION } as never);
    useCombatStore.getState().addCombatant({ name: 'Hunwulf', init: 9, hp: 27, hpMax: 27, isPlayer: false, faction: 'enemy', statuses: [], sheetData: HUNWULF } as never);
    applique.mockReset();
    useCombatStore.setState({ applyDamage: applique } as never);
    de = vi.spyOn(DiceEngine, 'roll');
});
afterEach(() => { cleanup(); de.mockRestore(); });
const plateau = () => {
    const [clarion, hunwulf] = useCombatStore.getState().combatants;
    return { clarion: clarion as Combatant, hunwulf: hunwulf as Combatant };
};
const suite = (...des: number[]) => { let n = 0; de.mockImplementation(() => des[n++] ?? 1); };

describe('Pendragon dans Combat-OS (C2)', () => {
    it('la table : Pendragon attaque, ses dégâts passent par sa carte', () => {
        expect(jeuDuCombat(PILOTE)).toMatchObject({ jeu: 'Pendragon', geste: 'attaquer', degats: 'porte-du-jeu' });
        expect(jetDuCombattantPossible({ isPlayer: false }, PILOTE, FICHE, HUNWULF)).toBe(true);
    });

    it('Épée 17 contre Épée 15 : un 17 critique contre un 12 — Clarion encaisse 10D6, à terre, armure et écu retirés', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        expect((screen.getAllByRole('combobox')[0] as HTMLSelectElement).value).toBe('skills_sword_value');
        expect(document.querySelector('[data-arme-de-la-cible-pendragon]')!.textContent).toContain('Épée 15');
        suite(17, 12, ...Array(10).fill(3));
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(document.querySelector('[data-issue-du-tour]')!.textContent).toMatch(/Hunwulf gagne : Sire Clarion subit les dégâts \+4D6 \(critique\), armure et bouclier ou parade/);
        expect((screen.getByLabelText('Armure de la cible') as HTMLInputElement).value).toBe('10');
        expect((screen.getByLabelText('Bouclier ou parade de la cible') as HTMLInputElement).value).toBe('6');
        fireEvent.click(screen.getByText(/Lancer 10D6/));
        const calcul = document.querySelector('[data-calcul-pendragon]')!.textContent!;
        expect(calcul).toContain('30 de base − 10 d’armure − 6 de bouclier ou parade = 14');
        expect(calcul).toContain('Sire Clarion est mis à terre d’office');
        fireEvent.click(screen.getByText('Appliquer 14 à Sire Clarion'));
        expect(applique).toHaveBeenCalledWith(14, 'Dégâts', [clarion.id]);
    });

    it('le défenseur gagne : Hunwulf rate (19), Clarion réussit (8) — c’est Hunwulf qui encaisse, sans bouclier', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        suite(19, 8);
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(document.querySelector('[data-coup-de-pendragon]')!.getAttribute('data-coup-de-pendragon')).toBe('adversaire');
        expect(screen.queryByLabelText('Bouclier ou parade de la cible')).toBeNull();
        suite(2, 2, 2, 2, 2);
        fireEvent.click(screen.getByText(/Lancer \d+D6/));
        fireEvent.click(screen.getByText(/^Appliquer \d+ à Hunwulf$/));
        expect(applique).toHaveBeenCalledWith(10, 'Dégâts', [hunwulf.id]);
    });

    it('p. 141 : Clarion esquive (Mouvement 14) — un 13 bat le 12 de Hunwulf : aucun dégât, Clarion au sol', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        fireEvent.change(screen.getByLabelText('Action adverse'), { target: { value: 'esquiver' } });
        fireEvent.change(screen.getByLabelText('Valeur adverse'), { target: { value: '14' } });
        suite(12, 13);
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(document.querySelector('[data-coup-de-pendragon]')).toBeNull();
        expect(document.querySelector('[data-issue-du-tour]')!.textContent).toMatch(/Sire Clarion l’emporte : personne n’est blessé/);
        expect([...document.querySelectorAll('[data-suite-du-tour]')].map(e => e.textContent).join(' ')).toMatch(/Sire Clarion esquive tout dégât, mais commence le tour suivant au sol/);
    });

    it('p. 138 : Hunwulf attaque à outrance — Clarion gagne +5 et l’emporte ; Hunwulf encaisse sans bouclier', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'outrance' } });
        suite(16, 18, ...Array(8).fill(3));
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        // Clarion, Épée 15 + 5 = 20 : son 18 bat le 16 de Hunwulf ; c'est lui qui frappe, et l'outrance ôte le bouclier.
        expect(document.querySelector('[data-issue-du-tour]')!.textContent).toMatch(/Sire Clarion l’emporte/);
        expect(screen.queryByLabelText('Bouclier ou parade de la cible')).toBeNull();
    });

    // La rixe avancée (02/12/2026, « passe à la rixe avancée ») : p. 145-146.
    it('p. 146 : Hunwulf percute (Rixe 12, critique) — 30 lancés renversent Clarion seul (TAI 12), mais 6 de Rixe contre 10 d’armure ne blessent pas', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'percuter' } });
        suite(12, 19, ...Array(10).fill(3));
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(document.querySelector('[data-coup-de-pendragon]')!.textContent).toMatch(/Hunwulf frappe Sire Clarion en le percutant — \+4D6 \(critique\)/);
        fireEvent.click(screen.getByText(/Lancer 10D6/));
        const calcul = document.querySelector('[data-calcul-pendragon]')!.textContent!;
        expect(calcul).toMatch(/30 lancés : Au-delà du double de sa TAI : Sire Clarion seul est mis à terre/);
        expect(calcul).toContain('Blessure : 6 de Rixe − 10 d’armure = 0');
    });

    // Les chevaux (02/12/2026, « passe aux chevaux ») : p. 141, 150.
    it('p. 150 : Clarion à cheval, renversé par un critique — la Chute contrôlée sur son Équitation 14 ; un 16 : 1D6 de chute, sans armure', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        fireEvent.click(screen.getByLabelText('Adversaire à cheval'));
        // Hunwulf à pied contre un cavalier : −5 (17 → 12), Clarion +5 (15 → 20). Un 12 est un critique de Hunwulf.
        suite(12, 19, ...Array(10).fill(5));
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        fireEvent.click(screen.getByText(/Lancer 10D6/));
        // 50 lancés : au-delà du double de sa TAI (12) et de la TAI de son cheval (40).
        expect(document.querySelector('[data-calcul-pendragon]')!.textContent).toMatch(/Sire Clarion est mis à terre d’office.*Chute contrôlée/);
        expect(document.querySelector('[data-calcul-pendragon]')!.textContent).toMatch(/TAI du cheval \(40\)/);
        expect((screen.getByLabelText('Équitation du cavalier') as HTMLInputElement).value).toBe('14');
        suite(16, 4);
        fireEvent.click(screen.getByText('Lancer le d20'));
        expect(document.querySelector('[data-issue-de-la-chute]')!.textContent).toMatch(/1D6 dégâts de chute/);
        fireEvent.click(screen.getByText('Lancer 1D6 de chute'));
        fireEvent.click(screen.getByText('Appliquer 4 de chute, sans armure'));
        expect(applique).toHaveBeenCalledWith(4, 'Dégâts', [clarion.id]);
    });

    it('p. 141 : Hunwulf fait piétiner Clarion — les dégâts normaux de son destrier, 3D6', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        fireEvent.click(screen.getByLabelText('À cheval'));
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'pietiner' } });
        suite(10, 19);
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(document.querySelector('[data-coup-de-pendragon]')!.textContent).toMatch(/Hunwulf frappe Sire Clarion sous les sabots de son cheval/);
        expect(screen.getByText(/Lancer 3D6/)).toBeTruthy();
    });

    // Planter sa lance et Harponner (02/12/2026, « passe à Planter sa lance et Harponner ») : p. 141-142.
    it('p. 142 : Hunwulf plante sa lance à deux mains (Lance 10, un 10 critique) contre la charge de Clarion — 6D6 de sa monture +2D6 +4D6 ; dans le cheval, le reste au cavalier', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'planter' } });
        fireEvent.change(screen.getByLabelText('Action adverse'), { target: { value: 'charge' } });
        fireEvent.click(screen.getByLabelText('Lance à deux mains'));
        suite(10, 19, ...Array(12).fill(6));
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(document.querySelector('[data-coup-de-pendragon]')!.textContent).toMatch(/Hunwulf frappe Sire Clarion de sa lance plantée, à deux mains \(\+2D6\) — \+4D6 \(critique\)/);
        fireEvent.change(screen.getByLabelText('Cible de la lance'), { target: { value: 'monture' } });
        fireEvent.click(screen.getByText(/Lancer 12D6/));
        // 72 − 5 d'armure = 67 au cheval (55 points de vie) : tué ; 12 passent à Clarion, − 10 d'armure = 2.
        expect(document.querySelector('[data-calcul-pendragon]')!.textContent).toMatch(/72 de base − 5 d’armure du cheval = 67 au cheval : tué \(55 points de vie\) ; 12 passent à Sire Clarion − 10 d’armure = 2/);
        fireEvent.click(screen.getByText('Appliquer 2 à Sire Clarion'));
        expect(applique).toHaveBeenCalledWith(2, 'Dégâts', [clarion.id]);
    });

    it('p. 141 : Hunwulf harponne Clarion à cheval — FOR 18, un 5 : Clarion tombe, 1D6 de chute sans armure', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'harponner' } });
        fireEvent.click(screen.getByLabelText('Adversaire à cheval'));
        // Hunwulf à pied contre un cavalier : Épée 17 − 5 = 12, un 12 est un critique ; Clarion, 15 + 5 = 20, un 5.
        suite(12, 5);
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(document.querySelector('[data-coup-de-pendragon]')).toBeNull();
        expect((screen.getByLabelText('FOR du harponneur') as HTMLInputElement).value).toBe('18');
        suite(5, 4);
        fireEvent.click(screen.getByText('Test de FOR'));
        expect(document.querySelector('[data-issue-du-harponnage]')!.textContent).toMatch(/Sire Clarion tombe et finit le tour au sol, avec 1D6 de chute/);
        fireEvent.click(screen.getByText('Lancer 1D6 de chute'));
        fireEvent.click(screen.getByText('Appliquer 4 de chute, sans armure'));
        expect(applique).toHaveBeenCalledWith(4, 'Dégâts', [clarion.id]);
    });

    // Le tir à distance et le destrier (02/12/2026, « passe aux actions à distance et les points de vie du destrier ») : p. 151-152, 181.
    it('p. 152 : Hunwulf tire sur Clarion à cheval (portée moyenne, 17 − 5) — un 12 critique ; un 4 touche le cheval : 9D6 de son arc de guerre, armure 5, au destrier', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        fireEvent.click(screen.getByLabelText('Tir à distance'));
        expect(screen.queryByLabelText('Opposition')).toBeNull();
        fireEvent.change(screen.getByLabelText('Portée'), { target: { value: 'moyenne' } });
        suite(12);
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        fireEvent.change(screen.getByLabelText('Cible du tir'), { target: { value: clarion.id } });
        expect((screen.getByLabelText('Arme du tir') as HTMLSelectElement).value).toBe('1');
        fireEvent.click(screen.getByLabelText('Cible montée'));
        suite(4, ...Array(9).fill(5));
        fireEvent.click(screen.getByText('Qui est touché ? (1D6)'));
        expect(document.querySelector('[data-localisation-du-tir]')!.textContent).toMatch(/le cheval/);
        fireEvent.click(screen.getByText(/Lancer 9D6/));
        expect(document.querySelector('[data-calcul-du-tir]')!.textContent).toMatch(/45 − 5 d’armure du cheval \(naturelle et portée, table 10\.7\) = 40/);
        fireEvent.click(screen.getByText('Appliquer 40 au destrier de Sire Clarion'));
        expect(applique).not.toHaveBeenCalled();
        const apres = useCombatStore.getState().combatants.find(c => c.id === clarion.id)!;
        expect(apres.sheetData).toMatchObject({ destrier_pv_perdus: 40, destrier_perdus_round: 40 });
        expect(document.querySelector('[data-tir-applique]')!.textContent).toMatch(/15 restants sur 55.*teste l’Équitation à −40/);
    });

    // L'écurie (02/12/2026, « commit et fait l'écurie » ; § 309) : le bloc remplace celui du destrier.
    const ficheDe = (id: string) => useCombatStore.getState().combatants.find(c => c.id === id)!.sheetData as Record<string, unknown>;
    const ECURIE = { ...CLARION, skills_first_aid_value: 14, horses_best_name: 'Brunet', horses_best_type: 'Roncin', horses_squire_type: 'Sommier' };

    it('p. 181 : l’écurie — les chevaux de la fiche ; blesser le destrier', () => {
        const { clarion } = plateau();
        render(<DestrierDePendragon combattant={clarion} valeurs={CLARION} />);
        expect(document.querySelector('[data-cheval="war"]')!.textContent).toMatch(/Destrier.*entraîné au combat · 55 \/ 55 PV/);
        fireEvent.change(screen.getByLabelText('Points perdus par le cheval choisi'), { target: { value: '6' } });
        fireEvent.click(screen.getByText('Blesser'));
        expect(ficheDe(clarion.id)).toMatchObject({ destrier_pv_perdus: 6 });
        expect(document.querySelector('[data-destrier-dernier]')!.textContent).toMatch(/49 restants sur 55/);
    });

    it('C1, C6 : la monture du jour se choisit et se retient ; « Brunet » est un roncin normal, non entraîné, 54 PV', () => {
        const { clarion } = plateau();
        render(<DestrierDePendragon combattant={clarion} valeurs={ECURIE} />);
        expect(document.querySelector('[data-cheval="best"]')!.textContent).toMatch(/Brunet.*Roncin, normal · non entraîné · 54 \/ 54 PV/);
        expect(document.querySelector('[data-cheval="squire"]')!.textContent).toMatch(/Sommier/);
        fireEvent.click(screen.getByLabelText('Monture du jour : Brunet'));
        expect(ficheDe(clarion.id)).toMatchObject({ ecurie_monture: 'best' });
    });

    it('C4 : blesser Brunet de 8, premiers soins (14, un 5) : CON 18, 3 rendus ; la semaine : 3 de plus', () => {
        const { clarion } = plateau();
        const { rerender } = render(<DestrierDePendragon combattant={clarion} valeurs={ECURIE} />);
        fireEvent.change(screen.getByLabelText('Cheval de l’écurie'), { target: { value: 'best' } });
        fireEvent.change(screen.getByLabelText('Points perdus par le cheval choisi'), { target: { value: '8' } });
        fireEvent.click(screen.getByText('Blesser'));
        expect(ficheDe(clarion.id)).toMatchObject({ ecurie_best_perdus: 8 });
        rerender(<DestrierDePendragon combattant={clarion} valeurs={{ ...ECURIE, ...ficheDe(clarion.id) }} />);
        suite(5);
        fireEvent.click(screen.getByText('Premiers soins', { selector: 'button' }));
        expect(ficheDe(clarion.id)).toMatchObject({ ecurie_best_perdus: 5 });
        rerender(<DestrierDePendragon combattant={clarion} valeurs={{ ...ECURIE, ...ficheDe(clarion.id) }} />);
        fireEvent.click(screen.getByText('Semaine'));
        expect(ficheDe(clarion.id)).toMatchObject({ ecurie_best_perdus: 2 });
    });

    it('C3, C5 : épuisement (CON 18, un 20) : mort ; pansage (Équitation 14, un 20) : −10, effacé par le maréchal-ferrant', () => {
        const { clarion } = plateau();
        const { rerender } = render(<DestrierDePendragon combattant={clarion} valeurs={ECURIE} />);
        fireEvent.change(screen.getByLabelText('Cheval de l’écurie'), { target: { value: 'best' } });
        suite(20);
        fireEvent.click(screen.getByText('Épuisement'));
        expect(ficheDe(clarion.id)).toMatchObject({ ecurie_best_etat: 'mort' });
        suite(20);
        fireEvent.click(screen.getByText('Pansage'));
        expect(ficheDe(clarion.id)).toMatchObject({ ecurie_best_pansage: -10 });
        rerender(<DestrierDePendragon combattant={clarion} valeurs={{ ...ECURIE, ...ficheDe(clarion.id) }} />);
        expect(document.querySelector('[data-cheval="best"]')!.textContent).toMatch(/mort · pansage -10/);
        fireEvent.click(screen.getByText('Maréchal-ferrant'));
        expect(ficheDe(clarion.id)).toMatchObject({ ecurie_best_pansage: 0 });
    });

    it('C6 : « Destrier, petit » remplit la ligne du destrier ; sa FOR 10 est signalée', () => {
        const { clarion } = plateau();
        const { rerender } = render(<DestrierDePendragon combattant={clarion} valeurs={CLARION} />);
        fireEvent.change(screen.getByLabelText('Type du cheval'), { target: { value: 'Destrier, petit' } });
        expect(ficheDe(clarion.id)).toMatchObject({ horses_war_size: 32, horses_war_strength: 10, horses_war_hp: 44, horses_war_damage: 5 });
        rerender(<DestrierDePendragon combattant={clarion} valeurs={{ ...CLARION, ...ficheDe(clarion.id) }} />);
        expect(document.querySelector('[data-cheval-douteux]')).toBeTruthy();
    });

    it('p. 145 : Hunwulf gifle Clarion — la moitié de ses 6 de Rixe', () => {
        const { clarion, hunwulf } = plateau();
        render(<JetDuCombattant combattant={hunwulf} driver={PILOTE} gabarit={FICHE} valeurs={HUNWULF} cible={clarion} auPremierPlan />);
        fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'mainsNues' } });
        suite(10, 19);
        fireEvent.click(screen.getByText('Lancer', { exact: true }));
        fireEvent.change(screen.getByLabelText('Coup à mains nues'), { target: { value: 'gifle' } });
        fireEvent.click(screen.getByText(/Lancer 0D6 \+ 6/));
        expect(document.querySelector('[data-calcul-pendragon]')!.textContent).toContain('3 de base − 10 d’armure');
    });
});

