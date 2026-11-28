import type { ZoneDePortee, Localisation, Monture, TypeDeMunition } from './moteur.mjs';
type MdDetaille = { md: number; lignes: { md: number; raison: string }[] };
export type Systeme = 'tourelle' | 'barbette' | 'baie-p' | 'baie-m' | 'baie-g' | 'spinale';
export type ArmeDeFlotte = 'laser-faisceau' | 'laser-pulse' | 'canon-fusion' | 'canon-plasma' | 'faisceau-particules' | 'canon-em' | 'mesons' | 'ions';
export type Corrigeable = 'mdOffensif' | 'mdMissiles' | 'mdDefensif' | 'coqueAjustee' | 'blindageFlotte' | 'defenseSalve' | 'ecransMesons' | 'amortisseurs' | 'lanceSables';
export interface SystemeDArmes { id: string; systeme: Systeme; arme: ArmeDeFlotte; nombre: number; facteur: number; etat: 'ok' | 'md-1' | 'desactive' | 'detruit' }
export interface MissilesDeFlotte { id: string; type: TypeDeMunition; quantite: number; systeme: Exclude<Systeme, 'spinale'> }
export interface UniteDeFlotte {
  id: string; camp: 'a' | 'b'; type: 'vaisseau' | 'escadron'; nom: string; classe: string; tonnage: number; nt: number; reserve: boolean; competence: number;
  logiciels: { controleTir: number; solution: number; evitement: number; autoReparation: number; guerreElectronique: number }; defenseFlotte: boolean;
  coque: number; blindage: number; poussee: number; saut: number; traits: { antirad: boolean; blindageEM: boolean; reflec: boolean };
  armes: SystemeDArmes[]; missiles: MissilesDeFlotte[];
  defenses: { batteries: [number, number, number]; tourellesLaser: { simple: number; double: number; triple: number }; repulseurs: { p: number; m: number; g: number };
    operateurs: number; ecransMesons: number; amortisseurs: number; lanceSables: number };
  tubes: number; corrections: Partial<Record<Corrigeable, number | null>>; chasseurs: number; coqueUnitaire: number; porteur: string | null; lance: boolean;
  zone: ZoneDePortee; accumule: number;
  etat: {
    degats: number; critiques: Partial<Record<Localisation, { severite: number; repare: boolean }>>; critiquesSubis: number; expositions: number; perdus: number;
    detruit: boolean; parti: boolean; ions: null | { valeur: number; fin: number };
    reserves: { round: number; salve: number; mesons: number; amortisseurs: number; sable: number };
    blindagePerdu: number; competencePerdue: number; pousseeRestante: number; lasersEnAttaque: number; reparation: { round: number; restants: number }; lancesCeRound: number;
  };
}
export interface CampDeFlotte {
  nom: string; amiral: string | null; initiative: number | null; pousseeRestante: number; rompt: boolean; terrain: number;
  dispersion: null | { fin: number; md: number; texte: string };
  moral: null | { round: number; md: number; jet: [number, number]; total: number; competence: number };
  commandant: { tactique: number | null; leadership: number | null };
}
export interface SalveDeFlotte { id: string; source: string; cible: string; type: TypeDeMunition; nombre: number; arrivee: number; systeme: Exclude<Systeme, 'spinale'> }
export interface Flotte {
  round: number; phase: 'preparation' | 'manoeuvre' | 'attaque' | 'actions'; zone: ZoneDePortee; accumule: number;
  camps: { a: CampDeFlotte; b: CampDeFlotte }; unites: UniteDeFlotte[]; salves: SalveDeFlotte[];
}
export interface FicheDeFlotte {
  mdOffensif: number; mdMissiles: number; mdDefensif: number; coqueAjustee: number; blindageFlotte: number; seuils: number[];
  defenseSalve: { pdb: number; lasers: number; repulseurs: number; ge: number; total: number }; ecransMesons: number; amortisseurs: number; lanceSables: number;
}
export interface VueDeLaFlotte extends Flotte {
  fiches: Record<string, FicheDeFlotte & {
    competence: number; mdOffensifRound: number; mdMissilesRound: number; mdDefensifRound: number; pousseeRound: number; ciblage: boolean; defenseSalveRound: number;
    reserves: UniteDeFlotte['etat']['reserves'] | null; coqueRestante: number; elimine: boolean; enLigne: boolean; reparation: number;
  }>;
  pousseeDesFlottes: { a: number; b: number };
  moralMd: { a: MdDetaille; b: MdDetaille | null };
}
type Des = { des?: number[] };
type FicheSaisie = Partial<Pick<UniteDeFlotte, 'nom' | 'classe' | 'tonnage' | 'nt' | 'competence' | 'coque' | 'blindage' | 'poussee' | 'saut' | 'tubes' | 'chasseurs' | 'coqueUnitaire' | 'porteur' | 'defenseFlotte' | 'reserve'>> & {
  logiciels?: Partial<UniteDeFlotte['logiciels']>; traits?: Partial<UniteDeFlotte['traits']>;
  defenses?: Partial<Omit<UniteDeFlotte['defenses'], 'tourellesLaser' | 'repulseurs'>> & { tourellesLaser?: Partial<UniteDeFlotte['defenses']['tourellesLaser']>; repulseurs?: Partial<UniteDeFlotte['defenses']['repulseurs']> };
};
/** Un geste de la flotte, envoyé comme `{ id: 'flotte', charge: { geste, ... } }` (`GesteDeFlotte['id']` sans « flotte- »). */
export type GesteDeFlotte =
  | { id: 'flotte-commencer'; charge: Des & { nomA?: string; nomB?: string; zone?: ZoneDePortee } }
  | { id: 'flotte-unite'; charge: Des & { camp: 'a' | 'b'; type: 'vaisseau' | 'escadron'; modele?: string; voyageurs?: boolean; fiche?: FicheSaisie } }
  | { id: 'flotte-modifier'; charge: Des & { unite: string; fiche: FicheSaisie } }
  | { id: 'flotte-retirer' | 'flotte-quitter' | 'flotte-reserve' | 'flotte-lancer'; charge: Des & { unite: string } }
  | { id: 'flotte-arme'; charge: Des & { unite: string; systeme: Systeme; arme: ArmeDeFlotte; nombre: number; facteur?: number } }
  | { id: 'flotte-missile'; charge: Des & { unite: string; type: TypeDeMunition; quantite: number; systeme?: MissilesDeFlotte['systeme'] } }
  | { id: 'flotte-retirer-arme'; charge: Des & { unite: string; armeId: string } }
  | { id: 'flotte-corriger'; charge: Des & { unite: string; cle: Corrigeable; valeur: number | null } }
  | { id: 'flotte-camp'; charge: Des & { camp: 'a' | 'b'; nom?: string; amiral?: string | null; terrain?: number; tactique?: number | null; leadership?: number | null } }
  | { id: 'flotte-initiative'; charge: Des & { tactique?: number | null; total?: number | null } }
  | { id: 'flotte-phase' | 'flotte-terminer'; charge: Des }
  | { id: 'flotte-manoeuvre'; charge: Des & { poussee: number; sens: 'rapprocher' | 'eloigner'; camp?: 'a' | 'b'; unite?: string } }
  | { id: 'flotte-tir'; charge: Des & { source: string; armeId: string; cible: string; nombre?: number; effet?: number | null } }
  | { id: 'flotte-salve'; charge: Des & { source: string; missileId: string; nombre: number; cible: string } }
  | { id: 'flotte-impact'; charge: Des & { salveId: string; defense?: number | null } }
  | { id: 'flotte-reparer'; charge: Des & { unite: string; localisation: Localisation } }
  | { id: 'flotte-moral' | 'flotte-rompre'; charge: Des & { camp: 'a' | 'b' } }
  | { id: 'flotte-moral-competence'; charge: Des & { camp: 'a' | 'b'; competence: number } }
  | { id: 'flotte-disperser'; charge: Des & { camp: 'a' | 'b'; mode: 'disperser' | 'rallier'; leadership?: number; tactique?: number } }
  | { id: 'flotte-recuperer'; charge: Des & { unite: string; pousseeChasseur: number; pousseePorteur: number; autres?: number; effet?: number | null } };

