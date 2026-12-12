import { describe, expect, it } from 'vitest';
import {
    avecLEchelle,
    cleDeLaCarte,
    echelleALaMain,
    echelleDeLaCarte,
    echelleSansValeur,
    fusionnerLesRegistres,
    graineDuRegistre,
    lireLeRegistre,
} from './registreDesEchelles';
import { echelleDUnAncienPreset, type EchelleDeCarte } from './echelle';

const calee: EchelleDeCarte = {
    caseEnPixels: 72,
    decalage: { x: 3, y: 4 },
    valeurDUneCase: 1.5,
    unite: 'm',
    provenance: { taille: 'grille-reperee', valeur: 'calee' },
    acceptee: true,
};

describe('cleDeLaCarte', () => {
    it('garde une adresse ordinaire telle quelle, comme le brouillard', () => {
        expect(cleDeLaCarte('media://cartes/taverne.jpg')).toBe('media://cartes/taverne.jpg');
    });

    it('réduit une adresse démesurée (image en « data: ») à une empreinte stable', () => {
        const longue = `data:image/png;base64,${'A'.repeat(5000)}`;
        const cle = cleDeLaCarte(longue);
        expect(cle.length).toBeLessThan(64);
        expect(cle.startsWith('empreinte:')).toBe(true);
        expect(cleDeLaCarte(longue)).toBe(cle);
        expect(cleDeLaCarte(`${longue}B`)).not.toBe(cle);
    });
});

describe('lireLeRegistre', () => {
    it('garde les échelles lisibles et écarte le reste', () => {
        const lu = lireLeRegistre({
            'a.jpg': calee,
            'b.jpg': { caseEnPixels: 'grand' },
            'c.jpg': null,
            'd.jpg': { caseEnPixels: 40 },
        });
        expect(Object.keys(lu).sort()).toEqual(['a.jpg', 'd.jpg']);
        expect(lu['a.jpg']).toEqual(calee);
        expect(lu['d.jpg'].caseEnPixels).toBe(40);
    });

    it('rend un registre vide pour ce qui n’en est pas un', () => {
        expect(lireLeRegistre(undefined)).toEqual({});
        expect(lireLeRegistre([calee])).toEqual({});
        expect(lireLeRegistre('registre')).toEqual({});
    });
});

describe('echelleDeLaCarte et avecLEchelle', () => {
    it('range et retrouve une échelle par l’adresse de la carte, sans toucher au registre d’avant', () => {
        const avant = {};
        const apres = avecLEchelle(avant, 'a.jpg', calee);
        expect(avant).toEqual({});
        expect(echelleDeLaCarte(apres, 'a.jpg')).toEqual(calee);
        expect(echelleDeLaCarte(apres, 'b.jpg')).toBeNull();
        expect(echelleDeLaCarte(apres, null)).toBeNull();
    });

    it('passe par l’empreinte pour une adresse démesurée', () => {
        const longue = `data:image/png;base64,${'Z'.repeat(3000)}`;
        const registre = avecLEchelle({}, longue, calee);
        expect(Object.keys(registre)[0].startsWith('empreinte:')).toBe(true);
        expect(echelleDeLaCarte(registre, longue)).toEqual(calee);
    });
});

describe('echelleALaMain et echelleSansValeur', () => {
    it('une taille réglée au curseur garde la valeur déjà connue', () => {
        expect(echelleALaMain(80, calee)).toEqual({
            ...calee,
            caseEnPixels: 80,
            provenance: { taille: 'a-la-main', valeur: 'calee' },
            acceptee: true,
        });
    });

    it('une taille réglée sur une carte jamais vue a une valeur inconnue', () => {
        expect(echelleALaMain(64, null)).toEqual({
            caseEnPixels: 64,
            decalage: { x: 0, y: 0 },
            valeurDUneCase: null,
            unite: 'm',
            provenance: { taille: 'a-la-main', valeur: 'inconnue' },
            acceptee: true,
        });
    });

    it('« carte sans échelle » sur un ancien preset : la taille devient « à la main » (T12)', () => {
        expect(echelleSansValeur(50, echelleDUnAncienPreset(64))).toMatchObject({
            caseEnPixels: 64, valeurDUneCase: null, provenance: { taille: 'a-la-main', valeur: 'inconnue' },
        });
    });

    it('« carte sans échelle » garde la grille et oublie la valeur', () => {
        expect(echelleSansValeur(72, calee)).toEqual({
            ...calee,
            valeurDUneCase: null,
            provenance: { taille: 'grille-reperee', valeur: 'inconnue' },
            acceptee: true,
        });
        expect(echelleSansValeur(50, null)).toMatchObject({
            caseEnPixels: 50,
            valeurDUneCase: null,
            provenance: { taille: 'a-la-main', valeur: 'inconnue' },
            acceptee: true,
        });
    });
});

describe('graineDuRegistre — ce qui existait avant les échelles', () => {
    it('donne à la carte en cours et à chaque preset leur taille de grille, valeur inconnue', () => {
        const registre = graineDuRegistre({
            mapUrl: 'en-cours.jpg',
            gridSize: 70,
            mapPresets: [
                { mapUrl: 'crypte.jpg', gridSize: 55 },
                { mapUrl: 'en-cours.jpg', gridSize: 40 },
                { mapUrl: null, gridSize: 90 },
                { mapUrl: 'abime.jpg', gridSize: 0 },
            ],
        });
        expect(registre).toEqual({
            // La carte en cours l'emporte : c'est la dernière taille que David a réglée.
            'en-cours.jpg': echelleDUnAncienPreset(70),
            'crypte.jpg': echelleDUnAncienPreset(55),
        });
    });

    it('reprend l’échelle d’un preset qui en porte une', () => {
        const registre = graineDuRegistre({
            mapUrl: null,
            gridSize: 50,
            mapPresets: [{ mapUrl: 'crypte.jpg', gridSize: 72, echelle: calee }],
        });
        expect(registre['crypte.jpg']).toEqual(calee);
    });

    it('ne plante pas sur un état ancien incomplet', () => {
        expect(graineDuRegistre({})).toEqual({});
        expect(graineDuRegistre({ mapUrl: 'a.jpg' })).toEqual({});
        expect(graineDuRegistre({ mapPresets: 'rien' as never })).toEqual({});
    });
});

describe('fusionnerLesRegistres — une restauration', () => {
    it('l’échelle restaurée remplace celle de la même carte, les autres restent', () => {
        const actuel = { 'a.jpg': echelleDUnAncienPreset(50), 'b.jpg': calee };
        const restaure = { 'a.jpg': calee, 'c.jpg': calee, 'd.jpg': { pas: 'une échelle' } };
        expect(fusionnerLesRegistres(actuel, restaure)).toEqual({
            'a.jpg': calee,
            'b.jpg': calee,
            'c.jpg': calee,
        });
    });

    it('un registre restauré vide ou illisible ne vide rien', () => {
        const actuel = { 'a.jpg': calee };
        expect(fusionnerLesRegistres(actuel, {})).toEqual(actuel);
        expect(fusionnerLesRegistres(actuel, undefined)).toEqual(actuel);
    });
});
