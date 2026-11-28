export type Role = 'Pilote' | 'Astrogateur' | 'Ingénieur' | 'Intendant' | 'Médecin' | 'Artilleur' | 'Marine' | 'Capitaine' | 'Autre';
export interface Poste { id: string; role: Role; nom: string; salarie: boolean; personnageId?: string }
export interface VaisseauDuLivre {
  id: string; nom: string; type: string | null; page: number; tonnage: number; forme: string; coque: number; blindage: number; saut: number; poussee: number;
  energie: number; carburant: number; cabines: number; quartiers: number; cryocapsules: number; cargaison: number | null; achatMCr: number; maintenanceCr: number; equipage: string | null;
}
export interface Vaisseau {
  nom: string; modele: string | null; type: string | null; tonnage: number; coque: number; coqueMax: number; blindage: number;
  saut: number; poussee: number; pousseeMax: number; energie: number; energieMax: number;
  carburant: number; carburantNonRaffine: number; carburantMax: number; cabines: number; cryocapsules: number; cryoOccupees: number; passagers: number;
  cargaison: number; achatMCr: number; maintenanceCr: number; pretCr: number; propulseurSHorsService: boolean; postes: Poste[];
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
}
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
  version: 2; system: 'traveller'; revision: number; vaisseau: Vaisseau | null; saut: Saut | null; periodes: Periode[];
  maintenanceOmise: number; carburantAchete: number; journal: string[]; commerce: Commerce;
}
export interface VueVaisseau extends Omit<EtatVaisseau, 'commerce'> {
  commerce: VueDuCommerce;
  derive: null | {
    periode: { couts: CoutsDeLaPeriode; total: number; aBord: number };
    energieDuSaut: { base: number; propulseurS: number; total: number }; sautPossible: boolean; carburantParParsec: number;
    ingenieur: null | { md: number; lignes: { md: number; raison: string }[] };
  };
  livre?: Pick<VaisseauDuLivre, 'id' | 'nom' | 'type' | 'tonnage' | 'saut' | 'page'>[];
  personnages?: { id: string; nom: string }[];
}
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
  | { id: 'destination'; charge: Des & { parsecs: number } & ({ monde: { nom: string; profil: string; zone?: Zone } } | { mondeId: string }) }
  | { id: 'corriger-monde'; charge: Des & { mondeId: string } & Partial<Pick<Monde, 'zone' | 'astroport' | 'taille' | 'atmosphere' | 'hydro' | 'population' | 'gouvernement' | 'loi' | 'nt' | 'codes'>> }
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
  | { id: 'mouvement'; charge: Des & { montant: number; libelle: string } };
export const VAISSEAUX_DU_LIVRE: VaisseauDuLivre[];
export const SALAIRES: Record<string, number>;
export const ROLES: Role[];
export function mdDeLaChaine(effet: number): number;
export function maintenanceDefaillante(total: number): 'carburant' | 'propulseur' | 'armes' | 'generateur';
export function validerEtat(etat: unknown): asserts etat is EtatVaisseau;
export function creerEtat(): EtatVaisseau;
export function creerCommerce(): Commerce;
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
