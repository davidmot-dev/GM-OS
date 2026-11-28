export interface Reflet { campagneId: string; personnageId: string; progression: number; artisanat: number; ingenierie: number }
export interface Effet { id: string; distinction: string }
export const COUT_CREATION: 2;
export const TALENTS: readonly { id: string; nom: string; domaine: string; page: number; effet: string }[];
export const EFFETS: readonly { id: string; genre: 'merveille' | 'prodige'; nom: string; page: number; effet: string }[];
export function effetPour(id: string): typeof EFFETS[number];
export function validerReflet(r: unknown): asserts r is Reflet;
export function empreinteReflet(r: Reflet): string;
export function apercuDepense(r: Reflet): { avant: number; apres: number; cout: 2 };
export function idValide(v: unknown): v is string;
export function entier(v: unknown, min?: number, max?: number): boolean;
export function niveauExceptionnel(n: unknown): boolean;
