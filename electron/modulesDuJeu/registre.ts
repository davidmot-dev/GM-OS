import * as muthur from '../../outils/alien/modules/muthur/moteur.mjs';
import * as hiverPendragon from '../../outils/pendragon/modules/hiver';
import * as passionsPendragon from '../../outils/pendragon/modules/passions';
import * as honneurPendragon from '../../outils/pendragon/modules/honneur';
import * as ecuriePendragon from '../../outils/pendragon/modules/ecurie';
import * as famillePendragon from '../../outils/pendragon/modules/famille';
import * as courPendragon from '../../outils/pendragon/modules/cour';
import manifesteEcuriePendragon from '../../outils/pendragon/modules/ecurie/manifeste.json';
import manifesteFamillePendragon from '../../outils/pendragon/modules/famille/manifeste.json';
import manifesteCourPendragon from '../../outils/pendragon/modules/cour/manifeste.json';
import manifesteHiverPendragon from '../../outils/pendragon/modules/hiver/manifeste.json';
import manifestePassionsPendragon from '../../outils/pendragon/modules/passions/manifeste.json';
import manifesteHonneurPendragon from '../../outils/pendragon/modules/honneur/manifeste.json';
import manifeste from '../../outils/alien/modules/muthur/manifeste.json';
import * as detecteur from '../../outils/alien/modules/detecteur/moteur.mjs';
import manifesteDetecteur from '../../outils/alien/modules/detecteur/manifeste.json';
import type { CommandeDetecteur } from '../../outils/alien/modules/detecteur/moteur.mjs';
import * as combatSpatial from '../../outils/alien/modules/combat-spatial/moteur.mjs';
import manifesteCombatSpatial from '../../outils/alien/modules/combat-spatial/manifeste.json';
import type { CommandeCombatSpatial } from '../../outils/alien/modules/combat-spatial/moteur.mjs';
import * as colonie from '../../outils/alien/modules/colonie/moteur.mjs';
import manifesteColonie from '../../outils/alien/modules/colonie/manifeste.json';
import type { CommandeColonie } from '../../outils/alien/modules/colonie/moteur.mjs';
import type { CommandeMuthur, ContexteMuthur } from '../../outils/alien/modules/muthur/moteur.mjs';
import type { CommandeDeModule } from '../../src/modules/modulesDuJeu/protocole';
import * as lcars from '../../outils/star-trek/lcars/natif.mjs';
import { validerEtat as validerLcars } from '../../outils/star-trek/lcars/moteur.mjs';
import manifesteLcars from '../../outils/star-trek/lcars/manifeste.json';
import * as operations from '../../outils/star-trek/operations/moteur.mjs';
import manifesteOperations from '../../outils/star-trek/operations/manifeste.json';
import type { CommandeOperations } from '../../outils/star-trek/operations/moteur.mjs';
import * as tmr from '../../outils/reve-de-dragon/tmr/moteur.mjs';
import manifesteTmr from '../../outils/reve-de-dragon/tmr/manifeste.json';
import manifesteDune from '../../outils/dune/conflits/manifeste.json';
import * as vaisseauTraveller from '../../outils/traveller/vaisseau/moteur.mjs';
import manifesteVaisseauTraveller from '../../outils/traveller/vaisseau/manifeste.json';
import type { CommandeVaisseau } from '../../outils/traveller/vaisseau/moteur.mjs';
import * as administrationNoc from '../../outils/noc/administration/moteur.mjs';
import manifesteAdministrationNoc from '../../outils/noc/administration/manifeste.json';
import * as sourcesNoc from '../../outils/noc/sources/moteur.mjs';
import manifesteSourcesNoc from '../../outils/noc/sources/manifeste.json';
import * as archivesNoc from '../../outils/noc/archives/moteur.mjs';
import manifesteArchivesNoc from '../../outils/noc/archives/manifeste.json';
import * as eveilNoc from '../../outils/noc/eveil/moteur.mjs';
import manifesteEveilNoc from '../../outils/noc/eveil/manifeste.json';
import { creerConflitDune, migrerConflitDune, commanderConflitDune, vueConflitDune } from '../../src/modules/dice/systemes/conflitsDeDune';

