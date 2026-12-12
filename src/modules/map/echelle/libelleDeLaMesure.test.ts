import { describe, expect, it } from 'vitest';
import i18n from '../../../i18n';
import { porteeEntre } from './porteeEntre';
import { libelleDeLaMesure } from './libelleDeLaMesure';
import { aimanterAuPion } from './regleDeMesure';
import type { EchelleDeCarte } from './echelle';
import type { TacticalConfig } from '../../../types/drivers';

/**
 * **Ce que dit la règle de mesure du meneur** — chantier « L'échelle des cartes et les
 * portées des pilotes », T14 (C10, avec C9 pour « environ » et C14 pour le jeu muet).
 */

const t = i18n.getFixedT('fr', 'modules');
const dire = (p: ReturnType<typeof porteeEntre>) => libelleDeLaMesure(p, t, 'fr').texte;

const echelle = (valeur: number | null, provenance: EchelleDeCarte['provenance']['valeur'] = 'calee'): EchelleDeCarte => ({
    caseEnPixels: 50, decalage: { x: 0, y: 0 }, valeurDUneCase: valeur, unite: 'm',
    provenance: { taille: 'calee', valeur: valeur === null ? 'inconnue' : provenance }, acceptee: true,
});

const bandes = (seuils: [number, number, number, number, number], extra: Partial<TacticalConfig> = {}): TacticalConfig => ({
    useTacticalAI: true,
    ranges: {
        contact: { label: 'Contact', maxUnits: seuils[0], modifier: 0 },
        courte: { label: 'Courte', maxUnits: seuils[1], modifier: 0 },
        moyenne: { label: 'Moyenne', maxUnits: seuils[2], modifier: -2 },
        longue: { label: 'Longue', maxUnits: seuils[3], modifier: -4 },
        extreme: { label: 'Extrême', maxUnits: seuils[4], modifier: -8 },
    },
    ...extra,
});
const COC = bandes([1, 15, 50, 100, 200], { mesure: 'distance', uniteDeDistance: 'm' });

const A = { x: 0, y: 0 };
// 1 case = 50 px = 1,5 m : 1 200 px = 24 cases = 36 m.
const B = { x: 1200, y: 0 };

describe('la règle dit la distance, la bande et son modificateur (C10)', () => {
    it('jeu en mètres, carte calée : « 36 m — Moyenne (−2) »', () => {
        expect(dire(porteeEntre(A, B, { echelle: echelle(1.5), gridSize: 50, tactical: COC }))).toBe('36 m — Moyenne (−2)');
    });

    it('valeur supposée (genre de la carte) : « environ 36 m » (C9)', () => {
        expect(dire(porteeEntre(A, B, { echelle: echelle(1.5, 'genre'), gridSize: 50, tactical: COC })))
            .toBe('environ 36 m — Moyenne (−2)');
    });

    it('un modificateur nul ou positif garde son signe', () => {
        expect(dire(porteeEntre(A, { x: 400, y: 0 }, { echelle: echelle(1.5), gridSize: 50, tactical: COC }))).toBe('12 m — Courte (0)');
        const bonus = bandes([1, 15, 50, 100, 200], { mesure: 'distance', uniteDeDistance: 'm' });
        bonus.ranges.courte.modifier = 1;
        expect(dire(porteeEntre(A, { x: 400, y: 0 }, { echelle: echelle(1.5), gridSize: 50, tactical: bonus }))).toBe('12 m — Courte (+1)');
    });

    it('les décimales s’écrivent à la française', () => {
        expect(dire(porteeEntre(A, { x: 70, y: 0 }, { echelle: echelle(1.5), gridSize: 50, tactical: COC }))).toBe('2,1 m — Courte (0)');
    });

    it('carte sans échelle : des cases, aucune portée', () => {
        expect(dire(porteeEntre(A, B, { echelle: echelle(null), gridSize: 50, tactical: COC })))
            .toBe('24 cases · carte sans échelle : aucune portée');
        expect(dire(porteeEntre(A, { x: 50, y: 0 }, { echelle: echelle(null), gridSize: 50, tactical: COC })))
            .toBe('1 case · carte sans échelle : aucune portée');
    });

    it('jeu à zones : la distance, et la bande se choisit au pupitre', () => {
        const alien = bandes([1, 2, 3, 4, 5], { mesure: 'zones' });
        expect(dire(porteeEntre(A, B, { echelle: echelle(1.5), gridSize: 50, tactical: alien })))
            .toBe('36 m · jeu à zones : la portée se choisit au pupitre');
    });

    it('jeu à portée d’arme : la portée dépend de l’arme, choisie au pupitre', () => {
        const brp = bandes([1, 1, 2, 4, 8], { mesure: 'arme', uniteDeDistance: 'm' });
        expect(dire(porteeEntre(A, B, { echelle: echelle(1.5), gridSize: 50, tactical: brp })))
            .toBe('36 m · la portée dépend de l’arme, choisie au pupitre');
    });

    it('jeu qui compte en pieds : la distance convertie', () => {
        const pieds = bandes([5, 30, 60, 120, 240], { mesure: 'distance', uniteDeDistance: 'pieds' });
        // 36 m = 118,1 pieds.
        expect(dire(porteeEntre(A, B, { echelle: echelle(1.5), gridSize: 50, tactical: pieds }))).toBe('118,1 pieds — Longue (−4)');
    });

    it('le jeu muet garde le calcul d’avant, et la règle le dit (C14)', () => {
        const muet = bandes([1, 5, 15, 30, 60]);
        expect(dire(porteeEntre(A, B, { echelle: echelle(1.5), gridSize: 50, tactical: muet })))
            .toBe('24 cases — Longue (−4) · ce jeu ne dit pas comment il compte');
    });

    it('les morceaux restent séparés pour l’affichage', () => {
        expect(libelleDeLaMesure(porteeEntre(A, B, { echelle: echelle(1.5, 'genre'), gridSize: 50, tactical: COC }), t, 'fr'))
            .toEqual({ distance: 'environ 36 m', bande: 'Moyenne (−2)', note: null, texte: 'environ 36 m — Moyenne (−2)' });
    });
});

describe('un bout de règle posé sur un pion s’aimante à son centre', () => {
    const pions = [{ x: 100, y: 100, size: 1 }, { x: 300, y: 100, size: 2 }];

    it('dans le pion : son centre ; hors de tout pion : le point tel quel', () => {
        expect(aimanterAuPion({ x: 110, y: 95 }, pions)).toEqual({ x: 100, y: 100 });
        expect(aimanterAuPion({ x: 200, y: 100 }, pions)).toEqual({ x: 200, y: 100 });
    });

    it('un grand pion aimante plus loin (taille 2 : 48 px)', () => {
        expect(aimanterAuPion({ x: 340, y: 100 }, pions)).toEqual({ x: 300, y: 100 });
        expect(aimanterAuPion({ x: 350, y: 100 }, pions)).toEqual({ x: 350, y: 100 });
    });
});
