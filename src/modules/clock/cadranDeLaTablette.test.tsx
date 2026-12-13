import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { useClockStore, type FantasyCalendar } from '../../store/useClockStore';
import { horodatageDeLaDate, type CalendrierDatable } from './logic/formeDuCalendrier';
import { lectureDuCalendrier } from './logic/lectureDuCalendrier';
import { extraireLHorlogeDeLaCampagne } from './logic/horlogeDeLaCampagne';
import { horlogesDeLaSauvegarde } from './logic/sauvegardeDeLHorloge';
import ClockVisualizer from './components/ClockVisualizer';
import fichier from '../../../databases/calendars/reve-de-dragon.json';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (_cle: string, repli: string) => repli, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));

/*
  § 351, T4 (13/12/2026) : sur une tablette, le Clock-OS de l'appareil n'a pas le calendrier du jeu.
  Le cadran lit la date reçue du meneur (`dateDuCalendrier`) ; une lecture reçue, même vide, prime
  sur le calendrier local, qui peut être périmé (le Player Hub garde celui de son ouverture).
*/
const cal = { id: 'reve-de-dragon', ...fichier } as CalendrierDatable;
const quand = horodatageDeLaDate(cal, { year: 1, monthIndex: 0, day: 14, hour: 2, minute: 45, second: 30 })!;
const LECTURE = lectureDuCalendrier(cal, { year: 1, monthIndex: 0, day: 14, hour: 2, minute: 45, second: 30, fete: { nom: 'Pleine lune', rang: 1, sur: 1 } })!;
const PERIME: FantasyCalendar = { id: 'perime', name: 'Périmé', daysPerWeek: 7, hoursPerDay: 24, minutesPerHour: 60, months: [{ name: 'Ancien', days: 400 }] };

beforeEach(() => {
    cleanup();
    /* Une tablette : aucun calendrier, la date reçue du meneur. */
    useClockStore.setState({ calendars: {}, activeCalendarId: null, timestamp: quand, mode: 'fantasy', dateDuCalendrier: LECTURE,
        timerDuration: 0, timerRemaining: 0, timerIsRunning: false, timerLabel: '' });
});
afterEach(() => useClockStore.setState({ dateDuCalendrier: undefined }));

describe('le cadran d’une tablette lit la date reçue du meneur', () => {
    it('la ligne de date et les chiffres du meneur, sans calendrier sur l’appareil', () => {
        expect(LECTURE.ligne).toBe('14 Vaisseau 1 — Pleine lune · Le Faucon');
        const vue = render(<ClockVisualizer compact theme="oldstyle" mode="fantasy" timestamp={quand} />);
        expect(vue.getByText(LECTURE.ligne)).toBeTruthy();
        expect(vue.getByText('03:45', { exact: true })).toBeTruthy();
    });

    it('la roue de l’astrolabe porte les douze heures nommées', () => {
        const vue = render(<ClockVisualizer famille="astrolabe" theme="oldstyle" mode="fantasy" timestamp={quand} />);
        const symboles = [...vue.container.querySelectorAll('[data-symbole]')].map(s => s.getAttribute('data-symbole'));
        expect(symboles.slice(0, 12)).toEqual(cal.nomsDesHeures);
        expect(symboles[12]).toBe('Le Faucon');
    });

    it('l’aiguille des minutes tourne en 120 minutes', () => {
        const vue = render(<ClockVisualizer theme="oldstyle" mode="fantasy" timestamp={quand} />);
        const minute = vue.container.querySelector('[data-aiguille="minute"]') as HTMLElement;
        expect(Number(/rotate\(([-\d.]+)deg\)/.exec(minute.style.transform)?.[1])).toBeCloseTo((45.5 / 120) * 360);
    });

    it('la date reçue l’emporte sur un calendrier local périmé', () => {
        useClockStore.setState({ calendars: { perime: PERIME }, activeCalendarId: 'perime' });
        const vue = render(<ClockVisualizer compact theme="oldstyle" mode="fantasy" timestamp={quand} />);
        expect(vue.getByText(LECTURE.ligne)).toBeTruthy();
        expect(vue.queryByText(/Ancien/)).toBeNull();
    });

    it('une lecture vide reçue n’est pas remplacée par le calendrier local', () => {
        useClockStore.setState({ calendars: { perime: PERIME }, activeCalendarId: 'perime', dateDuCalendrier: null });
        const vue = render(<ClockVisualizer compact theme="oldstyle" mode="fantasy" timestamp={quand} />);
        expect(vue.queryByText(/Ancien/)).toBeNull();
        expect(vue.queryByText(/Vaisseau/)).toBeNull();
    });

    it('hors mode fantastique, la lecture reçue est ignorée', () => {
        const vue = render(<ClockVisualizer compact theme="oldstyle" mode="static" timestamp={new Date(2026, 9, 3, 21, 36, 17).getTime()} />);
        expect(vue.getByText('21:36', { exact: true })).toBeTruthy();
        expect(vue.queryByText(/Vaisseau/)).toBeNull();
    });
});

describe('la date reçue n’est jamais enregistrée', () => {
    it('ni dans le stockage local, ni dans la sauvegarde, ni dans le Clock-OS de la campagne', () => {
        const etat = useClockStore.getState();
        const enregistre = useClockStore.persist.getOptions().partialize!(etat) as Record<string, unknown>;
        expect(enregistre).not.toHaveProperty('dateDuCalendrier');
        expect(JSON.stringify(horlogesDeLaSauvegarde(etat))).not.toContain('dateDuCalendrier');
        expect(extraireLHorlogeDeLaCampagne(etat)).not.toHaveProperty('dateDuCalendrier');
    });
});
