import type { Reflet } from '../../../../outils/pendragon/modules/commun';

export const t = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
export const n = (f: FormData, k: string) => Number(f.get(k) ?? 0);
export const b = (f: FormData, k: string) => f.get(k) === 'on';
export const label = (r: Reflet | undefined, k: string) => r?.libelles[k] ?? k;
export const options = (r: Reflet, ks: string[]) => ks.map(k => [k, label(r, k)] as const);
export function valeurLisible(v: unknown) {
    if (v === null || v === undefined || v === '') return '—';
    if (typeof v === 'boolean') return v ? 'Coché' : 'Décoché';
    if (typeof v !== 'object') return String(v);
    if (Array.isArray(v)) return `${v.length} entrée(s)`;
    if ('malus' in v) return `Malus au test : −${(v as { malus: number }).malus}`;
    if ('afflictions' in v) return 'Usages et afflictions mis à jour';
    if ('bonus' in v) return `Inspiration +${(v as { bonus: number }).bonus}`;
    return 'Suivi mis à jour';
}
