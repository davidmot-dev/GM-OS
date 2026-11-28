export interface Piste { traque: number; sequelles: number }
export interface Faction { id: string; nom: string; visible: boolean; noteLoi: string; cabale: Piste; membres: (Piste & { id: string })[] }
export interface Source { id: string; nom: string; atout: string; gain: number; controle: boolean; marque: string; exclusion: string; conditions: string; reference: string; noteLoi: string; visible: boolean }
export interface Contact { i: number; nom: string; points: number; perdu: boolean }
export interface Reflet { campagneId: string; nom: string; menace: number; atouts: Record<string, number>; contacts: Contact[] }
export interface Coeur { factions: Faction[]; sources: Source[]; affectations: { i: number; faction: string }[] }
export interface Ecriture { id: string; campagneId: string; empreinte: string; patch: Record<string, number>; perdu: number | null; remplace: number | null; apres: Coeur; libelle: string }
export interface EtatSources extends Coeur { version: 1; reflet: Reflet | null; ecriture: Ecriture | null; sequence: number; journal: { sequence: number; texte: string }[] }
export interface Lecteur { role: 'mj' | 'joueur'; personnageId?: string; appareilId?: string }
export type VueSourcesMJ = EtatSources & { role: 'mj'; personnages: { id: string; nom: string }[] };
export interface VueSourcesJoueur { role: 'joueur'; nom: string; factions: { id: string; nom: string; cabale: Piste; personnelle: Piste & { id: string } }[];
    sources: (Pick<Source, 'id' | 'nom' | 'atout' | 'gain' | 'controle' | 'conditions' | 'reference'> & { accessible: boolean })[] }
export function creerEtat(): EtatSources;
export function validerEtat(e: unknown): asserts e is EtatSources;
export function validerReflet(r: unknown): asserts r is Reflet;
export function empreinteReflet(r: Reflet): string;
export function migrerEtat(e: unknown, version: number): EtatSources;
export function appliquerCommande(e: unknown, c: { id: string; charge: unknown }, l: Lecteur, contexte?: { personnages: { id: string; nom: string }[] }): EtatSources;
export function terminerEcriture(e: unknown, personnageId: string, transactionId: string, appliquee: boolean, sortieForcee: boolean, detail: string): EtatSources;
export function vuePour(e: unknown, l: Lecteur, contexte?: { personnages: { id: string; nom: string }[] }): VueSourcesMJ | VueSourcesJoueur;
export function arreterEffets(e: unknown): EtatSources;
