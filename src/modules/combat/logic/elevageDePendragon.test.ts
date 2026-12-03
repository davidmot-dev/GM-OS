import { describe, expect, it } from 'vitest';
import {
    etapeDeLAge, familleDuCheval, familleDuType, gloireDesRobes, heriterLaPersonnalite, lireLElevage, lireLaPersonnalite, ROBES, TABLE_10_5,
    tirerLaPersonnalite, TOURS, typeDuPoulainRefuse,
} from './elevageDePendragon';
import { typeDeCheval } from './ecurieDePendragon';

// L'élevage de Pendragon (03/12/2026, § 312) — Livre du joueur p. 184-187.
const suite = (...des: number[]) => { let i = 0; return () => { const d = des[i++]; if (d === undefined) throw new Error('Dé de trop.'); return d; }; };

describe('la personnalité (table 10.5, p. 186-187)', () => {
    it('vingt traits ; 1D3 tirages au 1D20, distincts (un doublon se relance)', () => {
        expect(TABLE_10_5).toHaveLength(20);
        expect(tirerLaPersonnalite(suite(3, 1, 1, 12, 20))).toEqual(['Loyal', 'Courageux', 'Rebelle']);
        expect(tirerLaPersonnalite(suite(1, 9))).toEqual(['Marqué par les fées']);
    });
    it('un poulain hérite de chaque trait d’un parent sur 1D6 de 1 à 3 ; un trait commun ne se tire qu’une fois', () => {
        const r = heriterLaPersonnalite([['Loyal', 'Courageux'], ['Courageux', 'Têtu']], suite(3, 4, 1));
        expect(r.traits).toEqual(['Loyal', 'Têtu']);
        expect(r.jets.map(j => j.trait)).toEqual(['Loyal', 'Courageux', 'Têtu']);
    });
    it('la fiche garde les traits séparés par « ; »', () => {
        expect(lireLaPersonnalite('Loyal ; Courageux')).toEqual(['Loyal', 'Courageux']);
        expect(lireLaPersonnalite('')).toEqual([]);
    });
});

describe('les robes et leur Gloire passive (p. 185-186)', () => {
    it('huit robes ; blanc 50, gris 25, alezan 15, palomino 5', () => {
        expect(ROBES).toHaveLength(8);
        expect(ROBES.filter(r => r.gloire).map(r => [r.nom, r.gloire])).toEqual([['Alezan', 15], ['Blanc', 50], ['Gris', 25], ['Palomino', 5]]);
    });
    it('une fois par couleur : un alezan et deux palominos font 20', () => {
        expect(gloireDesRobes(['Alezan', 'Palomino', 'palomino', 'Bai', '']).total).toBe(20);
    });
});

describe('l’âge et le dressage (p. 184)', () => {
    it('3 ans : léger ; 4 : complet ; 5 : monte ; 6 : combat ; 8 : sommet ; 15 : déclin ; 20 : retraite', () => {
        expect([0, 3, 4, 5, 6, 8, 15, 20].map(etapeDeLAge)).toEqual([
            'trop jeune pour le dressage', 'dressage léger', 'mature : dressage complet', 'prêt pour la monte (un an de dressage)',
            'sûr au combat (deux ans de dressage)', 'à son sommet (vers 8 ans)', 'en déclin (vers 15 ans)', 'exempté de travaux lourds (20 ans)',
        ]);
        expect(etapeDeLAge(null)).toBe('âge inconnu');
    });
    it('six tours de dressage unique (p. 185)', () => { expect(TOURS).toHaveLength(6); });
});

describe('qui engendre quoi (p. 184)', () => {
    it('familles : destriers (chevaux de combat), chevaux à l’amble, autres ; le destrier de la fiche est de combat', () => {
        expect(familleDuType(typeDeCheval('Destrier'))).toBe('destrier');
        expect(familleDuType(typeDeCheval('Coursier'))).toBe('amble');
        expect(familleDuType(typeDeCheval('Roncin'))).toBe('autre');
        expect(familleDuCheval({ type: null, entraine: true })).toBe('destrier');
    });
    it('un destrier ne naît que de deux destriers ; un cheval à l’amble, que de deux chevaux à l’amble', () => {
        expect(typeDuPoulainRefuse('Destrier, normal', ['destrier', 'destrier'])).toBeNull();
        expect(typeDuPoulainRefuse('Destrier, normal', ['destrier', 'autre'])).toMatch(/que par des destriers/);
        expect(typeDuPoulainRefuse('Genet', ['amble', 'autre'])).toMatch(/amble/);
        expect(typeDuPoulainRefuse('Roncin, normal', ['destrier', 'autre'])).toBeNull();
        expect(typeDuPoulainRefuse('Licorne', [])).toMatch(/inconnu/);
    });
});

describe('ce que la fiche dit de l’élevage d’un cheval', () => {
    it('robe, âge et étape, personnalité, tours', () => {
        expect(lireLElevage({ destrier_robe: 'gris', destrier_age: 9, destrier_personnalite: 'Loyal ; Têtu', destrier_tours: 'Danse ; Rien' }, 'war'))
            .toEqual({ robe: 'Gris', age: 9, etape: 'à son sommet (vers 8 ans)', personnalite: ['Loyal', 'Têtu'], tours: ['Danse'] });
        expect(lireLElevage({}, 'best')).toMatchObject({ robe: '', age: null, etape: 'âge inconnu' });
    });
});
