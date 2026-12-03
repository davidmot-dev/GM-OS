import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useRessourcesDeTableStore } from '../../table/useRessourcesDeTableStore';
import { confirmerEcritureDeSession, lEcritureEstOuverte } from '../../session/logic/PersistenceService';
import { executerRaccordSources, recuPourSources, refletDeCabale } from './raccordDesSourcesNoc';
import type { VueSourcesMJ } from '../../../../outils/noc/sources/moteur.mjs';
import type { RecuSourcesNoc } from '../../session/logic/recusDesSourcesNoc';
import { isMainWindow } from '../../../utils/windowRole';

export function lireCabaleNative() {
    const s = useSessionOSStore.getState(), campagne = s.campaigns.find(c => c.id === s.activeCampaignId), pilote = s.getActiveDriver();
    if (!campagne?.groupe || pilote?.corpusId !== 'noc' || !pilote.ficheDeGroupe) return null;
    const ressources = pilote.ressourcesDeTable ?? [];
    // Tournage NOC, 30/11/2026 : suivre le pilote, dont l’export déclare « Menace ».
    const fiel = ressources.find(r => r.id === pilote.jet?.destin?.fiel);
    const menaceId = fiel?.debordement?.vers;
    if (!menaceId || !ressources.some(r => r.id === menaceId)) return null;
    const menace = useRessourcesDeTableStore.getState().valeur(campagne.id, ressources, menaceId);
    return { campagne, menace, reflet: refletDeCabale(campagne.id, campagne.groupe.sheetData, menace) };
}
const verrous = new Set<string>();
export async function terminerRaccordNatifSources(campagneId: string, transactionId: string, annuler = false) {
    // Un seul écrivain Cabale, même si deux boutons de reprise sont cliqués.
    if (verrous.has(campagneId)) throw new Error('Une confirmation de Cabale est déjà en cours.');
    verrous.add(campagneId);
    try {
        const pont = window.appBridge?.modulesDuJeu;
        if (!pont || !isMainWindow() || !lEcritureEstOuverte()) throw new Error('Confirmer au poste MJ après relecture de la session.');
        const courant = await pont.lire();
        if (courant.campagneId !== campagneId) throw new Error('Revenir à la campagne de cette opération.');
        const vue = courant.modules.find(m => m.id === 'noc-sources-factions')?.vue as VueSourcesMJ | undefined;
        const w = vue?.ecriture; if (!w || w.id !== transactionId) return;
        const lire = () => {
            const native = lireCabaleNative();
            if (!native || native.campagne.id !== campagneId) throw new Error('Fiche de Cabale NOC active requise. Aucun nouveau débit.');
            return { ...native, sheetData: native.campagne.groupe!.sheetData };
        };
        await executerRaccordSources(w, {
            lire,
            ecrire: sheetData => { const { campagne } = lire(); useSessionOSStore.getState().updateCampaign(campagne.id,
                { groupe: { ...campagne.groupe!, sheetData, donneesModifieesLe: Date.now() } }); },
            confirmer: recu => confirmerEcritureDeSession(etat => {
                const fiche = (etat as { campaigns?: { id: string; groupe?: { sheetData: Record<string, unknown> } }[] })?.campaigns?.find(c => c.id === campagneId)?.groupe?.sheetData;
                if (!fiche) return false;
                const persiste = recuPourSources(fiche, w);
                return recu ? JSON.stringify(persiste) === JSON.stringify(recu) : !persiste;
            }),
            terminer: async (recu: RecuSourcesNoc | undefined) => {
                const derniere = await pont.lire();
                const r = await pont.acquitterFiche({ campagneId, moduleId: 'noc-sources-factions', contexte: derniere.contexte,
                    personnageId: `groupe:${campagneId}`, transactionId, appliquee: !!recu, sortieForcee: false,
                    detail: recu ? 'Fiche et reçu de Cabale relus dans la sauvegarde.' : 'Absence de reçu confirmée ; aucun débit.' });
                if (!r.ok) throw new Error(r.erreur);
            },
        }, annuler);
    } finally { verrous.delete(campagneId); }
}
