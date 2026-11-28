export interface MediaArchives { type: 'image'; nom: string; source: string }
export interface ImageArchives { id: string; media: MediaArchives }
export interface PieceArchives { id: string; titre: string; genre: 'document' | 'cladogramme'; texte: string; legende: string; reference: string; noteLoi: string; imageId: string | null; version: number }
export interface DossierArchives { id: string; titre: string; cote: string; classement: string; noteLoi: string; archive: boolean; version: number; pieces: PieceArchives[] }
export interface PublicationArchives { id: string; dossierId: string; dossierTitre: string; pieceId: string; pieceVersion: number; titre: string; genre: PieceArchives['genre']; texte: string; legende: string; reference: string; imageId: string | null; destinataires: string[]; actifs: string[]; sequence: number }
export interface EtatArchives { version: 1; dossiers: DossierArchives[]; images: ImageArchives[]; publications: PublicationArchives[]; journal: { sequence: number; texte: string }[]; sequence: number }
export interface IntegrationArchives { origine: 'gmos'; ressources?: { port: number; jeton: string; base?: string } }
export interface LecteurArchives { role: 'mj' | 'joueur'; personnageId?: string; appareilId?: string }
export type VueArchivesMJ = EtatArchives & { role: 'mj'; personnages: { id: string; nom: string }[]; cadreCladogrammes: string; integration: IntegrationArchives };
export type PublicationJoueur = Omit<PublicationArchives, 'pieceId' | 'destinataires' | 'actifs' | 'sequence'>;
export interface VueArchivesJoueur { role: 'joueur'; publications: PublicationJoueur[]; images: ImageArchives[]; integration: IntegrationArchives }
export function creerEtat(): EtatArchives;
export function validerEtat(e: unknown): asserts e is EtatArchives;
export function migrerEtat(e: unknown, version: number): EtatArchives;
export function appliquerCommande(e: unknown, c: { id: string; charge: unknown }, lecteur: LecteurArchives, contexte?: { personnages: { id: string; nom: string }[] }): EtatArchives;
export function vuePour(e: unknown, lecteur: LecteurArchives, contexte?: { personnages: { id: string; nom: string }[] }): VueArchivesMJ | VueArchivesJoueur;
export function arreterEffets(e: unknown): EtatArchives;
