import { describe, it, expect } from 'vitest';
import {
    lireUniteDuJeu,
    convertir,
    distanceEntre,
    calerParUnTrait,
    valeurEstSupposee,
    echelleDUnAncienPreset,
    lireEchelle,
    type EchelleDeCarte,
} from './echelle';

/** Une carte de combat ordinaire : 70 px la case, 1,5 m la case, calée par David. */
const combat: EchelleDeCarte = {
    caseEnPixels: 70,
    decalage: { x: 12, y: 0 },
    valeurDUneCase: 1.5,
    unite: 'm',
    provenance: { taille: 'grille-reperee', valeur: 'calee' },
    acceptee: true,
};

describe("L'unité que le pilote écrit", () => {
    it('reconnaît les mots des pilotes de David, accents et pluriels compris', () => {
        expect(lireUniteDuJeu('mètres')).toBe('m');
        expect(lireUniteDuJeu('Metres')).toBe('m');
        expect(lireUniteDuJeu('m')).toBe('m');
        expect(lireUniteDuJeu('kilomètres')).toBe('km');
        expect(lireUniteDuJeu('pieds')).toBe('pieds');
        expect(lireUniteDuJeu('feet')).toBe('pieds');
        expect(lireUniteDuJeu('yards')).toBe('yards');
        expect(lireUniteDuJeu('cases')).toBe('cases');
        expect(lireUniteDuJeu('carrés')).toBe('cases');
    });

    it("ne prétend pas convertir ce qui n'est pas une longueur", () => {
        // Alien, Star Trek, Blade Runner comptent en zones ; Degenesis écrit une phrase.
        expect(lireUniteDuJeu('zones')).toBeNull();
        expect(lireUniteDuJeu("bande de portée de l'arme")).toBeNull();
        expect(lireUniteDuJeu('portée')).toBeNull();
        expect(lireUniteDuJeu(undefined)).toBeNull();
        expect(lireUniteDuJeu('')).toBeNull();
    });
});

describe('Les conversions de longueur', () => {
    it('passe des mètres aux pieds et aux kilomètres', () => {
        expect(convertir(1.5, 'm', 'pieds')).toBeCloseTo(4.921, 3);
        expect(convertir(5, 'pieds', 'm')).toBeCloseTo(1.524, 3);
        expect(convertir(2500, 'm', 'km')).toBe(2.5);
        expect(convertir(1, 'yards', 'pieds')).toBeCloseTo(3, 9);
        expect(convertir(7, 'm', 'm')).toBe(7);
    });

    it('refuse de convertir des cases : une case ne vaut rien sans échelle', () => {
        expect(convertir(3, 'cases', 'm')).toBeNull();
        expect(convertir(3, 'm', 'cases')).toBeNull();
        expect(convertir(3, 'cases', 'cases')).toBe(3);
    });
});

describe('La distance entre deux points de la carte', () => {
    const a = { x: 100, y: 100 };
    const b = { x: 100 + 70 * 40, y: 100 }; // quarante cases plus loin

    it("donne la distance dans l'unité du jeu (C12 : 40 cases à 1,5 m = 60 m)", () => {
        const d = distanceEntre(a, b, combat, 'm');
        expect(d.pixels).toBe(2800);
        expect(d.cases).toBe(40);
        expect(d.valeur).toBe(60);
        expect(d.unite).toBe('m');
        expect(d.supposee).toBe(false);
    });

    it('convertit quand le jeu compte en pieds', () => {
        const d = distanceEntre(a, b, combat, 'pieds');
        expect(d.unite).toBe('pieds');
        expect(d.valeur).toBeCloseTo(196.85, 2);
    });

    it("n'a pas besoin de la valeur d'une case quand le jeu compte en cases", () => {
        const sansValeur: EchelleDeCarte = { ...combat, valeurDUneCase: null, provenance: { taille: 'a-la-main', valeur: 'inconnue' } };
        const d = distanceEntre(a, b, sansValeur, 'cases');
        expect(d.valeur).toBe(40);
        expect(d.unite).toBe('cases');
        expect(d.supposee).toBe(false);
    });

    it("ne donne que des cases quand la valeur d'une case est inconnue", () => {
        const sansValeur: EchelleDeCarte = { ...combat, valeurDUneCase: null, provenance: { taille: 'a-la-main', valeur: 'inconnue' } };
        const d = distanceEntre(a, b, sansValeur, 'm');
        expect(d.cases).toBe(40);
        expect(d.valeur).toBeNull();
        expect(d.unite).toBe('cases');
    });

    it("parle dans l'unité de la carte quand le jeu ne dit pas comment il compte", () => {
        const d = distanceEntre(a, b, combat, null);
        expect(d.valeur).toBe(60);
        expect(d.unite).toBe('m');
    });

    it("dit « supposée » quand la valeur d'une case vient du genre de la carte (C9)", () => {
        const supposee: EchelleDeCarte = { ...combat, provenance: { taille: 'grille-reperee', valeur: 'genre' } };
        expect(distanceEntre(a, b, supposee, 'm').supposee).toBe(true);
    });

    it('mesure à vol d\'oiseau, et le décalage de la grille ne change rien à la distance', () => {
        const c = { x: 100 + 70 * 3, y: 100 + 70 * 4 };
        const decale: EchelleDeCarte = { ...combat, decalage: { x: 0, y: 33 } };
        expect(distanceEntre(a, c, combat, 'm').cases).toBe(5);
        expect(distanceEntre(a, c, decale, 'm').cases).toBe(5);
    });

    it('vaut zéro entre deux points confondus, sans diviser par zéro', () => {
        const d = distanceEntre(a, a, combat, 'm');
        expect(d.pixels).toBe(0);
        expect(d.valeur).toBe(0);
    });
});

