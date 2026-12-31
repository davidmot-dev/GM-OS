import { describe, it, expect } from 'vitest';
import {
    ameliorationsDePriere, augmenterLaPriere, colereDesDieux, direLaColereAttendue, estUnTestDePriere, lireLaColere, natureDeLaPriere,
    pecheApresLaColere, prieresDeLaFiche,
} from './prieresDeWarhammer';
import { jugerLeTest } from './warhammer';

/** Les prières (livre de base français, p. 217-222 ; critères C10 à C12 du second chantier). */
describe('C10 — une amélioration par + 2 DR', () => {
    it.each([[0, 0], [1, 0], [2, 1], [3, 1], [4, 2], [6, 3]])('DR %i : %i', (dr, n) => {
        expect(ameliorationsDePriere({ reussi: true, dr })).toBe(n);
    });

    it('un Test raté n’en donne aucune', () => {
        expect(ameliorationsDePriere({ reussi: false, dr: -2 })).toBe(0);
        expect(ameliorationsDePriere(jugerLeTest(97, 120))).toBe(0);
    });

    it('la Guérison à + 4 DR (p. 220) : trois cibles touchées, deux à 6 mètres, ou une à 12 mètres', () => {
        expect(augmenterLaPriere('benediction', 'cible', '1', 2)).toBe('3');
        expect(augmenterLaPriere('benediction', 'cible', '1', 1)).toBe('2');
        expect(augmenterLaPriere('benediction', 'portee', 'Contact', 1)).toBe('6 mètres');
        expect(augmenterLaPriere('benediction', 'portee', 'Contact', 2)).toBe('12 mètres');
        expect(augmenterLaPriere('benediction', 'duree', 'Instantanée', 1)).toBeNull();
    });

    it('la Bataille (p. 221) : + 6 mètres, + 6 Rounds', () => {
        expect(augmenterLaPriere('benediction', 'portee', '6 mètres', 1)).toBe('12 mètres');
        expect(augmenterLaPriere('benediction', 'portee', '6 m', 2)).toBe('18 m');
        expect(augmenterLaPriere('benediction', 'duree', '6 Rounds', 1)).toBe('12 Rounds');
        expect(augmenterLaPriere('benediction', 'duree', '6 Rounds', 0)).toBe('6 Rounds');
    });

    it('un Miracle ajoute sa propre valeur (p. 222) : 50 mètres deviennent 100', () => {
        expect(augmenterLaPriere('miracle', 'portee', '50 mètres', 1)).toBe('100 mètres');
        expect(augmenterLaPriere('miracle', 'duree', '1 heure', 2)).toBe('3 heures');
        expect(augmenterLaPriere('miracle', 'cible', '1', 1)).toBe('2');
    });

    it('une formule se multiplie sans être calculée', () => {
        expect(augmenterLaPriere('miracle', 'duree', '(Bonus de Sociabilité) Rounds', 1)).toBe('(Bonus de Sociabilité) Rounds × 2');
        expect(augmenterLaPriere('miracle', 'cible', '1 voilier dans la Ligne de vue', 1)).toBe('1 voilier dans la Ligne de vue × 2');
    });

    it('« Vous », une durée instantanée et ce qui n’a pas de valeur ne s’allongent pas (p. 222)', () => {
        expect(augmenterLaPriere('miracle', 'portee', 'Vous', 1)).toBeNull();
        expect(augmenterLaPriere('miracle', 'cible', ' vous ', 1)).toBeNull();
        expect(augmenterLaPriere('miracle', 'duree', 'Instantanée', 1)).toBeNull();
        expect(augmenterLaPriere('miracle', 'duree', 'Spécial', 1)).toBeNull();
        expect(augmenterLaPriere('miracle', 'portee', 'Contact', 1)).toBeNull();
        expect(augmenterLaPriere('miracle', 'cible', 'Zone d’Effet', 1)).toBeNull();
    });

    it('une case vide de la fiche n’empêche rien', () => {
        expect(augmenterLaPriere('benediction', 'portee', undefined, 1)).toBe('+ 6 mètres');
        expect(augmenterLaPriere('miracle', 'portee', '', 1)).toBe('valeur de base × 2');
    });

    it('d’autres unités ne s’additionnent pas à tort', () => {
        expect(augmenterLaPriere('benediction', 'duree', '1 heure', 1)).toBe('1 heure + 6 Rounds');
    });
});

