import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { NexusCampaignState } from './nexus.types';
import type { FantasyCalendar } from '../../../store/useClockStore';

/**
 * **Les horloges d'une campagne partent dans l'archive `.gmos` et en reviennent** — chantier
 * « Clock-OS voyage avec la campagne », T5, C4 et C5
 * (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350).
 *
 * Sur le modèle de `echellesDansLArchive.test.ts` : l'export, l'import, la copie, une archive
 * d'avant.
 */

const CAMPAGNE = 'camp-1';

const etat = {
    campaigns: [{ id: CAMPAGNE, name: 'Les égouts', system: 'jeu-maison' }],
    entities: [], players: [], sessions: [], atlasMaps: [],
    wikiEntries: [], timelineEvents: [], clues: [], actes: [], scenes: [],
    decks: [], deckStates: {}, customGameDrivers: [{ id: 'jeu-maison', name: 'Jeu maison' }],
    customSheetTemplates: [],
    getActiveDriver: () => null,
};

vi.mock('../../session/useSessionOSStore', () => ({
    useSessionOSStore: { getState: () => etat, setState: vi.fn() },
}));
vi.mock('../../sound/useSoundStore', () => ({ useSoundStore: { getState: () => ({ atmospheres: [] }) } }));
vi.mock('../../music/useMusicStore', () => ({ useMusicStore: { getState: () => ({ playlists: [] }) } }));
vi.mock('../../../stores/useMediaStore', () => ({ useMediaStore: { getState: () => ({}) } }));
vi.mock('../../../stores/useToastStore', () => ({ gmToast: vi.fn() }));
vi.mock('../../journal/useJournalStore', () => ({
    useJournalStore: { getState: () => ({ journals: [] }), setState: vi.fn() },
}));

const { nexusService } = await import('./NexusService');
const { clonerLaCampagne } = await import('./clonerLaCampagne');
const { useClockStore } = await import('../../../store/useClockStore');
const { etatDUsine } = await import('../../clock/logic/horlogeDeLaCampagne');

const injecter = (paquet: NexusCampaignState) =>
    (nexusService as unknown as { injectState: (s: NexusCampaignState) => void }).injectState(paquet);

/** Ce qu'une archive devient une fois écrite puis relue. */
const archive = () => JSON.parse(JSON.stringify(nexusService.scrapeCampaignData(CAMPAGNE))) as NexusCampaignState;

const jauge = (id: string) => ({ id, name: id, totalSegments: 6, filledSegments: 2 });
const calendrier = (id: string, mois = 1) => ({
    id, name: id,
    months: Array.from({ length: mois }, (_, i) => ({ name: `M${i}`, days: 30 })),
    daysPerWeek: 7, hoursPerDay: 24, minutesPerHour: 60, secondsPerMinute: 60,
}) as unknown as FantasyCalendar;
const horlogeInitiale = useClockStore.getState();

beforeEach(() => {
    vi.clearAllMocks();
    useClockStore.setState(horlogeInitiale, true);
    useClockStore.setState({
        ...etatDUsine(1_000),
        tensions: [jauge('ouverte')],
        activeCalendarId: 'harptos',
        timerIsRunning: true,
        calendars: { harptos: calendrier('harptos') },
        campagneDeLHorloge: CAMPAGNE,
        parCampagne: { autre: { ...etatDUsine(2_000), tensions: [jauge('de-l-autre')] } },
    });
});

