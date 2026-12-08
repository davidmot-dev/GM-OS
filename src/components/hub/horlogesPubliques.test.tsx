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

    /* David, 08/12/2026, sur la Fire : une jauge s'étirait à la hauteur de l'astrolabe. */
    it('les jauges ont leur ligne, sous l’horloge et le minuteur', () => {
        const vue = render(<HubHorlogesPubliques {...BASE} horlogeVueParLesJoueurs minuteurVuParLesJoueurs minuteurPose
            tensions={[JAUGE, { ...JAUGE, id: 'air', name: 'Air' }]} familleDeLHorloge="astrolabe" familleDuMinuteur="sablier" />);
        const instruments = vue.container.querySelector('[data-instruments-publics]');
        const jauges = vue.container.querySelector('[data-jauges-publiques]');
        expect(instruments?.children).toHaveLength(2);
        expect(jauges?.children).toHaveLength(2);
        expect(instruments?.compareDocumentPosition(jauges!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(jauges?.querySelector('svg[data-forme]')?.getAttribute('width')).toBe('72');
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

/**
 * § 331, T9 (08/12/2026) : la tablette et le Player Hub dessinent l'instrument
 * que voit le meneur, réduit à leur place ; sans famille, le rendu d'avant.
 */
describe('les instruments du jeu chez les joueurs', () => {
    it('la tablette dessine la famille de l’horloge et celle du minuteur', () => {
        const vue = render(<HubHorlogesPubliques {...BASE} horlogeVueParLesJoueurs minuteurVuParLesJoueurs minuteurPose
            tensions={[{ ...JAUGE, forme: 'reservoir' }]} familleDeLHorloge="solaire" familleDuMinuteur="sablier" />);
        expect(vue.container.querySelector('[data-aiguille="heures"]')).not.toBeNull();
        expect(vue.container.querySelector('[data-sable]')).not.toBeNull();
        expect(vue.getByRole('timer').textContent).toBe('05:42');
        // La jauge prend la jarre du solaire et les couleurs du thème.
        expect(vue.container.querySelector('svg[data-forme="reservoir"] [data-niveau]')).not.toBeNull();
    });

    it('le Player Hub aussi, réduit à son panneau', () => {
        const vue = render(<HubClockWidgets {...BASE} horlogeVueParLesJoueurs minuteurVuParLesJoueurs minuteurPose
            tensions={[]} familleDeLHorloge="astrolabe" familleDuMinuteur="solaire" />);
        expect(vue.container.querySelector('[data-secteur-allume]')).not.toBeNull();
        expect(vue.container.querySelector('[data-eau]')).not.toBeNull();
    });

    it('sans famille, le rendu compact d’avant', () => {
        const vue = render(<HubHorlogesPubliques {...BASE} horlogeVueParLesJoueurs minuteurVuParLesJoueurs={false} minuteurPose tensions={[]} />);
        expect(vue.container.querySelector('[data-aiguille]')).toBeNull();
        expect(vue.getByText(/^\d\d:42$/)).toBeTruthy();
    });
});
