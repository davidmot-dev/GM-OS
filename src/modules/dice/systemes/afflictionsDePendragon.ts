import { z } from 'zod';
import type { RegleDePendragon } from './pendragon';
export const CLE_SUIVI_PASSIONS_PENDRAGON = '__passionsPendragon';
export const CLE_SUIVI_HONNEUR_PENDRAGON = '__honneurPendragon';
export const afflictionSchema = z.object({
    id: z.string().max(200), type: z.enum(['melancolie', 'malheur', 'folie']),
    origine: z.string().max(200), restant: z.number().int().min(0).max(10000),
    unite: z.enum(['heure', 'jour', 'semaine', 'mois', 'an']), reportee: z.boolean(),
}).strict();
export const suiviPassionsSchema = z.object({
    jour: z.string().min(1).max(200),
    usages: z.array(z.object({ jour: z.string().max(200), passion: z.string().max(200) }).strict()).max(2000),
    afflictions: z.array(afflictionSchema).max(100),
    crise: z.object({ passion: z.string().max(200), valeur: z.number().int(), modificateur: z.number().int().min(0).max(10) }).strict().nullable(),
    malheurAnnees: z.array(z.number().int()).max(500),
}).strict();
export type SuiviPassions = z.infer<typeof suiviPassionsSchema>;
export function lireSuiviPassions(fiche: Record<string, unknown>): SuiviPassions | null {
    if (fiche[CLE_SUIVI_PASSIONS_PENDRAGON] == null) return null;
    return suiviPassionsSchema.parse(fiche[CLE_SUIVI_PASSIONS_PENDRAGON]);
}
export function malusAfflictions(fiche: Record<string, unknown>, champ: string | undefined, regle: RegleDePendragon | undefined): number {
    if (!champ || !regle || regle.caracteristiques?.includes(champ) || !regle.passions?.includes(champ) && !champ.startsWith('skills_')) return 0;
    const actives = lireSuiviPassions(fiche)?.afflictions.filter(x => !x.reportee && x.restant > 0) ?? [];
    return (actives.some(x => x.type === 'melancolie') ? -5 : 0) + (actives.some(x => x.type === 'malheur') ? -2 : 0);
}
export function malusHonneur(fiche: Record<string, unknown>, champ: string | undefined): number {
    const suivi = fiche[CLE_SUIVI_HONNEUR_PENDRAGON];
    if (champ !== 'identity_honour' || !suivi || typeof suivi !== 'object') return 0;
    const n = (suivi as { malus?: unknown }).malus; return typeof n === 'number' && Number.isFinite(n) ? -Math.max(0, n) : 0;
}
export function invocationDejaFaite(s: SuiviPassions, passion: string) { return s.usages.some(u => u.jour === s.jour && u.passion === passion); }
export function consommerInvocation(s: SuiviPassions, passion: string) {
    if (invocationDejaFaite(s, passion)) throw new Error('Cette passion a déjà été invoquée ce jour fictionnel.');
    return suiviPassionsSchema.parse({ ...s, usages: [...s.usages, { jour: s.jour, passion }] });
}