type SansPrefixe<T> = T extends `flotte-${infer G}` ? G : never;
export type CommandeDeFlotte = GesteDeFlotte extends infer X ? X extends { id: infer I; charge: infer C } ? { id: 'flotte'; charge: C & { geste: SansPrefixe<I> } } : never : never;

export const ARMES_DE_FLOTTE: Record<Systeme, Partial<Record<ArmeDeFlotte, { degats?: number; ion?: number; duel: string; laser?: boolean }>>>;
export const NOM_DES_SYSTEMES: Record<Systeme, string>;
export const NOM_DES_ARMES_DE_FLOTTE: Record<ArmeDeFlotte, string>;
export const MULTIPLICATEUR_DE_FLOTTE: Record<Systeme, number>;
export const DEGATS_DES_MISSILES: Record<string, number>;
export const EFFETS_DE_FLOTTE: Record<Localisation, string[]>;
export const CORRIGEABLES: Corrigeable[];
export function multiplicateurDEfficacite(facteur: number): number;
export function multiplicateurDuSable(niveau: number): number;
export function issueDeLaDispersion(effet: number): { reussie: boolean; rounds: number; md: number; texte: string };
export function mdDeChaine(effet: number): number;
export function ficheCalculee(u: UniteDeFlotte, competence?: number): FicheDeFlotte;
export function degatsStandard(o: { systeme: Systeme; arme: ArmeDeFlotte; nombre: number; blindage: number; facteur: number; reflec?: boolean }): { ajuste: number; sousTotal: number; final: number };
export function facteurDAttaque(o: { mdOffensif: number; mdDefensif: number; zone: ZoneDePortee; systeme: Systeme; tonnageCible: number }): { facteur: number; lignes: MdDetaille['lignes'] };
export function porteeDeLArme(systeme: Systeme, arme: ArmeDeFlotte): ZoneDePortee;
export function mdDuMoral(o: { amiralPresent: boolean; amiralAdversePerdu: boolean; amiralPerdu: boolean; partPerdue: number; partAdversePerdue: number }): MdDetaille;
export function moralDe(f: Flotte, camp: 'a' | 'b'): MdDetaille;
export function systemesDesMontures(montures: Monture[], nouvelId: (prefixe: string) => string): { armes: SystemeDArmes[]; missiles: MissilesDeFlotte[]; tourellesLaser: UniteDeFlotte['defenses']['tourellesLaser']; sable: number };
export function valeursDuRound(f: Flotte, u: UniteDeFlotte): { competence: number; fiche: FicheDeFlotte; mdOffensif: number; mdMissiles: number; mdDefensif: number; poussee: number; ciblage: boolean; defenseSalve: number; horsLigne: boolean };
export function pousseeDeLaFlotte(f: Flotte, camp: 'a' | 'b'): number;
export function zoneEntre(f: Flotte, a: UniteDeFlotte, b: UniteDeFlotte): ZoneDePortee;
export function critique(f: Flotte, u: UniteDeFlotte, de: () => number, lignes: string[], raison: string, profondeur?: number): void;
export function creerFlotte(nomA?: string, nomB?: string, zone?: ZoneDePortee): Flotte;
export function validerFlotte(f: unknown): asserts f is Flotte;
export function commandeDeFlotte(s: unknown, id: string, c: Record<string, unknown>, de: () => number, outils: { noter: (s: unknown, ligne: string) => void; nouvelId: (prefixe?: string) => string }): boolean;
export function vueDeLaFlotte(f: Flotte | null, equipage: boolean): VueDeLaFlotte | null;
