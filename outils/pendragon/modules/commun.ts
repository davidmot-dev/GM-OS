import { z } from 'zod';
import type { RegleDePendragon } from '../../../src/modules/dice/systemes/pendragon';
import { suiviPassionsSchema } from '../../../src/modules/dice/systemes/afflictionsDePendragon';

export const CLE_RECUS_PENDRAGON = '__recusModulesPendragon';
export const CLE_PASSIONS_PENDRAGON = '__passionsPendragon';
export const CLE_HONNEUR_PENDRAGON = '__honneurPendragon';
export const identifiant = z.string().min(1).max(200).regex(/^[\w.:-]+$/);
export const texte = z.string().max(4000);
export const entier = z.number().int().min(-1000000).max(1000000);
export const cle = z.string().min(1).max(200).regex(/^[\w.-]+$/);
const scalaire = z.union([z.string().max(4000), z.number().finite(), z.boolean()]);
export const regleSchema = z.object({
    caracteristiques: z.array(cle).max(10), passions: z.array(cle).max(100),
    experience: z.record(cle, cle), opposes: z.record(cle, cle), gloire: cle,
}).strict();
export const refletSchema = z.object({
    campagneId: identifiant, personnageId: identifiant, nom: z.string().min(1).max(200),
    champs: z.record(cle, scalaire), libelles: z.record(cle, z.string().max(200)), regle: regleSchema,
    // Uniquement les effets mécaniques publics ; aucune note secrète n'entre sur une fiche.
    inspiration: z.object({ passion: cle, libelle: z.string().max(200), etat: z.enum(['inspire', 'enflamme']), bonus: z.union([z.literal(5), z.literal(10)]), attribut: cle.optional() }).strict().nullable(),
    passions: suiviPassionsSchema.nullable(), honneur: z.object({ malus: entier.nonnegative() }).strict().nullable(),
}).strict();
export type Reflet = z.infer<typeof refletSchema>;
export type Lecteur = { role: 'mj' | 'joueur'; personnageId?: string; appareilId?: string };
export type Contexte = { personnages: { id: string; nom: string }[] };
export type Commande = { id: string; charge?: unknown };
export const ecritureSchema = z.object({
    id: identifiant, campagneId: identifiant, personnageId: identifiant,
    avant: z.record(cle, z.json()), apres: z.record(cle, z.json()), motif: texte,
}).strict();
export type Ecriture = z.infer<typeof ecritureSchema>;
export const journalSchema = z.object({ id: identifiant, texte, prive: z.boolean() }).strict();
export const baseSchema = {
    version: z.literal(1), revision: entier.nonnegative(),
    reflets: z.array(refletSchema).max(100), ecriture: ecritureSchema.nullable(),
    journal: z.array(journalSchema).max(3000),
};
export interface Base {
    version: 1; revision: number; reflets: Reflet[]; ecriture: Ecriture | null;
    journal: z.infer<typeof journalSchema>[];
}
export const baseVide = (): Base => ({ version: 1, revision: 0, reflets: [], ecriture: null, journal: [] });
export function lire<T>(schema: z.ZodType<T>, valeur: unknown): T {
    if (JSON.stringify(valeur)?.length > 2 * 1024 * 1024) throw new Error('Registre trop volumineux ; conserver une archive avant de poursuivre.');
    return schema.parse(valeur);
}
export function charge<T>(schema: z.ZodType<T>, cmd: Commande): T { return lire(schema, cmd.charge); }
export function exigerMJ(l: Lecteur) { if (l.role !== 'mj') throw new Error('Décision réservée au meneur.'); }
export function exigerDossier(l: Lecteur, id: string) {
    if (l.role !== 'mj' && (!l.personnageId || l.personnageId !== id)) throw new Error('Ce dossier appartient à un autre chevalier.');
}
export function refletDe(s: Base, id: string): Reflet {
    const r = s.reflets.find(r => r.personnageId === id);
    if (!r) throw new Error('Relire la fiche au poste MJ avant de préparer ce dossier.');
    return r;
}
export const nombre = (r: Reflet, k: string) => {
    const n = Number(r.champs[k]); if (!Number.isFinite(n)) throw new Error(`Valeur numérique manquante : ${r.libelles[k] ?? k}.`); return n;
};
export function noter(s: Base, t: string, prive = false) {
    if (s.journal.length >= 3000) throw new Error('Journal plein ; archiver le registre.');
    s.journal.push({ id: `j-${s.revision}-${s.journal.length}`, texte: t.slice(0, 4000), prive });
}
export function preparer(s: Base, r: Reflet, patch: Record<string, unknown>, motif: string) {
    if (s.ecriture) throw new Error('Confirmer ou annuler l’écriture déjà en attente au poste MJ.');
    const avant: Record<string, unknown> = {};
    const apres: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(patch)) {
        const precedent = k === '__inspirationPendragon' ? r.inspiration : k === CLE_PASSIONS_PENDRAGON ? r.passions : k === CLE_HONNEUR_PENDRAGON ? r.honneur : r.champs[k] ?? null;
        if (JSON.stringify(v) === JSON.stringify(precedent)) continue;
        avant[k] = precedent; apres[k] = v;
    }
    s.ecriture = ecritureSchema.parse({ id: `pdr-${s.revision}`, campagneId: r.campagneId, personnageId: r.personnageId, avant, apres, motif });
}
export function refletCommande(s: Base, cmd: Commande, l: Lecteur, contexte: Contexte) {
    exigerMJ(l);
    if (s.ecriture) throw new Error('Une écriture attend sa confirmation ; terminer sa reprise avant la relecture.');
    const r = charge(refletSchema, cmd);
    if (!contexte.personnages.some(p => p.id === r.personnageId)) throw new Error('Chevalier absent de la campagne.');
    const index = s.reflets.findIndex(p => p.personnageId === r.personnageId);
    if (index < 0) s.reflets.push(r); else s.reflets[index] = r;
}
export function terminer<T extends Base>(schema: z.ZodType<T>, donnees: unknown, personnageId: string, transactionId: string, appliquee: boolean, sortieForcee: boolean, detail: string): T {
    const s = lire(schema, donnees), w = s.ecriture;
    if (!w || w.id !== transactionId || w.personnageId !== personnageId) throw new Error('Intention de fiche introuvable.');
    if (sortieForcee) throw new Error('Ce registre exige un reçu durable ou une annulation sans écriture.');
    noter(s, `${appliquee ? 'Appliqué' : 'Annulé'} : ${w.motif}. ${detail}`, true);
    // La prochaine action exige une relecture native, jamais un miroir périmé.
    s.reflets = s.reflets.filter(r => r.personnageId !== personnageId); s.ecriture = null; s.revision++;
    return lire(schema, s);
}
export const regleDe = (r: Reflet): RegleDePendragon => r.regle;
export function de(faces: number, alea = Math.random) { return Math.min(faces, Math.max(1, Math.floor(alea() * faces) + 1)); }
export const reussi = (issue: string) => issue === 'succes' || issue === 'critique';
export function migrer<T>(schema: z.ZodType<T>, d: unknown, version: number) { if (version !== 1) throw new Error('Version de registre Pendragon inconnue.'); return lire(schema, d); }
