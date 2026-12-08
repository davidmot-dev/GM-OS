import { describe, expect, it } from 'vitest';
import { anglesDesAiguilles, aspectsDuDisque, casesAllumees, enMinutes, graduationsDuMinuteur, heuresParTour, lireLeMinuteur, nomPourLaRoue, roueDesHeures } from './lectures';
import { ajustementAstral } from '../../session/logic/astrologieDuVoyageur';

/** § 331, T5 — ce que reçoivent les dessins (C4, C9, C11). */
describe('les aiguilles sont calculées, pas approximées', () => {
    it('21:42:17 sur un cadran de douze heures', () => {
        const a = anglesDesAiguilles({ h: 21, m: 42, s: 17, minutesParHeure: 60, heuresParTour: 12 });
        expect(a.heures).toBeCloseTo(((9 + (42 + 17 / 60) / 60) / 12) * 360, 6);
        expect(a.minutes).toBeCloseTo(((42 + 17 / 60) / 60) * 360, 6);
        expect(a.secondes).toBe(102);
    });

    it('Rêve de Dragon : douze heures draconiques de 120 minutes font un tour', () => {
        expect(heuresParTour(12)).toBe(12);
        const a = anglesDesAiguilles({ h: 6, m: 60, s: 0, minutesParHeure: 120, heuresParTour: 12 });
        expect(a.heures).toBeCloseTo(195, 6);
        expect(a.minutes).toBeCloseTo(180, 6);
    });

    it('un cadran ne suppose jamais 24 heures', () => {
        expect(heuresParTour(24)).toBe(12);
        expect(heuresParTour(20)).toBe(10);
        expect(heuresParTour(15)).toBe(15);
        expect(heuresParTour(undefined)).toBe(12);
    });
});

describe('le minuteur que lisent les dessins', () => {
    it('crie dans son dernier dixième, jamais moins de dix secondes avant la fin', () => {
        expect(lireLeMinuteur({ restant: 342, duree: 600, enMarche: true, libelle: 'A' }).alarme).toBe(false);
        expect(lireLeMinuteur({ restant: 60, duree: 600, enMarche: true, libelle: 'A' }).alarme).toBe(true);
        expect(lireLeMinuteur({ restant: 11, duree: 60, enMarche: true, libelle: 'A' }).alarme).toBe(false);
        expect(lireLeMinuteur({ restant: 10, duree: 60, enMarche: true, libelle: 'A' }).alarme).toBe(true);
    });

    it('à zéro il est épuisé ; jamais réglé, il se tait', () => {
        expect(lireLeMinuteur({ restant: 0, duree: 600, enMarche: false, libelle: 'A' })).toMatchObject({ epuise: true, alarme: true, fraction: 0 });
        expect(lireLeMinuteur({ restant: 0, duree: 0, enMarche: false, libelle: 'A' })).toMatchObject({ epuise: false, alarme: false, fraction: 0 });
    });

    it('début, milieu et fin restent dans leurs bornes', () => {
        expect(lireLeMinuteur({ restant: 600, duree: 600, enMarche: false, libelle: 'A' }).fraction).toBe(1);
        expect(lireLeMinuteur({ restant: 300, duree: 600, enMarche: false, libelle: 'A' }).fraction).toBe(0.5);
        expect(lireLeMinuteur({ restant: 900, duree: 600, enMarche: false, libelle: 'A' }).fraction).toBe(1);
        expect(lireLeMinuteur({ restant: -4, duree: 600, enMarche: false, libelle: 'A' }).restant).toBe(0);
    });

    it('s’écrit en minutes, en heures au-delà', () => {
        expect(enMinutes(342)).toBe('05:42');
        expect(enMinutes(3725)).toBe('1:02:05');
    });

    it('une barre compartimentée garde une case tant qu’il reste du temps', () => {
        expect(casesAllumees(0.57, 10)).toBe(6);
        expect(casesAllumees(0.01, 10)).toBe(1);
        expect(casesAllumees(0, 10)).toBe(0);
        expect(casesAllumees(1, 10)).toBe(10);
    });
});

