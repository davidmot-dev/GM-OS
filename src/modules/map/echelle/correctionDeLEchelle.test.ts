import { describe, expect, it } from 'vitest';
import { echelleDUnAncienPreset, type EchelleDeCarte } from './echelle';
import { doitProposer, echelleCalee, echelleCorrigee, propositionPourLaCarte } from './correctionDeLEchelle';
import type { GrilleReperee } from './grilleDeLImage';

/**
 * **Le panneau « Échelle » de Map-OS, sans écran** — chantier « L'échelle des cartes et les
 * portées des pilotes », T12 (C3, C5, C6).
 */

const reperee: EchelleDeCarte = {
    caseEnPixels: 70,
    decalage: { x: 12, y: 0 },
    valeurDUneCase: 1.5,
    unite: 'm',
    provenance: { taille: 'grille-reperee', valeur: 'genre' },
    acceptee: false,
};

describe('corriger au pixel (C6)', () => {
    it('une taille tapée est prise au pixel près, et devient « à la main »', () => {
        expect(echelleCorrigee(reperee, { caseEnPixels: 71 })).toEqual({
            ...reperee,
            caseEnPixels: 71,
            provenance: { taille: 'a-la-main', valeur: 'genre' },
            acceptee: true,
        });
    });

    it('une taille non entière se garde (largeur ÷ cases du nom)', () => {
        expect(echelleCorrigee(reperee, { caseEnPixels: 70.5 })?.caseEnPixels).toBe(70.5);
    });

    it('une taille nulle, négative ou illisible ne corrige rien', () => {
        expect(echelleCorrigee(reperee, { caseEnPixels: 0 })).toBeNull();
        expect(echelleCorrigee(reperee, { caseEnPixels: -3 })).toBeNull();
        expect(echelleCorrigee(reperee, { caseEnPixels: Number.NaN })).toBeNull();
    });

    it('le décalage se replie dans une case : −1 revient de l’autre côté', () => {
        expect(echelleCorrigee(reperee, { decalage: { x: -1 } })?.decalage).toEqual({ x: 69, y: 0 });
        expect(echelleCorrigee(reperee, { decalage: { y: 75 } })?.decalage).toEqual({ x: 12, y: 5 });
        expect(echelleCorrigee(reperee, { decalage: { x: 3 } })?.provenance.taille).toBe('a-la-main');
    });

    it('le décalage se replie aussi quand la taille rétrécit', () => {
        expect(echelleCorrigee(reperee, { caseEnPixels: 10 })?.decalage).toEqual({ x: 2, y: 0 });
    });

    it('une valeur tapée n’est plus supposée ; la taille garde sa provenance', () => {
        expect(echelleCorrigee(reperee, { valeurDUneCase: 2 })).toEqual({
            ...reperee,
            valeurDUneCase: 2,
            provenance: { taille: 'grille-reperee', valeur: 'a-la-main' },
            acceptee: true,
        });
    });

    it('changer l’unité d’une valeur connue est une décision du meneur', () => {
        expect(echelleCorrigee(reperee, { unite: 'pieds' })).toMatchObject({
            valeurDUneCase: 1.5, unite: 'pieds', provenance: { valeur: 'a-la-main' },
        });
    });

    it('une valeur vidée devient inconnue ; une valeur nulle ou négative ne corrige rien', () => {
        expect(echelleCorrigee(reperee, { valeurDUneCase: null })).toMatchObject({
            valeurDUneCase: null, provenance: { valeur: 'inconnue' },
        });
        expect(echelleCorrigee(reperee, { valeurDUneCase: 0 })).toBeNull();
        expect(echelleCorrigee(reperee, { valeurDUneCase: -1 })).toBeNull();
    });

    it('l’unité d’une valeur inconnue ne la rend pas connue', () => {
        const sans = { ...reperee, valeurDUneCase: null, provenance: { taille: 'a-la-main' as const, valeur: 'inconnue' as const } };
        expect(echelleCorrigee(sans, { unite: 'km' })).toMatchObject({ valeurDUneCase: null, unite: 'km', provenance: { valeur: 'inconnue' } });
    });
});

