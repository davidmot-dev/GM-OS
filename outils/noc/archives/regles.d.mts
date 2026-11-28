import type { MediaArchives, PieceArchives } from './moteur.mjs';
export const GENRES: Record<PieceArchives['genre'], string>;
export const MAX_IMAGE: number;
export const MAX_ETAT: number;
export const CADRE_CLADOGRAMMES: string;
export function validerImage(media: unknown): asserts media is MediaArchives;
export function validerPiece(piece: unknown): asserts piece is PieceArchives;
