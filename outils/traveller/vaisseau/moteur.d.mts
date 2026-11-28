export type Role = 'Pilote' | 'Astrogateur' | 'Ingénieur' | 'Intendant' | 'Médecin' | 'Artilleur' | 'Marine' | 'Capitaine' | 'Autre';
export interface Poste { id: string; role: Role; nom: string; salarie: boolean; personnageId?: string }
export interface VaisseauDuLivre {
  id: string; nom: string; type: string | null; page: number; tonnage: number; forme: string; coque: number; blindage: number; saut: number; poussee: number;
  energie: number; carburant: number; cabines: number; quartiers: number; cryocapsules: number; cargaison: number | null; achatMCr: number; maintenanceCr: number; equipage: string | null;
  nt: number; armes: { monture: TypeDeMonture; armes: TypeDArme[] }[];
}
export type TypeDeMonture = 'tourelle-simple' | 'tourelle-double' | 'tourelle-triple' | 'fixe' | 'barbette' | 'baie-p' | 'baie-m' | 'baie-g' | 'spinale' | 'batterie' | 'ecran';
/** Une clé de `combat.mjs` › `ARMES` (livre de règles et *Garde Haute*, TRV-M5). */
export type TypeDArme = string;
/** Une clé de `combat.mjs` › `MUNITIONS` (missiles et torpilles de *Garde Haute*). */
export type TypeDeMunition = string;
export type EtatDArme = 'ok' | 'md-1' | 'desactivee' | 'detruite';
export interface Monture { id: string; monture: TypeDeMonture; armes: TypeDArme[]; etats: EtatDArme[]; munitions: number; sable: number; munition: TypeDeMunition | null; facteur: number }
export type Localisation = 'capteurs' | 'generateur' | 'carburant' | 'arme' | 'blindage' | 'coque' | 'propulseur-m' | 'cargaison' | 'propulseur-s' | 'equipage' | 'passerelle';
export interface Critique { severite: number; reparee: boolean; rounds: number; retablir: { poussee: number; energie: number; propulseurS: boolean; armes: [string, number, EtatDArme][] } }
export type ZoneDePortee = 'adjacente' | 'proche' | 'courte' | 'moyenne' | 'longue' | 'tres-longue' | 'lointaine';
export interface CoteDuCombat {
  initiative: number | null; pousseeRestante: number; surpris: boolean; degats: number; bonus: number;
  ions: null | { energie: number; fin: number }; reactions: { round: number; utilisees: string[] }; derniereGE: number;
}
export interface EquipageAdverse { pilote: number | null; artilleur: number | null; tactique: number | null; electronique: number | null; ingenieur: number | null }
export interface Adversaire extends CoteDuCombat {
  id: string; nom: string; modele: string | null; nt: number; tonnage: number; coque: number; coqueMax: number; blindage: number; saut: number;
  poussee: number; pousseeMax: number; energie: number; energieMax: number; carburant: number; carburantMax: number; cargaison: number; propulseurSHorsService: boolean;
  armes: Monture[]; critiques: Partial<Record<Localisation, Critique>>; equipage: EquipageAdverse; zone: ZoneDePortee; accumule: number; detruit: boolean;
  escadron: null | { chasseurs: number; coqueUnitaire: number; perdus: number };
}
export interface Salve {
  id: string; source: string; cible: string; missiles: number; arrivee: number; lointaine: boolean; ntTireur: number; guerreElectronique: number;
  munition: TypeDeMunition; lancement: number; famille: string;
}
export interface Combat {
  round: number; phase: 'preparation' | 'manoeuvre' | 'attaque' | 'actions';
  voyageurs: CoteDuCombat & { pilote: number; pousseeBonus: number; bonusRound: number; surcharges: { propulseur: number; generateur: number }; verrouille: string[] };
  adversaires: Adversaire[]; salves: Salve[];
  abordage: null | { attaquant: string; defenseur: string; bonusAttaquant: number; bonusDefenseur: number; prochain: number };
}
export interface Vaisseau {
  nom: string; modele: string | null; type: string | null; tonnage: number; coque: number; coqueMax: number; blindage: number;
  saut: number; poussee: number; pousseeMax: number; energie: number; energieMax: number;
  carburant: number; carburantNonRaffine: number; carburantMax: number; cabines: number; cryocapsules: number; cryoOccupees: number; passagers: number;
  cargaison: number; achatMCr: number; maintenanceCr: number; pretCr: number; propulseurSHorsService: boolean; postes: Poste[];
  nt: number; armes: Monture[]; critiques: Partial<Record<Localisation, Critique>>;
}
export interface Saut {
  parsecs: number; nonRaffine: boolean; dansLes100: boolean; obscuration: boolean; etape: 'astrogation' | 'ingenieur' | 'en-saut'; essais: number;
  mdChaine?: number; effetAstrogation?: number; effetIngenieur?: number; heures?: number; issue?: string;
}
export interface CoutsDeLaPeriode { pret: number; supportDeVie: number; carburant: number; maintenance: number; salaires: number }
export interface Periode { numero: number; statut: 'payee' | 'omise'; couts: CoutsDeLaPeriode; total: number; incident?: string }
export type Classe = 'superieure' | 'intermediaire' | 'eco' | 'inferieure';
export type Zone = 'verte' | 'ambre' | 'rouge';
export type TypeDeFournisseur = 'courtier' | 'marche-noir' | 'en-ligne';
export interface Monde {
  id: string; nom: string; profil: string; zone: Zone; astroport: 'A' | 'B' | 'C' | 'D' | 'E' | 'X';
  taille: number; atmosphere: number; hydro: number; population: number; gouvernement: number; loi: number; nt: number; codes: string[];
  hex: string | null; bases: string[]; geante: boolean; temperature: string | null; factions: { gouvernement: number; puissance: string }[];
  culture: number | null; provenance: 'livre' | 'modifie' | 'meneur'; connu: boolean; notes: string;
}
export interface PropositionDeMonde {
  hex: string; ambre: boolean; ntSousLeMinimum: boolean; jets: string[];
  monde: Omit<Monde, 'id' | 'nom' | 'hex' | 'provenance' | 'connu' | 'notes'>;
}
export interface Atlas { nom: string; densite: 'faille' | 'peu-dense' | 'normale' | 'dense'; voies: [string, string][]; proposition: PropositionDeMonde[] }
export interface MdDetaille { md: number; lignes: { md: number; raison: string }[] }
export interface OffreDeCommerce { type: TypeDeFournisseur; courtier: number; commission: number; traitre: boolean; exotiques?: number }
export interface Commerce {
  caisse: number; mouvements: { montant: number; libelle: string }[]; mondes: Monde[]; mondeActuel: string | null;
  destination: { mondeId: string; parsecs: number } | null; semainesAmarrage: number; tentatives: number;
  offres: {
    passagers: Record<Classe, { md: number; jet: number[]; nombre: number }> | null;
    lots: { id: string; taille: 'majeur' | 'mineur' | 'accessoire'; tonnes: number }[]; mdFret: number | null; courrier: number | null;
    fournisseur: (OffreDeCommerce & { marchandises: { d66: number; tonnes: number; pourcent: number }[] }) | null;
    acheteur: (OffreDeCommerce & { prix: { id: string; pourcent: number }[] }) | null;
  };
  aBord: {
    passagers: { id: string; classe: Classe; nombre: number; prix: number; destination: string | null }[];
    lots: { id: string; tonnes: number; prixParTonne: number; destination: string | null }[];
    courrier: { id: string; conteneurs: number; destination: string | null }[];
    marchandises: { id: string; d66: number; tonnes: number; prixParTonne: number; origine: string | null }[];
  };
}
export interface PlaceABord {
  superieure: number; intermediaire: number; eco: number; inferieure: number; cabinesLibres: number; ecoEnSoute: number;
  soute: number; souteLibre: number; cryoLibres: number; intendantRequis: number;
}
export interface VueDuCommerce extends Commerce {
  derive: {
    actuel: Monde | null; destination: (Monde & { parsecs: number }) | null;
    avant: null | { passagers: Record<Classe, MdDetaille>; fret: MdDetaille; tarifs: Record<Classe | 'cargaison', number> };
    place: PlaceABord | null; amarrage: null | { tarif: number; carburant: string }; fournisseur: MdDetaille | null;
    marchandises: { d66: number; nom: string; prix: number; illegal: boolean }[]; codes: Record<string, string>;
  };
}
export interface EtatVaisseau {
  version: 5; system: 'traveller'; revision: number; vaisseau: Vaisseau | null; saut: Saut | null; periodes: Periode[];
  maintenanceOmise: number; carburantAchete: number; journal: string[]; commerce: Commerce; combat: Combat | null; atlas: Atlas; flotte: Flotte | null;
}
export interface VueVaisseau extends Omit<EtatVaisseau, 'commerce' | 'atlas' | 'flotte'> {
  atlas: Atlas & { routes: [string, string][] };
  flotte: VueDeLaFlotte | null;
  commerce: VueDuCommerce;
  ordre: { id: string; nom: string; initiative: number | null }[];
  derive: null | {
    periode: { couts: CoutsDeLaPeriode; total: number; aBord: number };
    energieDuSaut: { base: number; propulseurS: number; total: number }; sautPossible: boolean; carburantParParsec: number;
    ingenieur: null | { md: number; lignes: { md: number; raison: string }[] };
  };
  livre?: Pick<VaisseauDuLivre, 'id' | 'nom' | 'type' | 'tonnage' | 'saut' | 'page'>[];
  personnages?: { id: string; nom: string }[];
}
import type { Flotte, VueDeLaFlotte, CommandeDeFlotte } from './flottes.mjs';
export type { Flotte, VueDeLaFlotte, UniteDeFlotte, CampDeFlotte, FicheDeFlotte } from './flottes.mjs';
export type LecteurVaisseau = { role: 'mj' | 'joueur'; personnageId?: string; appareilId?: string };
type Des = { des?: number[] };
export type CommandeVaisseau =
  | { id: 'choisir-vaisseau'; charge: Des & { modele?: string; nom?: string; vaisseau?: Partial<Vaisseau> } }
  | { id: 'modifier-vaisseau'; charge: Des & Partial<Omit<Vaisseau, 'postes' | 'modele' | 'type'>> }
  | { id: 'poste'; charge: Des & { poste: Partial<Poste> & Pick<Poste, 'role' | 'nom'> } }
  | { id: 'supprimer-poste'; charge: { posteId: string } }
  | { id: 'preparer-saut'; charge: Des & { parsecs: number; dansLes100?: boolean } }
  | { id: 'effet-astrogation' | 'effet-ingenieur'; charge: Des & { effet: number } }
  | { id: 'arrivee' | 'annuler-saut' | 'reinitialiser'; charge: Des }
  | { id: 'ravitailler'; charge: Des & { tonnes: number; source: 'astroport-raffine' | 'astroport-non-raffine' | 'ecopage' } }
  | { id: 'periode'; charge: Des & { statut: 'payee' | 'omise' } }
  | { id: 'escale'; charge: Des & ({ monde: { nom: string; profil: string; zone?: Zone } } | { mondeId: string }) }
  | { id: 'destination'; charge: Des & { parsecs?: number } & ({ monde: { nom: string; profil: string; zone?: Zone } } | { mondeId: string }) }
  | { id: 'corriger-monde'; charge: Des & { mondeId: string } & Partial<Pick<Monde, 'zone' | 'astroport' | 'taille' | 'atmosphere' | 'hydro' | 'population' | 'gouvernement' | 'loi' | 'nt' | 'codes' | 'hex' | 'bases' | 'geante' | 'connu' | 'notes' | 'nom'>> }
  | { id: 'atlas'; charge: Des & { nom?: string; densite?: Atlas['densite'] } }
  | { id: 'generer-monde'; charge: Des & { hex: string } }
  | { id: 'generer-sous-secteur'; charge: Des }
  | { id: 'garder-proposition' | 'effacer-proposition'; charge: Des & { hex?: string; nom?: string } }
  | { id: 'noter-monde'; charge: Des & { monde: { nom: string; profil: string; zone?: Zone; hex?: string | null; bases?: string[]; geante?: boolean; connu?: boolean; notes?: string } } }
  | { id: 'retirer-monde'; charge: Des & { mondeId: string } }
  | { id: 'voie'; charge: Des & { a: string; b: string } }
  | { id: 'amarrage' | 'prendre-courrier'; charge: Des }
  | { id: 'chercher-passagers'; charge: Des & { effet: number; intendant: number } }
  | { id: 'embarquer'; charge: Des & Partial<Record<Classe, number>> }
  | { id: 'chercher-fret'; charge: Des & { effet: number } }
  | { id: 'accepter-lot'; charge: Des & { lotId: string } }
  | { id: 'chercher-courrier'; charge: Des & { arme?: boolean; grade?: number; mdSoc?: number } }
  | { id: 'livrer'; charge: Des & { retard?: boolean } }
  | { id: 'chercher-fournisseur' | 'chercher-acheteur'; charge: Des & { type: TypeDeFournisseur; effet: number; courtier: number; courtierLocal?: boolean } }
  | { id: 'acheter'; charge: Des & { d66: number; tonnes: number } }
  | { id: 'vendre'; charge: Des & { marchandiseId: string; tonnes: number } }
  | { id: 'mouvement'; charge: Des & { montant: number; libelle: string } }
  | { id: 'combat-commencer'; charge: Des & { pilote?: number } }
  | { id: 'adversaire'; charge: Des & { modele?: string; nom?: string; vaisseau?: Partial<Vaisseau>; equipage?: Partial<EquipageAdverse>; zone?: ZoneDePortee; escadron?: { chasseurs: number } | null } }
  | { id: 'modifier-adversaire'; charge: Des & { id: string; nom?: string; equipage?: Partial<EquipageAdverse>; zone?: ZoneDePortee; coque?: number; blindage?: number; poussee?: number; surpris?: boolean } }
  | { id: 'retirer-adversaire'; charge: Des & { id: string } }
  | { id: 'monture'; charge: Des & { vaisseau: string; monture: TypeDeMonture; arme?: TypeDArme; facteur?: number } }
  | { id: 'charger'; charge: Des & { vaisseau: string; montureId: string; munition: TypeDeMunition | null; facteur?: number } }
  | { id: 'retirer-monture'; charge: Des & { vaisseau: string; montureId: string } }
  | { id: 'armer'; charge: Des & { vaisseau: string; montureId: string; place: number; arme: TypeDArme | null } }
  | { id: 'initiative'; charge: Des & { total: number; tactique?: number | null; pilote?: number; surpris?: boolean } }
  | { id: 'phase-suivante' | 'combat-terminer' | 'effacer-critiques'; charge: Des }
  | { id: 'manoeuvre'; charge: Des & { vaisseau: string; poussee: number; sens: 'rapprocher' | 'eloigner'; adversaire?: string } }
  | { id: 'attaque'; charge: Des & { source: string; montureId: string; arme?: TypeDArme; cible?: string; effet?: number; tirCible?: Localisation; evitement?: boolean; sable?: number | null; ecran?: number | null } }
  | { id: 'contre-mesure'; charge: Des & { salveId: string; type: 'guerre-electronique' | 'bout-portant' | 'batterie' | 'repulseur'; effet?: number; montureId?: string } }
  | { id: 'impact'; charge: Des & { salveId: string; evitement?: boolean; ecran?: number | null } }
  | CommandeDeFlotte
  | { id: 'reparation'; charge: Des & { vaisseau: string; localisation: Localisation; effet?: number } }
  | { id: 'surcharge'; charge: Des & { type: 'propulseur' | 'generateur'; effet: number } }
  | { id: 'recharger'; charge: Des & { vaisseau: string; montureId: string } }
  | { id: 'leadership'; charge: Des & { effet: number } }
  | { id: 'verrouillage'; charge: Des & { cible: string; effet: number } }
  | { id: 'abordage'; charge: Des & { attaquant: string; defenseur: string; mdAttaquant?: string[]; mdDefenseur?: string[] } };
