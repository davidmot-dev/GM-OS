import { describe, it, expect, vi } from 'vitest';
import { createStore } from 'zustand';
import { createCampaignSlice, type CampaignSlice } from '../store/campaignSlice';
import { CLE_RECUS_SOURCES_NOC, lireRecusSourcesNoc } from './recusDesSourcesNoc';
import type { Campaign } from '../../../types/campaign.types';
vi.mock('./SessionBackupManager', () => ({ sessionBackupManager: {} }));
vi.mock('../useObsidianStore', () => ({ useObsidianStore: {} }));
describe('la fiche de Cabale conserve ses preuves dans le véritable slice de campagne', () => {
    it('un enregistrement ancien de la fiche ne supprime pas le reçu du raccord', () => {
        const recu = { id: 'tx-1', campagneId: 'noc', empreinte: 'avant', perdu: 1, remplace: null };
        const store = createStore<CampaignSlice>()(createCampaignSlice);
        store.setState({ campaigns: [{ id: 'noc', name: 'Recette', system: 'NOC', activeLocationIds: [], groupe: { sheetData: { [CLE_RECUS_SOURCES_NOC]: [recu] } } } satisfies Campaign] });
        store.getState().updateCampaign('noc', { groupe: { sheetData: { 'identity.name': 'L’Aiguille' } } });
        expect(lireRecusSourcesNoc(store.getState().campaigns[0].groupe!.sheetData)).toEqual([recu]);
        store.getState().updateCampaign('noc', { groupe: undefined });
        expect(store.getState().campaigns[0].groupe!.sheetData['identity.name']).toBe('L’Aiguille');
        store.getState().remoteEcrireLeGroupe('noc', 'ilya', { [CLE_RECUS_SOURCES_NOC]: 'faux', 'identity.name': 'Autre nom' });
        expect(lireRecusSourcesNoc(store.getState().campaigns[0].groupe!.sheetData)).toEqual([recu]);
    });
    it('une tentative de réécriture du reçu ne change aucune valeur de la campagne', () => {
        const recu = { id: 'tx-1', campagneId: 'noc', empreinte: 'avant', perdu: 1, remplace: null };
        const store = createStore<CampaignSlice>()(createCampaignSlice);
        store.setState({ campaigns: [{ id: 'noc', name: 'Recette', system: 'NOC', activeLocationIds: [], groupe: { sheetData: { [CLE_RECUS_SOURCES_NOC]: [recu] } } } satisfies Campaign] });
        expect(() => store.getState().updateCampaign('noc', { groupe: { sheetData: { [CLE_RECUS_SOURCES_NOC]: [{ ...recu, perdu: 0 }] } } })).toThrow();
        expect(lireRecusSourcesNoc(store.getState().campaigns[0].groupe!.sheetData)).toEqual([recu]);
    });
});
