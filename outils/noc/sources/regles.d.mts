import type { Piste, Source, Faction, Contact } from './moteur.mjs';
export const ATOUTS: Readonly<Record<string, string>>;
export const FACTIONS: string[][];
export const EXEMPLES: (Pick<Source, 'id' | 'nom' | 'atout' | 'gain' | 'marque' | 'exclusion' | 'conditions' | 'reference'>)[];
export function disponible(s: Pick<Source, 'controle' | 'exclusion'>, f: Faction[]): boolean;
export function contribution(s: Source, f: Faction[]): number;
export function contributions(s: Source[], f: Faction[]): Record<string, number>;
export function effetFaveur(p: Piste, grande: boolean): Piste;
export function payerFaveur(c: Contact[], a: { i: number; faction: string }[], f: Faction[], indices: number[], grande: boolean, perdu: number | null): { faction: string; patch: Record<string, number>; perdu: number | null; contributeurs: number[] };