describe('C11 — la Colère des dieux', () => {
    it('le parcours de la spécification : 41 réussi, 2 Points de Péché', () => {
        const test = jugerLeTest(41, 60);
        expect(test.reussi).toBe(true);
        expect(colereDesDieux(test, 2)).toBe('peche');
        expect(colereDesDieux(test, 0)).toBeNull();
    });

    it('l’unité égale au Péché suffit, l’unité au-dessus non', () => {
        expect(colereDesDieux(jugerLeTest(43, 60), 3)).toBe('peche');
        expect(colereDesDieux(jugerLeTest(44, 60), 3)).toBeNull();
    });

    it('un 0 aux unités vaut 10 (David, 31/12/2026)', () => {
        expect(colereDesDieux(jugerLeTest(40, 60), 0)).toBeNull();
        expect(colereDesDieux(jugerLeTest(40, 60), 9)).toBeNull();
        expect(colereDesDieux(jugerLeTest(40, 60), 10)).toBe('peche');
    });

    it('une Maladresse, même sans Péché, 00 compris', () => {
        expect(colereDesDieux(jugerLeTest(77, 60), 0)).toBe('maladresse');
        expect(colereDesDieux(jugerLeTest(100, 60), 0)).toBe('maladresse');
        // Un double réussi n'en est pas une.
        expect(colereDesDieux(jugerLeTest(33, 60), 0)).toBeNull();
    });
});

describe('C12 — le nombre à lire, puis un Point de Péché en moins', () => {
    it('d100, + 10 par Point de Péché', () => {
        expect(lireLaColere(35, 2)).toBe(55);
        expect(lireLaColere(0, 0)).toBe(100);
        expect(lireLaColere(100, 7)).toBe(170);
    });

    it('jamais sous 0', () => {
        expect(pecheApresLaColere(2)).toBe(1);
        expect(pecheApresLaColere(0)).toBe(0);
    });
});

describe('les prières de la fiche (T7)', () => {
    const regle = {
        caracteristiques: ['soc'], prieres: { peche: 'peche' }, lignes: { l1: { nom: 'l1_nom' }, l2: { nom: 'l2_nom' } },
        sorts: [1, 2, 3, 4].map(k => ({ nom: `s${k}`, ni: `s${k}_ni`, portee: `s${k}_p`, duree: `s${k}_d` })),
    };

    it('la nature se lit sur le nom, « Bénédiction de… » ou le nom seul', () => {
        expect(natureDeLaPriere('Bénédiction de Guérison')).toBe('benediction');
        expect(natureDeLaPriere('guerison')).toBe('benediction');
        expect(natureDeLaPriere('La Chasse')).toBe('benediction');
        expect(natureDeLaPriere('Mer déchaînée')).toBe('miracle');
    });

    it('une ligne à NI est un Sort, une ligne vide n’est rien, un NI à 0 reste une prière', () => {
        const lues = prieresDeLaFiche(regle, { s1: 'Guérison', s1_ni: 0, s1_p: 'Contact', s2: 'Carreau', s2_ni: 4, s3: ' ', s4: 'Mer déchaînée', s4_d: '4 Rounds' });
        expect(lues).toEqual([
            { champ: 's1', nom: 'Guérison', nature: 'benediction', portee: 'Contact' },
            { champ: 's4', nom: 'Mer déchaînée', nature: 'miracle', duree: '4 Rounds' },
        ]);
    });

    it('le Test de Prière se reconnaît sur sa ligne libre, ou au libellé du champ', () => {
        const valeurs = { l1_nom: 'Prière', l2_nom: 'Projectiles (Arc)' };
        expect(estUnTestDePriere(regle, 'l1', valeurs)).toBe(true);
        expect(estUnTestDePriere(regle, 'l2', valeurs)).toBe(false);
        expect(estUnTestDePriere(regle, 'priere', valeurs, 'Prière')).toBe(true);
        // Un pilote 2.0.0 n'a pas le bloc : rien ne change pour lui (C37).
        expect(estUnTestDePriere({ ...regle, prieres: undefined }, 'l1', valeurs)).toBe(false);
    });

    it('ce que le journal du meneur doit savoir', () => {
        expect(direLaColereAttendue('peche', 2)).toBe('par le Péché : au meneur de tirer d100 + 20');
        expect(direLaColereAttendue('maladresse', 0)).toBe('Maladresse : au meneur de tirer d100');
    });
});
