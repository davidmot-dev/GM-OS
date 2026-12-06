import type { IdDePoste } from '../../../../outils/alien/modules/colonie/catalogue.mjs';
import type { Titulaire } from '../../../../outils/alien/modules/colonie/moteur.mjs';
import { DEFAULT_SHEET_TEMPLATES } from '../../../data/defaultSheetTemplates';
import { ficheDuCombattant } from '../../combat/logic/ficheDuCombattant';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { reserveDeLOfficier, type ReserveDeLOfficier } from './reserveDesOfficiers';

/**
 * **La réserve proposée au test d'un officier** — registre § 326, T6 (06/12/2026). Lue au moment
 * où la vue s'affiche, sur la fiche de campagne du titulaire (un PJ) : attribut + compétence clé.
 * Le meneur la garde ou la corrige avant de lancer. Un PNJ, ou un poste où la fiche n'est pas
 * chargée (la tablette du meneur), se saisit à la main : `null`, ou l'erreur qui dit pourquoi.
 * **Lecture seule** : rien n'écrit la fiche.
 */
export function reserveProposee(poste: IdDePoste, titulaire: Titulaire | null): ReserveDeLOfficier | null {
    if (!titulaire?.pj) return null;
    const s = useSessionOSStore.getState();
    const personnage = s.players.flatMap(j => j.characters).find(p => p.id === titulaire.id);
    if (!personnage) return { erreur: 'La fiche de ce personnage n’est pas chargée ici : saisis la réserve à la main.' };
    const pilote = s.getActiveDriver();
    const regle = pilote?.jet?.alien;
    const { valeurs, gabarit } = ficheDuCombattant({}, personnage as { sheetData?: Record<string, unknown>; templateId?: string },
        [...DEFAULT_SHEET_TEMPLATES, ...s.customSheetTemplates], pilote?.templateId);
    // La section des attributs : celle de la composante de la réserve qui n'est pas la compétence.
    const composante = pilote?.jet?.reserve?.composantes?.find(c => c.id !== regle?.competence);
    const sections = new Set([composante?.sectionId ?? 'attributs', ...(composante?.sectionsSupplementaires ?? [])]);
    const attributs = (gabarit?.sections ?? []).filter(sec => sections.has(sec.id)).flatMap(sec => sec.fields.map(f => ({ id: f.id, label: f.label })));
    return reserveDeLOfficier(poste, valeurs, regle, attributs);
}
