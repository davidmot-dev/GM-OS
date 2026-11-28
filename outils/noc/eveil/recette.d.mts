import type { EtatEveil } from './moteur.mjs';
export const contexteRecette: { personnages: { id: string; nom: string }[] };
export const ficheRecette: Record<string, unknown>;
export function etatRecette(): EtatEveil;
