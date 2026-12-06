import type { Attribut, Effets, Initiative, IdDePoste, Mission, Niveau } from './catalogue.mjs';

/** Le titulaire d'un poste : un PJ ou un PNJ, nommé ; `null` = poste vacant. */
export interface Titulaire { id: string; nom: string; pj: boolean }
export type Postes = Record<IdDePoste, Titulaire | null>;
export interface Brouillon {
  nom: string; planete: string; region: string; potentielRegion: number; missionId: string | null; missionD66: number | null;
  sponsors: string[]; sponsorsD6: number[] | null; d3: Record<Attribut, number> | null;
}
export interface InitiativeActive { initiativeId: string; lanceeAuCycle: number; restants: number | null }
export interface TestDOfficier { base: number; aide: number; bonus: number; des: number[]; desAvantForce?: number[]; force: boolean; succes: number; effets: Effets; detail?: string }
export interface FinDeCycle {
  phase: 1 | 2 | 3 | 4; attributsAuDebut: Record<Attribut, number>;
  incidents: { des: number[]; relance: { index: number; avant: number } | null; garde: number } | null;
  commandement: Partial<Record<IdDePoste, TestDOfficier>>;
  marche: Effets | null;
  evolution: { total: number; avant: string | null; apres: string | null; echec: Attribut[] } | null;
}
export interface BilanDeCycle { cycle: number; incident: number | null; variations: Effets; niveauAvant: string | null; niveauApres: string | null; total: number; initiatives: string[]; echec: boolean }
export interface Colonie {
  nom: string; planete: string; region: string; missionId: string | null; sponsors: string[]; attributs: Record<Attribut, number>; cycle: number;
  initiatives: InitiativeActive[]; postes: Postes; effetsHostiles: string[]; finDeCycle: FinDeCycle | null; historique: BilanDeCycle[]; echec: boolean;
  dernierJet: { attribut: Attribut; des: number[]; succes: number; bonus: number } | null;
}
export interface EtatColonie { version: 1; system: 'alien'; revision: number; brouillon: Brouillon | null; colonie: Colonie | null }

export interface ColonieVue extends Omit<Colonie, 'initiatives'> {
  total: number; niveau: Niveau | null; mission: Mission | null; initiatives: (InitiativeActive & Initiative)[];
  peutForcer: boolean; peutRelancerIncident: boolean; bonusDesOfficiers: Record<IdDePoste, number>;
}
export interface VueColonie {
  version: 1; system: 'alien'; revision: number; brouillon: Brouillon | null; colonie: ColonieVue | null;
  /** Au meneur : la fondation en cours, attributs de départ calculés. */ apercu?: { attributs: Record<Attribut, number>; total: number; niveau: Niveau | null } | null;
  /** Au meneur : les personnages de la séance. */ personnages?: { id: string; nom: string }[];
  /** Au joueur : son personnage. */ moi?: string;
}

export type GesteDeFondation =
  | { geste: 'ouvrir' | 'abandonner' }
  | { geste: 'champs'; nom?: string; planete?: string; region?: string; potentielRegion?: number; missionId?: string | null; sponsors?: string[] }
  | { geste: 'tirer'; quoi: 'mission' | 'sponsors' | 'd3' }
  | { geste: 'd3'; attribut: Attribut; valeur: number };
export type GesteDeCycle =
  | { geste: 'commencer' | 'annuler' | 'incidents' | 'confirmer' }
  | { geste: 'relancer-incident'; index: number }
  | { geste: 'tester'; poste: IdDePoste; base: number; aide?: number; detail?: string }
  | { geste: 'forcer'; poste: IdDePoste }
  | { geste: 'clore'; initiatives: string[] };
export type CommandeColonie =
  | { id: 'fondation'; charge: GesteDeFondation }
  | { id: 'fonder'; charge: { initiatives: string[]; postes: Postes } }
  | { id: 'poste'; charge: { poste: IdDePoste; titulaire: Titulaire | null } }
  | { id: 'effets-hostiles'; charge: { ids: string[] } }
  | { id: 'lancer-attribut'; charge: { attribut: Attribut; catastrophe?: boolean } }
  | { id: 'cycle'; charge: GesteDeCycle }
  | { id: 'reinitialiser'; charge: Record<string, never> };
export type LecteurColonie = { role: 'mj' | 'joueur'; personnageId?: string };

export function creerEtat(): EtatColonie;
export function validerEtat(etat: unknown, version?: number): asserts etat is EtatColonie;
export function migrerEtat(donnees: unknown, version: number): EtatColonie;
export function arreterEffets(etat: EtatColonie): EtatColonie;
export function appliquerCommande(etat: EtatColonie, commande: CommandeColonie, lecteur: LecteurColonie): EtatColonie;
export function vuePour(etat: EtatColonie, lecteur: LecteurColonie, contexte?: { personnages: { id: string; nom: string }[] }): VueColonie;
export function totalDesAttributs(a: Record<Attribut, number>): number;
export function attributsDeDepart(b: Brouillon): Record<Attribut, number>;
export function effetsDuLancement(i: Initiative): Effets;
export function bonusDeLOfficier(c: Colonie, poste: IdDePoste): number;
export function controlerLeChoix(ids: string[], niveau: Niveau | null,
  options?: { politiquesEnCours?: string[]; baties?: Set<string>; attributs?: Record<Attribut, number> }): string[];
