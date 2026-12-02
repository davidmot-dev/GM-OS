import { describe, expect, it } from 'vitest';
import { calculerLaPercussion, desDeChute, direLaSaisie, jugerLaSaisie, seLibere, valeurVisee } from './rixeDePendragon';

// La rixe avancée de Pendragon (02/12/2026) — Livre du joueur, p. 144-147, table 7.3.
const cible = {
    attributes_strength: 13, attributes_size: 15, attributes_dexterity: 11,
    attacks_0_weapon: 'Épée', attacks_0_value: 14, attacks_0_damage: 'Personnage',
};

describe('la table 7.3 : la valeur à dépasser', () => {
    it('lit la compétence d’arme, la FOR, la TAI, la DEX de la cible', () => {
        expect(valeurVisee('desarmer', cible)).toBe(14);
        expect(valeurVisee('maintenir', cible)).toBe(13);
        expect(valeurVisee('soulever', cible)).toBe(15);
        expect(valeurVisee('plaquer', cible)).toBe(11);
    });

    it('Saisir l’arme : compétence d’arme + ½ FOR, arrondie au supérieur à 0,5 (14 + 7)', () => {
        expect(valeurVisee('saisirArme', cible)).toBe(21);
    });

    it('Jeter à terre n’a pas de valeur ; une fiche muette rend null', () => {
        expect(valeurVisee('jeter', cible)).toBeNull();
        expect(valeurVisee('maintenir', {})).toBeNull();
    });
});

describe('juger la saisie (p. 146)', () => {
    it('il faut dépasser : égal, rien ne se passe', () => {
        expect(jugerLaSaisie(13, 13)).toBe('rate');
        expect(jugerLaSaisie(14, 13)).toBe('reussie');
    });

    it('au double ou plus, les dégâts de Rixe en prime — Dame Tamura, 28 contre FOR 13', () => {
        expect(jugerLaSaisie(28, 13)).toBe('double');
        expect(jugerLaSaisie(26, 13)).toBe('double');
        expect(jugerLaSaisie(25, 13)).toBe('reussie');
        expect(direLaSaisie('maintenir', 'double', false, 'Dame Tamura', 'le brigand', 5)).toMatch(/dégâts de Rixe \(5\), sans armure/);
    });

    it('Désarmer sur un critique projette l’arme hors d’atteinte', () => {
        expect(direLaSaisie('desarmer', 'reussie', true, 'A', 'B', 3)).toMatch(/hors d’atteinte/);
        expect(direLaSaisie('desarmer', 'reussie', false, 'A', 'B', 3)).toMatch(/à ses pieds/);
    });

    it('une prise maintenue le dit, Saisir l’arme non', () => {
        expect(direLaSaisie('soulever', 'reussie', false, 'A', 'B', 3)).toMatch(/Prise maintenue/);
        expect(direLaSaisie('saisirArme', 'reussie', false, 'A', 'B', 3)).not.toMatch(/Prise maintenue/);
    });
});

describe('les dégâts de chute (p. 146)', () => {
    it('Plaquer un cavalier : 1D6 ; à pied, rien', () => {
        expect(desDeChute('plaquer', true)).toBe(1);
        expect(desDeChute('plaquer', false)).toBe(0);
    });
    it('Jeter à terre : 1D6 à pied, 2D6 monté', () => {
        expect(desDeChute('jeter', false)).toBe(1);
        expect(desDeChute('jeter', true)).toBe(2);
        expect(desDeChute('maintenir', true)).toBe(0);
    });
});

describe('Se libérer (p. 147)', () => {
    it('les dés doivent dépasser la FOR de qui tient', () => {
        expect(seLibere(14, 13)).toBe(true);
        expect(seLibere(13, 13)).toBe(false);
    });
});

describe('Percuter (p. 146)', () => {
    it('la chute se juge sur les dés lancés, la blessure sur les dégâts de Rixe moins l’armure', () => {
        const p = calculerLaPercussion({ lances: [6, 5, 4, 3], tai: 15, rixe: 5, armure: 2, bouclier: 0 });
        expect(p.total).toBe(18);
        expect(p.chute).toBe('ensemble');
        expect(p.net).toBe(3);
    });
    it('au-delà du double de la TAI, la cible seule tombe ; sous la TAI, personne', () => {
        expect(calculerLaPercussion({ lances: [6, 6, 6, 6, 6, 2], tai: 15, rixe: 5, armure: 10, bouclier: 0 }).chute).toBe('cible');
        expect(calculerLaPercussion({ lances: [3, 3], tai: 15, rixe: 5, armure: 10, bouclier: 0 })).toMatchObject({ chute: 'rien', net: 0 });
    });
});