describe('Le calage par un trait (C3)', () => {
    it("tire la valeur d'une case d'un trait de longueur connue", () => {
        // Trait de 350 px déclaré long de 50 m, case de 70 px : 50 × 70 / 350 = 10 m la case.
        expect(calerParUnTrait({ longueurEnPixels: 350, longueurReelle: 50, caseEnPixels: 70 })).toBe(10);
    });

    it('refuse un trait nul ou une longueur nulle ou négative', () => {
        expect(calerParUnTrait({ longueurEnPixels: 0, longueurReelle: 50, caseEnPixels: 70 })).toBeNull();
        expect(calerParUnTrait({ longueurEnPixels: 350, longueurReelle: 0, caseEnPixels: 70 })).toBeNull();
        expect(calerParUnTrait({ longueurEnPixels: 350, longueurReelle: -5, caseEnPixels: 70 })).toBeNull();
        expect(calerParUnTrait({ longueurEnPixels: 350, longueurReelle: 50, caseEnPixels: 0 })).toBeNull();
        expect(calerParUnTrait({ longueurEnPixels: Number.NaN, longueurReelle: 50, caseEnPixels: 70 })).toBeNull();
    });
});

describe('Ce qui est supposé et ce qui est su', () => {
    it("tient pour supposées les valeurs venues du genre de la carte ou d'une convention", () => {
        expect(valeurEstSupposee({ ...combat, provenance: { taille: 'nom-du-fichier', valeur: 'genre' } })).toBe(true);
        expect(valeurEstSupposee({ ...combat, provenance: { taille: 'fichier-vtt', valeur: 'convention' } })).toBe(true);
        expect(valeurEstSupposee({ ...combat, provenance: { taille: 'grille-reperee', valeur: 'calee' } })).toBe(false);
        expect(valeurEstSupposee({ ...combat, provenance: { taille: 'a-la-main', valeur: 'a-la-main' } })).toBe(false);
    });
});

describe('Un preset d’avant le chantier', () => {
    it('garde sa taille de case et ne prétend connaître aucune longueur (C8)', () => {
        const e = echelleDUnAncienPreset(50);
        expect(e.caseEnPixels).toBe(50);
        expect(e.decalage).toEqual({ x: 0, y: 0 });
        expect(e.valeurDUneCase).toBeNull();
        expect(e.provenance).toEqual({ taille: 'ancien-preset', valeur: 'inconnue' });
    });
});

describe('Lire une échelle rangée ou importée', () => {
    it('rend une échelle valide telle quelle', () => {
        expect(lireEchelle(JSON.parse(JSON.stringify(combat)))).toEqual(combat);
    });

    it("refuse ce qui ne peut pas servir : taille absente, nulle ou négative", () => {
        expect(lireEchelle(null)).toBeNull();
        expect(lireEchelle('70')).toBeNull();
        expect(lireEchelle({ ...combat, caseEnPixels: 0 })).toBeNull();
        expect(lireEchelle({ ...combat, caseEnPixels: -3 })).toBeNull();
        expect(lireEchelle({ ...combat, caseEnPixels: '70' })).toBeNull();
    });

    it("retombe sur « inconnue » quand la valeur d'une case ou son unité ne se lisent pas", () => {
        const e = lireEchelle({ ...combat, valeurDUneCase: 'beaucoup', unite: 'lieues' });
        expect(e?.valeurDUneCase).toBeNull();
        expect(e?.provenance.valeur).toBe('inconnue');
        expect(e?.caseEnPixels).toBe(70);
    });

    it('complète un décalage ou une provenance absents sans inventer de longueur', () => {
        const e = lireEchelle({ caseEnPixels: 64 });
        expect(e).toEqual({
            caseEnPixels: 64,
            decalage: { x: 0, y: 0 },
            valeurDUneCase: null,
            unite: 'm',
            provenance: { taille: 'a-la-main', valeur: 'inconnue' },
            acceptee: false,
        });
    });
});
