import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { useClockStore, type TensionClock } from '../../store/useClockStore';
import { HubHorlogesPubliques } from './HubHorlogesPubliques';
import { HubClockWidgets } from './HubClockWidgets';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (_cle: string, repli: string) => repli, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));

/**
 * § 331, C16 — David, 07/12/2026 : « Je veux pouvoir afficher une horloge, un
 * minuteur et des jauges », puis « Oui » : une jauge vue par les joueurs reste
 * visible quand l'horloge est cachée.
 */
const JAUGE: TensionClock = { id: 'alerte', name: 'Alerte de la station', totalSegments: 8, filledSegments: 3 };
const BASE = { timestamp: Date.parse('2026-10-03T19:42:17Z'), mode: 'static' as const, theme: 'modern' as const };

beforeEach(() => {
    cleanup();
    useClockStore.setState({ timerDuration: 600, timerRemaining: 342, timerIsRunning: false, timerLabel: 'Autodestruction' });
});

describe('la tablette montre ensemble l’horloge, le minuteur et les jauges', () => {
    it('les trois à la fois', () => {
        const vue = render(<HubHorlogesPubliques {...BASE} horlogeVueParLesJoueurs minuteurVuParLesJoueurs minuteurPose tensions={[JAUGE]} />);
        expect(vue.getByText('Horloge')).toBeTruthy();
        expect(vue.getByRole('timer').textContent).toBe('05:42');
        expect(vue.getByText('Autodestruction')).toBeTruthy();
        expect(vue.getByText('Alerte de la station')).toBeTruthy();
    });

    it('cacher l’horloge ne cache ni le minuteur ni les jauges', () => {
        const vue = render(<HubHorlogesPubliques {...BASE} horlogeVueParLesJoueurs={false} minuteurVuParLesJoueurs minuteurPose tensions={[JAUGE]} />);
        expect(vue.queryByText('Horloge')).toBeNull();
        expect(vue.getByRole('timer').textContent).toBe('05:42');
        expect(vue.getByText('Alerte de la station')).toBeTruthy();
    });

    it('cacher le minuteur ne cache pas l’horloge ; un minuteur jamais réglé ne se montre pas', () => {
        const cache = render(<HubHorlogesPubliques {...BASE} horlogeVueParLesJoueurs minuteurVuParLesJoueurs={false} minuteurPose tensions={[]} />);
        expect(cache.getByText('Horloge')).toBeTruthy();
        expect(cache.queryByText('Autodestruction')).toBeNull();
        cleanup();
        const jamaisRegle = render(<HubHorlogesPubliques {...BASE} horlogeVueParLesJoueurs minuteurVuParLesJoueurs minuteurPose={false} tensions={[]} />);
        expect(jamaisRegle.queryByText('Minuteur')).toBeNull();
    });

    it('rien à montrer : rien du tout', () => {
        const vue = render(<HubHorlogesPubliques {...BASE} horlogeVueParLesJoueurs={false} minuteurVuParLesJoueurs={false} minuteurPose tensions={[]} />);
        expect(vue.container.innerHTML).toBe('');
    });
});

describe('le Player Hub suit la même règle', () => {
    it('horloge cachée : le minuteur et les jauges restent', () => {
        const vue = render(<HubClockWidgets {...BASE} horlogeVueParLesJoueurs={false} minuteurVuParLesJoueurs minuteurPose tensions={[JAUGE]} />);
        expect(vue.getByRole('timer').textContent?.replace(/\s/g, '')).toBe('05:42');
        expect(vue.getByText('Alerte de la station')).toBeTruthy();
    });
});
