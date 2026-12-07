import { describe, expect, it } from 'vitest';
import { anglesDesAiguilles, casesAllumees, enMinutes, heuresParTour, lireLeMinuteur } from './lectures';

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
