import type { EtatArchives, ImageArchives, PieceArchives } from './moteur.mjs';
export const contexte: { personnages: { id: string; nom: string }[] };
export const imageDeRecette: ImageArchives;
export const pieceDeRecette: Omit<PieceArchives, 'version'>;
export function creerRecette(): EtatArchives;