describe('la roue des heures (T6)', () => {
    it('douze heures nommées : le Serpent est la huitième, et l’aiguille reste dans son secteur', () => {
        const noms = Array.from({ length: 12 }, (_, i) => `H${i}`);
        const roue = roueDesHeures({ h: 7, m: 119, s: 59, minutesParHeure: 120, heuresParTour: 12, nomsDesHeures: noms });
        expect(roue).toMatchObject({ secteurs: 12, rang: 7, debut: 210, fin: 240 });
        expect(roue.aiguille).toBeLessThan(roue.fin);
        expect(roue.libelle(7)).toBe('H7');
    });

    it('sans noms, le tour du cadran ; le haut porte le dernier chiffre', () => {
        const roue = roueDesHeures({ h: 21, m: 0, s: 0, minutesParHeure: 60, heuresParTour: 12 });
        expect(roue).toMatchObject({ secteurs: 12, rang: 9, aiguille: 270 });
        expect(roue.libelle(0)).toBe('12');
        expect(roue.libelle(3)).toBe('3');
    });

    it('un nom se coupe sans son article, en deux lignes s’il est long', () => {
        expect(nomPourLaRoue('Le Vaisseau')).toEqual(['Vaisseau']);
        expect(nomPourLaRoue('L’Araignée')).toEqual(['Araignée']);
        expect(nomPourLaRoue('Le Poisson Acrobate')).toEqual(['Poisson', 'Acrobate']);
        expect(nomPourLaRoue('Le Château Dormant')).toEqual(['Château', 'Dormant']);
        expect(nomPourLaRoue('Les Épées')).toEqual(['Épées']);
    });
});

describe('le disque des aspects (roue draconique imprimable, livre p. 155)', () => {
    it('le +4 sur le Serpent : −4 sur la Sirène, +2 sur la Couronne et le Château Dormant, −2 sur les Épées et le Roseau', () => {
        expect(aspectsDuDisque(7)).toEqual([
            { valeur: '+4', heure: 7 }, { valeur: '-4', heure: 1 },
            { valeur: '+2', heure: 11 }, { valeur: '+2', heure: 3 },
            { valeur: '-2', heure: 10 }, { valeur: '-2', heure: 4 },
        ]);
    });

    it('dit la même chose que l’ajustement astral du Voyageur, pour les 144 cas', () => {
        for (let plus4 = 0; plus4 < 12; plus4++) {
            const valeurs = new Map(aspectsDuDisque(plus4).map(a => [a.heure, Number(a.valeur)]));
            for (let heure = 0; heure < 12; heure++) {
                // Signe plus4 + 1 et nombre astral 12 : l'heure très favorable est l'heure plus4.
                expect(valeurs.get(heure) ?? 0, `${plus4} → ${heure}`).toBe(ajustementAstral(plus4 + 1, 12, heure + 1));
            }
        }
    });
});

/** Le limbe du minuteur de l'astrolabe (08/12/2026) : au plus douze repères, dans le sens des aiguilles. */
describe('graduationsDuMinuteur', () => {
    const libelles = (duree: number) => graduationsDuMinuteur(duree).map(r => r.libelle);
    it('en minutes dès deux minutes, la durée entière jamais répétée sur le 0', () => {
        expect(libelles(600)).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
        expect(libelles(300)).toEqual(['0', '1', '2', '3', '4']);
        expect(libelles(3600)).toEqual(['0', '5', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']);
    });
    it('en minutes et secondes sous deux minutes', () => {
        expect(libelles(90)).toEqual(['0', '0:10', '0:20', '0:30', '0:40', '0:50', '1', '1:10', '1:20']);
    });
    it('jamais plus de douze repères, et rien de cassé à zéro', () => {
        for (const duree of [1, 59, 119, 121, 7200, 86400, 400000]) expect(graduationsDuMinuteur(duree).length).toBeLessThanOrEqual(12);
        expect(libelles(0)).toEqual(['0']);
        expect(libelles(-5)).toEqual(['0']);
    });
});
