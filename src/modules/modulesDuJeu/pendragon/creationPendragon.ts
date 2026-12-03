import { z } from 'zod';
import { creationSchema, type Creation } from '../../../../outils/pendragon/modules/famille';
import { DonneesDeFicheSchema } from '../../../types/donneesDeFiche';
export const CLE_SUCCESSION_PENDRAGON = '__successionPendragon';
export const marqueSchema = z.object({ campagneId: z.string(), parentId: z.string(), transactionId: z.string(), empreinte: z.string().length(64), aCompleter: z.literal(true) }).strict();
export type MarqueSuccession = z.infer<typeof marqueSchema>;
export type NouveauPersonnage = { id: string; campaignId: string | null; sheetData?: Record<string, unknown> };
export interface PortCreationPendragon {
    lire(): NouveauPersonnage[];
    ajouter(champs: Record<string, unknown>): void;
    confirmer(personnageId: string | null, marque: MarqueSuccession): Promise<void>;
    terminer(personnageId: string | null): Promise<void>;
}
export function champsDeSuccession(c: Creation, defaults: Record<string, unknown>) {
    const fiche = { ...defaults, identity_name: c.nom, identity_birth: String(c.naissance), identity_glory: c.gloire, identity_session_glory: 0,
        family_trait: c.particularite, family_notes: `Fiche à compléter. Gloire parentale datée de ${c.dateReference}. ${c.decisions}`.slice(0, 4000) };
    c.parents.forEach((p, i) => Object.assign(fiche, { [`family_parents_${i}_name`]: p.nom, [`family_parents_${i}_glory`]: p.gloire }));
    return fiche;
}
export async function executerCreationPendragon(brute: Creation, defaults: Record<string, unknown>, port: PortCreationPendragon, annuler = false) {
    const c = creationSchema.parse(brute);
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(c)));
    const marque: MarqueSuccession = { campagneId: c.campagneId, parentId: c.personnageId, transactionId: c.id, empreinte: Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, '0')).join(''), aCompleter: true };
    const chercher = () => {
        const candidates = port.lire().filter(p => { const m = p.sheetData?.[CLE_SUCCESSION_PENDRAGON] as MarqueSuccession | undefined; return p.campaignId === c.campagneId && m?.parentId === c.personnageId && m?.transactionId === c.id; });
        if (candidates.length > 1) throw new Error('Plusieurs fiches portent ce reçu ; examiner avant reprise.');
        const p = candidates[0]; if (p && JSON.stringify(marqueSchema.parse(p.sheetData![CLE_SUCCESSION_PENDRAGON])) !== JSON.stringify(marque)) throw new Error('Le reçu ne correspond pas à cette succession.');
        return p;
    };
    let enfant = chercher();
    if (!enfant && !annuler) { const fiche = { ...champsDeSuccession(c, defaults), [CLE_SUCCESSION_PENDRAGON]: marque }; DonneesDeFicheSchema.parse(fiche); port.ajouter(fiche); enfant = chercher(); if (!enfant) throw new Error('Nouvelle fiche non retrouvée ; reprendre sans ajouter manuellement.'); }
    await port.confirmer(enfant?.id ?? null, marque); await port.terminer(enfant?.id ?? null);
}