export const VAISSEAUX_DU_LIVRE: VaisseauDuLivre[];
export const SALAIRES: Record<string, number>;
export const ROLES: Role[];
export function mdDeLaChaine(effet: number): number;
export function maintenanceDefaillante(total: number): 'carburant' | 'propulseur' | 'armes' | 'generateur';
export function validerEtat(etat: unknown): asserts etat is EtatVaisseau;
export function creerEtat(): EtatVaisseau;
export function creerCommerce(): Commerce;
export function creerAtlas(): Atlas;
export function monturesDuLivre(m: VaisseauDuLivre): Monture[];
export function ordreDuCombat(combat: Combat, vaisseau: Vaisseau): { id: string; nom: string; initiative: number | null }[];
export function placeABord(v: Vaisseau, aBord: Commerce['aBord']): PlaceABord;
export function migrerEtat(donnees: unknown, versionDonnees: number): EtatVaisseau;
export function arreterEffets(etat: unknown): EtatVaisseau;
export function vaisseauDuLivre(id: string, nom?: string): Vaisseau;
export function pretParPeriode(achatMCr: number): number;
export function carburantDuSaut(tonnage: number, parsecs: number): number;
export function energieDuSaut(v: Pick<Vaisseau, 'tonnage' | 'saut'>, obscuration?: boolean): { base: number; propulseurS: number; total: number };
export function refusDuSaut(v: Vaisseau, parsecs: number): string | null;
export function mdDeLIngenieur(o: { mdChaine?: number; maintenanceOmise?: number; nonRaffine?: boolean; dansLes100?: boolean }): { md: number; lignes: { md: number; raison: string }[] };
export function sautDysfonctionnel(effet: number, des: number[]): string;
export function coutsDeLaPeriode(v: Vaisseau, carburantAchete: number): { couts: CoutsDeLaPeriode; total: number; aBord: number };
export function appliquerCommande(etat: EtatVaisseau, commande: CommandeVaisseau, lecteur: LecteurVaisseau): EtatVaisseau;
export function vuePour(etat: EtatVaisseau, lecteur: LecteurVaisseau, contexte?: { personnages: { id: string; nom: string }[] }): VueVaisseau;
