import type { VueEveilMJ } from '../../../../outils/noc/eveil/moteur.mjs';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { confirmerEcritureDeSession, lEcritureEstOuverte } from '../../session/logic/PersistenceService';
import { refletEveil, recuPourEveil } from '../../session/logic/recusEveilNoc';
import { isMainWindow } from '../../../utils/windowRole';
import { executerRaccordEveil } from './raccordEveilNoc';
export function lireHerosNatifEveil(personnageId: string, campagneId?: string) {
    const s = useSessionOSStore.getState(), id = campagneId ?? s.activeCampaignId;
    const pilote = s.getActiveDriver();
    if (!id || s.activeCampaignId !== id || pilote?.corpusId !== 'noc') throw new Error('Revenir à la campagne NOC de cette dépense.');
    const joueur = s.players.find(j => j.characters.some(c => c.id === personnageId && c.campaignId === id));
    const fiche = joueur?.characters.find(c => c.id === personnageId && c.campaignId === id);
    const modele = s.customSheetTemplates.find(t => t.id === fiche?.templateId);
    if (!joueur || !fiche) throw new Error('Fiche du Héros absente de cette campagne.');
    const compatible = fiche.templateId === pilote.templateId && !!modele?.sections.flatMap(s => s.fields).some(f => f.id === 'progression');
    return { campagneId: id, joueur, fiche, compatible };
}
export function lireRefletNatifEveil(personnageId: string) {
    const { campagneId, fiche, compatible } = lireHerosNatifEveil(personnageId);
    if (!compatible) throw new Error('Fiche NOC 2.4.0 requise ; réimporter le pilote avec Remplacer.');
    return refletEveil(campagneId, fiche.id, fiche.sheetData ?? {});
}
const verrous = new Set<string>();
export async function terminerRaccordNatifEveil(campagneId: string, transactionId: string, annuler = false) {
    if (verrous.has(campagneId)) throw new Error('Une dépense de Progression est déjà en cours.');
    verrous.add(campagneId);
    try {
        const pont = window.appBridge?.modulesDuJeu;
        if (!pont || !isMainWindow() || !lEcritureEstOuverte()) throw new Error('Confirmer sur le poste MJ après relecture de la session.');
        const vue = await pont.lire(); if (vue.campagneId !== campagneId) throw new Error('La campagne a changé.');
        const w = (vue.modules.find(m => m.id === 'noc-eveil-transcendance')?.vue as VueEveilMJ | undefined)?.ecriture;
        if (!w || w.id !== transactionId) return;
        const lire = () => {
            const n = lireHerosNatifEveil(w.personnageId, campagneId);
            if (!n.compatible && !annuler && !recuPourEveil(n.fiche.sheetData ?? {}, w)) throw new Error('Fiche NOC 2.4.0 requise avant un nouveau débit.');
            return n;
        };
        await executerRaccordEveil(w, {
            lire: () => lire().fiche.sheetData ?? {},
            ecrire: d => { const n = lire(); useSessionOSStore.getState().updateCharacter(n.joueur.id, n.fiche.id, { sheetData: d }); },
            confirmer: recu => confirmerEcritureDeSession(etat => {
                const personnages = (etat as { players?: { characters?: { id: string; campaignId: string; sheetData?: Record<string, unknown> }[] }[] })?.players?.flatMap(j => j.characters ?? []);
                const p = personnages?.find(p => p.id === w.personnageId && p.campaignId === campagneId); if (!p) return false;
                const persiste = recuPourEveil(p.sheetData ?? {}, w); return recu ? JSON.stringify(persiste) === JSON.stringify(recu) : !persiste;
            }),
            terminer: async recu => {
                const courante = await pont.lire();
                if (courante.campagneId !== campagneId) throw new Error('La campagne a changé après sauvegarde ; reprendre la confirmation dans sa campagne.');
                const r = await pont.acquitterFiche({ campagneId, moduleId: 'noc-eveil-transcendance', contexte: courante.contexte,
                    personnageId: w.personnageId, transactionId, appliquee: !!recu, sortieForcee: false,
                    detail: recu ? 'Progression et reçu relus dans la sauvegarde.' : 'Absence de reçu confirmée ; aucun débit.' });
                if (!r.ok) throw new Error(r.erreur);
            },
        }, annuler);
    } finally { verrous.delete(campagneId); }
}
