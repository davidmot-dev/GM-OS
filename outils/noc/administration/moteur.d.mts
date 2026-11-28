import type { Formulaire, CalculDuFormulaire, Personnage, TypeDeFormulaire } from './regles.mjs';
export interface SuiteDuDossier { id: string; libelle: string; etat: 'a-traiter' | 'confirme-manuellement'; traitement: string }
export interface Dossier {
    formulaire: Formulaire; statut: 'brouillon' | 'demarches' | 'delivre' | 'revoque' | 'consomme';
    aventureId: string | null; deposeA: number | null; pretA: number | null;
    delivreA: number | null; expireA: number | null; procedureA: number | null; suites: SuiteDuDossier[];
}
export interface EtatAdministration {
    version: 1; heure: number; aventureId: string; aventures: { id: string; nom: string }[];
    dossiers: Dossier[]; journal: { sequence: number; heure: number; texte: string }[]; sequence: number;
}
export interface DocumentJoueur {
    id: string; reference: string; type: TypeDeFormulaire; statut: Dossier['statut'] | 'expire';
    objet: string; motif: string; beneficiaires: string[]; delivreA: number | null; expireA: number | null; droits: string[];
}
export type DossierMJ = Dossier & { statutAffiche: DocumentJoueur['statut']; calcul: CalculDuFormulaire; demandes: number };
export type VueAdministrationMJ = Omit<EtatAdministration, 'dossiers'> & { role: 'mj'; personnages: Personnage[]; dossiers: DossierMJ[] };
export interface VueDocumentsJoueur { role: 'joueur'; heure: number; dossiers: DocumentJoueur[] }
export interface LecteurAdministration { role: 'mj' | 'joueur'; personnageId?: string; appareilId?: string }
export function creerEtat(): EtatAdministration;
export function validerEtat(etat: unknown): asserts etat is EtatAdministration;
export function migrerEtat(donnees: unknown, version: number): EtatAdministration;
export function demandesDe(etat: EtatAdministration, demandeurId: string): number;
export function statutDuDossier(dossier: Dossier, heure: number): DocumentJoueur['statut'];
export function appliquerCommande(etat: unknown, commande: { id: string; charge: unknown }, lecteur: LecteurAdministration, contexte?: { personnages: Personnage[] }): EtatAdministration;
export function vuePour(etat: unknown, lecteur: LecteurAdministration, contexte?: { personnages: Personnage[] }): VueAdministrationMJ | VueDocumentsJoueur;
export function arreterEffets(etat: unknown): EtatAdministration;
