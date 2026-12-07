import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { useClockStore } from '../../../store/useClockStore';
import ClockVisualizer from '../components/ClockVisualizer';
import { DESSINS } from './dessins';
import type { FamilleDInstrument } from './familles';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (_cle: string, repli: string) => repli, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));

/** § 331, T5 : les familles numériques et à aiguilles (C2, C3, C11). */
const FAMILLES = Object.keys(DESSINS) as FamilleDInstrument[];
const HEURE = new Date(2026, 9, 3, 21, 42, 17).getTime();

beforeEach(() => {
    cleanup();
    useClockStore.setState({ timerDuration: 600, timerRemaining: 342, timerIsRunning: false, timerLabel: 'Autodestruction', activeCalendarId: null });
});

describe('les quatre familles de T5', () => {
    it('sont Terminal, Console, Mécanique moderne et Gousset', () => {
        expect(FAMILLES.sort()).toEqual(['console', 'gousset', 'mecanique-moderne', 'terminal']);
    });

    it.each(FAMILLES)('%s — l’heure et la date se lisent', famille => {
        const vue = render(<ClockVisualizer famille={famille} theme="modern" mode="static" timestamp={HEURE} />);
        expect(vue.container.textContent).toMatch(/21:42/);
        expect(vue.container.textContent).toMatch(/3 octobre 2026/);
    });

    it.each(FAMILLES)('%s — le minuteur, son nom et sa durée ; pas d’alarme au calme', famille => {
        const vue = render(<ClockVisualizer famille={famille} affichage="minuteur" theme="modern" mode="static" timestamp={HEURE} />);
        expect(vue.getByRole('timer').textContent).toContain('05:42');
        expect(vue.getByText('Autodestruction')).toBeTruthy();
        expect(vue.container.textContent).toContain('10:00');
        expect(vue.queryByRole('img', { name: 'Alarme' })).toBeNull();
    });

    it.each(FAMILLES)('%s — l’alarme se voit sans la couleur : une icône et un contour', famille => {
        useClockStore.setState({ timerRemaining: 30 });
        const vue = render(<ClockVisualizer famille={famille} affichage="minuteur" theme="modern" mode="static" timestamp={HEURE} />);
        expect(vue.getByRole('img', { name: 'Alarme' })).toBeTruthy();
        expect(vue.container.querySelector('[data-alarme="oui"]')?.className).toContain('outline-dashed');
    });

    it('les aiguilles disent l’heure exacte', () => {
        const vue = render(<ClockVisualizer famille="mecanique-moderne" theme="modern" mode="static" timestamp={HEURE} />);
        const heures = vue.container.querySelector('[data-aiguille="heures"]')?.getAttribute('transform') ?? '';
        const angle = Number(/rotate\(([\d.]+)/.exec(heures)?.[1]);
        expect(angle).toBeCloseTo(((9 + (42 + 17 / 60) / 60) / 12) * 360, 3);
    });

    it('une famille pas encore dessinée (T6) garde le rendu historique', () => {
        const vue = render(<ClockVisualizer famille="solaire" affichage="minuteur" theme="modern" mode="static" timestamp={HEURE} />);
        expect(vue.getByRole('timer').textContent?.replace(/\s/g, '')).toBe('05:42');
        expect(vue.container.querySelector('[data-alarme]')).toBeNull();
    });
});

describe('changer de famille ne touche à rien d’autre (C3)', () => {
    it('le choix garde l’heure, le minuteur, sa marche, les visibilités et les jauges', () => {
        const jauges = [{ id: 'a', name: 'Alerte', totalSegments: 8, filledSegments: 3 }];
        useClockStore.setState({ timestamp: HEURE, timerIsRunning: true, horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true, tensions: jauges });
        const avant = useClockStore.getState();
        useClockStore.getState().choisirLaFamille('horloge', 'gousset');
        useClockStore.getState().choisirLaFamille('minuteur', 'terminal');
        const apres = useClockStore.getState();
        expect(apres.instruments).toEqual({ horloge: 'gousset', minuteur: 'terminal' });
        for (const cle of ['timestamp', 'mode', 'timerRemaining', 'timerDuration', 'timerIsRunning', 'timerLabel',
            'horlogeVueParLesJoueurs', 'minuteurVuParLesJoueurs', 'tensions', 'theme'] as const) {
            expect(apres[cle], cle).toEqual(avant[cle]);
        }
        useClockStore.getState().choisirLaFamille('horloge', null);
        expect(useClockStore.getState().instruments.horloge).toBeNull();
    });
});
