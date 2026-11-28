import { afterEach, describe, expect, it, vi } from 'vitest';
import { appliquerCommande, terminerEcriture, type EtatEveil } from '../../../../outils/noc/eveil/moteur.mjs';
import { contexteRecette, etatRecette, ficheRecette } from '../../../../outils/noc/eveil/recette.mjs';
import { lireRecusEveil, refletEveil } from '../../session/logic/recusEveilNoc';
const mocks = vi.hoisted(() => ({ etat: {} as Record<string, unknown>, principale: true, ouverte: true, confirmer: vi.fn() }));
vi.mock('../../session/useSessionOSStore', () => ({ useSessionOSStore: { getState: () => mocks.etat } }));
vi.mock('../../session/logic/PersistenceService', () => ({ lEcritureEstOuverte: () => mocks.ouverte, confirmerEcritureDeSession: mocks.confirmer }));
vi.mock('../../../utils/windowRole', () => ({ isMainWindow: () => mocks.principale }));
import { lireRefletNatifEveil, terminerRaccordNatifEveil } from './raccordNatifEveilNoc';
afterEach(() => { vi.unstubAllGlobals(); mocks.principale = true; mocks.ouverte = true; mocks.confirmer.mockReset(); });
function banc() {
    const personnage = { id: 'ilya', campaignId: 'c', templateId: 'fiche-noc', sheetData: structuredClone(ficheRecette) };
    const players = [{ id: 'j', characters: [personnage] }];
    mocks.etat = { activeCampaignId: 'c', players, getActiveDriver: () => ({ corpusId: 'noc', templateId: 'fiche-noc' }), customSheetTemplates: [{ id: 'fiche-noc', sections: [{ fields: [{ id: 'progression' }] }] }],
        updateCharacter: vi.fn((_j, _p, maj: { sheetData: Record<string, unknown> }) => { personnage.sheetData = maj.sheetData; }) };
    let e: EtatEveil = appliquerCommande(etatRecette(), { id: 'reflet', charge: refletEveil('c', 'ilya', personnage.sheetData) }, { role: 'mj' }, contexteRecette);
    e = appliquerCommande(e, { id: 'preparer-depense', charge: { personnageId: 'ilya', transactionId: 'tx', projetId: 'clef', projetVersion: 1, fonction: null, mode: 'permanent', intermede: 'Après le retour' } }, { role: 'mj' }, contexteRecette);
    const lire = vi.fn(async () => ({ campagneId: mocks.etat.activeCampaignId, contexte: 7, modules: [{ id: 'noc-eveil-transcendance', vue: e }] }));
    const acquitterFiche = vi.fn(async (a: { personnageId: string; transactionId: string; appliquee: boolean; sortieForcee: boolean; detail: string }) => {
        e = terminerEcriture(e, a.personnageId, a.transactionId, a.appliquee, a.sortieForcee, a.detail); return { ok: true };
    });
    vi.stubGlobal('window', { appBridge: { modulesDuJeu: { lire, acquitterFiche } } });
    mocks.confirmer.mockImplementation(async (verifier: (s: unknown) => boolean) => { if (!verifier({ players: structuredClone(players) })) throw new Error('Reçu non relu'); });
    return { personnage, lire, acquitterFiche, etat: () => e };
}
describe('NOC-M4 : raccord du poste MJ', () => {
    it('relit le personnage de la campagne, sauvegarde la dépense puis acquitte', async () => {
        const b = banc(); expect(lireRefletNatifEveil('ilya').progression).toBe(4); await terminerRaccordNatifEveil('c', 'tx');
        expect(b.personnage.sheetData.progression).toBe(2); expect(lireRecusEveil(b.personnage.sheetData)).toHaveLength(1);
        expect(mocks.confirmer).toHaveBeenCalledOnce(); expect(b.acquitterFiche).toHaveBeenCalledOnce(); expect(b.etat().heros[0].projets[0].etat).toBe('reserve');
    });
    it('panne de persistance : reprise sans second débit', async () => {
        const b = banc(); mocks.confirmer.mockRejectedValueOnce(new Error('Sauvegarde en panne'));
        await expect(terminerRaccordNatifEveil('c', 'tx')).rejects.toThrow(/panne/); expect(b.acquitterFiche).not.toHaveBeenCalled();
        await terminerRaccordNatifEveil('c', 'tx'); expect(b.personnage.sheetData.progression).toBe(2); expect(lireRecusEveil(b.personnage.sheetData)).toHaveLength(1);
    });
    it('fiche changée depuis l’aperçu : pas de débit, annulation possible', async () => {
        const b = banc(); b.personnage.sheetData.progression = 8; await expect(terminerRaccordNatifEveil('c', 'tx')).rejects.toThrow(/changé/);
        expect(b.personnage.sheetData.progression).toBe(8); await terminerRaccordNatifEveil('c', 'tx', true); expect(b.etat().operations).toHaveLength(0);
    });
    it('changement de campagne après sauvegarde : aucun acquittement dans l’autre campagne', async () => {
        const b = banc(); mocks.confirmer.mockImplementationOnce(async () => { mocks.etat.activeCampaignId = 'autre'; });
        await expect(terminerRaccordNatifEveil('c', 'tx')).rejects.toThrow(/campagne/); expect(b.personnage.sheetData.progression).toBe(2); expect(b.acquitterFiche).not.toHaveBeenCalled();
        mocks.etat.activeCampaignId = 'c'; await terminerRaccordNatifEveil('c', 'tx'); expect(b.etat().operations).toHaveLength(1);
    });
    it('session fermée et fenêtre secondaire refusées', async () => {
        const b = banc(); mocks.ouverte = false; await expect(terminerRaccordNatifEveil('c', 'tx')).rejects.toThrow(/poste MJ/);
        mocks.ouverte = true; mocks.principale = false; await expect(terminerRaccordNatifEveil('c', 'tx')).rejects.toThrow(/poste MJ/); expect(b.personnage.sheetData.progression).toBe(4);
    });
    it('ancien modèle : pas de nouveau débit, annulation possible', async () => {
        const b = banc(); mocks.etat.customSheetTemplates = []; expect(() => lireRefletNatifEveil('ilya')).toThrow(/2.4.0/);
        await expect(terminerRaccordNatifEveil('c', 'tx')).rejects.toThrow(/2.4.0/); await terminerRaccordNatifEveil('c', 'tx', true); expect(b.personnage.sheetData.progression).toBe(4);
    });
    it('double clic concurrent : une seule dépense', async () => {
        const b = banc(); const premier = terminerRaccordNatifEveil('c', 'tx'); await expect(terminerRaccordNatifEveil('c', 'tx')).rejects.toThrow(/déjà en cours/); await premier;
        expect(b.acquitterFiche).toHaveBeenCalledOnce(); expect(b.personnage.sheetData.progression).toBe(2);
    });
});
