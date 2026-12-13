import { beforeEach, describe, expect, it } from 'vitest';
import { construireLaSauvegarde, SessionService } from './SessionService';
import { useClockStore } from './useClockStore';
import { useSessionOSStore } from '../modules/session/useSessionOSStore';
import { validateSession } from '../types/schemas';
import { etatDUsine } from '../modules/clock/logic/horlogeDeLaCampagne';

/**
 * **Tout Clock-OS entre dans la sauvegarde** — chantier « Clock-OS voyage avec la campagne », T4,
 * C6 et C7 (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350).
 *
 * Jusqu'au 13/12/2026, la sauvegarde complète et l'automatique ne portaient de Clock-OS que
 * l'heure : les jauges et les calendriers ne vivaient que dans le stockage local. Ici, le chemin
 * entier : ce qui part, ce que le schéma laisse traverser, ce que la restauration rend.
 */

const jauge = (id: string) => ({ id, name: id, totalSegments: 6, filledSegments: 2 });
const horlogeInitiale = useClockStore.getState();

beforeEach(() => {
    useClockStore.setState(horlogeInitiale, true);
    useClockStore.setState({
        tensions: [jauge('de-a')],
        campagneDeLHorloge: 'a',
        parCampagne: { b: { ...etatDUsine(5), tensions: [jauge('de-b')] } },
    });
    useSessionOSStore.setState({ activeCampaignId: 'a' });
});

describe('les horloges entrent dans la sauvegarde (C6)', () => {
    it('la sauvegarde porte toutes les campagnes', () => {
        const clock = construireLaSauvegarde().modules.clock as { parCampagne?: Record<string, { tensions: unknown[] }> };
        expect(clock.parCampagne?.b.tensions).toEqual([jauge('de-b')]);
    });

    it('et le schéma les laisse traverser', () => {
        const relue = validateSession(construireLaSauvegarde());
        const clock = relue.modules.clock as { ouverte?: { tensions: unknown[] }; parCampagne?: Record<string, unknown> };
        expect(clock.ouverte?.tensions, 'l’état ouvert a été jeté à la validation — `modules.clock` ne le nomme pas')
            .toEqual([jauge('de-a')]);
        expect(Object.keys(clock.parCampagne ?? {})).toEqual(['b']);
    });

    it('la restauration rend les jauges de chaque campagne', async () => {
        const sauvee = validateSession(construireLaSauvegarde());
        useClockStore.setState({ tensions: [], parCampagne: {} });
        await SessionService.distributeData(sauvee);
        expect(useClockStore.getState().tensions).toEqual([jauge('de-a')]);
        expect(useClockStore.getState().parCampagne.b.tensions).toEqual([jauge('de-b')]);
    });

    it('après la restauration, l’horloge ouverte est celle de la campagne ouverte', async () => {
        // Clock-OS seul : la sauvegarde entière rouvrirait aussi la campagne « a ».
        const sauvee = validateSession({ modules: { clock: construireLaSauvegarde().modules.clock } });
        useSessionOSStore.setState({ activeCampaignId: 'b' });
        await SessionService.distributeData(sauvee);
        expect(useClockStore.getState().campagneDeLHorloge).toBe('b');
        expect(useClockStore.getState().tensions).toEqual([jauge('de-b')]);
        expect(useClockStore.getState().parCampagne.a.tensions).toEqual([jauge('de-a')]);
    });
});

describe('une sauvegarde d’avant n’efface aucune jauge (C7)', () => {
    it('l’heure seule ne rend que l’heure', async () => {
        await SessionService.distributeData(validateSession({ modules: { clock: { timestamp: 60_000 } } }));
        expect(useClockStore.getState().timestamp).toBe(60_000);
        expect(useClockStore.getState().tensions).toEqual([jauge('de-a')]);
        expect(useClockStore.getState().parCampagne.b.tensions).toEqual([jauge('de-b')]);
    });
});
