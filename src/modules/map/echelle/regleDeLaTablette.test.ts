import { describe, expect, it } from 'vitest';
import i18n from '../../../i18n';
import type { TacticalConfig } from '../../../types/drivers';
import type { EchelleDeCarte } from './echelle';
import {
    AUCUN_TOUCHER, echelleDeLAtlas, mesureDeLaTablette, pointSurLImage, regleOfferte, toucherSuivant,
} from './regleDeLaTablette';

/**
 * **La règle de la tablette** — chantier « L'échelle des cartes et les portées des pilotes »,
 * T19 (C21) : deux points sur l'image d'une carte de l'Atlas, la distance et la bande du jeu
 * du personnage.
 */

const COC: TacticalConfig = {
    useTacticalAI: true, mesure: 'distance', uniteDeDistance: 'm',
    ranges: {
        contact: { label: 'Contact', maxUnits: 1, modifier: 0 },
        courte: { label: 'Courte', maxUnits: 15, modifier: 0 },
        moyenne: { label: 'Moyenne', maxUnits: 50, modifier: -2 },
        longue: { label: 'Longue', maxUnits: 100, modifier: -4 },
        extreme: { label: 'Extrême', maxUnits: 200, modifier: -8 },
    },
};
const calee: EchelleDeCarte = {
    caseEnPixels: 50, decalage: { x: 0, y: 0 }, valeurDUneCase: 1.5, unite: 'm',
    provenance: { taille: 'calee', valeur: 'calee' }, acceptee: true,
};
const sansValeur: EchelleDeCarte = { ...calee, valeurDUneCase: null, provenance: { taille: 'calee', valeur: 'inconnue' } };
const t = i18n.getFixedT('fr', 'modules');

describe('la règle est offerte seulement sur une carte qui a une échelle (C21)', () => {
    it('une carte calée : oui ; sans échelle : non', () => {
        expect(regleOfferte(calee, COC)).toBe(true);
        expect(regleOfferte(null, COC)).toBe(false);
    });

    it('une échelle sans valeur : non, sauf pour un jeu qui compte en cases', () => {
        expect(regleOfferte(sansValeur, COC)).toBe(false);
        expect(regleOfferte(sansValeur, { ...COC, uniteDeDistance: 'cases' })).toBe(true);
    });

    it('l’échelle arrivée du réseau est relue, et une échelle abîmée ne compte pas', () => {
        expect(echelleDeLAtlas({ echelle: calee })).toEqual(calee);
        expect(echelleDeLAtlas({ echelle: { caseEnPixels: 'beaucoup' } })).toBeNull();
        expect(echelleDeLAtlas({})).toBeNull();
        expect(echelleDeLAtlas(null)).toBeNull();
    });
});

describe('deux touchers, puis on recommence', () => {
    it('le premier pose A, le second B, le troisième repart de zéro', () => {
        const un = toucherSuivant(AUCUN_TOUCHER, { x: 1, y: 1 });
        expect(un).toEqual({ a: { x: 1, y: 1 }, b: null });
        const deux = toucherSuivant(un, { x: 5, y: 5 });
        expect(deux).toEqual({ a: { x: 1, y: 1 }, b: { x: 5, y: 5 } });
        expect(toucherSuivant(deux, { x: 9, y: 9 })).toEqual({ a: { x: 9, y: 9 }, b: null });
    });
});

describe('le point sous le doigt, en pixels de l’image réelle', () => {
    const affichee = { left: 100, top: 50, width: 800, height: 400 };
    const reelle = { largeur: 4000, hauteur: 2000 };

    it('une image affichée cinq fois plus petite : le point est ramené à sa taille réelle', () => {
        expect(pointSurLImage(500, 250, affichee, reelle)).toEqual({ x: 2000, y: 1000 });
        expect(pointSurLImage(100, 50, affichee, reelle)).toEqual({ x: 0, y: 0 });
    });

    it('hors de l’image, ou image pas encore chargée : aucun point', () => {
        expect(pointSurLImage(50, 250, affichee, reelle)).toBeNull();
        expect(pointSurLImage(500, 250, affichee, { largeur: 0, hauteur: 0 })).toBeNull();
    });
});

describe('ce que la règle affiche : la règle du meneur, dans le jeu du personnage', () => {
    it('1 200 px sur une carte à 1,5 m la case : « 36 m — Moyenne (−2) »', () => {
        const m = mesureDeLaTablette({ a: { x: 0, y: 0 }, b: { x: 1200, y: 0 } }, calee, COC, t, 'fr');
        expect(m?.texte).toBe('36 m — Moyenne (−2)');
    });

    it('une échelle supposée : « environ »', () => {
        const suppose = { ...calee, provenance: { taille: 'grille-reperee' as const, valeur: 'genre' as const } };
        expect(mesureDeLaTablette({ a: { x: 0, y: 0 }, b: { x: 1200, y: 0 } }, suppose, COC, t, 'fr')?.distance).toBe('environ 36 m');
    });

    it('un seul point, ou deux fois le même : rien à dire', () => {
        expect(mesureDeLaTablette({ a: { x: 0, y: 0 }, b: null }, calee, COC, t, 'fr')).toBeNull();
        expect(mesureDeLaTablette({ a: { x: 3, y: 3 }, b: { x: 3, y: 3 } }, calee, COC, t, 'fr')).toBeNull();
    });
});
