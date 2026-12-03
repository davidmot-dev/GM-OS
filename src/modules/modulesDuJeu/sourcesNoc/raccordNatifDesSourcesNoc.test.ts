import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GameDriver } from '../../../types/drivers';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useRessourcesDeTableStore } from '../../table/useRessourcesDeTableStore';
import { lireCabaleNative } from './raccordNatifDesSourcesNoc';

const reservesInitiales = useRessourcesDeTableStore.getState().reserves;
afterEach(() => {
    vi.restoreAllMocks();
    useRessourcesDeTableStore.setState({ reserves: reservesInitiales });
});
function banc(destination = 'Menace', presente = true) {
    const pilote = {
        id: 'noc', corpusId: 'noc', ficheDeGroupe: {}, jet: { destin: { fiel: 'Fiel' } },
        ressourcesDeTable: [
            { id: 'Fiel', label: 'Fiel', depart: 0, debordement: { vers: destination } },
            ...(presente ? [{ id: destination, label: 'Menace', depart: 0 }] : []),
        ],
    } as unknown as GameDriver;
    const ancien = useSessionOSStore.getState();
    vi.spyOn(useSessionOSStore, 'getState').mockReturnValue({
        ...ancien, activeCampaignId: 'campagne', getActiveDriver: () => pilote,
        campaigns: [{ id: 'campagne', name: 'NOC', system: 'noc', activeLocationIds: [],
            groupe: { sheetData: { 'identity.name': 'Les Veilleurs' }, donneesModifieesLe: 0 } }],
    });
    useRessourcesDeTableStore.setState({ reserves: { campagne: { Menace: 2, adversite: 4, menace: 9 } } });
}
describe('la Menace native des Sources NOC suit la déclaration du pilote', () => {
    it('lit Menace avec la casse du pilote, sans confondre une réserve homonyme', () => {
        banc();
        expect(lireCabaleNative()?.reflet).toMatchObject({ nom: 'Les Veilleurs', menace: 2 });
    });
    it('suit une autre destination déclarée du débordement du Fiel', () => {
        banc('adversite');
        expect(lireCabaleNative()?.reflet.menace).toBe(4);
    });
    it('refuse une destination absente plutôt que fabriquer une réserve à zéro', () => {
        banc('absente', false);
        expect(lireCabaleNative()).toBeNull();
    });
});
