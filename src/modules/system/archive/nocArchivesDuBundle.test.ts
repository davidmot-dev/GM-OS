import { afterEach, describe, expect, it, vi } from 'vitest';
import { nexusService } from './NexusService';
import { clonerLaCampagne } from './clonerLaCampagne';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useModulesDuJeuMJ } from '../../modulesDuJeu/magasins';
import { creerRecette, imageDeRecette } from '../../../../outils/noc/archives/recette.mjs';
import { migrerEtat, vuePour, type VueArchivesJoueur } from '../../../../outils/noc/archives/moteur.mjs';
import type { GameDriver } from '../../../types/drivers';
vi.mock('../../../stores/useToastStore', () => ({ gmToast: vi.fn() }));
const pilote: GameDriver = { id: 'custom-noc-recette', name: 'NOC', corpusId: 'noc', author: 'Recette', version: '2.3.0', description: '', emoji: '', templateId: 'noc-recette',
    dice: { engine: 'standard', defaultDice: '1d6', logic: 'sum' }, combat: { statsToTrack: [], initiativeFormula: '' },
    modulesDuJeu: [{ id: 'noc-administration' }, { id: 'noc-sources-factions' }, { id: 'noc-archives-cladogrammes' }] };
afterEach(() => { useModulesDuJeuMJ.setState({ sauvegarde: undefined }); });
describe('NOC-M3 dans l’extraction réelle de l’archive de campagne', () => {
    it('emporte l’état privé et les octets portables, conserve la fiche et les références M1/M2/M3', () => {
        const e = creerRecette();
        useSessionOSStore.setState({ campaigns: [{ id: 'noc-export-M3', name: 'Recette', system: pilote.id, activeLocationIds: [], groupe: { sheetData: { 'identity.name': 'L’Aiguille' } } }],
            customGameDrivers: [pilote], customSheetTemplates: [], players: [], entities: [], sessions: [], atlasMaps: [] });
        useModulesDuJeuMJ.setState({ sauvegarde: { version: 1, campagnes: { 'noc-export-M3': { 'noc-archives-cladogrammes': { versionDonnees: 1, donnees: e } } } } });
        const avant = JSON.stringify(useSessionOSStore.getState().campaigns);
        const archive = nexusService.scrapeCampaignData('noc-export-M3');
        expect(archive.modulesDuJeu?.['noc-archives-cladogrammes'].donnees).toEqual(e);
        expect(JSON.stringify(archive.modulesDuJeu)).toContain(imageDeRecette.media.source); expect(archive.requiredDriverData?.[0]?.modulesDuJeu).toEqual(pilote.modulesDuJeu);
        expect(JSON.stringify(useSessionOSStore.getState().campaigns)).toBe(avant);
        const relu = JSON.parse(JSON.stringify(archive));
        expect(migrerEtat(relu.modulesDuJeu['noc-archives-cladogrammes'].donnees, 1)).toEqual(e);
        const copie = clonerLaCampagne(relu, prefixe => `${prefixe}-nouveau`);
        const restaure = migrerEtat(copie.modulesDuJeu!['noc-archives-cladogrammes'].donnees, 1);
        expect(restaure.images[0].media.source).toBe(imageDeRecette.media.source);
        expect((vuePour(restaure, { role: 'joueur', personnageId: 'ilya' }) as VueArchivesJoueur).publications).toHaveLength(1);
    });
});