describe('caler par un trait (C3)', () => {
    it('un trait de 350 px long de 7,5 m sur des cases de 70 px : 1 case = 1,5 m, calée', () => {
        expect(echelleCalee(reperee, { longueurEnPixels: 350, longueurReelle: 7.5, unite: 'm' })).toEqual({
            ...reperee,
            valeurDUneCase: 1.5,
            unite: 'm',
            provenance: { taille: 'grille-reperee', valeur: 'calee' },
            acceptee: true,
        });
    });

    it('l’unité du trait devient celle de la carte', () => {
        expect(echelleCalee(reperee, { longueurEnPixels: 700, longueurReelle: 50, unite: 'pieds' }))
            .toMatchObject({ valeurDUneCase: 5, unite: 'pieds' });
    });

    it('un trait nul ou une longueur vide ne calent rien', () => {
        expect(echelleCalee(reperee, { longueurEnPixels: 0, longueurReelle: 7.5, unite: 'm' })).toBeNull();
        expect(echelleCalee(reperee, { longueurEnPixels: 350, longueurReelle: 0, unite: 'm' })).toBeNull();
        expect(echelleCalee(reperee, { longueurEnPixels: 350, longueurReelle: Number.NaN, unite: 'm' })).toBeNull();
    });
});

describe('quand proposer (C5)', () => {
    it('une carte jamais vue, ou une échelle d’ancien preset jamais revue, reçoit une proposition', () => {
        expect(doitProposer(null)).toBe(true);
        expect(doitProposer(echelleDUnAncienPreset(50))).toBe(true);
    });

    it('ce que le meneur a décidé ne se repropose pas, « sans échelle » compris', () => {
        expect(doitProposer({ ...reperee, acceptee: true })).toBe(false);
        expect(doitProposer({
            ...echelleDUnAncienPreset(50), provenance: { taille: 'a-la-main', valeur: 'inconnue' },
        })).toBe(false);
    });
});

describe('la proposition d’une carte', () => {
    const grille: GrilleReperee = { caseEnPixels: 70, decalage: { x: 12, y: 0 }, confiance: 0.8 };

    it('nom du fichier et genre de l’Atlas : 2100 ÷ 30 = 70 px, 1,5 m supposé', () => {
        expect(propositionPourLaCarte({
            existante: null, nom: 'taverne_30x20', largeur: 2100, hauteur: 1400, grille: null, genre: 'battlemap',
        })).toEqual({
            caseEnPixels: 70,
            decalage: { x: 0, y: 0 },
            valeurDUneCase: 1.5,
            unite: 'm',
            provenance: { taille: 'nom-du-fichier', valeur: 'genre' },
            acceptee: false,
        });
    });

    it('la grille repérée seule donne taille et décalage, valeur inconnue', () => {
        expect(propositionPourLaCarte({
            existante: null, nom: 'station', largeur: 1400, hauteur: 900, grille, genre: null,
        })).toMatchObject({
            caseEnPixels: 70, decalage: { x: 12, y: 0 }, valeurDUneCase: null,
            provenance: { taille: 'grille-reperee', valeur: 'inconnue' },
        });
    });

    it('rien à dire : pas de proposition', () => {
        expect(propositionPourLaCarte({
            existante: null, nom: 'station', largeur: 1400, hauteur: 900, grille: null, genre: 'battlemap',
        })).toBeNull();
    });

    it('une échelle décidée par le meneur ne reçoit aucune proposition', () => {
        expect(propositionPourLaCarte({
            existante: { ...reperee, acceptee: true }, nom: 'taverne_30x20', largeur: 2100, hauteur: 1400, grille, genre: 'city',
        })).toBeNull();
    });

    it('un ancien preset que rien ne vient changer ne reçoit aucune proposition', () => {
        expect(propositionPourLaCarte({
            existante: echelleDUnAncienPreset(50), nom: 'station', largeur: 1400, hauteur: 900, grille: null, genre: null,
        })).toBeNull();
    });

    it('un ancien preset sur une grille repérée reçoit la grille', () => {
        expect(propositionPourLaCarte({
            existante: echelleDUnAncienPreset(50), nom: 'station', largeur: 1400, hauteur: 900, grille, genre: 'dungeon',
        })).toMatchObject({ caseEnPixels: 70, valeurDUneCase: 1.5, provenance: { taille: 'grille-reperee', valeur: 'genre' } });
    });
});
