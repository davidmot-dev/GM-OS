import { describe, expect, it } from 'vitest';
import { blesserLeDestrier, destrierSuivi, DESTRIER_PERDUS, DESTRIER_CALME, lireLeDestrier, localiserLeProjectile } from './destrierDePendragon';

// Les points de vie du destrier (02/12/2026) — Livre du joueur p. 152, 181.
const DESTRIER = { horses_war_hp: 55, horses_war_constitution: 15, horses_war_armour: 5 };

describe('le destrier blessé (p. 181)', () => {
    it('les points s’ajoutent ; 5 dans le même round font contrôler le cheval au tour suivant, à −(points perdus)', () => {
        const un = blesserLeDestrier(lireLeDestrier(DESTRIER), 3, 2);
        expect(un).toMatchObject({ restants: 52, aControler: false });
        const deux = blesserLeDestrier(lireLeDestrier({ ...DESTRIER, ...un.maj }), 2, 2);
        expect(deux).toMatchObject({ restants: 50, aControler: true });
        expect(deux.texte).toMatch(/teste l’Équitation à −5/);
    });

    it('un nouveau round repart de zéro pour la règle des 5 points, pas pour le total', () => {
        const un = blesserLeDestrier(lireLeDestrier(DESTRIER), 4, 1);
        const deux = blesserLeDestrier(lireLeDestrier({ ...DESTRIER, ...un.maj }), 4, 2);
        expect(deux).toMatchObject({ aControler: false, restants: 47 });
        expect(deux.maj[DESTRIER_PERDUS]).toBe(8);
    });

    it('un coup au moins égal à sa CON : blessure majeure ; à zéro, il s’effondre ; toute blessure le rend nerveux', () => {
        expect(blesserLeDestrier(lireLeDestrier(DESTRIER), 15, 1).majeure).toBe(true);
        expect(blesserLeDestrier(lireLeDestrier({ ...DESTRIER, [DESTRIER_PERDUS]: 50 }), 6, 1)).toMatchObject({ mort: true, restants: -1 });
        expect(blesserLeDestrier(lireLeDestrier({ ...DESTRIER, [DESTRIER_CALME]: true }), 1, 1).maj[DESTRIER_CALME]).toBe(false);
    });

    it('suivi quand la fiche a un total, ou des points perdus', () => {
        expect(destrierSuivi(DESTRIER)).toBe(true);
        expect(destrierSuivi({})).toBe(false);
        expect(destrierSuivi({ [DESTRIER_PERDUS]: 3 })).toBe(true);
    });
});

describe('le projectile sur une cible montée (p. 152)', () => {
    it('1 à 4 : le cheval ; 5 ou 6 : le cavalier', () => {
        expect([1, 2, 3, 4, 5, 6].map(localiserLeProjectile)).toEqual(['cheval', 'cheval', 'cheval', 'cheval', 'cavalier', 'cavalier']);
    });
});
