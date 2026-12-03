import { DEFAULT_SHEET_TEMPLATES } from '../../../data/defaultSheetTemplates';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { confirmerEcritureDeSession, lEcritureEstOuverte } from '../../session/logic/PersistenceService';
import { isMainWindow } from '../../../utils/windowRole';
import { creerRefletPendragon, executerRaccordPendragon, lireRecus, type IdModulePendragon } from './raccordPendragon';
import type { Ecriture } from '../../../../outils/pendragon/modules/commun';
import { creationSchema, type Creation } from '../../../../outils/pendragon/modules/famille';
import { CLE_SUCCESSION_PENDRAGON, executerCreationPendragon } from './creationPendragon';

export function lireChevalierNatif(personnageId: string) {
    const s = useSessionOSStore.getState(), pilote = s.getActiveDriver(), campagneId = s.activeCampaignId;
    if (!campagneId || pilote?.corpusId !== 'pendragon' || !pilote.jet?.pendragon) return null;
    const joueur = s.players.find(j => j.characters.some(p => p.id === personnageId && p.campaignId === campagneId));
    const chevalier = joueur?.characters.find(p => p.id === personnageId && p.campaignId === campagneId);
    if (!joueur || !chevalier) return null;
    if (chevalier.systemId && pilote.id && chevalier.systemId !== pilote.id || pilote.templateId && chevalier.templateId !== pilote.templateId) return null;
    const modele = [...s.customSheetTemplates, ...DEFAULT_SHEET_TEMPLATES].find(t => t.id === chevalier.templateId);
    if (!modele) return null;
    const champs = modele.sections.flatMap(s => s.fields);
    return { joueur, chevalier, champsPermis: champs.map(f => f.id),
        reflet: creerRefletPendragon(campagneId, personnageId, chevalier.name, chevalier.sheetData ?? {}, pilote.jet.pendragon, champs) };
}
const verrous = new Set<string>();
export async function terminerRaccordNatifPendragon(moduleId: IdModulePendragon, w: Ecriture, annuler = false) {
    const verrou = `${w.campagneId}:${w.personnageId}`;
    if (verrous.has(verrou)) throw new Error('Une écriture de ce chevalier est déjà en cours.');
    verrous.add(verrou);
    try {
        const pont = window.appBridge?.modulesDuJeu;
        if (!pont || !isMainWindow() || !lEcritureEstOuverte()) throw new Error('Confirmer au poste MJ après relecture de la session.');
        const vue = await pont.lire();
        const attente = (vue.modules.find(m => m.id === moduleId)?.vue as { ecriture?: Ecriture } | undefined)?.ecriture;
        if (vue.campagneId !== w.campagneId || !attente || JSON.stringify(attente) !== JSON.stringify(w)) throw new Error('Relire le bilan actuel dans sa campagne.');
        const lire = () => {
            if (!isMainWindow() || !lEcritureEstOuverte() || useSessionOSStore.getState().activeCampaignId !== w.campagneId) throw new Error('Contexte MJ changé ; aucune nouvelle écriture.');
            const natif = lireChevalierNatif(w.personnageId); if (!natif) throw new Error('Fiche Pendragon compatible requise.');
            return natif;
        };
        await executerRaccordPendragon(w, moduleId, {
            lire: () => { const n = lire(); return { fiche: n.chevalier.sheetData ?? {}, champsPermis: n.champsPermis }; },
            ecrire: sheetData => { const n = lire(); useSessionOSStore.getState().updateCharacter(n.joueur.id, n.chevalier.id,
                { sheetData, ...(typeof sheetData.combat_max_hp === 'number' && Object.hasOwn(w.apres, 'combat_max_hp') ? { maxHp: sheetData.combat_max_hp } : {}) }); },
            confirmer: recu => confirmerEcritureDeSession(etat => {
                const ps = (etat as { players?: { characters?: { id: string; campaignId: string; sheetData?: Record<string, unknown> }[] }[] })?.players?.flatMap(j => j.characters ?? []);
                const fiche = ps?.find(p => p.id === w.personnageId && p.campaignId === w.campagneId)?.sheetData;
                if (!fiche) return false;
                const r = lireRecus(fiche).find(r => r.id === w.id && r.moduleId === moduleId); return recu ? JSON.stringify(r) === JSON.stringify(recu) : !r;
            }),
            terminer: async recu => {
                lire(); const derniere = await pont.lire();
                if (derniere.campagneId !== w.campagneId) throw new Error('Campagne changée après sauvegarde ; reprendre l’acquittement.');
                const r = await pont.acquitterFiche({ campagneId: w.campagneId, moduleId, contexte: derniere.contexte, personnageId: w.personnageId,
                    transactionId: w.id, appliquee: !!recu, sortieForcee: false, detail: recu ? 'Fiche et reçu relus dans la sauvegarde.' : 'Absence de reçu confirmée ; aucune application.' });
                if (!r.ok) throw new Error(r.erreur);
            },
        }, annuler);
    } finally { verrous.delete(verrou); }
}
export async function terminerCreationNativePendragon(brute: Creation, annuler = false) {
    const c = creationSchema.parse(brute), verrou = `${c.campagneId}:${c.personnageId}`;
    if (verrous.has(verrou)) throw new Error('Une écriture de ce chevalier est déjà en cours.');
    verrous.add(verrou);
    try {
        const pont = window.appBridge?.modulesDuJeu;
        if (!pont || !isMainWindow() || !lEcritureEstOuverte()) throw new Error('Créer l’héritier au poste MJ.');
        const vue = await pont.lire(), attente = (vue.modules.find(m => m.id === 'pendragon-famille')?.vue as { creation?: Creation } | undefined)?.creation;
        if (vue.campagneId !== c.campagneId || JSON.stringify(attente) !== JSON.stringify(c)) throw new Error('Relire la succession actuelle.');
        const initial = lireChevalierNatif(c.personnageId); if (!initial) throw new Error('Prédécesseur Pendragon introuvable.');
        const joueurId = initial.joueur.id, modeleId = initial.chevalier.templateId, piloteId = useSessionOSStore.getState().getActiveDriver()!.id;
        const modele = [...useSessionOSStore.getState().customSheetTemplates, ...DEFAULT_SHEET_TEMPLATES].find(t => t.id === modeleId)!;
        const signatureModele = JSON.stringify(modele);
        const lire = () => {
            if (!isMainWindow() || !lEcritureEstOuverte() || useSessionOSStore.getState().activeCampaignId !== c.campagneId || useSessionOSStore.getState().getActiveDriver()?.id !== piloteId) throw new Error('Contexte de création changé.');
            const n = lireChevalierNatif(c.personnageId); if (!n || n.joueur.id !== joueurId || n.chevalier.templateId !== modeleId || JSON.stringify([...useSessionOSStore.getState().customSheetTemplates, ...DEFAULT_SHEET_TEMPLATES].find(t => t.id === modeleId)) !== signatureModele) throw new Error('Propriétaire ou gabarit du prédécesseur changé.'); return n;
        };
        const defaults = Object.fromEntries(modele.sections.flatMap(s => s.fields).filter(f => ['number', 'checkbox', 'text', 'textarea'].includes(f.type)).map(f => [f.id, f.defaultValue ?? (f.type === 'checkbox' ? false : f.type === 'number' ? 0 : '')]));
        await executerCreationPendragon(c, defaults, {
            lire: () => { lire(); const joueurs = useSessionOSStore.getState().players;
                if (joueurs.some(j => j.id !== joueurId && j.characters.some(p => { const m = p.sheetData?.[CLE_SUCCESSION_PENDRAGON] as { parentId?: string; transactionId?: string } | undefined; return p.campaignId === c.campagneId && m?.parentId === c.personnageId && m.transactionId === c.id; }))) throw new Error('La fiche créée a changé de joueur ; examiner avant reprise.');
                return joueurs.flatMap(j => j.characters); },
            ajouter: sheetData => { lire(); useSessionOSStore.getState().addCharacterToPlayer(joueurId, { name: c.nom, portraitUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="64" height="64"%3E%3Crect width="64" height="64" fill="%23d4bb88"/%3E%3C/svg%3E', campaignId: c.campagneId, systemId: piloteId, templateId: modeleId, sheetData }); },
            confirmer: (id, marque) => confirmerEcritureDeSession(etat => {
                const personnages = (etat as { players?: { characters?: { id: string; campaignId: string | null; sheetData?: Record<string, unknown> }[] }[] }).players?.flatMap(j => j.characters ?? []) ?? [];
                if (!id) return !personnages.some(p => { const m = p.sheetData?.[CLE_SUCCESSION_PENDRAGON] as typeof marque | undefined; return p.campaignId === c.campagneId && m?.parentId === c.personnageId && m?.transactionId === c.id; });
                const p = personnages.find(p => p.id === id && p.campaignId === c.campagneId); return JSON.stringify(p?.sheetData?.[CLE_SUCCESSION_PENDRAGON]) === JSON.stringify(marque);
            }),
            terminer: async id => { lire(); const v = await pont.lire(); if (v.campagneId !== c.campagneId) throw new Error('Campagne changée après création ; reprendre le reçu.');
                const r = await pont.acquitterFiche({ campagneId: c.campagneId, moduleId: 'pendragon-famille', contexte: v.contexte, personnageId: c.personnageId, transactionId: c.id, appliquee: !!id, sortieForcee: false, detail: id ? JSON.stringify({ personnageCreeId: id }) : 'Aucune création dans la sauvegarde.' }); if (!r.ok) throw new Error(r.erreur);
            },
        }, annuler);
    } finally { verrous.delete(verrou); }
}
