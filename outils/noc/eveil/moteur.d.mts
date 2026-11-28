import type { Effet, Reflet } from './regles.mjs';
export interface Jalon { id: string; version: number; titre: string; texte: string; noteLoi: string }
export interface Attestation { id: string; talent: 'artisanat' | 'ingenierie'; niveau: 6 | 7; reference: string }
export interface Projet { id: string; version: number; genre: 'merveille' | 'prodige'; titre: string; description: string; noteLoi: string; effet: Effet;
    intermede: string; mode: string; etat: 'brouillon' | 'reserve' | 'realise'; fonctions: (Effet & { realisee: boolean })[] }
export interface Publication { id: string; genre: 'jalon' | 'projet'; sourceId: string; sourceVersion: number; titre: string; texte: string; reference: string; active: boolean; sequence: number }
export interface Heros { id: string; version: number; illumination: string; noteLoi: string; jalons: Jalon[]; attestations: Attestation[]; projets: Projet[]; publications: Publication[] }
export interface Ecriture { id: string; personnageId: string; campagneId: string; projetId: string; projetVersion: number; genre: 'creation' | 'fonction'; effet: Effet; mode: string; intermede: string; empreinte: string; interrompue: boolean }
export interface EtatEveil { version: 1; heros: Heros[]; operations: { id: string; personnageId: string; projetId: string; genre: 'creation' | 'fonction'; effet: Effet; mode: string; intermede: string; sequence: number }[]; reflet: Reflet | null; ecriture: Ecriture | null; sequence: number; journal: { sequence: number; texte: string }[] }
export interface VueEveilMJ extends EtatEveil { role: 'mj'; personnages: { id: string; nom: string }[] }
export interface VueEveilJoueur { role: 'joueur'; documents: { id: string; genre: 'jalon' | 'projet'; titre: string; texte: string; reference: string; version: number }[] }
export function creerEtat(): EtatEveil;
export function validerEtat(e: unknown): asserts e is EtatEveil;
export function migrerEtat(e: unknown, version: number): EtatEveil;
export function appliquerCommande(e: unknown, c: { id: string; charge: unknown }, lecteur: { role: string; personnageId?: string }, contexte?: { personnages: { id: string; nom: string }[] }): EtatEveil;
export function terminerEcriture(e: unknown, personnageId: string, transactionId: string, appliquee: boolean, sortieForcee: boolean, detail: string): EtatEveil;
export function arreterEffets(e: unknown): EtatEveil;
export function vuePour(e: unknown, l: { role: string; personnageId?: string }, contexte?: { personnages: { id: string; nom: string }[] }): VueEveilMJ | VueEveilJoueur;
