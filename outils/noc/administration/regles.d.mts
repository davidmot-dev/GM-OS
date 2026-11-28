export type TypeDeFormulaire = 'port' | 'acces' | 'sortie' | 'requisition-biens' | 'requisition-expert' | 'requisition-escorte' | 'mandat' | 'signalement';
export type EffetDeBureau = 'rang' | 'duree' | 'beneficiaire' | 'limite' | 'circulation' | 'surveillance' | 'examens' | 'autorite' | 'citoyen' | 'statut' | 'rapide';
export interface Personnage { id: string; nom: string }
export interface Formulaire {
    id: string; reference: string; type: TypeDeFormulaire;
    demandeur: Personnage & { rang: number; bureau: number };
    beneficiaires: Personnage[]; objet: string; motif: string; noteLoi: string;
    parametres: { zone?: number; sortie?: 'quarantaine' | 'bloc'; dureeSortie?: 'cycle' | 'mois' | 'illimitee';
        bien?: 'objet' | 'fonds'; talent?: string; cible?: string; rangCible?: number };
    effets: { id: EffetDeBureau; quantite: number }[];
}
export interface CalculDuFormulaire {
    budget: number; cout: number; effetsUtilises: number; rangRequis: number; rangDisponible: number;
    capaciteBeneficiaires: number; demarches: number; examens: number; delai: number;
    validite: number | null; delaiProcedure: number | null; quota: number;
    droits: string[]; suites: string[]; blocages: string[];
}
export const QUART: number;
export const CYCLE: number;
export const MOIS: number;
export const TYPES: Readonly<Record<TypeDeFormulaire, string>>;
export const EFFETS: Readonly<Record<EffetDeBureau, { libelle: string; cout: number; types?: TypeDeFormulaire[]; unique?: boolean }>>;
export function validerFormulaire(valeur: unknown): asserts valeur is Formulaire;
export function evaluerFormulaire(formulaire: Formulaire): CalculDuFormulaire;
export function estObjet(valeur: unknown): valeur is Record<string, unknown>;
export function identifiant(valeur: unknown): valeur is string;
export function entier(valeur: unknown, min: number, max: number): boolean;
export function seulement(valeur: unknown, cles: string[]): boolean;
