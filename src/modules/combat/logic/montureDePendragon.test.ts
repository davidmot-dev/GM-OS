import { describe, expect, it } from 'vitest';
import { chuteControlee, coupALaMonture, degatsNormauxDuCheval, direLeControle, plafondDEquitation, rappelDuChevalQuiTombe } from './montureDePendragon';

// Les chevaux de Pendragon (02/12/2026, « passe aux chevaux ») — Livre du joueur, p. 139-151, 180-183.

describe('la limite d’Équitation (p. 149)', () => {
    it('Sire Évrain : Épée 17, Équitation 15 — à cheval, son Épée vaut 15', () => {
        expect(plafondDEquitation('skills_sword_value', 17, 15)).toBe(15);
    });
    it('une arme sous l’Équitation, l’Équitation elle-même ou un trait ne changent pas ; sans Équitation lue, rien', () => {
        expect(plafondDEquitation('skills_sword_value', 12, 15)).toBe(12);
        expect(plafondDEquitation('skills_horsemanship_value', 17, 15)).toBe(17);
        expect(plafondDEquitation('traits_valorous', 17, 15)).toBe(17);
        expect(plafondDEquitation('skills_sword_value', 17, null)).toBe(17);
    });
});

describe('les dégâts normaux du cheval (table 10.2, p. 183)', () => {
    it('se déduisent des dégâts de charge : hobby 4D6 → 2D6, destriers 5D6 ou 6D6 → 3D6, cheval féerique 7D6 → 4D6', () => {
        expect(degatsNormauxDuCheval({ horses_war_damage: 4 }).des).toBe(2);
        expect(degatsNormauxDuCheval({ horses_war_damage: 5 }).des).toBe(3);
        expect(degatsNormauxDuCheval({ horses_war_damage: 6 }).des).toBe(3);
        expect(degatsNormauxDuCheval({ horses_war_damage: 7 }).des).toBe(4);
        expect(degatsNormauxDuCheval({}).des).toBe(0);
    });
});

describe('Contrôler sa monture (p. 139)', () => {
    it('dit ce que le test permet ce tour', () => {
        expect(direLeControle('critique')).toMatch(/reste du combat/);
        expect(direLeControle('succes')).toMatch(/une autre action est possible/);
        expect(direLeControle('echec')).toMatch(/aucune autre action/);
        expect(direLeControle('echec-critique')).toMatch(/désarçonné.*Chute contrôlée/);
    });
});

describe('la Chute contrôlée (table 7.4, p. 151)', () => {
    it('critique : rien, armes gardées ; succès : rien, armes lâchées ; échec : 1D6 ; échec critique : 2D6', () => {
        expect(chuteControlee('critique')).toMatchObject({ des: 0, armesLachees: false });
        expect(chuteControlee('succes')).toMatchObject({ des: 0, armesLachees: true });
        expect(chuteControlee('echec')).toMatchObject({ des: 1, armesLachees: true });
        expect(chuteControlee('echec-critique')).toMatchObject({ des: 2, armesLachees: true });
        expect(chuteControlee('echec-critique').texte).toMatch(/s’effondre sur lui/);
    });
});

describe('le cheval qui tombe (p. 150)', () => {
    it('au-delà de la TAI du cheval, il teste sa DEX ; en deçà, rien', () => {
        const cavalier = { horses_war_size: 40, horses_war_dexterity: 13 };
        expect(rappelDuChevalQuiTombe(41, cavalier)).toMatch(/TAI du cheval \(40\).*DEX \(13\)/);
        expect(rappelDuChevalQuiTombe(40, cavalier)).toBe('');
        expect(rappelDuChevalQuiTombe(60, {})).toBe('');
    });
});

describe('la lance plantée dans la monture (p. 142)', () => {
    it('l’armure du cheval se retire ; le cheval tué, le reste passe au cavalier, moins son armure', () => {
        expect(coupALaMonture({ base: 72, armureCheval: 5, pvCheval: 55, armureCavalier: 10 })).toEqual({ netCheval: 67, tue: true, surplus: 12, netCavalier: 2 });
    });
    it('le cheval survit : rien ne passe au cavalier', () => {
        expect(coupALaMonture({ base: 40, armureCheval: 5, pvCheval: 55, armureCavalier: 10 })).toEqual({ netCheval: 35, tue: false, surplus: 0, netCavalier: 0 });
    });
});