export type LecteurDeModule = { role: 'mj' | 'joueur'; personnageId?: string; appareilId: string };
export type ContexteDeMoteur = { personnages: { id: string; nom: string }[] };
export interface MoteurEnregistre {
    manifeste: { id: string; libelle: string; versionDonnees: number; commandes: { id: string; roles: string[] }[] };
    /** Le moteur sait servir l'appareil de table (`APPAREIL_DE_TABLE`, Fire HD 8, § 256) : vérifié module par module. */
    servirLaTable?: boolean;
    creerEtat(): unknown;
    preparerLecteur?(donnees: unknown, id: string, nom: string): unknown;
    preparerContexte?(donnees: unknown, personnages: ContexteDeMoteur['personnages']): unknown;
    fermerAccesApresCommande?(commande: CommandeDeModule): boolean;
    mediasPrives?: boolean;
    choisirDiffusion?(donnees: unknown, appareilId: string): unknown;
    diffusionActuelle?(donnees: unknown): string | null;
    terminerEcriture?(donnees: unknown, personnageId: string, transactionId: string, appliquee: boolean, sortieForcee: boolean, detail: string): unknown;
    migrerEtat(donnees: unknown, version: number): unknown;
    arreterEffets(donnees: unknown): unknown;
    appliquerCommande(donnees: unknown, commande: CommandeDeModule, lecteur: LecteurDeModule, contexte: ContexteDeMoteur): unknown;
    vuePour(donnees: unknown, lecteur: LecteurDeModule, contexte: ContexteDeMoteur): unknown;
}
const contexte = (lecteur: LecteurDeModule): ContexteMuthur => {
    if (lecteur.role === 'joueur' && !lecteur.personnageId) throw new Error('Personnage requis.');
    return lecteur as ContexteMuthur;
};
export const REGISTRE_DES_MOTEURS: ReadonlyMap<string, MoteurEnregistre> = new Map<string, MoteurEnregistre>([
    ...([
        [manifesteHiverPendragon, hiverPendragon], [manifestePassionsPendragon, passionsPendragon], [manifesteHonneurPendragon, honneurPendragon],
        [manifesteEcuriePendragon, ecuriePendragon], [manifesteFamillePendragon, famillePendragon], [manifesteCourPendragon, courPendragon],
    ] as const).map(([manifeste, moteur]): [string, MoteurEnregistre] => [manifeste.id, { manifeste,
        creerEtat: moteur.creerEtat, migrerEtat: moteur.migrerEtat, arreterEffets: moteur.arreterEffets,
        appliquerCommande: moteur.appliquerCommande, vuePour: moteur.vuePour, terminerEcriture: moteur.terminerEcriture }]),
    [manifesteEveilNoc.id, {
        manifeste: manifesteEveilNoc, creerEtat: eveilNoc.creerEtat, migrerEtat: eveilNoc.migrerEtat,
        arreterEffets: eveilNoc.arreterEffets, appliquerCommande: eveilNoc.appliquerCommande,
        vuePour: eveilNoc.vuePour, terminerEcriture: eveilNoc.terminerEcriture,
    }],
    [manifesteArchivesNoc.id, {
        manifeste: manifesteArchivesNoc, creerEtat: archivesNoc.creerEtat, migrerEtat: archivesNoc.migrerEtat,
        arreterEffets: archivesNoc.arreterEffets, appliquerCommande: archivesNoc.appliquerCommande,
        vuePour: archivesNoc.vuePour, mediasPrives: true,
    }],
    [manifesteSourcesNoc.id, {
        manifeste: manifesteSourcesNoc, creerEtat: sourcesNoc.creerEtat, migrerEtat: sourcesNoc.migrerEtat,
        arreterEffets: sourcesNoc.arreterEffets, appliquerCommande: sourcesNoc.appliquerCommande,
        vuePour: sourcesNoc.vuePour, terminerEcriture: sourcesNoc.terminerEcriture,
    }],
    // NOC-M1 (David, 28/11/2026) : la Loi tient les dossiers, le joueur reçoit ses seuls documents délivrés.
    [manifesteAdministrationNoc.id, {
        manifeste: manifesteAdministrationNoc, creerEtat: administrationNoc.creerEtat,
        migrerEtat: administrationNoc.migrerEtat, arreterEffets: administrationNoc.arreterEffets,
        appliquerCommande: administrationNoc.appliquerCommande, vuePour: administrationNoc.vuePour,
    }],
    [manifesteDune.id, { manifeste: manifesteDune, creerEtat: creerConflitDune, migrerEtat: migrerConflitDune,
        arreterEffets: donnees => migrerConflitDune(donnees, 1), appliquerCommande: commanderConflitDune, vuePour: vueConflitDune }],
    [manifesteTmr.id, { manifeste: manifesteTmr, creerEtat: tmr.creerEtat, preparerLecteur: tmr.preparerLecteur,
        terminerEcriture: tmr.terminerEcriture,
        preparerContexte: tmr.preparerContexte, migrerEtat: tmr.migrerEtat, arreterEffets: tmr.arreterEffets,
        appliquerCommande: tmr.appliquerCommande, vuePour: tmr.vuePour }],
    [manifesteLcars.id, {
        manifeste: manifesteLcars, creerEtat: lcars.creerEtat, preparerLecteur: lcars.preparerLecteur,
        mediasPrives: true, choisirDiffusion: lcars.choisirDiffusion, diffusionActuelle: lcars.diffusionActuelle,
        preparerContexte: lcars.preparerContexte, fermerAccesApresCommande: lcars.fermerAccesApresCommande,
        migrerEtat: lcars.migrerEtat,
        arreterEffets(donnees) { validerLcars(donnees); return lcars.arreterEffets(donnees); },
        appliquerCommande: lcars.appliquerCommande, vuePour: lcars.vuePour,
    }],
    // Traveller, TRV-M1 (27/11/2026) : le vaisseau de l'équipage, le saut, le carburant et la période de
    // maintenance — le meneur seul commande, l'équipage lit ; les Voyageurs viennent du contexte de l'hôte.
    [manifesteVaisseauTraveller.id, {
        manifeste: manifesteVaisseauTraveller, creerEtat: vaisseauTraveller.creerEtat, migrerEtat: vaisseauTraveller.migrerEtat,
        arreterEffets(donnees) { vaisseauTraveller.validerEtat(donnees); return vaisseauTraveller.arreterEffets(donnees); },
        appliquerCommande(donnees, commande, lecteur) {
            vaisseauTraveller.validerEtat(donnees);
            return vaisseauTraveller.appliquerCommande(donnees, commande as CommandeVaisseau, lecteur);
        },
        vuePour(donnees, lecteur, contexte) { vaisseauTraveller.validerEtat(donnees); return vaisseauTraveller.vuePour(donnees, lecteur, contexte); },
    }],
    // Star Trek, 2026-10-23 : vaisseaux, bataille spatiale, tâches étendues et défis — le meneur seul commande.
    [manifesteOperations.id, {
        manifeste: manifesteOperations, creerEtat: operations.creerEtat, migrerEtat: operations.migrerEtat,
        arreterEffets(donnees) { operations.validerEtat(donnees); return operations.arreterEffets(donnees); },
        appliquerCommande(donnees, commande, lecteur) {
            operations.validerEtat(donnees);
            return operations.appliquerCommande(donnees, commande as CommandeOperations, lecteur);
        },
        vuePour(donnees, lecteur) { operations.validerEtat(donnees); return operations.vuePour(donnees, lecteur); },
    }],
    [manifeste.id, {
        manifeste, creerEtat: muthur.creerEtat, migrerEtat: muthur.migrerEtat,
        preparerLecteur(donnees, id, nom) {
            muthur.validerEtat(donnees);
            return muthur.appliquerCommande(donnees, { id: 'preparer-operateur', charge: { personnageId: id, nom } }, { role: 'mj' });
        },
        choisirDiffusion(donnees, appareilId) {
            muthur.validerEtat(donnees);
            return muthur.appliquerCommande(donnees, { id: 'choisir-diffusion', charge: { actif: true } }, { role: 'mj', appareilId });
        },
        diffusionActuelle(donnees) { muthur.validerEtat(donnees); return donnees.diffusionAlarme; },
        arreterEffets(donnees) { muthur.validerEtat(donnees); return muthur.arreterEffets(donnees); },
        appliquerCommande(donnees, commande, lecteur) {
            muthur.validerEtat(donnees);
            return muthur.appliquerCommande(donnees, commande as CommandeMuthur, contexte(lecteur));
        },
        vuePour(donnees, lecteur) { muthur.validerEtat(donnees); return muthur.vuePour(donnees, contexte(lecteur)); },
    }],
    [manifesteDetecteur.id, {
        manifeste: manifesteDetecteur, creerEtat: detecteur.creerEtat, migrerEtat: detecteur.migrerEtat,
        /* Le M314 sur la table (David, 15/11/2026, Q7-Q8) : « La table » rejoint les personnages du moteur,
           peut être désignée « joueur qui oriente » et oriente alors comme un porteur. Sans autre effet :
           le moteur ne lit la liste que pour ce choix et ce contrôle (`moteur.mjs`, lignes 72-87). */
        servirLaTable: true,
        arreterEffets(donnees) { detecteur.validerEtat(donnees); return detecteur.arreterEffets(donnees); },
        appliquerCommande(donnees, commande, lecteur, table) {
            detecteur.validerEtat(donnees);
            return detecteur.appliquerCommande(donnees, commande as CommandeDetecteur, lecteur, table);
        },
        vuePour(donnees, lecteur, table) { detecteur.validerEtat(donnees); return detecteur.vuePour(donnees, lecteur, table); },
    }],
    [manifesteCombatSpatial.id, {
        manifeste: manifesteCombatSpatial, creerEtat: combatSpatial.creerEtat, migrerEtat: combatSpatial.migrerEtat,
        arreterEffets(donnees) { combatSpatial.validerEtat(donnees); return combatSpatial.arreterEffets(donnees); },
        appliquerCommande(donnees, commande, lecteur) {
            combatSpatial.validerEtat(donnees);
            return combatSpatial.appliquerCommande(donnees, commande as CommandeCombatSpatial, lecteur);
        },
        vuePour(donnees, lecteur, contexte) { combatSpatial.validerEtat(donnees); return combatSpatial.vuePour(donnees, lecteur, contexte); },
    }],
    // § 326 (06/12/2026) : la colonie d'Alien ; toutes les commandes au meneur, la tablette lit.
    [manifesteColonie.id, {
        manifeste: manifesteColonie, creerEtat: colonie.creerEtat, migrerEtat: colonie.migrerEtat,
        arreterEffets(donnees) { colonie.validerEtat(donnees); return colonie.arreterEffets(donnees); },
        appliquerCommande(donnees, commande, lecteur) {
            colonie.validerEtat(donnees);
            return colonie.appliquerCommande(donnees, commande as CommandeColonie, lecteur);
        },
        vuePour(donnees, lecteur, contexte) { colonie.validerEtat(donnees); return colonie.vuePour(donnees, lecteur, contexte); },
    }],
]);
