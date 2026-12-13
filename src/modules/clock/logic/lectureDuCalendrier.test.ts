import { describe, expect, it } from 'vitest';
import type { FantasyCalendar, FantasyDate } from '../../../store/useClockStore';
import { lectureDuCalendrier, lectureDuCalendrierPourLesJoueurs, type HorlogeAuCalendrier } from './lectureDuCalendrier';

/*
  § 351, T1 (13/12/2026) : la date du monde lue chez le meneur, pour les écrans des joueurs.
  Le calendrier de Rêve de Dragon, réduit à ce qui compte ici : douze heures nommées de 120 minutes.
*/
const HEURES = ['Le Vaisseau', 'La Sirène', 'Le Faucon', 'La Couronne', 'Le Dragon', 'Les Épées',
    'La Lyre', 'Le Serpent', 'Le Poisson Acrobate', "L'Araignée", 'Le Roseau', 'Le Château Dormant'];
const REVE: FantasyCalendar = {
    id: 'reve-de-dragon', name: 'Rêve de Dragon',
    months: [{ name: 'Vaisseau', days: 28 }, { name: 'Sirène', days: 28 }, { name: 'Faucon', days: 28 }],
    hoursPerDay: 12, minutesPerHour: 120, nomsDesHeures: HEURES,
} as FantasyCalendar;
const HARPTOS: FantasyCalendar = {
    id: 'harptos', name: 'Harptos',
    months: [{ name: 'Hammer', days: 30, displayName: 'Marteau' }, { name: 'Midwinter', days: 1, isIntercalary: true, displayName: 'Plein-Hiver' }],
    hoursPerDay: 24,
} as FantasyCalendar;
const date = (d: Partial<FantasyDate>): FantasyDate => ({ year: 1, monthIndex: 0, day: 14, hour: 2, minute: 45, second: 7, ...d });

describe('lectureDuCalendrier', () => {
    it('Rêve de Dragon : la ligne nomme l\'heure, l\'heure se compte par son rang, 120 minutes, douze noms', () => {
        expect(lectureDuCalendrier(REVE, date({}))).toEqual({
            ligne: '14 Vaisseau 1 · Le Faucon',
            h: 2, m: 45, s: 7, hh: '03',
            minutesParHeure: 120, heuresParTour: 12,
            nomsDesHeures: HEURES,
        });
    });

    it('le jour de la semaine et la fête qualifient la date ; le nom affiché du mois prime', () => {
        const lu = lectureDuCalendrier(HARPTOS, date({ year: 1492, day: 13, hour: 7, dayOfWeek: 'Premier', fete: { nom: 'Nuits du Marteau', rang: 2, sur: 4 } }));
        expect(lu?.ligne).toBe('Premier 13 Marteau 1492 — Nuits du Marteau (2/4)');
        expect(lu).toMatchObject({ h: 7, hh: '07', minutesParHeure: 60, heuresParTour: 12 });
        expect(lu).not.toHaveProperty('nomsDesHeures');
    });

    it('un mois hors calendrier s\'écrit sans quantième', () => {
        expect(lectureDuCalendrier(HARPTOS, date({ year: 1492, monthIndex: 1, day: 1 }))?.ligne).toBe('Plein-Hiver 1492');
    });

    it('des noms d\'heures incomplets ne nomment rien : ni dans la ligne, ni sur la roue, ni dans le rang', () => {
        const incomplet = { ...REVE, nomsDesHeures: HEURES.slice(0, 11) } as FantasyCalendar;
        const lu = lectureDuCalendrier(incomplet, date({}));
        expect(lu?.ligne).toBe('14 Vaisseau 1');
        expect(lu?.hh).toBe('02');
        expect(lu).not.toHaveProperty('nomsDesHeures');
    });

    it('une heure de zéro minute, ou d\'un nombre négatif, vaut soixante minutes', () => {
        expect(lectureDuCalendrier({ ...HARPTOS, minutesPerHour: 0 } as FantasyCalendar, date({}))?.minutesParHeure).toBe(60);
        expect(lectureDuCalendrier({ ...HARPTOS, minutesPerHour: -5 } as FantasyCalendar, date({}))?.minutesParHeure).toBe(60);
    });

    it('un mois absent du calendrier ne se lit pas', () => {
        expect(lectureDuCalendrier(REVE, date({ monthIndex: 9 }))).toBeNull();
    });

    it('la lecture traverse le réseau telle quelle, et ne partage pas les noms du calendrier', () => {
        const lu = lectureDuCalendrier(REVE, date({}))!;
        expect(JSON.parse(JSON.stringify(lu))).toEqual(lu);
        expect(lu.nomsDesHeures).not.toBe(REVE.nomsDesHeures);
    });
});

describe('lectureDuCalendrierPourLesJoueurs', () => {
    const horloge = (h: Partial<HorlogeAuCalendrier>): HorlogeAuCalendrier => ({
        mode: 'fantasy', horlogeVueParLesJoueurs: true, activeCalendarId: 'reve-de-dragon',
        calendars: { 'reve-de-dragon': REVE }, getFantasyDate: () => date({}), ...h,
    });

    it('horloge montrée, mode fantastique : la lecture du calendrier choisi', () => {
        expect(lectureDuCalendrierPourLesJoueurs(horloge({}))).toEqual(lectureDuCalendrier(REVE, date({})));
    });

    it('⛔ horloge cachée aux joueurs : rien ne part', () => {
        expect(lectureDuCalendrierPourLesJoueurs(horloge({ horlogeVueParLesJoueurs: false }))).toBeNull();
    });

    it('hors mode fantastique : rien', () => {
        expect(lectureDuCalendrierPourLesJoueurs(horloge({ mode: 'static' }))).toBeNull();
        expect(lectureDuCalendrierPourLesJoueurs(horloge({ mode: 'realtime' }))).toBeNull();
    });

    it('sans calendrier choisi, calendrier introuvable ou sans date : rien', () => {
        expect(lectureDuCalendrierPourLesJoueurs(horloge({ activeCalendarId: null }))).toBeNull();
        expect(lectureDuCalendrierPourLesJoueurs(horloge({ activeCalendarId: 'harptos' }))).toBeNull();
        expect(lectureDuCalendrierPourLesJoueurs(horloge({ getFantasyDate: () => null }))).toBeNull();
    });
});
