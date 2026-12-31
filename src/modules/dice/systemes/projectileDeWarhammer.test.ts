import { describe, expect, it } from 'vitest';
import { direLeProjectile, estUnSortDeContact, lireLeProjectile } from './projectileDeWarhammer';

/** T11 (C21) — les Dégâts lus dans les « Effets » d'un Sort. Les phrases sont celles du livre, p. 240-257. */
describe('lireLeProjectile', () => {
    const lu = (degats: number | null, ignoreArmure = false, ignoreEndurance = false) => ({ degats, ignoreArmure, ignoreEndurance });
    it.each([
        ['Projectile magique, Dégâts +4', lu(4)],
        ['Dégâts +4', lu(4)],
        ['Projectile magique, degats : +10', lu(10)],
        ['Il s’agit d’un Projectile magique avec Dégât +0.', lu(0)],
        ['Il s’agit d’un Projectile magique de +3 Dégâts qui cible quiconque se trouve dans la Zone d’Effet.', lu(3)],
        ['Projectile magique avec Dégâts +10 qui ignore les PA et inflige +2 États Enflammé. Autour, +5 Dégâts.', lu(10, true)],
        ['Projectile magique avec Dégâts +6 qui ignore le Bonus d’Endurance et les PA.', lu(6, true, true)],
        ['Projectile magique, Dégâts +10, ignorant les PA des armures en métal', lu(10)],
        // Pas de nombre : David le saisit, GM-OS ne prend pas celui de l'amélioration.
        ['Projectile magique avec des Dégâts équivalents à votre Bonus d’Endurance ; + 2 Dégâts par tranche de +2 DR', lu(null)],
        ['Projectile magique, avec une valeur de Dégâts égale à votre Bonus de Force Mentale', lu(null)],
        ['Projectile magique, 1d10+6 Dégâts', lu(null)],
        ['Projectile magique, Dégâts 1d10+6', lu(null)],
    ])('%s', (texte, attendu) => expect(lireLeProjectile(texte)).toEqual(attendu));

    it.each([undefined, '', '+1 État Assourdi', 'L’arme possède Dégâts +6 et l’Atout Percutante', 'Une épée : Dégâts +6',
        'Tous les projectiles de matière organique sont détruits, n’infligeant aucun Dégât'])('pas un Projectile : %s', texte => expect(lireLeProjectile(texte)).toBeNull());
});

it('« Contact » et « Toucher » demandent de toucher la cible (p. 236, 240, 255)', () => {
    expect(['Contact', 'toucher', '45 mètres', 'Vous', undefined].map(portee => estUnSortDeContact({ portee }))).toEqual([true, true, false, false, false]);
});

it('au journal : Dégâts du Sort + Bonus de Force Mentale + DR, et la zone du dé inversé (C21)', () => {
    expect(direLeProjectile({ degats: 4, bonusFM: 4, dr: 6, de: 13, contact: false })).toBe('14 Dégâts, bras droit (31)');
    expect(direLeProjectile({ degats: 4, bonusFM: 4, dr: 6, de: 13, contact: true })).toBe('14 Dégâts, zone au Corps à corps (Bagarre)');
});
