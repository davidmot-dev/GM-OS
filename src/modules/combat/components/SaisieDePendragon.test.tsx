// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { SaisieDePendragon } from './SaisieDePendragon';
import { useCombatStore } from '../useCombatStore';
import { DiceEngine } from '../../dice/DiceEngine';

/**
 * **La saisie de Pendragon** (02/12/2026, « passe à la rixe avancée ») : table 7.3 (p. 146), Se libérer
 * (p. 147). L'exemple du livre : Dame Tamura, 5D6 de dégâts et 5 de Rixe, maintient au sol un adversaire
 * de FOR 13 ; elle tire 28, au-delà du double : ses 5 de Rixe, sans armure.
 */
const TAMURA = { combat_weapon_damage: 5, combat_brawl_damage: 5 };
const BRIGAND = { attributes_strength: 13, attributes_size: 14, attributes_dexterity: 10, armour_total: 10, attacks_0_weapon: 'Hache', attacks_0_value: 12 };
const noms = { personnage: 'Dame Tamura', adversaire: 'le brigand' };
const valeurs = { personnage: TAMURA, adversaire: BRIGAND };

let de: ReturnType<typeof vi.spyOn>;
let blesser: ReturnType<typeof vi.fn>;
const faces = (...f: number[]) => de.mockImplementation(() => f.shift() ?? 1);
beforeEach(() => {
    de = vi.spyOn(DiceEngine, 'roll');
    blesser = vi.fn();
    useCombatStore.setState({ applyDamage: blesser } as never);
});
afterEach(() => { cleanup(); de.mockRestore(); });

const monter = (genre: 'saisir' | 'liberer' = 'saisir', critique = false) => render(
    <SaisieDePendragon saisie={{ genre, auteur: 'personnage', cible: 'adversaire', critique }} noms={noms} valeurs={valeurs}
        ids={{ personnage: 'p', adversaire: 'b' }} />,
).container;

describe('la saisie de Pendragon', () => {
    it('p. 147 : Maintenir au sol, 28 contre FOR 13 — au double, 5 de Rixe, sans armure malgré ses 10', () => {
        const carte = monter();
        expect((screen.getByLabelText('Valeur à dépasser') as HTMLInputElement).value).toBe('13');
        faces(6, 6, 6, 6, 4);
        fireEvent.click(screen.getByText(/Lancer 5D6/));
        expect(carte.querySelector('[data-issue-de-la-saisie]')!.textContent).toMatch(/le brigand est immobilisé.*dégâts de Rixe \(5\), sans armure.*Prise maintenue/);
        fireEvent.click(screen.getByText(/Appliquer 5 de Rixe, sans armure/));
        expect(blesser).toHaveBeenCalledWith(5, 'Dégâts', ['b']);
    });

    it('égal à la valeur visée, il ne se passe rien ; un critique ajoute 2D6', () => {
        const carte = monter('saisir', true);
        expect(screen.getByText(/Lancer 7D6/)).toBeTruthy();
        fireEvent.change(screen.getByLabelText('Dés de la saisie'), { target: { value: '3' } });
        faces(5, 4, 4);
        fireEvent.click(screen.getByText(/Lancer 3D6/));
        expect(carte.querySelector('[data-issue-de-la-saisie]')!.textContent).toMatch(/il ne se passe rien/);
    });

    it('la table 7.3 : Saisir l’arme vise la compétence d’arme + ½ FOR (12 + 7)', () => {
        monter();
        fireEvent.change(screen.getByLabelText('Action de Saisie'), { target: { value: 'saisirArme' } });
        expect((screen.getByLabelText('Valeur à dépasser') as HTMLInputElement).value).toBe('19');
    });

    it('Jeter à terre un cavalier : sans jet, 2D6 de chute, sans armure', () => {
        monter();
        fireEvent.change(screen.getByLabelText('Action de Saisie'), { target: { value: 'jeter' } });
        fireEvent.click(screen.getByLabelText('Cible à cheval'));
        expect(screen.queryByText(/Lancer 5D6/)).toBeNull();
        faces(3, 4);
        fireEvent.click(screen.getByText('Lancer la chute 2D6'));
        fireEvent.click(screen.getByText(/Appliquer 7 de chute, sans armure/));
        expect(blesser).toHaveBeenCalledWith(7, 'Dégâts', ['b']);
    });

    it('p. 147 : se libérer — les dés contre la FOR de qui tient', () => {
        const carte = monter('liberer');
        expect(screen.queryByLabelText('Action de Saisie')).toBeNull();
        faces(3, 3, 3, 3, 2);
        fireEvent.click(screen.getByText(/Lancer 5D6/));
        expect(carte.querySelector('[data-issue-de-la-saisie]')!.textContent).toMatch(/Dame Tamura se libère \(14 contre FOR 13\)/);
    });
});