describe('l’export (C4)', () => {
    it('emporte l’horloge de la campagne quand elle est ouverte, minuteur arrêté', () => {
        const paquet = nexusService.scrapeCampaignData(CAMPAGNE);
        expect(paquet.horloges?.tensions).toEqual([jauge('ouverte')]);
        expect(paquet.horloges?.timerIsRunning).toBe(false);
        expect(paquet.horloges).not.toHaveProperty('parCampagne');
    });

    it('emporte l’horloge rangée quand une autre campagne est ouverte', () => {
        useClockStore.setState({
            campagneDeLHorloge: 'autre',
            tensions: [jauge('de-l-autre')],
            parCampagne: { [CAMPAGNE]: { ...etatDUsine(3_000), tensions: [jauge('rangee')] } },
        });
        expect(nexusService.scrapeCampaignData(CAMPAGNE).horloges?.tensions).toEqual([jauge('rangee')]);
    });

    it('emporte la définition du calendrier choisi, pas toute la bibliothèque', () => {
        useClockStore.setState({ calendars: { harptos: calendrier('harptos'), eberron: calendrier('eberron') } });
        const paquet = nexusService.scrapeCampaignData(CAMPAGNE);
        expect(paquet.calendrierChoisi).toEqual(calendrier('harptos'));
        expect(paquet).not.toHaveProperty('calendars');
    });

    it('sans calendrier choisi, l’horloge part seule', () => {
        useClockStore.setState({ activeCalendarId: null });
        const paquet = nexusService.scrapeCampaignData(CAMPAGNE);
        expect(paquet.horloges?.activeCalendarId).toBeNull();
        expect(paquet).not.toHaveProperty('calendrierChoisi');
    });

    it('n’ajoute rien pour une campagne qui n’a jamais eu d’horloge', () => {
        useClockStore.setState({ campagneDeLHorloge: 'autre', parCampagne: {} });
        const paquet = nexusService.scrapeCampaignData(CAMPAGNE);
        expect(paquet).not.toHaveProperty('horloges');
        expect(paquet).not.toHaveProperty('calendrierChoisi');
    });
});

describe('l’import (C4)', () => {
    it('range l’horloge sous la campagne importée quand une autre est ouverte', () => {
        const paquet = archive();
        useClockStore.setState({ campagneDeLHorloge: 'autre', tensions: [jauge('de-l-autre')], parCampagne: {} });
        injecter(paquet);
        expect(useClockStore.getState().parCampagne[CAMPAGNE].tensions).toEqual([jauge('ouverte')]);
        expect(useClockStore.getState().tensions).toEqual([jauge('de-l-autre')]);
    });

    it('remplace l’horloge ouverte quand la campagne importée est celle qui est ouverte', () => {
        const paquet = archive();
        useClockStore.setState({ tensions: [jauge('a-remplacer')] });
        injecter(paquet);
        expect(useClockStore.getState().tensions).toEqual([jauge('ouverte')]);
        expect(useClockStore.getState().parCampagne).not.toHaveProperty(CAMPAGNE);
    });

    it('suit le nouvel identifiant d’une copie de la campagne', () => {
        let n = 0;
        const copie = clonerLaCampagne(archive(), prefixe => `${prefixe}-copie-${++n}`);
        injecter(copie);
        expect(useClockStore.getState().parCampagne[copie.campaign.id].tensions).toEqual([jauge('ouverte')]);
        // L'original garde la sienne.
        expect(useClockStore.getState().tensions).toEqual([jauge('ouverte')]);
        expect(useClockStore.getState().campagneDeLHorloge).toBe(CAMPAGNE);
    });

    it('ajoute le calendrier choisi à la bibliothèque s’il n’y est pas, sans écraser celui du même nom', () => {
        const paquet = archive();
        useClockStore.setState({ campagneDeLHorloge: 'autre', calendars: {} });
        injecter(paquet);
        expect(useClockStore.getState().calendars).toEqual({ harptos: calendrier('harptos') });

        useClockStore.setState({ calendars: { harptos: calendrier('harptos', 3) } });
        injecter(paquet);
        expect(useClockStore.getState().calendars.harptos.months).toHaveLength(3);
    });

    it('⛔ un calendrier sans mois n’entre pas dans la bibliothèque', () => {
        const paquet = { ...archive(), calendrierChoisi: calendrier('harptos', 0) };
        useClockStore.setState({ campagneDeLHorloge: 'autre', calendars: {} });
        injecter(paquet);
        expect(useClockStore.getState().calendars).toEqual({});
    });
});

describe('une archive d’avant (C5)', () => {
    it('s’importe sans toucher à aucune horloge', () => {
        const ancienne = archive();
        delete ancienne.horloges;
        delete ancienne.calendrierChoisi;
        useClockStore.setState({ campagneDeLHorloge: 'autre', tensions: [jauge('de-l-autre')], parCampagne: {} });
        const avant = useClockStore.getState();
        injecter(ancienne);
        expect(useClockStore.getState().tensions).toBe(avant.tensions);
        expect(useClockStore.getState().parCampagne).toEqual({});
    });

    it('une horloge illisible est ignorée', () => {
        const paquet = { ...archive(), horloges: 'abîmée' } as unknown as NexusCampaignState;
        useClockStore.setState({ campagneDeLHorloge: 'autre', parCampagne: {} });
        injecter(paquet);
        expect(useClockStore.getState().parCampagne).toEqual({});
    });
});
