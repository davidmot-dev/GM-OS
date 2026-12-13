import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { useClockStore } from '../../store/useClockStore';
import { horodatageDeLaDate, type CalendrierDatable } from './logic/formeDuCalendrier';
import { lectureDuCalendrier } from './logic/lectureDuCalendrier';
import ClockVisualizer from './components/ClockVisualizer';
import fichier from '../../../databases/calendars/reve-de-dragon.json';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (_cle: string, repli: string) => repli, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));

/*
  § 351, T2 (13/12/2026) : le cadran du meneur écrit la date avec la même lecture que celle qui
  part aux écrans des joueurs (`lectureDuCalendrier`). Rien ne change à l'écran : cet essai fixe
  ce que le meneur voit en Rêve de Dragon, avant et après.
*/
const cal = { id: 'reve-de-dragon', ...fichier } as CalendrierDatable;
const DATE = { year: 1, monthIndex: 0, day: 14, hour: 2, minute: 45, second: 30 };
const quand = horodatageDeLaDate(cal, DATE)!;

beforeEach(() => {
    cleanup();
    useClockStore.setState({ calendars: { 'reve-de-dragon': cal }, activeCalendarId: 'reve-de-dragon', timestamp: quand, mode: 'fantasy',
        timerDuration: 0, timerRemaining: 0, timerIsRunning: false, timerLabel: '' });
});

describe('le cadran du meneur en Rêve de Dragon', () => {
    it('la ligne de date : le jour, le mois lunaire, la fête et l’heure nommée — celle de la lecture', () => {
        const vue = render(<ClockVisualizer compact theme="oldstyle" mode="fantasy" timestamp={quand} />);
        const ligne = lectureDuCalendrier(cal, useClockStore.getState().getFantasyDate()!)!.ligne;
        expect(ligne).toBe('14 Vaisseau 1 — Pleine lune · Le Faucon');
        expect(vue.getByText(ligne)).toBeTruthy();
    });

    it('les chiffres : l’heure nommée par son rang, les minutes de l’heure draconique', () => {
        const vue = render(<ClockVisualizer compact theme="oldstyle" mode="fantasy" timestamp={quand} />);
        expect(vue.getByText('03:45', { exact: true })).toBeTruthy();
    });

    it('l’astrolabe : la roue porte les douze heures nommées, celle du moment répétée', () => {
        const vue = render(<ClockVisualizer famille="astrolabe" theme="oldstyle" mode="fantasy" timestamp={quand} />);
        const symboles = [...vue.container.querySelectorAll('[data-symbole]')].map(s => s.getAttribute('data-symbole'));
        expect(symboles).toHaveLength(13);
        expect(symboles.slice(0, 12)).toEqual(cal.nomsDesHeures);
        expect(symboles[12]).toBe('Le Faucon');
    });

    it('les aiguilles : la minute fait un tour par heure de 120 minutes', () => {
        const vue = render(<ClockVisualizer theme="oldstyle" mode="fantasy" timestamp={quand} />);
        const minute = vue.container.querySelector('[data-aiguille="minute"]') as HTMLElement;
        expect(Number(/rotate\(([-\d.]+)deg\)/.exec(minute.style.transform)?.[1])).toBeCloseTo((45.5 / 120) * 360);
        cleanup();
        const gousset = render(<ClockVisualizer famille="gousset" theme="oldstyle" mode="fantasy" timestamp={quand} />);
        expect(Number(gousset.container.querySelector('[data-aiguille="minutes"]')?.getAttribute('data-angle'))).toBeCloseTo((45.5 / 120) * 360);
    });

    it('un jour de vingt heures se lit sur un cadran de dix', () => {
        const vingt = { id: 'vingt', name: 'Vingt heures', hoursPerDay: 20, minutesPerHour: 60, months: [{ name: 'Un', days: 30 }] } as CalendrierDatable;
        const t = horodatageDeLaDate(vingt, { year: 1, monthIndex: 0, day: 1, hour: 2, minute: 30, second: 0 })!;
        useClockStore.setState({ calendars: { vingt }, activeCalendarId: 'vingt', timestamp: t });
        const vue = render(<ClockVisualizer famille="gousset" theme="oldstyle" mode="fantasy" timestamp={t} />);
        expect(Number(vue.container.querySelector('[data-aiguille="heures"]')?.getAttribute('data-angle'))).toBeCloseTo((2.5 / 10) * 360);
    });

    it('sans calendrier choisi, la date redevient celle de l’horodatage', () => {
        useClockStore.setState({ activeCalendarId: null });
        const vue = render(<ClockVisualizer compact theme="oldstyle" mode="fantasy" timestamp={quand} />);
        expect(vue.queryByText(/Vaisseau/)).toBeNull();
    });
});
