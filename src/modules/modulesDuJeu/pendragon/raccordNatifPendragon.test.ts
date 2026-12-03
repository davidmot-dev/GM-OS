import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Ecriture } from '../../../../outils/pendragon/modules/commun';
const simulation = vi.hoisted(() => ({ principal: true, ouvert: true, etat: {} as Record<string, unknown>, confirmer: vi.fn(), acquitter: vi.fn(), lire: vi.fn(), ecrire: vi.fn() }));
vi.mock('../../../utils/windowRole', () => ({ isMainWindow: () => simulation.principal }));
vi.mock('../../session/useSessionOSStore', () => ({ useSessionOSStore: { getState: () => simulation.etat } }));
vi.mock('../../session/logic/PersistenceService', () => ({ lEcritureEstOuverte: () => simulation.ouvert, confirmerEcritureDeSession: (...a: unknown[]) => simulation.confirmer(...a) }));
import { terminerCreationNativePendragon, terminerRaccordNatifPendragon } from './raccordNatifPendragon';
import type { Creation } from '../../../../outils/pendragon/modules/famille';
const w: Ecriture = { id: 'pdr-4', campagneId: 'c', personnageId: 'alice', avant: { skills_sword_value: 17 }, apres: { skills_sword_value: 18 }, motif: 'Hiver 510' };
beforeEach(() => {
    vi.clearAllMocks(); simulation.principal = true; simulation.ouvert = true;
    const joueurs = [{ id: 'joueur-a', characters: [{ id: 'alice', campaignId: 'c', templateId: 'tpl-pdr', name: 'Aélis', sheetData: { skills_sword_value: 17 } }] }, { id: 'joueur-b', characters: [{ id: 'bob', campaignId: 'c', templateId: 'tpl-pdr', name: 'Meirion', sheetData: { skills_sword_value: 12 } }] }];
    simulation.ecrire.mockImplementation((joueurId, personnageId, maj) => { const p = joueurs.find(j => j.id === joueurId)?.characters.find(p => p.id === personnageId); if (p) Object.assign(p, maj); });
    simulation.etat = { players: joueurs, activeCampaignId: 'c', customSheetTemplates: [{ id: 'tpl-pdr', sections: [{ fields: [{ id: 'skills_sword_value', label: 'Épée' }] }] }], customGameDrivers: [],
        getActiveDriver: () => ({ corpusId: 'pendragon', jet: { pendragon: { caracteristiques: [], passions: [], experience: { skills_sword_value: 'experience_sword' }, opposes: {}, gloire: 'identity_glory' } } }), updateCharacter: simulation.ecrire };
    simulation.lire.mockResolvedValue({ campagneId: 'c', contexte: 5, modules: [{ id: 'pendragon-hiver', vue: { ecriture: w } }] }); simulation.acquitter.mockResolvedValue({ ok: true });
    simulation.confirmer.mockImplementation(async (verifier: (d: unknown) => boolean) => { if (!verifier(JSON.parse(JSON.stringify(simulation.etat)))) throw new Error('Relecture durable échouée.'); });
    Object.defineProperty(window, 'appBridge', { configurable: true, value: { modulesDuJeu: { lire: simulation.lire, acquitterFiche: simulation.acquitter } } });
});
const creation: Creation = { id: 'succ-4', campagneId: 'c', personnageId: 'alice', membreId: 'mem-1', nom: 'Élen', naissance: 490, gloire: 500, dateReference: 504, parents: [{ nom: 'Aélis', gloire: 2000, chevalier: true }], particularite: 'Courtoisie', decisions: 'Création à compléter.', statut: 'a-completer' };
function preparerCreation() {
    simulation.etat.getActiveDriver = () => ({ id: 'pdr', corpusId: 'pendragon', jet: { pendragon: {} } });
    const ajouter = vi.fn((joueurId, c) => {
        const joueurs = simulation.etat.players as { id: string; characters: Record<string, unknown>[] }[];
        joueurs.find(j => j.id === joueurId)!.characters.push({ ...c, id: 'nouvel-heritier' });
    });
    simulation.etat.addCharacterToPlayer = ajouter;
    simulation.lire.mockResolvedValue({ campagneId: 'c', contexte: 5, modules: [{ id: 'pendragon-famille', vue: { creation } }] }); return ajouter;
}
describe('M5 · création native de l’héritier', () => {
    it('crée par addCharacterToPlayer sous le bon joueur et garde le prédécesseur intact', async () => {
        const ajouter = preparerCreation(), avant = JSON.stringify(simulation.etat.players);
        await terminerCreationNativePendragon(creation);
        expect(ajouter).toHaveBeenCalledWith('joueur-a', expect.objectContaining({ name: 'Élen', campaignId: 'c', templateId: 'tpl-pdr', systemId: 'pdr', portraitUrl: expect.stringMatching(/^data:/), sheetData: expect.objectContaining({ identity_glory: 500, __successionPendragon: expect.any(Object) }) }));
        const joueurs = simulation.etat.players as { characters: { id: string }[] }[];
        expect(joueurs[0]!.characters[0]).toEqual(JSON.parse(avant)[0].characters[0]); expect(joueurs[1]!.characters).toEqual(JSON.parse(avant)[1].characters);
        expect(simulation.acquitter).toHaveBeenCalledWith(expect.objectContaining({ moduleId: 'pendragon-famille', appliquee: true, detail: '{"personnageCreeId":"nouvel-heritier"}' }));
    });
    it('reprend après panne durable puis acquitte le même enfant, même si Annuler a été choisi', async () => {
        const ajouter = preparerCreation(); simulation.confirmer.mockRejectedValueOnce(new Error('Disque'));
        await expect(terminerCreationNativePendragon(creation)).rejects.toThrow(); expect(simulation.acquitter).not.toHaveBeenCalled();
        await terminerCreationNativePendragon(creation, true); expect(ajouter).toHaveBeenCalledTimes(1); expect(simulation.acquitter).toHaveBeenCalledWith(expect.objectContaining({ appliquee: true }));
    });
    it.each(['autre-fenetre', 'session-fermee', 'autre-campagne', 'autre-bilan'])('refuse la création depuis %s', async cas => {
        const ajouter = preparerCreation();
        if (cas === 'autre-fenetre') simulation.principal = false;
        if (cas === 'session-fermee') simulation.ouvert = false;
        if (cas === 'autre-campagne') simulation.etat.activeCampaignId = 'autre';
        if (cas === 'autre-bilan') simulation.lire.mockResolvedValue({ campagneId: 'c', modules: [] });
        await expect(terminerCreationNativePendragon(creation)).rejects.toThrow(); expect(ajouter).not.toHaveBeenCalled(); expect(simulation.acquitter).not.toHaveBeenCalled();
    });
});
describe('écrivain natif Pendragon', () => {
    it('écrit seulement sur le chevalier de campagne par updateCharacter, puis acquitte après relecture', async () => {
        await terminerRaccordNatifPendragon('pendragon-hiver', w);
        expect(simulation.ecrire).toHaveBeenCalledWith('joueur-a', 'alice', { sheetData: expect.objectContaining({ skills_sword_value: 18, __recusModulesPendragon: expect.any(Array) }) });
        expect(simulation.ecrire).toHaveBeenCalledTimes(1); expect(simulation.confirmer).toHaveBeenCalledTimes(1);
        expect(simulation.acquitter).toHaveBeenCalledWith(expect.objectContaining({ campagneId: 'c', personnageId: 'alice', transactionId: w.id, appliquee: true }));
    });
    it.each(['autre-fenetre', 'session-fermee', 'autre-campagne'])('refuse %s sans toucher la fiche', async cas => {
        if (cas === 'autre-fenetre') simulation.principal = false;
        if (cas === 'session-fermee') simulation.ouvert = false;
        if (cas === 'autre-campagne') simulation.etat.activeCampaignId = 'autre';
        await expect(terminerRaccordNatifPendragon('pendragon-hiver', w)).rejects.toThrow();
        expect(simulation.ecrire).not.toHaveBeenCalled(); expect(simulation.acquitter).not.toHaveBeenCalled();
    });
    it('après échec durable, reprend le reçu sans repayer le gain', async () => {
        simulation.confirmer.mockRejectedValueOnce(new Error('Disque indisponible'));
        await expect(terminerRaccordNatifPendragon('pendragon-hiver', w)).rejects.toThrow(); expect(simulation.acquitter).not.toHaveBeenCalled();
        await terminerRaccordNatifPendragon('pendragon-hiver', w);
        expect(simulation.ecrire.mock.calls.at(-1)?.[2].sheetData.skills_sword_value).toBe(18);
        expect(simulation.ecrire.mock.calls.at(-1)?.[2].sheetData.__recusModulesPendragon).toHaveLength(1);
        expect(simulation.acquitter).toHaveBeenCalledTimes(1);
    });
});
