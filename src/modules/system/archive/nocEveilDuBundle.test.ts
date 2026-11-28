import { afterEach, describe, expect, it, vi } from 'vitest';
import { nexusService } from './NexusService';
import { clonerLaCampagne } from './clonerLaCampagne';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useModulesDuJeuMJ } from '../../modulesDuJeu/magasins';
import { etatRecette, contexteRecette, ficheRecette } from '../../../../outils/noc/eveil/recette.mjs';
import { appliquerCommande, migrerEtat, terminerEcriture } from '../../../../outils/noc/eveil/moteur.mjs';
import { appliquerDepenseEveil, lireRecusEveil, recuPourEveil, refletEveil } from '../../session/logic/recusEveilNoc';
import type { GameDriver } from '../../../types/drivers';
import type { Player } from '../../../types/player.types';
vi.mock('../../../stores/useToastStore', () => ({ gmToast: vi.fn() }));
const moduleId = 'noc-eveil-transcendance', campagneId = 'noc-export-M4';
const pilote: GameDriver = { id: 'custom-noc-M4', name: 'NOC', corpusId: 'noc', author: 'Recette', version: '2.4.0', description: '', emoji: '', templateId: 'fiche-noc',
    dice: { engine: 'standard', defaultDice: '1d6', logic: 'sum' }, combat: { statsToTrack: [], initiativeFormula: '' },
    modulesDuJeu: [{ id: 'noc-administration' }, { id: 'noc-sources-factions' }, { id: 'noc-archives-cladogrammes' }, { id: moduleId }] };
afterEach(() => { useModulesDuJeuMJ.setState({ sauvegarde: undefined }); });
function archive(apresAck: boolean) {
    let e = appliquerCommande(etatRecette(), { id: 'reflet', charge: refletEveil(campagneId, 'ilya', ficheRecette) }, { role: 'mj' }, contexteRecette);
    e = appliquerCommande(e, { id: 'preparer-depense', charge: { personnageId: 'ilya', transactionId: 'tx', projetId: 'clef', projetVersion: 1, fonction: null, mode: 'permanent', intermede: 'Après le retour' } }, { role: 'mj' }, contexteRecette);
    const w = e.ecriture!, paye = appliquerDepenseEveil(ficheRecette, w);
    if (apresAck) e = terminerEcriture(e, 'ilya', w.id, true, false, 'Reçu relu');
    const joueurs: Player[] = [{ id: 'j', realName: 'Recette', avatarUrl: '', isOnline: false, characters: [{ id: 'ilya', name: 'Ilya', portraitUrl: '', campaignId: campagneId, templateId: 'fiche-noc', hp: 10, maxHp: 10, sheetData: paye.donnees }] }];
    useSessionOSStore.setState({ campaigns: [{ id: campagneId, name: 'Recette', system: pilote.id, activeLocationIds: [] }], customGameDrivers: [pilote], customSheetTemplates: [], players: joueurs, entities: [], sessions: [], atlasMaps: [] });
    useModulesDuJeuMJ.setState({ sauvegarde: { version: 1, campagnes: { [campagneId]: { [moduleId]: { versionDonnees: 1, donnees: e } } } } });
    return { bundle: nexusService.scrapeCampaignData(campagneId), w };
}
describe('NOC-M4 : extraction native et clonage des preuves de dépense', () => {
    it('conserve la Progression, le reçu et le projet financé dans le même export', () => {
        const { bundle } = archive(true), relu = JSON.parse(JSON.stringify(bundle));
        const e = migrerEtat(relu.modulesDuJeu[moduleId].donnees, 1), fiche = relu.players[0].characters[0];
        expect(fiche.sheetData.progression).toBe(2); expect(lireRecusEveil(fiche.sheetData)).toHaveLength(1);
        expect(e.operations).toHaveLength(1); expect(e.heros[0].projets[0].etat).toBe('reserve');
        expect(relu.requiredDriverData[0].modulesDuJeu).toEqual(pilote.modulesDuJeu);
    });
    it('une copie après débit et avant acquittement garde un reçu correspondant aux nouveaux identifiants', () => {
        const { bundle } = archive(false); let n = 0; const copie = clonerLaCampagne(bundle, p => `${p}-copie-${++n}`);
        const e = migrerEtat(copie.modulesDuJeu![moduleId].donnees, 1), fiche = copie.players![0].characters[0], w = e.ecriture!;
        expect(e.ecriture?.interrompue).toBe(true); expect(w.personnageId).toBe(fiche.id); expect(w.campagneId).toBe(copie.campaign.id);
        expect(recuPourEveil(fiche.sheetData!, w)).toBeDefined(); expect(appliquerDepenseEveil(fiche.sheetData!, w).nouvelle).toBe(false);
        expect(fiche.sheetData?.progression).toBe(2); expect(terminerEcriture(e, fiche.id, w.id, true, false, 'Reprise du reçu copié').operations).toHaveLength(1);
    });
});
