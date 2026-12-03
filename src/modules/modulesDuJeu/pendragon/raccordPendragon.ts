import { z } from 'zod';
import { CLE_RECUS_PENDRAGON, ecritureSchema, type Ecriture, type Reflet } from '../../../../outils/pendragon/modules/commun';
import { DonneesDeFicheSchema } from '../../../types/donneesDeFiche';
import type { RegleDePendragon } from '../../dice/systemes/pendragon';
import { libelleDuChampPropose } from '../../dice/demandeDeJet';
import { champsDEtat, EMPLACEMENTS, LIBELLES_DES_EMPLACEMENTS, MONTURE_DU_JOUR } from '../../combat/logic/ecurieDePendragon';
export { CLE_RECUS_PENDRAGON };
export const IDS_MODULES_PENDRAGON = ['pendragon-hiver', 'pendragon-passions', 'pendragon-honneur', 'pendragon-ecurie', 'pendragon-famille', 'pendragon-cour'] as const;
export type IdModulePendragon = typeof IDS_MODULES_PENDRAGON[number];
const recusSchema = z.array(z.object({ id: z.string().max(200), moduleId: z.enum(IDS_MODULES_PENDRAGON), campagneId: z.string().max(200), personnageId: z.string().max(200), empreinte: z.string().length(64) }).strict()).max(10000);
export type RecuPendragon = z.infer<typeof recusSchema>[number];
const supplementaires = ['__inspirationPendragon', '__passionsPendragon', '__honneurPendragon'];
export const CHAMPS_ECURIE = [{ id: MONTURE_DU_JOUR, label: 'Monture du jour' }, ...EMPLACEMENTS.flatMap(e => Object.entries(champsDEtat(e)).map(([nom, id]) => ({ id, label: `${LIBELLES_DES_EMPLACEMENTS[e]} · ${nom}` })))];
export function lireRecus(fiche: Record<string, unknown>) { return recusSchema.parse(fiche[CLE_RECUS_PENDRAGON] ?? []); }
export async function empreinteEcriture(w: Ecriture) {
    const canonique = { ...w, avant: Object.fromEntries(Object.entries(w.avant).sort()), apres: Object.fromEntries(Object.entries(w.apres).sort()) };
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(canonique)));
    return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, '0')).join('');
}
export async function recuPour(fiche: Record<string, unknown>, w: Ecriture, moduleId: IdModulePendragon) {
    const r = lireRecus(fiche).find(r => r.id === w.id && r.moduleId === moduleId && r.campagneId === w.campagneId && r.personnageId === w.personnageId);
    if (r && (r.campagneId !== w.campagneId || r.personnageId !== w.personnageId || r.empreinte !== await empreinteEcriture(w))) throw new Error('Ce reçu ne correspond pas au bilan en attente.');
    return r;
}
export interface PortPendragon {
    lire(): { fiche: Record<string, unknown>; champsPermis: string[] };
    ecrire(fiche: Record<string, unknown>): void;
    confirmer(recu: RecuPendragon | undefined): Promise<void>;
    terminer(recu: RecuPendragon | undefined): Promise<void>;
}
export async function executerRaccordPendragon(w0: Ecriture, moduleId: IdModulePendragon, port: PortPendragon, annuler = false) {
    const w = ecritureSchema.parse(w0), initial = port.lire();
    let recu = await recuPour(initial.fiche, w, moduleId);
    // Le calcul d'empreinte est asynchrone : relire avant la mutation, sans fenêtre d'écriture périmée.
    const empreinte = await empreinteEcriture(w), actuel = port.lire();
    recu = await recuPour(actuel.fiche, w, moduleId);
    if (!recu && annuler) { port.ecrire(port.lire().fiche); await port.confirmer(undefined); await port.terminer(undefined); return; }
    const frais = port.lire();
    if (!recu) {
        const permis = new Set([...frais.champsPermis, ...supplementaires, ...(moduleId === 'pendragon-ecurie' ? CHAMPS_ECURIE.map(c => c.id) : [])]);
        if (Object.keys(w.avant).sort().join('\0') !== Object.keys(w.apres).sort().join('\0')) throw new Error('Bilan incomplet.');
        for (const k of Object.keys(w.apres)) {
            if (!permis.has(k) || k === CLE_RECUS_PENDRAGON) throw new Error('Champ absent de la fiche du chevalier.');
            if (JSON.stringify(frais.fiche[k] ?? null) !== JSON.stringify(w.avant[k])) throw new Error(`Le champ ${k} a changé depuis le bilan. Annuler sans application, puis réconcilier la décision.`);
        }
        recu = { id: w.id, moduleId, campagneId: w.campagneId, personnageId: w.personnageId, empreinte };
        const prochaine = { ...frais.fiche, ...w.apres, [CLE_RECUS_PENDRAGON]: [...lireRecus(frais.fiche), recu] };
        lireRecus(prochaine); DonneesDeFicheSchema.parse(prochaine); port.ecrire(prochaine);
    } else port.ecrire(frais.fiche);
    await port.confirmer(recu); await port.terminer(recu);
}
export function creerRefletPendragon(campagneId: string, personnageId: string, nom: string, fiche: Record<string, unknown>, regle: RegleDePendragon, champs: { id: string; label: string; libelleSur?: string; libelleEnPrecision?: boolean }[]): Reflet {
    champs = [...champs, ...CHAMPS_ECURIE.filter(c => !champs.some(f => f.id === c.id))];
    const libelles = Object.fromEntries(champs.map(f => [f.id, libelleDuChampPropose(f, fiche)]));
    return { campagneId, personnageId, nom, libelles,
        champs: Object.fromEntries(champs.filter(f => ['number', 'string', 'boolean'].includes(typeof fiche[f.id]) && !(typeof fiche[f.id] === 'string' && (fiche[f.id] as string).length > 4000)).map(f => [f.id, fiche[f.id] as number | string | boolean])),
        regle: { caracteristiques: regle.caracteristiques ?? [], passions: regle.passions ?? [], experience: regle.experience ?? {}, opposes: regle.opposes ?? {}, gloire: regle.gloire ?? 'identity_glory' },
        inspiration: (fiche.__inspirationPendragon ?? null) as Reflet['inspiration'], passions: (fiche.__passionsPendragon ?? null) as Reflet['passions'], honneur: (fiche.__honneurPendragon ?? null) as Reflet['honneur'] };
}
