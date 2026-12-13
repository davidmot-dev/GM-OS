import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useClockStore } from '../../store/useClockStore';
import { useSessionOSStore } from '../session/useSessionOSStore';
import { segmentDesHorloges } from '../remote/logic/segmentDesHorloges';
import { suivreLaCampagneOuverte } from './suivreLaCampagneOuverte';

/**
 * **T3 du chantier « Clock-OS voyage avec la campagne »**
 * (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350) : changer de
 * campagne échange l'horloge, dans la fenêtre du meneur, et seulement quand les deux magasins sont
 * rechargés.
 */

const horlogeInitiale = useClockStore.getState();
const jauge = (id: string, vue = true) => ({ id, name: id, totalSegments: 6, filledSegments: 2, vueParLesJoueurs: vue });

let arreter: (() => void) | null = null;

beforeEach(() => {
    useClockStore.setState(horlogeInitiale, true);
    useSessionOSStore.setState({ activeCampaignId: null });
});

afterEach(() => {
    arreter?.();
    arreter = null;
    vi.restoreAllMocks();
});

describe('le changement de campagne échange l’horloge (C1)', () => {
    it('la campagne déjà ouverte au branchement prend l’horloge d’aujourd’hui', () => {
        useClockStore.setState({ tensions: [jauge('aujourdhui')] });
        useSessionOSStore.setState({ activeCampaignId: 'a' });
        arreter = suivreLaCampagneOuverte({ estPret: () => true });
        expect(useClockStore.getState().campagneDeLHorloge).toBe('a');
        expect(useClockStore.getState().tensions).toEqual([jauge('aujourdhui')]);
    });

    it('ouvrir une autre campagne range la première, revenir la rend', () => {
        useSessionOSStore.setState({ activeCampaignId: 'a' });
        arreter = suivreLaCampagneOuverte({ estPret: () => true });
        useClockStore.setState({ tensions: [jauge('de-a')] });

        useSessionOSStore.setState({ activeCampaignId: 'b' });
        expect(useClockStore.getState().campagneDeLHorloge).toBe('b');
        expect(useClockStore.getState().tensions).toEqual([]);

        useSessionOSStore.setState({ activeCampaignId: 'a' });
        expect(useClockStore.getState().tensions).toEqual([jauge('de-a')]);
    });

    it('fermer la campagne (aucune ouverte) ne touche pas l’horloge', () => {
        useSessionOSStore.setState({ activeCampaignId: 'a' });
        arreter = suivreLaCampagneOuverte({ estPret: () => true });
        useClockStore.setState({ tensions: [jauge('de-a')] });
        useSessionOSStore.setState({ activeCampaignId: null });
        expect(useClockStore.getState().campagneDeLHorloge).toBe('a');
        expect(useClockStore.getState().tensions).toEqual([jauge('de-a')]);
    });

    it('un autre changement du magasin des campagnes ne range rien', () => {
        useSessionOSStore.setState({ activeCampaignId: 'a' });
        arreter = suivreLaCampagneOuverte({ estPret: () => true });
        const avant = useClockStore.getState();
        useSessionOSStore.setState({ lootPool: [] });
        expect(useClockStore.getState()).toBe(avant);
    });

    it('arrêter le suivi arrête l’échange', () => {
        useSessionOSStore.setState({ activeCampaignId: 'a' });
        arreter = suivreLaCampagneOuverte({ estPret: () => true });
        arreter();
        arreter = null;
        useSessionOSStore.setState({ activeCampaignId: 'b' });
        expect(useClockStore.getState().campagneDeLHorloge).toBe('a');
    });
});

describe('le démarrage : rien tant que les magasins ne sont pas rechargés', () => {
    it('avant le rechargement, un changement de campagne ne range rien ; après, si', () => {
        let pret = false;
        useSessionOSStore.setState({ activeCampaignId: 'a' });
        arreter = suivreLaCampagneOuverte({ estPret: () => pret });
        // ⛔ Ranger avant le rechargement écrirait l'état de départ par-dessus l'état enregistré.
        expect(useClockStore.getState().campagneDeLHorloge).toBeNull();
        useSessionOSStore.setState({ activeCampaignId: 'b' });
        expect(useClockStore.getState().campagneDeLHorloge).toBeNull();

        pret = true;
        useSessionOSStore.setState({ activeCampaignId: 'c' });
        expect(useClockStore.getState().campagneDeLHorloge).toBe('c');
    });

    it.each([
        ['l’horloge', useClockStore.persist],
        ['les campagnes', useSessionOSStore.persist],
    ] as const)('par défaut, il attend que %s soi(en)t relu(es), puis range à la fin de la relecture', (_nom, enRetard) => {
        vi.spyOn(useClockStore.persist, 'hasHydrated').mockReturnValue(true);
        vi.spyOn(useSessionOSStore.persist, 'hasHydrated').mockReturnValue(true);
        const relu = vi.spyOn(enRetard, 'hasHydrated').mockReturnValue(false);
        const finDeRelecture = vi.spyOn(enRetard, 'onFinishHydration');
        useSessionOSStore.setState({ activeCampaignId: 'a' });

        arreter = suivreLaCampagneOuverte();
        expect(useClockStore.getState().campagneDeLHorloge).toBeNull();

        relu.mockReturnValue(true);
        (finDeRelecture.mock.calls.at(-1)![0] as () => void)();
        expect(useClockStore.getState().campagneDeLHorloge).toBe('a');
    });
});

describe('les tablettes reçoivent la campagne ouverte (C3)', () => {
    it('après le changement, le segment des horloges ne porte plus aucune jauge de l’ancienne', () => {
        useSessionOSStore.setState({ activeCampaignId: 'a' });
        arreter = suivreLaCampagneOuverte({ estPret: () => true });
        useClockStore.setState({ tensions: [jauge('publique-a'), jauge('secrete-a', false)] });
        expect(segmentDesHorloges(useClockStore.getState()).tensions.map(j => j.id)).toEqual(['publique-a']);

        useSessionOSStore.setState({ activeCampaignId: 'b' });
        useClockStore.setState({ tensions: [jauge('publique-b')] });
        expect(segmentDesHorloges(useClockStore.getState()).tensions.map(j => j.id)).toEqual(['publique-b']);
        // Le rangement ne part pas vers les tablettes.
        expect(segmentDesHorloges(useClockStore.getState())).not.toHaveProperty('parCampagne');
    });
});
