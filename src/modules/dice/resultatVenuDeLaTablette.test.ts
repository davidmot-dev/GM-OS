import { describe, it, expect } from 'vitest';
import { lireLeResultatDeLaTablette } from './resultatVenuDeLaTablette';

/**
 * **Ce qui vient du réseau se relit champ par champ** (2026-09-30). Le meneur
 * croit le résultat d'un joueur, pas la forme de son message.
 */
describe('un résultat venu de la tablette', () => {
    const BON = {
        characterId: 'p1', titre: 'Combat + Devoir', totalDisplay: '2 Succès',
        total: 2, modifier: 0, successes: 2, tagSuccess: true, degre: 'reussite-normale',
        rolls: [{ val: 3, sides: 20 }, { val: 17, sides: 20, isDropped: true, displayStr: '(17)' }],
    };

    it('garde ce que l’écran sait afficher', () => {
        const lu = lireLeResultatDeLaTablette(BON)!;
        expect(lu.characterId).toBe('p1');
        expect(lu.titre).toBe('Combat + Devoir');
        expect(lu.resultat).toEqual({
            total: 2, modifier: 0, totalDisplay: '2 Succès', successes: 2, tagSuccess: true, degre: 'reussite-normale',
            rolls: [{ val: 3, sides: 20 }, { val: 17, sides: 20, isDropped: true, displayStr: '(17)' }],
        });
    });
    it('conserve les mots de Delta Green et rejette un libellé qui ne correspond pas au degré', () => {
        expect(lireLeResultatDeLaTablette({ ...BON, degre: 'echec-total', libelleDuDegre: 'Échec critique' })!.resultat.libelleDuDegre).toBe('Échec critique');
        expect(lireLeResultatDeLaTablette({ ...BON, degre: 'echec-total', libelleDuDegre: 'Réussite critique' })!.resultat.libelleDuDegre).toBeUndefined();
    });

    it('conserve les mots de Warhammer, du bon côté seulement (C23, 30/12/2026)', () => {
        expect(lireLeResultatDeLaTablette({ ...BON, degre: 'reussite-normale', libelleDuDegre: 'Succès Impressionnant' })!.resultat.libelleDuDegre).toBe('Succès Impressionnant');
        expect(lireLeResultatDeLaTablette({ ...BON, degre: 'echec-normal', libelleDuDegre: 'Succès Impressionnant' })!.resultat.libelleDuDegre).toBeUndefined();
    });

    it('jette ce qu’il n’attend pas', () => {
        const lu = lireLeResultatDeLaTablette({
            ...BON, degre: 'triomphe-absolu', total: 'beaucoup', pirate: true,
            rolls: [{ val: 3, cssClass: 'x', onclick: 'alert(1)' }, 'rien', null],
        })!;
        expect(lu.resultat.degre).toBeUndefined();
        expect(lu.resultat.total).toBe(0);
        expect(lu.resultat.rolls).toEqual([{ val: 3 }]);
        expect(lu.resultat).not.toHaveProperty('pirate');
    });

    it('borne les textes', () => {
        const lu = lireLeResultatDeLaTablette({ ...BON, titre: 'x'.repeat(500) })!;
        expect(lu.titre).toHaveLength(120);
    });

    it('refuse un message sans personnage, sans titre ou sans résultat', () => {
        expect(lireLeResultatDeLaTablette({ ...BON, characterId: '' })).toBe(null);
        expect(lireLeResultatDeLaTablette({ ...BON, titre: undefined })).toBe(null);
        expect(lireLeResultatDeLaTablette({ ...BON, totalDisplay: 42 })).toBe(null);
        expect(lireLeResultatDeLaTablette(null)).toBe(null);
    });
});

describe('la demande à laquelle le jet répond (T4, 11/11)', () => {
    const base = { characterId: 'p1', titre: 'Force', totalDisplay: '7' };
    it('se relit quand elle est là', () => {
        expect(lireLeResultatDeLaTablette({ ...base, demandeId: 'd1' })?.demandeId).toBe('d1');
    });
    it('est absente sinon, ou quand elle n’a pas la forme attendue', () => {
        expect(lireLeResultatDeLaTablette(base)).not.toHaveProperty('demandeId');
        expect(lireLeResultatDeLaTablette({ ...base, demandeId: 42 })).not.toHaveProperty('demandeId');
        expect(lireLeResultatDeLaTablette({ ...base, demandeId: '   ' })).not.toHaveProperty('demandeId');
    });
});
