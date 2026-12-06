export type Attribut = 'economie' | 'potentiel' | 'productivite' | 'maintenance' | 'science' | 'moral';
export type Effets = Partial<Record<Attribut, number>>;
export const ATTRIBUTS: Attribut[];
export const LIBELLES_DES_ATTRIBUTS: Record<Attribut, string>;

export interface Niveau {
  /** `max` : Infinity pour Autonome ; `null` une fois passé par JSON (la tablette). */
  id: string; nom: string; nomAnglais?: string; min: number; max: number | null;
  politiques: number | null; installationsOuProjets: number | null; auMoinsUnProjet: boolean;
}
export const NIVEAUX: Niveau[];
export function niveauDuTotal(total: number): Niveau | null;

export type TypeDInitiative = 'politique' | 'installation' | 'projet';
export const COUT_DES_TYPES: Record<TypeDInitiative, { libelle: string; cout: 'attribut' | 'economie' | null; dureeEnCycles: number | null }>;

export type IdDePoste = 'superviseur' | 'directeur' | 'marshal' | 'prospecteur' | 'delegue' | 'ingenieur' | 'scientifique';
export type BonusDInstallation =
  | { sorte: 'officier'; poste: IdDePoste; valeur: number }
  | { sorte: 'jet-de-pj'; competence: string; quand: string; valeur: number }
  | { sorte: 'jet-d-attribut'; attribut: Attribut; quand: string; valeur: number }
  | { sorte: 'forcer' }
  | { sorte: 'relancer-incident' }
  | { sorte: 'point-au-hasard'; valeur: number }
  | { sorte: 'capacite'; texte: string };
export interface Initiative {
  id: string; nom: string; nomAnglais: string; type: TypeDInitiative; attribut: Attribut; page: number;
  /** Politiques et projets : ce qui s'ajoute aux attributs au lancement. */
  effets?: Effets;
  /** Installations : ce qu'elles font une fois bâties. */
  bonus?: BonusDInstallation[];
}
export const INITIATIVES: Initiative[];

export interface Poste { id: IdDePoste; nom: string; nomAnglais: string; competence: string; attribut: Attribut | null }
export const POSTES: Poste[];
export const AIDE_MAXIMALE: number;

export interface Mission { id: string; nom: string; nomAnglais: string; de: [number, number]; modificateurs: Effets }
export const MISSIONS: Mission[];
export function missionDuD66(valeur: number): Mission | null;
export const NOMBRE_DE_SPONSORS: { de: [number, number]; nombre: number; texte: string }[];
export const SPONSORS: { de: [number, number]; nom: string }[];

export const EFFETS_HOSTILES: { id: string; nom: string }[];
export interface Incident { de: [number, number]; texte: string; effets: Effets; tous?: number; pnj?: 'malade' | 'tue' }
export const INCIDENTS: Incident[];
export function incidentDuD66(valeur: number): Incident | null;
