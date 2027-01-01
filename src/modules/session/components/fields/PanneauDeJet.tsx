import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Info, Plus, Minus, Coins, EyeOff } from 'lucide-react';
import { EtiquetteDuDegre } from '../../../dice/EtiquetteDuDegre';
import { consignerLeJet, type JetAConsigner } from '../../../journal/consignerLeJet';
import { consignerUnJetCache } from '../../../dice/jetsCaches';
import { BoutonDemanderA, DemandesEnCours, InterrupteurJetCache } from './CommandesDuMeneur';
import { DiceEngine, type RollResult } from '../../../dice/DiceEngine';
import {
    preparerLeJet, sectionsDeLaComposante, verdict,
    type ComposanteDeJet, type DescripteurDeJet,
} from '../../../dice/DescripteurDeJet';
import { plafondDe, valeurDe, ventilerLaDepense, type RessourceDeTable } from '../../../table/RessourcesDeTable';
import { useRessourcesDeTableStore } from '../../../table/useRessourcesDeTableStore';
import { apportsDisponibles, effetDesApports, idDeReserveDuGroupe, niveauDuGroupe, type ApportDisponible } from '../../../table/reservesDuGroupe';
import { malusDePeril, resoudreLeDestin } from '../../../dice/systemes/nocturne';
import {
    lancerUneChaine, lancerLaPossibilite, ceQueLAnnulationAnnule, resoudreTorg, ND_DE_L_ANNULATION,
    type DesDeTorg, type OptionsDeTorg,
} from '../../../dice/systemes/torg';
import {
    cumulDePanique, entreeDeLaTable, forcerLeJet, lancerLEffetDuBrise, noterSurLaFiche, pourquoiNePasForcer, prixDuForcage,
    relancableMalgreSaReussite, tableDuBrise, testDePanique, type EtatBrise, type FamilleYearZero,
} from '../../../dice/systemes/yearZero';
import { pontDesTables } from '../../../tables/pontDesTables';
import StressSubi from './StressSubi';
import SuiviCthulhuHack from './SuiviCthulhuHack';
import { CLE_CTHULHU_HACK, memoriserTestCH, modificateursCH } from '../../../dice/systemes/cthulhuHack';
import PaniqueAlien from './PaniqueAlien';
import SanteAlien from './SanteAlien';
import MunitionsAlien from './MunitionsAlien';
import ActionsAlien from '../../../combat/components/ActionsAlien';
import ProgressionAlien from './ProgressionAlien';
import { lireProgressionAlien } from '../../../dice/systemes/progressionAlien';
import { CLE_COMBAT_ALIEN, lireLeCombatAlien, malusDesBlessures, preparerLeTir, rechargerUneArme } from '../../../dice/systemes/combatAlien';
import { systemeArrete } from '../../../dice/systemes/synthetiquesAlien';
import { PreparationAlien, SuitesDuJetAlien } from './JetsAlien';
import { EquipementPorte } from './EquipementPorte';
import { effetsAuJet, valeurDesEffetsCoches } from '../../../equipement/equiperLaFiche';
import type { ObjetDuCatalogue } from '../../../../types/drivers';
import { CLE_JET_ALIEN, REGLAGES_ALIEN, actualiserLeJetAlien, composerLesDesAlien, equipementsAlien, lireLeJetAlien, resultatDuJetAlien, type JetAlien } from '../../../dice/systemes/jetsAlien';
import {
    appliquerLaPaniqueAlien, cumulAlien, desApresTremblement, estUnAndroide,
    lireLaPaniqueAlien, modifierDePanique, resultatAvecPanique,
} from '../../../dice/systemes/paniqueAlien';
import type { TableEntry } from '../../../tables/types';
import { useEffetsDuRound } from '../../../combat/useEffetsDuRound';
import { LigneDuReferentiel } from './ChampDuReferentiel';
import { champDeLaSuite, jetVientDe, suitesDuJet, valeurApresLaSuite, type SuiteDUnCritique } from '../../../dice/suitesDesCritiques';
import { consommationsDuJet, direLaConsommation } from '../../../dice/consommationAuJet';
import { effetsSurLaNevrose, potentielActuel, resoudreLaGarde, type JetGarde } from '../../../dice/systemes/potentielGarde';
import AtteintesDesPotentiels from './AtteintesDesPotentiels';
import PsychologieDeCrimes from './PsychologieDeCrimes';
import ContactsEtFortune from './ContactsEtFortune';
import CreationDeCrimes from './CreationDeCrimes';
import OppositionDeCrimes from './OppositionDeCrimes';
import { nevroseDuJet } from '../../../dice/systemes/psychologieDeCrimes';
import { IssueDeLAttaque, PreparationDeLAttaque } from './AttaqueDeCrimes';
import { ARMES_DE_CRIMES, REGLAGES_D_ATTAQUE, type ReglagesDAttaque } from '../../../dice/systemes/armesDeCrimes';
import CirconstancesDuSeuil from './CirconstancesDuSeuil';
import { CIRCONSTANCES, totalDesCirconstances, type Circonstances } from '../../../dice/systemes/circonstancesDuSeuil';
import { apresLeGain, peutGagner, pointsDuJet } from '../../logic/pointsDEnquete';
import { useCosmsCourants } from '../../hooks/useCosmsCourants';
import { malusDesCiblesMultiples } from '../../../combat/logic/sbiresEtHordes';
import { loiEnVigueur } from '../../logic/cosmsCourants';
import { useSessionOSStore } from '../../useSessionOSStore';
import { useOrdreDuTourStore } from '../../../combat/useOrdreDuTourStore';
import { useCombatStore } from '../../../combat/useCombatStore';
import { DegatsDeTraveller } from '../../../combat/components/DegatsDeTraveller';
import { armesDeTraveller, mdDeForceDe } from '../../../combat/logic/attaqueDeTraveller';
import { facesDuNiveau } from '../../../dice/desEchelonnes';
import { dejaUtilise, ecrireLeSuivi, lireLeSuivi } from '../../../dice/systemes/bladeRunner';
import { seanceOuverteDe } from '../../logic/seanceOuverte';
import { tousLesPilotes } from '../../store/tousLesPilotes';
import { appliquerAuGroupe } from '../../logic/groupeDeLaCampagne';
import ApportsDuGroupe from './ApportsDuGroupe';
import { CarteDuJeu, Etape } from './EtapesDuJet';
import { ChutesNephilim, ExperienceNephilim, PreparationNephilim, SanteNephilim, StaseNephilim, SuitesNephilim } from './NephilimAuJet';
import type { ChoixDeNephilim, JetDeNephilim } from '../../../dice/systemes/nephilimRegles';
import {
    BourseSymbaroum, CorruptionSymbaroum, DeriveesSymbaroum, EnduranceSymbaroum, OptionsSymbaroum, PreparationSymbaroum,
    ProgressionSymbaroum, SuitesSymbaroum, TourSymbaroum, VoyageSymbaroum, type Options as OptionsDeSymbaroum,
} from './SymbaroumAuJet';
import { lireSymbaroum, sansCritiqueDeBase, type NatureDuTest } from '../../../dice/systemes/symbaroumRegles';
import { PreparationBarbarians, SuitesBarbarians } from './BarbariansAuJet';
import { PreparationArkeos, SuitesArkeos } from './ArkeosAuJet';
import { PreparationMalefices, SuitesMalefices } from './MaleficesAuJet';
import { MaleficesDuMeneur } from './MaleficesDuMeneur';
import {
    baisseDuSeuilParLaConstitution, capaciteDeContact, lamesDeLaFiche, lancerMalefices, relancePossible, relancerMalefices, SANS_AFFRONTEMENT,
    seuilDeMalefices, type Affrontement, type JetDeMalefices, type LamesDuJet,
} from '../../../dice/systemes/malefices';
import { PreparationPendragon } from './PendragonAuJet';
import { ACTIONS_A_L_EQUITATION, ACTIONS_A_LA_LANCE, ACTIONS_A_LA_RIXE, ACTIONS_AU_MOUVEMENT, CHAMP_D_EQUITATION, CHAMP_DE_LANCE, CHAMP_DE_RIXE, actionsEffectives, CHOIX_DE_PENDRAGON, LIBELLES_DES_ACTIONS, caseDExperience, issueDuSecondTest, lancerPendragon, traitOpposeATester, valeurDuTestDeGloire, type CaseDExperience, type ChoixDePendragon, type JetDePendragon } from '../../../dice/systemes/pendragon';
import { CroixDePendragon, IssueDObsession, SecondTestDePendragon, type ObsessionAffichee, type SecondTestAffiche } from './CroixDePendragon';
import { avariceParLeBonus, EFFETS_DES_OBSESSIONS, issueDeLaTable41, ligneLibre, modificateurDirige, naissancePossible, nouvelleValeurDObsession, traitsDiriges, type NaissancePossible } from '../../../dice/systemes/traitsDirigesDePendragon';
import { NaissanceDObsession } from './ObsessionAuJet';
import { CLE_INSPIRATION, inspirationNee, LIBELLES_D_INSPIRATION, lireInspiration, modificateurDInspiration, peutRecevoirLInspiration, type InspirationDePendragon } from '../../../dice/systemes/inspirationDePendragon';
import { consommerInvocation, invocationDejaFaite, lireSuiviPassions, malusAfflictions, malusHonneur, CLE_SUIVI_PASSIONS_PENDRAGON } from '../../../dice/systemes/afflictionsDePendragon';
import { TourDeCombatDePendragon } from '../../../combat/components/TourDeCombatDePendragon';
import { ControleDeMonture } from '../../../combat/components/MontureDePendragon';
import { TirDePendragon, ZigzagDePendragon } from '../../../combat/components/TirDePendragon';
import { lireLeDestrier } from '../../../combat/logic/destrierDePendragon';
import { champsDEtat, lireLeCheval, montureDuJour } from '../../../combat/logic/ecurieDePendragon';
import { plafondDEquitation } from '../../../combat/logic/montureDePendragon';
import { PreparationTraveller, SuitesTraveller } from './TravellerAuJet';
import { PsioniqueTraveller } from './PsioniqueTraveller';
import { talentDeLaCompetence } from '../../../dice/systemes/pouvoirsPsioniques';
import { useJournalStore } from '../../../journal/useJournalStore';
import { PreparationPenombre, SuitesPenombre, type FaitsDePenombre } from './PenombreAuJet';
import { CHOIX_DE_PENOMBRE, LIBELLES_DES_ISSUES, appliquerLaMerveille, depenserDesJetons, lancerPenombre, lireLaConscience, lireLeTimbre,
    perdreDesJetons, reactiverUnJeton, recompterLaReserveCollegiale, relancerPenombre, tailleDeLaReserveCollegiale, timbresDuGroupe,
    type ChoixDePenombre, type Conscience, type IssueDePenombre, type JetDePenombre, type Timbre } from '../../../dice/systemes/penombre';
import { CHOIX_DE_BARBARIANS, appliquerLeGeste, heroismeDeLaFiche, lancerBarbarians, modificateursDeBarbarians, soldeDesDes,
    LIBELLES_DE_BARBARIANS, type ChoixDeBarbarians, type GesteDeBarbarians, type JetDeBarbarians } from '../../../dice/systemes/barbarians';
import { CHOIX_DARKEOS, audaceDeLaFiche, lancerArkeos, tenterLaBaraka, type ChoixDArkeos, type JetDArkeos } from '../../../dice/systemes/arkeos';
import { CHOIX_DE_TRAVELLER, DIFFICULTES_DE_TRAVELLER, cibleDeTraveller, lancerTraveller, modificateursDeTraveller,
    type ChoixDeTraveller, type JetDeTraveller } from '../../../dice/systemes/traveller';
import { JourneeArgyropee, MagieArgyropee, OppositionArgyropee, PreparationArgyropee, SuitesArgyropee, type CompetenceDArgyropee } from './ArgyropeeAuJet';
import { CHOIX_D_ARGYROPEE, CHANCES_DE_SILENCIADA, LIBELLES_D_ARGYROPEE, bilanDeLOpposition, bonusDuMetierChoisi, coutDuSort, depenserLePanache,
    doubleHumeur, entierDArgyropee, lancerArgyropee, lancerLAdversaire, magieDuCombatApres, metiersDeLaFiche, obstacleALExuberance,
    panacheDeLaFiche, prieresRestantes, regainDuMatin, silenciadaContractee,
    type ChoixDArgyropee, type JetDArgyropee, type MancheDOpposition } from '../../../dice/systemes/argyropee';
import { PreparationRuneQuest, SuitesRuneQuest } from './RuneQuestAuJet';
import { nommerLeJetDeDeltaGreen } from '../../../dice/systemes/deltaGreen';
import { CHOIX_DE_WARHAMMER, changerLArmeDuCamp, echelleDeWarhammer, jugerLeCamp, lAvantageAide, lireLeScore, natureDuTest, nommerLeJetDeWarhammer, opposerWarhammer,
    type CalculDeWarhammer, type CampDeWarhammer, type ChoixDeWarhammer } from '../../../dice/systemes/jetDeWarhammer';
import { AdversaireWarhammer, ChoixDeLArme, DeDejaLance, OppositionWarhammer, PreparationWarhammer, ResultatWarhammer, ScoreWarhammer } from './WarhammerAuJet';
import { SANS_ADVERSAIRE, adversairesDeWarhammer, armeDeLAdversaire, campDeLAdversaire, ecrireChezLAdversaire, faceA, type ReglageDeLAdversaire } from './adversairesDeWarhammer';
import { ChanceWarhammer, ReservesWarhammer } from './ReservesWarhammer';
import { aDesReserves, depenserUneReserve, pointsDesReserves } from '../../../dice/systemes/reservesDeWarhammer';
import { jugerLeTest } from '../../../dice/systemes/warhammer';
import { CoupDeWarhammer } from './CoupDeWarhammer';
import { ChargeMontee, ViserWarhammer } from './CombatMonteWarhammer';
import { DeclarerLEmpoignade, EmpoignadeEnCours, SituationWarhammer, SuitesDeLaForce } from './EmpoignadeWarhammer';
import { CorruptionDuJoueur, CorruptionWarhammer, SombrePacte } from './CorruptionWarhammer';
import { ChoixDeLaPriere, SuitesDeLaPriere, type PriereDuLancer, type ReglageDeLaPriere } from './PriereWarhammer';
import { colereDesDieux, direLaColereAttendue, estUnTestDePriere, prieresDeLaFiche } from '../../../dice/systemes/prieresDeWarhammer';
import { ProjectileWarhammer } from './ProjectileWarhammer';
import { ChoixDuSort, SuitesDuSort, type RoundDeFocalisation } from './MagieWarhammer';
import { ecrireLaFocalisation, lireLaFocalisation, natureDeLaMagie, sortsDeLaFiche, type ChoixDuCritique, type NatureDeMagie } from '../../../dice/systemes/magieDeWarhammer';
import { direLeSort, focalisationApres, issueDuSort, preparerLeSort, type ReglageDuSort, type SortDuLancer } from '../../../dice/systemes/sortAuJetDeWarhammer';
import { niveauDuTalent } from '../../../dice/systemes/talentsDeWarhammer';
import { lireLaCorruption } from '../../../dice/systemes/corruptionDeWarhammer';
import type { EchelleDuJet } from '../../../dice/degresDeReussite';
import { valeursDuCombattant as ficheDuPlateau } from '../../../combat/ficheDesCombattants';
import { enChargeMontee, esquiveGeneeACheval, laMontureEnCible, quiAttaque, situationsDuPlateau, type Visee } from '../../../combat/logic/combatMonteDeWarhammer';
import { EMPETRE, empoigneAvec } from '../../../combat/logic/empoignadeDeWarhammer';
import { MAINS_NUES, armeDuTest, armesDuTest, issueDuCoup, type CampDuCoup, type ReglageDeLArme } from '../../../combat/logic/coupsDeWarhammer';
import type { ArmeDuTest } from '../../../dice/systemes/atoutsDeWarhammer';
import { etatsPortes, malusDesEtats } from '../../../dice/systemes/etatsDeWarhammer';
import { cocherExperienceDG } from '../../../dice/systemes/deltaGreenSuites';
import DeltaGreenAuJet, { type DernierJetDG } from './DeltaGreenAuJet';
import { CHOIX_DE_RUNEQUEST, nommerLeJetDeRuneQuest, type CalculDeRuneQuest, type ChoixDeRuneQuest, type JetDeRuneQuest } from '../../../dice/systemes/runequest';
import { CHOIX_DE_DEGENESIS, lancerDegenesis, type ChoixDeDegenesis, type JetDeDegenesis } from '../../../dice/systemes/degenesis';
import { AttaqueDegenesis, PreparationDegenesis, SuitesDegenesis, type AttaqueLancee } from './DegenesisAuJet';
import { CHOIX_DE_VAMPIRE, compulsionAleatoire, lancerVampire, relanceImpossible, relancerVampire, testerLExaltation,
    type ChoixDeVampire, type JetDeVampire, type TestDExaltation } from '../../../dice/systemes/vampire';
import { PreparationVampire, SuitesVampire } from './VampireAuJet';
import { capaciteLueSurLaFiche, depenserUnPoint, ecrireLesMarques, etatDeLaPiste, lireLesMarques, recuperationDeVolonte,
    regenerationParExaltation, soignerVampire } from '../../../dice/systemes/degatsDeVampire';
import { useRoundDeDegenesisStore } from '../../../combat/useRoundDeDegenesisStore';
import { actionsRestantes, bonusDeLaProchaineAction, maniabiliteDe } from '../../../dice/systemes/combatDeDegenesis';
import { combinerLesDeclencheurs, desDeLAide, DIFFICULTE_DE_L_AIDE } from '../../../dice/systemes/jetsLiesDeDegenesis';
import { useJetsLiesDeDegenesisStore } from '../../../combat/useJetsLiesDeDegenesisStore';
import { valeursDuCombattant } from '../../../combat/coupsDeDegenesis';
import { raisonDEtreAuSol } from '../../../combat/blessuresQuiDurent';
import { PreparationDesJetsLies, ResultatDesJetsLies, type LiensDuLancer, type PersonnageLie } from './JetsLiesDegenesis';
import { StimulationEtPotentielAuJet } from './SporulationEtBrulureDegenesis';
import { bonusDeLaStimulation } from '../../../dice/systemes/contaminationDeDegenesis';
import { lireLEtatDegenesis } from '../../../dice/systemes/maximaDeDegenesis';
import { CHOIX_DE_SHADOWRUN, lancerShadowrun, type ChoixDeShadowrun, type JetDeShadowrun } from '../../../dice/systemes/shadowrun';
import { PreparationShadowrun, SuitesShadowrun } from './ShadowrunAuJet';
import { MatriceShadowrun } from './CartesShadowrun';
import { OppositionAuJetShadowrun } from './OperationsShadowrun';
import { OPPOSITION_SHADOWRUN } from '../../../dice/systemes/oppositionDeShadowrun';
import { executerTableShadowrun } from '../../logic/operationsDeShadowrun';
import { appliquerDrainShadowrun, ajouterBlessureShadowrun, ecrireSuiviShadowrun, positionShadowrun } from '../../../dice/systemes/suiviDeShadowrun';
import { lireMatriceShadowrun, ecrireMatriceShadowrun, consequenceMatriceShadowrun, effetsModeShadowrun } from '../../../dice/systemes/matriceDeShadowrun';
import { CHOIX_DE_COC, ajouterLeHeros, etatDeSante, lancerCoc, malusDeSante, modeleDEvolution, preparerCoc,
    type ChoixDeCoc, type JetDeCoc, type PreparationDeCoc } from '../../../dice/systemes/coc';
import { PreparationCoc, SuitesCoc } from './CocAuJet';
import { DommagesCoc, DefenseCibleCoc } from './CartesCoc';
import { HeroismeCoc, PsychismeCoc, CapacitesCoc } from './AventuresCoc';
import { capacitesDisponiblesCoc } from '../../../dice/systemes/voiesDeCoc';
import { gmToast } from '../../../../stores/useToastStore';
import { CLE_SUIVI_COC, lireSuiviCoc } from '../../../dice/systemes/suiviDeCoc';
import { lireProfilCoc } from '../../../dice/systemes/profilsDeCoc';
import { CreationStarTrek, PreparationStarTrek, ReputationStarTrek, StressEtBlessuresStarTrek, SuitesStarTrek, TourStarTrek, type VaisseauPourLAide } from './StarTrekAuJet';
import { CarnetDune, PreparationDune, SuitesDune } from './DuneAuJet';
import { CHOIX_DUNE, CLE_DUNE, bilanDune, conserverDune, depenserDune, desDune, difficulteDune, entierDune, lireDune, lignesDune, noterDune, resultatDune,
    type ChoixDune, type DeDune, type BilanDune } from '../../../dice/systemes/duneRegles';
import {
    CHOIX_STAR_TREK, coutDesAssistants, desDeLaTache, oppositionDeLaTache, resultatDeStarTrek, seuilDeComplication,
    type ChoixStarTrek, type DeDuJet,
} from '../../../dice/systemes/starTrekRegles';
import { useModulesDuJeuJoueur, useModulesDuJeuMJ } from '../../../modulesDuJeu/magasins';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { ApportDuGroupe, DiceConfig } from '../../../../types/drivers';
import { composantesARetenir as composantesDuJet, champsProposes, composerPourLaTablette, joindreLaDemande, libelleDuChampPropose, type CompositionDemandee } from '../../../dice/demandeDeJet';

/**
 * Lancer depuis la fiche de personnage.
 *
 * **Ce qu'il change.** Jusqu'ici la fiche était un formulaire : on y notait des
 * valeurs qu'il fallait reporter à la main dans Dice OS pour lancer. Le seuil,
 * chez Dune, se calcule à partir de deux champs de la fiche — une compétence et
 * un principe — et personne ne pouvait faire ce calcul à la place du joueur.
 *
 * **Le résultat reste sur la fiche**, à côté des valeurs qui l'ont produit. On
 * voit d'où vient le seuil, ce qui est la moitié de l'intérêt : un jet dont on
 * ne sait pas de quoi il est fait ne se vérifie pas.
 *
 * Le panneau ne s'affiche que si le pilote décrit ses jets. Un système sans
 * descripteur garde sa fiche telle quelle, sans bouton mort.
 */
/** Ce que le sélecteur affiche, et ce que le journal de séance retient. */
const LIBELLES = { avantage: 'Avantage', desavantage: 'Désavantage' } as const;
/**
 * **Quand le jeu a un Avantage tactique, le tirage ne s'appelle plus « Avantage »**
 * (Symbaroum, S3, 2026-10-22) : lancer deux d20 sert à la cécité et à certains
 * Talents, et l'Avantage du jeu est +2 au seuil. Deux choses, deux noms.
 */
const LIBELLES_DU_DOUBLE_LANCER = { avantage: 'Deux dés, le meilleur', desavantage: 'Deux dés, le pire' } as const;

interface PanneauDeJetProps {
    descripteur: DescripteurDeJet;
    dice: DiceConfig;
    template: SheetTemplate;
    /** Valeurs courantes de la fiche, telles que l'éditeur les tient. */
    valeurs: Record<string, unknown>;
    /**
     * De quoi faire payer les dés et créditer l'excédent.
     *
     * Les deux facultatifs et solidaires : un système sans monnaie de table
     * garde le panneau tel quel, les dés y sont simplement gratuits.
     */
    campaignId?: string;
    ressourcesDeTable?: RessourceDeTable[];
    /**
     * Le panneau tourne sur la tablette d'un joueur.
     *
     * Le jet est **exactement le même** — mêmes dés, même seuil, même règle :
     * *un jet qui change selon l'écran d'où on le lance n'est pas le même jet.*
     * Seule la dépense change de chemin : elle doit remonter au meneur au lieu
     * de rester dans la fenêtre où elle a été faite.
     */
    pourLesJoueurs?: boolean;
    /**
     * Le personnage qui lance, sur la tablette : son jet **remonte au meneur**
     * (`fiche:resultat`) au lieu de s'écrire dans le journal de la tablette,
     * que personne ne lit (demandé par David le 2026-09-30).
     */
    personnageId?: string;
    /**
     * Écrit sur la fiche du personnage ce que ses réserves ont donné — le Vécu,
     * l'Espoir, la Singularité d'un Héros de NOC. Sans elle, ces réserves ne se
     * proposent pas : on ne dépense pas ce qu'on ne saurait décompter.
     */
    ecrireSurLaFiche?: (maj: Record<string, unknown>) => void;
    /**
     * Les objets du catalogue que le personnage porte (Sac à dos et armes de la
     * fiche) — registre § 203, étape E, 02/11/2026. Leurs effets qui visent un
     * champ du jet sont rappelés, avec une case ; aucun n'est coché d'office.
     */
    objetsPortes?: ObjetDuCatalogue[];
    /**
     * **Le jet que le meneur a demandé** (plan `2026-11-11-jets-demandes-et-caches.md`,
     * T2) : les champs retenus, la difficulté et le modificateur du seuil, déjà
     * vérifiés contre cette fiche (`compositionValable`). Lu au montage seulement —
     * l'appelant change la `key` du panneau pour une nouvelle demande. Le joueur
     * garde la main sur tout le reste, et peut encore changer ce qui est prérempli.
     */
    compositionInitiale?: CompositionDemandee;
    /** La demande à laquelle ce panneau répond : son identifiant part avec le résultat (T4). */
    demandeId?: string;
    /**
     * Le nom du personnage, chez le meneur : il ouvre « Demander à (personnage) »
     * et la liste de ses demandes (T7, 11/11). Sans lui, ni l'un ni l'autre.
     */
    nomDuPersonnage?: string;
    /**
     * **Ce que le jet a composé, au moment où il part** (Combat-OS, registre § 263, T6,
     * 19/11/2026) : les champs retenus, pour que « Attaquer » propose d'emblée la dernière
     * attaque d'un adversaire (décision D4 de David). Le panneau ne garde rien lui-même.
     */
    surLeLancer?: (composition: CompositionDemandee) => void;
    /**
     * **Chaque résultat affiché** (§ 263, T7) — le jet, puis un forçage ou une relance : « Appliquer
     * à [cible] » calcule le coup sur ce que le meneur voit. Le panneau ne fait rien de plus.
     */
    surLeResultat?: (resultat: RollResult) => void;
    /**
     * **L'arme de la fiche choisie d'emblée** (Alien, § 263, T12) : son identifiant parmi
     * `equipementsAlien`. Lu au montage seulement, comme `compositionInitiale` ; le meneur la change.
     */
    equipementAlienInitial?: string;
    /**
     * **Le test d'un adversaire de Dune** (§ 263, T18, 19/11/2026), ouvert depuis Combat-OS. `ennemi` :
     * « PNJ ennemi » coché d'emblée, car les PNJ ennemis paient en Menace (livre, p. 240) ; `cible` :
     * celle de la carte, reprise par « Appliquer cette attaque réussie ». Lus au montage seulement.
     */
    duneDuCombattant?: { ennemi?: boolean; cible?: string };
    /**
     * **L'attaque d'un adversaire de COC** (§ 267, T2, 23/11/2026), ouverte par « Attaquer » : `cible`, la
     * cible de la carte au format de `useSourcesCoc` (`pc:…`, `npc:…`, `combatant:…`), choisie d'emblée
     * comme défenseur (sa DEF fait la difficulté, p. 58) et comme cible des DM. Lue au montage seulement.
     */
    cocDuCombattant?: { cible?: string };
    /**
     * **L'attaque d'un PNJ de Star Trek** (§ 267, T5, 23/11/2026), ouverte par « Attaquer » : `ennemi`, il
     * achète ses dés et paie ses dépenses en Menace (p. 255, 265) ; `nature`, corps à corps ou distance,
     * cochée d'emblée ; `cible` et `gravite`, la blessure à porter. Lus au montage seulement.
     */
    starTrekDuCombattant?: { ennemi?: boolean; nature?: 'melee' | 'distance'; cible?: string; gravite?: number };
    /**
     * **L'attaque d'un adversaire de Degenesis** (§ 267, T8, 23/11/2026), ouverte par « Attaquer » : `arme`, le
     * champ du nom de son arme, choisie d'emblée. Lu au montage seulement.
     */
    degenesisDuCombattant?: { arme?: string };
    /**
     * **L'attaque d'un adversaire de RuneQuest** (§ 267, T9, 23/11/2026), ouverte par « Attaquer » :
     * `cible`, l'identifiant du combattant que vise la carte — « Porter le coup » s'ouvre sur lui, et
     * non sur la cible du combattant dont c'est le rang. Lu au montage du coup seulement.
     */
    /**
     * RuneQuest, ouvert depuis la carte : la cible du coup, et au sol (§ 317, T6) le lanceur (son nom
     * et la raison : ÷ 2 à l'attaque) et la cible (son nom : +40 % pour qui l'attaque), p. 147.
     */
    runequestDuCombattant?: { cible?: string; auSol?: { nom: string; raison: string }; cibleAuSol?: string };
    /**
     * **L'attaque d'un adversaire de Shadowrun : Anarchy** (§ 267, T10, 23/11/2026), ouverte par « Attaquer » :
     * l'épreuve opposée préparée d'emblée — tir (p. 66) ou mêlée (p. 67), l'adversaire initiateur. Lu au montage.
     */
    shadowrunDuCombattant?: { epreuve: 'tir' | 'melee' };
    /**
     * **L'attaque d'un adversaire de Crimes** (§ 267, T13, 23/11/2026), ouverte par « Attaquer » : la cible de
     * la carte et l'arme reconnue sur sa fiche, posées dans l'attaque du panneau (C6). Lu au montage.
     */
    crimesDuCombattant?: { cible: string; arme?: string };
    /**
     * **Le jet d'un Rouage de NOC** (§ 267, T14, 23/11/2026), ouvert depuis Combat-OS : « Lorsqu'un Rouage hostile
     * obtient un 1 sur un dé de destin, la jauge de Fiel du groupe diminue de 1. Si cette réserve est vide, l'un des
     * Héros, désigné par la Loi, gagne 1 point de Singularité » ; un Rouage allié la fait monter (p. 231). La Cabale
     * appartient aux Héros : ses apports ne se proposent pas.
     */
    nocDuCombattant?: { camp: 'hostile' | 'allie' };
    /**
     * **L'attaque d'un adversaire de Pendragon** (C2, 02/12/2026), ouverte par « Attaquer » : `combattant`,
     * celui qui lance ; `adversaire`, la cible de la carte ; `valeurAdverse`, sa valeur d'arme, qui pose
     * d'emblée l'opposition « un adversaire » (p. 132). Lu au montage.
     */
    pendragonDuCombattant?: { combattant: string; adversaire?: string; valeurAdverse?: number };
    /**
     * **L'attaque d'un adversaire de Warhammer** (T6, 30/12/2026), ouverte par « Attaquer » : la cible de la
     * carte s'oppose d'emblée, avec sa meilleure défense de mêlée. Lu au montage.
     */
    warhammerDuCombattant?: { cible: string };
}

const PanneauDeJet: React.FC<PanneauDeJetProps> = ({
    descripteur, dice, template, valeurs, campaignId, ressourcesDeTable, pourLesJoueurs = false, personnageId,
    ecrireSurLaFiche, objetsPortes, compositionInitiale, demandeId, nomDuPersonnage, surLeLancer, surLeResultat, equipementAlienInitial,
    duneDuCombattant, cocDuCombattant, starTrekDuCombattant, degenesisDuCombattant, runequestDuCombattant, shadowrunDuCombattant, crimesDuCombattant, nocDuCombattant,
    pendragonDuCombattant, warhammerDuCombattant,
}) => {
    const avecLaDemande = joindreLaDemande(demandeId);
    /**
     * **Le jet caché** (T7, C7 à C9) : chez le meneur seulement. Le panneau ne
     * touche déjà pas `setLastRoll` ; caché, ce qu'il consigne est marqué au
     * journal et rejoint la liste des jets cachés du pupitre. Ce que le jet
     * écrit sur la fiche ou sur une réserve de table s'écrit quand même.
     */
    const [cache, setCache] = useState(false);
    const consignerIci = (j: JetAConsigner) => (cache && !pourLesJoueurs ? consignerUnJetCache(j) : consignerLeJet(j));
    /** Champ retenu pour chaque composante — `{ competence: 'combat' }`. */
    const [choix, setChoix] = useState<Record<string, string>>(() => ({ ...(compositionInitiale?.champs ?? {}) }));
    const [desAchetes, setDesAchetes] = useState(0);
    // Un jeu sans difficulté déclarée n'en affiche pas, et part de zéro : chez
    // Alien, un seul six suffit — il n'y a pas de seuil à atteindre.
    const [difficulte, setDifficulte] = useState(compositionInitiale?.difficulte ?? descripteur.difficulte?.defaut ?? 0);
    /**
     * L'ajustement de difficulté — **et ce n'est pas la même chose que
     * `difficulte`**, qui compte des réussites à atteindre. Celui-ci déplace la
     * colonne de la table et change le pourcentage. Zéro est la difficulté
     * moyenne, et c'est pourquoi il est le défaut.
     */
    const [ajustementDeDifficulte, setAjustementDeDifficulte] = useState(compositionInitiale?.ajustementDeDifficulte ?? 0);
    /**
     * **Le seuil que le meneur déplace** (Symbaroum, 2026-10-22) : un
     * modificateur de situation, et la valeur adverse d'une opposition —
     * vide, pas d'opposition. Ni l'un ni l'autre n'est `difficulte`.
     */
    const seuilDeplacable = descripteur.sens === 'sous-ou-egal' && !descripteur.cible && !descripteur.desEchelonnes
        && !descripteur.tableDeBonus && !descripteur.destin ? descripteur.modificateurDuSeuil : undefined;
    const libellesDuTirage = seuilDeplacable?.avantage ? LIBELLES_DU_DOUBLE_LANCER : LIBELLES;
    const [modificateurDuSeuil, setModificateurDuSeuil] = useState(compositionInitiale?.modificateurDuSeuil ?? descripteur.modificateurDuSeuil?.defaut ?? 0);
    const [valeurAdverse, setValeurAdverse] = useState('');
    /** L'Avantage tactique de Symbaroum (+2, +1D4 aux dégâts) — S3, 2026-10-22. */
    const [avantageTactique, setAvantageTactique] = useState(false);
    const [resultat, setResultat] = useState<RollResult | null>(null);
    // § 263, T7 : l'appelant apprend chaque résultat affiché ; la référence évite de relancer
    // l'effet quand il passe une nouvelle fonction à chaque rendu.
    const surLeResultatRef = useRef(surLeResultat);
    surLeResultatRef.current = surLeResultat;
    useEffect(() => { if (resultat) surLeResultatRef.current?.(resultat); }, [resultat]);
    const [suiteDuDestin, setSuiteDuDestin] = useState<{ personnageId?: string; texte: string; disponibles: number; ajouter: () => void; terminer: () => void } | null>(null);
    const generationDuDestin = useRef(0);
    const [ecritsCH, setEcritsCH] = useState({base:valeurs, personnageId, maj:{} as Record<string,unknown>});
    const refCH=useRef(ecritsCH);
    const valeursCH=useMemo(()=>({...valeurs,...(ecritsCH.base===valeurs&&ecritsCH.personnageId===personnageId?ecritsCH.maj:{})}),[valeurs,ecritsCH,personnageId]);
    const ecrireCH=(maj:Record<string,unknown>)=>{
        const avant=refCH.current.base===valeurs&&refCH.current.personnageId===personnageId?refCH.current.maj:{};
        refCH.current={base:valeurs,personnageId,maj:{...avant,...maj}};setEcritsCH(refCH.current);ecrireSurLaFiche?.(refCH.current.maj);
    };
    const [avantPanique, setAvantPanique] = useState<RollResult | null>(null);
    const [folieMeurtriere, setFolieMeurtriere] = useState(false);
    const [ecritsAlien, setEcritsAlien] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const refAlien = useRef(ecritsAlien);
    const paniqueDejaJouee = useRef(false);
    const evenementPanique = useRef('');
    const suitesAlien = descripteur.panique?.suites;
    const regleJetAlien = descripteur.alien;
    const [reglagesAlien, setReglagesAlien] = useState(() => (equipementAlienInitial ? { ...REGLAGES_ALIEN, equipement: equipementAlienInitial } : REGLAGES_ALIEN));
    /*
      L'équipement porté (§ 203, étape E) : les effets qui visent un champ
      choisi pour ce jet, et ceux que le meneur a cochés. Une case cochée dont
      l'effet ne vise plus le jet ne compte pas : seuls les effets listés sont
      sommés.
    */
    // Pas les dés secondaires : le café agit sur le Niveau de Stress, il ne donne pas de dé de base (audit du 02/11).
    const effetsDuJet = useMemo(() => {
        const secondaires = new Set((descripteur.reserve?.secondaire?.composantes ?? []).map(c => c.id));
        return effetsAuJet(objetsPortes ?? [], Object.entries(choix).filter(([id]) => !secondaires.has(id)).map(([, champ]) => champ));
    }, [objetsPortes, choix, descripteur.reserve]);
    const [effetsCoches, setEffetsCoches] = useState<ReadonlySet<string>>(new Set());
    const bonusDEquipement = valeurDesEffetsCoches(effetsDuJet, effetsCoches);
    const objetsDuBonus = effetsDuJet.filter(e => effetsCoches.has(e.cle)).map(e => e.objet).join(', ');
    const dernierJetAlien = useRef<JetAlien | undefined>(undefined);
    // Les écritures locales ne complètent que la version de fiche qui les a
    // produites ; une nouvelle fiche reçue fait autorité sans effet de remise à zéro.
    const valeursAlien = useMemo(() => ({ ...valeurs,
        ...(ecritsAlien.base === valeurs && ecritsAlien.personnageId === personnageId ? ecritsAlien.maj : {}),
    }), [valeurs, ecritsAlien, personnageId]);
    const ecrireAlien = (maj: Record<string, unknown>) => {
        if (!Object.keys(maj).length) return;
        const precedent = refAlien.current.base === valeurs && refAlien.current.personnageId === personnageId ? refAlien.current.maj : {};
        refAlien.current = { base: valeurs, personnageId, maj: { ...precedent, ...maj } };
        setEcritsAlien(refAlien.current);
        ecrireSurLaFiche?.(refAlien.current.maj);
    };
    const equipements = regleJetAlien ? equipementsAlien(regleJetAlien, valeursAlien) : [];
    const equipementAlien = equipements.find(a => a.id === reglagesAlien.equipement);
    const suiviJetAlien = regleJetAlien ? lireLeJetAlien(valeursAlien) : undefined;
    const combatAlien = regleJetAlien?.combat;
    const synthetiqueAlien = !!suitesAlien && estUnAndroide(suitesAlien, valeursAlien);
    const etatCombatAlien = lireLeCombatAlien(valeursAlien);
    const tirAlien = !!combatAlien && !!regleJetAlien && regleJetAlien.competences[choix[regleJetAlien.competence]] === 'distance';
    const tirPrepareAlien = tirAlien ? preparerLeTir(reglagesAlien,equipementAlien) : undefined;
    const enregistrerLeResultatAlien = (res: RollResult, enAttente = false, annule = false) => {
        if (!regleJetAlien || !dernierJetAlien.current) return res;
        const recu = lireLeJetAlien({ ...valeursAlien, ...(refAlien.current.base === valeurs ? refAlien.current.maj : {}) });
        let suivi = actualiserLeJetAlien(recu?.id === dernierJetAlien.current.id ? recu : dernierJetAlien.current, res, enAttente, annule);
        const equipementDuJet = suivi.equipement;
        if (combatAlien && suivi.competence === 'distance' && equipementDuJet?.proprietes?.munitions) {
            const aVider = suivi.chargeurAVider || equipementDuJet.proprietes.unique || (!synthetiqueAlien && res.rolls.some(d => d.source === 'gear' && d.val === 1));
            suivi = { ...suivi, chargeurAVider: aVider };
            if (aVider && !enAttente && !suivi.resolu) {
                const s = lireLeCombatAlien({ ...valeursAlien, ...(refAlien.current.base === valeurs ? refAlien.current.maj : {}) });
                const arme = s.armes[equipementDuJet.id];
                ecrireAlien({ [CLE_COMBAT_ALIEN]: { ...s, armes: { ...s.armes, [equipementDuJet.id]: { chargeurs: arme?.chargeurs ?? 0, vide: true } } } });
                suivi = { ...suivi, resolu: true };
            }
        }
        dernierJetAlien.current = suivi;
        ecrireAlien({ [CLE_JET_ALIEN]: suivi });
        return resultatDuJetAlien(res, suivi);
    };
    const [seuilDuLancer, setSeuilDuLancer] = useState(0);
    /**
     * Avantage, désavantage, ou rien — **la règle de Dice OS**, et c'est
     * délibérément la même : *un jet qui change selon l'écran d'où on le lance
     * n'est pas le même jet.* On lance deux dés et on garde le meilleur, ou le
     * moins bon ; « meilleur » se lit selon le sens du comptage, donc le PLUS
     * BAS sur un jeu qui jette sous un seuil.
     */
    const [modificateur, setModificateur] = useState<'aucun' | 'avantage' | 'desavantage'>('aucun');
    /**
     * **Le soutien** (Blade Runner, « Soutien », p. 57 — B2, 2026-10-24) : un allié
     * présent apporte le dé de son niveau dans la compétence du jet. Une lettre
     * (un PNJ), ou `pj:<id>` : un personnage du groupe, dont on lit la lettre.
     */
    const [soutien, setSoutien] = useState('');
    // La liste des joueurs elle-même : un `flatMap` dans le sélecteur rendrait un tableau neuf à chaque rendu.
    const joueursDuGroupe = useSessionOSStore(s => s.players);
    const personnagesDuGroupe = useMemo(() => joueursDuGroupe.flatMap(p => p.characters), [joueursDuGroupe]);
    const composanteDeCompetence = descripteur.desEchelonnes?.composantes.find(c => c.id === 'competence') ?? descripteur.desEchelonnes?.composantes.at(-1);
    const champDeCompetence = choix[composanteDeCompetence?.id ?? ''] ?? '';
    const echelonne = !!descripteur.desEchelonnes;
    const allies = useMemo(() => echelonne
        ? personnagesDuGroupe
            .filter(c => c.id !== personnageId && facesDuNiveau(c.sheetData?.[champDeCompetence]) !== null)
            .map(c => ({ id: c.id, nom: c.name, lettre: String(c.sheetData?.[champDeCompetence]).trim().charAt(0).toUpperCase() }))
        : [], [echelonne, personnagesDuGroupe, personnageId, champDeCompetence]);
    const soutienDuJet = useMemo(() => {
        if (!echelonne || !soutien) return undefined;
        const allie = soutien.startsWith('pj:') ? allies.find(a => `pj:${a.id}` === soutien) : undefined;
        const faces = facesDuNiveau(allie ? allie.lettre : soutien);
        return faces ? { label: allie ? `Soutien de ${allie.nom}` : `Soutien ${soutien}`, faces } : undefined;
    }, [echelonne, soutien, allies]);
    /**
     * **Le souvenir clé** (Blade Runner, « Souvenirs clés », p. 56 — B7, 2026-10-24) :
     * une fois par séance, un avantage d'office ; ou, après le jet et avant de le
     * forcer, un dé de plus. Raté malgré lui et un forçage : 1 point de stress.
     * Il se marque sur la fiche : le panneau doit pouvoir l'écrire.
     */
    const regleBR = descripteur.bladeRunner;
    const souvenirDeLaFiche = regleBR?.souvenirCle ? String(valeurs[regleBR.souvenirCle] ?? '').trim() : '';
    const seanceOuverteBR = useSessionOSStore(s => seanceOuverteDe(s.campaigns, s.sessions, s.activeCampaignId)?.id);
    const seanceBR = seanceOuverteBR ?? `jour ${new Date().toDateString()}`;
    const souvenirDisponible = !!regleBR && !!souvenirDeLaFiche && !!ecrireSurLaFiche
        && !dejaUtilise(lireLeSuivi(valeurs), 'souvenirCle', seanceBR);
    const [souvenirAuJet, setSouvenirAuJet] = useState(false);
    const [souvenirDuJet, setSouvenirDuJet] = useState<'avant' | 'apres' | null>(null);
    const [stressDuSouvenir, setStressDuSouvenir] = useState(false);
    const souvenirRetenu = souvenirAuJet && souvenirDisponible;
    const marquerLeSouvenir = () => {
        if (regleBR) ecrireSurLaFiche?.(ecrireLeSuivi(regleBR, { ...lireLeSuivi(valeurs), souvenirCle: seanceBR }, valeurs));
    };
    /** La spécialisation s'applique à ce jet — c'est le joueur qui le sait (Star Trek). */
    const [specialisation, setSpecialisation] = useState(false);
    /** La spécialisation retenue pour un jet gardé (Crimes) : l'identifiant de sa case. */
    const [specialisationDeLaGarde, setSpecialisationDeLaGarde] = useState('');
    /** Les dés gardés que le journal connaît : une garde changée ensuite se consigne à la demande. */
    const [gardeAuJournal, setGardeAuJournal] = useState('');
    /** L'attaque de Crimes (C6) : l'arme, la portée, l'opposition, la cible ; et ce qui a été infligé. */
    const [reglagesDAttaque, setReglagesDAttaque] = useState<ReglagesDAttaque>(() => crimesDuCombattant
        ? { ...REGLAGES_D_ATTAQUE, cible: crimesDuCombattant.cible, ...(crimesDuCombattant.arme ? { arme: crimesDuCombattant.arme } : {}) }
        : REGLAGES_D_ATTAQUE);
    const [attaqueInfligee, setAttaqueInfligee] = useState<{ ligne: string; physiqueCible?: number } | null>(null);
    /** Les circonstances qui déplacent le seuil du jet gardé (Crimes, C0.1). */
    const [circonstances, setCirconstances] = useState<Circonstances>(CIRCONSTANCES);
    const [seuilDeBaseImpose, setSeuilDeBaseImpose] = useState(false);
    /** L'action relève d'une spécialisation hermétique (Crimes, C0.3) : l'identifiant de sa case. */
    const [actionHermetique, setActionHermetique] = useState('');
    const tirDeCrimes = ARMES_DE_CRIMES.find(a => a.id === reglagesDAttaque.arme)?.famille === 'feu';
    const champDAngoisse = descripteur.garde?.circonstances?.angoisse;
    const angoisseDuTireur = champDAngoisse ? Math.max(0, Number(valeurs[champDAngoisse]) || 0) : undefined;
    const modificateurDeLaGarde = descripteur.garde?.circonstances ? totalDesCirconstances(circonstances, tirDeCrimes, angoisseDuTireur) : 0;
    /** La Névrose du jet notée sur la fiche (Crimes, C4) : une seule fois par lancer. */
    const [nevroseNotee, setNevroseNotee] = useState<string | null>(null);
    /** Le style d'enquête crédité pour ce jet (Crimes, C5) : une seule fois par lancer. */
    const [enqueteNotee, setEnqueteNotee] = useState<string | null>(null);
    const stylesDEnquete = useSessionOSStore(s => s.getActiveDriver())?.enquete?.styles;
    // TRV-A2 : les traits des armes, que la fiche imprimée n'a pas, se lisent au catalogue du pilote.
    const catalogueDuPilote = useSessionOSStore(s => s.getActiveDriver())?.catalogue;
    /** Le dépassement annoncé avant de jeter les dés (Crimes, C3, p. 385). */
    const [depassementAnnonce, setDepassementAnnonce] = useState(false);
    /** Ce que le jet gardé savait au lancer : le Potentiel, ses marques, le dépassement permis. */
    const [gardeDuLancer, setGardeDuLancer] = useState<{
        atteintes?: NonNullable<ReturnType<typeof preparerLeJet>['garde']>['atteintes'];
        depassement?: NonNullable<ReturnType<typeof preparerLeJet>['garde']>['depassement'];
    } | null>(null);
    /*
      **Les atteintes écrites d'ici** (C2) : elles complètent la version de fiche
      qui les a produites, le temps que la fiche revienne — comme chez Alien.
    */
    const [ecritsDesAtteintes, setEcritsDesAtteintes] = useState({ base: valeurs, maj: {} as Record<string, number> });
    const valeursDesAtteintes = useMemo(() => ({
        ...valeurs, ...(ecritsDesAtteintes.base === valeurs ? ecritsDesAtteintes.maj : {}),
    }), [valeurs, ecritsDesAtteintes]);
    const ecrireLesAtteintes = (maj: Record<string, number>) => {
        setEcritsDesAtteintes(e => ({ base: valeurs, maj: { ...(e.base === valeurs ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    /** Ce que le dernier lancer a fait aux réserves de la table. */
    const [mouvements, setMouvements] = useState<string[]>([]);
    /**
     * **Payer en Menace par choix** — Dune, lot D2 (2026-10-22) : la part des dés
     * achetés que le joueur met sur le report, même avec de l'Impulsion en
     * réserve. Seulement si la réserve le déclare (`paiementAuChoix`).
     */
    const [enReport, setEnReport] = useState(0);
    /**
     * **L'Impulsion du jet que la réserve pleine ne peut pas garder** — lot D2.
     * Le livre la laisse dépenser sur le test avant de conserver le reliquat
     * (p. 151) ; la verser d'office au plafond la détruisait sans un mot.
     */
    const [impulsionDuJet, setImpulsionDuJet] = useState<{ reste: number; enTete: string } | null>(null);
    /**
     * **Nephilim jusqu'au bout** (2026-10-23) : les options du jet, ce que le
     * dernier lancer savait, et les écritures des cartes — elles complètent la
     * version de fiche qui les a produites, comme chez Alien.
     */
    const regleNephilim = descripteur.cible?.mecanique === 'nephilim' ? descripteur.nephilim : undefined;
    const [choixNephilim, setChoixNephilim] = useState<ChoixDeNephilim>({ actionPhysique: true });
    const [nephilimDuLancer, setNephilimDuLancer] = useState<{ jet: JetDeNephilim; degres: number } | null>(null);
    const [ecritsNephilim, setEcritsNephilim] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursNephilim = useMemo(() => ({ ...valeurs,
        ...(ecritsNephilim.base === valeurs && ecritsNephilim.personnageId === personnageId ? ecritsNephilim.maj : {}),
    }), [valeurs, ecritsNephilim, personnageId]);
    const ecrireNephilim = (maj: Record<string, unknown>) => {
        setEcritsNephilim(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };

    /**
     * **Symbaroum jusqu'au bout** (2026-10-23) : la nature du test (attaque,
     * Défense), ce que le dernier lancer savait, la relance déjà faite, et les
     * écritures des cartes — elles complètent la fiche qui les a produites.
     */
    const regleSymbaroum = descripteur.sens === 'sous-ou-egal' && !descripteur.cible ? descripteur.symbaroum : undefined;
    const [natureSymbaroum, setNatureSymbaroum] = useState<NatureDuTest>('test');
    const [symbaroumDuLancer, setSymbaroumDuLancer] = useState<{ nature: NatureDuTest; avantage: boolean; compte: number; dejaRelance: boolean } | null>(null);
    const relanceSymbaroum = useRef(false);
    const [ecritsSymbaroum, setEcritsSymbaroum] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursSymbaroum = useMemo(() => ({ ...valeurs,
        ...(ecritsSymbaroum.base === valeurs && ecritsSymbaroum.personnageId === personnageId ? ecritsSymbaroum.maj : {}),
    }), [valeurs, ecritsSymbaroum, personnageId]);
    const ecrireSymbaroum = (maj: Record<string, unknown>) => {
        if (!Object.keys(maj).length) return;
        setEcritsSymbaroum(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };

    /**
     * **Barbarians of Lemuria** (2026-10-27) : la difficulté du livre, l'opposition, les
     * dés de bonus et de malus ; ce que le dernier lancer savait, pour relancer à
     * l'identique (Faveur divine) ; les points d'héroïsme écrits par les cartes.
     */
    const regleBarbarians = descripteur.barbarians;
    const [choixBarbarians, setChoixBarbarians] = useState<ChoixDeBarbarians>(CHOIX_DE_BARBARIANS);
    /**
     * **Pendragon** (2026-12-02) : un d20 contre la valeur modifiée ; le critique est le dé
     * qui l'ÉGALE, et l'opposition se lance ici, contre une valeur fixe ou un adversaire.
     */
    const reglePendragon = descripteur.sens === 'sous-ou-egal' && !descripteur.cible ? descripteur.pendragon : undefined;
    const [choixPendragon, setChoixPendragon] = useState<ChoixDePendragon>(() => pendragonDuCombattant?.valeurAdverse !== undefined
        ? { ...CHOIX_DE_PENDRAGON, opposition: 'adversaire', valeurAdverse: pendragonDuCombattant.valeurAdverse } : CHOIX_DE_PENDRAGON);
    // C2 : chaque lancer remonte la carte du tour de combat (ses dés de dégâts repartent de zéro).
    const [comptePendragon, setComptePendragon] = useState(0);
    /*
      2.2.0 (02/12/2026, « passe à la case d'expérience et au test de Gloire ») : la case d'expérience que
      le dernier test a cochée d'office, ou que le meneur peut cocher (p. 28, 32, 63, 76) ; et le test de
      Gloire, contre Gloire / 1000, sans Attribut à choisir (p. 34).
    */
    const [croixPendragon, setCroixPendragon] = useState<(CaseDExperience & { dejaCochee: boolean }) | null>(null);
    const valeurDeGloire = reglePendragon?.gloire ? valeurDuTestDeGloire(valeurs[reglePendragon.gloire]) : undefined;
    const gloirePendragon = !!reglePendragon && choixPendragon.testDeGloire && typeof valeurDeGloire === 'number';
    /*
      Actions de combat (02/12/2026, « passe aux actions de combat ») : Esquiver et Se désengager se lancent
      contre le Mouvement de la fiche, sans Attribut ni case d'expérience (p. 140, 143).
    */
    // Contrôler sa monture est un test sans opposition : aucune action ne s'y joue (p. 139).
    const actionPendragon = choixPendragon.opposition === 'adversaire' && !choixPendragon.controlerSaMonture && !choixPendragon.tirADistance && !choixPendragon.zigzag
        ? actionsEffectives(choixPendragon.action, choixPendragon.actionAdverse).personnage : 'attaquer';
    const mouvementLu = Number(valeurs.combat_movement);
    const mouvementPendragon = reglePendragon && String(valeurs.combat_movement ?? '').trim() !== '' && Number.isFinite(mouvementLu) ? Math.trunc(mouvementLu) : null;
    // Se mouvoir en zigzag (02/12/2026, p. 143) : un test de Mouvement sans opposition, +5 sans armure.
    const zigzagPendragon = !!reglePendragon && !gloirePendragon && !choixPendragon.controlerSaMonture && !choixPendragon.tirADistance && !!choixPendragon.zigzag;
    const auMouvementPendragon = !!reglePendragon && !gloirePendragon && (ACTIONS_AU_MOUVEMENT.includes(actionPendragon) || zigzagPendragon) && mouvementPendragon !== null;
    const titreAuMouvementPendragon = !auMouvementPendragon ? ''
        : zigzagPendragon ? `Se mouvoir en zigzag (Mouvement ${mouvementPendragon}${choixPendragon.sansArmure ? ', +5 sans armure' : ''})`
        : `${LIBELLES_DES_ACTIONS[actionPendragon]} (Mouvement ${mouvementPendragon})`;
    const [barbariansDuLancer, setBarbariansDuLancer] = useState<{ solde: number; modificateurs: number; reaction: boolean; titre: string; compte: number; pointAccorde: boolean } | null>(null);
    const [ecritsBarbarians, setEcritsBarbarians] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursBarbarians = useMemo(() => ({ ...valeurs,
        ...(ecritsBarbarians.base === valeurs && ecritsBarbarians.personnageId === personnageId ? ecritsBarbarians.maj : {}),
    }), [valeurs, ecritsBarbarians, personnageId]);
    const ecrireBarbarians = (maj: Record<string, unknown>) => {
        setEcritsBarbarians(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    const heroismeBarbarians = regleBarbarians?.heroisme ? heroismeDeLaFiche(valeursBarbarians[regleBarbarians.heroisme]) : undefined;

    /**
     * **Arkeos Adventures** (2026-12-17, `systemes/arkeos.ts`) : aucun dé pour agir. La mise
     * d'Audace et les bonus contre le Danger ; la Fortune ne se tire qu'en prenant des risques
     * (p. 40-47). L'Audace se lit sur la fiche, et les Touches s'y écrivent sur un clic.
     */
    const regleArkeos = descripteur.arkeos;
    const [choixArkeos, setChoixArkeos] = useState<ChoixDArkeos>(CHOIX_DARKEOS);
    const [arkeosDuLancer, setArkeosDuLancer] = useState<{ titre: string; compte: number; encaissees: boolean } | null>(null);
    const [ecritsArkeos, setEcritsArkeos] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursArkeos = useMemo(() => ({ ...valeurs,
        ...(ecritsArkeos.base === valeurs && ecritsArkeos.personnageId === personnageId ? ecritsArkeos.maj : {}),
    }), [valeurs, ecritsArkeos, personnageId]);
    const ecrireArkeos = (maj: Record<string, unknown>) => {
        setEcritsArkeos(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    const audaceArkeos = regleArkeos ? audaceDeLaFiche(regleArkeos, valeursArkeos) : undefined;

    /**
     * **Maléfices** (2026-12-09, `systemes/malefices.ts`) : le d20 sous le seuil ajusté,
     * la réussite particulière au tiers du seuil, la Chance et la Mort, la relance par un
     * point de Destin (p. 222-224). La biographie s'ajoute au modificateur de circonstances
     * du panneau ; les lames se lisent sur la fiche, et le meneur peut les corriger.
     */
    const regleMalefices = descripteur.sens === 'sous-ou-egal' && !descripteur.cible ? descripteur.malefices : undefined;
    const [biographieMalefices, setBiographieMalefices] = useState(0);
    // L'affrontement (M8, 09/12) : attaque au contact ou à distance, ou défense (p. 225-227).
    const [affrontementMalefices, setAffrontementMalefices] = useState<Affrontement>(SANS_AFFRONTEMENT);
    const [lamesChoisiesMalefices, setLamesChoisiesMalefices] = useState<{ personnageId?: string; lames: LamesDuJet } | null>(null);
    const lamesMalefices = lamesChoisiesMalefices && lamesChoisiesMalefices.personnageId === personnageId
        ? lamesChoisiesMalefices.lames : lamesDeLaFiche(regleMalefices, valeurs);
    const [maleficesDuLancer, setMaleficesDuLancer] = useState<{ titre: string; compte: number } | null>(null);
    const [ecritsMalefices, setEcritsMalefices] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursMalefices = useMemo(() => ({ ...valeurs,
        ...(ecritsMalefices.base === valeurs && ecritsMalefices.personnageId === personnageId ? ecritsMalefices.maj : {}),
    }), [valeurs, ecritsMalefices, personnageId]);
    const ecrireMalefices = (maj: Record<string, unknown>) => {
        setEcritsMalefices(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    const destinLuMalefices = regleMalefices?.destin ? Math.trunc(Number(valeursMalefices[regleMalefices.destin])) : NaN;
    const destinMalefices = Number.isFinite(destinLuMalefices) ? destinLuMalefices : undefined;

    /**
     * **Traveller** (26/11/2026) : la difficulté de l'Arbitre, le Coup de pouce ou du sort, la
     * durée, les actions simultanées, la chaîne de tâches et les autres MD ; le titre du dernier
     * lancer, pour le dire. Rien ne s'écrit sur la fiche.
     */
    const regleTraveller = descripteur.traveller;
    // TRV-A1 (27/11/2026) : la préparation du meneur, quand le jet a été demandé ; le joueur peut la changer.
    const [choixTraveller, setChoixTraveller] = useState<ChoixDeTraveller>(() => compositionInitiale?.traveller
        ? { ...compositionInitiale.traveller }
        : { ...CHOIX_DE_TRAVELLER, difficulte: regleTraveller?.cible ?? 8 });
    const [travellerDuLancer, setTravellerDuLancer] = useState<{ titre: string; compte: number; competence?: string } | null>(null);
    /*
      TRV-A6 (27/11/2026, David : « Les cinq ») : ce que les cartes de Traveller écrivent sur la fiche —
      les munitions d'un tir, la PSI d'un pouvoir —, relu aussitôt par le panneau.
    */
    const [ecritsTraveller, setEcritsTraveller] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursTraveller = useMemo(() => ({ ...valeurs,
        ...(ecritsTraveller.base === valeurs && ecritsTraveller.personnageId === personnageId ? ecritsTraveller.maj : {}),
    }), [valeurs, ecritsTraveller, personnageId]);
    const ecrireTraveller = ecrireSurLaFiche ? (maj: Record<string, unknown>) => {
        setEcritsTraveller(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche(maj);
    } : undefined;
    const champDeLaPsiTraveller = useSessionOSStore(s => s.getActiveDriver())?.combat?.physiqueTraveller?.psi?.champ;
    /** Un pouvoir payé : la PSI s'écrit ; ce qui passe sous zéro part en dégâts, chez le meneur (p. 225). */
    const depenserLaPsiTraveller = (psiApres: number, degats: number, texte: string) => {
        if (!champDeLaPsiTraveller || !ecrireTraveller) return;
        ecrireTraveller({ [champDeLaPsiTraveller]: psiApres });
        useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${nomDuPersonnage ?? 'Voyageur'} — PSI`, content: texte });
        if (degats <= 0 || pourLesJoueurs) return;
        const combat = useCombatStore.getState();
        const combattant = combat.combatants.find(c => c.id === personnageId || (!!personnageId && c.sourcePlayerId === personnageId));
        if (combattant) combat.applyDamage(degats, 'PSI', [combattant.id]);
        else if (personnageId) useSessionOSStore.getState().handleApplyImpact(personnageId, 'pc', { value: degats, type: 'PSI' });
    };

    /**
     * **Pénombre** (22/11/2026) : la difficulté, les atouts payés, le D20 merveilleux, l'effet
     * magique et qui paie ; ce que le dernier lancer savait, pour relancer et ne rien appliquer
     * deux fois ; les jetons conscience, la partition et le timbre, écrits par les cartes.
     */
    const reglePenombre = descripteur.penombre;
    const [choixPenombre, setChoixPenombre] = useState<ChoixDePenombre>(CHOIX_DE_PENOMBRE);
    const [penombreDuLancer, setPenombreDuLancer] = useState<{ titre: string; compte: number; payeur: ChoixDePenombre['payeur']; faits: FaitsDePenombre } | null>(null);
    const [ecritsPenombre, setEcritsPenombre] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursPenombre = useMemo(() => ({ ...valeurs,
        ...(ecritsPenombre.base === valeurs && ecritsPenombre.personnageId === personnageId ? ecritsPenombre.maj : {}),
    }), [valeurs, ecritsPenombre, personnageId]);
    const ecrirePenombre = (maj: Record<string, unknown>) => {
        setEcritsPenombre(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    const consciencePenombre = reglePenombre ? lireLaConscience(reglePenombre, valeursPenombre) : null;
    const ecrireLaConsciencePenombre = (c: Conscience) => {
        const champs = reglePenombre?.conscience;
        if (champs) ecrirePenombre({ [champs.restants]: c.restants, [champs.actifs]: c.actifs, [champs.max]: c.max });
    };
    const timbrePenombre = lireLeTimbre(reglePenombre?.timbre ? valeursPenombre[reglePenombre.timbre] : undefined);
    const pestifereePenombre = !!reglePenombre?.peste && String(valeursPenombre[reglePenombre.peste] ?? '').trim() !== '';

    /**
     * **Argyropée** (2026-11-08) : le métier choisi au jet, le modificateur du Conteur,
     * l'entraide ; ce que le dernier lancer savait, pour titrer la dépense de Panache ;
     * le Panache écrit par la carte, relu sans attendre la fiche.
     */
    const regleArgyropee = descripteur.argyropee;
    const [choixArgyropee, setChoixArgyropee] = useState<ChoixDArgyropee>(CHOIX_D_ARGYROPEE);
    const [argyropeeDuLancer, setArgyropeeDuLancer] = useState<{ titre: string; compte: number } | null>(null);
    /** Les manches du test en opposition en cours (p. 46) ; vide hors opposition. */
    const [oppositionArgyropee, setOppositionArgyropee] = useState<MancheDOpposition[]>([]);
    const [ecritsArgyropee, setEcritsArgyropee] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursArgyropee = useMemo(() => ({ ...valeurs,
        ...(ecritsArgyropee.base === valeurs && ecritsArgyropee.personnageId === personnageId ? ecritsArgyropee.maj : {}),
    }), [valeurs, ecritsArgyropee, personnageId]);
    const ecrireArgyropee = (maj: Record<string, unknown>) => {
        setEcritsArgyropee(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    const metiersArgyropee = useMemo(() => metiersDeLaFiche(regleArgyropee, valeursArgyropee), [regleArgyropee, valeursArgyropee]);
    const panacheArgyropee = regleArgyropee?.panache ? panacheDeLaFiche(valeursArgyropee[regleArgyropee.panache]) : undefined;
    /*
      Argyropée, le 09/11/2026 (« l'Exubérance, la Faveur divine, la Guigne, la magie et le
      dé de compétence des PNJ ») : ce que les cartes lisent sur la fiche. Rien ne se
      propose sans `ecrireSurLaFiche` : on ne dépense pas ce qu'on ne saurait décompter.
    */
    const nombreArgyropee = (champ?: string) => (champ ? entierDArgyropee(valeursArgyropee[champ]) : 0);
    const faveurDuPilote = regleArgyropee?.faveur;
    const prieresArgyropee = faveurDuPilote && ecrireSurLaFiche ? {
        restantes: prieresRestantes(valeursArgyropee[faveurDuPilote.competence], valeursArgyropee[faveurDuPilote.prieres]),
        total: Math.max(0, nombreArgyropee(faveurDuPilote.competence)),
    } : undefined;
    const faveurArgyropee = choixArgyropee.faveur && !!prieresArgyropee && prieresArgyropee.restantes > 0;
    /** Le dernier adversaire d'une opposition : un autre adversaire recommence le compte. */
    const adversaireArgyropee = useRef('');

    /**
     * **RuneQuest** (2026-10-30) : le test de caractéristique ou de résistance, la
     * situation, l'augmentation, la nouvelle tentative et l'aptitude adverse ; ce que
     * le dernier lancer savait, pour trancher l'opposition et localiser le coup.
     */
    const regleRuneQuest = descripteur.sens === 'sous-ou-egal' && !descripteur.cible ? descripteur.runequest : undefined;
    // Delta Green (12/11/2026) : réussite et échec critiques, dits avec les mots du livre (p. 44).
    const regleDeltaGreen = descripteur.sens === 'sous-ou-egal' && !descripteur.cible ? descripteur.deltaGreen : undefined;
    // Warhammer (30/12/2026) : le d100 sous la valeur modifiée, dit en Degrés de Réussite (p. 149-152).
    const regleWarhammer = descripteur.sens === 'sous-ou-egal' && !descripteur.cible ? descripteur.warhammer : undefined;
    /*
      T6 : l'Avantage et les États du personnage vivent sur le plateau. Le panneau les suit ; une valeur
      saisie tient tant que le plateau ne bouge pas (C18). La préparation du meneur, elle, est reprise
      telle quelle sur la tablette, États compris.
    */
    const champWarhammer = choix[descripteur.seuil?.[0]?.id ?? ''];
    const natureWarhammer = regleWarhammer ? natureDuTest(regleWarhammer, champWarhammer, valeurs) : null;
    const combattantWarhammer = useCombatStore(s => (regleWarhammer && personnageId
        ? s.combatants.find(c => [c.id, c.sourcePlayerId, c.sourceEntityId].includes(personnageId)) : undefined));
    /*
      La Corruption (31/12/2026, second chantier, T4) est celle d'un personnage de joueur : la carte et le
      Sombre Pacte ne paraissent pas pour un adversaire (C36).
    */
    const estUnPJWarhammer = useSessionOSStore(s => !!regleWarhammer && s.players.some(p => p.characters.some(c => c.id === personnageId)))
        || !!combattantWarhammer?.isPlayer || !!pourLesJoueurs;
    const corruptionWarhammer = regleWarhammer && ecrireSurLaFiche && estUnPJWarhammer ? lireLaCorruption(regleWarhammer, valeurs) : null;
    /*
      La prière (31/12/2026, second chantier, T7) se choisit à côté du Test, et seulement pour lui. Le réglage
      est celui d'un personnage : un autre lanceur repart de sa propre fiche.
    */
    const [reglageDeLaPriere, setReglageDeLaPriere] = useState<ReglageDeLaPriere & { qui?: string }>({});
    const priereWarhammer = useMemo((): PriereDuLancer | null => {
        const libelle = template.sections.flatMap(s => s.fields).find(f => f.id === champWarhammer)?.label;
        if (!regleWarhammer?.prieres || !estUnTestDePriere(regleWarhammer, champWarhammer, valeurs, libelle)) return null;
        const reglage = reglageDeLaPriere.qui === personnageId ? reglageDeLaPriere : {};
        const inscrites = prieresDeLaFiche(regleWarhammer, valeurs);
        const choisie = reglage.champ === '' ? undefined : inscrites.find(p => p.champ === reglage.champ) ?? inscrites[0];
        const peche = Math.max(0, Math.floor(Number(valeurs[regleWarhammer.prieres.peche])) || 0);
        return { ...(choisie ?? { champ: '', nom: '' }), nature: reglage.nature ?? choisie?.nature ?? 'benediction', peche };
    }, [regleWarhammer, champWarhammer, valeurs, template.sections, reglageDeLaPriere, personnageId]);
    const [adversaireSaisiWarhammer, setAdversaireWarhammer] = useState(() => {
        const cible = regleWarhammer && warhammerDuCombattant && !pourLesJoueurs
            ? adversairesDeWarhammer(personnageId).find(a => a.combattant === warhammerDuCombattant.cible) : undefined;
        return cible && regleWarhammer ? faceA(regleWarhammer, composantesDuJet(descripteur), template.sections, cible) : SANS_ADVERSAIRE;
    });
    const regleDuCoupWarhammer = useSessionOSStore(s => s.getActiveDriver())?.combat?.blessuresWarhammer;
    /*
      L'Empoignade (01/01/2027, second chantier, T13), au poste seulement. Entre les deux Empoignés, un Test de
      Force compte l'Avantage et l'État Empêtré (p. 163, 168), que ce Test ignore partout ailleurs.
    */
    const plateauWarhammer = useCombatStore(s => (regleWarhammer && !pourLesJoueurs ? s.combatants : undefined));
    const cibleAuPlateauWarhammer = plateauWarhammer?.find(c => `combat:${c.id}` === adversaireSaisiWarhammer.cle);
    const empoigneurWarhammer = plateauWarhammer && empoigneAvec(plateauWarhammer, combattantWarhammer?.id);
    const champDeForceWarhammer = regleDuCoupWarhammer && regleWarhammer?.caracteristiques?.includes(regleDuCoupWarhammer.force) ? regleDuCoupWarhammer.force : undefined;
    const forceContreForce = !!empoigneurWarhammer && !!champDeForceWarhammer && champWarhammer === champDeForceWarhammer && cibleAuPlateauWarhammer === empoigneurWarhammer;
    // T14 : contre un cavalier, l'homme ou la bête. Le réglage vaut pour ces deux-là, dans ce sens.
    const cleDuDuel = `${combattantWarhammer?.id}|${cibleAuPlateauWarhammer?.id}|${champWarhammer}`;
    const [viseeReglee, setViseeReglee] = useState('');
    const viseeWarhammer: Visee = viseeReglee === cleDuDuel ? 'monture' : 'cavalier';
    const [chargeReglee, setChargeReglee] = useState('');
    const peutEmpoigner = (viseeWarhammer === 'cavalier' || !cibleAuPlateauWarhammer?.warhammer?.monture) && natureWarhammer === 'corps-a-corps' && !!regleDuCoupWarhammer && !!combattantWarhammer && !!cibleAuPlateauWarhammer
        && !empoigneurWarhammer && !empoigneAvec(plateauWarhammer!, cibleAuPlateauWarhammer.id);
    // La déclaration vaut pour ce Test contre cet adversaire : en changer l'efface.
    const [declaree, setDeclaree] = useState('');
    const cleDeLaDeclaration = `${personnageId}|${champWarhammer}|${adversaireSaisiWarhammer.cle}`;
    const empoignadeDeclaree = peutEmpoigner && declaree === cleDeLaDeclaration;
    const avantageDuPlateau = regleWarhammer && (forceContreForce || lAvantageAide(regleWarhammer, champWarhammer, valeurs)) ? combattantWarhammer?.warhammer?.avantage ?? 0 : 0;
    const [choixSaisiWarhammer, setChoixSaisiWarhammer] = useState<ChoixDeWarhammer>(() => compositionInitiale?.warhammer ?? CHOIX_DE_WARHAMMER);
    const [avantageSaisi, setAvantageSaisi] = useState<{ valeur: number; plateau: number } | null>(() =>
        (compositionInitiale?.warhammer ? { valeur: compositionInitiale.warhammer.avantage, plateau: avantageDuPlateau } : null));
    // Le plateau a bougé depuis la saisie : il fait foi, et la saisie s'oublie.
    if (avantageSaisi && avantageSaisi.plateau !== avantageDuPlateau) setAvantageSaisi(null);
    const etatsWarhammer = useMemo(() => (compositionInitiale?.warhammer ? [] : etatsPortes(combattantWarhammer?.statuses)),
        [compositionInitiale?.warhammer, combattantWarhammer?.statuses]);
    const [reglagesDesEtatsSaisis, setReglagesDesEtats] = useState<Record<string, boolean>>({});
    // Empêtré pèse sur l'Empoignade (p. 168) : proposé coché, David le décoche.
    const reglagesDesEtats = useMemo(() => (forceContreForce || empoignadeDeclaree ? { [EMPETRE]: true, ...reglagesDesEtatsSaisis } : reglagesDesEtatsSaisis),
        [forceContreForce, empoignadeDeclaree, reglagesDesEtatsSaisis]);
    // Ce que le plateau ajoute aux deux Tests : un Empoigné (C30), une monture (C31). David en renverse le réglage.
    const [situationsRenversees, setSituationsRenversees] = useState<string[]>([]);
    const libelleDuTestAdverse = template.sections.flatMap(s => s.fields).find(f => f.id === adversaireSaisiWarhammer.champ)?.label;
    const duelWarhammer = useMemo(() => {
        if (!plateauWarhammer || !regleWarhammer) return null;
        const libelle = template.sections.flatMap(s => s.fields).find(f => f.id === champWarhammer)?.label;
        const saFiche = cibleAuPlateauWarhammer ? ficheDuPlateau(cibleAuPlateauWarhammer) : {}, sonChamp = adversaireSaisiWarhammer.champ;
        const lanceur = { id: combattantWarhammer?.id, nature: natureWarhammer, esquiveGenee: esquiveGeneeACheval(regleWarhammer, champWarhammer, valeurs, libelle) };
        const adverse = { id: cibleAuPlateauWarhammer?.id, nature: natureDuTest(regleWarhammer, sonChamp, saFiche),
            esquiveGenee: esquiveGeneeACheval(regleWarhammer, sonChamp, saFiche, libelleDuTestAdverse) };
        return { attaque: quiAttaque(lanceur, adverse), natureDuCoup: lanceur.nature ?? adverse.nature, situations: situationsDuPlateau({ plateau: plateauWarhammer, lanceur, adverse, visee: viseeWarhammer })
            .map(s => ({ ...s, allumee: s.allumee !== situationsRenversees.includes(s.cle) })) };
    }, [plateauWarhammer, regleWarhammer, template.sections, champWarhammer, cibleAuPlateauWarhammer, adversaireSaisiWarhammer.champ, combattantWarhammer?.id, natureWarhammer, valeurs, libelleDuTestAdverse, viseeWarhammer, situationsRenversees]);
    const situationsDe = (pour: 'lanceur' | 'adverse') => (duelWarhammer?.situations ?? []).filter(s => s.pour === pour);
    const situationsComptees = useMemo(() => (['lanceur', 'adverse'] as const).map(pour => (duelWarhammer?.situations ?? [])
        .filter(s => s.pour === pour && s.allumee).map(({ libelle, points }) => ({ libelle, points }))), [duelWarhammer]);
    const attaquantAuPlateau = duelWarhammer?.attaque === 'lanceur' ? combattantWarhammer : duelWarhammer?.attaque === 'adverse' ? cibleAuPlateauWarhammer : undefined;
    // Sans passer par l'attaquant : un tiers hors du plateau peut viser un cavalier qui y est.
    const viseAuPlateau = duelWarhammer?.attaque === 'lanceur' ? cibleAuPlateauWarhammer : duelWarhammer?.attaque === 'adverse' ? combattantWarhammer : undefined;
    const chargePossible = !!attaquantAuPlateau?.warhammer?.monture && !!regleDuCoupWarhammer && !empoignadeDeclaree
        && duelWarhammer?.natureDuCoup === 'corps-a-corps';
    const forceDeLaMonture = attaquantAuPlateau?.warhammer?.monture?.force;
    const chargeMontee = chargePossible && forceDeLaMonture !== undefined && chargeReglee === cleDuDuel;
    /*
      T8 : l'arme se choisit avant le jet, elle peut en changer la valeur. Une Compétence sans Augmentation
      perd les Atouts de l'arme (p. 296).
    */
    // Le réglage vaut pour le Test où il a été fait : passer de la mêlée au tir ne garde pas l'épée.
    const [armeReglee, setArmeReglee] = useState<{ champ?: string; reglage: ReglageDeLArme }>(() => ({ champ: champWarhammer, reglage: compositionInitiale?.warhammer?.arme ?? {} }));
    const armeChoisieWarhammer = armeReglee.champ === champWarhammer ? armeReglee.reglage : undefined;
    const reglageDeLArme = useMemo(() => (empoignadeDeclaree ? { nom: MAINS_NUES } : armeChoisieWarhammer), [empoignadeDeclaree, armeChoisieWarhammer]);
    const armesWarhammer = useMemo(() => armesDuTest(regleDuCoupWarhammer, valeurs, natureWarhammer), [regleDuCoupWarhammer, valeurs, natureWarhammer]);
    const sansAugmentationWarhammer = !!regleWarhammer && !!champWarhammer && lireLeScore(regleWarhammer, champWarhammer, valeurs)?.augmentations === 0;
    const armeWarhammer = useMemo(() => armeDuTest(armesWarhammer, natureWarhammer, reglageDeLArme ?? {}, { sansAugmentation: sansAugmentationWarhammer }),
        [armesWarhammer, natureWarhammer, reglageDeLArme, sansAugmentationWarhammer]);
    const choixWarhammer = useMemo((): ChoixDeWarhammer => {
        const { etats: imposes, situations: imposees, ...saisi } = choixSaisiWarhammer;
        delete saisi.arme;
        const situations = compositionInitiale?.warhammer ? imposees : situationsComptees[0];
        const etats = compositionInitiale?.warhammer ? imposes : malusDesEtats(etatsWarhammer, reglagesDesEtats).points;
        return { ...saisi, avantage: avantageSaisi?.valeur ?? avantageDuPlateau, ...(etats ? { etats } : {}), ...(armeWarhammer ? { arme: armeWarhammer } : {}),
            ...(situations?.length ? { situations } : {}) };
    }, [situationsComptees, armeWarhammer, choixSaisiWarhammer, avantageSaisi, avantageDuPlateau, compositionInitiale?.warhammer, etatsWarhammer, reglagesDesEtats]);
    const setChoixWarhammer = (maj: (c: ChoixDeWarhammer) => ChoixDeWarhammer) => {
        const apres = maj(choixWarhammer);
        if (apres.avantage !== choixWarhammer.avantage) setAvantageSaisi({ valeur: apres.avantage, plateau: avantageDuPlateau });
        // Les États se relisent sur le plateau : seuls ceux que le meneur a imposés restent dans la saisie.
        setChoixSaisiWarhammer({ ...apres, etats: choixSaisiWarhammer.etats, situations: choixSaisiWarhammer.situations });
    };
    // Contre un tir, la cible ne se défend pas (p. 159) : la défense de mêlée proposée d'office s'efface.
    // Un Sort ne se pare pas : seule une Langue (Magick) le contre, et rien ne s'oppose à une Focalisation (p. 237).
    const natureMagieWarhammer = regleWarhammer ? natureDeLaMagie(regleWarhammer, champWarhammer, valeurs,
        template.sections.flatMap(s => s.fields).find(f => f.id === champWarhammer)?.label) : null;
    const cibleWarhammer = regleWarhammer && !pourLesJoueurs && natureMagieWarhammer === 'incantation' && adversaireSaisiWarhammer.cle
        ? adversairesDeWarhammer(personnageId).find(a => a.cle === adversaireSaisiWarhammer.cle) : undefined;
    const contreLeSort = !!regleWarhammer && !!cibleWarhammer && natureDeLaMagie(regleWarhammer, adversaireSaisiWarhammer.champ, cibleWarhammer.valeurs,
        template.sections.flatMap(s => s.fields).find(f => f.id === adversaireSaisiWarhammer.champ)?.label) === 'incantation';
    const adversaireWarhammer: ReglageDeLAdversaire = natureMagieWarhammer === 'focalisation' ? SANS_ADVERSAIRE
        : (adversaireSaisiWarhammer.dOffice && natureWarhammer === 'projectiles') || (natureMagieWarhammer === 'incantation' && !contreLeSort)
            ? { ...adversaireSaisiWarhammer, champ: '' }
            : { ...adversaireSaisiWarhammer, empoignade: forceContreForce && adversaireSaisiWarhammer.champ === champDeForceWarhammer,
                situations: situationsComptees[1] };
    /*
      Le Sort (31/12/2026, second chantier, T10) se choisit à côté de son Test. La pénalité d'armure et la Résistance
      à la Magie se proposent, et se corrigent ; le réglage est celui d'un personnage.
    */
    const [reglageDuSort, setReglageDuSort] = useState<ReglageDuSort & { qui?: string }>({});
    const reglageDuSortIci = reglageDuSort.qui === personnageId ? reglageDuSort : {};
    const [roundsDeFocalisation, setRoundsDeFocalisation] = useState<{ qui?: string; sort: string; faits: RoundDeFocalisation[] }>({ sort: '', faits: [] });
    const armuresWarhammer = Object.values(regleDuCoupWarhammer?.armures ?? {}).map(id => Number(valeurs[id]) || 0);
    const sortWarhammer = regleWarhammer ? preparerLeSort(regleWarhammer, valeurs, natureMagieWarhammer, reglageDuSortIci, {
        armures: armuresWarhammer,
        resistance: cibleWarhammer ? niveauDuTalent(regleWarhammer.talents, cibleWarhammer.valeurs, 'Résistance à la Magie') : 0,
    }) : null;
    const [deSaisiWarhammer, setDeSaisiWarhammer] = useState('');
    /** Les DR que ce dé a déjà reçus de la Chance, payés sur la tablette du joueur (T7). */
    const [drSaisiWarhammer, setDrSaisiWarhammer] = useState(0);
    const bonusDRWarhammer = !pourLesJoueurs && deSaisiWarhammer.trim() !== '' ? drSaisiWarhammer : 0;
    /** Le d100 du Test : celui que le joueur a déjà lancé, sinon celui de GM-OS. */
    const lancerLeD100Warhammer = (seuil: number, echelle: EchelleDuJet): RollResult => {
        const saisi = deSaisiWarhammer.trim() === '' ? NaN : Number(deSaisiWarhammer);
        if (pourLesJoueurs || !Number.isInteger(saisi) || saisi < 0 || saisi > 100) return DiceEngine.rollThreshold(100, 1, 0, seuil, 'under', echelle);
        const de = saisi || 100;
        return { total: de, modifier: 0, totalDisplay: String(de), rolls: [{ val: de, sides: 100 }] };
    };
    /** Ce que le dernier lancer savait : le régler ensuite ne change pas un résultat déjà lu. */
    const [warhammerDuLancer, setWarhammerDuLancer] = useState<{
        calcul: CalculDeWarhammer; premier: CampDeWarhammer; second?: CampDeWarhammer; deDuSecond: number | null; compte: number;
        /** Qui a lancé, contre qui, et qui a déjà relancé par la Chance : une fois par Test (T7). */
        lanceur?: string; adverse?: string; relances?: { premier?: boolean; second?: boolean };
        /** Au poste, en combat : ce qu'il faut pour porter le coup (T6). */
        coup?: { premier: Omit<CampDuCoup, 'test'>; second: Omit<CampDuCoup, 'test'>; applique: boolean; empoignade?: boolean; chargeMontee?: boolean };
        /** Le Test de Force de deux Empoignés (T13), par leur identifiant du plateau ; `applique` : ses suites sont écrites. */
        empoignade?: { lanceur: string; autre: string; applique: boolean };
        /** La prière dite, et le Péché qu'elle affrontait ; `subie` : la Colère est réglée, le Test ne bouge plus. */
        priere?: PriereDuLancer & { subie?: boolean };
        /** Le Sort de ce Test ; `depensee`, son énergie est réglée, `coupPorte`, ses Dégâts le sont : le Test ne bouge plus. */
        sort?: SortDuLancer & { choix?: ChoixDuCritique; depensee?: boolean; coupPorte?: boolean };
    } | null>(null);
    const [dernierDG, setDernierDG] = useState<{ personnageId?: string; jet: DernierJetDG } | null>(null);
    const [ecritsDG, setEcritsDG] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const refDG = useRef(ecritsDG);
    const valeursDG = { ...valeurs, ...(ecritsDG.base === valeurs && ecritsDG.personnageId === personnageId ? ecritsDG.maj : {}) };
    const ecrireDG = (maj: Record<string, unknown>) => {
        const avant = refDG.current.base === valeurs && refDG.current.personnageId === personnageId ? refDG.current.maj : {};
        refDG.current = { base: valeurs, personnageId, maj: { ...avant, ...maj } };
        setEcritsDG(refDG.current);
        // Le porteur du PC fusionne avec sa capture de fiche : deux conséquences d’un même
        // jet doivent se transmettre ensemble avant le prochain rendu (expérience + distraction).
        ecrireSurLaFiche?.(refDG.current.maj);
    };
    const [choixRuneQuest, setChoixRuneQuest] = useState<ChoixDeRuneQuest>(CHOIX_DE_RUNEQUEST);
    const [runequestDuLancer, setRuneQuestDuLancer] = useState<{ calcul: CalculDeRuneQuest; compte: number } | null>(null);
    // RQ-A6 (2026-11-03) : le sort payé, l'inspiration, la coche d'expérience s'écrivent sur la
    // fiche ; le jet suivant les lit aussitôt, sans attendre la fiche renvoyée par le magasin.
    const [ecritsRuneQuest, setEcritsRuneQuest] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursRuneQuest = useMemo(() => ({ ...valeurs,
        ...(ecritsRuneQuest.base === valeurs && ecritsRuneQuest.personnageId === personnageId ? ecritsRuneQuest.maj : {}),
    }), [valeurs, ecritsRuneQuest, personnageId]);
    const ecrireRuneQuest = (maj: Record<string, unknown>) => {
        if (!Object.keys(maj).length) return;
        setEcritsRuneQuest(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };

    /**
     * **Degenesis** (2026-10-30) : modificateurs en dés et Égo dépensé ; l'Égo se
     * retire de la fiche au lancer, et ne vaut que pour la première action (p. 100).
     */
    const regleDegenesis = descripteur.degenesis;
    const [choixDegenesis, setChoixDegenesis] = useState<ChoixDeDegenesis>(CHOIX_DE_DEGENESIS);

    /**
     * **Vampire V5** (2026-11-17) : la spécialité, les dés du conteur et le jet de jauge se
     * règlent avant ; la Volonté relance après coup et le test d'Exaltation monte la Soif
     * (p. 122, 211). Ce qu'on écrit se voit aussitôt, avant le retour de la fiche — même
     * parti que Barbarians.
     */
    const regleVampire = descripteur.vampire;
    const [choixVampire, setChoixVampire] = useState<ChoixDeVampire>(CHOIX_DE_VAMPIRE);
    const [vampireDuLancer, setVampireDuLancer] = useState<{ titre: string; sansSoif: boolean; compte: number; compulsion?: { nom: string; effet: string } } | null>(null);
    const [exaltationVampire, setExaltationVampire] = useState<TestDExaltation | null>(null);
    const [ecritsVampire, setEcritsVampire] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursVampire = useMemo(() => ({ ...valeurs,
        ...(ecritsVampire.base === valeurs && ecritsVampire.personnageId === personnageId ? ecritsVampire.maj : {}),
    }), [valeurs, ecritsVampire, personnageId]);
    const ecrireVampire = (maj: Record<string, unknown>) => {
        setEcritsVampire(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    const volonteVampire = regleVampire?.volonte && ecrireSurLaFiche ? Math.max(0, Math.trunc(Number(valeursVampire[regleVampire.volonte]) || 0)) : undefined;
    const egoDegenesis = regleDegenesis?.ego && ecrireSurLaFiche ? Math.max(0, Math.trunc(Number(valeurs[regleDegenesis.ego]) || 0)) : undefined;
    /*
      DEG-A1 et DEG-A2 (2026-11-03) : en combat, le personnage qui lance a son état du round
      (`useRoundDeDegenesisStore`). Le jet y dépense une action ; la première reçoit l'Égo payé
      à l'initiative, sans rien débiter de nouveau (choix de David). Une compétence d'attaque
      propose les armes de la fiche : leur maniabilité s'ajoute aux dés (p. 103).
    */
    const combatDegenesis = regleDegenesis?.combat;
    const combattantsDuPlateau = useCombatStore(s => s.combatants);
    const roundDuPlateau = useCombatStore(s => s.round);
    const roundDegenesis = useRoundDeDegenesisStore(s => s.round);
    const etatsDegenesis = useRoundDeDegenesisStore(s => s.etats);
    const combattantDegenesis = regleDegenesis && personnageId
        // § 267, T8 : un adversaire ouvert depuis Combat-OS porte son propre identifiant de combattant.
        ? combattantsDuPlateau.find(c => c.sourcePlayerId === personnageId || c.sourceEntityId === personnageId || c.id === personnageId) : undefined;
    const etatDegenesis = combattantDegenesis && roundDegenesis !== null && roundDegenesis === roundDuPlateau ? etatsDegenesis[combattantDegenesis.id] : undefined;
    const [actionDegenesis, setActionDegenesis] = useState(true);
    const actionDuRoundDegenesis = !!etatDegenesis && actionDegenesis && actionsRestantes(etatDegenesis) > 0;
    const bonusDegenesis = actionDuRoundDegenesis ? bonusDeLaProchaineAction(etatDegenesis) : 0;
    const [armeDegenesis, setArmeDegenesis] = useState(degenesisDuCombattant?.arme ?? '');
    const maniabiliteDegenesis = maniabiliteDe(valeurs, combatDegenesis?.armes.find(a => a.nom === armeDegenesis));
    const [attaqueDegenesis, setAttaqueDegenesis] = useState<AttaqueLancee | null>(null);
    /*
      DEG-A4 (2026-11-04) : les jets liés, chez le meneur seulement. L'aide reçue et les
      déclencheurs reportés d'un premier test sont pris une fois, au lancer ; « Ce jet aide… »
      ajoute 1 à la difficulté, et ses déclencheurs vont à l'aidé (p. 20-21).
    */
    const liesDegenesis = !!regleDegenesis && !pourLesJoueurs;
    const aidesEnAttente = useJetsLiesDeDegenesisStore(s => s.aides);
    const reportsEnAttente = useJetsLiesDeDegenesisStore(s => s.reports);
    const entitesDeLaCampagne = useSessionOSStore(s => s.entities);
    const aidesDuPersonnage = useMemo(
        () => (liesDegenesis && personnageId ? aidesEnAttente.filter(a => a.pour === personnageId) : []),
        [liesDegenesis, personnageId, aidesEnAttente],
    );
    const reportDuPersonnage = liesDegenesis && personnageId ? reportsEnAttente[personnageId] : undefined;
    const [prendreLesAidesDegenesis, setPrendreLesAidesDegenesis] = useState(true);
    const [prendreLeReportDegenesis, setPrendreLeReportDegenesis] = useState(true);
    const [aideVersDegenesis, setAideVersDegenesis] = useState('');
    const [liensDegenesis, setLiensDegenesis] = useState<LiensDuLancer>({});
    const desDAideDegenesis = prendreLesAidesDegenesis ? aidesDuPersonnage.reduce((t, a) => t + a.des, 0) : 0;
    const reportDegenesis = prendreLeReportDegenesis ? reportDuPersonnage?.declencheurs ?? 0 : 0;
    /*
      DEG-A5 (2026-11-04) : la stimulation de la dernière Brûlure se propose quand le jet
      correspond (Muse, Unité, Gloire, Bion, Discordia) ; un Potentiel se choisit explicitement.
    */
    const contaminationDegenesis = regleDegenesis?.contamination;
    const bonusDeStimulation = useMemo(() => {
        if (!contaminationDegenesis) return null;
        const libelle = (c: string) => template.sections.flatMap(sec => sec.fields).find(f => f.id === c)?.label ?? c;
        return bonusDeLaStimulation(lireLEtatDegenesis(valeurs).stimulation, contaminationDegenesis, Object.values(choix), valeurs, libelle);
    }, [contaminationDegenesis, valeurs, choix, template]);
    const [stimulationPrise, setStimulationPrise] = useState(true);
    const stimulationDuJet = stimulationPrise ? bonusDeStimulation : null;
    const potentielsDegenesis = (contaminationDegenesis?.potentiels ?? [])
        .map(p => ({ cle: p.nom, libelle: `${String(valeurs[p.nom] ?? '').trim()} (niveau ${Math.trunc(Number(valeurs[p.niveau]) || 0)})`, nom: String(valeurs[p.nom] ?? '').trim() }))
        .filter(p => p.nom);
    const [potentielDegenesis, setPotentielDegenesis] = useState({ cle: '', des: 0 });
    const desDuPotentiel = potentielDegenesis.cle ? potentielDegenesis.des : 0;
    const groupeDegenesis = useMemo(
        () => joueursDuGroupe.flatMap(p => p.characters).filter(c => !campaignId || !c.campaignId || c.campaignId === campaignId),
        [joueursDuGroupe, campaignId],
    );
    const nomDegenesis = groupeDegenesis.find(c => c.id === personnageId)?.name ?? 'Le personnage';
    const aidablesDegenesis: PersonnageLie[] = useMemo(
        () => (liesDegenesis ? groupeDegenesis.filter(c => c.id !== personnageId).map(c => ({ cle: c.id, nom: c.name, valeurs: () => (c.sheetData ?? {}) as Record<string, unknown> })) : []),
        [liesDegenesis, groupeDegenesis, personnageId],
    );
    const adversairesDegenesis: PersonnageLie[] = useMemo(() => {
        if (!liesDegenesis) return [];
        const deja = new Set(aidablesDegenesis.map(a => a.cle));
        const duPlateau = combattantsDuPlateau
            .filter(c => !(c.sourcePlayerId && (deja.has(c.sourcePlayerId) || c.sourcePlayerId === personnageId)) && c.sourceEntityId !== personnageId)
            .map(c => ({ cle: `combattant:${c.id}`, nom: c.name, valeurs: () => valeursDuCombattant(c) }));
        return [...duPlateau, ...aidablesDegenesis];
    // `entitesDeLaCampagne` : la fiche d'un PNJ de la Galerie se relit quand elle change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [liesDegenesis, aidablesDegenesis, combattantsDuPlateau, personnageId, entitesDeLaCampagne]);

    /**
     * **Shadowrun : Anarchy 2.0** (2026-10-31) : seuil, risque, RR, avantage, spécialisation.
     * L'Anarchy se lit et s'écrit sur la fiche : l'avantage se paie au lancer, la complication
     * critique ou le désastre en rapportent, la relance en coûte un (p. 77). `anarchyApres`
     * garde le compte entre le lancer et la relance, avant que la fiche ne revienne.
     */
    const regleShadowrun = descripteur.shadowrun;
    const [suiteShadowrun, setSuiteShadowrun] = useState<{ id: string; drain: boolean; matrice?: ChoixDeShadowrun['matrice'];
        mode?: Parameters<typeof effetsModeShadowrun>[0]; complication: JetDeShadowrun['shadowrun']['complication']; reussi: boolean; appliquee?: boolean;
        preparation?: { succes: number; tempsLimite: boolean }; creditee?: boolean }>();
    const [choixShadowrunBrut, setChoixShadowrunBrut] = useState<ChoixDeShadowrun & { pour?: string }>(() => shadowrunDuCombattant
        ? { ...CHOIX_DE_SHADOWRUN, opposition: { ...OPPOSITION_SHADOWRUN, epreuve: shadowrunDuCombattant.epreuve } } : CHOIX_DE_SHADOWRUN);
    const anarchyShadowrun = regleShadowrun?.anarchy && ecrireSurLaFiche ? Math.max(0, Math.trunc(Number(valeurs[regleShadowrun.anarchy]) || 0)) : undefined;
    const [anarchyApres, setAnarchyApres] = useState<number | null>(null);
    // La RR et le risque réglés valent pour UNE compétence : une autre ramène sa RR et le risque d'une action normale.
    const choixShadowrun: ChoixDeShadowrun = useMemo(() => (choixShadowrunBrut.pour === choix.competence
        ? choixShadowrunBrut : { ...choixShadowrunBrut, rr: undefined, desDeRisque: undefined }), [choixShadowrunBrut, choix.competence]);
    const setChoixShadowrun = (maj: (c: ChoixDeShadowrun) => ChoixDeShadowrun) =>
        setChoixShadowrunBrut(c => ({ ...maj(c.pour === choix.competence ? c : { ...c, rr: undefined, desDeRisque: undefined }), pour: choix.competence }));

    /**
     * **Chroniques Oubliées Contemporain** (2026-10-31) : la difficulté ou la DEF, les
     * conditions, les aides, le dé bonus ou malus, l'état et les plages critiques ; ce que
     * le dernier lancer savait, pour l'échelle du héros ; les échelons écrits par les cartes.
     */
    const regleCoc = descripteur.coc;
    const [choixCoc, setChoixCoc] = useState<ChoixDeCoc>(CHOIX_DE_COC);
    const [cocDuLancer, setCocDuLancer] = useState<{ prep: PreparationDeCoc; titre: string; attaque: boolean; compte: number; echelonGagne: boolean; champ?: string; valeurs: Record<string, unknown> } | null>(null);
    const [ecritsCoc, setEcritsCoc] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursCoc = useMemo(() => ({ ...valeurs,
        ...(ecritsCoc.base === valeurs && ecritsCoc.personnageId === personnageId ? ecritsCoc.maj : {}),
    }), [valeurs, ecritsCoc, personnageId]);
    const ecrireCoc = (maj: Record<string, unknown>) => {
        setEcritsCoc(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    const evolutionCoc = regleCoc?.evolution;
    const modeleCoc = evolutionCoc ? modeleDEvolution(valeursCoc[evolutionCoc.modele ?? '']) : undefined;
    const herosCoc = evolutionCoc && modeleCoc === 'heros' && ecrireSurLaFiche
        ? Math.max(0, Math.min(20, Math.trunc(Number(valeursCoc[evolutionCoc.champ]) || 0))) : undefined;

    /**
     * **Star Trek jusqu'au bout** (2026-10-23) : la tâche complète — nature, marge,
     * opposition, assistants, vaisseau, Détermination — et ce que le dernier lancer
     * savait, pour le recompter après une relance.
     */
    const regleStarTrek = descripteur.sens === 'sous-ou-egal' && !descripteur.cible ? descripteur.starTrek : undefined;
    const regleDune = descripteur.dune;
    const [choixDune, setChoixDune] = useState<ChoixDune>(() => (duneDuCombattant?.ennemi ? { ...CHOIX_DUNE, ennemi: true } : CHOIX_DUNE));
    const [ecritsDune, setEcritsDune] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursDune = useMemo(() => ({ ...valeurs, ...(ecritsDune.base === valeurs && ecritsDune.personnageId === personnageId ? ecritsDune.maj : {}) }), [valeurs, ecritsDune, personnageId]);
    const ecrireDune = (maj: Record<string, unknown>) => {
        setEcritsDune(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    const [duneDuLancer, setDuneDuLancer] = useState<{ des: DeDune[]; choix: ChoixDune; difficulte: number; bilan: BilanDune; principe: string; compte: number } | null>(null);
    const suiviDune = lireDune(valeursDune);
    const determinationDune = regleDune ? entierDune(valeursDune[regleDune.determination], 0, 3) : 0;
    const principeDune = choix.principe;
    const maximeDune = suiviDune.maximes[principeDune] ?? '';
    const tourDune = useOrdreDuTourStore(s => s.tour);
    const acteursDune = useCombatStore(s => s.combatants);
    // Un adversaire de Combat-OS (§ 263, T18) est lui-même le combattant : son identifiant est `personnageId`.
    const acteurDune = acteursDune.find(c => (c.sourcePlayerId === personnageId || (!!duneDuCombattant && c.id === personnageId)) && personnageId);
    const difficulteDeRepriseDune = regleDune && acteurDune?.id === tourDune?.dernierAgissant ? tourDune?.difficulteDune ?? 0 : 0;
    const [choixStarTrek, setChoixStarTrek] = useState<ChoixStarTrek>(() => (starTrekDuCombattant?.nature ? { ...CHOIX_STAR_TREK, nature: starTrekDuCombattant.nature } : CHOIX_STAR_TREK));
    const [starTrekDuLancer, setStarTrekDuLancer] = useState<{ des: DeDuJet[]; complication: number; difficulte: number; choix: ChoixStarTrek; compte: number } | null>(null);
    const [ecritsStarTrek, setEcritsStarTrek] = useState({ base: valeurs, personnageId, maj: {} as Record<string, unknown> });
    const valeursStarTrek = useMemo(() => ({ ...valeurs,
        ...(ecritsStarTrek.base === valeurs && ecritsStarTrek.personnageId === personnageId ? ecritsStarTrek.maj : {}),
    }), [valeurs, ecritsStarTrek, personnageId]);
    const ecrireStarTrek = (maj: Record<string, unknown>) => {
        if (!Object.keys(maj).length) return;
        setEcritsStarTrek(e => ({ base: valeurs, personnageId, maj: { ...(e.base === valeurs && e.personnageId === personnageId ? e.maj : {}), ...maj } }));
        ecrireSurLaFiche?.(maj);
    };
    const determinationStarTrek = regleStarTrek?.determination ? Math.max(0, Number(valeursStarTrek[regleStarTrek.determination]) || 0) : 0;
    /** Le vaisseau de l'équipage, quand le module « Bataille spatiale » le tient : son aide se lit sans ressaisie. */
    const vueModulesMJ = useModulesDuJeuMJ(st => st.vue);
    const vueModulesJoueur = useModulesDuJeuJoueur(st => st.vue);
    const vaisseauStarTrek: VaisseauPourLAide | null = useMemo(() => {
        if (!regleStarTrek) return null;
        const module = (pourLesJoueurs ? vueModulesJoueur : vueModulesMJ)?.modules.find(m => m.id === 'star-trek-operations');
        const lu = (module?.vue as { vaisseaux?: { camp: string; nom: string; systemes?: Record<string, number>; fonctions?: Record<string, number> }[] } | undefined)
            ?.vaisseaux?.find(v => v.camp === 'joueurs' && v.systemes && v.fonctions);
        return lu ? { nom: lu.nom, systemes: lu.systemes!, fonctions: lu.fonctions! } : null;
    }, [regleStarTrek, pourLesJoueurs, vueModulesJoueur, vueModulesMJ]);

    const { etatDe, depenser, gagner, ajusterDepuisLaTablette } = useRessourcesDeTableStore();
    const monnaie = useMemo(
        () => campaignId && ressourcesDeTable?.length ? { campaignId, ressourcesDeTable } : null,
        [campaignId, ressourcesDeTable],
    );

    /**
     * **Ce que le groupe apporte au jet** — la Cabale de NOC (2026-10-13) : les
     * dés de ses Domaines, son Espoir, son Vécu, ses Atouts. Le groupe est celui
     * de la campagne où l'on joue, déclaré par son pilote.
     *
     * Absent des dés échelonnés : ils décident seuls de leur poignée, et une
     * réserve ajoutée n'y aurait pas de sens.
     */
    const campagnes = useSessionOSStore(s => s.campaigns);
    const flotteShadowrun = campagnes.find(c => c.id === campaignId)?.suiviShadowrun?.vehicules;
    const choixShadowrunDuJet = useMemo(() => {
        const v = flotteShadowrun?.find(v => v.id === choixShadowrun.rigging?.vehicule.id);
        return { ...choixShadowrun, ...(v && choixShadowrun.rigging ? { rigging: { ...choixShadowrun.rigging, vehicule: v } } : {}) };
    }, [choixShadowrun, flotteShadowrun]);
    const signalerUtilisationShadowrun = (id: string) => {
        if (!regleShadowrun?.table || !campaignId || !personnageId) return;
        if (pourLesJoueurs) window.dispatchEvent(new CustomEvent('shadowrun:utilisation', { detail: { id, characterId: personnageId } }));
        else executerTableShadowrun(campaignId, personnageId, { id, type: 'utilisation' });
    };
    const pilotesPerso = useSessionOSStore(s => s.customGameDrivers);
    const updateCampaign = useSessionOSStore(s => s.updateCampaign);
    const remoteEcrireLeGroupe = useSessionOSStore(s => s.remoteEcrireLeGroupe);
    const campagne = campaignId ? campagnes.find(c => c.id === campaignId) : undefined;
    /** Les règles optionnelles de Symbaroum que la table a retenues (p. 183–184) : sur la campagne. */
    const optionsSymbaroum: OptionsDeSymbaroum = regleSymbaroum ? (campagne?.reglesOptionnelles ?? {}) : {};
    const ficheDeGroupe = campagne
        ? tousLesPilotes(pilotesPerso).find(d => d.id === campagne.system)?.ficheDeGroupe
        : undefined;
    const apports = descripteur.desEchelonnes || nocDuCombattant ? [] : (ficheDeGroupe?.apports ?? []);
    const [engages, setEngages] = useState<Record<string, number>>({});
    /** Le bonus que le groupe a donné au dernier lancer — dit à côté des réussites. */
    const [bonusDuLancer, setBonusDuLancer] = useState(0);
    const [choixDesApports, setChoixDesApports] = useState<Record<string, string>>({});
    const etatDesReserves = monnaie ? etatDe(monnaie.campaignId, monnaie.ressourcesDeTable) : {};
    /** Pénombre : les jetons actifs de la réserve collégiale ; `undefined` si la campagne n'en tient pas (p. 24). */
    const collegialePenombre = reglePenombre?.reserveCollegiale && monnaie?.ressourcesDeTable.some(r => r.id === reglePenombre.reserveCollegiale)
        ? Math.max(0, Number(etatDesReserves[reglePenombre.reserveCollegiale]) || 0) : undefined;
    /*
      Pénombre : la taille de la réserve collégiale (10, 5 ou 0) et son recompte d'après les timbres
      du groupe (p. 24, 102) — 22/11/2026, David : « fais le recompter la réserve collégiale ».
      Seulement chez le meneur : la tablette d'un joueur ne tient pas forcément toutes les fiches.
    */
    const fichesPenombre = useMemo(
        () => (reglePenombre && campaignId ? joueursDuGroupe.flatMap(j => j.characters).filter(c => c.campaignId === campaignId) : []),
        [reglePenombre, campaignId, joueursDuGroupe],
    );
    const taillePenombre = reglePenombre?.tailleCollegiale && monnaie?.ressourcesDeTable.some(r => r.id === reglePenombre.tailleCollegiale)
        ? Math.max(0, Number(etatDesReserves[reglePenombre.tailleCollegiale]) || 0) : undefined;
    const peutRecompterPenombre = !pourLesJoueurs && !!reglePenombre?.reserveCollegiale && collegialePenombre !== undefined
        && taillePenombre !== undefined && fichesPenombre.length > 0;
    /** Recompte ; `remplace` : le timbre que ce personnage vient de prendre. Rend ce qui a changé, ou `null`. */
    const recompterPenombre = (remplace?: Timbre): string | null => {
        if (!peutRecompterPenombre || !reglePenombre?.reserveCollegiale || !reglePenombre.tailleCollegiale) return null;
        const timbres = timbresDuGroupe(reglePenombre, fichesPenombre, remplace && personnageId ? { id: personnageId, timbre: remplace } : undefined);
        const apres = recompterLaReserveCollegiale({ valeur: collegialePenombre!, taille: taillePenombre! }, timbres);
        if (!apres.change) return null;
        const motif = `Recompte de la réserve collégiale (${timbres.join(', ')})`;
        const dTaille = apres.taille - taillePenombre!;
        const dValeur = apres.valeur - collegialePenombre!;
        // La taille est le plafond de la réserve : l'élever avant, l'abaisser après.
        if (dTaille > 0) mouvoir(reglePenombre.tailleCollegiale, dTaille, motif);
        if (dValeur) mouvoir(reglePenombre.reserveCollegiale, dValeur, motif);
        if (dTaille < 0) mouvoir(reglePenombre.tailleCollegiale, dTaille, motif);
        return `Réserve collégiale recomptée : taille ${taillePenombre} → ${apres.taille}, jetons actifs ${collegialePenombre} → ${apres.valeur} (p. 24).`;
    };
    const tailleAttenduePenombre = peutRecompterPenombre && reglePenombre ? tailleDeLaReserveCollegiale(timbresDuGroupe(reglePenombre, fichesPenombre)) : undefined;
    /** Pénombre : les atouts qu'on peut payer en plus — un niveau, et pas l'atout gratuit (p. 31). */
    const atoutsPenombre = reglePenombre
        ? reglePenombre.atouts.flatMap(a => {
            const niveau = Math.min(3, Math.max(0, Math.trunc(Number(valeursPenombre[a.niveau])) || 0));
            if (niveau <= 0 || (reglePenombre.composanteAtout && choix[reglePenombre.composanteAtout] === a.niveau)) return [];
            const nom = a.libelle ? String(valeursPenombre[a.libelle] ?? '').trim() : '';
            return [{ champ: a.niveau, label: nom || template.sections.flatMap(s => s.fields).find(f => f.id === a.niveau)?.label || a.niveau, niveau }];
        })
        : [];
    /*
      **Une réserve qui ne sert qu'à certains jets** (`si`, Nephilim, 2026-10-18) :
      la Stase au lancer d'un sort, l'Effet Mnémos à un test de Vécu. Écartée du
      panneau, elle n'est ni proposée ni débitée.
    */
    const retenusDuJet = Object.values(choix).filter(Boolean);
    const applicable = (a: ApportDuGroupe) => jetVientDe(a.si, retenusDuJet, template.sections);
    const disponibles = apportsDisponibles(
        apports.filter(applicable), choix, choixDesApports, engages, campagne?.groupe?.sheetData, etatDesReserves,
    );
    const { des: desDuGroupe, bonus: bonusDuGroupe, annule: annuleDuGroupe, degres: degresDuGroupe } = effetDesApports(disponibles);

    /*
      **Les réserves du personnage** — le Vécu, l'Espoir, la Singularité d'un Héros
      de NOC. Même forme que les apports du groupe ; les stocks se lisent sur SA
      fiche et s'y décomptent, par `ecrireSurLaFiche`.
    */
    const reservesPerso = ecrireSurLaFiche && !descripteur.desEchelonnes ? (descripteur.reservesDuPersonnage ?? []) : [];
    const [engagesPerso, setEngagesPerso] = useState<Record<string, number>>({});
    const disponiblesPerso = apportsDisponibles(reservesPerso.filter(applicable), choix, {}, engagesPerso, valeurs, {});
    const { des: desPerso, bonus: bonusPerso, annule: annulePerso, degres: degresPerso } = effetDesApports(disponiblesPerso);
    /** Les degrés puisés s'ajoutent à la cible avant le ×10 : seulement là où le jeu en calcule une. */
    const degresPuises = descripteur.cible ? degresDuGroupe + degresPerso : 0;

    /** Ce qui reste dans un stock précis — pour proposer les Atouts encore garnis. */
    const resteDe = (apportId: string, champ: string) => {
        const apport = apports.find(a => a.id === apportId);
        if (!apport) return 0;
        return Math.max(0, apport.epuisement === 'piste'
            ? niveauDuGroupe(campagne?.groupe?.sheetData, champ)
            : (etatDesReserves[idDeReserveDuGroupe(champ)] ?? 0));
    };

    /**
     * Débiter ou créditer la réserve, du bon côté du réseau.
     *
     * Sur la tablette, `depenser` n'écrirait que dans la fenêtre du joueur : sa
     * réserve baisserait chez lui et nulle part ailleurs, ce qui est pire que
     * de ne pas la lui donner — deux tables joueraient avec deux Impulsions.
     *
     * `motif` accompagne le mouvement jusqu'au journal de séance : *une
     * Impulsion qui passe de quatre à un ne veut rien dire sans le jet qui l'a
     * dépensée.*
     */
    const mouvoir = (id: string, delta: number, motif: string, enReportChoisi = 0) => {
        if (!monnaie) return { avertissements: [] as string[] };
        if (pourLesJoueurs) {
            return ajusterDepuisLaTablette(monnaie.campaignId, monnaie.ressourcesDeTable, id, delta, motif, enReportChoisi);
        }
        return delta < 0
            ? depenser(monnaie.campaignId, monnaie.ressourcesDeTable, id, -delta, motif, enReportChoisi)
            : gagner(monnaie.campaignId, monnaie.ressourcesDeTable, id, delta, motif);
    };

    /**
     * Les champs proposés pour une composante, **groupés par sous-groupe**.
     *
     * **La résolution est partagée avec `preparerLeJet`**, et c'est essentiel :
     * un menu rempli depuis une section que le calcul ignorerait — ou l'inverse
     * — rendrait un jet dont l'écran et le moteur ne parlent plus du même
     * endroit de la fiche.
     *
     * **On rend les sections, pas une liste à plat de champs.** Chez Rêves de
     * Dragons une composante peut couvrir plusieurs sous-groupes de compétences,
     * et fondre trente entrées en une seule liste rendrait le menu illisible là
     * où il sert : à table, de loin, en parlant. Les sections deviennent des
     * `optgroup`, ce qui garde le geste que le meneur connaît — le sous-groupe,
     * puis la compétence — **en un seul menu au lieu de deux.**
     */
    const sousGroupesDe = (composante: ComposanteDeJet) =>
        sectionsDeLaComposante(template.sections, composante).sections;

    /** Le lieu magique, la conjonction et le Seuil RK, lus au bandeau pour le jet de Nephilim. */
    const tableN = regleNephilim?.table;
    const lieuN = tableN?.lieu ? etatDesReserves[tableN.lieu] : undefined;
    const conjonctionN = tableN?.conjonction ? etatDesReserves[tableN.conjonction] : undefined;
    const intensiteN = tableN?.intensite ? etatDesReserves[tableN.intensite] : undefined;
    const seuilRKN = tableN?.seuilRK ? etatDesReserves[tableN.seuilRK] : undefined;
    /*
      § 317, T6 : au sol, le lanceur (÷ 2 à l'attaque) et la cible (+40 %), lus sur la carte (p. 147).
      Suite du 05/12/2026 (David : « oui, fais-le pour la fiche du personnage ») : sans carte qui les
      dise, le jet d'un personnage les lit lui-même, **s'il est au plateau de Combat-OS** — lui au sol
      sur sa fiche (L5), et la cible que vise sa carte (L4). Hors du plateau, rien : aucun combat.
      La fiche de la cible se relit à chaque rendu : le panneau suit déjà le plateau et les entités.
    */
    const coupsLocalisesRQ = useSessionOSStore(s => s.getActiveDriver())?.combat?.coupsLocalises;
    const combattantRQ = regleRuneQuest && coupsLocalisesRQ && !runequestDuCombattant && personnageId
        ? combattantsDuPlateau.find(c => c.sourcePlayerId === personnageId || c.sourceEntityId === personnageId || c.id === personnageId)
        : undefined;
    const raisonDuSolRQ = combattantRQ ? raisonDEtreAuSol(coupsLocalisesRQ, valeursRuneQuest) : undefined;
    const porteurDeLaCibleRQ = combattantRQ?.targetId && combattantRQ.targetId !== combattantRQ.id
        ? combattantsDuPlateau.find(c => c.id === combattantRQ.targetId) : undefined;
    const auSolDuJet = runequestDuCombattant?.auSol ?? (combattantRQ && raisonDuSolRQ ? { nom: combattantRQ.name, raison: raisonDuSolRQ } : undefined);
    const cibleAuSolDuJet = runequestDuCombattant?.cibleAuSol
        ?? (porteurDeLaCibleRQ && (porteurDeLaCibleRQ.auSol || raisonDEtreAuSol(coupsLocalisesRQ, valeursDuCombattant(porteurDeLaCibleRQ))) ? porteurDeLaCibleRQ.name : undefined);
    const auSolRuneQuest = auSolDuJet?.raison;
    const cibleAuSolRuneQuest = cibleAuSolDuJet;
    const jet = useMemo(
        () => {
            const prepare = preparerLeJet(
            descripteur, regleDune ? valeursDune : descripteur.cthulhuHack ? valeursCH : suitesAlien ? valeursAlien : regleNephilim ? valeursNephilim : regleRuneQuest ? valeursRuneQuest : regleVampire ? valeursVampire : reglePenombre ? valeursPenombre : valeurs,
            {
                ...(regleVampire ? { vampire: choixVampire } : {}),
                ...(reglePenombre ? { penombre: choixPenombre } : {}),
                ...(regleNephilim ? { nephilim: { ...choixNephilim, lieu: lieuN, conjonction: conjonctionN, intensite: intensiteN, seuilRK: seuilRKN } } : {}),
                ...(regleRuneQuest ? { runequest: {
                    ...choixRuneQuest,
                    ...(auSolRuneQuest ? { auSol: auSolRuneQuest } : {}),
                    ...(cibleAuSolRuneQuest ? { cibleAuSol: cibleAuSolRuneQuest } : {}),
                } } : {}),
                ...(regleWarhammer ? { warhammer: choixWarhammer } : {}),
                ...(regleDegenesis ? { degenesis: {
                    // DEG-A4 : les dés d'aide entrent dans la valeur d'action, sous le plafond de 12 (p. 18, 21).
                    modificateur: choixDegenesis.modificateur + maniabiliteDegenesis + desDAideDegenesis + (stimulationDuJet?.des ?? 0) + desDuPotentiel,
                    // DEG-A5 : la Gloire et le Bion donnent des succès d'office (p. 190).
                    succes: stimulationDuJet?.succes ?? 0,
                    // En combat, l'Égo de la première action vient de l'initiative ; hors combat, du menu.
                    ego: etatDegenesis ? bonusDegenesis : Math.min(choixDegenesis.ego, egoDegenesis ?? 0),
                } } : {}),
                ...(regleShadowrun ? { shadowrun: { ...choixShadowrunDuJet, anarchyPourAvantage: choixShadowrunDuJet.anarchyPourAvantage && (anarchyShadowrun ?? 0) > 0 } } : {}),
                champs: choix, desSupplementaires: desAchetes,
                // Degenesis : un assistant fait le même test, difficulté +1 (DEG-A4, p. 21).
                difficulte: regleDegenesis && aideVersDegenesis ? difficulte + DIFFICULTE_DE_L_AIDE : difficulte,
                ajustementDeDifficulte: ajustementDeDifficulte + degresPuises, specialisation,
                modificateurDuSeuil,
                valeurAdverse: valeurAdverse.trim() === '' ? undefined : Number(valeurAdverse),
                avantageTactique,
                ...(specialisationDeLaGarde ? { specialisationDeLaGarde } : {}),
                ...(depassementAnnonce ? { depassementAnnonce } : {}),
                ...(modificateurDeLaGarde ? { modificateurDeLaGarde } : {}),
                ...(seuilDeBaseImpose ? { seuilDeBaseImpose } : {}),
                ...(actionHermetique ? { actionHermetique } : {}),
                /*
                  Sur un jeu à dés échelonnés, avantage et désavantage ajoutent
                  ou retirent un DÉ : c'est `preparerLeJet` qui les applique à la
                  poignée. Ailleurs, ils font garder un dé sur deux, et c'est
                  `rollAdvantage` — deux mécaniques, un seul sélecteur à l'écran.
                */
                // Le souvenir clé est un avantage : il annule un désavantage, et deux avantages n'en font qu'un (p. 56).
                modificateurDeDes: !descripteur.desEchelonnes ? 'aucun'
                    : !souvenirRetenu ? modificateur : modificateur === 'desavantage' ? 'aucun' : 'avantage',
                ...(soutienDuJet ? { soutien: soutienDuJet } : {}),
            },
            template.sections,
            );
            if (regleDune) return { ...prepare, ...(choixDune.ennemi ? { cout: { ...prepare.cout, ressource: 'menace' } } : {}),
                reussitesRequises: (choixDune.opposition ? difficulteDune(choixDune.opposition) : prepare.reussitesRequises) + difficulteDeRepriseDune };
            // § 267, T5 : un PNJ de Star Trek achète ses dés en Menace, et son Impulsion non dépensée y retourne (p. 255, 265).
            if (regleStarTrek && starTrekDuCombattant?.ennemi) return { ...prepare, cout: { ...prepare.cout, ressource: 'menace' } };
            if (!suitesAlien) return prepare;
            const stress = estUnAndroide(suitesAlien, valeursAlien) ? 0 : prepare.desSecondaires;
            const effet = lireLaPaniqueAlien(valeursAlien).effet;
            const enPanique = !estUnAndroide(suitesAlien, valeursAlien) && (!descripteur.panique?.champ || Number(valeursAlien[descripteur.panique.champ]) >= 7);
            const tremblement = effet?.malusAgilite && enPanique && Object.values(choix).includes(suitesAlien.agilite) ? effet.malusAgilite : 0;
            if (regleJetAlien) {
                const blessure = combatAlien && !estUnAndroide(suitesAlien, valeursAlien) ? malusDesBlessures(lireLeCombatAlien(valeursAlien),regleJetAlien.competences[choix[regleJetAlien.competence]]) : 0;
                const tir = combatAlien && regleJetAlien.competences[choix[regleJetAlien.competence]] === 'distance' ? preparerLeTir(reglagesAlien,equipementAlien) : undefined;
                const apres = composerLesDesAlien(prepare.nombreDeDes, stress + (estUnAndroide(suitesAlien,valeursAlien) ? 0 : tir?.stress ?? 0), reglagesAlien, equipementAlien?.bonus, tremblement + blessure + (tir?.bonus ?? 0) + bonusDEquipement);
                const arme = lireLeCombatAlien(valeursAlien).armes[equipementAlien?.id ?? ''];
                const erreurMunition = tir && equipementAlien?.proprietes?.munitions && (!arme || arme.vide) ? 'Arme vide ou chargeur non confirmé : préparer les munitions avant de tirer.' : undefined;
                return { ...prepare, nombreDeDes: apres.base, desSecondaires: apres.stress,
                    avertissements: [...prepare.avertissements, ...[equipementAlien?.erreur,tir?.erreur,erreurMunition].filter((x): x is string => !!x)],
                    remarques: [...prepare.remarques, `Base ${prepare.nombreDeDes} + arme ${equipementAlien?.bonus ?? 0} + outil/talent ${reglagesAlien.outil}${bonusDEquipement ? ` + équipement ${bonusDEquipement > 0 ? '+' : ''}${bonusDEquipement} (${objetsDuBonus})` : ''} + situation ${reglagesAlien.situation} + aide ${apres.aide}${tremblement ? ` −2 Tremblement` : ''}${tir ? ` ; tir ${tir.bonus >= 0 ? '+' : ''}${tir.bonus}, Stress préalable +${estUnAndroide(suitesAlien,valeursAlien) ? 0 : tir.stress}` : ''}${blessure ? ` ; blessures ${blessure}` : ''} → ${apres.base} dés de base, ${apres.stress} de Stress.`, ...(apres.base + apres.stress === 0 ? ['Aucun dé ne reste : ce test est impossible. Changez de stratégie.'] : [])] };
            }
            if (effet?.malusAgilite && enPanique && Object.values(choix).includes(suitesAlien.agilite)) {
                const apres = desApresTremblement(prepare.nombreDeDes, prepare.desSecondaires, effet.malusAgilite);
                return { ...prepare, nombreDeDes: apres.base, desSecondaires: apres.stress,
                    remarques: [...prepare.remarques, 'Tremblement : −2 dés (base, puis Stress).'] };
            }
            return { ...prepare, desSecondaires: stress };
        },
        [regleWarhammer, choixWarhammer, stimulationDuJet, desDuPotentiel, desDAideDegenesis, aideVersDegenesis, maniabiliteDegenesis, etatDegenesis, bonusDegenesis, descripteur, valeurs, valeursCH, suitesAlien, valeursAlien, choix, desAchetes, difficulte, ajustementDeDifficulte, modificateurDuSeuil, valeurAdverse, avantageTactique, specialisationDeLaGarde, depassementAnnonce, modificateurDeLaGarde, seuilDeBaseImpose, actionHermetique, degresPuises, modificateur, specialisation, template.sections, regleJetAlien, reglagesAlien, equipementAlien, combatAlien, bonusDEquipement, objetsDuBonus, regleNephilim, valeursNephilim, choixNephilim, lieuN, conjonctionN, intensiteN, seuilRKN, regleRuneQuest, choixRuneQuest, auSolRuneQuest, cibleAuSolRuneQuest, valeursRuneQuest, regleDegenesis, choixDegenesis, egoDegenesis, regleVampire, choixVampire, valeursVampire, reglePenombre, choixPenombre, valeursPenombre, regleShadowrun, choixShadowrunDuJet, anarchyShadowrun, soutienDuJet, souvenirRetenu, regleDune, choixDune.opposition, choixDune.ennemi, difficulteDeRepriseDune, valeursDune, regleStarTrek, starTrekDuCombattant?.ennemi],
    );
    // Maléfices, pilote 2.1.0 : sous une Constitution de 9, les Aptitudes physiques baissent (p. 230).
    const baisseMalefices = regleMalefices
        ? jet.composantes.reduce((n, c) => n + baisseDuSeuilParLaConstitution(regleMalefices, c.champ, valeurs), 0)
        : 0;
    /*
      Le seuil ajusté de Maléfices (M8, 09/12) : la capacité composée (baissée par la Constitution),
      les modificateurs du panneau, la biographie et l'affrontement. Au contact, la capacité devient
      la moyenne des Aptitudes physiques et de l'Habileté, quelle que soit la carte cochée (p. 226).
    */
    const capaciteMalefices = jet.composantes.reduce((n, c) => n + c.valeur, 0);
    const seuilMalefices = regleMalefices ? seuilDeMalefices({
        capacite: capaciteMalefices - baisseMalefices,
        contact: capaciteDeContact(regleMalefices, valeurs),
        modificateurs: jet.seuil - capaciteMalefices,
        biographie: biographieMalefices,
        affrontement: affrontementMalefices,
    }) : jet.seuil;
    // Pendragon : un test de caractéristique n'a ni effet critique ni croix (p. 28).
    const caracteristiquePendragon =!!reglePendragon?.caracteristiques?.length
        && jet.composantes.some(c => reglePendragon.caracteristiques!.includes(c.champ));
    /*
      Traits face aux passions (02/12/2026, « passe aux traits face aux passions ») : le conflit intérieur
      oppose le trait retenu à une passion du personnage, ou la passion à un trait (p. 65, 77) ; le trait
      opposé Célèbre se teste en premier (p. 63).
    */
    /*
      La rixe avancée (02/12/2026, « passe à la rixe avancée ») : Attaquer à mains nues, Percuter, Saisir et
      Se libérer se lancent avec la Rixe, même ouvert depuis Épée (p. 144-147) ; la case cochée est la sienne.
      Les modificateurs du meneur restent : on remplace la valeur de l'arme par celle de la Rixe.
    */
    /*
      Les chevaux (02/12/2026, « passe aux chevaux ») : Piétiner et Contrôler sa monture se lancent de même
      avec l'Équitation (p. 139, 141) ; « À cheval », la valeur de base d'une arme ne dépasse pas
      l'Équitation, les modificateurs s'ajoutant ensuite (p. 149).
    */
    const entierPendragon = (v: unknown): number | null => {
        if (!reglePendragon || v === undefined || v === null || String(v).trim() === '') return null;
        const n = Number(v);
        return Number.isFinite(n) ? Math.trunc(n) : null;
    };
    const rixePendragon = entierPendragon(valeurs[CHAMP_DE_RIXE]);
    const equitationPendragon = entierPendragon(valeurs[CHAMP_D_EQUITATION]);
    // Planter sa lance se lance avec la Lance (02/12/2026, p. 142).
    const lancePendragon = entierPendragon(valeurs[CHAMP_DE_LANCE]);
    const champBasculePendragon = !reglePendragon || gloirePendragon ? null
        : choixPendragon.controlerSaMonture ? CHAMP_D_EQUITATION
        : ACTIONS_A_LA_RIXE.includes(actionPendragon) ? CHAMP_DE_RIXE
        : ACTIONS_A_L_EQUITATION.includes(actionPendragon) ? CHAMP_D_EQUITATION
        : ACTIONS_A_LA_LANCE.includes(actionPendragon) ? CHAMP_DE_LANCE : null;
    const valeurBasculePendragon = champBasculePendragon === CHAMP_DE_RIXE ? rixePendragon : champBasculePendragon === CHAMP_D_EQUITATION ? equitationPendragon
        : champBasculePendragon === CHAMP_DE_LANCE ? lancePendragon : null;
    const basculePendragon = champBasculePendragon !== null && valeurBasculePendragon !== null && jet.composantes[0]?.champ !== champBasculePendragon;
    const champPendragon = basculePendragon ? champBasculePendragon! : jet.composantes[0]?.champ;
    const baseDeLArmePendragon = basculePendragon ? valeurBasculePendragon! : (jet.composantes[0]?.valeur ?? 0);
    const basePlafonneePendragon = choixPendragon.montures?.personnage && !choixPendragon.controlerSaMonture
        ? plafondDEquitation(champPendragon, baseDeLArmePendragon, equitationPendragon) : baseDeLArmePendragon;
    const plafonneePendragon = basePlafonneePendragon < baseDeLArmePendragon;
    // La valeur du jet : celle du descripteur, l'Attribut remplacé (Rixe, Équitation) ou plafonné (p. 149).
    /*
      L'écurie (02/12/2026, § 309) : la monture du jour, retenue sur la fiche ; son malus de pansage (table
      10.6) pèse sur tous les tests d'Équitation jusqu'au maréchal-ferrant (p. 187).
    */
    const montureDuJourPendragon = reglePendragon ? lireLeCheval(valeurs, montureDuJour(valeurs)) : null;
    const etatDeLaMonturePendragon = reglePendragon ? lireLeDestrier(valeurs) : null;
    const pansagePendragon = champPendragon === CHAMP_D_EQUITATION ? etatDeLaMonturePendragon?.pansage ?? 0 : 0;
    const valeurDuJetPendragon = (basculePendragon || plafonneePendragon ? jet.seuil - (jet.composantes[0]?.valeur ?? 0) + basePlafonneePendragon : jet.seuil)
        + pansagePendragon;
    const libelleDuChampPendragon = template.sections.flatMap(sec => sec.fields).find(f => f.id === champPendragon)?.label ?? 'l’arme';
    const titreDuJetPendragon = !reglePendragon || gloirePendragon ? ''
        : choixPendragon.controlerSaMonture && champPendragon === CHAMP_D_EQUITATION ? `Contrôler sa monture (Équitation ${valeurDuJetPendragon})`
        // Le tir à distance (02/12/2026, p. 151) : la volée se lance à la moitié de la compétence.
        : choixPendragon.tirADistance ? `${choixPendragon.tir?.volee ? 'Volée' : 'Tir à distance'} : ${libelleDuChampPendragon} (${valeurDuJetPendragon}${choixPendragon.tir?.volee ? ', la moitié par tir' : ''})`
        : basculePendragon ? `${LIBELLES_DES_ACTIONS[actionPendragon]} (${champBasculePendragon === CHAMP_DE_RIXE ? 'Rixe' : champBasculePendragon === CHAMP_DE_LANCE ? 'Lance' : 'Équitation'} ${valeurDuJetPendragon})`
        : plafonneePendragon ? `${template.sections.flatMap(sec => sec.fields).find(f => f.id === champPendragon)?.label ?? 'L’arme'} à cheval, plafonnée par l’Équitation (${valeurDuJetPendragon})` : '';
    const traitsPendragon = Object.keys(reglePendragon?.opposes ?? {});
    const estUnTraitPendragon = !!champPendragon && traitsPendragon.includes(champPendragon);
    const estUnePassionPendragon = !!champPendragon && !!reglePendragon?.passions?.includes(champPendragon);
    const voulusPendragon = new Set(estUnTraitPendragon ? reglePendragon?.passions ?? [] : estUnePassionPendragon ? traitsPendragon : []);
    /*
      Traits dirigés et Obsessions (02/12/2026, « fais le 1 ») : les lignes « Trait dirigé » de la fiche
      (p. 71-73). Face à leur cible, elles modifient le trait et son opposé ; l'Honneur peut affronter une
      Obsession en conflit intérieur, et la table 4.1 en écrit l'issue sur la ligne (p. 72).
    */
    const dirigesPendragon = reglePendragon ? traitsDiriges(valeurs, template.sections, reglePendragon.opposes) : [];
    const honneurPendragon = estUnePassionPendragon && /^honneur$/i.test(template.sections.flatMap(sec => sec.fields).find(f => f.id === champPendragon)?.label ?? '');
    const interieursPendragon = [
        ...(reglePendragon && descripteur.seuil?.[0] && voulusPendragon.size > 0
            ? champsProposes(descripteur.seuil[0], template.sections, valeurs)
                .filter(c => voulusPendragon.has(c.id))
                .map(c => ({ id: c.id, label: c.label, valeur: Math.trunc(Number(valeurs[c.id]) || 0) + malusAfflictions(valeurs, c.id, reglePendragon) + malusHonneur(valeurs, c.id) }))
            : []),
        ...(honneurPendragon ? dirigesPendragon.filter(d => d.obsession).map(d => ({ id: `obsession:${d.ligne}`, label: `Obsession — ${d.libelle}`, valeur: d.valeur })) : []),
    ];
    const dirigesDuTestPendragon = dirigesPendragon.filter(d => modificateurDirige(d, champPendragon) !== 0);
    const dirigeActifPendragon = dirigesDuTestPendragon.find(d => d.ligne === choixPendragon.faceA);
    /*
      L'Inspiration (02/12/2026, « passe à modifier un trait par une passion ») : née d'un test de passion
      réussi, gardée sur la fiche, liée au premier Attribut qui la reçoit ; sur un trait, l'opposé baisse
      d'autant (p. 74, 76-78).
    */
    const inspirationPendragon = reglePendragon ? lireInspiration(valeurs) : null;
    const invocationsLocalesPendragon = useRef(new Set<string>());
    const [decisionPassionPendragon, setDecisionPassionPendragon] = useState(false);
    const [lierInspirationPendragon, setLierInspirationPendragon] = useState(false);
    const peutRecevoirPendragon = peutRecevoirLInspiration(champPendragon, reglePendragon);
    const inspirationDuJetPendragon: InspirationDePendragon | null = !inspirationPendragon ? null
        : inspirationPendragon.attribut ? inspirationPendragon
        : lierInspirationPendragon && peutRecevoirPendragon ? { ...inspirationPendragon, attribut: champPendragon } : null;
    const modDirigePendragon = modificateurDirige(dirigeActifPendragon, champPendragon) + modificateurDInspiration(inspirationDuJetPendragon, champPendragon, reglePendragon)
        + malusAfflictions(valeurs, champPendragon, reglePendragon) + malusHonneur(valeurs, champPendragon);
    const [inspirationNeePendragon, setInspirationNeePendragon] = useState<InspirationDePendragon | null>(null);
    const [obsessionPendragon, setObsessionPendragon] = useState<ObsessionAffichee | null>(null);
    // La naissance d'une Obsession (02/12/2026, p. 72-73) : proposée sous l'échec critique qui la permet.
    const [naissancePendragon, setNaissancePendragon] = useState<{ possible: NaissancePossible; nom?: string; valeur?: number } | null>(null);
    const interieurPendragon = choixPendragon.opposition === 'interieur'
        ? interieursPendragon.find(i => i.id === choixPendragon.champInterieur) : undefined;
    // Les points perdus par le destrier se lisent sur la fiche, que le meneur peut corriger (p. 181).
    const perdusDuDestrierPendragon = etatDeLaMonturePendragon?.perdus ?? 0;
    // Un cheval qui n'est pas de combat : Contrôler sa monture à −5, proposé d'office (p. 139, 181).
    const montureEntraineePendragon = montureDuJourPendragon?.entraine ?? true;
    const choixAvecLeDestrier: ChoixDePendragon = !choixPendragon.controlerSaMonture ? choixPendragon : {
        ...choixPendragon,
        ...(choixPendragon.pointsPerdusDuCheval === undefined ? { pointsPerdusDuCheval: perdusDuDestrierPendragon } : {}),
        ...(choixPendragon.montureNonEntrainee === undefined ? { montureNonEntrainee: !montureEntraineePendragon } : {}),
    };
    const choixPendragonDuJet: ChoixDePendragon = interieurPendragon
        ? { ...choixAvecLeDestrier, valeurAdverse: interieurPendragon.valeur, libelleInterieur: interieurPendragon.label } : choixAvecLeDestrier;
    const nomPendragon = (id: string) => {
        const f = template.sections.flatMap(sec => sec.fields).find(x => x.id === id);
        return f ? libelleDuChampPropose(f, valeurs) : id;
    };
    const opposePendragon = estUnTraitPendragon ? reglePendragon!.opposes![champPendragon!] : undefined;
    const traitCelebrePendragon = opposePendragon && Number(valeurs[opposePendragon]) >= 16 && jet.seuil < 16
        ? `${nomPendragon(opposePendragon)} ${Math.trunc(Number(valeurs[opposePendragon]))}` : undefined;
    const [secondTestPendragon, setSecondTestPendragon] = useState<SecondTestAffiche | null>(null);
    const dirigesPreparesPendragon = dirigesDuTestPendragon.map(d => {
        const m = modificateurDirige(d, champPendragon);
        return {
            ligne: d.ligne, cible: d.cible,
            effet: `${nomPendragon(champPendragon!)} ${m > 0 ? '+' : ''}${m}${d.trait !== champPendragon ? ` (${d.libelle})` : d.obsession ? ` (${d.libelle})` : ''}`,
            ...(d.obsession ? { rappel: EFFETS_DES_OBSESSIONS[d.obsession] } : {}),
        };
    });

    /*
      **Provoquer le destin** (NOC). Le plafond des dés est le Domaine, moins les
      malus de péril ; le joueur en lance autant qu'il veut, de zéro au plafond.
      `null` : il n'a pas touché au compte, on propose le plafond.
    */
    const destin = descripteur.destin;
    const malus = destin?.peril ? malusDePeril(destin.peril, valeurs, choix) : { domaines: 0, talents: 0, etats: [] as string[] };
    const plafondDuDestin = destin ? Math.max(0, jet.nombreDeDes - malus.domaines) : 0;
    const [desDeDestin, setDesDeDestin] = useState<number | null>(null);
    const desLances = Math.min(desDeDestin ?? plafondDuDestin, plafondDuDestin);
    /*
      **Torg : le test se complète APRÈS le premier dé** — la Possibilité se
      dépense quand on a vu le dé, la compétence favorisée relance le premier,
      « Un de plus ! » vient de la carte d'action. On garde donc les dés du
      dernier test pour les compléter (carnet « Torg », 2026-10-13).
    */
    const torg = descripteur.tableDeBonus === 'torg';
    /** Une compétence facultative laissée vide : sans entraînement, le 20 n'explose pas. */
    const entraine = !(descripteur.seuil ?? []).some(c => c.facultative && !choix[c.id]);
    const blessuresTorg = torg && descripteur.torg?.blessures
        ? Math.min(3, Math.max(0, niveauDuGroupe(valeurs, descripteur.torg.blessures))) : 0;
    const possibilitesTorg = torg && descripteur.torg?.possibilites
        ? Math.max(0, niveauDuGroupe(valeurs, descripteur.torg.possibilites)) : 0;
    /*
      **La carte d'Action du round** (2026-10-13) : le panneau de jet est celui
      des fiches de personnage, donc des Héros. « Déstabilisés » retire 2 au
      total d'action ; « Un de plus ! » se signale sur son bouton.
    */
    const effetsDuRound = useEffetsDuRound('joueurs');
    const destabilises = torg && effetsDuRound.includes('destabilises');
    const unDePlusDeLaCarte = torg && effetsDuRound.includes('un-de-plus');
    /** Les Cibles multiples (livre p. 122) : −2 par cible supplémentaire. */
    const [cibles, setCibles] = useState(1);
    const malusDesCibles = torg ? malusDesCiblesMultiples(cibles) : 0;
    const malusTorg = blessuresTorg + (destabilises ? 2 : 0) + malusDesCibles;
    const raisonsDuMalusTorg = [
        blessuresTorg ? `${blessuresTorg} Blessure${blessuresTorg > 1 ? 's' : ''}` : '',
        destabilises ? 'Déstabilisés (carte d’Action)' : '',
        malusDesCibles ? `${cibles} cibles` : '',
    ].filter(Boolean).join(', ');
    const nombreDeRaisons = [blessuresTorg, destabilises, malusDesCibles].filter(Boolean).length;
    const [plageCritique, setPlageCritique] = useState(1);
    const [testDeTorg, setTestDeTorg] = useState<{
        des: DesDeTorg; options: OptionsDeTorg; niveau: number; difficulte: number; entraine: boolean; titre: string;
    } | null>(null);

    /*
      **Forcer le jet** (Year Zero, 2026-10-14 — `systemes/yearZero.ts`). Le
      forçage se décide APRÈS avoir vu les dés : on garde le dernier lancer, ce
      que le joueur avait retenu sur sa fiche, et ce que les forçages y ont déjà
      écrit — sur la tablette, la fiche ne revient du meneur qu'après coup, et un
      second forçage de réplicant ne doit pas relire l'ancienne Santé.
    */
    const regleDuForcage = descripteur.forcer && (descripteur.reserve || descripteur.desEchelonnes) && !torg && !destin
        ? descripteur.forcer : undefined;
    const familleYearZero: FamilleYearZero = descripteur.desEchelonnes ? 'echelonnee' : 'reserve';
    const libelleDuUn = descripteur.reserve?.secondaire?.libelleDuUn;
    const [dernierLancer, setDernierLancer] = useState<{
        titre: string;
        choix: Record<string, string>;
        /** Le champ de la seconde réserve — le Niveau de Stress d'Alien. */
        seconde?: { champ: string; label: string };
    } | null>(null);
    /** Les dés qu'on relancera malgré leur réussite (un D10, un D12 à une seule) — Blade Runner. */
    const [aRelancerAussi, setARelancerAussi] = useState<number[]>([]);
    const [forcage, setForcage] = useState<{ fois: number; unsPayes: number; ecrits: Record<string, number> }>(
        { fois: 0, unsPayes: 0, ecrits: {} },
    );
    const [paniqueJouee, setPaniqueJouee] = useState<{
        de: number; niveau: number; total: number; entree?: TableEntry; modificateur?: number;
        /** Le total qui s'applique, après le cumul avec une panique en cours. */
        effectif: number; precedent: number; cumule: boolean;
    } | null>(null);
    const lireLeNombre = (champ: string) => suitesAlien
        ? Number(valeursAlien[champ]) || 0
        : forcage.ecrits[champ] ?? (Number(valeurs[champ]) || 0);
    /**
     * Les jetons de Fortune déjà placés par ce panneau, datés de la valeur de la
     * fiche qu'ils complètent : dès que la fiche les a relus (sa valeur change),
     * c'est elle qui fait foi.
     */
    const [placement, setPlacement] = useState<{ depuis: unknown; jetons: number } | null>(null);
    const valeurDeLaFortune = descripteur.fortune ? valeurs[descripteur.fortune.champ] : undefined;
    const jetonsPlaces = placement && placement.depuis === valeurDeLaFortune ? placement.jetons : null;
    const setJetonsPlaces = (jetons: number) => setPlacement({ depuis: valeurDeLaFortune, jetons });
    const [reussiParLaFortune, setReussiParLaFortune] = useState(false);

    /*
      **Les Lois du Monde du cosm courant** (Torg, 2026-10-14) : la Loi de l'Action
      (une seconde Possibilité, la meilleure compte), la Persévérance (Annulation
      réduite), la Magie (Choc volontaire en bonus aux compétences magiques).
    */
    const cosms = useCosmsCourants();
    const loiAction = torg ? loiEnVigueur(cosms, 'action') : undefined;
    const loiPerseverance = torg ? loiEnVigueur(cosms, 'perseverance') : undefined;
    const loiMagie = torg ? loiEnVigueur(cosms, 'magie') : undefined;
    /** La compétence magique retenue pour ce jet, s'il y en a une. */
    const champMagique = loiMagie ? Object.values(choix).find(c => loiMagie.competences?.includes(c)) : undefined;
    /** « Jusqu'à un maximum égal à son nombre de rangs dans la compétence utilisée. » */
    const rangsMagiques = champMagique ? Math.max(0, Number(valeurs[champMagique]) || 0) : 0;
    const [chocVolontaire, setChocVolontaire] = useState(0);
    const chocDeMagie = champMagique && descripteur.torg?.choc && ecrireSurLaFiche ? Math.min(chocVolontaire, rangsMagiques) : 0;
    /** Les Possibilités restantes, y compris celles que ce jet vient de dépenser. */
    const possibilitesRestantes = descripteur.torg?.possibilites
        ? (forcage.ecrits[descripteur.torg.possibilites] ?? possibilitesTorg) : 0;

    /** Le niveau du Talent, malus retirés, Vécu et Atouts ajoutés — avant les dés. */
    const niveauDuDestin = jet.seuil - malus.talents + bonusPerso + bonusDuGroupe;

    /*
      **Le seuil composé ne remplace un seuil fixe que s'il existe.**

      Le panneau écrasait `dice.successThreshold` par `jet.seuil` dans tous les
      cas. Or un jeu à réserve n'en compose aucun : `jet.seuil` vaut alors
      **zéro**, et `rollFromConfig` traite ce zéro comme une absence —
      `(… ?? config.successThreshold) || 10`. Un pilote déclarant « chaque six
      est une réussite » aurait donc lancé contre **dix**.

      Alien y échappait par chance : son moteur `yze` court-circuite ce chemin et
      compte les six en dur. Le défaut n'attendait que le premier jeu à réserve
      déclarant un autre moteur.
    */
    const seuilDuMoteur = jet.composantes.length > 0 ? jet.seuil : dice.successThreshold;

    // COC : la caractéristique, l'attaque ou l'arme retenue, et ce que le livre y ajoute (p. 56-59).
    const champCoc = jet.composantes[0]?.champ;
    const prepCoc = useMemo(() => (regleCoc ? preparerCoc(regleCoc, choixCoc, { valeur: jet.seuil, champ: champCoc }, valeursCoc) : null),
        [regleCoc, choixCoc, jet.seuil, champCoc, valeursCoc]);
    const attaqueCoc = !!champCoc && !!regleCoc?.attaques?.includes(champCoc);
    // « Couteau », « Agilité (AGI) » : le champ retenu, ou l'arme sous le nom écrit sur la fiche.
    const champCocDeLaFiche = regleCoc ? template.sections.flatMap(s => s.fields).find(f => f.id === champCoc) : undefined;
    const nomCoc = (champCocDeLaFiche?.libelleSur && String(valeursCoc[champCocDeLaFiche.libelleSur] ?? '').trim()) || champCocDeLaFiche?.label || champCoc || '';
    const echelonsCoc = regleCoc?.sante ? Math.trunc(Number(valeursCoc[regleCoc.sante]) || 0) : 0;
    const etatDeSanteCoc = etatDeSante(echelonsCoc, lireProfilCoc(valeursCoc));

    /**
     * L'Avantage ne s'offre que là où il veut dire quelque chose.
     *
     * *Lancer un dé de plus et garder celui qu'on préfère* suppose qu'un seul
     * dé tranche, et qu'il y ait une valeur à comparer. Sur une réserve il n'y a
     * pas de « meilleur dé », il y a un compte de réussites — proposer le
     * sélecteur là inviterait à inventer une règle que le jeu n'a pas, ce que
     * l'outil ne fait jamais.
     *
     * La liste des moteurs qui résolvent eux-mêmes vit dans `DiceEngine`, et
     * nulle part ailleurs : recopiée ici, elle dériverait.
     */
    const avantagePossible = descripteur.tableDeBonus || regleRuneQuest || regleCoc || regleMalefices || regleWarhammer
        // Torg n'a pas d'avantage : son dé se relance quand il explose, il ne se double pas.
        // RuneQuest non plus : ses chances se règlent en pourcentage (p. 142, 144).
        // COC règle son dé bonus et son dé malus à l'étape « Préparer » (p. 59).
        // L'Avantage de Warhammer s'ajoute à la valeur, + 10 par point (p. 164) : aucun dé ne se double.
        // Maléfices non plus (16/12) : biographie et circonstances, de −3 à +3 (p. 222-224).
        ? false
        : descripteur.desEchelonnes
        // Sur les dés échelonnés, le livre les décrit explicitement : un
        // troisième dé copié du plus petit, ou le plus petit retiré.
        ? jet.desEchelonnes.length > 0
        : DiceEngine.unSeulDeDecide(dice.engine, jet.nombreDeDes) && !!seuilDuMoteur;

    /**
     * **Tout ce que le joueur doit retenir sur sa fiche, en une seule liste.**
     *
     * Elle vivait en deux exemplaires — l'une pour savoir si le jet est prêt,
     * l'autre pour dessiner les menus — et elles ne portaient pas le même ordre.
     * *Deux listes de la même chose finissent par diverger* : ajouter la cible
     * à l'une seulement aurait donné un menu qu'on ne peut pas remplir, ou un
     * bouton qui part sans caractéristique.
     */
    /*
      **La règle vit dans `demandeDeJet`** (11/11) : la demande de jet du meneur
      doit retenir exactement les composantes que ce panneau fait choisir. Ce que
      les dés échelonnés décident, ils le décident seuls ; les composantes de la
      réserve comptent autant que celles du seuil ; Crimes y ajoute sa garde.
    */
    const composantesARetenir = useMemo(() => composantesDuJet(descripteur), [descripteur]);
    /** Le nom du camp qui lance : sa fiche, sinon sa carte de Combat-OS. */
    const nomDuLanceurWarhammer = nomDuPersonnage
        ?? combattantsDuPlateau.find(c => personnageId && [c.id, c.sourcePlayerId, c.sourceEntityId].includes(personnageId))?.name
        ?? 'Ce personnage';

    /*
      Le nom d'une composante sous « Seuil » : celui du champ sur la fiche, pas son identifiant
      (19/12/2026, David : « corrige le trait_action » — la tablette d'Arkeos montrait
      « = 1 (trait_action) », Nephilim `simulacrum_experience_degree`, Dune `devotion` pour
      « Devoir »). Une compétence libre se nomme par ce que le joueur a écrit (`libelleSur`,
      BRP SRD), comme le titre du jet de Shadowrun ; à défaut, le libellé de la composante.
    */
    const nomAuSeuil = (c: { champ: string; label: string }) => {
        const f = template.sections.flatMap(sec => sec.fields).find(x => x.id === c.champ);
        return (f?.libelleSur && String(valeurs[f.libelleSur] ?? '').trim()) || f?.label || c.label;
    };

    /** Rien ne part tant que chaque composante n'a pas son champ. */
    // Un jeu qui ne compose rien depuis la fiche est prêt d'emblée. Les
    // composantes de la réserve comptent autant que celles du seuil : lancer
    // sans attribut ni compétence donnerait une poignée de dés arbitraire.
    const pret = gloirePendragon || auMouvementPendragon || basculePendragon || composantesARetenir.every(c => c.facultative || choix[c.id]) && jet.avertissements.length === 0
        && !(reglePendragon && choixPendragon.opposition === 'interieur' && !interieurPendragon)
        && !(suitesAlien && resultat?.rolls.some(d => d.source === 'gear' && d.val === 1) && !paniqueJouee)
        && !(suitesAlien && jet.nombreDeDes + jet.desSecondaires === 0)
        /*
          Arkeos (18/12/2026, LIM-01 de la recette de Codex) : on ne mise pas plus que l'Audace disponible,
          réserve moins points immobilisés (p. 40, 45) ; à zéro, le héros est hors d'état d'agir (p. 61).
          L'avertissement de la préparation ne bloquait pas : une mise de 5 sur 4 se résolvait.
        */
        && !(regleArkeos && audaceArkeos && choixArkeos.mise > audaceArkeos.disponible);
    /** Pénombre : la réserve collégiale choisie ne couvre pas les jetons du lancer. */
    const bloquePenombre = !!jet.penombre && jet.penombre.cout > 0 && jet.penombre.payeur === 'collegiale'
        && (collegialePenombre ?? 0) < jet.penombre.cout;
    const briseAlien = !!combatAlien && !!suitesAlien && (synthetiqueAlien ? systemeArrete(etatCombatAlien)
        : etatCombatAlien.mort || Number(valeursAlien[combatAlien.sante]) <= 0);

    /**
     * D'où sortiront les points, **avant** de lancer.
     *
     * Chez Dune, les dés qu'on ne peut pas payer en Impulsion se paient en
     * Menace : la dépense alimente la réserve du meneur. Ce n'est jamais une
     * surprise acceptable — donc on l'annonce, et le joueur décide ensuite.
     */
    const reserveDuCout = monnaie?.ressourcesDeTable.find(r => r.id === jet.cout.ressource);
    const reportAuChoix = reserveDuCout?.paiementAuChoix ? reserveDuCout.reportSurEpuisement : undefined;
    const choisiEnReport = reportAuChoix ? Math.min(enReport, jet.cout.total) : 0;
    const ventilation = useMemo(() => {
        if (!monnaie || !jet.cout.ressource || jet.cout.total === 0) return null;
        const etat = etatDe(monnaie.campaignId, monnaie.ressourcesDeTable);
        return ventilerLaDepense(monnaie.ressourcesDeTable, etat, jet.cout.ressource, jet.cout.total, choisiEnReport);
    }, [monnaie, jet.cout.ressource, jet.cout.total, etatDe, choisiEnReport]);

    const nomDe = (id?: string) =>
        ressourcesDeTable?.find(r => r.id === id)?.label ?? id ?? '';

    /**
     * Argyropée, l'action complexe (p. 46) : les autres compétences de la section du jet,
     * que la carte « Préparer » peut réunir à celle qui est choisie.
     */
    const competencesArgyropee: CompetenceDArgyropee[] = regleArgyropee
        ? (template.sections.find(s => s.id === descripteur.seuil?.[0]?.sectionId)?.fields ?? [])
            .filter(f => f.type === 'number' && f.id !== jet.composantes[0]?.champ)
            .map(f => ({ id: f.id, label: f.label, valeur: entierDArgyropee(valeursArgyropee[f.id]) }))
        : [];
    const reuniesArgyropee = competencesArgyropee.filter(c => choixArgyropee.complexe.includes(c.id));
    const bilanOppositionArgyropee = oppositionArgyropee.length ? bilanDeLOpposition(oppositionArgyropee) : null;

    /** Argyropée : « Serrurerie 3 · Malandrin +2 · modificateur −1 », la compétence par son libellé. */
    const titreArgyropee = () => {
        const champs = template.sections.flatMap(sec => sec.fields);
        const metierChoisi = metiersArgyropee.find(m => m.index === choixArgyropee.metier);
        return [
            `${jet.composantes.map(c => champs.find(f => f.id === c.champ)?.label ?? c.label).join(' + ')} ${jet.seuil}`,
            ...reuniesArgyropee.map(c => `${c.label} ${c.valeur}`),
            reuniesArgyropee.length ? 'action complexe' : '',
            !choixArgyropee.opposition ? ''
                : choixArgyropee.adversairePnj ? `opposition contre un PNJ (${choixArgyropee.adversairePrivilegiee ? '1d6' : '1d6 ÷ 2'}`
                    + ` ${choixArgyropee.adversaire < 0 ? '−' : '+'} ${Math.abs(choixArgyropee.adversaire)})`
                : `opposition contre ${choixArgyropee.adversaire}`,
            faveurArgyropee ? 'Faveur divine' : '',
            metierChoisi ? `${metierChoisi.libelle} +${metierChoisi.bonus}` : '',
            choixArgyropee.modificateur ? `modificateur ${choixArgyropee.modificateur > 0 ? '+' : '−'}${Math.abs(choixArgyropee.modificateur)}` : '',
            choixArgyropee.aidants ? `${choixArgyropee.aidants} aidant${choixArgyropee.aidants > 1 ? 's' : ''}` : '',
        ].filter(Boolean).join(' · ');
    };

    const lancer = () => {
        if (!pret || briseAlien) return;
        const suiviPassions = reglePendragon ? lireSuiviPassions(valeurs) : null;
        const invoquePassion = !decisionPassionPendragon && !!reglePendragon?.passions?.includes(champPendragon ?? '') && choixPendragon.opposition === 'aucune'
            && !gloirePendragon && !auMouvementPendragon;
        const cleInvocation = `${personnageId ?? ''}:${suiviPassions?.jour ?? ''}:${champPendragon ?? ''}`;
        if (suiviPassions?.afflictions.some(f => f.type === 'folie' && f.restant > 0 && !f.reportee)) { gmToast('Folie en cours : le chevalier est hors jeu. Résoudre sa situation avec le MJ.', 'info'); return; }
        if (suiviPassions && invoquePassion && (!ecrireSurLaFiche || suiviPassions.jour === 'Jour à préciser' || suiviPassions.crise || invocationDejaFaite(suiviPassions, champPendragon!) || invocationsLocalesPendragon.current.has(cleInvocation))) {
            gmToast('Invocation indisponible : préciser le jour, résoudre la Crise ou choisir une passion encore disponible dans le module Passions.', 'info'); return;
        }
        if (prepCoc?.blocage) { gmToast(prepCoc.blocage, 'info'); return; }
        if (regleCoc?.suivi && prepCoc && (choixCoc.physique ?? (!!champCoc && !!regleCoc.physiques?.includes(champCoc)))) {
            const suivi = lireSuiviCoc(valeursCoc);
            if (suivi.physiqueAutorisee) ecrireCoc({ [CLE_SUIVI_COC]: { ...suivi, physiqueAutorisee: false } });
        }
        if (suiteDuDestin?.personnageId === personnageId && suiteDuDestin) return;
        if (regleDune && (suiviDune.bafoues.includes(principeDune) || (duneDuLancer && !duneDuLancer.bilan.clos))) return;
        if (regleDune && choixDune.contradiction === 'bafouer' && suiviDune.recuperes.includes(principeDune)) return;
        if (regleDune && choixDune.unAutomatique && (!maximeDune || !choixDune.maximeAlignee || determinationDune < 1 || !ecrireSurLaFiche)) return;
        // § 263, T6 : le jet part — l'appelant peut retenir ce qu'il a composé.
        surLeLancer?.({ champs: { ...choix } });
        const dits: string[] = [];
        generationDuDestin.current++;
        setSuiteDuDestin(null);
        // Un nouveau jet : rien n'est encore forcé, aucune Panique n'est jouée.
        setForcage({ fois: 0, unsPayes: 0, ecrits: {} });
        setStressDuSouvenir(false);
        if (souvenirRetenu) { marquerLeSouvenir(); setSouvenirDuJet('avant'); dits.push('Souvenir clé : avantage (une fois par séance).'); }
        else setSouvenirDuJet(null);
        setSouvenirAuJet(false);
        setPaniqueJouee(null);
        setFolieMeurtriere(false);
        paniqueDejaJouee.current = false;
        evenementPanique.current = `alien-jet-${crypto.randomUUID()}`;
        if (regleJetAlien) {
            const champ = choix[regleJetAlien.competence];
            dernierJetAlien.current = { version: 1, id: evenementPanique.current,
                competence: regleJetAlien.competences[champ], nomCompetence: template.sections.flatMap(s => s.fields).find(f => f.id === champ)?.label ?? champ,
                composition: jet.remarques.join(' '), equipement: equipementAlien ? { ...equipementAlien } : undefined,
                role: reglagesAlien.role, reussites: 0, paniqueEnAttente: false, annule: false, eclats: [] };
            if (tirAlien) {
                dernierJetAlien.current.automatique = !!reglagesAlien.automatique;
                if (tirPrepareAlien?.stress && suitesAlien && !estUnAndroide(suitesAlien,valeursAlien)) ecrireAlien({ [suitesAlien.stress]: (Number(valeursAlien[suitesAlien.stress]) || 0) + 1 });
                setReglagesAlien(r => ({ ...r, viser: false }));
            }
        }
        setEffetsDuBrise({});
        setSuitesNotees({});
        setDernierLancer(null);
        setReussiParLaFortune(false);
        setARelancerAussi([]);
        setImpulsionDuJet(null);

        // Le coût se prélève au moment où l'on s'engage, pas pendant qu'on
        // tourne les boutons : régler avant de lancer ferait payer les
        // hésitations.
        /**
         * Ce que le jet a coûté, dit au journal avec ce qui l'a composé.
         *
         * « Jet : Combat + Devoir (seuil 11), 2 dés achetés » — relire une
         * séance et y trouver une Impulsion tombée de quatre à un sans savoir
         * pourquoi ne renseigne sur rien.
         */
        const dit = modificateur === 'aucun' ? '' : ` avec ${libellesDuTirage[modificateur]}`;
        /*
          Une poignée échelonnée se dit dé par dé — « D10 + D6 » —, jamais
          « 2d10 » : les deux dés n'ont pas la même taille, et c'est justement
          ce que le joueur doit retrouver en relisant sa séance.
        */
        const poigneeDite = jet.desEchelonnes.map(d => `D${d.faces}`).join(' + ');
        const enTete = (gloirePendragon ? `Test de Gloire (${valeurDeGloire})` : auMouvementPendragon ? titreAuMouvementPendragon
            : titreDuJetPendragon ? titreDuJetPendragon : jet.composantes.length > 0
            ? `Jet : ${jet.composantes.map(c => c.label).join(' + ')} (seuil ${jet.seuil})`
            : jet.desEchelonnes.length > 0
                ? `Jet : ${poigneeDite}`
                : `Jet : ${jet.nombreDeDes}d${jet.faces}`) + dit;

        /*
          **Ce qu'on a puisé dans le groupe part avec le lancer.** Une piste
          (l'Espoir de la Cabale) descend sur sa feuille — par le meneur, ou par
          la tablette qui le prévient ; une réserve de scénario (les dés d'un
          Domaine) se débite comme toute réserve de table.
        */
        const engagesDuGroupe = disponibles.filter(d => d.points > 0 && d.stock);
        const engagesPerso = disponiblesPerso.filter(d => d.points > 0 && d.stock);

        /**
         * Dépense ce que des apports ont donné. `combien` dit ce qui part
         * vraiment : tout ce qu'on a engagé pour des dés ou un bonus, mais
         * seulement les 1 effectivement annulés pour la Singularité.
         */
        const ecritsPersonnels: Record<string, number> = {};
        const depenser = (liste: ApportDisponible[], porteur: 'groupe' | 'personnage', combien: (d: ApportDisponible) => number) => {
            const surLaFeuille: Record<string, number> = {};
            for (const d of liste) {
                const n = combien(d);
                if (n <= 0 || !d.stock) continue;
                const nom = d.apport.stocks.length > 1 ? `${d.apport.label} (${d.stock.label})` : d.apport.label;
                dits.push(`${nom} −${n} → ${d.reste - n}`);
                if (d.apport.epuisement === 'piste') surLaFeuille[d.stock.champ] = d.reste - n;
                else dits.push(...mouvoir(idDeReserveDuGroupe(d.stock.champ), -n, `${enTete}, ${nom}`).avertissements);
            }
            if (Object.keys(surLaFeuille).length === 0) return;
            if (porteur === 'personnage') {
                Object.assign(ecritsPersonnels, surLaFeuille);
                ecrireSurLaFiche?.({ ...ecritsPersonnels });
            } else if (campagne) {
                if (pourLesJoueurs && personnageId) remoteEcrireLeGroupe(campagne.id, personnageId, surLaFeuille);
                else if (!pourLesJoueurs) updateCampaign(campagne.id, { groupe: appliquerAuGroupe(useSessionOSStore.getState().campaigns.find(c => c.id === campagne.id)?.groupe, { aEcrire: surLaFeuille }) });
            }
        };
        // Avant le lancer : les dés et les bonus. Les annulations attendent de voir les 1.
        const avant = (d: ApportDisponible) => (d.apport.effet === 'annuleLesUns' ? 0 : d.points);
        depenser(engagesDuGroupe, 'groupe', avant);
        depenser(engagesPerso, 'personnage', avant);
        setEngages({});
        setEngagesPerso({});

        if (monnaie && jet.cout.ressource && jet.cout.total > 0) {
            dits.push(...mouvoir(
                jet.cout.ressource, -jet.cout.total,
                `${enTete}, ${jet.desAchetes} dé${jet.desAchetes > 1 ? 's' : ''} acheté${jet.desAchetes > 1 ? 's' : ''}`,
                choisiEnReport,
            ).avertissements);
        }

        /*
          **Nephilim : ce que le jet coûte se paie en s'engageant** — les PS de
          l'Effet Mnémos (d'abord ceux d'une Chute mise en jeu) et du Sacrifice,
          le jeton de Traque d'Impressionner (p. 113, 119, 152, 183).
        */
        if (regleNephilim && jet.nephilim) {
            const { sapience, traque, deChute } = jet.nephilim.couts;
            const maj: Record<string, unknown> = {};
            if (deChute > 0 && regleNephilim.chutes?.sapienceDeChute) {
                const avant = Number(valeursNephilim[regleNephilim.chutes.sapienceDeChute]) || 0;
                maj[regleNephilim.chutes.sapienceDeChute] = Math.max(0, avant - deChute);
                dits.push(`PS de Chute −${deChute} → ${Math.max(0, avant - deChute)}`);
            }
            if (sapience > 0 && regleNephilim.sapience) {
                const avant = Number(valeursNephilim[regleNephilim.sapience]) || 0;
                maj[regleNephilim.sapience] = Math.max(0, avant - sapience);
                dits.push(`Points de Sapience −${sapience} → ${Math.max(0, avant - sapience)}`);
            }
            if (Object.keys(maj).length) ecrireNephilim(maj);
            if (traque > 0 && regleNephilim.table?.traque) {
                dits.push(...mouvoir(regleNephilim.table.traque, traque, `${enTete}, Impressionner`).avertissements, `Jauge de Traque +${traque} (Impressionner)`);
            }
            setNephilimDuLancer({ jet: jet.nephilim, degres: Math.round(jet.seuil / 10) });
            setChoixNephilim(c => ({ actionPhysique: c.actionPhysique }));
        }

        /*
          **La seconde poule part avec la première, et compte à part.**

          `rollYZE` distingue les deux depuis toujours — les 1 de la seconde
          deviennent des « fléaux » — mais **personne ne lui passait le
          nombre** : `gearCount` restait à zéro. Un personnage d'Alien lançait
          donc sa réserve sans ses dés de stress, et la Panique ne pouvait pas
          se déclencher. Le moteur savait faire ; le chemin s'arrêtait avant lui.
        */
        /*
          **Avantage et désavantage court-circuitent le pilote, et c'est voulu.**

          Le jet ne se compte plus, il se tranche : deux dés, on en garde un.
          `rollAdvantage` sait déjà lire le sens — en « sous-ou-egal », le
          meilleur dé est le PLUS BAS —, et il conserve le dé écarté dans son
          résultat, marqué `isDropped`. *On montre les deux dés :* garder pour
          le joueur la trace de ce qu'il a évité est la moitié de l'intérêt, et
          c'est aussi ce qui permet au meneur de trancher autrement quand la
          fiche dit « généralement le plus bas ».

          Le verdict se relit ensuite dans la monnaie commune du panneau — une
          réussite ou zéro —, sans quoi l'écran afficherait « Échec » sur un dé
          qui passe : `verdict` compte des réussites, et `rollAdvantage` n'en
          rend pas.
        */
        /*
          **Les dés échelonnés passent par `rollFromConfig`, comme tout le reste.**

          *Question de David, le 2026-08-29 : « ne faudrait-il pas construire un
          nouveau moteur dans Dice-OS ? »* Ce panneau appelait `rollYZEEchelonne`
          en direct, et ça marchait — pour lui seul. Le pupitre et la tablette
          passent par `rollFromConfig` : un raccourci ici aurait laissé les deux
          autres lancer des d6 pour Blade Runner, sans que rien ne le dise.
          *C'est le motif que ce fichier a déjà payé quatre fois : le chemin
          s'arrête avant le moteur, et le résultat reste plausible.*

          La poignée voyage par `taillesDeBase` : elle n'a pas de taille commune,
          et `jet.faces` seul ferait lancer deux D10 là où le personnage a un D10
          et un D6. L'avantage et le désavantage sont déjà appliqués par
          `preparerLeJet` — ils ajoutent ou retirent un dé, ils n'en gardent pas
          un sur deux comme `rollAdvantage`.
        */
        /*
          **Provoquer le destin** (NOC) : les dés du Héros, ceux de l'Espoir et
          ceux de la Cabale partent ensemble ; chaque 8 et plus élève le niveau,
          un 10 fait lancer un dé de plus (le moteur `pool_explode`), un 1 verse
          une goutte de Fiel — sauf ceux qu'une Singularité annule.
        */
        if (destin) {
            const nombre = desLances + desPerso + desDuGroupe;
            const payes = new Map<ApportDisponible, number>();
            let fielVerse = 0;
            // § 267, T14 : un Rouage hostile retire autant de gouttes, tant que le Fiel en a (p. 231).
            let fielRetire = 0;
            const reglerDestin = (rolls: RollResult['rolls']) => {
                const verdict = resoudreLeDestin(niveauDuDestin, difficulte, rolls.map(r => Number(r.val)), annulePerso + annuleDuGroupe);
                let aPayer = verdict.annules;
                for (const [liste, porteur] of [[engagesPerso, 'personnage'], [engagesDuGroupe, 'groupe']] as const) for (const d of liste) {
                    if (d.apport.effet !== 'annuleLesUns') continue;
                    const annules = Math.min(aPayer, d.points * d.apport.parPoint); aPayer -= annules;
                    const cumul = Math.ceil(annules / Math.max(1, d.apport.parPoint)), avant = payes.get(d) ?? 0;
                    if (cumul > avant) depenser([{ ...d, reste: d.reste - avant }], porteur, () => cumul - avant);
                    payes.set(d, cumul);
                }
                if (destin.fiel && verdict.fiel > fielVerse && nocDuCombattant?.camp === 'hostile') {
                    const uns = verdict.fiel - fielVerse;
                    const retirees = Math.min(uns, Math.max(0, (etatDesReserves[destin.fiel] ?? 0) - fielRetire));
                    if (retirees > 0) dits.push(...mouvoir(destin.fiel, -retirees, `${enTete}, 1 d'un Rouage hostile`).avertissements,
                        `Rouage hostile : Fiel −${retirees} (p. 231).`);
                    if (uns > retirees) dits.push(`Fiel vide : un Héros désigné par la Loi gagne ${uns - retirees} point${uns - retirees > 1 ? 's' : ''} de Singularité (p. 231).`);
                    fielRetire += retirees;
                    fielVerse = verdict.fiel;
                } else if (destin.fiel && verdict.fiel > fielVerse) {
                    dits.push(...mouvoir(destin.fiel, verdict.fiel - fielVerse, `${enTete}, gouttes de Fiel`).avertissements);
                    fielVerse = verdict.fiel;
                }
                return verdict;
            };
            const finaliserDestin = (rolls: RollResult['rolls']) => {
            setSuiteDuDestin(null);
            const tires = { rolls };
            const verdictDuDestin = reglerDestin(rolls);

            const resultatDuDestin: RollResult = {
                total: verdictDuDestin.niveauFinal,
                rolls: tires?.rolls ?? [],
                modifier: 0,
                successes: verdictDuDestin.marge >= 0 ? 1 : 0,
                // Les 1 sont du Fiel, dit dans la ligne : pas des « fléaux » à compter.
                fails: 0,
                tagSuccess: verdictDuDestin.marge >= 0,
                degre: verdictDuDestin.degre,
                totalDisplay: verdictDuDestin.texte,
            };
            setSeuilDuLancer(jet.seuil);
            setBonusDuLancer(0);
            setResultat(resultatDuDestin);
            setDesDeDestin(null);
            const titre = `${jet.composantes.map(c => c.label).join(' + ') || 'Destin'}`;
            if (pourLesJoueurs && personnageId) {
                window.dispatchEvent(new CustomEvent('fiche:resultat', avecLaDemande({
                    detail: {
                        characterId: personnageId, titre, total: resultatDuDestin.total, modifier: 0,
                        totalDisplay: verdictDuDestin.texte, rolls: resultatDuDestin.rolls,
                        successes: resultatDuDestin.successes, tagSuccess: resultatDuDestin.tagSuccess, degre: resultatDuDestin.degre,
                    },
                })));
            } else {
                consignerIci({ titre, totalDisplay: verdictDuDestin.texte, degre: verdictDuDestin.degre, tagSuccess: resultatDuDestin.tagSuccess });
            }
            setMouvements(dits);
            };
            if (destin.desSurDixAuChoix) {
                const generation = generationDuDestin.current;
                let revision = 0;
                const proposer = (rolls: RollResult['rolls'], disponibles: number) => {
                    const verdict = reglerDestin(rolls);
                    if (disponibles === 0) { finaliserDestin(rolls); return; }
                    const jeton = ++revision;
                    const valable = () => generationDuDestin.current === generation && jeton === revision;
                    setSuiteDuDestin({ personnageId, disponibles,
                        texte: verdict.texte,
                        ajouter: () => {
                            if (!valable()) return; revision++;
                            const val = DiceEngine.roll(10);
                            proposer([...rolls, { val, sides: 10, isExploded: true }], disponibles - 1 + (val === 10 ? 1 : 0));
                        },
                        terminer: () => { if (!valable()) return; revision++; finaliserDestin(rolls); },
                    });
                };
                const rolls = Array.from({ length: nombre }, () => ({ val: DiceEngine.roll(10), sides: 10 }));
                setResultat(null);
                proposer(rolls, rolls.filter(d => d.val === 10).length);
            } else finaliserDestin(nombre > 0 ? DiceEngine.rollFromConfig({ ...dice, successThreshold: 8 }, { baseCount: nombre }).rolls : []);
            return;
        }

        // Torg : le niveau est le seuil additionné, la difficulté le Niveau de Difficulté.
        const optionsTorg: OptionsDeTorg = {
            plageCritique,
            malus: malusTorg,
            // « −3 Blessures », « −2 Déstabilisés », « −4 (2 Blessures, Déstabilisés) ».
            raisonDuMalus: nombreDeRaisons > 1 ? `(${raisonsDuMalusTorg.replace(' (carte d’Action)', '')})`
                : blessuresTorg ? `Blessure${blessuresTorg > 1 ? 's' : ''}`
                : destabilises ? 'Déstabilisés'
                : malusDesCibles ? `Cibles multiples (${cibles})` : undefined,
            bonus: chocDeMagie,
            raisonDuBonus: chocDeMagie ? 'Choc volontaire (Loi de la Magie)' : undefined,
        };
        if (torg && chocDeMagie > 0 && descripteur.torg?.choc) {
            const choc = (Number(valeurs[descripteur.torg.choc]) || 0) + chocDeMagie;
            ecrireSurLaFiche?.({ [descripteur.torg.choc]: choc });
            dits.push(`Choc +${chocDeMagie} → ${choc} (Loi de la Magie) — ne se récupère pas avant la fin du sort`);
            setChocVolontaire(0);
        }
        const desTorg: DesDeTorg | null = torg ? { premier: lancerUneChaine(() => DiceEngine.roll(20), entraine) } : null;
        setTestDeTorg(desTorg ? {
            des: desTorg, options: optionsTorg, niveau: jet.seuil, difficulte, entraine,
            titre: jet.composantes.map(c => c.label).join(' + '),
        } : null);
        /*
          **Potentiel GARDE Compétence** (Crimes, C1) : autant de d10 que le
          Potentiel, puis `resoudreLaGarde` garde les 1 et les meilleurs dés.
          Le joueur peut ensuite changer sa garde, au résultat.
        */
        const effetCH = descripteur.cthulhuHack ? modificateursCH(descripteur.cthulhuHack, valeursCH, jet.composantes[0]?.champ) : undefined;
        const modificateurCH = effetCH?.desavantage ? (modificateur === 'avantage' ? 'aucun' : 'desavantage') : modificateur;
        const soldeBarbarians = soldeDesDes(choixBarbarians.bonus, choixBarbarians.malus);
        const modificateursBarbarians = modificateursDeBarbarians(jet.seuil, choixBarbarians);
        const metierArgyropee = bonusDuMetierChoisi(metiersArgyropee, choixArgyropee.metier);
        const brutDuMoteur = reglePenombre && jet.penombre
            // Pénombre : chaque dé à sa taille, un succès par tranche de 4 (p. 31).
            ? lancerPenombre(jet.penombre, faces => DiceEngine.roll(faces))
            : regleBarbarians
            ? lancerBarbarians(soldeBarbarians, modificateursBarbarians, () => DiceEngine.roll(6), regleBarbarians.cible ?? 9)
            // Arkeos : la mise et les bonus contre le Danger ; d6 et d10 seulement en prenant des risques (p. 40-47).
            : regleArkeos && audaceArkeos
            ? lancerArkeos(jet.seuil, choixArkeos, audaceArkeos, () => DiceEngine.roll(6), () => DiceEngine.roll(10))
            // Maléfices : un d20 sous le seuil ajusté (biographie comprise), jugé avec les lames (p. 222-224).
            : regleMalefices
            ? lancerMalefices(seuilMalefices, () => DiceEngine.roll(20), lamesMalefices, affrontementMalefices.mode)
            // Pendragon : un d20 contre la valeur modifiée, critique s'il l'égale (p. 28-31).
            : reglePendragon
            ? lancerPendragon(gloirePendragon ? valeurDeGloire! : auMouvementPendragon ? mouvementPendragon!
                : valeurDuJetPendragon + modDirigePendragon, () => DiceEngine.roll(20), {
                caracteristique: !gloirePendragon && !auMouvementPendragon && !basculePendragon && caracteristiquePendragon, choix: choixPendragonDuJet,
                sansCroix: gloirePendragon || auMouvementPendragon,
            })
            // Traveller : 2D (3D sous un Coup de pouce ou du sort) + MD contre le nombre cible (p. 59-61).
            : regleTraveller
            ? lancerTraveller(choixTraveller.pouceOuSort, modificateursDeTraveller(jet.seuil, choixTraveller), () => DiceEngine.roll(6), cibleDeTraveller(choixTraveller))
            // Argyropée : 1d10 lu de 0 à 9 + compétence + métier, sur des paliers fixes (p. 44).
            : regleArgyropee
            ? lancerArgyropee(jet.seuil, metierArgyropee, choixArgyropee, () => DiceEngine.roll(10),
                reuniesArgyropee.length ? [jet.seuil, ...reuniesArgyropee.map(c => c.valeur)] : undefined, faveurArgyropee)
            // COC : d20 (ou 3d6) + caractéristique + modificateurs contre la difficulté (p. 56-59).
            : regleCoc && prepCoc
            ? lancerCoc(prepCoc, faces => DiceEngine.roll(faces))
            // Shadowrun : 5+ réussit (4+ ou 6 selon l'avantage), les dés de risque doublent et compliquent (p. 64-71).
            : regleShadowrun && jet.shadowrun
            ? lancerShadowrun(jet.shadowrun, jet.reussitesRequises, () => DiceEngine.roll(6), undefined, regleShadowrun.opposition ? choixShadowrunDuJet.opposition : undefined)
            // Degenesis : 4+ réussit, les 6 déclenchent, le surplus au-delà de 12 dés est acquis (p. 18-19).
            : regleDegenesis && jet.degenesis
            // DEG-A4 : en combinaison, les déclencheurs reportés du premier test s'ajoutent s'il réussit (p. 20).
            ? combinerLesDeclencheurs(lancerDegenesis(jet.degenesis, jet.reussitesRequises, () => DiceEngine.roll(6)), liesDegenesis ? reportDegenesis : 0)
            // Vampire : chaque 6 réussit, une paire de 10 en vaut quatre ; les dés de Soif à part (p. 120, 205).
            : regleVampire && jet.vampire
            ? lancerVampire(jet.vampire, jet.reussitesRequises, () => DiceEngine.roll(10))
            // Warhammer : un seul d100, quoi que dise le bloc `dice` du pilote ; une valeur de 0 ou moins se lance (01-05 réussit).
            : regleWarhammer && jet.echelle
            ? lancerLeD100Warhammer(jet.seuil, jet.echelle)
            : descripteur.cthulhuHack
            ? DiceEngine.rollSauvegarde(jet.seuil, modificateurCH)
            : jet.garde
            ? resoudreLaGarde(Array.from({ length: jet.nombreDeDes }, () => DiceEngine.roll(10)), jet.garde.quota, jet.garde.seuil)
            : desTorg
            ? DiceEngine.resultatDeTorg(jet.seuil, difficulte, desTorg, optionsTorg)
            : jet.desEchelonnes.length > 0
            ? DiceEngine.rollFromConfig(
                { ...dice, engine: 'yze-echelonne' },
                { taillesDeBase: jet.desEchelonnes.map(d => d.faces) },
            )
            : modificateur !== 'aucun' && avantagePossible
            ? (() => {
                const brut = DiceEngine.rollAdvantage(
                    jet.faces,
                    0,
                    modificateur === 'avantage',
                    seuilDuMoteur!,
                    jet.sens === 'sous-ou-egal' ? 'under' : 'over',
                    jet.echelle,
                );
                return { ...brut, successes: brut.tagSuccess ? 1 : 0, fails: 0 };
            })()
            : DiceEngine.rollFromConfig(
                // `jet.sens` accompagne le seuil : sans lui, une réserve « sous
                // le seuil » comptait les dés au-dessus, et rendait des
                // réussites plausibles et exactement inverses.
                { ...dice, successThreshold: seuilDuMoteur, sens: jet.sens },
                {
                    // Les dés puisés dans le groupe s'ajoutent à la réserve.
                    baseCount: jet.nombreDeDes + desDuGroupe + desPerso,
                    gearCount: jet.desSecondaires,
                    doubleSous: jet.doubleSous,
                    // Sans elle, le moteur retomberait sur le booléen : réussi ou
                    // raté, et jamais « particulière ». C'est le même oubli que
                    // `jet.sens`, qui n'arrivait pas non plus jusqu'ici.
                    echelle: jet.echelle,
                },
            );
        // Le d20 de Symbaroum n'a pas de critique de base (S8) : l'effet optionnel se dit à part.
        /*
          **La tâche de Star Trek** (2026-10-23) : les dés du moteur restent ceux du
          personnage ; s'y ajoutent l'Occasion parfaite, les assistants et le vaisseau,
          chacun avec son seuil, comptés selon le livre (p. 255–257).
        */
        const complicationStarTrek = seuilDeComplication(choixStarTrek.marge);
        const desStarTrek = regleStarTrek
            ? desDeLaTache(brutDuMoteur.rolls.filter(d => !d.isDropped).map(d => Number(d.val) || 0), seuilDuMoteur ?? jet.seuil, jet.doubleSous, choixStarTrek, () => DiceEngine.roll(20))
            : null;
        const choixDuneValide = { ...choixDune, unAutomatique: choixDune.unAutomatique && !!maximeDune && choixDune.maximeAlignee && determinationDune > 0 };
        const desDuTestDune = regleDune ? desDune(brutDuMoteur.rolls.filter(d => !d.isDropped).map(d => Number(d.val)), seuilDuMoteur ?? jet.seuil, jet.doubleSous, choixDuneValide, () => DiceEngine.roll(20)) : null;
        const brut = desDuTestDune ? resultatDune(desDuTestDune, choixDune.marge, jet.reussitesRequises)
            : regleSymbaroum ? sansCritiqueDeBase(brutDuMoteur)
            // RuneQuest : le degré du moteur, dit avec les mots du livre (p. 142).
            : regleRuneQuest && jet.echelle ? nommerLeJetDeRuneQuest(brutDuMoteur, jet.echelle)
            : regleDeltaGreen && jet.echelle ? nommerLeJetDeDeltaGreen(brutDuMoteur, jet.echelle)
            : regleWarhammer && jet.echelle ? nommerLeJetDeWarhammer(brutDuMoteur, jet.echelle, regleWarhammer.options, bonusDRWarhammer, armeWarhammer, sortWarhammer?.tenue)
            : desStarTrek ? resultatDeStarTrek(desStarTrek, complicationStarTrek, jet.reussitesRequises)
            : brutDuMoteur;
        /*
          Le bonus du groupe (Vécu, Atout) s'ajoute au résultat compté : chez NOC
          chaque réussite élève le niveau d'un point, comme lui.
        */
        const bonusTotal = bonusDuGroupe + bonusPerso;
        const resBrut: RollResult = bonusTotal > 0
            ? { ...brut, successes: (brut.successes ?? 0) + bonusTotal, totalDisplay: `${brut.totalDisplay} (+${bonusTotal})` }
            : brut;
        // Le Sacrifice de Nephilim : le rituel réussit d'office, quels que soient les dés (p. 183).
        const resDuJet: RollResult = regleNephilim && jet.nephilim?.sacrifice?.retenu
            ? { ...resBrut, successes: 1, tagSuccess: true, degre: 'reussite-normale', totalDisplay: `${resBrut.totalDisplay} — réussi d’office (Sacrifice, 5 PS)` }
            : resBrut;
        setAvantPanique(resDuJet);
        const enAttente = !!suitesAlien && resDuJet.rolls.some(d => d.source === 'gear' && d.val === 1);
        const res = regleJetAlien ? enregistrerLeResultatAlien(resDuJet, enAttente)
            : enAttente ? resultatAvecPanique(resDuJet) : resDuJet;
        if (regleDeltaGreen) {
            const champ = Object.values(choix).find(Boolean) ?? '';
            setDernierDG({ personnageId, jet: { id: crypto.randomUUID(), champ, chances: jet.seuil, resultat: res } });
            const maj = cocherExperienceDG(regleDeltaGreen, valeursDG, champ, res.degre);
            if (ecrireSurLaFiche && Object.keys(maj).length) ecrireDG(maj);
            if (ecrireSurLaFiche && valeursDG.distraction_dg === true) ecrireDG({ distraction_dg: false });
        }
        setSeuilDuLancer(jet.seuil);
        setBonusDuLancer(bonusDuGroupe + bonusPerso);
        setResultat(res);
        if (regleMalefices) {
            const biographie = biographieMalefices ? ` · biographie ${biographieMalefices > 0 ? '+' : '−'}${Math.abs(biographieMalefices)}` : '';
            const mode = affrontementMalefices.mode;
            const affrontement = mode === 'contact' ? ' · attaque au contact' : mode === 'distance' ? ' · attaque à distance' : mode === 'defense' ? ' · défense' : '';
            setMaleficesDuLancer(d => ({ titre: `${jet.composantes.map(c => c.label).join(' + ')}${affrontement}${biographie}`, compte: (d?.compte ?? 0) + 1 }));
        }
        if (reglePendragon) {
            setComptePendragon(n => n + 1);
            // Un cheval de guerre se calme sur un succès de Contrôler sa monture (p. 181).
            const controle = (res as JetDePendragon).pendragon;
            if (controle?.controleDeMonture && !choixPendragonDuJet.montureNonEntrainee && (controle.issue === 'critique' || controle.issue === 'succes')
                && perdusDuDestrierPendragon > 0 && etatDeLaMonturePendragon) ecrireSurLaFiche?.({ [champsDEtat(etatDeLaMonturePendragon.emplacement).calme]: true });
            // 2.2.0 : la case d'expérience — cochée d'office où le livre le veut, proposée au meneur sinon.
            const pd = (res as JetDePendragon).pendragon;
            const issue = pd?.issue;
            const opposee = pd?.opposition && pd.opposition.genre !== 'fixe' ? pd.opposition.issue : undefined;
            // Une action de rixe coche la case de Rixe, pas celle de l'arme du panneau (p. 144).
            const croix = issue && !gloirePendragon && !auMouvementPendragon ? caseDExperience(issue, champPendragon, reglePendragon, opposee) : null;
            const dejaCochee = !!croix?.auto && valeurs[croix.auto.champ] === true;
            if (croix?.auto && !dejaCochee) ecrireSurLaFiche?.({ [croix.auto.champ]: true });
            setCroixPendragon(croix && (croix.auto || croix.proposee) ? { ...croix, dejaCochee } : null);
            /*
              Traits face aux passions : la passion du conflit intérieur qui l'emporte se coche (Sire Clydno,
              p. 77) ; le trait qui a perdu, ou qui a raté sans opposition, fait tester aussitôt son opposé
              (p. 63, 65), et ce second test décide de la conduite et de la case.
            */
            const interieur = pd?.opposition?.genre === 'interieur' ? choixPendragonDuJet.champInterieur : undefined;
            if (interieur && pd?.opposition && (pd.opposition.issue === 'defaite' || pd.opposition.issue === 'succes-partiel')
                && reglePendragon.passions?.includes(interieur)) {
                const caseInterieure = reglePendragon.experience?.[interieur];
                if (caseInterieure && valeurs[caseInterieure] !== true) ecrireSurLaFiche?.({ [caseInterieure]: true });
            }
            // L'Honneur contre une Obsession : la table 4.1 récrit la ligne de la fiche (p. 72).
            const obsession = interieur?.startsWith('obsession:') ? dirigesPendragon.find(x => `obsession:${x.ligne}` === interieur) : undefined;
            if (obsession && pd?.opposition) {
                const issue41 = issueDeLaTable41(pd.issue, pd.opposition.issue);
                const apres = nouvelleValeurDObsession(obsession.valeur, issue41);
                if (issue41 !== 'retenter') ecrireSurLaFiche?.(apres === null ? { [obsession.champNom]: '', [obsession.champValeur]: '' } : { [obsession.champValeur]: apres });
                setObsessionPendragon({ libelle: obsession.libelle, issue: issue41, avant: obsession.valeur, apres, ecrite: !!ecrireSurLaFiche });
            } else setObsessionPendragon(null);
            // L'Inspiration se lie au premier Attribut qui la reçoit (p. 76) ; un test de passion réussi en fait naître une.
            if (inspirationPendragon && !inspirationPendragon.attribut && inspirationDuJetPendragon?.attribut) {
                ecrireSurLaFiche?.({ [CLE_INSPIRATION]: inspirationDuJetPendragon });
                setLierInspirationPendragon(false);
            }
            const nee = pd && !decisionPassionPendragon && !gloirePendragon && !auMouvementPendragon
                ? inspirationNee(pd.issue, jet.composantes[0]?.champ, nomPendragon(jet.composantes[0]?.champ ?? ''), reglePendragon,
                    pd.opposition && pd.opposition.genre !== 'fixe' ? pd.opposition.issue : undefined) : null;
            const suivi = lireSuiviPassions(valeurs);
            if (pd && suivi && invoquePassion && champPendragon) {
                invocationsLocalesPendragon.current.add(cleInvocation);
                const apres = consommerInvocation(suivi, champPendragon);
                if (pd.issue === 'echec') apres.crise = { passion: champPendragon, valeur: Number(valeurs[champPendragon]) || 0, modificateur: 0 };
                ecrireSurLaFiche?.({ [CLE_SUIVI_PASSIONS_PENDRAGON]: apres, ...(nee ? { [CLE_INSPIRATION]: nee } : {}),
                    ...(pd.issue === 'echec-critique' ? { [champPendragon]: Math.max(0, (Number(valeurs[champPendragon]) || 0) - 1) } : {}) });
            } else if (nee) ecrireSurLaFiche?.({ [CLE_INSPIRATION]: nee });
            setInspirationNeePendragon(nee);
            const naissance = pd && !gloirePendragon && !auMouvementPendragon ? naissancePossible(jet.composantes[0]?.champ, pd.issue, template.sections) : null;
            setNaissancePendragon(naissance ? {
                possible: naissance,
                ...(naissance.aTester ? {
                    nom: nomPendragon(naissance.aTester),
                    valeur: Math.trunc(Number(valeurs[naissance.aTester]) || 0) + modificateurDirige(dirigeActifPendragon, naissance.aTester),
                } : {}),
            } : null);
            const aTester = pd && !gloirePendragon && !auMouvementPendragon ? traitOpposeATester(pd, jet.composantes[0]?.champ, reglePendragon, interieur) : null;
            if (aTester) {
                // Face à la cible d'un trait dirigé, le trait opposé baisse ou monte d'autant (p. 71).
                const second = lancerPendragon(Math.trunc(Number(valeurs[aTester.oppose]) || 0) + modificateurDirige(dirigeActifPendragon, aTester.oppose)
                    + modificateurDInspiration(inspirationDuJetPendragon, aTester.oppose, reglePendragon), () => DiceEngine.roll(20));
                const suite = issueDuSecondTest(second.pendragon.issue, aTester.perdant, aTester.oppose);
                const caseDuSecond = suite.coche ? reglePendragon.experience?.[suite.coche] : undefined;
                const dejaLa = !!caseDuSecond && valeurs[caseDuSecond] === true;
                if (caseDuSecond && !dejaLa) ecrireSurLaFiche?.({ [caseDuSecond]: true });
                setSecondTestPendragon({
                    cause: aTester.cause, perdant: nomPendragon(aTester.perdant), oppose: nomPendragon(aTester.oppose),
                    jet: second, suite, ...(suite.coche ? { coche: nomPendragon(suite.coche) } : {}),
                    caseEcrite: !!caseDuSecond && !!ecrireSurLaFiche, dejaCochee: dejaLa,
                });
                redire(`Second test : ${nomPendragon(aTester.oppose)}`, second);
            } else setSecondTestPendragon(null);
        }
        if (regleDune && desDuTestDune) {
            setDuneDuLancer(d => ({ des: desDuTestDune, choix: choixDuneValide, difficulte: jet.reussitesRequises,
                bilan: bilanDune(res.successes ?? 0, jet.reussitesRequises, choixDune.bonus), principe: principeDune, compte: (d?.compte ?? 0) + 1 }));
            const delta = (choixDune.contradiction !== 'aucune' ? 1 : 0) - (choixDuneValide.unAutomatique ? 1 : 0);
            if (delta && ecrireSurLaFiche) ecrireDune({ [regleDune.determination]: entierDune(determinationDune + delta, 0, 3),
                [CLE_DUNE]: noterDune({ ...suiviDune, determinationDansLaScene: true }, `Détermination : ${delta > 0 ? '+' : ''}${delta}`) });
            setChoixDune(c => ({ ...c, unAutomatique: false, contradiction: 'aucune' }));
        }
        if (regleStarTrek && desStarTrek) {
            setStarTrekDuLancer(d => ({ des: desStarTrek, complication: complicationStarTrek, difficulte: jet.reussitesRequises, choix: choixStarTrek, compte: (d?.compte ?? 0) + 1 }));
            // L'Occasion parfaite se paie d'un point de Détermination (p. 262) ; le deuxième assistant et les suivants, d'un point d'Impulsion ou de Menace (p. 255).
            if (choixStarTrek.occasionParfaite && regleStarTrek.determination) {
                ecrireStarTrek({ [regleStarTrek.determination]: Math.max(0, determinationStarTrek - 1) });
                dits.push(`Occasion parfaite : Détermination ${determinationStarTrek} → ${Math.max(0, determinationStarTrek - 1)}`);
            }
            const coutAide = coutDesAssistants(choixStarTrek.assistants.length);
            if (coutAide > 0 && monnaie && jet.cout.ressource) dits.push(...mouvoir(jet.cout.ressource, -coutAide, `${enTete}, assistants au-delà du premier`).avertissements, `${coutAide} pour les assistants`);
            setChoixStarTrek(c => ({ ...c, occasionParfaite: false }));
        }
        if (regleBarbarians) {
            const reglage = [
                choixBarbarians.difficulte !== 0 ? `difficulté ${choixBarbarians.difficulte > 0 ? '+' : ''}${choixBarbarians.difficulte}` : '',
                choixBarbarians.opposition ? `${choixBarbarians.reaction ? 'Initiative' : 'Défense'} adverse ${choixBarbarians.opposition}` : '',
                choixBarbarians.autre ? `autre ${choixBarbarians.autre > 0 ? '+' : ''}${choixBarbarians.autre}` : '',
                soldeBarbarians > 0 ? `${soldeBarbarians} dé${soldeBarbarians > 1 ? 's' : ''} de bonus` : soldeBarbarians < 0 ? `${-soldeBarbarians} dé${soldeBarbarians < -1 ? 's' : ''} de malus` : '',
            ].filter(Boolean).join(', ');
            setBarbariansDuLancer(d => ({
                solde: soldeBarbarians, modificateurs: modificateursBarbarians, reaction: choixBarbarians.reaction,
                titre: `${choixBarbarians.reaction ? 'Réaction : ' : ''}${jet.composantes.map(c => c.label).join(' + ')}${reglage ? ` · ${reglage}` : ''}`,
                compte: (d?.compte ?? 0) + 1, pointAccorde: false,
            }));
        }
        if (regleArkeos) {
            const bonus = [choixArkeos.atout ? 'Atout' : '', choixArkeos.ressource ? `Ressource +${choixArkeos.ressource}` : '',
                choixArkeos.fetiche ? 'fétiche' : '', choixArkeos.vecu ? `Vécu +${choixArkeos.vecu}` : '', choixArkeos.souvenir ? 'Souvenir' : '',
                choixArkeos.autre ? `autre ${choixArkeos.autre > 0 ? '+' : ''}${choixArkeos.autre}` : ''].filter(Boolean).join(', ');
            const titreArkeos = `${jet.composantes.map(c => c.label).join(' + ')} · mise ${choixArkeos.mise}${bonus ? `, ${bonus}` : ''}`;
            setArkeosDuLancer(d => ({ titre: titreArkeos, compte: (d?.compte ?? 0) + 1, encaissees: false }));
            /*
              Le Souvenir utile prend son point d'Intrigue au moment où l'on mise (18/12/2026, David : « fais la
              suite », dont « souvenir ») : 1 point de la jauge des héros, défaussé (p. 26, 50). Par `mouvoir`,
              donc par la tablette quand c'est le joueur qui mise. La case se décoche : elle vaut pour une action.
            */
            if (choixArkeos.souvenir) {
                if (regleArkeos.intrigue && monnaie) {
                    dits.push(...mouvoir(regleArkeos.intrigue, -1, `${titreArkeos} : Souvenir utile`).avertissements,
                        `−1 ${nomDe(regleArkeos.intrigue)} (Souvenir utile)`);
                }
                setChoixArkeos(c => ({ ...c, souvenir: false }));
            }
        }
        if (regleTraveller) {
            const nom = DIFFICULTES_DE_TRAVELLER.find(d => d.cible === choixTraveller.difficulte)?.label;
            const reglage = [
                nom ? `${nom} (${cibleDeTraveller(choixTraveller)}+)` : `${cibleDeTraveller(choixTraveller)}+`,
                choixTraveller.pouceOuSort > 0 ? 'Coup de pouce' : choixTraveller.pouceOuSort < 0 ? 'Coup du sort' : '',
                choixTraveller.duree < 0 ? 'plus vite' : choixTraveller.duree > 0 ? 'plus lentement' : '',
                choixTraveller.tachesSupplementaires ? `${choixTraveller.tachesSupplementaires} action${choixTraveller.tachesSupplementaires > 1 ? 's' : ''} de plus` : '',
                choixTraveller.chaine ? `chaîne ${choixTraveller.chaine > 0 ? '+' : ''}${choixTraveller.chaine}` : '',
                choixTraveller.autre ? `MD ${choixTraveller.autre > 0 ? '+' : ''}${choixTraveller.autre}` : '',
            ].filter(Boolean).join(', ');
            setTravellerDuLancer(d => ({ titre: `${jet.composantes.map(c => c.label).join(' + ')} · ${reglage}`, compte: (d?.compte ?? 0) + 1, competence: choix.competence }));
            // Une chaîne de tâches ne vaut que pour le test suivant : elle se vide après le lancer (p. 63).
            if (choixTraveller.chaine) setChoixTraveller(c => ({ ...c, chaine: 0 }));
        }
        /*
          Pénombre (22/11/2026) : les jetons de la constitution de la réserve se dépensent au
          lancer — atouts en plus, D20 merveilleux, action collégiale, effet magique (p. 29, 31).
          Les réglages d'une seule action se décochent ; la difficulté et le payeur restent.
        */
        if (reglePenombre && jet.penombre) {
            const r = jet.penombre;
            if (r.cout > 0) {
                const motif = `${r.titre} : ${r.detailDuCout.join(', ')}`;
                if (r.payeur === 'collegiale' && reglePenombre.reserveCollegiale) {
                    dits.push(...mouvoir(reglePenombre.reserveCollegiale, -r.cout, motif).avertissements,
                        `${r.cout} jeton${r.cout > 1 ? 's' : ''} collégia${r.cout > 1 ? 'ux' : 'l'} dépensé${r.cout > 1 ? 's' : ''}`);
                } else if (consciencePenombre) {
                    const apres = depenserDesJetons(consciencePenombre, r.cout);
                    if (apres) {
                        ecrireLaConsciencePenombre(apres);
                        dits.push(`Conscience : ${consciencePenombre.actifs} → ${apres.actifs} jeton${apres.actifs > 1 ? 's' : ''} actif${apres.actifs > 1 ? 's' : ''} (${r.detailDuCout.join(', ')})`);
                    }
                }
            }
            setPenombreDuLancer(d => ({ titre: r.titre, compte: (d?.compte ?? 0) + 1, payeur: r.payeur, faits: {} }));
            setChoixPenombre(c => ({ ...c, atoutsEnPlus: [], merveilles: false, collegiale: false, magie: null, succesEnPlus: 0, avantages: 0, desavantages: 0 }));
        }
        let oppositionADire: { titre: string; res: RollResult } | null = null;
        if (regleArgyropee) {
            const titre = titreArgyropee();
            setArgyropeeDuLancer(d => ({ titre, compte: (d?.compte ?? 0) + 1 }));
            // La Faveur divine se dit avant le jet et vaut pour un seul dé : la prière est comptée, la case se décoche (p. 81).
            if (faveurArgyropee && faveurDuPilote) {
                ecrireArgyropee({ [faveurDuPilote.prieres]: Math.max(0, nombreArgyropee(faveurDuPilote.prieres)) + 1 });
                setChoixArgyropee(c => ({ ...c, faveur: false }));
            }
            /*
              Le test en opposition (p. 46) : l'adversaire teste en même temps la même
              compétence ; chaque lancer est une manche, jusqu'à 5 succès. Une opposition
              finie, ou un autre adversaire, recommence le compte. Un PNJ tire le d6 de sa
              compétence à chaque manche (p. 185).
            */
            if (choixArgyropee.opposition) {
                const adversaire = lancerLAdversaire(choixArgyropee.adversaire, () => DiceEngine.roll(10),
                    choixArgyropee.adversairePnj ? { privilegiee: choixArgyropee.adversairePrivilegiee, d6: () => DiceEngine.roll(6) } : undefined);
                const cle = `${entierDArgyropee(choixArgyropee.adversaire)}|${choixArgyropee.adversairePnj}|${choixArgyropee.adversairePrivilegiee}`;
                const precedentes = bilanOppositionArgyropee?.issue || adversaireArgyropee.current !== cle ? [] : oppositionArgyropee;
                adversaireArgyropee.current = cle;
                const manches = [...precedentes, { joueur: res as JetDArgyropee, adversaire }];
                setOppositionArgyropee(manches);
                const b = bilanDeLOpposition(manches);
                oppositionADire = { titre: `${titre} · opposition`, res: { total: adversaire.total, modifier: 0, rolls: adversaire.rolls,
                    totalDisplay: `Adversaire : ${adversaire.totalDisplay} — succès ${b.joueur} contre ${b.adversaire}`
                        + (b.issue === 'joueur' ? ', le personnage l’emporte' : b.issue === 'adversaire' ? ', l’adversaire l’emporte'
                            : b.issue === 'egalite' ? ', égalité : pas d’accord' : '') } };
            } else if (oppositionArgyropee.length) {
                setOppositionArgyropee([]);
            }
        }
        if (regleCoc && prepCoc) {
            const reglage = [
                `${attaqueCoc ? 'DEF' : 'difficulté'} ${prepCoc.difficulte}`,
                ...prepCoc.modificateurs.map(m => `${m.label} ${m.valeur > 0 ? '+' : '−'}${Math.abs(m.valeur)}`),
                prepCoc.solde > 0 ? 'dé bonus' : prepCoc.solde < 0 ? 'dé malus' : '',
                choixCoc.facon === 'temps' ? 'pris son temps' : '',
            ].filter(Boolean).join(', ');
            setCocDuLancer(d => ({
                prep: prepCoc, attaque: attaqueCoc, compte: (d?.compte ?? 0) + 1, echelonGagne: false, champ: champCoc, valeurs: { ...valeursCoc },
                titre: `${nomCoc} · ${reglage}`,
            }));
            // Prendre son temps et le mode rapide valent pour UN test.
            if (choixCoc.facon !== 'lancer' || choixCoc.capacites?.length) setChoixCoc(c => ({ ...c, facon: 'lancer', capacites: [] }));
        }
        // DEG-A1 : en combat, le jet dépense une action du round ; l'Égo était payé à l'initiative.
        if (regleDegenesis && etatDegenesis && combattantDegenesis && actionDuRoundDegenesis) {
            useRoundDeDegenesisStore.getState().depenser(combattantDegenesis.id);
            dits.push(`action du round${bonusDegenesis ? `, +${bonusDegenesis}D d'Égo de l'initiative` : ''}`);
        }
        // DEG-A2 : une compétence d'attaque ouvre l'attaque au résultat, jusqu'aux dégâts nets.
        if (regleDegenesis && combatDegenesis) {
            const champs = jet.composantesDeLaReserve.map(c => c.champ);
            const competence = champs.find(ch => combatDegenesis.attaques.includes(ch));
            setAttaqueDegenesis(competence ? d => ({
                compte: (d?.compte ?? 0) + 1, arme: armeDegenesis, attaquantId: combattantDegenesis?.id,
                corpsACorps: !combatDegenesis.aDistance?.includes(competence),
            }) : null);
        }
        // DEG-A5 : la stimulation et le Potentiel employés se disent au journal.
        if (regleDegenesis && stimulationDuJet) dits.push(stimulationDuJet.texte);
        if (regleDegenesis && potentielDegenesis.cle) {
            const p = potentielsDegenesis.find(x => x.cle === potentielDegenesis.cle);
            dits.push(`Potentiel ${p?.libelle ?? ''}${desDuPotentiel ? ` : ${desDuPotentiel > 0 ? '+' : ''}${desDuPotentiel}D` : ''}`);
            setPotentielDegenesis({ cle: '', des: 0 });
        }
        // DEG-A4 : l'aide reçue et le report sont pris une fois ; l'aide donnée part à l'aidé (p. 20-21).
        if (liesDegenesis && personnageId) {
            const store = useJetsLiesDeDegenesisStore.getState();
            if (desDAideDegenesis > 0) { store.prendreLesAides(personnageId); dits.push(`+${desDAideDegenesis}D d'aide`); }
            if (reportDegenesis > 0) store.prendreLeReport(personnageId);
            const aide = aidablesDegenesis.find(a => a.cle === aideVersDegenesis);
            const jetLance = (res as JetDeDegenesis).degenesis ? res as JetDeDegenesis : undefined;
            if (aide && jetLance) {
                const des = desDeLAide(jetLance);
                const id = des > 0 ? store.donnerUneAide({ pour: aide.cle, pourNom: aide.nom, de: nomDegenesis, des }) : undefined;
                dits.push(des > 0 ? `aide : +${des}D pour ${aide.nom}` : `aide à ${aide.nom} sans effet`);
                setLiensDegenesis({ aide: { id, pourNom: aide.nom, des } });
                setAideVersDegenesis('');
            } else setLiensDegenesis({});
            setPrendreLesAidesDegenesis(true);
            setPrendreLeReportDegenesis(true);
        }
        // L'Égo dépensé quitte la fiche et ne sert qu'à la première action du round (p. 100).
        if (!etatDegenesis && regleDegenesis?.ego && jet.degenesis?.ego && egoDegenesis !== undefined) {
            ecrireSurLaFiche?.({ [regleDegenesis.ego]: Math.max(0, egoDegenesis - jet.degenesis.ego) });
            dits.push(`Égo : ${egoDegenesis} → ${Math.max(0, egoDegenesis - jet.degenesis.ego)}`);
            setChoixDegenesis(c => ({ ...c, ego: 0 }));
        }
        // Shadowrun : l'avantage payé quitte la fiche, la complication critique ou le désastre y rapportent (p. 77).
        const shadowrunDuJet = (res as JetDeShadowrun).shadowrun;
        if (shadowrunDuJet) setSuiteShadowrun({ id: crypto.randomUUID(), drain: choixShadowrun.magie && !!choixShadowrun.drain,
            matrice: choixShadowrun.matrice ? { ...choixShadowrun.matrice } : undefined,
            mode: regleShadowrun?.matrice ? lireMatriceShadowrun(regleShadowrun.matrice, valeurs).mode : undefined,
            complication: shadowrunDuJet.complication, reussi: shadowrunDuJet.reussi,
            ...(choixShadowrun.planification ? { preparation: { succes: shadowrunDuJet.succes, tempsLimite: !!choixShadowrun.tempsLimite } } : {}) });
        if (regleShadowrun?.anarchy && shadowrunDuJet && anarchyShadowrun !== undefined) {
            const paye = jet.shadowrun?.sources.includes("point d'Anarchy") ? 1 : 0;
            const apres = Math.max(0, anarchyShadowrun - paye + shadowrunDuJet.anarchyGagnee);
            setAnarchyApres(apres);
            if (apres !== anarchyShadowrun) {
                ecrireSurLaFiche?.({ [regleShadowrun.anarchy]: apres });
                dits.push(`Anarchy : ${anarchyShadowrun} → ${apres}${paye ? ' (avantage payé)' : ''}`
                    + (shadowrunDuJet.anarchyGagnee ? ` (+${shadowrunDuJet.anarchyGagnee}, ${shadowrunDuJet.complication === 'desastre' ? 'désastre' : 'complication critique'})` : ''));
            }
            if (paye) { signalerUtilisationShadowrun(crypto.randomUUID()); setChoixShadowrun(c => ({ ...c, anarchyPourAvantage: false })); }
        }
        /*
          Warhammer (T5, 30/12/2026) : le dé d'un adversaire part avec celui du personnage. Celui d'un
          autre personnage de joueur attend David, qui le lance ou le saisit (décision Q4).
        */
        let oppositionWarhammer = '', colereWarhammer = '', sortADire = '';
        if (regleWarhammer && jet.warhammer) {
            const calcul = jet.warhammer;
            const adverse = !pourLesJoueurs && adversaireWarhammer.cle
                ? adversairesDeWarhammer(personnageId).find(a => a.cle === adversaireWarhammer.cle) : undefined;
            const second = pourLesJoueurs ? null : campDeLAdversaire(regleWarhammer, adversaireWarhammer, adverse, template.sections,
                armeDeLAdversaire(regleWarhammer, adversaireWarhammer, adverse, regleDuCoupWarhammer, natureWarhammer).arme);
            const premier = { nom: nomDuLanceurWarhammer, test: jet.composantes.map(nomAuSeuil).join(' + '), score: calcul.score, valeur: calcul.valeur,
                ...(bonusDRWarhammer ? { bonusDR: bonusDRWarhammer } : {}), ...(armeWarhammer ? { arme: armeWarhammer } : {}),
                ...(sortWarhammer?.tenue ? { tenue: sortWarhammer.tenue } : {}) };
            const deDuSecond = second && !adverse?.pj ? DiceEngine.roll(100) : null;
            // Le coup (T6) : l'un des deux Tests en porte un, et une cible est nommée.
            const natureAdverse = second && adversaireWarhammer.champ ? natureDuTest(regleWarhammer, adversaireWarhammer.champ, adverse?.valeurs ?? {}) : null;
            const nature = natureDuTest(regleWarhammer, calcul.champ, valeurs);
            // T14 : la Force de la monture en Charge, ou la monture à la place de son cavalier.
            const auCombat = (camp: Omit<CampDuCoup, 'test'>, attaque: boolean) => (attaque
                ? (chargeMontee && regleDuCoupWarhammer ? enChargeMontee(camp, regleDuCoupWarhammer, forceDeLaMonture!) : camp)
                : (viseAuPlateau?.warhammer?.monture && viseeWarhammer === 'monture' ? laMontureEnCible(camp, regleDuCoupWarhammer) : camp));
            const coup = !pourLesJoueurs && adversaireWarhammer.cle && (nature || natureAdverse) ? {
                premier: auCombat({ nom: premier.nom, valeurs, nature, ...(combattantWarhammer ? { combattant: combattantWarhammer.id } : {}) }, !!nature),
                second: auCombat({ nom: adverse?.nom ?? 'Adversaire', valeurs: adverse?.valeurs ?? {}, nature: natureAdverse, ...(adverse?.combattant ? { combattant: adverse.combattant } : {}) }, !nature),
                applique: false, ...(chargeMontee ? { chargeMontee } : {}), ...(empoignadeDeclaree ? { empoignade: true } : {}),
            } : undefined;
            const empoignade = forceContreForce && second && combattantWarhammer && empoigneurWarhammer
                ? { lanceur: combattantWarhammer.id, autre: empoigneurWarhammer.id, applique: false } : undefined;
            setDeSaisiWarhammer('');
            setDrSaisiWarhammer(0);
            setWarhammerDuLancer(d => ({ calcul, premier, lanceur: personnageId, ...(adverse ? { adverse: adverse.cle } : {}), ...(second ? { second } : {}), deDuSecond, ...(coup ? { coup } : {}), ...(empoignade ? { empoignade } : {}), ...(priereWarhammer ? { priere: priereWarhammer } : {}), ...(sortWarhammer ? { sort: sortWarhammer } : {}), compte: (d?.compte ?? 0) + 1 }));
            if (sortWarhammer) {
                const lance = { ...premier, de: res.total };
                const garde = garderLaFocalisation(sortWarhammer, lance, false);
                if (Object.keys(garde).length) ecrireSurLaFiche?.(garde);
                sortADire = second && deDuSecond === null ? '' : direLeSortLance(sortWarhammer, lance, second && deDuSecond !== null ? { ...second, de: deDuSecond } : undefined);
                // Le composant part avec le Sort (p. 236) : le suivant en demande un autre.
                if (sortWarhammer.composant) setReglageDuSort(r => ({ ...r, composant: false }));
            }
            if (priereWarhammer) colereWarhammer = colereAAnnoncer(priereWarhammer, { ...premier, de: res.total });
            if (second && deDuSecond !== null) {
                oppositionWarhammer = opposerWarhammer({ ...premier, de: res.total }, { ...second, de: deDuSecond }, regleWarhammer.options).texte;
            }
        }
        if (regleRuneQuest && jet.runequest) {
            const calcul = jet.runequest;
            setRuneQuestDuLancer(d => ({ calcul, compte: (d?.compte ?? 0) + 1 }));
            // L'augmentation et la nouvelle tentative valent pour UN jet (p. 142, 144).
            setChoixRuneQuest(c => ({ ...c, augmentation: 0, nouvelleTentative: false }));
        }
        if (regleSymbaroum) {
            const retenu = jet.composantes[0]?.champ;
            const dejaRelance = relanceSymbaroum.current;
            setSymbaroumDuLancer(d => ({
                nature: retenu && retenu === regleSymbaroum.defense ? 'defense' : natureSymbaroum,
                avantage: !!jet.modificationDuSeuil?.avantage,
                compte: (d?.compte ?? 0) + 1,
                dejaRelance,
            }));
            relanceSymbaroum.current = false;
        }
        if (descripteur.cthulhuHack && !pourLesJoueurs && ecrireSurLaFiche && jet.composantes[0]) {
            const suivi=memoriserTestCH(valeursCH,{id:crypto.randomUUID(),champ:jet.composantes[0].champ,genre:'sauvegarde',seuil:jet.seuil,modificateur:modificateurCH,desavantagePresent:!!effetCH?.desavantage||modificateur==='desavantage',reussi:res.tagSuccess===true});
            ecrireCH({[CLE_CTHULHU_HACK]:suivi[CLE_CTHULHU_HACK]});
        }

        /*
          **Le panneau de fiche ne traverse pas le registre des dés**, donc il
          consigne lui-même. Ses jets n'apparaissaient ni dans l'historique du
          pupitre, ni au journal : le seul moment où ils laissaient une trace
          était quand ils dépensaient une ressource, et c'est le MOUVEMENT de
          réserve qui était consigné, pas le jet.

          Le brancher sur `setLastRoll` l'aurait aussi projeté sur le Hub des
          joueurs — un changement de comportement que ce chantier n'a pas à
          faire. On appelle donc le même décideur, par l'autre porte.
        */
        const titreDuJet = (jet.garde
            ? [
                // Le Potentiel se nomme par son champ : « Physique 5 », pas « Potentiel 5 ».
                `${jet.composantesDeLaReserve.map(c => template.sections.flatMap(sec => sec.fields).find(f => f.id === c.champ)?.label ?? c.label).join(' + ')} ${jet.nombreDeDes}`,
                jet.garde.niveau > 0 ? `${jet.garde.competence?.label ?? 'Compétence'} ${jet.garde.niveau}` : 'sans compétence',
                ...(jet.garde.specialisation ? [jet.garde.specialisation.label] : []),
            ].join(' · ')
            // COC : le champ ou l'arme retenus, et non « Caractéristique ou attaque ».
            : regleCoc && nomCoc
            ? [nomCoc, ...capacitesDisponiblesCoc(regleCoc, valeursCoc, champCoc).filter(c => choixCoc.capacites?.includes(c.cle))
                .map(c => `${c.nom} (p. ${c.page}, ${c.deBonus ? 'dé bonus' : `+${c.bonus}`}, coût 0, ce test)`)].join(' · ')
            : regleArgyropee && jet.composantes.length > 0
            ? titreArgyropee()
            // Pénombre : « Âme D8 + Je connais mon métier 2 · effet magique 3 ».
            : jet.penombre
            ? jet.penombre.titre
            // Pendragon 2.2.0 : le test de Gloire n'a pas d'Attribut (p. 34).
            : gloirePendragon
            ? `Test de Gloire (${valeurDeGloire})`
            : auMouvementPendragon
            ? titreAuMouvementPendragon
            : titreDuJetPendragon
            ? titreDuJetPendragon
            // Warhammer : une seule composante, « Test ». Le journal dit laquelle : « Athlétisme ».
            : regleWarhammer && jet.composantes.length > 0
            ? jet.composantes.map(nomAuSeuil).join(' + ')
            : jet.composantes.length > 0
            ? jet.composantes.map(c => c.label).join(' + ')
            // Shadowrun : « Armes à distance + Agilité (11 dés, 7 de risque) », la compétence par son libellé.
            : jet.shadowrun
            ? `${jet.composantesDeLaReserve.map(c => {
                const f = template.sections.flatMap(sec => sec.fields).find(x => x.id === c.champ);
                return (f?.libelleSur && String(valeurs[f.libelleSur] ?? '').trim()) || f?.label || c.label;
            }).join(' + ')} (${jet.shadowrun.des} dés, ${jet.shadowrun.alternatif ? `${jet.shadowrun.speciaux} spéciaux` : `${jet.shadowrun.risque} de risque`}${jet.shadowrun.rr ? `, RR ${jet.shadowrun.rr}` : ''})`
            // Vampire : « Dextérité + Mêlée (5 dés, dont 2 de Soif) », une discipline par son nom.
            : jet.vampire
            ? `${jet.composantesDeLaReserve.map(c => {
                const f = template.sections.flatMap(sec => sec.fields).find(x => x.id === c.champ);
                // Le libellé du menu : « Mêlée — Couteaux », « Célérité » (`libelleDuChampPropose`).
                return f ? libelleDuChampPropose(f, valeurs) : c.label;
            }).join(' + ')}${jet.vampire.specialite ? ' (spécialité)' : ''} (${jet.vampire.total} dé${jet.vampire.total > 1 ? 's' : ''}${jet.vampire.desDeSoif ? `, dont ${jet.vampire.desDeSoif} de Soif` : ''})`
            // Degenesis : « Instinct + Dressage (VA 3) », les champs de la réserve par leur nom.
            : jet.degenesis
            ? `${jet.composantesDeLaReserve.map(c => template.sections.flatMap(sec => sec.fields).find(f => f.id === c.champ)?.label ?? c.label).join(' + ')} (VA ${jet.degenesis.valeur})`
            : jet.desEchelonnes.length > 0
                ? jet.desEchelonnes.map(d => `${d.label} D${d.faces}`).join(' + ')
                : `${jet.nombreDeDes}d${jet.faces}`)
            // L'opposition et le modificateur se relisent avec le jet (Symbaroum).
            + (jet.modificationDuSeuil?.opposition
                ? ` · ${jet.modificationDuSeuil.opposition.label} ${jet.modificationDuSeuil.opposition.adverse}` : '')
            + (jet.modificationDuSeuil?.situation
                ? ` · ${jet.modificationDuSeuil.situation > 0 ? '+' : '−'}${Math.abs(jet.modificationDuSeuil.situation)}` : '')
            + (jet.modificationDuSeuil?.avantage ? ` · ${jet.modificationDuSeuil.avantage.label}` : '')
            // Ce qu'on a puisé dans le groupe se relit avec le jet.
            + (engagesDuGroupe.length > 0
                ? ` · ${engagesDuGroupe.map(d => `${d.apport.label}${d.apport.stocks.length > 1 ? ` (${d.stock!.label})` : ''} ×${d.points}`).join(', ')}`
                : '');
        // Vampire : la relance par la Volonté et la Compulsion se rattachent à ce lancer.
        if (regleVampire && jet.vampire) {
            setVampireDuLancer(d => ({ titre: titreDuJet, sansSoif: jet.vampire!.sansSoif, compte: (d?.compte ?? 0) + 1 }));
            // La spécialité vaut pour une action (p. 118) : elle se décoche.
            // L'Affaiblissement réglé à la main vaut pour ce jet seul : le suivant relit la fiche (p. 126).
            setChoixVampire(c => ({ ...c, specialite: false, affaibli: undefined }));
        }
        const seconde = jet.composantesDeLaSecondeReserve[0];
        setDernierLancer({
            titre: titreDuJet + (modificateur !== 'aucun' ? ` · ${libellesDuTirage[modificateur]}` : ''),
            choix: { ...choix },
            seconde: seconde ? { champ: seconde.champ, label: seconde.label } : undefined,
        });
        /*
          ⛔ **Sur la tablette, le jet restait chez le joueur** (David,
          2026-09-30 : *« je voudrais que les jets des tablettes remontent vers
          GM-OS pour que je les voie et pour qu'ils soient pris en compte dans le
          journal »*). `consignerLeJet` écrivait dans le journal de la TABLETTE —
          un journal que personne ne lit. Le résultat part donc au meneur, qui
          l'inscrit à son historique et à son journal (`fiche:resultat`).
        */
        if (pourLesJoueurs && personnageId) {
            window.dispatchEvent(new CustomEvent('fiche:resultat', avecLaDemande({
                detail: {
                    characterId: personnageId,
                    titre: titreDuJet + (modificateur !== 'aucun' ? ` · ${libellesDuTirage[modificateur]}` : ''),
                    total: res.total,
                    modifier: res.modifier,
                    /* Le seuil voyage avec le total, comme le journal l'écrit ici. */
                    totalDisplay: descripteur.cible || jet.composantes.length > 0
                        ? `${res.totalDisplay} (seuil ${jet.seuil})`
                        : avecLaNevrose(res),
                    rolls: res.rolls,
                    successes: res.successes,
                    tagSuccess: res.tagSuccess,
                    degre: res.degre,
                    libelleDuDegre: res.libelleDuDegre,
                },
            })));
        } else {
            consignerIci({
                titre: titreDuJet,
                totalDisplay: avecLaNevrose(res),
                degre: res.degre,
                libelleDuDegre: res.libelleDuDegre,
                tagSuccess: res.tagSuccess,
                seuil: descripteur.cible || jet.composantes.length > 0 ? jet.seuil : undefined,
            });
        }
        // Argyropée : la manche de l'adversaire se dit APRÈS le test du personnage.
        if (oppositionADire) redire(oppositionADire.titre, oppositionADire.res);
        if (oppositionWarhammer) direLOppositionWarhammer(oppositionWarhammer);
        if (colereWarhammer) direHorsDuJet('Colère des dieux', colereWarhammer);
        if (sortADire) direHorsDuJet('Sort', sortADire);

        /**
         * « Après la résolution d'un test réussi, chaque réussite excédentaire
         * génère un point d'Impulsion ajouté à la réserve du groupe. »
         *
         * Le crédit est automatique parce que la règle l'est — `verdict` rend
         * un excédent nul sur un échec, ce qui couvre « aucune Impulsion ne
         * peut être générée si le test échoue ». Le plafond, lui, se dit :
         * gagner trois points et n'en voir arriver qu'un doit s'expliquer.
         */
        if (monnaie && jet.cout.ressource && !regleDune) {
            const excedent = verdict(res.successes ?? 0, jet.reussitesRequises).excedent;
            /*
              **Ce que la réserve peut garder entre, le reste attend sur le test**
              (lot D2, 2026-10-22). Créditer tout l'excédent sur une réserve
              pleine le détruisait aussitôt ; le livre le laisse dépenser sur le
              test, puis conserver le reliquat. Le plafond se lit après le
              paiement des dés — l'état du magasin est déjà à jour.
            */
            const etatApres = etatDe(monnaie.campaignId, monnaie.ressourcesDeTable);
            const plafond = reserveDuCout ? plafondDe(monnaie.ressourcesDeTable, etatApres, reserveDuCout) : undefined;
            const place = plafond === undefined ? excedent
                : Math.max(0, plafond - valeurDe(monnaie.ressourcesDeTable, etatApres, jet.cout.ressource));
            const verse = Math.min(excedent, place);
            if (verse > 0) {
                dits.push(...mouvoir(
                    jet.cout.ressource, verse,
                    `${enTete}, ${excedent} réussite${excedent > 1 ? 's' : ''} excédentaire${excedent > 1 ? 's' : ''}`,
                ).avertissements);
            }
            if (excedent > verse) {
                const n = excedent - verse;
                setImpulsionDuJet({ reste: n, enTete });
                dits.push(`${n} ${nomDe(jet.cout.ressource)} hors réserve, pleine : à dépenser sur ce test, sinon perdu${n > 1 ? 's' : ''}.`);
            }
        }

        /*
          **Ce que le jet consomme sur la fiche** (Nephilim, 2026-10-18) : les
          Materiae Primae d'une transmutation, retirées au lancer — la règle ne
          laisse pas de choix (Quintessence p. 220) —, conservées sur un critique.
        */
        // L'Œuvre au blanc consomme deux éléments (2026-10-23).
        for (const consomme of ecrireSurLaFiche ? consommationsDuJet(descripteur.consommation, choix, valeurs, res.degre) : []) {
            if (!consomme.conservee) ecrireSurLaFiche?.({ [consomme.champ]: consomme.apres });
            dits.push(direLaConsommation(consomme));
        }

        // L'Avantage tactique ajoute aux dégâts : le jet ne les lance pas, il le rappelle (S3).
        const avantage = jet.modificationDuSeuil?.avantage;
        if (avantage?.degats) dits.push(`${avantage.label} : +${avantage.degats.toUpperCase()} aux dégâts.`);

        if ('garde' in res) setGardeAuJournal((res as JetGarde).garde.gardes.join(','));
        setGardeDuLancer(jet.garde ? { atteintes: jet.garde.atteintes, depassement: jet.garde.depassement } : null);
        setEnqueteNotee(null);
        setAttaqueInfligee(null);
        setNevroseNotee(null);
        setMouvements(dits);
    };

    /**
     * Complète le dernier test de Torg et le redit — au journal, ou au meneur
     * depuis la tablette, comme un jet neuf : c'est le résultat qui compte.
     */
    const completerTorg = (geste: 'relance' | 'possibilite' | 'action' | 'unDePlus') => {
        if (!testDeTorg) return;
        const { des, options, niveau, difficulte: nd, entraine: ok, titre } = testDeTorg;
        if (des.premier[0] === 1 || (geste === 'relance' && des.premier[0] <= (options.plageCritique ?? 1))) return;
        const de = () => DiceEngine.roll(20);
        const suivants: DesDeTorg = geste === 'relance'
            ? { ...des, premier: lancerUneChaine(de, ok), relance: true }
            : geste === 'possibilite'
                ? { ...des, possibilite: lancerLaPossibilite(de, ok) }
                : geste === 'action'
                    ? { ...des, possibiliteDeLAction: lancerLaPossibilite(de, ok) }
                    : { ...des, unDePlus: lancerUneChaine(de, ok) };
        const res = DiceEngine.resultatDeTorg(niveau, nd, suivants, options);
        setTestDeTorg({ ...testDeTorg, des: suivants });
        setResultat(res);

        const nomDuGeste = geste === 'relance' ? 'compétence favorisée' : geste === 'possibilite' ? 'Possibilité'
            : geste === 'action' ? 'Loi de l’Action' : 'Un de plus !';
        if ((geste === 'possibilite' || geste === 'action') && descripteur.torg?.possibilites) {
            const champ = descripteur.torg.possibilites;
            const reste = possibilitesRestantes - 1;
            setForcage(f => ({ ...f, ecrits: { ...f.ecrits, [champ]: reste } }));
            ecrireSurLaFiche?.({ [champ]: reste });
            setMouvements(m => [...m, `Possibilités −1 → ${reste}${geste === 'action' ? ' (Loi de l’Action : la meilleure des deux compte)' : ''}`]);
        }
        if (pourLesJoueurs && personnageId) {
            window.dispatchEvent(new CustomEvent('fiche:resultat', avecLaDemande({
                detail: {
                    characterId: personnageId, titre: `${titre} · ${nomDuGeste}`, total: res.total, modifier: res.modifier,
                    totalDisplay: res.totalDisplay, rolls: res.rolls, successes: res.successes, tagSuccess: res.tagSuccess, degre: res.degre,
                },
            })));
        } else {
            consignerIci({ titre: `${titre} · ${nomDuGeste}`, totalDisplay: res.totalDisplay, degre: res.degre, tagSuccess: res.tagSuccess });
        }
    };
    const torgCritique = resultat?.degre === 'echec-total';

    /**
     * **Relancer en Shadowrun** (p. 77) : un point d'Anarchy, tous les dés relancés avec le
     * même nombre de dés de risque et le même (dés)avantage ; la complication du premier jet
     * reste, et un jet sans complication n'en gagne pas.
     */
    const relancerShadowrun = () => {
        const premier = (resultat as JetDeShadowrun | null)?.shadowrun;
        const avant = anarchyApres ?? anarchyShadowrun;
        if (!premier || !regleShadowrun?.anarchy || avant === undefined || avant < 1) return;
        const res = lancerShadowrun(
            { des: premier.normaux.length + premier.risque.length, risque: premier.risque.length, speciaux: premier.speciaux.length,
                valeurDuSucces: premier.valeurDuSucces, rr: premier.rr as 0 | 1 | 2 | 3, annules: premier.annules },
            premier.seuil, () => DiceEngine.roll(6), premier.complication, premier.opposition,
        );
        setResultat(res);
        setSuiteShadowrun(s => s ? { ...s, reussi: res.shadowrun.reussi, ...(s.preparation ? { preparation: { ...s.preparation, succes: res.shadowrun.succes } } : {}) } : s);
        setAnarchyApres(avant - 1);
        ecrireSurLaFiche?.({ [regleShadowrun.anarchy]: avant - 1 });
        signalerUtilisationShadowrun(crypto.randomUUID());
        setMouvements(m => [...m, `Relance : Anarchy ${avant} → ${avant - 1}`]);
        redire(`${dernierLancer?.titre ?? 'Test'} · relance`, res);
    };

    const appliquerSuiteShadowrun = () => {
        if (!suiteShadowrun || suiteShadowrun.appliquee || !regleShadowrun || !ecrireSurLaFiche) return;
        let maj: Record<string, unknown> = {};
        if (suiteShadowrun.drain && regleShadowrun.suivi)
            maj = appliquerDrainShadowrun(regleShadowrun.suivi, valeurs, suiteShadowrun.complication, `drain-${suiteShadowrun.id}`);
        if (suiteShadowrun.matrice && regleShadowrun.matrice) {
            const m = lireMatriceShadowrun(regleShadowrun.matrice, valeurs);
            const apres = consequenceMatriceShadowrun(m, suiteShadowrun.matrice, suiteShadowrun.complication, suiteShadowrun.reussi, suiteShadowrun.id);
            maj = { ...maj, ...ecrireMatriceShadowrun(regleShadowrun.matrice, apres) };
            // Le choc d'éjection appartient au personnage ; les dommages de l'appareil restent séparés.
            const ejection = effetsModeShadowrun(suiteShadowrun.mode ?? m.mode).ejection;
            if (suiteShadowrun.complication === 'desastre' && ejection && regleShadowrun.suivi) {
                const r = regleShadowrun.suivi;
                const fiche = { ...valeurs, ...maj };
                const s = ajouterBlessureShadowrun(r, fiche, ejection, 'mental', `ejection-${suiteShadowrun.id}`);
                maj = { ...maj, ...ecrireSuiviShadowrun(r, s, false), ...(r.sante ? { [r.sante]: positionShadowrun(r, s, fiche) } : {}) };
            }
        }
        ecrireSurLaFiche(maj);
        setSuiteShadowrun(s => s ? { ...s, appliquee: true } : s);
        redire('Shadowrun · conséquences confirmées', { total: 0, rolls: [], modifier: 0,
            totalDisplay: `Drain / Matrice : conséquences ${suiteShadowrun.complication} confirmées une seule fois.` });
    };

    /**
     * **L'Annulation des dommages** : une Possibilité, un test de Réalité
     * (attribut + compétence) contre ND 10, et ce qu'il annule de l'attaque en
     * cours. Le résultat se dit ; les cases se décochent par « Soins », sur la
     * carte de combattant — GM-OS ne sait pas quelle part de quel coup annuler.
     */
    const annulation = torg ? descripteur.torg?.annulation : undefined;
    const annuler = () => {
        if (!annulation || !descripteur.torg?.possibilites) return;
        const niveau = niveauDuGroupe(valeurs, annulation.attribut) + niveauDuGroupe(valeurs, annulation.competence);
        const options: OptionsDeTorg = { malus: blessuresTorg, raisonDuMalus: blessuresTorg ? `Blessure${blessuresTorg > 1 ? 's' : ''}` : undefined };
        const des: DesDeTorg = { premier: lancerUneChaine(() => DiceEngine.roll(20)) };
        const res = DiceEngine.resultatDeTorg(niveau, ND_DE_L_ANNULATION, des, options);
        const effet = ceQueLAnnulationAnnule(resoudreTorg(niveau, ND_DE_L_ANNULATION, des, options), { perseverance: !!loiPerseverance });
        const ecrit: RollResult = { ...res, totalDisplay: `Annulation des dommages : ${effet} — ${res.totalDisplay}` };
        ecrireSurLaFiche?.({ [descripteur.torg.possibilites]: possibilitesTorg - 1 });
        setTestDeTorg(null);
        setResultat(ecrit);
        setMouvements([`Possibilités −1 → ${possibilitesTorg - 1}`]);
        if (pourLesJoueurs && personnageId) {
            window.dispatchEvent(new CustomEvent('fiche:resultat', avecLaDemande({
                detail: {
                    characterId: personnageId, titre: 'Annulation des dommages', total: ecrit.total, modifier: ecrit.modifier,
                    totalDisplay: ecrit.totalDisplay, rolls: ecrit.rolls, successes: ecrit.successes, tagSuccess: ecrit.tagSuccess, degre: ecrit.degre,
                },
            })));
        } else {
            consignerIci({ titre: 'Annulation des dommages', totalDisplay: ecrit.totalDisplay, degre: ecrit.degre, tagSuccess: ecrit.tagSuccess });
        }
    };

    /**
     * **Changer sa garde** (Crimes, livre p. 385) : le joueur peut garder de
     * mauvais dés pour échouer volontairement. Cliquer un dé écarté le fait
     * entrer à la place du meilleur gardé ; cliquer un dé gardé le fait sortir
     * au profit du meilleur écarté. Les 1 restent gardés d'office.
     */
    const changerLaGarde = (i: number) => {
        const g = (resultat as JetGarde | null)?.garde;
        if (!g || !resultat || g.depassement > 0) return;
        const des = resultat.rolls.map(d => Number(d.val));
        const place = Math.max(0, g.quota - des.filter(v => v === 1).length);
        if (des[i] === 1 || place === 0) return;
        const voulus = g.gardes.filter(j => des[j] !== 1);
        const ecartes = des.map((_, j) => j).filter(j => !g.gardes.includes(j) && des[j] !== 1);
        const meilleur = (js: number[]) => js.reduce((a, b) => (des[b] > des[a] ? b : a));
        const suivants = g.gardes.includes(i)
            ? (ecartes.length > 0 ? [...voulus.filter(j => j !== i), meilleur(ecartes)] : null)
            : voulus.length < place ? [...voulus, i] : [...voulus.filter(j => j !== meilleur(voulus)), i];
        if (suivants) setResultat(resoudreLaGarde(des, g.quota, g.seuil, suivants));
    };

    /** Ce que le journal lit d'un jet gardé : le bilan et ce qu'il fait à la Névrose. */
    function avecLaNevrose(res: RollResult): string {
        const g = (res as Partial<JetGarde>).garde;
        return g ? [res.totalDisplay, ...effetsSurLaNevrose(g)].join(' ') : res.totalDisplay ?? '';
    }

    /** Redit un jet complété — au journal, ou au meneur depuis la tablette. */
    /** Arkeos : les Touches subies, ou la Baraka perdue, s'écrivent sur l'Audace de la fiche (p. 53, 61). */
    const encaisserArkeos = () => {
        const jetA = resultat as JetDArkeos | null;
        if (!regleArkeos?.audace || !jetA?.arkeos || !arkeosDuLancer || arkeosDuLancer.encaissees || !audaceArkeos) return;
        const avant = audaceArkeos.reserve;
        const apres = jetA.arkeos.baraka === 'audace' ? 0 : Math.max(0, avant - jetA.arkeos.touches);
        ecrireArkeos({ [regleArkeos.audace]: apres });
        setArkeosDuLancer(d => d && { ...d, encaissees: true });
        redire(`${arkeosDuLancer.titre} · Audace`, { total: apres, modifier: 0, rolls: [], totalDisplay: `Audace ${avant} → ${apres}` });
    };
    /** Arkeos : la Baraka, à pile ou face, sur une égalité (p. 53). */
    const barakaArkeos = (gagnee: boolean) => {
        const jetA = resultat as JetDArkeos | null;
        if (!jetA?.arkeos || !arkeosDuLancer) return;
        const apres = tenterLaBaraka(jetA, gagnee);
        if (apres === jetA) return;
        setResultat(apres);
        redire(`${arkeosDuLancer.titre} · Baraka`, apres);
    };
    /** Un geste de Barbarians : il change le bilan, se paie ou se gagne en points d'héroïsme. */
    const gesteBarbarians = (geste: GesteDeBarbarians) => {
        const jetB = resultat as JetDeBarbarians | null;
        if (!regleBarbarians || !jetB?.barbarians || !barbariansDuLancer) return;
        const cout = geste === 'critique' ? 0 : 1;
        if (cout && (heroismeBarbarians === undefined || heroismeBarbarians < cout)) return;
        const apres = appliquerLeGeste(jetB, geste);
        if (apres === jetB) return;
        if (cout && regleBarbarians.heroisme) ecrireBarbarians({ [regleBarbarians.heroisme]: heroismeBarbarians! - cout });
        setResultat(apres);
        redire(`${barbariansDuLancer.titre} · ${LIBELLES_DE_BARBARIANS[apres.barbarians.bilan]}${cout ? ' (1 point d’héroïsme)' : ''}`, apres);
    };
    /**
     * **Pénombre, après le lancer** (22/11/2026) : chaque geste se paie ou s'écrit une fois.
     * Un jeton se dépense sur la conscience ou sur la réserve collégiale (p. 24) ; une perte ne
     * touche jamais la réserve collégiale (p. 24, 33).
     */
    const payerPenombre = (n: number, payeur: ChoixDePenombre['payeur'], motif: string): boolean => {
        if (n <= 0) return true;
        if (payeur === 'collegiale') {
            if (!reglePenombre?.reserveCollegiale || collegialePenombre === undefined || collegialePenombre < n) return false;
            mouvoir(reglePenombre.reserveCollegiale, -n, motif);
            return true;
        }
        const apres = consciencePenombre ? depenserDesJetons(consciencePenombre, n) : null;
        if (!apres) return false;
        ecrireLaConsciencePenombre(apres);
        return true;
    };
    const jetPenombre = (resultat as JetDePenombre | null)?.penombre ? resultat as JetDePenombre : null;
    const noterPenombre = (faits: FaitsDePenombre) => setPenombreDuLancer(d => d && { ...d, faits: { ...d.faits, ...faits } });
    /** Relancer tout ou partie des dés, pour 1 jeton ; les conséquences déjà obtenues restent (p. 31, 34). */
    const relancerPenombreAuPanneau = (rangs: number[]) => {
        if (!jetPenombre || !penombreDuLancer || rangs.length === 0) return;
        if (!payerPenombre(1, penombreDuLancer.payeur, `${penombreDuLancer.titre} : relance`)) return;
        const apres = relancerPenombre(jetPenombre, rangs, faces => DiceEngine.roll(faces));
        setResultat(apres);
        redire(`${penombreDuLancer.titre} · relance (1 jeton)`, apres);
    };
    /** La fausse note fait perdre 1 jeton, les inactifs d'abord (p. 24, 34). */
    const perdreLaFausseNotePenombre = () => {
        if (!jetPenombre || !penombreDuLancer || penombreDuLancer.faits.fausseNote || !consciencePenombre) return;
        const apres = perdreDesJetons(consciencePenombre, 1);
        ecrireLaConsciencePenombre(apres);
        noterPenombre({ fausseNote: true });
        redire(`${penombreDuLancer.titre} · fausse note`, { total: 0, modifier: 0, rolls: [], totalDisplay: `1 jeton perdu : ${consciencePenombre.restants} → ${apres.restants} (p. 34).` });
    };
    /** L'envolée réactive un jeton dépensé, conscience ou collégial (p. 34, 46) ; pas collégial pour une dissonante (p. 103). */
    const reactiverPenombre = (ou: 'conscience' | 'collegiale') => {
        if (!jetPenombre || !penombreDuLancer || penombreDuLancer.faits.envolee) return;
        if (ou === 'collegiale') {
            if (!reglePenombre?.reserveCollegiale || collegialePenombre === undefined || timbrePenombre === 'dissonant') return;
            mouvoir(reglePenombre.reserveCollegiale, 1, `${penombreDuLancer.titre} : envolée`);
        } else {
            if (!consciencePenombre || consciencePenombre.actifs >= consciencePenombre.restants) return;
            ecrireLaConsciencePenombre(reactiverUnJeton(consciencePenombre));
        }
        noterPenombre({ envolee: true });
        redire(`${penombreDuLancer.titre} · envolée`, { total: 0, modifier: 0, rolls: [], totalDisplay: `1 jeton ${ou === 'collegiale' ? 'collégial' : 'conscience'} réactivé (p. 34).` });
    };
    /** La merveille coche la partition et change peut-être le timbre (p. 36-37). */
    const appliquerLaMerveillePenombre = () => {
        if (!jetPenombre || !penombreDuLancer || penombreDuLancer.faits.merveille || !reglePenombre?.partition || !consciencePenombre) return;
        const part = reglePenombre.partition;
        const effet = appliquerLaMerveille({
            cle: valeursPenombre[part.cle] === true,
            notes: part.notes.map(n => valeursPenombre[n] === true),
            timbre: timbrePenombre,
            conscience: consciencePenombre,
        }, jetPenombre.penombre.estLaCle);
        ecrirePenombre({
            [part.cle]: effet.apres.cle,
            ...Object.fromEntries(part.notes.map((n, i) => [n, effet.apres.notes[i]])),
            ...(reglePenombre.timbre ? { [reglePenombre.timbre]: { harmonieux: 'Harmonieux', faux: 'Faux', dissonant: 'Dissonant' }[effet.apres.timbre] } : {}),
        });
        if (effet.partitionComplete) ecrireLaConsciencePenombre(effet.apres.conscience);
        noterPenombre({ merveille: true });
        // Le timbre a changé : la réserve collégiale se recompte d'elle-même chez le meneur (p. 36, 102).
        const recompte = effet.apres.timbre !== timbrePenombre
            ? recompterPenombre(effet.apres.timbre) ?? (pourLesJoueurs ? 'Le meneur recompte la réserve collégiale.' : null)
            : null;
        const texte = effet.texte.filter(l => !(recompte && l.startsWith('Le timbre a changé : recompter')));
        redire(`${penombreDuLancer.titre} · merveille`, { total: 0, modifier: 0, rolls: [], totalDisplay: [...texte, ...(recompte ? [recompte] : [])].join(' ') });
    };
    /** Les succès manquent : réussite mitigée, prolongation ou échec, au choix du Psycholune (p. 32-33). */
    const choisirLIssuePenombre = (issue: IssueDePenombre) => {
        if (!jetPenombre || !penombreDuLancer || penombreDuLancer.faits.issue || jetPenombre.penombre.reussite) return;
        const manquants = jetPenombre.penombre.manquants;
        let detail = '';
        if (issue === 'mitigee') {
            if (!payerPenombre(manquants, penombreDuLancer.payeur, `${penombreDuLancer.titre} : réussite mitigée`)) return;
            detail = `${manquants} jeton${manquants > 1 ? 's' : ''} dépensé${manquants > 1 ? 's' : ''}`;
        } else if (issue === 'prolongation') {
            if (!consciencePenombre) return;
            const apres = perdreDesJetons(consciencePenombre, manquants);
            ecrireLaConsciencePenombre(apres);
            // La difficulté de la nouvelle action est le nombre de succès manquants (p. 33).
            setChoixPenombre(c => ({ ...c, difficulte: manquants, avantages: 0, desavantages: 0 }));
            detail = `conscience ${consciencePenombre.restants} → ${apres.restants} ; nouvelle action, difficulté ${manquants}`;
        }
        const libelle = LIBELLES_DES_ISSUES[issue];
        const apres: JetDePenombre = {
            ...jetPenombre,
            tagSuccess: issue === 'mitigee',
            degre: issue === 'mitigee' ? 'reussite-normale' : 'echec-normal',
            totalDisplay: `${libelle} — ${jetPenombre.penombre.succes} succès pour une difficulté de ${jetPenombre.penombre.difficulte}${detail ? ` ; ${detail}` : ''}`,
            penombre: { ...jetPenombre.penombre, libelle },
        };
        setResultat(apres);
        noterPenombre({ issue });
        redire(`${penombreDuLancer.titre} · ${libelle.toLowerCase()}`, apres);
    };
    /** Faveur divine : 1 point d'héroïsme, tous les dés relancés, le second jet gardé (p. 58). */
    /** Maléfices : un point de Destin relance le jet, une seule fois (p. 224). */
    const relancerMaleficesAuPanneau = () => {
        const test = (resultat as JetDeMalefices | null)?.malefices;
        if (!regleMalefices?.destin || !maleficesDuLancer || !test || destinMalefices === undefined || !relancePossible(test, destinMalefices)) return;
        ecrireMalefices({ [regleMalefices.destin]: destinMalefices - 1 });
        const res = relancerMalefices(test, () => DiceEngine.roll(20));
        setResultat(res);
        setMaleficesDuLancer(d => d && { ...d, compte: d.compte + 1 });
        redire(`${maleficesDuLancer.titre} · relancé (1 point de Destin)`, res);
    };
    const faveurDivineBarbarians = () => {
        if (!regleBarbarians?.heroisme || !barbariansDuLancer || heroismeBarbarians === undefined || heroismeBarbarians < 1) return;
        ecrireBarbarians({ [regleBarbarians.heroisme]: heroismeBarbarians - 1 });
        const res = lancerBarbarians(barbariansDuLancer.solde, barbariansDuLancer.modificateurs, () => DiceEngine.roll(6), regleBarbarians.cible ?? 9);
        setResultat(res);
        setBarbariansDuLancer(d => d && { ...d, compte: d.compte + 1, pointAccorde: false });
        redire(`${barbariansDuLancer.titre} · Faveur divine (1 point d’héroïsme)`, res);
    };
    /** Le point d'héroïsme que le MJ accorde sur un échec critique, au-delà de la réserve s'il le faut (p. 57). */
    const accorderUnPointBarbarians = () => {
        if (!regleBarbarians?.heroisme || !barbariansDuLancer || barbariansDuLancer.pointAccorde || heroismeBarbarians === undefined) return;
        ecrireBarbarians({ [regleBarbarians.heroisme]: heroismeBarbarians + 1 });
        setBarbariansDuLancer(d => d && { ...d, pointAccorde: true });
        redire(`${barbariansDuLancer.titre} · échec critique`, { total: 0, modifier: 0, rolls: [], totalDisplay: `+1 point d’héroïsme accordé par le MJ → ${heroismeBarbarians + 1}` });
    };

    /** Vampire : un point de Volonté relance jusqu'à trois dés ordinaires, jamais ceux de Soif (p. 122, 205). */
    const relancerVampireAuPanneau = (rangs: number[]) => {
        const jetV = (resultat as JetDeVampire | null)?.vampire;
        if (!regleVampire || !jetV || !vampireDuLancer || relanceImpossible(jetV, vampireDuLancer.sansSoif, volonteVampire)) return;
        /*
          La dépense se note « / » sur la jauge de Volonté, sans division ; sur une jauge pleine, un
          « / » devient « X » (p. 126, relu le 17/11). Sans marques au pilote, la Volonté baisse d'un
          point, comme avant.
        */
        const marques = regleVampire.degats && regleVampire.volonte && volonteVampire !== undefined
            ? depenserUnPoint('Volonté', valeursVampire[regleVampire.degats.volonte], volonteVampire) : null;
        if (regleVampire.degats && volonteVampire !== undefined && !marques) return;
        const apres = relancerVampire(jetV, rangs, () => DiceEngine.roll(10));
        setResultat(apres);
        const paye = regleVampire.volonte && volonteVampire !== undefined;
        if (marques) ecrireVampire({ [regleVampire.degats!.volonte]: marques.marques, [regleVampire.volonte!]: marques.restante });
        else if (paye) ecrireVampire({ [regleVampire.volonte!]: volonteVampire - 1 });
        redire(`${vampireDuLancer.titre} · relance par la Volonté${marques ? ` — ${marques.texte}` : paye ? ` (${volonteVampire} → ${volonteVampire - 1})` : ''}`, apres);
    };
    /** Vampire : un test d'Exaltation régénère des « / » de Santé selon la Puissance du sang (p. 216, 218). */
    const regenererVampire = () => {
        const degats = regleVampire?.degats;
        if (!regleVampire || !degats) return;
        const avant = lireLesMarques(valeursVampire[degats.sante]);
        if (!avant.superficiels) return;
        const n = regenerationParExaltation(regleVampire.puissance ? valeursVampire[regleVampire.puissance] : 0);
        const soin = soignerVampire(avant, n, 'superficiel');
        const t = testerLExaltation(valeursVampire[regleVampire.soif], false, () => DiceEngine.roll(10));
        setExaltationVampire(t);
        ecrireVampire({ [degats.sante]: ecrireLesMarques(soin.piste), ...(t.soifApres !== t.soifAvant ? { [regleVampire.soif]: t.soifApres } : {}) });
        const texte = `${t.texte} Santé : ${soin.rendus} « / » régénéré${soin.rendus > 1 ? 's' : ''} — ${ecrireLesMarques(soin.piste) || 'aucune marque'} (p. 218).`;
        redire('Régénération', {
            total: t.reussi ? 1 : 0, modifier: 0, successes: t.reussi ? 1 : 0, tagSuccess: t.reussi, totalDisplay: texte,
            rolls: t.des.map(v => ({ val: v, sides: 10, isCritMax: v >= 6 })),
        });
    };
    /** Vampire : au début de la partie, la Volonté perd des « / » — Résolution ou Sang-froid, le plus élevé (p. 127). */
    const recuperationVampire = regleVampire?.recuperationDeVolonte?.length
        ? recuperationDeVolonte(...(regleVampire.recuperationDeVolonte.slice(0, 2).map(c => valeursVampire[c]) as [unknown, unknown])) : undefined;
    const debutDePartieVampire = () => {
        const degats = regleVampire?.degats;
        if (!degats || recuperationVampire === undefined) return;
        const soin = soignerVampire(lireLesMarques(valeursVampire[degats.volonte]), recuperationVampire, 'superficiel');
        if (!soin.rendus) return;
        ecrireVampire({ [degats.volonte]: ecrireLesMarques(soin.piste) });
        redire('Début de partie', { total: soin.rendus, modifier: 0, rolls: [],
            totalDisplay: `Volonté : ${soin.rendus} « / » effacé${soin.rendus > 1 ? 's' : ''} — ${ecrireLesMarques(soin.piste) || 'aucune marque'} (p. 127).` });
    };
    /** Les deux jauges, lues sur la fiche : les marques et l'état (p. 126-127). */
    const pistesVampire = regleVampire?.degats ? (() => {
        const lire = (marques: string, jauge: string | undefined) => {
            const texte = String(valeursVampire[marques] ?? '');
            const restante = jauge ? valeursVampire[jauge] : undefined;
            return { marques: ecrireLesMarques(lireLesMarques(texte)), etat: etatDeLaPiste(lireLesMarques(texte), capaciteLueSurLaFiche(texte, restante)) };
        };
        return { sante: lire(regleVampire.degats.sante, regleVampire.degats.jaugeDeSante), volonte: lire(regleVampire.degats.volonte, regleVampire.volonte) };
    })() : undefined;
    /** Vampire : la Compulsion d'un échec bestial, tirée au tableau (p. 208). */
    const compulsionVampire = () => {
        if (!vampireDuLancer) return;
        const c = compulsionAleatoire(DiceEngine.roll(10));
        setVampireDuLancer(d => d && { ...d, compulsion: c });
        redire(`${vampireDuLancer.titre} · Compulsion`, { total: 0, modifier: 0, rolls: [], totalDisplay: `${c.nom} — ${c.effet}` });
    };
    /** Vampire : le test d'Exaltation — un dé, et la Soif monte sur un échec (p. 211). */
    const exalterVampire = (deuxDes: boolean) => {
        if (!regleVampire) return;
        const t = testerLExaltation(valeursVampire[regleVampire.soif], deuxDes, () => DiceEngine.roll(10));
        setExaltationVampire(t);
        if (t.soifApres !== t.soifAvant) ecrireVampire({ [regleVampire.soif]: t.soifApres });
        redire('Test d’Exaltation', {
            total: t.reussi ? 1 : 0, modifier: 0, successes: t.reussi ? 1 : 0, tagSuccess: t.reussi, totalDisplay: t.texte,
            rolls: t.des.map(v => ({ val: v, sides: 10, isCritMax: v >= 6 })),
        });
    };

    /** Le Panache d'Argyropée : des points ajoutés au dé déjà tiré, jusqu'à 9 (p. 84-85). */
    const depenserLePanacheArgyropee = (points: number) => {
        const jetA = resultat as JetDArgyropee | null;
        if (!regleArgyropee || !jetA?.argyropee || !argyropeeDuLancer || points < 1) return;
        if (panacheArgyropee !== undefined && panacheArgyropee < points) return;
        const apres = depenserLePanache(jetA, points);
        if (apres === jetA) return;
        const depense = apres.argyropee.panache - jetA.argyropee.panache;
        if (regleArgyropee.panache && panacheArgyropee !== undefined) {
            // La Guigne : le Panache qui rehausse un test entre au repère du Conteur ; la magie, jamais (p. 177).
            const guigne = regleArgyropee.guigne;
            ecrireArgyropee({ [regleArgyropee.panache]: panacheArgyropee - depense,
                ...(guigne ? { [guigne.depense]: Math.max(0, nombreArgyropee(guigne.depense)) + depense } : {}) });
        }
        // En opposition, le Panache relève le test de la dernière manche, et donc son compte de succès.
        if (oppositionArgyropee.length && oppositionArgyropee[oppositionArgyropee.length - 1].joueur === jetA) {
            setOppositionArgyropee(m => [...m.slice(0, -1), { ...m[m.length - 1], joueur: apres }]);
        }
        setResultat(apres);
        redire(`${argyropeeDuLancer.titre} · ${LIBELLES_D_ARGYROPEE[apres.argyropee.bilan]} (${depense} Panache)`, apres);
    };

    /*
      **La journée et la magie d'Argyropée** — 09/11/2026, à la demande de David. Chaque
      geste écrit sur la fiche et se dit au journal ; aucun n'arbitre : le Conteur valide
      le récit d'une Exubérance ou d'un sort (p. 85-86, 136).
    */
    const nomArgyropee = regleArgyropee?.nom ? String(valeursArgyropee[regleArgyropee.nom] ?? '').trim() : '';
    const direArgyropee = (quoi: string, texte: string) =>
        redire(`${nomArgyropee ? `${nomArgyropee} · ` : ''}${quoi}`, { total: 0, modifier: 0, rolls: [], totalDisplay: texte });
    const santeArgyropee = regleArgyropee?.sante && String(valeursArgyropee[regleArgyropee.sante] ?? '').trim() !== ''
        ? nombreArgyropee(regleArgyropee.sante) : undefined;
    const magieDuPilote = regleArgyropee?.magie;
    const sortsArgyropee = magieDuPilote
        ? magieDuPilote.sorts.map(id => String(valeursArgyropee[id] ?? '').trim()).filter(Boolean)
        : [];
    const doubleHumeurArgyropee = !!magieDuPilote?.domaines && doubleHumeur(magieDuPilote.domaines.map(id => valeursArgyropee[id]));
    const silenciadaArgyropee = !!magieDuPilote?.silenciada && valeursArgyropee[magieDuPilote.silenciada] === true;

    /** Le regain du matin : 1d10 + 10 + bonus (+ la Guigne), le reste de la veille perdu ; un nouveau jour (p. 84, 177). */
    const reveilArgyropee = () => {
        if (!regleArgyropee?.panache) return;
        const guigne = regleArgyropee.guigne;
        const bonus = Math.max(0, nombreArgyropee(regleArgyropee.panacheBonus));
        const offrande = Math.max(0, nombreArgyropee(guigne?.offert));
        const r = regainDuMatin(DiceEngine.roll(10), bonus, offrande);
        ecrireArgyropee({
            [regleArgyropee.panache]: r.panache,
            ...(faveurDuPilote ? { [faveurDuPilote.prieres]: 0 } : {}),
            ...(guigne ? { [guigne.depense]: 0, [guigne.offert]: 0 } : {}),
            ...(magieDuPilote ? { [magieDuPilote.combat]: 0 } : {}),
        });
        direArgyropee('Réveil', `Panache : 1d10 = ${r.de} + 10${bonus ? ` + bonus ${bonus}` : ''}${offrande ? ` + Guigne ${offrande}` : ''}`
            + ` = ${r.panache} ; le Panache de la veille est perdu${faveurDuPilote ? ', les prières du jour reviennent' : ''} (p. 84).`);
    };

    const mangerArgyropee = (points: number, quoi: string) => {
        if (!regleArgyropee?.panache || panacheArgyropee === undefined) return;
        ecrireArgyropee({ [regleArgyropee.panache]: panacheArgyropee + points });
        direArgyropee(quoi, `+${points} Panache (${panacheArgyropee} → ${panacheArgyropee + points}, p. 85).`);
    };

    const exuberanceArgyropee = () => {
        if (!regleArgyropee?.panache || panacheArgyropee === undefined || obstacleALExuberance(panacheArgyropee, santeArgyropee)) return;
        ecrireArgyropee({ [regleArgyropee.panache]: 0 });
        direArgyropee('Exubérance', `Sacrifie ses ${panacheArgyropee} points de Panache pour berner la mort, la sienne ou celle d’un allié`
            + ' ; le Conteur valide le récit (p. 85-86).');
    };

    /** Exprimer un sort : son coût en Panache, le Panache magique du combat, et la silenciada au point qui atteint 7. */
    const exprimerUnSortArgyropee = (sort: string, discret: boolean) => {
        if (!regleArgyropee?.panache || !magieDuPilote || panacheArgyropee === undefined) return;
        const cout = coutDuSort(discret, doubleHumeurArgyropee);
        if (panacheArgyropee < cout) return;
        const { apres, franchit } = magieDuCombatApres(valeursArgyropee[magieDuPilote.combat], cout);
        const maj: Record<string, unknown> = { [regleArgyropee.panache]: panacheArgyropee - cout, [magieDuPilote.combat]: apres };
        let silenciada = '';
        if (franchit && !silenciadaArgyropee) {
            const d100 = DiceEngine.roll(100);
            const atteint = silenciadaContractee(d100);
            if (atteint && magieDuPilote.silenciada) maj[magieDuPilote.silenciada] = true;
            silenciada = ` ${apres} points en sorts dans ce combat : d100 = ${d100}, ${atteint
                ? `${d100} ≤ ${CHANCES_DE_SILENCIADA}, la silenciada le rend muet — 2 tests de Sens magique réussis pour en guérir (p. 127).`
                : `au-dessus de ${CHANCES_DE_SILENCIADA}, pas de silenciada (p. 127).`}`;
        }
        ecrireArgyropee(maj);
        direArgyropee(`Sort : ${sort}`, `${cout} Panache, ${discret || doubleHumeurArgyropee ? 'sans lueur' : 'avec sa lueur'}`
            + ` (${panacheArgyropee} → ${panacheArgyropee - cout}, p. 136).${silenciada}`);
    };

    const finDuCombatArgyropee = () => {
        if (magieDuPilote) ecrireArgyropee({ [magieDuPilote.combat]: 0 });
    };

    /** L'échelle du héros : un ou deux échelons pour un bonus au test qui vient d'être fait (p. 81-82). */
    const depenserLeHerosCoc = (echelons: number, bonus: number) => {
        const jetC = resultat as JetDeCoc | null;
        if (!evolutionCoc || !jetC?.coc || !cocDuLancer || herosCoc === undefined || herosCoc < echelons) return;
        ecrireCoc({ [evolutionCoc.champ]: herosCoc - echelons });
        const apres = ajouterLeHeros(jetC, cocDuLancer.prep, bonus);
        setResultat(apres);
        redire(`${cocDuLancer.titre} · héros +${bonus} (${echelons} échelon${echelons > 1 ? 's' : ''})`, apres);
    };
    /** Une réussite ou un échec critique fait progresser le héros d'un échelon (p. 81). */
    const gagnerUnEchelonCoc = () => {
        if (!evolutionCoc || !cocDuLancer || cocDuLancer.echelonGagne || herosCoc === undefined) return;
        ecrireCoc({ [evolutionCoc.champ]: Math.min(20, herosCoc + 1) });
        setCocDuLancer(d => d && { ...d, echelonGagne: true });
        redire(`${cocDuLancer.titre} · échelle du héros`, { total: 0, modifier: 0, rolls: [], totalDisplay: `Critique : +1 échelon → ${Math.min(20, herosCoc + 1)}` });
    };

    /** Les deux Forces d'une Empoignade, Avantage et État Empêtré comptés ; `null` quand une fiche ne les dit pas. */
    const campsDeLaForce = () => {
        if (!regleWarhammer || !champDeForceWarhammer || !combattantWarhammer || !empoigneurWarhammer) return null;
        const tous = adversairesDeWarhammer();
        const camp = (id: string) => campDeLAdversaire(regleWarhammer, { ...SANS_ADVERSAIRE, cle: `combat:${id}`, champ: champDeForceWarhammer, empoignade: true },
            tous.find(a => a.combattant === id), template.sections);
        const sien = camp(combattantWarhammer.id), autre = camp(empoigneurWarhammer.id);
        return sien && autre ? { sien, autre } : null;
    };
    /** L'attaque du dernier lancer, ou rien : hors du combat, ou tant que le dé de l'adversaire manque. */
    const issueDuCoupWarhammer = () => {
        const { coup, premier, second, deDuSecond } = warhammerDuLancer ?? {};
        if (!coup || !premier || !resultat || (second && typeof deDuSecond !== 'number')) return null;
        return issueDuCoup({ ...coup.premier, test: { ...premier, de: resultat.total } },
            { ...coup.second, ...(second ? { test: { ...second, de: deDuSecond! } } : {}) }, regleWarhammer?.options);
    };
    /** Le Test opposé de Warhammer, au journal du meneur : l'issue, sans l'Avantage de l'adversaire (Q5). */
    const direLOppositionWarhammer = (texte: string) =>
        redire('Test opposé', { total: 0, modifier: 0, rolls: [], totalDisplay: texte });
    /** Le dé de l'adversaire, lancé ou saisi après coup. */
    const poserLeDeAdverse = (de: number, bonusDR?: number) => {
        if (!warhammerDuLancer?.second || !resultat) return;
        const second = { ...warhammerDuLancer.second, ...(bonusDR === undefined ? {} : { bonusDR }) };
        setWarhammerDuLancer({ ...warhammerDuLancer, second, deDuSecond: de });
        direLOppositionWarhammer(opposerWarhammer({ ...warhammerDuLancer.premier, de: resultat.total }, { ...second, de }, regleWarhammer?.options).texte);
        if (warhammerDuLancer.sort) direHorsDuJet('Sort', direLeSortLance(warhammerDuLancer.sort, { ...warhammerDuLancer.premier, de: resultat.total }, { ...second, de }));
    };
    /**
     * L'arme de l'attaquant, corrigée sous le résultat (T8) : le Test se rejuge sur le même dé, car elle
     * peut en changer la valeur ou le DR. Le journal ne redit l'opposition que si le DR final a bougé.
     */
    const changerLArmeWarhammer = (arme: ArmeDuTest | undefined) => {
        if (!warhammerDuLancer?.coup || !resultat) return;
        const { premier, second, deDuSecond, calcul, coup } = warhammerDuLancer;
        if (!coup.premier.nature) {
            if (second) setWarhammerDuLancer({ ...warhammerDuLancer, second: changerLArmeDuCamp(second, arme) });
        } else {
            const nouveau = changerLArmeDuCamp(premier, arme);
            const echelle = echelleDeWarhammer(nouveau.valeur);
            setResultat(nommerLeJetDeWarhammer(resultat, echelle, regleWarhammer?.options, nouveau.bonusDR, arme));
            setWarhammerDuLancer({ ...warhammerDuLancer, premier: nouveau, calcul: { ...calcul, valeur: nouveau.valeur, echelle } });
        }
        if (!second || deDuSecond === null) return;
        const dire = (a: CampDeWarhammer, b: CampDeWarhammer) =>
            opposerWarhammer({ ...a, de: resultat.total }, { ...b, de: deDuSecond }, regleWarhammer?.options).texte;
        const apres = coup.premier.nature ? dire(changerLArmeDuCamp(premier, arme), second) : dire(premier, changerLArmeDuCamp(second, arme));
        if (apres !== dire(premier, second)) direLOppositionWarhammer(apres);
    };
    /** Égalité parfaite : les deux camps relancent (p. 154), sur les valeurs du premier lancer. */
    const relancerLesDeuxWarhammer = () => {
        if (!warhammerDuLancer?.second) return;
        const { calcul } = warhammerDuLancer;
        // Deux Tests neufs : la Chance dépensée sur les précédents ne les suit pas.
        const premier = { ...warhammerDuLancer.premier, bonusDR: 0 }, second = { ...warhammerDuLancer.second, bonusDR: 0 };
        const nouveau = nommerLeJetDeWarhammer(DiceEngine.rollThreshold(100, 1, 0, calcul.valeur, 'under', calcul.echelle), calcul.echelle, regleWarhammer?.options, 0, premier.arme, premier.tenue);
        const de = DiceEngine.roll(100);
        const sort = warhammerDuLancer.sort && { ...warhammerDuLancer.sort, choix: undefined };
        setResultat(nouveau);
        setWarhammerDuLancer({ ...warhammerDuLancer, ...(sort ? { sort } : {}), premier, second, relances: {}, deDuSecond: de, compte: warhammerDuLancer.compte + 1 });
        redire(`${premier.test} · relance`, nouveau);
        direLOppositionWarhammer(opposerWarhammer({ ...premier, de: nouveau.total }, { ...second, de }, regleWarhammer?.options).texte);
        if (sort) direHorsDuJet('Sort', direLeSortLance(sort, { ...premier, de: nouveau.total }, { ...second, de }));
    };

    /** `horsDuJet` : ce qu'on dit n'est pas un jet, et ne répond donc pas à celui que le meneur a demandé. */
    const redire = (titre: string, res: RollResult, horsDuJet = false) => {
        // Le « Succès Minime » de Warhammer, sinon le journal dirait « Réussite ».
        const libelle = regleWarhammer && res.libelleDuDegre ? { libelleDuDegre: res.libelleDuDegre } : {};
        if (pourLesJoueurs && personnageId) {
            const message = {
                detail: {
                    characterId: personnageId, titre, total: res.total, modifier: res.modifier,
                    totalDisplay: res.totalDisplay, rolls: res.rolls, successes: res.successes, tagSuccess: res.tagSuccess, degre: res.degre, ...libelle,
                },
            };
            window.dispatchEvent(new CustomEvent('fiche:resultat', horsDuJet ? message : avecLaDemande(message)));
        } else {
            consignerIci({ titre, totalDisplay: res.totalDisplay, degre: res.degre, tagSuccess: res.tagSuccess, ...libelle });
        }
    };

    const direHorsDuJet = (titre: string, texte: string) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: texte }, true);
    /** La Colère se tire au poste (Q3) : la tablette la signale au meneur, avec le nombre à ajouter. */
    const colereAAnnoncer = ({ nom, peche }: PriereDuLancer, camp: CampDeWarhammer & { de: number }) => {
        const cause = pourLesJoueurs ? colereDesDieux(jugerLeCamp(camp, regleWarhammer?.options), peche) : null;
        return cause ? [nom, direLaColereAttendue(cause, peche)].filter(Boolean).join(' — ') : '';
    };

    /** « Lancer maintenant » et « Focaliser d'abord » passent d'une Compétence de la fiche à l'autre. */
    const testsDeMagieWarhammer = (): Partial<Record<NatureDeMagie, () => void>> => {
        const composante = descripteur.seuil?.[0], vers: Partial<Record<NatureDeMagie, () => void>> = {};
        if (!composante || !regleWarhammer) return vers;
        for (const c of champsProposes(composante, template.sections, valeurs, regleWarhammer)) {
            const nature = natureDeLaMagie(regleWarhammer, c.id, valeurs, c.label);
            if (nature && !vers[nature]) vers[nature] = () => setChoix(x => ({ ...x, [composante.id]: c.id }));
        }
        return vers;
    };
    const viderLaFocalisation = () => { if (regleWarhammer) ecrireSurLaFiche?.(ecrireLaFocalisation(regleWarhammer, null)); };
    /** Le Calme d'un sorcier interrompu : Difficile (− 20), États compris (p. 237). */
    const calmeDifficileWarhammer = () => {
        const score = regleWarhammer?.corruption ? lireLeScore(regleWarhammer, regleWarhammer.corruption.calme, valeurs)?.score : null;
        return typeof score === 'number' ? score - 20 + malusDesEtats(etatsWarhammer, {}).points : null;
    };

    /** Au journal du meneur, depuis la tablette comme au poste : le Sort part-il, et que reste-t-il à tirer ? */
    const direLeSortLance = (sort: SortDuLancer & { choix?: ChoixDuCritique }, camp: CampDeWarhammer & { de: number }, second?: CampDeWarhammer & { de: number }) => {
        const options = regleWarhammer?.options;
        return direLeSort(sort, jugerLeCamp(camp, options), issueDuSort(sort, camp, { second, choix: sort.choix, options }));
    };
    /**
     * **Un Round de Focalisation s'écrit sur la fiche en le lançant** (C27) : lancer est le geste, et un total
     * oublié perdrait le Round. `repris` : la Chance a changé ce Test, qui se recompte depuis le même total.
     *
     * Rend ce qui est à écrire, sans l'écrire : l'éditeur de fiche repart de sa dernière lecture, et deux écritures
     * dans le même geste, la Chance puis le total, feraient perdre la première.
     */
    const garderLaFocalisation = (sort: SortDuLancer, camp: CampDeWarhammer & { de: number }, repris: boolean): Record<string, unknown> => {
        if (!regleWarhammer || !ecrireSurLaFiche || sort.nature !== 'focalisation') return {};
        const { options } = regleWarhammer, apres = focalisationApres(sort, issueDuSort(sort, camp, { options }));
        if (!apres) return {};
        const round = { de: camp.de, valeur: camp.valeur, dr: jugerLeCamp(camp, options).dr, total: apres.dr };
        setRoundsDeFocalisation(r => {
            const faits = r.qui === personnageId && r.sort === sort.nom && sort.avant > 0 ? r.faits : [];
            return { qui: personnageId, sort: sort.nom, faits: [...(repris ? faits.slice(0, -1) : faits), round] };
        });
        return ecrireLaFocalisation(regleWarhammer, apres);
    };

    /**
     * **Ce qu'un camp peut encore changer au dernier Test** : un point de Chance (T7, C19, p. 170) relance un
     * échec, une fois, ou ajoute 1 DR ; un Sombre Pacte (31/12/2026, C8, p. 182) relance tout Test raté, même
     * déjà relancé, contre 1 Point de Corruption. Seul le dé de ce camp repart, sur la valeur de son premier
     * lancer ; l'opposition se redit ensuite.
     */
    const reprisesDuCampWarhammer = (camp: 'premier' | 'second') => {
        const reserves = regleWarhammer?.reserves;
        const lance = warhammerDuLancer;
        if (!regleWarhammer || !lance || !resultat || lance.coup?.applique || lance.empoignade?.applique || lance.priere?.subie || lance.sort?.depensee || lance.sort?.coupPorte || lance.lanceur !== personnageId) return null;
        const deux = camp === 'second';
        const adverse = deux ? adversairesDeWarhammer(personnageId).find(a => a.cle === lance.adverse) : undefined;
        const test = deux ? lance.second : lance.premier;
        const de = deux ? lance.deDuSecond : resultat.total;
        if (!test || de === null || (deux ? !adverse : !ecrireSurLaFiche)) return null;
        const fiche = adverse?.valeurs ?? valeurs;

        const corruption = deux ? (adverse?.pj ? lireLaCorruption(regleWarhammer, fiche) : null) : corruptionWarhammer;

        const payer = (quoi: 'relance' | '+1 DR' | 'pacte') => {
            const pacte = quoi === 'pacte';
            const maj = !pacte ? reserves && depenserUneReserve(reserves, 'chance', fiche)
                : corruption && { [regleWarhammer.corruption!.points]: corruption.points + 1 };
            if (!maj) return;
            const relance = quoi !== '+1 DR';
            const nouveau = { ...test, bonusDR: (test.bonusDR ?? 0) + (relance ? 0 : 1) };
            const lancer = (): RollResult => DiceEngine.rollThreshold(100, 1, 0, lance.calcul.valeur, 'under', lance.calcul.echelle);
            const res = deux ? resultat
                : nommerLeJetDeWarhammer(relance ? lancer() : resultat, lance.calcul.echelle, regleWarhammer.options, nouveau.bonusDR, nouveau.arme, nouveau.tenue);
            // Un nouveau dé, un nouveau Critique : l'effet choisi ne vaut plus.
            const sort = lance.sort && { ...lance.sort, ...(relance && !deux ? { choix: undefined } : {}) };
            const deDuSecond = deux && relance ? DiceEngine.roll(100) : lance.deDuSecond;
            const premier = deux ? lance.premier : nouveau, second = deux ? nouveau : lance.second;
            if (adverse) ecrireChezLAdversaire(adverse.cle, maj);
            else ecrireSurLaFiche?.({ ...maj, ...(sort ? garderLaFocalisation(sort, { ...premier, de: res.total }, true) : {}) });
            if (!deux) setResultat(res);
            setWarhammerDuLancer({ ...lance, ...(sort ? { sort } : {}), premier, ...(second ? { second } : {}), deDuSecond,
                // Un nouveau dé, un nouveau coup : la zone et les tables tirées ne valent plus.
                // Le Pacte n'use pas la relance de la Chance, et ne dépend pas d'elle.
                ...(relance ? { relances: { ...lance.relances, ...(pacte ? {} : { [camp]: true }) }, compte: lance.compte + 1 } : {}) });
            const titre = `${deux ? test.nom : test.test} · ${pacte ? 'relance (Sombre Pacte)' : `${quoi} (1 Chance)`}`;
            const opposition = second && deDuSecond !== null
                ? opposerWarhammer({ ...premier, de: res.total }, { ...second, de: deDuSecond }, regleWarhammer.options).texte : '';
            if (deux) redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: opposition });
            else {
                redire(titre, res);
                if (opposition) direLOppositionWarhammer(opposition);
                const colere = relance && lance.priere ? colereAAnnoncer(lance.priere, { ...nouveau, de: res.total }) : '';
                if (colere) direHorsDuJet('Colère des dieux', colere);
            }
            if (sort) {
                const camp = { ...premier, de: res.total };
                if (!second || deDuSecond !== null) direHorsDuJet('Sort', direLeSortLance(sort, camp, second && deDuSecond !== null ? { ...second, de: deDuSecond } : undefined));
            }
            if (pacte && corruption) {
                const { points, seuil } = corruption;
                redire(`${deux ? `${test.nom} · ` : ''}Sombre Pacte`, { total: 0, modifier: 0, rolls: [],
                    totalDisplay: `Corruption ${points} → ${points + 1}${points + 1 > seuil ? `, au-dessus du seuil ${seuil} : Test de Résistance` : ''}` }, true);
            }
        };
        const rate = !jugerLeTest(de, test.valeur, regleWarhammer.options).reussi;
        return (<>
            {reserves && <ChanceWarhammer points={pointsDesReserves(reserves, fiche).chance} ajouterUnDR={() => payer('+1 DR')}
                {...(rate && !lance.relances?.[camp] ? { relancer: () => payer('relance') } : {})} />}
            {rate && corruption && <SombrePacte points={corruption.points} seuil={corruption.seuil} joueur={pourLesJoueurs} accepter={() => payer('pacte')} />}
        </>);
    };

    /**
     * **Se dépasser** (Crimes, C3, p. 385 et 407) : garder `n` des réussites restées
     * hors de la garde. Chacune coûte une fatigue sur le Potentiel utilisé ; un
     * seul dépassement par scène, que la fin de scène rend. Le meneur juge si la
     * passion ou la conviction invoquée vaut — l'outil compte, il n'arbitre pas.
     */
    const seDepasser = (n: number) => {
        const g = (resultat as JetGarde | null)?.garde;
        const a = gardeDuLancer?.atteintes;
        const d = gardeDuLancer?.depassement;
        if (!g || !resultat || !a || !d || !dernierLancer || g.depassement > 0 || n < 1) return;
        const des = resultat.rolls.map(x => Number(x.val));
        const res = resoudreLaGarde(des, g.quota, g.seuil, g.gardes.filter(j => des[j] !== 1), n);
        const fatigue = (Number(valeursDesAtteintes[a.champs.fatigue]) || 0) + n;
        ecrireLesAtteintes({ [a.champs.fatigue]: fatigue, [d.champ]: 1 });
        setResultat(res);
        const nom = template.sections.flatMap(sec => sec.fields).find(f => f.id === a.potentiel)?.label ?? a.potentiel;
        setMouvements(m => [...m, `Dépassement : ${n} réussite${n > 1 ? 's' : ''} gardée${n > 1 ? 's' : ''} en plus — ${nom} : +${n} fatigue jusqu’à la fin de la scène.`]);
        redire(`${dernierLancer.titre} · dépassement`, { ...res, totalDisplay: avecLaNevrose(res) });
        setGardeAuJournal(res.garde.gardes.join(','));
    };

    const consignerLaGarde = () => {
        const g = (resultat as JetGarde | null)?.garde;
        if (!g || !resultat || !dernierLancer) return;
        redire(`${dernierLancer.titre} · garde choisie`, { ...resultat, totalDisplay: avecLaNevrose(resultat) });
        setGardeAuJournal(g.gardes.join(','));
    };

    const raisonDeNePasForcer = synthetiqueAlien ? 'Un androïde ne force jamais.'
        : briseAlien ? 'Brisé ou mort : aucun test ordinaire ni forçage.'
        : regleJetAlien && dernierLancer && suiviJetAlien?.role === 'defenseur'
        ? 'Le défenseur ne peut pas forcer un test opposé.'
        : regleJetAlien && dernierLancer && (suiviJetAlien?.eclats.length ?? 0) > 0
        ? 'Des actions d’éclat sont déjà dépensées : ce test est clos.'
        : regleDuForcage && resultat && dernierLancer
        ? pourquoiNePasForcer(regleDuForcage, {
            resultat, valeurs, choix: dernierLancer.choix, dejaForce: forcage.fois, libelleDuUn,
        })
        : null;

    /**
     * **Forcer le jet.** Ce qui se paie AVANT la relance (le Stress d'Alien, qui
     * ajoute son dé) puis ce qui se paie APRÈS (un point par 1 chez Blade Runner),
     * écrit sur la fiche et dit sous le résultat.
     */
    const forcer = () => {
        if (!regleDuForcage || !resultat || !dernierLancer || raisonDeNePasForcer) return;
        const ecrits = { ...forcage.ecrits };
        const dits: string[] = [];
        if (aRelancerAussi.length) dits.push(`Relancé${aRelancerAussi.length > 1 ? 's' : ''} malgré sa réussite : ${aRelancerAussi.length} dé${aRelancerAussi.length > 1 ? 's' : ''}`);
        const aReporter = ecrireSurLaFiche ? '' : ' (à reporter sur la fiche)';

        const montee = dernierLancer.seconde ? (regleDuForcage.monteeDeLaSeconde ?? 0) : 0;
        if (montee > 0 && dernierLancer.seconde) {
            const { champ, label } = dernierLancer.seconde;
            ecrits[champ] = lireLeNombre(champ) + montee;
            if (suitesAlien) ecrireAlien({ [champ]: ecrits[champ] });
            else ecrireSurLaFiche?.({ [champ]: ecrits[champ] });
            dits.push(`${label} +${montee} → ${ecrits[champ]}${aReporter}`);
        }

        // Le souvenir clé rappelé après le jet : un dé de plus, du type du plus faible, entre dans la relance (p. 56).
        const plusFaible = Math.min(...resultat.rolls.filter(d => !d.isDropped).map(d => d.sides ?? 6));
        const avecLeSouvenir = souvenirDuJet === 'apres' && forcage.fois === 0 && Number.isFinite(plusFaible)
            ? { ...resultat, rolls: [...resultat.rolls, { val: 0, sides: plusFaible, source: 'base' as const }] } : resultat;
        if (avecLeSouvenir !== resultat) dits.push(`Souvenir clé : un D${plusFaible} de plus`);
        const res = forcerLeJet(avecLeSouvenir, regleDuForcage, {
            famille: familleYearZero, desEnPlus: montee, libelleDuUn, aussi: aRelancerAussi,
            de: faces => DiceEngine.roll(faces),
        });
        setARelancerAussi([]);
        if (souvenirDuJet && (res.successes ?? 0) === 0) setStressDuSouvenir(true);

        const prix = prixDuForcage(regleDuForcage, {
            resultat: res, valeurs, choix: dernierLancer.choix, dejaPayes: forcage.unsPayes,
        });
        if (prix && prix.points > 0) {
            const reste = Math.max(0, lireLeNombre(prix.champ) - prix.points);
            ecrits[prix.champ] = reste;
            ecrireSurLaFiche?.({ [prix.champ]: reste });
            dits.push(`${prix.label} −${prix.points} (${prix.points > 1 ? `${prix.points} dés` : 'un dé'} sur 1) → ${reste}${aReporter}`
                // « L'action est résolue avant d'être Brisé. »
                + (reste === 0 ? ' — Brisé, une fois l’action résolue' : ''));
        } else if (prix) {
            dits.push('Aucun 1 : le forçage ne coûte rien.');
        }

        const gardes = res.rolls.filter(d => d.relance === false).length;
        const relances = res.rolls.length - gardes;
        setForcage({ fois: forcage.fois + 1, unsPayes: forcage.unsPayes + (prix?.points ?? 0), ecrits });
        setPaniqueJouee(null);
        paniqueDejaJouee.current = false;
        evenementPanique.current = `alien-forcage-${crypto.randomUUID()}`;
        setAvantPanique(res);
        const enAttente = !!suitesAlien && res.rolls.some(d => d.source === 'gear' && d.val === 1);
        const definitif = regleJetAlien ? enregistrerLeResultatAlien(res, enAttente)
            : enAttente ? resultatAvecPanique(res) : res;
        setResultat(definitif);
        setMouvements(m => [
            ...m,
            `Jet forcé : ${gardes} dé${gardes > 1 ? 's' : ''} gardé${gardes > 1 ? 's' : ''}, ${relances} relancé${relances > 1 ? 's' : ''}`,
            ...dits,
        ]);
        redire(`${dernierLancer.titre} · forcé`, definitif);
    };

    /*
      **Le test de Panique** (Alien) : un 1 sur un dé de la seconde réserve le
      déclenche. Un dé, plus le Niveau de Stress — celui d'après le forçage. La
      table vit dans Table-OS, que seul le poste du meneur atteint : la tablette
      dit le total, et c'est le meneur qui lit la ligne.
    */
    const paniqueDeclenchee = !!descripteur.panique && !synthetiqueAlien
        && !!resultat?.rolls.some(d => d.source === 'gear' && d.val === 1);
    const paniqueEnAttente = !!suitesAlien && paniqueDeclenchee && !paniqueJouee;
    const actionAnnulee = !!suitesAlien && !!paniqueJouee && paniqueJouee.effectif >= 10;
    const jouerLaPanique = () => {
        const regle = descripteur.panique;
        if (!regle || !dernierLancer || paniqueDejaJouee.current || synthetiqueAlien) return;
        paniqueDejaJouee.current = true;
        const niveau = dernierLancer.seconde ? lireLeNombre(dernierLancer.seconde.champ) : 0;
        const tire = testDePanique(niveau, regle.faces, faces => DiceEngine.roll(faces));
        const modificateur = suitesAlien ? modifierDePanique(suitesAlien, valeursAlien) : 0;
        tire.total += modificateur;
        /*
          **Le cumul** : déjà en panique, un total plus bas ou égal donne la ligne
          juste au-dessus de la panique en cours. Celle-ci se garde sur la fiche,
          et se remet à 0 sur la carte du combattant quand elle cesse.
        */
        const seuil = regle.seuil ?? 1;
        const precedent = regle.champ ? lireLeNombre(regle.champ) : 0;
        const { effectif, cumule } = suitesAlien ? cumulAlien(tire.total, precedent) : cumulDePanique(tire.total, precedent, seuil);
        const joue = { ...tire, effectif, precedent, cumule, modificateur };
        setPaniqueJouee(joue);
        if (suitesAlien) {
            const talentMeurtrier = suitesAlien.talents && String(valeursAlien[suitesAlien.talents] ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes('folie meurtriere');
            const maj = appliquerLaPaniqueAlien(suitesAlien, regle.champ, valeursAlien, evenementPanique.current, effectif, folieMeurtriere && !!talentMeurtrier);
            ecrireAlien(maj);
            setForcage(f => ({ ...f, ecrits: { ...f.ecrits, ...(regle.champ ? { [regle.champ]: effectif >= 7 ? effectif : 0 } : {}),
                ...(typeof maj[suitesAlien.stress] === 'number' ? { [suitesAlien.stress]: maj[suitesAlien.stress] as number } : {}) } }));
            const final = avantPanique ? regleJetAlien ? enregistrerLeResultatAlien(avantPanique, false, effectif >= 10)
                : resultatAvecPanique(avantPanique, effectif) : null;
            if (final) { setResultat(final); redire(`${dernierLancer.titre} · après Panique`, final); }
        } else if (regle.champ && effectif >= seuil) {
            const champ = regle.champ;
            setForcage(f => ({ ...f, ecrits: { ...f.ecrits, [champ]: effectif } }));
            ecrireSurLaFiche?.({ [champ]: effectif });
        }
        const nom = libelleDuUn ?? 'Panique';
        const calcul = `1d${regle.faces} (${tire.de}) + ${dernierLancer.seconde?.label ?? 'Stress'} ${niveau}`
            + (modificateur ? ' −2 (Nerfs d’acier)' : '') + ` = ${tire.total}`
            + (cumule ? ` ; déjà en panique (${precedent}) : ${effectif}` : '');
        const dire = (entree?: TableEntry) => redire(`Test de ${nom}`, {
            total: effectif, modifier: niveau, rolls: [{ val: tire.de, sides: regle.faces }],
            totalDisplay: entree ? `${calcul} — ${entree.title}` : calcul,
        });
        const pont = pontDesTables();
        if (!regle.table || !pont || pourLesJoueurs) {
            dire();
            return;
        }
        pont.loadTable(regle.table.univers, regle.table.table)
            .then(data => {
                const entree = data ? entreeDeLaTable(data.entries, effectif) : undefined;
                if (entree) setPaniqueJouee({ ...joue, entree });
                dire(entree);
            })
            .catch(() => dire());
    };

    /*
      **Une réussite qui se paie** (le Point de Récit d'Alien) : après le lancer,
      un point de la fiche ajoute un six au jet. Il reste sur la table si l'on
      force ensuite — c'est une réussite.
    */
    /*
      **Brisé** (Blade Runner, 2026-10-14) : un forçage a mis la Santé ou le
      Sang-froid à zéro. Le panneau le dit, et lance l'effet critique quand le jeu
      en a un — le dé d'Empathie sur la table des effets de stress critiques.
    */
    const brises = (descripteur.brise ?? []).filter(b => forcage.ecrits[b.champ] === 0);
    const [effetsDuBrise, setEffetsDuBrise] = useState<Record<string, { de: number; faces: number; entree?: TableEntry; perte?: string }>>({});
    const nomDuChamp = (id: string) => template.sections.flatMap(s => s.fields).find(c => c.id === id)?.label ?? id;
    const jouerLeBrise = (b: EtatBrise) => {
        if (!dernierLancer) return;
        const lance = lancerLEffetDuBrise(b, valeurs, lireLeNombre, faces => DiceEngine.roll(faces));
        const { faces, tire } = lance;
        let perte: string | undefined;
        if (lance.perte) {
            const { champ, reste } = lance.perte;
            setForcage(f => ({ ...f, ecrits: { ...f.ecrits, [champ]: reste } }));
            ecrireSurLaFiche?.({ [champ]: reste });
            perte = `${nomDuChamp(champ)} −1 à vie → ${reste}${reste === 0 ? ' — le personnage quitte la partie' : ''}`;
        }
        const effet = { de: tire, faces, perte };
        setEffetsDuBrise(e => ({ ...e, [b.champ]: effet }));
        const calcul = `${b.label} : D${faces}${b.de ? ` (${nomDuChamp(b.de)})` : ''} = ${tire}${perte ? ` ; ${perte}` : ''}`;
        const dire = (entree?: TableEntry) => redire(b.label, {
            total: tire, modifier: 0, rolls: [{ val: tire, sides: faces }],
            totalDisplay: entree ? `${calcul} — ${entree.title}` : calcul,
        });
        const table = tableDuBrise(b, valeurs, dernierLancer.choix);
        const pont = pontDesTables();
        if (!table || !pont || pourLesJoueurs) { dire(); return; }
        pont.loadTable(table.univers, table.table)
            .then(data => {
                const entree = data ? entreeDeLaTable(data.entries, tire) : undefined;
                if (entree) setEffetsDuBrise(e => ({ ...e, [b.champ]: { ...effet, entree } }));
                // L'effet tiré se garde sur la fiche, quand le jeu lui donne une place.
                if (entree && b.noterDans) ecrireSurLaFiche?.({ [b.noterDans]: noterSurLaFiche(valeurs[b.noterDans], entree.title) });
                dire(entree);
            })
            .catch(() => dire());
    };

    /*
      **Les suites d'une maladresse ou d'un critique** (Nephilim, 2026-10-18) :
      la jauge à monter dépend de ce qui a été lancé — Khaïba sur un Art occulte,
      Ombre sur le Vécu contemporain. Un bouton, jamais une écriture seule : le
      meneur tranche (une invocation ratée rompt le pacte sans Khaïba).
    */
    const suites = resultat && dernierLancer
        ? suitesDuJet(descripteur.suitesDesCritiques, resultat.degre, Object.values(dernierLancer.choix).filter(Boolean), template.sections)
        : [];
    const [suitesNotees, setSuitesNotees] = useState<Record<string, string>>({});
    const champDuGeste = (suite: SuiteDUnCritique) =>
        dernierLancer ? champDeLaSuite(suite, dernierLancer.choix, template.sections) : undefined;
    const noterLaSuite = (suite: SuiteDUnCritique) => {
        const champ = champDuGeste(suite);
        if (!suite.ajouter || !champ || suitesNotees[suite.label]) return;
        const pas = suite.ajouter.pas ?? 1;
        const max = template.sections.flatMap(s => s.fields).find(f => f.id === champ)?.max;
        const avant = lireLeNombre(champ);
        const apres = valeurApresLaSuite(avant, pas, max);
        setForcage(f => ({ ...f, ecrits: { ...f.ecrits, [champ]: apres } }));
        ecrireSurLaFiche?.({ [champ]: apres });
        setSuitesNotees(n => ({ ...n, [suite.label]: `${nomDuChamp(champ)} : ${avant} → ${apres}` }));
    };

    const reussiteDepensee = descripteur.reussiteDepensee && ecrireSurLaFiche && !torg && !destin && (!combatAlien?.progression||lireProgressionAlien(valeursAlien).mode==='cinema')
        ? descripteur.reussiteDepensee : undefined;
    const pointsDisponibles = reussiteDepensee ? lireLeNombre(reussiteDepensee.champ) : 0;
    const depenserUneReussite = () => {
        if (!reussiteDepensee || !resultat || !dernierLancer || pointsDisponibles <= 0) return;
        if (briseAlien) return;
        if (regleJetAlien && (suiviJetAlien?.eclats.length ?? 0) > 0) return;
        if (suitesAlien && paniqueDeclenchee && (!paniqueJouee || paniqueJouee.effectif >= 10)) return;
        const { champ, label } = reussiteDepensee;
        const reste = pointsDisponibles - 1;
        setForcage(f => ({ ...f, ecrits: { ...f.ecrits, [champ]: reste } }));
        if (suitesAlien) ecrireAlien({ [champ]: reste });
        else ecrireSurLaFiche?.({ [champ]: reste });
        const successes = (regleJetAlien ? suiviJetAlien?.reussites ?? resultat.successes ?? 0 : resultat.successes ?? 0) + 1;
        const res: RollResult = {
            ...resultat,
            rolls: [...resultat.rolls, { val: 6, sides: 6, source: 'base', isCritMax: true, cssClass: 'reussite-depensee' }],
            total: successes,
            successes,
            tagSuccess: true,
            degre: 'reussite-normale',
            totalDisplay: `${resultat.totalDisplay} (+1 ${label})`,
        };
        setAvantPanique(res);
        const affiche = enregistrerLeResultatAlien(res);
        setResultat(affiche);
        setMouvements(m => [...m, `${label} −1 → ${reste} : un 6 ajouté`]);
        redire(`${dernierLancer.titre} · ${label}`, affiche);
    };

    /*
      **La Fortune** (Cthulhu Hack, 2026-10-16) : après un jet raté, le joueur
      PLACE des jetons sur sa fiche — un pour relancer, deux pour réussir —, sans
      jamais dépasser le maximum. Le compte placé se garde ici, à part de
      `forcage`, qu'une relance remet à zéro.
    */
    const fortune = descripteur.fortune && ecrireSurLaFiche && !torg && !destin ? descripteur.fortune : undefined;
    const jetonsDeFortune = fortune ? Math.max(0, descripteur.cthulhuHack ? Number(valeursCH[fortune.champ])||0 : jetonsPlaces ?? (Number(valeurs[fortune.champ]) || 0)) : 0;
    const fortuneOfferte = !!fortune && !!resultat && !!dernierLancer && resultat.tagSuccess === false && !reussiParLaFortune;
    const placerLaFortune = (quoi: 'relance' | 'reussite') => {
        if (!fortune || !fortuneOfferte || !resultat || !dernierLancer) return;
        const cout = quoi === 'relance' ? fortune.relance : fortune.reussite;
        const jetons = jetonsDeFortune + cout;
        if (jetons > fortune.max) return;
        const nom = fortune.label ?? 'Fortune';
        setJetonsPlaces(jetons);
        if(descripteur.cthulhuHack)ecrireCH({[fortune.champ]:jetons});
        else ecrireSurLaFiche?.({ [fortune.champ]: jetons });
        const note = `${nom} : ${cout} jeton${cout > 1 ? 's' : ''} placé${cout > 1 ? 's' : ''} → ${jetons} sur la fiche`;
        if (quoi === 'relance') {
            lancer();
            setMouvements(m => [...m, `${note}, jet relancé`]);
            return;
        }
        const res: RollResult = {
            ...resultat, tagSuccess: true, degre: 'reussite-normale',
            totalDisplay: `${resultat.totalDisplay} → réussi (${nom})`,
        };
        setReussiParLaFortune(true);
        if(descripteur.cthulhuHack&&!pourLesJoueurs&&jet.composantes[0]){
            const suivi=memoriserTestCH(valeursCH,{id:crypto.randomUUID(),champ:jet.composantes[0].champ,genre:'sauvegarde',seuil:jet.seuil,modificateur:'aucun',reussi:true});
            ecrireCH({[CLE_CTHULHU_HACK]:suivi[CLE_CTHULHU_HACK]});
        }
        setResultat(res);
        setMouvements(m => [...m, `${note}, jet réussi`]);
        redire(`${dernierLancer.titre} · ${nom}`, res);
    };

    const reussites = resultat?.successes ?? 0;
    /** Le jet gardé de Crimes : son bilan se nomme, il ne se compte pas contre une difficulté. */
    const gardeDuResultat = (resultat as JetGarde | null)?.garde;
    /** Une réserve, qui compte ses réussites — et non un verdict sur un seul dé. */
    const barbariansDuResultat = (resultat as JetDeBarbarians | null)?.barbarians;
    const arkeosDuResultat = (resultat as JetDArkeos | null)?.arkeos;
    const travellerDuResultat = (resultat as JetDeTraveller | null)?.traveller;
    /*
      TRV-A2, C9 (27/11/2026, David : « Adversaires et joueurs ») : sous le test d'attaque d'un Voyageur,
      chez le meneur, la carte des dégâts — cible choisie parmi les combattants. Un test de combat
      seulement (Mêlée, Combat Arme, Armes lourdes, Artilleur) ; jamais sur la tablette, où le meneur
      seul écrit les fiches ; pas dans Combat-OS (`surLeResultat`), qui a déjà la sienne.
    */
    const attaqueDeTraveller = !!regleTraveller && !pourLesJoueurs && !surLeResultat
        && regleTraveller.competences.some(c => c.niveau === choix.competence && /^(Mêlée|Combat Arme|Armes lourdes|Artilleur)$/.test(c.domaine));
    // TRV-A6 : le test porte sur un talent psionique — une ligne libre nommée Télépathie, Clairvoyance… (p. 224).
    const ligneTraveller = regleTraveller?.competences.find(c => c.niveau === choix.competence);
    const talentTraveller = ligneTraveller
        ? talentDeLaCompetence(valeursTraveller[`${ligneTraveller.niveau}_nom`]) ?? talentDeLaCompetence(ligneTraveller.domaine) : null;
    const psiTraveller = champDeLaPsiTraveller && String(valeursTraveller[champDeLaPsiTraveller] ?? '').trim() !== ''
        && Number.isFinite(Number(valeursTraveller[champDeLaPsiTraveller])) ? Number(valeursTraveller[champDeLaPsiTraveller]) : undefined;
    const cocDuResultat = (resultat as JetDeCoc | null)?.coc;
    const argyropeeDuResultat = (resultat as JetDArgyropee | null)?.argyropee;
    const penombreDuResultat = (resultat as JetDePenombre | null)?.penombre;
    const compteDeReussites = !descripteur.cible && !descripteur.tableDeBonus && !descripteur.destin && !gardeDuResultat && !barbariansDuResultat && !arkeosDuResultat && !travellerDuResultat && !argyropeeDuResultat && !cocDuResultat && !penombreDuResultat
        && (jet.desEchelonnes.length > 0 || jet.nombreDeDes + jet.desSecondaires > 1);
    const v = verdict(reussites, regleDune && duneDuLancer ? duneDuLancer.difficulte : jet.reussitesRequises);
    // Un dé écarté n'a rien déclenché : le compter ici annoncerait une
    // complication que le tirage vient précisément d'éviter.
    // La marge de complication de Star Trek (p. 258) : celle du lancer, pas celle du réglage d'après.
    const seuilDeComplicationDuLancer = regleDune && duneDuLancer ? 21 - duneDuLancer.choix.marge : regleStarTrek && starTrekDuLancer ? starTrekDuLancer.complication : descripteur.complication;
    const complications = seuilDeComplicationDuLancer
        ? (resultat?.rolls ?? []).filter(
            d => !d.isDropped && typeof d.val === 'number' && d.val >= seuilDeComplicationDuLancer!,
        ).length
        : 0;

    /*
      **Les étapes du test** (maquette du 2026-10-22). « Préparer » n'existe que
      si le jeu y a quelque chose : une difficulté, des réserves où puiser, la
      préparation d'Alien… — une étape vide numérotée mentirait sur l'ordre.
    */
    const aPreparer = !!regleWarhammer || !!descripteur.cible || torg || !!destin || !!regleBarbarians || !!regleArkeos || !!reglePendragon || !!regleTraveller || !!reglePenombre || !!regleArgyropee || !!regleCoc || !!regleRuneQuest || !!regleDegenesis || !!regleVampire || !!regleShadowrun || disponiblesPerso.length > 0
        || (apports.length > 0 && !!ficheDeGroupe) || !!regleJetAlien
        || !!(combatAlien && equipementAlien?.proprietes?.munitions)
        || !!descripteur.specialisation || !!(descripteur.difficulte && !descripteur.cible) || !!seuilDeplacable
        || !!descripteur.garde?.specialisations || !!descripteur.garde?.depassement || !!descripteur.garde?.armes
        || !!descripteur.garde?.circonstances || !!descripteur.garde?.hermetiques?.length;
    const issueWarhammer = issueDuCoupWarhammer();
    const numeros = { composer: 1, preparer: 2, lancer: aPreparer ? 3 : 2, resultat: aPreparer ? 4 : 3 };
    /*
      **Le septième lecteur, et il écrivait lui aussi son propre mot.** Le degré
      l'emporte quand le jeu en gradue ; sinon c'est le verdict du compte de
      réussites, qui reste l'autorité sur une réserve. Il se lit en tête du
      résultat, à droite du titre.
    */
    const runequestDuResultat = (resultat as JetDeRuneQuest | null)?.runequest;
    const degenesisDuResultat = (resultat as JetDeDegenesis | null)?.degenesis;
    const vampireDuResultat = (resultat as JetDeVampire | null)?.vampire;
    const shadowrunDuResultat = (resultat as JetDeShadowrun | null)?.shadowrun;
    const verdictDuResultat = resultat && (gardeDuResultat || barbariansDuResultat || arkeosDuResultat || travellerDuResultat || argyropeeDuResultat || runequestDuResultat || degenesisDuResultat || vampireDuResultat || shadowrunDuResultat || cocDuResultat || penombreDuResultat)
        // Le bilan du livre (Crimes p. 385, Barbarians p. 56-59, Arkeos p. 37 et 56, Traveller p. 61, Argyropée p. 44, RuneQuest p. 142, Degenesis p. 19, Vampire p. 120 et 207, COC p. 58, Pénombre p. 32-33), et non le degré générique du moteur.
        ? <span className={'font-black uppercase tracking-widest ' + (resultat.tagSuccess ? 'text-etat-succes' : 'text-etat-danger')}>
            {(arkeosDuResultat ? resultat.libelleDuDegre : undefined) ?? penombreDuResultat?.libelle ?? travellerDuResultat?.libelle ?? gardeDuResultat?.libelle ?? argyropeeDuResultat?.libelle ?? runequestDuResultat?.libelle ?? degenesisDuResultat?.libelle ?? vampireDuResultat?.libelle ?? shadowrunDuResultat?.libelle ?? cocDuResultat?.libelle ?? LIBELLES_DE_BARBARIANS[barbariansDuResultat!.bilan]}
        </span>
        : resultat && !paniqueEnAttente
        && !(regleJetAlien && (suiviJetAlien?.role === 'defenseur' || (suiviJetAlien?.role === 'attaquant' && suiviJetAlien.defense === undefined)))
        ? <EtiquetteDuDegre
            resultat={{ degre: resultat.degre, tagSuccess: v.reussi, libelleDuDegre: resultat.libelleDuDegre }}
            classes={reussi => 'font-black uppercase tracking-widest ' + (reussi ? 'text-etat-succes' : 'text-etat-danger')}
        />
        : null;

    return (
        <div data-panneau-de-jet className="space-y-4">
            <h3 className="sr-only">Lancer un test</h3>

            <Etape numero={numeros.composer} titre="Composer">
                {/*
                    Les composantes que le joueur retient sur sa fiche : celles du
                    seuil, et **celles de la réserve**.

                    Chez Alien le nombre de dés vaut un attribut plus une compétence
                    — le pilote ne savait offrir qu'un nombre fixe, et tous les
                    personnages lançaient la même poignée. Les deux familles se
                    choisissent au même endroit parce que c'est le même geste : le
                    joueur désigne ce qu'il invoque, avant de lancer.
                */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    {composantesARetenir.map(composante => {
                      const sousGroupes = sousGroupesDe(composante);
                      const proposes = champsProposes(composante, template.sections, valeurs, regleWarhammer);
                      return (
                        <label key={composante.id} className="flex flex-col gap-1">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">
                                {composante.label}
                            </span>
                            <select
                                value={choix[composante.id] ?? ''}
                                onChange={e => setChoix(c => ({ ...c, [composante.id]: e.target.value }))}
                                className="bg-app-bg/60 border border-app-border/40 rounded-lg px-3 py-2 text-xs font-bold focus:outline-none focus:border-accent/50"
                            >
                                {/* Facultative : la laisser vide est un choix (Torg, compétence non entraînée). */}
                                <option value="">{composante.facultative ? '— aucune —' : '— choisir —'}</option>
                                {/*
                                    **Un seul sous-groupe ne s'annonce pas.** Coiffer
                                    une liste unique du nom de sa section ajouterait
                                    une ligne qui ne distingue rien — l'`optgroup` ne
                                    sert que là où il y a un choix de sous-groupe à
                                    faire, et c'est le cas de Rêves de Dragons, pas
                                    celui de Dune.
                                */}
                                {sousGroupes.map(section => {
                                    /*
                                      **Un nom n'est pas une valeur** (Nephilim, 2026-10-17) :
                                      le champ qu'un autre désigne par `libelleSur` le nomme,
                                      il ne se lance pas. Et une ligne sans nom saisi —
                                      un Vécu vide — n'a rien à proposer.
                                    */
                                    // Le motif de la composante (le degré d'une formule, pas son aire) et
                                    // les champs nommés : la règle est celle de `champsProposes`.
                                    const options = proposes.filter(p => p.sectionId === section.id)
                                        .map(p => (
                                            <option key={p.id} value={p.id}>
                                                {/* Warhammer : une Compétence se choisit sur son score, pas sur ses Augmentations. */}
                                                {p.label} ({regleWarhammer ? lireLeScore(regleWarhammer, p.id, valeurs)?.score ?? '—'
                                                    : String(valeurs[p.id] ?? section.fields.find(f => f.id === p.id)?.defaultValue)})
                                            </option>
                                        ));
                                    return sousGroupes.length > 1
                                        ? <optgroup key={section.id} label={section.label || section.id}>{options}</optgroup>
                                        : <Fragment key={section.id}>{options}</Fragment>;
                                })}
                            </select>
                        </label>
                      );
                    })}
                </div>

                {/*
                    **Le Vécu retenu, relié à sa liste** (Nephilim, 2026-10-17) : quand le
                    champ choisi tire son nom d'un champ relié à un référentiel, ce que le
                    corpus dit de ce nom s'affiche ici.
                */}
                {composantesARetenir.map(composante => {
                    const champ = template.sections.flatMap(sec => sec.fields).find(f => f.id === choix[composante.id]);
                    const nomDuChamp = champ?.libelleSur ? template.sections.flatMap(sec => sec.fields).find(f => f.id === champ.libelleSur) : undefined;
                    if (!nomDuChamp?.referentiel) return null;
                    const pilote = tousLesPilotes(pilotesPerso).find(d => d.id === campagne?.system)
                        ?? tousLesPilotes(pilotesPerso).find(d => d.templateId === template.id);
                    return <LigneDuReferentiel key={composante.id} pilote={pilote} chemin={nomDuChamp.referentiel} nom={String(valeurs[nomDuChamp.id] ?? '')} />;
                })}

                {/* Warhammer, T13 : au tour d'un Empoigné, ce que le livre lui permet (p. 163). Au poste seulement. */}
                {regleWarhammer && !pourLesJoueurs && combattantWarhammer && (
                    <EmpoignadeEnCours key={`empoignade-de-${combattantWarhammer.id}`} combattant={combattantWarhammer} choisie={forceContreForce}
                        camps={campsDeLaForce()} consigner={direHorsDuJet}
                        forceContreForce={() => {
                            setChoix(c => ({ ...c, [descripteur.seuil![0].id]: champDeForceWarhammer! }));
                            setAdversaireWarhammer({ ...SANS_ADVERSAIRE, cle: `combat:${empoigneurWarhammer!.id}`, champ: champDeForceWarhammer! });
                        }} />
                )}

                {/* Warhammer, T7 : la prière à côté du Test. Le Péché se règle au poste (C13). */}
                {priereWarhammer && regleWarhammer && (
                    <ChoixDeLaPriere key={`priere-de-${personnageId}`} priere={priereWarhammer} inscrites={prieresDeLaFiche(regleWarhammer, valeurs)}
                        regler={r => setReglageDeLaPriere({ ...r, qui: personnageId })}
                        {...(!pourLesJoueurs && ecrireSurLaFiche ? { changerLePeche: (n: number) => {
                            ecrireSurLaFiche({ [regleWarhammer.prieres!.peche]: n });
                            direHorsDuJet('Points de Péché', `${priereWarhammer.peche} → ${n}`);
                        }, colere: { d100: () => DiceEngine.roll(100), consigner: direHorsDuJet,
                            retirerUnPeche: (apres: number) => ecrireSurLaFiche({ [regleWarhammer.prieres!.peche]: apres }) } } : {})} />
                )}

                {/* Warhammer, T10 : le Sort à côté du Test. Les tableaux et l'Interruption restent au poste (Q3). */}
                {sortWarhammer && regleWarhammer && (
                    <ChoixDuSort key={`sort-de-${personnageId}`} sort={sortWarhammer} inscrits={sortsDeLaFiche(regleWarhammer, valeurs)}
                        enCours={lireLaFocalisation(regleWarhammer, valeurs)} joueur={pourLesJoueurs} armure={Math.max(0, ...armuresWarhammer)}
                        regler={r => setReglageDuSort({ ...reglageDuSortIci, ...r, qui: personnageId })}
                        allerA={testsDeMagieWarhammer()} consigner={direHorsDuJet}
                        rounds={sortWarhammer.avant > 0 && roundsDeFocalisation.qui === personnageId && roundsDeFocalisation.sort === sortWarhammer.nom ? roundsDeFocalisation.faits : []}
                        {...(ecrireSurLaFiche ? { vider: viderLaFocalisation } : {})}
                        {...(!pourLesJoueurs ? { poste: { d100: () => DiceEngine.roll(100), options: regleWarhammer.options, calme: calmeDifficileWarhammer() } } : {})} />
                )}

                {/* Le calcul, sous les choix : d'où sortent le seuil et la réserve. */}
                {((descripteur.seuil ?? []).length > 0 || !!descripteur.cible || jet.desEchelonnes.length > 0
                    || jet.desSecondaires > 0 || jet.composantesDeLaReserve.length > 0) && (
                    <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-app-border/40 pt-3">
                        {/* Le seuil, décomposé — on doit voir d'où il sort. Un jeu à
                            réserve pure n'en compose aucun : on ne montre pas un « Seuil 0 »
                            qui se lirait comme une mesure. */}
                        {/* Pénombre : l'harmonique et l'atout ne composent aucun seuil (« 8 + 2 » se lirait comme une somme). */}
                        {/* Warhammer : la valeur modifiée se lit à l'étape 2 ; ici, d'où vient le score nu. */}
                        {regleWarhammer && <ScoreWarhammer calcul={jet.warhammer} />}
                        {((descripteur.seuil ?? []).length > 0 || descripteur.cible) && !reglePenombre && !regleWarhammer && (
                            <div className="flex items-baseline gap-2 text-xs">
                                <span className="text-app-text/40 font-bold uppercase tracking-widest text-ui-9">
                                    {/* COC : la valeur s'ajoute au d20 (« bonus après 1D20 + » de la feuille), ce n'est pas un seuil. */}
                                    {descripteur.cible ? 'Chances' : descripteur.tableDeBonus || destin ? 'Niveau' : regleCoc ? 'Bonus' : 'Seuil'}
                                </span>
                                <span className="font-mono text-lg font-black text-accent">
                                    {jet.seuil}{descripteur.cible ? ' %' : ''}
                                </span>
                                {/*
                                    **L'explication vient du calcul, jamais d'ici.** Joindre
                                    les valeurs par « + » dit vrai sur un jeu qui additionne
                                    et faux sur un jeu qui multiplie : il aurait montré
                                    « 12 + 3 » sous une cible de 78.
                                */}
                                {jet.explicationDuSeuil ? (
                                    <span className="text-app-text/30 font-mono">
                                        = {jet.explicationDuSeuil}
                                        {jet.composantes.length > 0 && (
                                            <span className="ml-1 opacity-60">
                                                ({jet.composantes.map(nomAuSeuil).join(', ')})
                                            </span>
                                        )}
                                    </span>
                                ) : jet.composantes.length > 0 && (
                                    <span className="text-app-text/30 font-mono">
                                        = {jet.composantes.map(c => `${c.valeur}`).join(' + ')}
                                        <span className="ml-1 opacity-60">({jet.composantes.map(nomAuSeuil).join(' + ')})</span>
                                    </span>
                                )}
                            </div>
                        )}

                        {/*
                            **La poignée échelonnée se montre dé par dé.**

                            Un nombre seul — « 2 dés » — ne dirait rien ici : deux D6 et deux
                            D12 ne sont pas le même jet, et c'est la fiche qui décide. Le
                            joueur doit voir « Attribut D10 + Compétence D6 » pour reconnaître
                            son personnage dans ce qu'il lance.
                        */}
                        {jet.desEchelonnes.length > 0 && (
                            <div className="flex items-baseline gap-2 text-xs flex-wrap">
                                <span className="text-app-text/40 font-bold uppercase tracking-widest text-ui-9">Dés</span>
                                {jet.desEchelonnes.map((d, i) => (
                                    <span key={`${d.champ}-${i}`} className="font-mono">
                                        {i > 0 && <span className="text-app-text/30 mr-2">+</span>}
                                        <span className="text-lg font-black text-accent">D{d.faces}</span>
                                        <span className="text-app-text/30 ml-1">({d.label})</span>
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* La réserve, décomposée pour la même raison : un joueur d'Alien
                            doit voir que ses cinq dés sont « Force 4 + Pilotage 1 », et non
                            un nombre tombé du ciel. */}
                        {jet.composantesDeLaReserve.length > 0 && (
                            <div className="flex items-baseline gap-2 text-xs">
                                {/* Degenesis : la valeur d'action avant modificateurs ; les dés modifiés se lisent à l'étape « Préparer ».
                                    Vampire (17/11) : le groupement des traits — afficher les seuls dés ordinaires donnait « 3 = 3 + 2 ». */}
                                <span className="text-app-text/40 font-bold uppercase tracking-widest text-ui-9">{destin ? 'Domaine' : jet.degenesis ? "Valeur d'action" : jet.vampire ? 'Groupement' : 'Réserve'}</span>
                                <span className="font-mono text-lg font-black text-accent">{jet.degenesis ? jet.degenesis.base : jet.vampire ? jet.vampire.base : jet.nombreDeDes}</span>
                                {regleJetAlien ? <span className="text-app-text/50">dés de base + {jet.desSecondaires} dés de Stress, après modificateurs</span> : <span className="text-app-text/30 font-mono">
                                    = {[
                                        ...(descripteur.reserve?.base ? [`${descripteur.reserve.base}`] : []),
                                        ...jet.composantesDeLaReserve.map(c => `${c.valeur}`),
                                        ...(jet.desAchetes > 0 ? [`${jet.desAchetes}`] : []),
                                    ].join(' + ')}
                                    {/* Le Potentiel actuel (Crimes, C2) : les marques se retirent de la réserve. */}
                                    {jet.garde?.atteintes && jet.garde.atteintes.actuel !== jet.garde.atteintes.base
                                        && ` − ${jet.garde.atteintes.base - jet.garde.atteintes.actuel} (atteintes)`}
                                    <span className="ml-1 opacity-60">
                                        ({[
                                            ...(descripteur.reserve?.base ? ['base'] : []),
                                            ...jet.composantesDeLaReserve.map(c => c.champ),
                                            ...(jet.desAchetes > 0 ? ['achetés'] : []),
                                        ].join(' + ')})
                                    </span>
                                </span>}
                            </div>
                        )}

                        {/*
                            **La garde** (Crimes) : combien de dés se gardent, et à quel
                            seuil chacun réussit — on doit voir d'où sortent les deux.
                        */}
                        {jet.garde && (
                            <div data-garde className="flex items-baseline gap-2 text-xs flex-wrap">
                                <span className="text-app-text/40 font-bold uppercase tracking-widest text-ui-9">Gardés</span>
                                <span className="font-mono text-lg font-black text-accent">{jet.garde.quota}</span>
                                <span className="text-app-text/30 font-mono">
                                    {jet.garde.niveau > 0
                                        ? `= ${jet.garde.competence?.label ?? 'compétence'} ${jet.garde.niveau}`
                                        : '— sans compétence, un seul dé'}
                                </span>
                                <span className="ml-3 text-app-text/40 font-bold uppercase tracking-widest text-ui-9">Seuil par dé</span>
                                <span className="font-mono text-lg font-black text-accent">{jet.garde.seuil}</span>
                                <span className="text-app-text/30 font-mono">
                                    {jet.garde.seuilImpose ? 'imposé (angoisse)'
                                        : jet.garde.specialisation ? `spécialisé (${jet.garde.specialisation.label})`
                                            : jet.garde.niveau > 0 ? 'compétent' : 'de base'}
                                    {/* Les circonstances (C0.1) : « seuil de 8 +1 −1 = 8 », p. 390. */}
                                    {!jet.garde.seuilImpose && jet.garde.modificateur !== 0
                                        && ` = ${jet.garde.seuilDeLaCompetence} ${jet.garde.modificateur > 0 ? '+' : '−'} ${Math.abs(jet.garde.modificateur)} (circonstances)`}
                                </span>
                            </div>
                        )}

                        {/* La seconde poule, nommée par le jeu. Elle se montre à part parce
                            qu'elle se compte à part : chez Alien, un 1 sur un dé de stress
                            déclenche la Panique, ce qu'un dé de base ne fait jamais. */}
                        {jet.desSecondaires > 0 && (
                            <div className="flex items-baseline gap-2 text-xs">
                                <span className="text-etat-alerte/60 font-bold uppercase tracking-widest text-ui-9">
                                    {descripteur.reserve?.secondaire?.label ?? (regleVampire ? 'Dés de Soif' : 'Seconde réserve')}
                                </span>
                                <span className="font-mono text-lg font-black text-etat-alerte">{jet.desSecondaires}</span>
                                {jet.composantesDeLaSecondeReserve.length > 0 && (
                                    <span className="text-app-text/30 font-mono">
                                        ({jet.composantesDeLaSecondeReserve.map(c => c.champ).join(' + ')})
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/*
                    Ce que le calcul a dû supposer — hors de la table du livre, borné
                    à son dernier palier — s'affiche **avec les remarques du pilote**,
                    plus bas, et pas ici : le panneau en a déjà un endroit, et deux
                    listes de la même chose finissent par diverger.
                */}

                {/*
                    Ce qui manque se dit. Un champ absent de la fiche est une erreur
                    de configuration du pilote, et le joueur doit savoir pourquoi le
                    bouton refuse plutôt que de le voir grisé sans explication.
                */}
                {jet.avertissements.length > 0 && (
                    <ul className="space-y-1">
                        {jet.avertissements.map((a, i) => (
                            <li key={i} className="flex items-start gap-2 text-ui-11 text-etat-alerte/70">
                                <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {a}
                            </li>
                        ))}
                    </ul>
                )}

                {/*
                    Ce qui s'est raccordé malgré une dérive du pilote. Plus discret
                    que les avertissements — le jet est juste et part —, mais dit :
                    un défaut silencieux finit toujours par coûter plus cher qu'une
                    ligne de texte.
                */}
                {jet.remarques.length > 0 && (
                    <ul className="space-y-1">
                        {jet.remarques.map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-ui-10 text-app-text/35">
                                <Info size={11} className="mt-0.5 shrink-0" /> {r}
                            </li>
                        ))}
                    </ul>
                )}
            </Etape>

            {aPreparer && (
                <Etape numero={numeros.preparer} titre={regleJetAlien ? 'Préparer le test Alien' : 'Préparer'}
                    className="[&>[data-preparation-alien]]:border-0 [&>[data-preparation-alien]]:p-0 [&>[data-preparation-alien]>p:first-child]:hidden">
                    {/*
                        L'ajustement de difficulté, quand la cible se calcule. Il ne
                        s'affiche que là : sur un jeu qui compte des réussites, il n'a
                        aucun sens, et deux réglages nommés « difficulté » côte à côte
                        seraient exactement le piège que ce chantier a défait.
                    */}
                    {descripteur.cible && (
                        <div className="flex items-center gap-2 text-xs">
                            <span className="text-app-text/40 font-bold uppercase tracking-widest text-ui-9">
                                Difficulté
                            </span>
                            <input
                                type="range"
                                min={-10}
                                max={7}
                                value={ajustementDeDifficulte}
                                onChange={e => setAjustementDeDifficulte(Number(e.target.value))}
                                className="flex-1 accent-accent"
                            />
                            <span className="font-mono font-black text-accent w-8 text-right">
                                {ajustementDeDifficulte > 0 ? `+${ajustementDeDifficulte}` : ajustementDeDifficulte}
                            </span>
                        </div>
                    )}

                    {/*
                        **Les malus de péril, dits avant de lancer.** Ils retirent au
                        Domaine (donc aux dés de destin) et au Talent ; on nomme les états
                        qui les causent, pour que le joueur sache d'où vient le moins.
                    */}
                    {torg && (
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                            <label className="flex items-center gap-2">
                                <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Échec critique sur</span>
                                <select
                                    value={plageCritique}
                                    onChange={e => setPlageCritique(Number(e.target.value))}
                                    data-plage-critique
                                    title="Le livre l'étend selon le risque : rafale, axiomes, certains Atouts et pouvoirs"
                                    className="bg-app-bg/60 border border-app-border/40 rounded-lg px-2 py-1 text-ui-11 font-bold focus:outline-none focus:border-accent/50"
                                >
                                    <option value={1}>1</option>
                                    <option value={2}>1 – 2</option>
                                    <option value={3}>1 – 3</option>
                                    <option value={4}>1 – 4</option>
                                </select>
                            </label>
                            <label className="flex items-center gap-2" title="Livre p. 122 : −2 par cible supplémentaire ; toutes les cibles touchées subissent les dommages">
                                <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Cibles</span>
                                <select
                                    value={cibles}
                                    onChange={e => setCibles(Number(e.target.value))}
                                    data-cibles-multiples
                                    className="bg-app-bg/60 border border-app-border/40 rounded-lg px-2 py-1 text-ui-11 font-bold focus:outline-none focus:border-accent/50"
                                >
                                    {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}{n > 1 ? ` (−${malusDesCiblesMultiples(n)})` : ''}</option>)}
                                </select>
                            </label>
                            {malusTorg > 0 && (
                                <span className="text-etat-alerte/80" data-malus-de-torg>
                                    Malus : −{malusTorg} au total d'action — {raisonsDuMalusTorg}
                                </span>
                            )}
                            {unDePlusDeLaCarte && (
                                <span className="text-etat-succes/80" data-un-de-plus-de-la-carte>
                                    La carte d’Action accorde « Un de plus ! » aux Héros ce round.
                                </span>
                            )}
                            {!entraine && <span className="text-app-text/40 italic">Sans compétence : seul le 10 explose, pas le 20.</span>}
                            {champMagique && descripteur.torg?.choc && ecrireSurLaFiche && (
                                <label className="flex items-center gap-2" data-loi-de-la-magie
                                    title={`${loiMagie?.nom ?? 'Loi de la Magie'} : +1 par point de Choc, jusqu'aux rangs de la compétence (${rangsMagiques}). Annoncé avant le jet, il ne se récupère pas avant la fin du sort.`}>
                                    <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Choc volontaire</span>
                                    <input type="number" min={0} max={rangsMagiques} value={chocVolontaire}
                                        onChange={e => setChocVolontaire(Math.max(0, Math.min(rangsMagiques, Number(e.target.value) || 0)))}
                                        className="w-14 bg-app-bg/60 border border-app-border/40 rounded-lg px-2 py-1 text-xs font-mono font-bold focus:outline-none focus:border-accent/50" />
                                    <span className="text-app-text/40">max {rangsMagiques}</span>
                                </label>
                            )}
                            {annulation && ecrireSurLaFiche && descripteur.torg?.possibilites && (
                                <button
                                    type="button"
                                    disabled={possibilitesTorg <= 0}
                                    onClick={annuler}
                                    title="Une Possibilité, un test de Réalité contre ND 10 — avant que les dommages de l'attaque ne prennent effet"
                                    className="ml-auto px-3 py-1 rounded-lg border border-accent/40 bg-accent/10 text-accent text-ui-10 font-bold hover:bg-accent/20 transition-colors disabled:opacity-30"
                                >
                                    Annulation des dommages ({possibilitesTorg})
                                </button>
                            )}
                        </div>
                    )}

                    {destin && (malus.domaines > 0 || malus.talents > 0) && (
                        <p className="text-ui-11 text-etat-alerte/80">
                            Malus : {malus.domaines > 0 && `−${malus.domaines} au Domaine`}
                            {malus.domaines > 0 && malus.talents > 0 && ', '}
                            {malus.talents > 0 && `−${malus.talents} au Talent`} — {malus.etats.join(', ')}
                        </p>
                    )}

                    {destin && (
                        <div data-destin className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Provoquer le destin</span>
                            <button
                                type="button"
                                onClick={() => setDesDeDestin(Math.max(0, desLances - 1))}
                                aria-label="Un dé de destin de moins"
                                className="p-1 rounded-md bg-app-bg/60 border border-app-border/40 hover:border-accent/40 transition-colors"
                            ><Minus size={12} /></button>
                            <span className="font-mono text-sm font-black w-6 text-center">{desLances}</span>
                            <button
                                type="button"
                                disabled={desLances >= plafondDuDestin}
                                onClick={() => setDesDeDestin(Math.min(plafondDuDestin, desLances + 1))}
                                aria-label="Un dé de destin de plus"
                                className="p-1 rounded-md bg-app-bg/60 border border-app-border/40 hover:border-accent/40 transition-colors disabled:opacity-30"
                            ><Plus size={12} /></button>
                            <span className="text-app-text/40">
                                sur {plafondDuDestin} — niveau {niveauDuDestin}
                                {desLances === 0 && ' : sans dé, le Talent seul contre la difficulté'}
                            </span>
                        </div>
                    )}

                    {disponiblesPerso.length > 0 && (
                        <ApportsDuGroupe
                            titre="Puiser dans ses réserves"
                            disponibles={disponiblesPerso}
                            choixDuJoueur={{}}
                            onChoisir={() => { /* un seul stock par réserve */ }}
                            onEngager={(id, points) => setEngagesPerso(e => ({ ...e, [id]: points }))}
                            resteDe={(_id, champ) => Math.max(0, niveauDuGroupe(valeurs, champ))}
                        />
                    )}

                    {apports.length > 0 && ficheDeGroupe && (
                        <ApportsDuGroupe
                            titre={`Puiser dans la ${ficheDeGroupe.libelle}`}
                            disponibles={disponibles}
                            choixDuJoueur={choixDesApports}
                            onChoisir={(id, champ) => {
                                setChoixDesApports(c => ({ ...c, [id]: champ }));
                                setEngages(e => ({ ...e, [id]: 0 }));
                            }}
                            onEngager={(id, points) => setEngages(e => ({ ...e, [id]: points }))}
                            resteDe={resteDe}
                        />
                    )}

                    {regleJetAlien && <PreparationAlien reglages={reglagesAlien} changer={setReglagesAlien} equipements={equipements} tir={tirAlien} />}
                    {regleJetAlien && effetsDuJet.length > 0 && <EquipementPorte effets={effetsDuJet} coches={effetsCoches} total={bonusDEquipement}
                        basculer={cle => setEffetsCoches(c => { const s = new Set(c); if (s.has(cle)) s.delete(cle); else s.add(cle); return s; })} />}
                    {combatAlien && equipementAlien?.proprietes?.munitions && <MunitionsAlien arme={equipementAlien} suivi={etatCombatAlien}
                        rapide={String(valeursAlien[combatAlien.talents] ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes('rechargement rapide')}
                        agir={(action,nombre,vide) => {
                            const s = lireLeCombatAlien({ ...valeursAlien, ...(refAlien.current.base === valeurs ? refAlien.current.maj : {}) });
                            const id = equipementAlien.id, a = s.armes[id];
                            if (action === 'recharger') { const apres = rechargerUneArme(s,id); if (apres !== s) { ecrireAlien({ [CLE_COMBAT_ALIEN]: apres }); redire('Rechargement', { total: 0, modifier: 0, rolls: [], totalDisplay: `${equipementAlien.nom} rechargée : un chargeur complet consommé ; action ${String(valeursAlien[combatAlien.talents] ?? '').toLowerCase().includes('rechargement rapide') ? 'rapide' : 'lente'}.` }); } }
                            else if (action === 'reserve' && a) ecrireAlien({ [CLE_COMBAT_ALIEN]: { ...s, armes: { ...s.armes, [id]: { ...a, chargeurs: nombre } } } });
                            else if (action === 'initialiser' && !a) ecrireAlien({ [CLE_COMBAT_ALIEN]: { ...s, armes: { ...s.armes, [id]: { vide, chargeurs: nombre } } } });
                        }} />}

                    {/*
                        Pas de champ pour ce que le jeu ne fixe pas : un sélecteur de
                        difficulté sur un jeu qui n'en a pas invite à en inventer une.

                        **Et pas non plus quand une cible est calculée.** Le
                        commentaire de l'ajustement, plus haut, affirmait que « deux
                        réglages nommés difficulté côte à côte » étaient le piège
                        « que ce chantier a défait ». Il ne l'était pas : les deux
                        gardes sont indépendants, et rien n'empêchait un pilote de
                        déclarer `cible` **et** `difficulte`. Le pilote de Rêves de
                        Dragons le faisait, et les deux s'affichaient — vu sur une
                        capture de David le 2026-08-23.

                        *L'exclusivité doit être écrite, pas supposée.* Ici la cible
                        l'emporte, comme partout ailleurs.
                    */}
                    {/*
                        **La spécialisation** (Star Trek) : cochée, chaque dé égal ou
                        inférieur à la composante nommée vaut deux réussites. La borne
                        se dit à côté, pour qu'on voie ce qu'elle change.
                    */}
                    {regleDune && <PreparationDune choix={choixDune} changer={c => setChoixDune(x => ({ ...x, ...c }))}
                        maxime={maximeDune} indisponible={suiviDune.bafoues.includes(principeDune)} determination={determinationDune}
                        specialisations={lignesDune(valeursDune[regleDune.specialisations])} retenirSpecialisation={s => setSpecialisation(!!s)} recupere={suiviDune.recuperes.includes(principeDune)}
                        peutEcrire={!!ecrireSurLaFiche} verrouille={!!duneDuLancer && !duneDuLancer.bilan.clos} meneur={!pourLesJoueurs} />}
                    {descripteur.specialisation && (
                        <label className="flex items-center gap-2" title="Chaque dé inférieur ou égal à cette valeur vaut deux réussites">
                            <input
                                type="checkbox"
                                checked={specialisation}
                                onChange={e => setSpecialisation(e.target.checked)}
                                className="accent-current"
                            />
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">
                                {descripteur.specialisation.label}
                                {specialisation && jet.doubleSous > (descripteur.critique ?? 0) && ` (critique ≤ ${jet.doubleSous})`}
                            </span>
                        </label>
                    )}

                    {/*
                        **La spécialisation d'un jet gardé** (Crimes) : seulement celles que
                        la fiche coche pour la compétence retenue. Appropriée, elle baisse le
                        seuil de chaque dé à 7 ; c'est au meneur d'en juger.
                    */}
                    {regleNephilim && (
                        <PreparationNephilim jet={jet.nephilim} choix={choixNephilim} changer={c => setChoixNephilim(x => ({ ...x, ...c }))} />
                    )}
                    {regleStarTrek && (
                        <PreparationStarTrek
                            choix={choixStarTrek}
                            changer={c => {
                                setChoixStarTrek(x => ({ ...x, ...c }));
                                // En opposition, la difficulté est le nombre de réussites du réactif (p. 256).
                                if (c.opposition) setDifficulte(oppositionDeLaTache(c.opposition.reussites, c.opposition.facteurs, 0).difficulte);
                            }}
                            choisirLaNature={nature => {
                                setChoixStarTrek(x => ({ ...x, nature }));
                                // Corps à corps : Audace + Sécurité, difficulté 1 ; à distance : Maîtrise + Sécurité, difficulté 2 (p. 290).
                                const [attr, fonc] = descripteur.seuil ?? [];
                                if (nature !== 'test' && attr && fonc) {
                                    setChoix(c => ({ ...c, [attr.id]: nature === 'melee' ? 'audace' : 'maitrise', [fonc.id]: 'securite' }));
                                    setDifficulte(nature === 'melee' ? 1 : 2);
                                }
                            }}
                            determination={determinationStarTrek}
                            difficulte={difficulte}
                            vaisseau={vaisseauStarTrek}
                            reussirSansLancer={() => redire(`${jet.composantes.map(c => c.label).join(' + ') || 'Tâche'} · difficulté 0`,
                                { total: 0, modifier: 0, rolls: [], tagSuccess: true, totalDisplay: 'Réussie sans lancer : ni Impulsion ni complication (p. 254).' })}
                        />
                    )}
                    {regleTraveller && (
                        <PreparationTraveller choix={choixTraveller} setChoix={setChoixTraveller} mdDeLaFiche={jet.seuil} />
                    )}
                    {regleTraveller && talentTraveller && (
                        <PsioniqueTraveller talent={talentTraveller} psi={psiTraveller}
                            resultat={travellerDuLancer && travellerDuResultat && travellerDuLancer.competence === choix.competence
                                ? { effet: travellerDuResultat.effet, compte: travellerDuLancer.compte } : null}
                            poserLaDifficulte={cible => setChoixTraveller(c => ({ ...c, difficulte: cible }))}
                            {...(ecrireTraveller && champDeLaPsiTraveller ? { depenser: depenserLaPsiTraveller } : {})} />
                    )}
                    {regleBarbarians && (
                        <PreparationBarbarians choix={choixBarbarians} setChoix={setChoixBarbarians} seuil={jet.seuil} />
                    )}
                    {regleArkeos && audaceArkeos && (
                        <PreparationArkeos choix={choixArkeos} setChoix={setChoixArkeos} trait={jet.seuil} audace={audaceArkeos}
                            {...(regleArkeos.intrigue && monnaie && monnaie.ressourcesDeTable.some(r => r.id === regleArkeos.intrigue)
                                ? { intrigue: valeurDe(monnaie.ressourcesDeTable, etatDesReserves, regleArkeos.intrigue) } : {})} />
                    )}
                    {regleMalefices && (
                        <PreparationMalefices biographie={biographieMalefices} setBiographie={setBiographieMalefices}
                            bornes={regleMalefices.biographie ?? { min: -3, max: 3 }} seuil={seuilMalefices} baisse={baisseMalefices}
                            lames={lamesMalefices} setLames={lames => setLamesChoisiesMalefices({ personnageId, lames })}
                            affrontement={affrontementMalefices} setAffrontement={setAffrontementMalefices}
                            contact={capaciteDeContact(regleMalefices, valeurs)} />
                    )}
                    {/* La confrontation et le Grand Art (M5, M6, 09/12) : chez le meneur seul, le Fluide est secret (p. 239, 245). */}
                    {regleMalefices && !pourLesJoueurs && (
                        <MaleficesDuMeneur regle={regleMalefices} valeurs={valeursMalefices}
                            {...(ecrireSurLaFiche ? { ecrire: ecrireMalefices } : {})} consigner={redire}
                            // Les disciples d'un rituel : les PJ de la campagne sur ce gabarit (09/12/2026).
                            {...(personnageId ? { personnageId } : {})} {...(campaignId ? { campagneId: campaignId } : {})} gabaritId={template.id} />
                    )}
                    {reglePendragon && reglePendragon.passions?.includes(champPendragon ?? '') && choixPendragon.opposition === 'aucune' && lireSuiviPassions(valeurs) && (
                        <label className="flex items-center gap-2 min-h-11 text-sm text-app-text"><input type="checkbox" checked={decisionPassionPendragon} onChange={e => setDecisionPassionPendragon(e.target.checked)} />Test de décision (sans invocation)</label>
                    )}
                    {reglePendragon && (
                        <PreparationPendragon choix={choixPendragon} setChoix={setChoixPendragon} mouvement={mouvementPendragon}
                            valeur={gloirePendragon ? valeurDeGloire! : auMouvementPendragon ? mouvementPendragon! : valeurDuJetPendragon + modDirigePendragon}
                            rixe={rixePendragon} equitation={equitationPendragon} perdusDuDestrier={perdusDuDestrierPendragon}
                            {...(montureDuJourPendragon ? { monture: { nom: montureDuJourPendragon.libelle, entrainee: montureDuJourPendragon.entraine, pansage: etatDeLaMonturePendragon?.pansage ?? 0 } } : {})}
                            diriges={dirigesPreparesPendragon}
                            {...(inspirationPendragon ? { inspiration: {
                                texte: `${LIBELLES_D_INSPIRATION[inspirationPendragon.etat]} par ${inspirationPendragon.libelle}, +${inspirationPendragon.bonus}`,
                                ...(inspirationPendragon.attribut ? { liee: nomPendragon(inspirationPendragon.attribut) } : {}),
                                ...(inspirationDuJetPendragon && modificateurDInspiration(inspirationDuJetPendragon, champPendragon, reglePendragon)
                                    ? { effet: modificateurDInspiration(inspirationDuJetPendragon, champPendragon, reglePendragon) } : {}),
                                peutLier: !inspirationPendragon.attribut && peutRecevoirPendragon, lier: lierInspirationPendragon,
                                setLier: setLierInspirationPendragon,
                                ...(ecrireSurLaFiche ? { finir: () => { ecrireSurLaFiche({ [CLE_INSPIRATION]: null }); setLierInspirationPendragon(false); } } : {}),
                            } } : {})}
                            {...(avariceParLeBonus(champPendragon, jet.seuil, template.sections)
                                ? { rappel: 'Égoïste au-delà de 20 : le livre donne l’Avarice, dont le meneur choisit l’objet ; à inscrire sur une ligne « Trait dirigé » (p. 72).' } : {})}
                            interieurs={interieursPendragon} {...(traitCelebrePendragon ? { traitCelebre: traitCelebrePendragon } : {})}
                            caracteristique={!gloirePendragon && caracteristiquePendragon}
                            {...(reglePendragon.gloire ? { valeurDeGloire: valeurDeGloire ?? null } : {})} />
                    )}
                    {reglePenombre && (
                        <PreparationPenombre choix={choixPenombre} setChoix={setChoixPenombre} reserve={jet.penombre}
                            atouts={atoutsPenombre} conscience={consciencePenombre} collegiale={collegialePenombre}
                            recompte={peutRecompterPenombre && taillePenombre !== undefined && tailleAttenduePenombre !== undefined ? {
                                taille: taillePenombre, attendue: tailleAttenduePenombre,
                                recompter: () => {
                                    const dit = recompterPenombre();
                                    if (dit) redire('Pénombre · réserve collégiale', { total: 0, modifier: 0, rolls: [], totalDisplay: dit });
                                },
                            } : undefined} />
                    )}
                    {regleArgyropee && (
                        <PreparationArgyropee choix={choixArgyropee} setChoix={setChoixArgyropee} seuil={jet.seuil} metiers={metiersArgyropee}
                            competences={competencesArgyropee} opposition={bilanOppositionArgyropee && !bilanOppositionArgyropee.issue ? bilanOppositionArgyropee : null}
                            faveur={prieresArgyropee} />
                    )}
                    {regleArgyropee?.panache && panacheArgyropee !== undefined && ecrireSurLaFiche && (
                        <JourneeArgyropee panache={panacheArgyropee} sante={santeArgyropee} prieres={prieresArgyropee}
                            offrande={regleArgyropee.guigne ? nombreArgyropee(regleArgyropee.guigne.offert) : undefined}
                            silenciada={silenciadaArgyropee} reveil={reveilArgyropee} manger={mangerArgyropee} exuberance={exuberanceArgyropee} />
                    )}
                    {magieDuPilote && panacheArgyropee !== undefined && ecrireSurLaFiche && (
                        <MagieArgyropee sorts={sortsArgyropee} double={doubleHumeurArgyropee} panache={panacheArgyropee}
                            combat={Math.max(0, nombreArgyropee(magieDuPilote.combat))} exprimer={exprimerUnSortArgyropee} finDuCombat={finDuCombatArgyropee} />
                    )}
                    {regleCoc?.suivi && attaqueCoc && <DefenseCibleCoc choisir={defense => setChoixCoc(c => ({ ...c, difficulte: defense }))} cleInitiale={cocDuCombattant?.cible} />}
                    {regleCoc?.heroisme && regleCoc.evolution && <HeroismeCoc regle={regleCoc} valeurs={valeursCoc} ecrire={ecrireCoc} consigner={texte => redire(`${nomCoc} · héroïsme COC`, { total: 0, modifier: 0, rolls: [], totalDisplay: texte })} />}
                    {regleCoc?.psychisme && <PsychismeCoc regle={regleCoc} valeurs={valeursCoc} ecrire={ecrireCoc} joueur={pourLesJoueurs} consigner={texte => redire(`${nomCoc} · psychisme COC`, { total: 0, modifier: 0, rolls: [], totalDisplay: texte })} />}
                    {regleCoc?.voies && <CapacitesCoc regle={regleCoc} valeurs={valeursCoc} ecrire={ecrireCoc} consigner={() => {}} choix={choixCoc} setChoix={setChoixCoc} champ={champCoc} />}
                    {regleCoc && prepCoc && (
                        <PreparationCoc choix={choixCoc} setChoix={setChoixCoc} prep={prepCoc} attaque={attaqueCoc}
                            physiqueParDefaut={!!champCoc && (regleCoc.physiques ?? []).includes(champCoc)}
                            sante={etatDeSanteCoc ? `${etatDeSanteCoc.label}, −${malusDeSante(echelonsCoc, prepCoc.des, lireProfilCoc(valeursCoc))}` : undefined}
                            blues={modeleCoc === 'blues'} />
                    )}
                    {regleWarhammer && <PreparationWarhammer choix={choixWarhammer} setChoix={setChoixWarhammer} calcul={jet.warhammer}
                        avantageDuPlateau={avantageDuPlateau} etats={{ portes: etatsWarhammer, reglages: reglagesDesEtats, regler: setReglagesDesEtats }}>
                        <ChoixDeLArme libelle="Arme du Test" armes={armesWarhammer} arme={armeWarhammer} regler={reglage => { setDeclaree(''); setArmeReglee({ champ: champWarhammer, reglage }); }} />
                    </PreparationWarhammer>}
                    {regleWarhammer && !pourLesJoueurs && natureMagieWarhammer !== 'focalisation' && (
                        <AdversaireWarhammer incantation={natureMagieWarhammer === 'incantation'} regle={regleWarhammer} composantes={composantesARetenir} sections={template.sections}
                            lanceur={personnageId} nature={natureWarhammer} reglage={adversaireWarhammer} setReglage={setAdversaireWarhammer} regleDuCoup={regleDuCoupWarhammer} />
                    )}
                    {peutEmpoigner && <DeclarerLEmpoignade empoigner={empoignadeDeclaree} changer={oui => setDeclaree(oui ? cleDeLaDeclaration : '')}
                        arme={armeDuTest(armesWarhammer, natureWarhammer, armeChoisieWarhammer ?? {})?.nom} />}
                    {viseAuPlateau?.warhammer?.monture && <ViserWarhammer cavalier={viseAuPlateau.name} visee={viseeWarhammer} viser={v => setViseeReglee(v === 'monture' ? cleDuDuel : '')} />}
                    {(['lanceur', 'adverse'] as const).map(pour => (
                        <SituationWarhammer key={pour} situations={situationsDe(pour)} {...(pour === 'adverse' ? { pour: cibleAuPlateauWarhammer?.name ?? '' } : {})}
                            basculer={cle => setSituationsRenversees(s => (s.includes(cle) ? s.filter(x => x !== cle) : [...s, cle]))} />
                    ))}
                    {chargePossible && <ChargeMontee cavalier={attaquantAuPlateau!.name} force={forceDeLaMonture} allumee={chargeMontee}
                        basculer={() => setChargeReglee(chargeMontee ? '' : cleDuDuel)} />}
                    {regleWarhammer && !pourLesJoueurs && <DeDejaLance valeur={deSaisiWarhammer} changer={setDeSaisiWarhammer}
                        {...(regleWarhammer.reserves ? { chance: { dr: drSaisiWarhammer, changer: setDrSaisiWarhammer } } : {})} />}
                    {regleRuneQuest && (
                        <PreparationRuneQuest choix={choixRuneQuest} setChoix={setChoixRuneQuest} calcul={jet.runequest}
                            {...(auSolDuJet ? { auSol: auSolDuJet } : {})}
                            {...(cibleAuSolDuJet ? { cibleAuSol: cibleAuSolDuJet } : {})} />
                    )}
                    {regleShadowrun && (
                        <PreparationShadowrun choix={choixShadowrun} setChoix={setChoixShadowrun} reserve={jet.shadowrun}
                            difficulte={difficulte} setDifficulte={setDifficulte} anarchy={anarchyShadowrun} />
                    )}
                    {regleShadowrun?.opposition && <OppositionAuJetShadowrun choix={choixShadowrun} setChoix={setChoixShadowrun} />}
                    {regleShadowrun?.table && <div className="flex flex-wrap gap-3 text-xs"><label><input type="checkbox" checked={!!choixShadowrun.planification} onChange={e => setChoixShadowrun(c => ({ ...c, planification: e.target.checked }))} /> Test de planification</label>{choixShadowrun.planification && <label><input type="checkbox" checked={!!choixShadowrun.tempsLimite} onChange={e => setChoixShadowrun(c => ({ ...c, tempsLimite: e.target.checked }))} /> Temps limité : 2 succès par point</label>}</div>}
                    {regleShadowrun?.rigging && !!flotteShadowrun?.length && <div data-rigging-au-jet className="flex flex-wrap items-center gap-3 text-xs"><label>Action liée au véhicule <select aria-label="Véhicule du jet" className="rounded-md border border-app-border/40 bg-app-bg p-1" value={choixShadowrun.rigging?.vehicule.id ?? ''} onChange={e => { const v = flotteShadowrun.find(x => x.id === e.target.value); setChoixShadowrun(c => ({ ...c, rigging: v ? { vehicule: v, personnageId: personnageId ?? '', pilotage: true } : undefined })); }}><option value="">Aucun</option>{flotteShadowrun.map(v => <option key={v.id} value={v.id}>{v.nom}</option>)}</select></label>{choixShadowrun.rigging && <label><input type="checkbox" checked={choixShadowrun.rigging.pilotage} onChange={e => setChoixShadowrun(c => ({ ...c, rigging: c.rigging ? { ...c.rigging, pilotage: e.target.checked } : undefined }))} /> Test de Pilotage (défense comprise)</label>}</div>}
                    {regleShadowrun?.matrice && ecrireSurLaFiche && <MatriceShadowrun regle={regleShadowrun} valeurs={valeurs}
                        appliquer={ecrireSurLaFiche} consigner={texte => consignerLeJet({ titre: 'Shadowrun · Matrice', totalDisplay: texte })}
                        choix={choixShadowrun} setChoix={setChoixShadowrun} />}
                    {regleDegenesis && (
                        <PreparationDegenesis choix={choixDegenesis} setChoix={setChoixDegenesis} reserve={jet.degenesis}
                            difficulte={difficulte} setDifficulte={setDifficulte} ego={egoDegenesis}
                            combat={etatDegenesis && combattantDegenesis ? {
                                nom: combattantDegenesis.name, restantes: actionsRestantes(etatDegenesis),
                                bonus: bonusDeLaProchaineAction(etatDegenesis), action: actionDuRoundDegenesis, setAction: setActionDegenesis,
                            } : undefined}
                            armes={combatDegenesis && jet.composantesDeLaReserve.some(c => combatDegenesis.attaques.includes(c.champ))
                                ? combatDegenesis.armes.flatMap(a => {
                                    const libelle = String(valeurs[a.nom] ?? '').trim();
                                    return libelle ? [{ cle: a.nom, libelle, maniabilite: maniabiliteDe(valeurs, a) }] : [];
                                }) : undefined}
                            arme={armeDegenesis} setArme={setArmeDegenesis} />
                    )}
                    {regleVampire && (
                        <PreparationVampire choix={choixVampire} setChoix={setChoixVampire} reserve={jet.vampire}
                            difficulte={difficulte} setDifficulte={setDifficulte}
                            specialites={(() => {
                                // Le texte des spécialités : le champ que la compétence retenue nomme par `libelleSur` (p. 118).
                                const champs = template.sections.flatMap(sec => sec.fields);
                                // Seule une compétence (`libelleEnPrecision`) porte ses spécialités : le nom d'une
                                // discipline ou d'un groupement d'antagoniste n'en est pas une (17/11, « — Armes à feu »).
                                const texte = jet.composantesDeLaReserve
                                    .map(c => champs.find(f => f.id === c.champ))
                                    .map(f => (f?.libelleEnPrecision ? f.libelleSur : undefined))
                                    .map(cle => (cle ? String(valeursVampire[cle] ?? '').trim() : ''))
                                    .find(Boolean);
                                return texte || undefined;
                            })()}
                            exalter={ecrireSurLaFiche ? exalterVampire : undefined} dernierTest={exaltationVampire}
                            pistes={pistesVampire}
                            regenerer={ecrireSurLaFiche && pistesVampire ? regenererVampire : undefined}
                            regeneration={regenerationParExaltation(regleVampire.puissance ? valeursVampire[regleVampire.puissance] : 0)}
                            debutDePartie={ecrireSurLaFiche && pistesVampire && recuperationVampire !== undefined ? debutDePartieVampire : undefined}
                            recuperation={recuperationVampire} />
                    )}
                    {regleDegenesis && contaminationDegenesis && (
                        <StimulationEtPotentielAuJet bonus={bonusDeStimulation} prise={stimulationPrise} setPrise={setStimulationPrise}
                            potentiels={potentielsDegenesis} potentiel={potentielDegenesis} setPotentiel={setPotentielDegenesis} />
                    )}
                    {liesDegenesis && (
                        <PreparationDesJetsLies aides={aidesDuPersonnage} prendreLesAides={prendreLesAidesDegenesis} setPrendreLesAides={setPrendreLesAidesDegenesis}
                            report={reportDuPersonnage} prendreLeReport={prendreLeReportDegenesis} setPrendreLeReport={setPrendreLeReportDegenesis}
                            aideVers={aideVersDegenesis} setAideVers={setAideVersDegenesis} candidats={aidablesDegenesis} />
                    )}
                    {regleSymbaroum && (
                        <PreparationSymbaroum
                            nature={jet.composantes[0]?.champ && jet.composantes[0].champ === regleSymbaroum.defense ? 'defense' : natureSymbaroum}
                            changer={nature => {
                                setNatureSymbaroum(nature);
                                // La Défense se jette sur sa valeur secondaire (p. 164) ; un Talent peut en substituer une autre.
                                const composante = descripteur.seuil?.[0]?.id;
                                if (nature === 'defense' && composante && regleSymbaroum.defense) setChoix(c => ({ ...c, [composante]: regleSymbaroum.defense! }));
                            }}
                            grievement={optionsSymbaroum.degatsCritiques && lireSymbaroum(valeursSymbaroum).grievementTouche
                                ? { appliquer: () => setModificateur('desavantage') } : undefined}
                        />
                    )}
                    {descripteur.garde?.specialisations && (
                        <label className="flex items-center gap-2">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Spécialisation</span>
                            <select
                                value={jet.garde?.specialisation?.champ ?? ''}
                                onChange={e => setSpecialisationDeLaGarde(e.target.value)}
                                disabled={!jet.garde?.niveau || !jet.garde.specialisationsPossibles.length}
                                className="min-w-32 bg-app-bg/60 border border-app-border/40 rounded-lg px-2 py-1 text-ui-11 font-bold focus:outline-none focus:border-accent/50 disabled:opacity-40"
                            >
                                <option value="">
                                    {jet.garde?.specialisationsPossibles.length ? '— aucune —' : '— aucune cochée —'}
                                </option>
                                {jet.garde?.specialisationsPossibles.map(sp => (
                                    <option key={sp.champ} value={sp.champ}>{sp.label}</option>
                                ))}
                            </select>
                        </label>
                    )}

                    {/* **L'attaque** (Crimes, C6) : l'arme, la distance, l'opposition et la cible. */}
                    {descripteur.garde?.armes && (
                        <PreparationDeLAttaque reglages={reglagesDAttaque} atteintes={descripteur.garde.atteintes}
                            changer={r => setReglagesDAttaque(x => ({ ...x, ...r }))} />
                    )}
                    {/* Les circonstances du seuil (C0.1) : au tir, distance, cible, taille, angoisse. */}
                    {descripteur.garde?.circonstances && (
                        <CirconstancesDuSeuil circonstances={circonstances} tir={tirDeCrimes} angoisse={angoisseDuTireur}
                            changer={c => setCirconstances(x => ({ ...x, ...c }))}
                            seuilImpose={seuilDeBaseImpose} imposer={setSeuilDeBaseImpose} />
                    )}

                    {/*
                        **Une action hermétique** (Crimes, C0.3, p. 323-325) : on ne la tente
                        pas sans la spécialisation. Le menu liste celles de la compétence
                        retenue ; choisir une spécialisation que la fiche ne coche pas refuse
                        le jet, et le panneau dit pourquoi.
                    */}
                    {!!jet.garde?.hermetiques.length && (
                        <label className="flex items-center gap-2" title="Une action qui relève d'une compétence hermétique ne se tente pas sans la posséder">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Action hermétique</span>
                            <select value={jet.garde.actionHermetique?.champ ?? ''} onChange={e => setActionHermetique(e.target.value)} data-action-hermetique
                                className="bg-app-bg/60 border border-app-border/40 rounded-lg px-2 py-1 text-ui-11 font-bold focus:outline-none focus:border-accent/50">
                                <option value="">— non —</option>
                                {jet.garde.hermetiques.map(h => (
                                    <option key={h.champ} value={h.champ}>{h.label}{h.possede ? '' : ' (non possédée)'}</option>
                                ))}
                            </select>
                        </label>
                    )}

                    {/*
                        **Se dépasser** (Crimes, C3) : le livre veut l'annonce **avant** de
                        jeter les dés (p. 385). Une passion ou une conviction engagée, ou le
                        combat (une fois, p. 389) ; le meneur en juge.
                    */}
                    {jet.garde?.depassement && (
                        <label className="flex items-center gap-2"
                            title={jet.garde.depassement.raison
                                ?? 'Une passion ou une conviction est engagée (ou un combat) : le meneur en juge. Chaque réussite gardée en plus coûte une fatigue.'}>
                            <input
                                type="checkbox"
                                checked={depassementAnnonce && jet.garde.depassement.possible}
                                disabled={!jet.garde.depassement.possible}
                                onChange={e => setDepassementAnnonce(e.target.checked)}
                                data-depassement
                                className="accent-current"
                            />
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">
                                Se dépasser{!jet.garde.depassement.possible && ' — déjà fait dans cette scène'}
                            </span>
                        </label>
                    )}

                    {descripteur.difficulte && !descripteur.cible && !(regleShadowrun?.opposition && choixShadowrun.opposition) && (
                        <label className="flex items-center gap-2">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Difficulté</span>
                            <input
                                type="number"
                                min={descripteur.difficulte.min}
                                max={descripteur.difficulte.max}
                                value={difficulte}
                                onChange={e => setDifficulte(Number(e.target.value))}
                                className="w-14 bg-app-bg/60 border border-app-border/40 rounded-lg px-2 py-1 text-xs font-mono font-bold focus:outline-none focus:border-accent/50"
                            />
                        </label>
                    )}

                    {/*
                        **L'opposition et le modificateur, deux réglages qui s'ajoutent**
                        (Symbaroum, 2026-10-22). La valeur adverse se saisit : le calcul
                        `12 + (10 − 13)` se lit sous « Seuil », à l'étape Composer.
                        L'Avantage (+2) passe par le modificateur, même contre un adversaire.
                    */}
                    {seuilDeplacable?.opposition && (
                        <label className="flex items-center gap-2">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">
                                {seuilDeplacable.opposition.label ?? 'Opposition'}
                            </span>
                            <input
                                type="number"
                                inputMode="numeric"
                                value={valeurAdverse}
                                placeholder="—"
                                onChange={e => setValeurAdverse(e.target.value)}
                                data-valeur-adverse
                                className="w-14 bg-app-bg/60 border border-app-border/40 rounded-lg px-2 py-1 text-xs font-mono font-bold focus:outline-none focus:border-accent/50"
                            />
                            {jet.modificationDuSeuil?.opposition && (
                                <span className="font-mono text-ui-11 text-app-text/50">
                                    {jet.modificationDuSeuil.opposition.modificateur > 0 ? '+' : jet.modificationDuSeuil.opposition.modificateur < 0 ? '−' : ''}
                                    {Math.abs(jet.modificationDuSeuil.opposition.modificateur)}
                                </span>
                            )}
                        </label>
                    )}
                    {seuilDeplacable && (
                        <label className="flex items-center gap-2">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Modificateur</span>
                            <input
                                type="range"
                                min={seuilDeplacable.min}
                                max={seuilDeplacable.max}
                                value={modificateurDuSeuil}
                                onChange={e => setModificateurDuSeuil(Number(e.target.value))}
                                data-modificateur-du-seuil
                                className="w-28 accent-accent"
                            />
                            <span className="font-mono font-black text-accent w-8 text-right">
                                {modificateurDuSeuil > 0 ? `+${modificateurDuSeuil}` : modificateurDuSeuil < 0 ? `−${-modificateurDuSeuil}` : '0'}
                            </span>
                        </label>
                    )}
                    {seuilDeplacable?.avantage && (
                        <label className="flex items-center gap-2" title="Encerclement, attaque surprise… : les avantages ne se cumulent pas">
                            <input
                                type="checkbox"
                                checked={avantageTactique}
                                onChange={e => setAvantageTactique(e.target.checked)}
                                data-avantage-tactique
                                className="accent-current"
                            />
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">
                                {seuilDeplacable.avantage.label ?? 'Avantage tactique'}
                                {` (+${seuilDeplacable.avantage.seuil}${seuilDeplacable.avantage.degats ? `, +${seuilDeplacable.avantage.degats.toUpperCase()} aux dégâts` : ''})`}
                            </span>
                        </label>
                    )}
                </Etape>
            )}

            {/* Arkeos (18/12/2026, David : « renomme en Miser ») : on y mise de l'Audace, aucun dé pour agir (p. 40). */}
            <Etape numero={numeros.lancer} titre={regleArkeos ? 'Miser' : 'Lancer les dés'}>
                {briseAlien && <p className="text-xs text-etat-danger">{synthetiqueAlien ? 'Arrêt du système : aucun test ordinaire ; réactivation et réparation par Comtech.' : `${etatCombatAlien.mort ? 'Mort' : 'Brisé'} : aucun test de compétence ordinaire. Les premiers soins et le Trépas ont leurs gestes séparés.`}</p>}
                <div className="flex flex-wrap items-center gap-4">
                    {/* Réserve : les dés supplémentaires s'achètent, jusqu'au plafond du système.
                        Pas chez Crimes : le Potentiel dit le nombre de dés, rien ne s'y ajoute ;
                        ni chez Barbarians, dont les dés de bonus et de malus se règlent à l'étape 2. */}
                    <div className={`flex items-center gap-2 ${regleWarhammer || destin || torg || regleJetAlien || descripteur.garde || regleBarbarians || regleArkeos || reglePendragon || regleTraveller || reglePenombre || regleArgyropee || regleCoc || regleRuneQuest || regleDegenesis || regleVampire || regleShadowrun ? 'hidden' : ''}`}>
                        <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Dés</span>
                        <button
                            onClick={() => setDesAchetes(d => Math.max(0, d - 1))}
                            className="p-1 rounded-md bg-app-bg/60 border border-app-border/40 hover:border-accent/40 transition-colors"
                        ><Minus size={12} /></button>
                        <span className="font-mono text-sm font-black w-6 text-center">{jet.nombreDeDes}</span>
                        <button
                            /* Le plafond se compte à partir de la réserve RÉELLE du
                               personnage, composantes comprises — sinon un joueur
                               d'Alien à cinq dés pourrait en acheter dix de plus. */
                            onClick={() => setDesAchetes(d => Math.min(
                                (descripteur.reserve?.max ?? 0)
                                    - (descripteur.reserve?.base ?? 0)
                                    - jet.composantesDeLaReserve.reduce((s, c) => s + c.valeur, 0),
                                d + 1,
                            ))}
                            className="p-1 rounded-md bg-app-bg/60 border border-app-border/40 hover:border-accent/40 transition-colors"
                        ><Plus size={12} /></button>
                    </div>

                    {/*
                        Le prix des dés achetés, ventilé. « 3 — 2 d'Impulsion,
                        1 de Menace » : ce qui part chez le meneur se voit avant
                        le lancer, pas après.
                    */}
                    {ventilation && (
                        <span
                            className="flex items-center gap-1.5 text-ui-10 font-bold text-etat-alerte/80"
                            title="Coût des dés supplémentaires"
                        >
                            <Coins size={11} />
                            {ventilation.surLaReserve > 0 && (
                                <span>{ventilation.surLaReserve} {nomDe(jet.cout.ressource)}</span>
                            )}
                            {ventilation.reporte > 0 && (
                                <span className="text-etat-danger/80">
                                    {ventilation.surLaReserve > 0 && '+ '}
                                    {ventilation.reporte} {nomDe(ventilation.ressourceDeReport)}
                                </span>
                            )}
                        </span>
                    )}

                    {/*
                        **« Dont en Menace »** (Dune, lot D2) : le joueur paie tout ou
                        partie en Menace, même avec de l'Impulsion en réserve. À zéro,
                        la règle d'avant : l'Impulsion d'abord, le manque en Menace.
                    */}
                    {reportAuChoix && jet.cout.total > 0 && (
                        <span data-paiement-au-choix className="flex items-center gap-1.5">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">
                                dont en {nomDe(reportAuChoix)}
                            </span>
                            <button
                                onClick={() => setEnReport(Math.max(0, choisiEnReport - 1))}
                                aria-label={`Un point de moins en ${nomDe(reportAuChoix)}`}
                                className="p-1 rounded-md bg-app-bg/60 border border-app-border/40 hover:border-accent/40 transition-colors"
                            ><Minus size={12} /></button>
                            <span className="font-mono text-sm font-black w-5 text-center">{choisiEnReport}</span>
                            <button
                                onClick={() => setEnReport(Math.min(jet.cout.total, choisiEnReport + 1))}
                                aria-label={`Un point de plus en ${nomDe(reportAuChoix)}`}
                                className="p-1 rounded-md bg-app-bg/60 border border-app-border/40 hover:border-accent/40 transition-colors"
                            ><Plus size={12} /></button>
                        </span>
                    )}

                    {/*
                        **Avantage / Désavantage — la règle de Dice OS, à l'identique.**

                        Deux dés, on garde le meilleur ou le moins bon. Le sélecteur
                        ne paraît que là où un seul dé tranche : sur une réserve, il
                        n'y a pas de meilleur dé, et l'offrir inviterait à inventer
                        une règle que le jeu n'a pas.

                        Il reste affiché après le lancer, et c'est délibéré — un
                        modificateur qui se remettrait seul à zéro se rejouerait sans
                        qu'on le voie, et un qui persiste se lit à l'écran.
                    */}
                    {avantagePossible && (
                        <label className="flex items-center gap-2">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Tirage</span>
                            <select
                                value={modificateur}
                                onChange={e => setModificateur(e.target.value as typeof modificateur)}
                                title={jet.sens === 'sous-ou-egal'
                                    ? 'Deux dés : l’Avantage garde le plus BAS, le Désavantage le plus haut'
                                    : 'Deux dés : l’Avantage garde le plus HAUT, le Désavantage le plus bas'}
                                className={`bg-app-bg/60 border rounded-lg px-2 py-1 text-ui-11 font-bold focus:outline-none focus:border-accent/50 ${
                                    modificateur === 'avantage'
                                        ? 'border-etat-succes/50 text-etat-succes'
                                        : modificateur === 'desavantage'
                                            ? 'border-etat-danger/50 text-etat-danger'
                                            : 'border-app-border/40 text-app-text/60'
                                }`}
                            >
                                <option value="aucun">Normal</option>
                                <option value="avantage">{libellesDuTirage.avantage}</option>
                                <option value="desavantage">{libellesDuTirage.desavantage}</option>
                            </select>
                        </label>
                    )}
                    {descripteur.desEchelonnes && (
                        <label className="flex items-center gap-2" title="Un allié présent apporte le dé de son niveau dans la compétence du jet — à déclarer avant de lancer (p. 57)">
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Soutien</span>
                            <select
                                aria-label="Soutien"
                                value={soutien}
                                onChange={e => setSoutien(e.target.value)}
                                className="bg-app-bg/60 border border-app-border/40 rounded-lg px-2 py-1 text-ui-11 font-bold focus:outline-none focus:border-accent/50 text-app-text/70"
                            >
                                <option value="">Aucun</option>
                                {allies.map(a => <option key={a.id} value={`pj:${a.id}`}>{a.nom} ({a.lettre})</option>)}
                                {['A', 'B', 'C', 'D'].map(l => <option key={l} value={l}>Un PNJ de niveau {l} (D{facesDuNiveau(l)})</option>)}
                            </select>
                        </label>
                    )}
                    {souvenirDisponible && (
                        <label className="flex items-center gap-2 text-ui-11" title={`« ${souvenirDeLaFiche} » — expliquez comment il vous soutient (p. 56)`}>
                            <input type="checkbox" checked={souvenirAuJet} onChange={e => setSouvenirAuJet(e.target.checked)} data-souvenir-cle />
                            <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Souvenir clé</span>
                            <span className="text-app-text/50">avantage, une fois par séance</span>
                        </label>
                    )}

                    {!pourLesJoueurs && <InterrupteurJetCache actif={cache} changer={setCache} />}

                    <div className="ml-auto flex w-full sm:w-auto flex-wrap items-center gap-2">
                        {!pourLesJoueurs && personnageId && nomDuPersonnage && (
                            <BoutonDemanderA
                                nom={nomDuPersonnage}
                                /* Un jet caché se lance ici : le joueur verrait son propre résultat. */
                                desactive={cache || !pret}
                                composer={() => composerPourLaTablette({
                                    id: crypto.randomUUID(),
                                    characterId: personnageId,
                                    emiseLe: Date.now(),
                                    descripteur,
                                    sections: template.sections,
                                    valeurs,
                                    composition: { champs: choix, difficulte, ajustementDeDifficulte, modificateurDuSeuil,
                                        ...(regleTraveller ? { traveller: choixTraveller } : {}),
                                        ...(regleWarhammer ? { warhammer: choixWarhammer } : {}) },
                                    dice,
                                    modificateur,
                                })}
                            />
                        )}
                        <button
                            onClick={lancer}
                            disabled={!pret || briseAlien || bloquePenombre || (!!suiteDuDestin && suiteDuDestin.personnageId === personnageId) || (!!regleDune && (suiviDune.bafoues.includes(principeDune) || (!!duneDuLancer && !duneDuLancer.bilan.clos)))}
                            className={`w-full sm:w-auto min-h-[44px] px-10 py-3 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all ${
                                !pret
                                    ? 'bg-app-text/5 text-app-text/20 cursor-not-allowed'
                                    : cache && !pourLesJoueurs
                                    ? 'border-2 border-dashed border-accent text-accent bg-app-bg/60 hover:scale-105 active:scale-95'
                                    : 'bg-accent text-app-on-accent hover:scale-105 active:scale-95'
                            }`}
                        >
                            {cache && !pourLesJoueurs
                                ? <span className="flex items-center gap-2"><EyeOff size={13} aria-hidden />Lancer en caché</span>
                                : regleArkeos ? 'Miser' : sortWarhammer?.nature === 'focalisation' ? 'Focaliser' : 'Lancer'}
                        </button>
                    </div>
                </div>
                {!pourLesJoueurs && personnageId && nomDuPersonnage && (
                    <div className="mt-3"><DemandesEnCours personnageId={personnageId} nom={nomDuPersonnage} /></div>
                )}
            </Etape>

            {suiteDuDestin && suiteDuDestin.personnageId === personnageId && <section aria-label="Dés supplémentaires de destin" className="space-y-2 rounded-xl border border-accent/40 p-3">
                <p className="text-sm text-app-text">{suiteDuDestin.texte}</p>
                <p className="text-xs text-app-muted">{suiteDuDestin.disponibles} dé(s) supplémentaire(s) offert(s) par les 10. Chaque nouveau dé peut aussi apporter du Fiel. Fiel et Singularité sont réglés à chaque lancer ; vous choisissez quand arrêter.</p>
                <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={suiteDuDestin.ajouter} className="rounded border border-accent px-3 py-2 text-accent">Lancer un dé supplémentaire</button>
                    <button type="button" onClick={suiteDuDestin.terminer} className="rounded border border-app-border px-3 py-2 text-app-text">Garder ce résultat</button>
                </div>
            </section>}
            {resultat && (
                <Etape numero={numeros.resultat} titre="Résultat" droite={warhammerDuLancer ? null : verdictDuResultat}>
                    {warhammerDuLancer && (warhammerDuLancer.second
                        ? <OppositionWarhammer key={warhammerDuLancer.compte} premier={{ ...warhammerDuLancer.premier, de: resultat.total }}
                            second={warhammerDuLancer.second} deDuSecond={warhammerDuLancer.deDuSecond} options={regleWarhammer?.options}
                            d100={() => DiceEngine.roll(100)} poserLeDe={poserLeDeAdverse} relancerLesDeux={relancerLesDeuxWarhammer}
                            {...(regleWarhammer?.reserves || regleWarhammer?.corruption ? { chance: { premier: reprisesDuCampWarhammer('premier'), second: reprisesDuCampWarhammer('second') } } : {})}
                            fige={!!warhammerDuLancer.coup?.applique || !!warhammerDuLancer.empoignade?.applique || !!warhammerDuLancer.sort?.coupPorte} />
                        : <ResultatWarhammer de={resultat.total} valeur={warhammerDuLancer.calcul.valeur} bonusDR={warhammerDuLancer.premier.bonusDR} tenue={warhammerDuLancer.premier.tenue} arme={warhammerDuLancer.premier.arme} options={regleWarhammer?.options}>
                            {reprisesDuCampWarhammer('premier')}
                        </ResultatWarhammer>)}
                    {warhammerDuLancer?.priere && warhammerDuLancer.lanceur === personnageId && regleWarhammer?.prieres && (
                        <SuitesDeLaPriere key={`priere-${warhammerDuLancer.compte}`} priere={warhammerDuLancer.priere} joueur={pourLesJoueurs}
                            test={jugerLeCamp({ ...warhammerDuLancer.premier, de: resultat.total }, regleWarhammer.options)}
                            pecheActuel={Math.max(0, Math.floor(Number(valeurs[regleWarhammer.prieres.peche])) || 0)}
                            d100={() => DiceEngine.roll(100)} consigner={direHorsDuJet}
                            {...(ecrireSurLaFiche ? { retirerUnPeche: (apres: number) => {
                                ecrireSurLaFiche({ [regleWarhammer.prieres!.peche]: apres });
                                setWarhammerDuLancer(d => d && { ...d, ...(d.priere ? { priere: { ...d.priere, subie: true } } : {}) });
                            } } : {})} />
                    )}
                    {warhammerDuLancer?.sort && warhammerDuLancer.lanceur === personnageId && regleWarhammer && (() => {
                        const { sort, premier, second, deDuSecond } = warhammerDuLancer, camp = { ...premier, de: resultat.total }, { options } = regleWarhammer;
                        const issue = second && deDuSecond === null ? null
                            : issueDuSort(sort, camp, { choix: sort.choix, options, ...(second && deDuSecond !== null ? { second: { ...second, de: deDuSecond } } : {}) });
                        return (<>
                        <SuitesDuSort key={`sort-${warhammerDuLancer.compte}`} sort={sort} joueur={pourLesJoueurs} test={jugerLeCamp(camp, options)} issue={issue}
                            choisir={choix => {
                                setWarhammerDuLancer(d => d && { ...d, sort: { ...sort, choix } });
                                direHorsDuJet('Sort', direLeSortLance({ ...sort, choix }, camp, second && deDuSecond !== null ? { ...second, de: deDuSecond } : undefined));
                            }}
                            d100={() => DiceEngine.roll(100)} consigner={direHorsDuJet}
                            {...(ecrireSurLaFiche ? { depenser: () => {
                                viderLaFocalisation();
                                setWarhammerDuLancer(d => d && { ...d, sort: { ...sort, depensee: true } });
                                direHorsDuJet('Focalisation', `${sort.nom} : ${sort.avant} → 0`);
                            } } : {})} />
                        {/* Warhammer, T11 : les Dégâts du Sort, au poste seulement ; la fiche de la cible n'est pas pour le joueur. */}
                        {!pourLesJoueurs && issue?.incantation?.lance && (
                            <ProjectileWarhammer key={`projectile-${warhammerDuLancer.compte}-${deDuSecond}`} sort={sort} de={camp.de} dr={issue.incantation.dr}
                                regle={regleWarhammer} composantes={composantesARetenir} sections={template.sections}
                                lanceur={{ nom: premier.nom, valeurs, ...(personnageId ? { id: personnageId } : {}), ...(combattantWarhammer ? { combattant: combattantWarhammer.id } : {}) }}
                                {...(warhammerDuLancer.adverse ? { cible: warhammerDuLancer.adverse } : {})}
                                d100={() => DiceEngine.roll(100)} consigner={direHorsDuJet}
                                surApplication={() => {
                                    setWarhammerDuLancer(d => d && { ...d, ...(d.sort ? { sort: { ...d.sort, coupPorte: true } } : {}) });
                                    setAdversaireWarhammer(r => ({ ...r, avantage: undefined }));
                                }} />
                        )}
                        </>);
                    })()}
                    {warhammerDuLancer?.empoignade && warhammerDuLancer.second && warhammerDuLancer.deDuSecond !== null && regleDuCoupWarhammer && (
                        <SuitesDeLaForce key={`empoignade-${warhammerDuLancer.compte}-${warhammerDuLancer.deDuSecond}`} {...warhammerDuLancer.empoignade} de={resultat.total}
                            issue={opposerWarhammer({ ...warhammerDuLancer.premier, de: resultat.total }, { ...warhammerDuLancer.second, de: warhammerDuLancer.deDuSecond }, regleWarhammer?.options)}
                            regle={regleDuCoupWarhammer} d100={() => DiceEngine.roll(100)} consigner={direHorsDuJet}
                            surApplication={() => {
                                setWarhammerDuLancer(d => d && { ...d, ...(d.empoignade ? { empoignade: { ...d.empoignade, applique: true } } : {}) });
                                setAdversaireWarhammer(r => ({ ...r, avantage: undefined }));
                            }} />
                    )}
                    {issueWarhammer && warhammerDuLancer && (
                        <CoupDeWarhammer empoignade={warhammerDuLancer.coup?.empoignade} chargeMontee={warhammerDuLancer.coup?.chargeMontee} key={`${warhammerDuLancer.compte}-${warhammerDuLancer.deDuSecond}`} issue={issueWarhammer} d100={() => DiceEngine.roll(100)} changerLArme={changerLArmeWarhammer}
                            consigner={(titre, texte) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: texte })}
                            surApplication={() => {
                                setWarhammerDuLancer(d => d && { ...d, ...(d.coup ? { coup: { ...d.coup, applique: true } } : {}) });
                                // Le coup a déplacé l'Avantage : celui saisi pour l'adversaire ne vaut plus.
                                setAdversaireWarhammer(r => ({ ...r, avantage: undefined }));
                            }} />
                    )}
                    <div className={`flex flex-wrap gap-2 ${warhammerDuLancer ? 'hidden' : ''}`}>
                        {resultat.rolls.map((d, i) => {
                            const val = typeof d.val === 'number' ? d.val : 0;
                            /*
                              **Le dé écarté se montre, et ne compte pour rien.**
                              C'est le dé qu'on a évité — un joueur doit voir de
                              quoi l'Avantage l'a sauvé. Mais lui appliquer les
                              couleurs du critique ou de la complication
                              annoncerait un événement qui n'a pas eu lieu.
                            */
                            const ecarte = d.isDropped === true;
                            // Star Trek : chaque dé porte son propre seuil — les dés d'aide ont leur critique (2026-10-23).
                            const aideStarTrek = d.cssClass === 'aide-star-trek' || d.cssClass === 'aide-dune' ? d.displayStr : undefined;
                            const critique = !ecarte && ((regleStarTrek && starTrekDuLancer) || (regleDune && duneDuLancer) ? !!d.isCritMax : descripteur.critique !== undefined && val <= jet.doubleSous);
                            const complique = !ecarte && ((regleStarTrek && starTrekDuLancer) || (regleDune && duneDuLancer) ? !!d.isCritMin : descripteur.complication !== undefined && val >= descripteur.complication);
                            /*
                              **Quel dé a déclenché, et pas seulement combien.**
                              Un compte de Paniques sans savoir lequel des huit
                              dés l'a causée n'aide personne à raconter la scène.
                              La seconde poule se distingue à l'œil, et son 1
                              porte le nom que le jeu lui donne.
                            */
                            const seconde = d.source === 'gear';
                            const declenche = seconde && d.isCritMin;
                            // Jet gardé : un 1 gardé d'office, et les autres dés qu'on peut échanger.
                            const unGarde = !!gardeDuResultat && !ecarte && val === 1;
                            const echangeable = !!gardeDuResultat && val !== 1 && gardeDuResultat.depassement === 0
                                && gardeDuResultat.quota > resultat.rolls.filter(r => r.val === 1).length;
                            const nomDuUn = descripteur.reserve?.secondaire?.libelleDuUn ?? 'Fléau';
                            /*
                              **Le nom sous le dé** (maquette du 2026-10-22) : on lit un dé sans
                              dépendre de sa couleur. Seulement ce que le code sait : « Succès »
                              n'est écrit que sur une réserve de dés égaux sans seuil (Year Zero),
                              où le succès est la face maximale ; ailleurs, un 7 réussi sur un D10
                              resterait sans nom à côté d'un 10 nommé.
                            */
                            const mention = aideStarTrek ? `${aideStarTrek}${critique ? ' · 2' : complique ? ' · compl.' : ''}`
                                : ecarte ? 'Écarté'
                                : gardeDuResultat ? (unGarde ? 'Un' : d.isCritMax ? 'Réussite' : 'Gardé')
                                // Vampire : les dés de Soif se nomment ; un 10 apparié est critique (p. 120, 205).
                                : vampireDuResultat ? (seconde ? (d.isCritMax ? 'Soif · crit.' : `Soif${val === 1 || val === 10 ? ` · ${val}` : ''}`)
                                    : d.isCritMax ? 'Critique' : d.relance ? 'Relancé' : undefined)
                                : declenche ? nomDuUn
                                : seconde ? descripteur.reserve?.secondaire?.label
                                : critique ? 'Critique'
                                : complique ? 'Complication'
                                // Degenesis : un 6 est un succès et un déclencheur (p. 19).
                                : degenesisDuResultat && val === 6 ? 'Déclencheur'
                                // Shadowrun : les dés de risque suivent les dés normaux ; leurs succès doublent, leurs 1 compliquent (p. 70).
                                : shadowrunDuResultat && i >= shadowrunDuResultat.normaux.length + shadowrunDuResultat.risque.length ? 'Spécial'
                                : shadowrunDuResultat && i >= shadowrunDuResultat.normaux.length ? (val === 1 ? 'Complic.' : d.isCritMax ? 'Risque ×2' : 'Risque')
                                : shadowrunDuResultat && d.isCritMax ? 'Succès'
                                // COC : le dé gardé dit son critique (p. 58).
                                : cocDuResultat && d.isCritMax ? 'Critique'
                                : cocDuResultat && d.isCritMin ? 'Échec crit.'
                                : d.isCritMax && compteDeReussites && !(descripteur.seuil ?? []).length && jet.desEchelonnes.length === 0 ? 'Succès'
                                : undefined;
                            return (
                                <span
                                    key={i}
                                    {...(echangeable ? {
                                        role: 'button', tabIndex: 0, 'data-de-de-la-garde': i,
                                        onClick: () => changerLaGarde(i),
                                        onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); changerLaGarde(i); } },
                                    } : {})}
                                    title={echangeable ? (ecarte ? 'Garder ce dé à la place du meilleur gardé' : 'Écarter ce dé au profit du meilleur écarté')
                                        : unGarde ? 'Un 1 : gardé d’office'
                                        : ecarte ? 'Dé écarté — celui que le tirage n’a pas retenu'
                                        : vampireDuResultat && seconde ? 'Dé de Soif : un 10 fait le triomphe brutal, un 1 l’échec bestial ; la Volonté ne le relance pas'
                                        : vampireDuResultat && d.isCritMax ? 'Un 10 de la paire : quatre réussites pour deux dés'
                                        : declenche ? nomDuUn
                                        : seconde ? descripteur.reserve?.secondaire?.label
                                        : critique ? 'Deux réussites'
                                        : complique ? 'Complication' : undefined}
                                    className={`min-w-11 h-12 px-1 rounded-lg flex flex-col items-center justify-center font-mono text-base font-black border ${
                                        ecarte
                                            ? 'bg-transparent border-dashed border-app-border/30 text-app-text/25 line-through'
                                        : declenche
                                            ? 'bg-etat-alerte/25 border-etat-alerte text-etat-alerte shadow-[0_0_10px_rgba(251,191,36,0.35)]'
                                        : unGarde
                                            ? 'bg-etat-danger/20 border-etat-danger/50 text-etat-danger'
                                            : critique
                                                ? 'bg-etat-succes/20 border-etat-succes/50 text-etat-succes'
                                                : d.isCritMax
                                                    ? 'bg-etat-succes/10 border-etat-succes/20 text-etat-succes/80'
                                                    : complique
                                                        ? 'bg-etat-danger/20 border-etat-danger/50 text-etat-danger'
                                                        : seconde
                                                            ? 'bg-app-text/5 border-dashed border-etat-alerte/40 text-app-text/50'
                                                            : 'bg-app-text/5 border-app-border/30 text-app-text/40'
                                    }${d.relance ? ' ring-2 ring-accent/50' : ''}${d.cssClass === 'reussite-depensee' ? ' ring-2 ring-etat-succes/60' : ''}${echangeable ? ' cursor-pointer hover:border-accent/60' : ''}`}
                                >
                                    {val}
                                    {mention && <span className="font-sans text-ui-8 font-black uppercase tracking-wide leading-none">{mention}</span>}
                                </span>
                            );
                        })}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        {/* « difficulté 0 » ne voulait rien dire sur un jeu qui
                            n'en gradue aucune : il en faut une, et c'est ça
                            qu'on annonce. */}
                        {/*
                            **Un compte de réussites n'a de sens que sur une réserve.**
                            Sous une Sauvegarde, un pourcentage ou le jet de Torg, il
                            écrivait « 0 réussite / 1 requise » à côté d'un verdict
                            réussi (vu sur les captures du manuel, 2026-10-13) : on y
                            dit plutôt ce que le moteur a calculé.
                        */}
                        {warhammerDuLancer ? null : compteDeReussites ? (
                            <span className="text-app-text/50 font-mono">
                                {reussites} réussite{reussites > 1 ? 's' : ''}
                                {bonusDuLancer > 0 && ` (dont +${bonusDuLancer} ${ficheDeGroupe?.libelle ?? 'groupe'})`}
                                {descripteur.difficulte
                                    // Degenesis : la difficulté du lancer, +1 pour un assistant (DEG-A4, p. 21).
                                    ? ` / difficulté ${shadowrunDuResultat ? shadowrunDuResultat.seuil : regleStarTrek && starTrekDuLancer ? starTrekDuLancer.difficulte : degenesisDuResultat ? degenesisDuResultat.difficulte : vampireDuResultat ? vampireDuResultat.difficulte : difficulte}`
                                    : ` / ${jet.reussitesRequises} requise${jet.reussitesRequises > 1 ? 's' : ''}`}
                                {/* Star Trek : ce que l'aide a donné, ou pourquoi elle ne compte pas (p. 256). */}
                                {regleStarTrek && starTrekDuLancer && resultat.totalDisplay.replace(/^\d+ réussites?/, '')}
                            </span>
                        ) : (
                            <span className="text-app-text/50 font-mono">{resultat.totalDisplay}</span>
                        )}
                        {/*
                            **Les 1 de la seconde poule, nommés par le jeu.**

                            `rollYZE` les compte comme des « fléaux » — un terme
                            générique de la famille Year Zero. Chez Alien, ce
                            sont des **Paniques**, et le mot compte : c'est lui
                            qui dit au meneur d'ouvrir la table de Panique. On
                            affiche donc ce que le pilote déclare, et « fléau »
                            seulement à défaut.

                            **On annonce, on ne déclenche pas.** Jouer la
                            Panique est une décision de table — l'outil tient le
                            compte, il n'arbitre pas.
                        */}
                        {/* Un 1 gardé de Crimes n'est pas un fléau : le bilan le compte déjà. */}
                        {(resultat?.fails ?? 0) > 0 && !gardeDuResultat && (
                            <span className="text-etat-alerte font-black uppercase tracking-widest">
                                {resultat!.fails} {regleDune ? 'complication' : descripteur.reserve?.secondaire?.libelleDuUn ?? 'fléau'}
                                {resultat!.fails! > 1 ? 's' : ''}
                            </span>
                        )}
                        {/* L'excédent alimente la monnaie de table — et depuis
                            le mur n° 4, il y est réellement versé. */}
                        {/* Degenesis n'a pas de monnaie à nourrir : ses succès en trop ne valent rien hors des actions complexes. */}
                        {/* Vampire : l'excédent est la marge, dite avec les suites du jet (p. 121). */}
                        {/* Pénombre : les succès se lisent tous dans les suites, pour les conséquences techniques (p. 34) ; pas d'« excédent ». */}
                        {v.excedent > 0 && !regleJetAlien && !gardeDuResultat && !degenesisDuResultat && !vampireDuResultat && !shadowrunDuResultat && !penombreDuResultat && (
                            <span className="text-etat-alerte/80 font-mono">
                                +{v.excedent}{monnaie && jet.cout.ressource ? ` ${nomDe(jet.cout.ressource)}` : ' excédent'}
                            </span>
                        )}
                        {gardeDuResultat && effetsSurLaNevrose(gardeDuResultat).map(effet => (
                            <span key={effet} className="text-etat-alerte/80 font-mono">{effet}</span>
                        ))}
                        {/*
                            **La Névrose du jet, écrite** (Crimes, C4, p. 409) : ce que le panneau dit
                            sous les dés, le meneur le note d'un clic — une fois par lancer.
                        */}
                        {regleDune && duneDuLancer && (
                            <SuitesDune key={duneDuLancer.compte} resultat={resultat} des={duneDuLancer.des} choix={duneDuLancer.choix}
                                bilan={duneDuLancer.bilan} difficulte={duneDuLancer.difficulte} determination={determinationDune}
                                maximeAlignee={duneDuLancer.choix.maximeAlignee && !!suiviDune.maximes[duneDuLancer.principe]}
                                valeurs={valeursDune} regle={regleDune} ecrire={ecrireSurLaFiche ? ecrireDune : undefined} reserver={!!monnaie} meneur={!pourLesJoueurs}
                                cibleInitiale={duneDuCombattant?.cible}
                                remplacer={des => {
                                    const nouveau = resultatDune(des, duneDuLancer.choix.marge, duneDuLancer.difficulte);
                                    setDuneDuLancer(d => d && { ...d, des, bilan: bilanDune(nouveau.successes ?? 0, d.difficulte, d.choix.bonus) });
                                    setResultat(nouveau); redire('Dune · relance sélective', nouveau);
                                }}
                                depenser={(montant, motif) => {
                                    if (!monnaie) return false;
                                    try {
                                        const r = depenserDune(duneDuLancer.bilan, montant, useRessourcesDeTableStore.getState().valeur(campaignId!, ressourcesDeTable!, duneDuLancer.choix.ennemi ? 'menace' : 'impulsion'));
                                        if (r.table) mouvoir(duneDuLancer.choix.ennemi ? 'menace' : 'impulsion', -r.table, motif);
                                        setDuneDuLancer(d => d && { ...d, bilan: r.bilan }); return true;
                                    } catch (e) { setMouvements(m => [...m, (e as Error).message]); return false; }
                                }}
                                racheter={() => {
                                    if (!monnaie) return false;
                                    const ennemi = duneDuLancer.choix.ennemi;
                                    if (ennemi && useRessourcesDeTableStore.getState().valeur(campaignId!, ressourcesDeTable!, 'menace') < 2) return false;
                                    mouvoir('menace', ennemi ? -2 : 2, 'Dune : complication rachetée'); return true;
                                }}
                                ecrireDetermination={apres => ecrireDune({ [regleDune.determination]: apres, [CLE_DUNE]: { ...suiviDune, determinationDansLaScene: true } })}
                                mitiger={n => {
                                    const nouveau = { ...resultat, totalDisplay: `${resultat.totalDisplay} — réussite mitigée : ${n} complication(s) de plus ; test échoué, aucune dépense d’Impulsion` };
                                    setResultat(nouveau); redire('Dune · réussite mitigée', nouveau);
                                }}
                                clore={depenseDuDefenseur => {
                                    const r = conserverDune(duneDuLancer.bilan, monnaie ? useRessourcesDeTableStore.getState().valeur(campaignId!, ressourcesDeTable!, 'impulsion') : 0, duneDuLancer.choix.ennemi);
                                    if (r.verse) mouvoir(duneDuLancer.choix.ennemi ? 'menace' : 'impulsion', r.verse, 'Dune : reliquat du test');
                                    if (!pourLesJoueurs && duneDuLancer.choix.opposition?.pnj && !resultat.tagSuccess) {
                                        const duDefenseur = Math.max(0, duneDuLancer.difficulte - (resultat.successes ?? 0));
                                        const reliquat = Math.max(0, duDefenseur - entierDune(depenseDuDefenseur, 0, duDefenseur));
                                        if (reliquat) mouvoir('menace', reliquat, 'Dune : Impulsion inutilisée du défenseur ennemi');
                                    }
                                    if (duneDuLancer.choix.contradiction === 'bafouer' && ecrireSurLaFiche) ecrireDune({ [CLE_DUNE]: noterDune({ ...suiviDune, bafoues: [...new Set([...suiviDune.bafoues, duneDuLancer.principe])] }, `Principe bafoué après résolution : ${duneDuLancer.principe}`) });
                                    setDuneDuLancer(d => d && { ...d, bilan: r.bilan });
                                    redire('Dune · fin du test', { total: 0, modifier: 0, rolls: [], totalDisplay: `${r.verse} conservé(s), ${r.perdu} perdu(s) (bonus ou plafond)` });
                                }}
                                consigner={(titre, ligne) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })} />
                        )}
                        {regleStarTrek && starTrekDuLancer && (
                            <SuitesStarTrek key={starTrekDuLancer.compte} resultat={resultat} des={starTrekDuLancer.des}
                                complication={starTrekDuLancer.complication} difficulte={starTrekDuLancer.difficulte} choix={starTrekDuLancer.choix}
                                determination={determinationStarTrek} meneur={!pourLesJoueurs}
                                ennemi={!!starTrekDuCombattant?.ennemi} graviteInitiale={starTrekDuCombattant?.gravite}
                                {...(starTrekDuCombattant?.cible ? { cible: { id: starTrekDuCombattant.cible, regle: regleStarTrek } } : {})}
                                remplacer={(des, motif) => {
                                    const nouveau = resultatDeStarTrek(des, starTrekDuLancer.complication, starTrekDuLancer.difficulte);
                                    // L'Impulsion déjà versée suit le nouveau compte (p. 253 : le nouveau jet remplace l'ancien).
                                    const ecart = verdict(nouveau.successes ?? 0, starTrekDuLancer.difficulte).excedent - verdict(resultat.successes ?? 0, starTrekDuLancer.difficulte).excedent;
                                    if (ecart !== 0 && monnaie && jet.cout.ressource) setMouvements(m => [...m, ...mouvoir(jet.cout.ressource!, ecart, motif).avertissements, `${ecart > 0 ? '+' : ''}${ecart} ${nomDe(jet.cout.ressource!)} (${motif})`]);
                                    setStarTrekDuLancer(d => d && { ...d, des });
                                    setResultat(nouveau);
                                    redire(`${dernierLancer?.titre ?? 'Tâche'} · ${motif}`, nouveau);
                                }}
                                mitiger={() => {
                                    const mitige: RollResult = { ...resultat, successes: Math.max(resultat.successes ?? 0, starTrekDuLancer.difficulte), tagSuccess: true, degre: 'reussite-normale',
                                        totalDisplay: `${resultat.totalDisplay} — réussite mitigée : une complication de plus, pas d’Impulsion à dépenser` };
                                    setResultat(mitige);
                                    redire(`${dernierLancer?.titre ?? 'Tâche'} · réussite mitigée`, mitige);
                                }}
                                mouvoir={(ressource, delta, motif) => {
                                    if (!monnaie) return;
                                    setMouvements(m => [...m, ...mouvoir(ressource, delta, motif).avertissements, `${delta > 0 ? '+' : ''}${delta} ${nomDe(ressource)} (${motif})`]);
                                }}
                                ecrireDetermination={apres => regleStarTrek.determination && ecrireStarTrek({ [regleStarTrek.determination]: apres })}
                                consigner={(titre, ligne) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })} />
                        )}
                        {regleRuneQuest && runequestDuLancer && runequestDuResultat && (
                            <SuitesRuneQuest key={runequestDuLancer.compte} jet={resultat as JetDeRuneQuest} calcul={runequestDuLancer.calcul}
                                regle={regleRuneQuest} d20={() => DiceEngine.roll(20)} porterLeCoup={!pourLesJoueurs}
                                {...(runequestDuCombattant?.cible ? { cibleDuCoup: runequestDuCombattant.cible } : {})}
                                valeurs={valeursRuneQuest} de={faces => DiceEngine.roll(faces)}
                                ecrire={ecrireSurLaFiche ? ecrireRuneQuest : undefined} sections={template.sections}
                                augmenter={bonus => setChoixRuneQuest(c => ({ ...c, augmentation: bonus }))}
                                retenter={() => setChoixRuneQuest(c => ({ ...c, nouvelleTentative: true }))}
                                consigner={ligne => redire(dernierLancer?.titre ?? 'RuneQuest', { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })} />
                        )}
                        {regleDegenesis && degenesisDuResultat && <SuitesDegenesis jet={resultat as JetDeDegenesis} />}
                        {regleVampire && vampireDuResultat && vampireDuLancer && (
                            <SuitesVampire key={`${vampireDuLancer.compte}-${vampireDuResultat.relance ? 'r' : ''}`} jet={resultat as JetDeVampire}
                                sansSoif={vampireDuLancer.sansSoif} volonte={volonteVampire}
                                relancer={relancerVampireAuPanneau} tirerLaCompulsion={compulsionVampire} compulsion={vampireDuLancer.compulsion} />
                        )}
                        {combatDegenesis && degenesisDuResultat && attaqueDegenesis && !pourLesJoueurs && (
                            <AttaqueDegenesis key={attaqueDegenesis.compte} regle={combatDegenesis} champTraumatismes={regleDegenesis?.traumatismes}
                                valeurs={valeurs} jet={resultat as JetDeDegenesis} attaque={attaqueDegenesis} de={() => DiceEngine.roll(6)}
                                consigner={ligne => redire(dernierLancer?.titre ?? 'Degenesis', { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })} />
                        )}
                        {liesDegenesis && regleDegenesis && degenesisDuResultat && (
                            <ResultatDesJetsLies key={`lies-${(resultat as JetDeDegenesis).degenesis.des.join('')}-${dernierLancer?.titre ?? ''}-${liensDegenesis.aide?.id ?? ''}`}
                                regle={regleDegenesis} jet={resultat as JetDeDegenesis} nom={nomDegenesis} personnageId={personnageId}
                                source={dernierLancer?.titre ?? 'premier test'} liens={liensDegenesis} adversaires={adversairesDegenesis}
                                libelleDuChamp={c => template.sections.flatMap(sec => sec.fields).find(f => f.id === c)?.label ?? c}
                                de={() => DiceEngine.roll(6)}
                                consigner={ligne => redire(dernierLancer?.titre ?? 'Degenesis', { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })} />
                        )}
                        {regleShadowrun && shadowrunDuResultat && (
                            <SuitesShadowrun jet={resultat as JetDeShadowrun} anarchy={anarchyShadowrun === undefined ? undefined : anarchyApres ?? anarchyShadowrun}
                                relancer={suiteShadowrun?.appliquee || suiteShadowrun?.creditee ? undefined : relancerShadowrun} />
                        )}
                        {regleShadowrun && suiteShadowrun && ecrireSurLaFiche && (suiteShadowrun.drain || suiteShadowrun.matrice) && (
                            <div className="flex flex-col gap-2 text-xs" data-consequences-shadowrun>
                                <span>Effectuez l’éventuelle relance avant de confirmer les conséquences.</span>
                                {suiteShadowrun.drain && <span>Drain proposé : {suiteShadowrun.complication === 'mineure' ? 'désavantage magique jusqu’à la fin de la prochaine narration' : suiteShadowrun.complication === 'critique' ? 'une blessure légère, repos uniquement' : suiteShadowrun.complication === 'desastre' ? 'une blessure incapacitante, repos uniquement' : 'aucun'} (p. 170).</span>}
                                {suiteShadowrun.matrice && <span>Matrice : accès obtenu si réussite ; surveillance DIEU selon la complication. En cas de désastre : cyberdeck brické, choc d’éjection selon la connexion, intervention d’élite (p. 218).</span>}
                                <button type="button" className="rounded-md border border-app-border/40 px-2 py-1 disabled:opacity-30" disabled={suiteShadowrun.appliquee}
                                    onClick={appliquerSuiteShadowrun}>{suiteShadowrun.appliquee ? 'Conséquences appliquées' : 'Confirmer les conséquences drain / Matrice'}</button>
                            </div>
                        )}
                        {suiteShadowrun?.preparation && regleShadowrun?.table && <div data-credit-planification className="text-xs">
                            <p>{suiteShadowrun.preparation.succes} succès → +{Math.floor(suiteShadowrun.preparation.succes / (suiteShadowrun.preparation.tempsLimite ? 2 : 1))} planification. Confirmer après l’éventuelle relance.</p>
                            {!pourLesJoueurs && campaignId && personnageId ? <button type="button" disabled={suiteShadowrun.creditee} className="rounded-md border border-app-border/40 p-2 disabled:opacity-30" onClick={() => {
                                const texte = executerTableShadowrun(campaignId, personnageId, { id: `preparation-${suiteShadowrun.id}`, type: 'preparation', ...suiteShadowrun.preparation! });
                                setSuiteShadowrun(s => s ? { ...s, creditee: true } : s); consignerLeJet({ titre: 'Shadowrun · Planification', totalDisplay: texte });
                            }}>{suiteShadowrun.creditee ? 'Crédit confirmé' : 'Confirmer le crédit de planification'}</button> : <p>Crédit à faire confirmer par le meneur dans la carte Planification.</p>}
                        </div>}
                        {regleCoc && cocDuLancer && cocDuResultat && (
                            <SuitesCoc key={cocDuLancer.compte} jet={resultat as JetDeCoc} heros={herosCoc} des={cocDuLancer.prep.des}
                                legendeDediee={regleCoc.heroisme}
                                attaque={cocDuLancer.attaque} echelonGagne={cocDuLancer.echelonGagne}
                                depenser={depenserLeHerosCoc} gagner={gagnerUnEchelonCoc} />
                        )}
                        {regleCoc?.dommages && cocDuLancer?.attaque && cocDuResultat?.bilan.startsWith('reussite') && (
                            <DommagesCoc key={`dm-${cocDuLancer.compte}`} regle={regleCoc} valeurs={cocDuLancer.valeurs} personnageId={personnageId}
                                attaque={cocDuLancer.champ} critique={cocDuResultat.bilan === 'reussite-critique'} cleInitiale={cocDuCombattant?.cible} />
                        )}
                        {regleTraveller && travellerDuLancer && travellerDuResultat && (
                            <SuitesTraveller key={travellerDuLancer.compte} jet={resultat as JetDeTraveller} titre={travellerDuLancer.titre}
                                reporter={md => setChoixTraveller(c => ({ ...c, chaine: md }))} />
                        )}
                        {/* TRV-A6 : un tir manqué se décompte aussi ; la carte le dit et propose les munitions. */}
                        {attaqueDeTraveller && travellerDuLancer && travellerDuResultat && (
                            <DegatsDeTraveller key={`dg-${travellerDuLancer.compte}`} armes={armesDeTraveller(valeursTraveller, catalogueDuPilote)}
                                effet={travellerDuResultat.effet} reussie={travellerDuResultat.effet >= 0} mdDeForce={mdDeForceDe(valeurs)}
                                {...(ecrireTraveller ? { ecrireLAttaquant: ecrireTraveller } : {})} {...(nomDuPersonnage ? { nomDeLAttaquant: nomDuPersonnage } : {})}
                                {...(personnageId ? { attaquantPersonnageId: personnageId } : {})} />
                        )}
                        {/* 2.2.0 (02/12/2026) : Pendragon — la case d'expérience du test (p. 28, 32, 63, 76). */}
                        {reglePendragon && croixPendragon && (
                            <CroixDePendragon key={`croix-${comptePendragon}`} croix={croixPendragon} sections={template.sections} valeurs={valeurs}
                                {...(ecrireSurLaFiche ? { cocher: (champ: string) => ecrireSurLaFiche({ [champ]: true }) } : {})} />
                        )}
                        {reglePendragon && secondTestPendragon && <SecondTestDePendragon key={`second-${comptePendragon}`} second={secondTestPendragon} />}
                        {reglePendragon && obsessionPendragon && <IssueDObsession key={`obs-${comptePendragon}`} obsession={obsessionPendragon} />}
                        {reglePendragon && inspirationNeePendragon && (
                            <p data-inspiration-pendragon={inspirationNeePendragon.etat} className="text-xs text-app-text/70">
                                <span className="font-black text-app-text">{LIBELLES_D_INSPIRATION[inspirationNeePendragon.etat]}</span> par {inspirationNeePendragon.libelle} :
                                {' '}+{inspirationNeePendragon.bonus} à une compétence ou un trait, au choix, tant que dure la situation ; jamais une caractéristique
                                ni une autre passion (p. 74, 76){ecrireSurLaFiche ? ' — retenu sur la fiche, à lier à « Préparer ».' : ' — à retenir à la main.'}
                            </p>
                        )}
                        {reglePendragon && naissancePendragon && (
                            <NaissanceDObsession key={`naissance-${comptePendragon}`} possible={naissancePendragon.possible}
                                {...(naissancePendragon.nom ? { nomATester: naissancePendragon.nom, valeurATester: naissancePendragon.valeur ?? 0 } : {})}
                                ligne={ligneLibre(valeurs, template.sections)}
                                {...(ecrireSurLaFiche ? { ecrire: ecrireSurLaFiche } : {})}
                                consigner={(titre, r) => redire(titre, r)} />
                        )}
                        {/* Les chevaux (02/12/2026) : ce que permet un test de Contrôler sa monture, et la Chute contrôlée d'un échec critique (p. 139, 150). */}
                        {/* Le tir à distance et le zigzag (02/12/2026, p. 143, 151-153). */}
                        {reglePendragon && !pourLesJoueurs && (resultat as JetDePendragon | null)?.pendragon?.tir && (
                            <TirDePendragon key={`tir-${comptePendragon}`} jet={resultat as JetDePendragon} valeursDuPersonnage={valeurs}
                                {...(pendragonDuCombattant ? { personnageId: pendragonDuCombattant.combattant } : {})}
                                {...(personnageId ? { personnagePersonnageId: personnageId } : {})}
                                {...(nomDuPersonnage ? { nomDuPersonnage } : {})} />
                        )}
                        {reglePendragon && (resultat as JetDePendragon | null)?.pendragon?.zigzag && (
                            <ZigzagDePendragon key={`zigzag-${comptePendragon}`} jet={resultat as JetDePendragon} />
                        )}
                        {reglePendragon && !pourLesJoueurs && (resultat as JetDePendragon | null)?.pendragon?.controleDeMonture && (
                            <ControleDeMonture key={`controle-${comptePendragon}`} jet={resultat as JetDePendragon} equitation={equitationPendragon}
                                {...(pendragonDuCombattant ? { personnageId: pendragonDuCombattant.combattant } : {})}
                                {...(personnageId ? { personnagePersonnageId: personnageId } : {})}
                                {...(nomDuPersonnage ? { nomDuPersonnage } : {})} />
                        )}
                        {/* C2 (02/12/2026) : Pendragon — le tour de combat d'un test opposé à un adversaire, chez le meneur (table 7.1, p. 132-134). */}
                        {reglePendragon && !pourLesJoueurs && (resultat as JetDePendragon | null)?.pendragon?.opposition?.genre === 'adversaire' && (
                            <TourDeCombatDePendragon key={`tour-${comptePendragon}`} jet={resultat as JetDePendragon} valeursDuPersonnage={valeurs}
                                {...(pendragonDuCombattant ? { personnageId: pendragonDuCombattant.combattant } : {})}
                                {...(pendragonDuCombattant?.adversaire ? { adversaireId: pendragonDuCombattant.adversaire } : {})}
                                {...(personnageId ? { personnagePersonnageId: personnageId } : {})}
                                {...(nomDuPersonnage ? { nomDuPersonnage } : {})} />
                        )}
                        {regleBarbarians && barbariansDuLancer && barbariansDuResultat && (
                            <SuitesBarbarians key={barbariansDuLancer.compte} jet={resultat as JetDeBarbarians} reaction={barbariansDuLancer.reaction}
                                heroisme={ecrireSurLaFiche ? heroismeBarbarians : undefined} pointAccorde={barbariansDuLancer.pointAccorde}
                                geste={gesteBarbarians} faveurDivine={faveurDivineBarbarians} accorderUnPoint={accorderUnPointBarbarians} />
                        )}
                        {regleArkeos && arkeosDuLancer && arkeosDuResultat && (
                            <SuitesArkeos key={arkeosDuLancer.compte} jet={resultat as JetDArkeos} encaissees={arkeosDuLancer.encaissees}
                                audace={ecrireSurLaFiche && regleArkeos.audace ? audaceArkeos?.reserve : undefined}
                                encaisser={encaisserArkeos} baraka={barakaArkeos} />
                        )}
                        {regleMalefices && maleficesDuLancer && (resultat as JetDeMalefices | null)?.malefices && (
                            <SuitesMalefices key={maleficesDuLancer.compte} jet={resultat as JetDeMalefices}
                                destin={ecrireSurLaFiche && regleMalefices.destin ? destinMalefices ?? 0 : undefined}
                                relancer={relancerMaleficesAuPanneau} />
                        )}
                        {reglePenombre && penombreDuLancer && jetPenombre && (
                            <SuitesPenombre key={penombreDuLancer.compte} jet={jetPenombre} faits={penombreDuLancer.faits}
                                conscience={consciencePenombre} collegiale={collegialePenombre} payeur={penombreDuLancer.payeur}
                                timbre={timbrePenombre} pestiferee={pestifereePenombre}
                                relancer={ecrireSurLaFiche || penombreDuLancer.payeur === 'collegiale' ? relancerPenombreAuPanneau : undefined}
                                perdreLaFausseNote={ecrireSurLaFiche ? perdreLaFausseNotePenombre : undefined}
                                reactiver={reactiverPenombre}
                                appliquerLaMerveille={ecrireSurLaFiche && reglePenombre.partition ? appliquerLaMerveillePenombre : undefined}
                                choisirLIssue={choisirLIssuePenombre} />
                        )}
                        {regleArgyropee && argyropeeDuLancer && argyropeeDuResultat && (
                            <SuitesArgyropee key={argyropeeDuLancer.compte} jet={resultat as JetDArgyropee}
                                panache={ecrireSurLaFiche ? panacheArgyropee : undefined} depenser={depenserLePanacheArgyropee} />
                        )}
                        {regleArgyropee && oppositionArgyropee.length > 0 && (
                            <OppositionArgyropee manches={oppositionArgyropee} recommencer={() => setOppositionArgyropee([])} />
                        )}
                        {regleSymbaroum && symbaroumDuLancer && ecrireSurLaFiche && (
                            <SuitesSymbaroum key={symbaroumDuLancer.compte} regle={regleSymbaroum} nature={symbaroumDuLancer.nature}
                                resultat={resultat} seuil={seuilDuLancer} avantage={symbaroumDuLancer.avantage}
                                degatsDeLAvantage={descripteur.modificateurDuSeuil?.avantage?.degats}
                                options={optionsSymbaroum} valeurs={valeursSymbaroum} ecrire={ecrireSymbaroum}
                                consigner={(titre, ligne) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })}
                                relancer={symbaroumDuLancer.dejaRelance ? undefined : () => { relanceSymbaroum.current = true; lancer(); }} />
                        )}
                        {regleNephilim && nephilimDuLancer && ecrireSurLaFiche && (() => {
                            // Le PS du critique d'un Art occulte peut soigner une Chute : il ne se note plus alors (p. 149).
                            const suiteDeSapience = suites.find(s => s.quand === 'critique' && s.ajouter?.champ === regleNephilim.sapience);
                            const champSapience = regleNephilim.sapience;
                            return (
                                <SuitesNephilim regle={regleNephilim} jet={nephilimDuLancer.jet} degre={resultat.degre} degres={nephilimDuLancer.degres}
                                    valeurs={valeursNephilim} sections={template.sections} ecrire={ecrireNephilim}
                                    consigner={(titre, ligne) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })}
                                    ajouterUnJetonDeTraque={regleNephilim.table?.traque ? () => setMouvements(m => [...m,
                                        ...mouvoir(regleNephilim.table!.traque!, 1, `${dernierLancer?.titre ?? 'Jet'}, Traque`).avertissements, 'Jauge de Traque +1']) : undefined}
                                    relancer={lancer}
                                    sapienceDuCritique={suiteDeSapience && champSapience ? {
                                        notee: !!suitesNotees[suiteDeSapience.label],
                                        depenser: () => {
                                            if (suitesNotees[suiteDeSapience.label]) {
                                                const avant = Number(valeursNephilim[champSapience]) || 0;
                                                ecrireNephilim({ [champSapience]: Math.max(0, avant - 1) });
                                            }
                                            setSuitesNotees(n => ({ ...n, [suiteDeSapience.label]: 'Point de Sapience dépensé pour soigner une Chute' }));
                                        },
                                    } : undefined} />
                            );
                        })()}
                        {gardeDuResultat && descripteur.garde?.psychologie && ecrireSurLaFiche && !pourLesJoueurs && (() => {
                            const d = nevroseDuJet(gardeDuResultat);
                            if (d === 0) return null;
                            if (nevroseNotee) return <span className="font-mono text-etat-alerte" data-nevrose-notee>{nevroseNotee}</span>;
                            const champ = descripteur.garde.psychologie.nevrose;
                            return (
                                <button data-noter-la-nevrose onClick={() => {
                                    const avant = Math.max(0, Number(valeursDesAtteintes[champ]) || 0);
                                    const apres = Math.max(0, avant + d);
                                    ecrireLesAtteintes({ [champ]: apres });
                                    const dit = `Névrose ${avant} → ${apres} (${d > 0 ? '+' : ''}${d}, jet)`;
                                    setNevroseNotee(dit);
                                    redire('Névrose', { total: 0, modifier: 0, rolls: [], totalDisplay: dit });
                                }}
                                    className="px-2 py-1 rounded-lg border border-etat-alerte/50 text-etat-alerte text-ui-10 font-black uppercase tracking-widest hover:bg-etat-alerte/10">
                                    Noter : Névrose {d > 0 ? '+' : ''}{d}
                                </button>
                            );
                        })()}
                        {/* Le test en opposition (C1, p. 385) : hors d'une attaque, qui l'emporte et de combien. */}
                        {gardeDuResultat && !reglagesDAttaque.arme && (
                            <OppositionDeCrimes reussites={gardeDuResultat.reussites} uns={gardeDuResultat.uns} />
                        )}
                        {/* L'issue de l'attaque (C6) : touché ou non, le calcul du livre, et « Infliger ». */}
                        {gardeDuResultat && descripteur.garde?.armes && reglagesDAttaque.arme && (
                            <IssueDeLAttaque reglages={reglagesDAttaque} resultat={resultat as JetGarde}
                                atteintes={descripteur.garde.atteintes}
                                physiqueAttaquant={gardeDuLancer?.atteintes?.potentiel === (descripteur.garde.atteintes?.incapacite ?? 'physique')
                                    ? gardeDuLancer.atteintes.actuel
                                    : Number(valeursDesAtteintes[descripteur.garde.atteintes?.incapacite ?? 'physique']) || 0}
                                peutInfliger={!pourLesJoueurs}
                                maitrise={jet.garde?.niveau}
                                {...(descripteur.garde.munitions && ecrireSurLaFiche ? {
                                    munitions: {
                                        valeur: Math.max(0, Number(valeursDesAtteintes[descripteur.garde.munitions]) || 0),
                                        ecrire: (n: number) => ecrireLesAtteintes({ [descripteur.garde!.munitions!]: Math.max(0, n) }),
                                    },
                                } : {})}
                                infligee={attaqueInfligee}
                                onInfligee={(ligne, physiqueCible) => {
                                    setAttaqueInfligee({ ligne, physiqueCible });
                                    setMouvements(m => [...m, ligne]);
                                    redire('Attaque', { total: 0, modifier: 0, rolls: [], totalDisplay: ligne });
                                }} />
                        )}
                        {/*
                            **Les points d'enquête du jet** (Crimes, C5, p. 436) : au meneur, qui
                            juge si la routine fait avancer l'affaire. Le compte suit la règle
                            générale ; seuls les styles que l'enquêteur possède se proposent.
                        */}
                        {gardeDuResultat && stylesDEnquete && ecrireSurLaFiche && !pourLesJoueurs && (() => {
                            const n = pointsDuJet(gardeDuResultat.bilan, gardeDuResultat.reussites);
                            if (n === 0) return null;
                            if (enqueteNotee) return <span className="text-gm-gold font-mono" data-enquete-notee>{enqueteNotee}</span>;
                            return stylesDEnquete.filter(st => peutGagner(valeursDesAtteintes, st)).map(st => (
                                <button key={st.id} data-point-d-enquete={st.id}
                                    title={`Si la routine de ${st.label} fait avancer l’enquête (p. 436)`}
                                    onClick={() => {
                                        const apres = apresLeGain(valeursDesAtteintes, st, n);
                                        ecrireLesAtteintes({ [st.points]: apres });
                                        const dit = `${st.label} ${n > 0 ? '+' : ''}${n} → ${apres}`;
                                        setEnqueteNotee(dit);
                                        redire('Points d’enquête', { total: 0, modifier: 0, rolls: [], totalDisplay: dit });
                                    }}
                                    className="px-2 py-1 rounded-lg border border-gm-gold/40 text-gm-gold text-ui-10 font-black uppercase tracking-widest hover:bg-gm-gold/10">
                                    {n > 0 ? '+' : ''}{n} {st.label}
                                </button>
                            ));
                        })()}
                        {/* Le dépassement annoncé : garder une ou plusieurs réussites de plus, une fatigue chacune. */}
                        {gardeDuResultat && gardeDuLancer?.depassement?.annonce && gardeDuLancer.depassement.possible
                            && gardeDuLancer.atteintes && ecrireSurLaFiche && gardeDuResultat.depassement === 0 && (
                            gardeDuResultat.reussitesNonGardees > 0
                                ? Array.from({ length: gardeDuResultat.reussitesNonGardees }, (_, i) => i + 1).map(n => (
                                    <button key={n} onClick={() => seDepasser(n)} data-se-depasser={n}
                                        className="px-3 py-1 rounded-lg border border-etat-alerte/50 text-etat-alerte text-ui-10 font-black uppercase tracking-widest hover:bg-etat-alerte/10">
                                        Se dépasser : +{n} réussite{n > 1 ? 's' : ''} ({n} fatigue)
                                    </button>
                                ))
                                : <span className="text-app-text/40 font-mono">Aucune réussite hors de la garde : rien à dépasser.</span>
                        )}
                        {gardeDuResultat && gardeDuResultat.gardes.join(',') !== gardeAuJournal && (
                            <button
                                onClick={consignerLaGarde}
                                className="px-3 py-1 rounded-lg border border-accent/40 text-accent text-ui-10 font-black uppercase tracking-widest hover:bg-accent/10"
                            >
                                Consigner cette garde
                            </button>
                        )}
                        {complications > 0 && (
                            <span className="text-etat-danger/80 font-mono">
                                {complications} complication{complications > 1 ? 's' : ''}
                            </span>
                        )}
                        {/* Torg ne lance pas sous un seuil : son calcul dit déjà le ND. Une
                            réserve sans seuil (NOC, Alien) affichait « sous 0 ». */}
                        {!descripteur.tableDeBonus && !destin && !regleBarbarians && !regleArkeos && !regleTraveller && !regleArgyropee && !regleCoc && !regleWarhammer && seuilDuLancer > 0 && (
                            <span className="ml-auto text-app-text/25 font-mono text-ui-10">sous {seuilDuLancer}</span>
                        )}
                    </div>

                    {/*
                        **L'Impulsion du jet que la réserve pleine ne garde pas** (Dune,
                        lot D2) : elle se dépense sur ce test, ou se verse quand la
                        réserve a fait de la place — sinon elle est perdue, et c'est dit.
                    */}
                    {impulsionDuJet && monnaie && jet.cout.ressource && (
                        <div data-impulsion-du-jet className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-bold text-etat-alerte">
                                {impulsionDuJet.reste} {nomDe(jet.cout.ressource)} hors réserve
                            </span>
                            <span className="text-app-text/50">
                                la réserve est pleine : à dépenser sur ce test, sinon perdu{impulsionDuJet.reste > 1 ? 's' : ''}.
                            </span>
                            <button type="button"
                                onClick={() => {
                                    const reste = impulsionDuJet.reste - 1;
                                    setImpulsionDuJet(reste > 0 ? { ...impulsionDuJet, reste } : null);
                                    setMouvements(m => [...m, `1 ${nomDe(jet.cout.ressource)} du jet dépensé sur le test.`]);
                                }}
                                className="px-3 py-1 rounded-lg border border-accent/40 bg-accent/10 text-accent text-ui-10 font-bold hover:bg-accent/20 transition-colors">
                                Dépenser un point
                            </button>
                            <button type="button"
                                onClick={() => {
                                    const dits = mouvoir(jet.cout.ressource!, impulsionDuJet.reste,
                                        `${impulsionDuJet.enTete}, reliquat de l'Impulsion du jet`).avertissements;
                                    setImpulsionDuJet(null);
                                    setMouvements(m => [...m, `Reliquat versé à la réserve.`, ...dits]);
                                }}
                                className="px-3 py-1 rounded-lg border border-app-border/40 text-ui-10 font-bold hover:border-accent/40 transition-colors">
                                Verser à la réserve
                            </button>
                        </div>
                    )}

                    {/*
                        **Compléter le test de Torg.** Chaque geste ne sert qu'une fois ; la
                        relance favorisée seulement avant les autres ; rien après un échec
                        critique — « aucune Possibilité ne peut modifier ce jet ».
                    */}
                    {torg && testDeTorg && resultat && !torgCritique && (
                        <div data-gestes-de-torg className="flex flex-wrap items-center gap-2">
                            {!testDeTorg.des.relance && !testDeTorg.des.possibilite && !testDeTorg.des.unDePlus && testDeTorg.des.premier[0] > (testDeTorg.options.plageCritique ?? 1) && (
                                <button type="button" onClick={() => completerTorg('relance')}
                                    className="px-3 py-1 rounded-lg border border-app-border/40 text-ui-10 font-bold hover:border-accent/40 transition-colors">
                                    Relancer (compétence favorisée)
                                </button>
                            )}
                            {!testDeTorg.des.possibilite && ecrireSurLaFiche && descripteur.torg?.possibilites && (
                                <button type="button" disabled={possibilitesRestantes <= 0} onClick={() => completerTorg('possibilite')}
                                    className="px-3 py-1 rounded-lg border border-accent/40 bg-accent/10 text-accent text-ui-10 font-bold hover:bg-accent/20 transition-colors disabled:opacity-30">
                                    Dépenser une Possibilité ({possibilitesRestantes})
                                </button>
                            )}
                            {loiAction && testDeTorg.des.possibilite && !testDeTorg.des.possibiliteDeLAction && ecrireSurLaFiche && descripteur.torg?.possibilites && (
                                <button type="button" disabled={possibilitesRestantes <= 0} onClick={() => completerTorg('action')}
                                    title={loiAction.texte}
                                    className="px-3 py-1 rounded-lg border border-accent/40 bg-accent/10 text-accent text-ui-10 font-bold hover:bg-accent/20 transition-colors disabled:opacity-30">
                                    {loiAction.nom} : seconde Possibilité ({possibilitesRestantes})
                                </button>
                            )}
                            {!testDeTorg.des.unDePlus && (
                                <button type="button" onClick={() => completerTorg('unDePlus')}
                                    className={`px-3 py-1 rounded-lg border text-ui-10 font-bold hover:border-accent/40 transition-colors ${
                                        unDePlusDeLaCarte ? 'border-etat-succes/60 bg-etat-succes/10 text-etat-succes' : 'border-app-border/40'}`}>
                                    Un de plus !
                                </button>
                            )}
                        </div>
                    )}

                    {/*
                        **Forcer le jet, jouer la Panique** (Year Zero). Le bouton se grise
                        avec sa raison — une Panique, un forçage déjà fait, un androïde —,
                        jamais en silence.
                    */}
                    {/* **La Fortune** (Cthulhu Hack) : sous un jet raté, placer un jeton pour relancer, deux pour réussir. */}
                    {fortuneOfferte && fortune && (
                        <div data-fortune className="flex flex-wrap items-center gap-2">
                            <span className="text-ui-10 text-app-text/50">{fortune.label ?? 'Fortune'} : {jetonsDeFortune} / {fortune.max}</span>
                            <button type="button" onClick={() => placerLaFortune('relance')} disabled={jetonsDeFortune + fortune.relance > fortune.max}
                                className="px-3 py-1 rounded-lg border border-accent/40 bg-accent/10 text-accent text-ui-10 font-bold hover:bg-accent/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                                Relancer (+{fortune.relance} {fortune.label ?? 'Fortune'})
                            </button>
                            <button type="button" onClick={() => placerLaFortune('reussite')} disabled={jetonsDeFortune + fortune.reussite > fortune.max}
                                className="px-3 py-1 rounded-lg border border-etat-succes/50 bg-etat-succes/10 text-etat-succes text-ui-10 font-bold hover:bg-etat-succes/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                                Réussir (+{fortune.reussite} {fortune.label ?? 'Fortune'})
                            </button>
                        </div>
                    )}

                    {resultat && dernierLancer && (regleDuForcage || paniqueDeclenchee || reussiteDepensee) && (
                        <div data-gestes-year-zero className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                {regleDuForcage && (
                                    <button type="button" onClick={forcer} disabled={!!raisonDeNePasForcer}
                                        className="px-3 py-1 rounded-lg border border-accent/40 bg-accent/10 text-accent text-ui-10 font-bold hover:bg-accent/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                                        Forcer le jet{forcage.fois > 0 ? ` (${forcage.fois + 1}e fois)` : ''}
                                    </button>
                                )}
                                {reussiteDepensee && compteDeReussites && (
                                    <button type="button" onClick={depenserUneReussite} disabled={briseAlien || pointsDisponibles <= 0 || paniqueEnAttente || actionAnnulee || (regleJetAlien && (suiviJetAlien?.eclats.length ?? 0) > 0)}
                                        className="px-3 py-1 rounded-lg border border-etat-succes/50 bg-etat-succes/10 text-etat-succes text-ui-10 font-bold hover:bg-etat-succes/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                                        Dépenser un {reussiteDepensee.label} ({pointsDisponibles})
                                    </button>
                                )}
                                {paniqueDeclenchee && !paniqueJouee && (
                                    <button type="button" onClick={jouerLaPanique}
                                        className="px-3 py-1 rounded-lg border border-etat-alerte/60 bg-etat-alerte/10 text-etat-alerte text-ui-10 font-bold hover:bg-etat-alerte/20 transition-colors">
                                        Test de {libelleDuUn ?? 'Panique'}
                                    </button>
                                )}
                                {paniqueEnAttente && suitesAlien?.talents && String(valeursAlien[suitesAlien.talents] ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes('folie meurtriere') && (
                                    <label className="text-xs flex gap-2"><input type="checkbox" checked={folieMeurtriere} onChange={e => setFolieMeurtriere(e.target.checked)} />Ennemis en vue : Folie meurtrière remplace 11+</label>
                                )}
                                {(paniqueEnAttente || actionAnnulee) && <p className="text-etat-alerte">
                                    {paniqueEnAttente ? 'Résultat provisoire : résoudre la Panique avant les effets du test.' : 'Action annulée : les réussites et le Point de Récit ne contournent pas la Panique.'}
                                </p>}
                            </div>
                            {/*
                              **Relancer malgré une réussite** (Blade Runner, « Forcer un jet ») : un D10
                              ou un D12 qui n'en montre qu'une peut viser deux — ou la perdre.
                            */}
                            {regleDuForcage && !raisonDeNePasForcer && forcage.fois === 0 && souvenirDisponible && !souvenirDuJet && (
                                <button type="button" data-souvenir-apres
                                    onClick={() => { marquerLeSouvenir(); setSouvenirDuJet('apres'); setMouvements(m => [...m, 'Souvenir clé : un dé de plus au forçage (une fois par séance).']); }}
                                    title={`« ${souvenirDeLaFiche} » — après le jet et avant de le forcer : un dé supplémentaire (p. 56)`}
                                    className="self-start px-3 py-1 rounded-lg border border-accent/40 text-accent text-ui-10 font-bold hover:bg-accent/10">
                                    Souvenir clé : un dé de plus au forçage
                                </button>
                            )}
                            {stressDuSouvenir && regleBR && (
                                <div data-souvenir-rate className="flex flex-wrap items-center gap-2 text-ui-10 text-etat-alerte">
                                    <span>Raté malgré le souvenir clé et un forçage : 1 point de stress (p. 56).</span>
                                    <button type="button" className="px-2 py-0.5 rounded-lg border border-etat-alerte/50 hover:bg-etat-alerte/10"
                                        onClick={() => {
                                            const reste = Math.max(0, lireLeNombre(regleBR.sangFroid) - 1);
                                            ecrireSurLaFiche?.({ [regleBR.sangFroid]: reste });
                                            setForcage(f => ({ ...f, ecrits: { ...f.ecrits, [regleBR.sangFroid]: reste } }));
                                            setStressDuSouvenir(false);
                                            setMouvements(m => [...m, `Souvenir clé raté : Sang-froid −1 → ${reste}`]);
                                        }}>
                                        −1 Sang-froid
                                    </button>
                                </div>
                            )}
                            {regleDuForcage?.relancerUneReussite && !raisonDeNePasForcer && resultat.rolls.some(relancableMalgreSaReussite) && (
                                <div data-relancer-aussi className="flex flex-wrap items-center gap-2 text-ui-10 text-app-text/60">
                                    <span>Relancer aussi, au risque de perdre la réussite :</span>
                                    {resultat.rolls.map((d, i) => relancableMalgreSaReussite(d) && (
                                        <label key={i} className="flex items-center gap-1 rounded-md border border-app-border/40 px-2 py-0.5">
                                            <input
                                                type="checkbox"
                                                checked={aRelancerAussi.includes(i)}
                                                onChange={e => setARelancerAussi(a => e.target.checked ? [...a, i] : a.filter(x => x !== i))}
                                            />
                                            D{d.sides} ({d.val})
                                        </label>
                                    ))}
                                </div>
                            )}
                            {regleDuForcage && raisonDeNePasForcer && (
                                <p className="flex items-start gap-2 text-ui-10 text-app-text/40">
                                    <Info size={11} className="mt-0.5 shrink-0" /> {raisonDeNePasForcer}
                                </p>
                            )}
                            {brises.map(b => {
                                const effet = effetsDuBrise[b.champ];
                                return (
                                    <div key={b.champ} data-brise={b.champ} className="space-y-1 rounded-lg border border-etat-danger/40 bg-etat-danger/10 p-2">
                                        <p className="text-ui-11 font-black uppercase tracking-widest text-etat-danger">{b.label}</p>
                                        <p className="text-ui-11 text-app-text/70">{b.rappel}</p>
                                        {b.de && !effet && (
                                            <button type="button" onClick={() => jouerLeBrise(b)}
                                                className="px-3 py-1 rounded-lg border border-etat-danger/60 text-etat-danger text-ui-10 font-bold hover:bg-etat-danger/20 transition-colors">
                                                Lancer l’effet critique ({nomDuChamp(b.de)})
                                            </button>
                                        )}
                                        {effet && (
                                            <div className="text-ui-11">
                                                <p className="font-bold text-etat-danger">
                                                    D{effet.faces} = {effet.de}{effet.entree ? ` — ${effet.entree.title}` : ''}
                                                </p>
                                                {effet.entree?.effect && <p className="text-app-text/80">{effet.entree.effect}</p>}
                                                {!effet.entree && b.table && (
                                                    <p className="text-app-text/50">{pourLesJoueurs ? 'Le meneur lit la ligne dans la table.' : 'Cherchez ce résultat dans la table du jeu.'}</p>
                                                )}
                                                {effet.perte && <p className="font-bold text-etat-danger">{effet.perte}</p>}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/*
                        Ce que le lancer a fait aux réserves de la table : un
                        report en Menace, un gain refusé par le plafond. Une
                        réserve qui bouge sans le dire est exactement le genre
                        de silence qu'on traque.
                    */}
                    {mouvements.length > 0 && (
                        <ul className="space-y-1 pt-1 border-t border-app-border/20">
                            {mouvements.map((m, i) => (
                                <li key={i} className="flex items-start gap-2 text-ui-11 text-etat-alerte/70">
                                    <Coins size={11} className="mt-0.5 shrink-0" /> {m}
                                </li>
                            ))}
                        </ul>
                    )}

                    {paniqueJouee && (
                        <div data-test-de-panique className="rounded-lg border border-etat-alerte/40 bg-etat-alerte/10 p-2 space-y-1">
                            <p className="text-ui-11 font-black uppercase tracking-widest text-etat-alerte">
                                Test de {libelleDuUn ?? 'Panique'} : {paniqueJouee.de} + {paniqueJouee.niveau}{paniqueJouee.modificateur ? ' −2 (Nerfs d’acier)' : ''} = {paniqueJouee.total}
                                {paniqueJouee.cumule ? ` ; déjà en panique (${paniqueJouee.precedent}) : ${paniqueJouee.effectif}` : ''}
                                {paniqueJouee.entree ? ` — ${paniqueJouee.entree.title}` : ''}
                            </p>
                            {paniqueJouee.entree ? (
                                <>
                                    {paniqueJouee.entree.description && (
                                        <p className="text-ui-11 text-app-text/70">{paniqueJouee.entree.description}</p>
                                    )}
                                    {paniqueJouee.entree.effect && (
                                        <p className="text-ui-11 font-bold text-app-text/80">{paniqueJouee.entree.effect}</p>
                                    )}
                                </>
                            ) : (
                                <p className="text-ui-10 text-app-text/50">
                                    {pourLesJoueurs ? 'Le meneur lit la ligne dans la table.' : 'Cherchez ce total dans la table du jeu.'}
                                </p>
                            )}
                        </div>
                    )}

                    {suites.map(suite => {
                        const maladresse = suite.quand === 'maladresse';
                        const notee = suitesNotees[suite.label];
                        const pas = suite.ajouter?.pas ?? 1;
                        return (
                            <div key={suite.label} data-suite-du-critique={suite.quand}
                                className={`rounded-lg border p-2 space-y-1 ${maladresse ? 'border-etat-danger/40 bg-etat-danger/10' : 'border-etat-succes/40 bg-etat-succes/10'}`}>
                                <p className={`text-ui-11 font-black uppercase tracking-widest ${maladresse ? 'text-etat-danger' : 'text-etat-succes'}`}>{suite.label}</p>
                                {suite.rappel && <p className="text-ui-11 text-app-text/70">{suite.rappel}</p>}
                                {suite.ajouter && champDuGeste(suite) && ecrireSurLaFiche && !notee && (
                                    <button type="button" onClick={() => noterLaSuite(suite)}
                                        className={`px-3 py-1 rounded-lg border text-ui-10 font-bold transition-colors ${maladresse
                                            ? 'border-etat-danger/60 text-etat-danger hover:bg-etat-danger/20'
                                            : 'border-etat-succes/60 text-etat-succes hover:bg-etat-succes/20'}`}>
                                        Noter {pas > 0 ? '+' : '−'}{Math.abs(pas)} {nomDuChamp(champDuGeste(suite)!)}
                                    </button>
                                )}
                                {notee && <p className={`text-ui-11 font-bold ${maladresse ? 'text-etat-danger' : 'text-etat-succes'}`}>{notee}</p>}
                            </div>
                        );
                    })}
                </Etape>
            )}

            {regleJetAlien && suiviJetAlien && ecrireSurLaFiche && (
                <CarteDuJeu id="dernier-test-alien" titre={`Dernier test Alien — ${suiviJetAlien.nomCompetence}`}>
                    <SuitesDuJetAlien jet={suiviJetAlien} ecrire={(suite, texte) => {
                        // Une ancienne fermeture de rendu ne doit pas dépenser deux fois le même budget.
                        const actuel = lireLeJetAlien({ ...valeursAlien, ...(refAlien.current.base === valeurs ? refAlien.current.maj : {}) });
                        if (!actuel || actuel.id !== suite.id || actuel.eclats.length !== suiviJetAlien.eclats.length) return;
                        dernierJetAlien.current = suite;
                        ecrireAlien({ [CLE_JET_ALIEN]: suite });
                        const res = resultatDuJetAlien(resultat ?? { total: 0, modifier: 0, rolls: [], totalDisplay: '' }, suite);
                        if (resultat) setResultat(res);
                        redire(`Alien — ${suite.nomCompetence}`, { ...res, totalDisplay: `${res.totalDisplay} — ${texte}` });
                    }} />
                </CarteDuJeu>
            )}
            {descripteur.garde?.atteintes && ecrireSurLaFiche && (
                <CarteDuJeu id="atteintes-crimes" titre="Potentiels et atteintes">
                    <AtteintesDesPotentiels
                        regle={descripteur.garde.atteintes}
                        valeurs={valeursDesAtteintes}
                        libelleDe={id => template.sections.flatMap(sec => sec.fields).find(f => f.id === id)?.label ?? id}
                        ecrire={ecrireLesAtteintes}
                        consigner={ligne => redire('Atteintes', { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })}
                    />
                </CarteDuJeu>
            )}
            {descripteur.garde?.psychologie && ecrireSurLaFiche && (() => {
                const regle = descripteur.garde.psychologie;
                // Le Mental du test psychotique, marques comprises (C2).
                const marques = descripteur.garde.atteintes?.parPotentiel[regle.mental];
                const n = (c?: string) => (c ? Math.max(0, Number(valeursDesAtteintes[c]) || 0) : 0);
                const mental = potentielActuel(Number(valeursDesAtteintes[regle.mental]) || 0,
                    { fatigue: n(marques?.fatigue), epuisement: n(marques?.epuisement), blessures: n(marques?.blessures) });
                return (
                    <CarteDuJeu id="psychologie-crimes" titre="Psychologie">
                        <PsychologieDeCrimes regle={regle} valeurs={valeursDesAtteintes} mentalActuel={mental}
                            ecrire={ecrireLesAtteintes}
                            consigner={(titre, ligne) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })} />
                    </CarteDuJeu>
                );
            })()}
            {(descripteur.garde?.fortune || (descripteur.garde?.contacts && !pourLesJoueurs)) && ecrireSurLaFiche && (
                <CarteDuJeu id="contacts-fortune-crimes" titre={pourLesJoueurs || !descripteur.garde.contacts ? 'Fortune' : 'Contacts et fortune'}>
                    <ContactsEtFortune contacts={descripteur.garde.contacts} fortune={descripteur.garde.fortune}
                        psychose={descripteur.garde.psychologie?.psychose} meneur={!pourLesJoueurs}
                        valeurs={valeursDesAtteintes} ecrire={ecrireLesAtteintes}
                        consigner={(titre, ligne) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })} />
                </CarteDuJeu>
            )}
            {descripteur.garde?.creation && ecrireSurLaFiche && (
                <CarteDuJeu id="creation-crimes" titre="Création et progression">
                    <CreationDeCrimes regle={descripteur.garde.creation} psychologie={descripteur.garde.psychologie}
                        competences={descripteur.garde.specialisations?.parCompetence ?? {}}
                        valeurs={valeursDesAtteintes}
                        libelleDe={id => template.sections.flatMap(sec => sec.fields).find(f => f.id === id)?.label ?? id}
                        ecrire={maj => {
                            const nombres = Object.fromEntries(Object.entries(maj).filter(([, v]) => typeof v === 'number')) as Record<string, number>;
                            const textes = Object.fromEntries(Object.entries(maj).filter(([, v]) => typeof v !== 'number'));
                            if (Object.keys(nombres).length) ecrireLesAtteintes(nombres);
                            if (Object.keys(textes).length) ecrireSurLaFiche(textes);
                        }}
                        consigner={(titre, ligne) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })} />
                </CarteDuJeu>
            )}
            {regleNephilim && ecrireSurLaFiche && (() => {
                const consigner = (titre: string, ligne: string) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne });
                return (
                    <>
                        {regleNephilim.sante && (
                            <CarteDuJeu id="sante-nephilim" titre="Santé et dommages">
                                <SanteNephilim regle={regleNephilim} valeurs={valeursNephilim} ecrire={ecrireNephilim} consigner={consigner} />
                            </CarteDuJeu>
                        )}
                        {regleNephilim.chutes && (
                            <CarteDuJeu id="chutes-nephilim" titre="Les Chutes">
                                <ChutesNephilim regle={regleNephilim} valeurs={valeursNephilim} ecrire={ecrireNephilim} consigner={consigner} meneur={!pourLesJoueurs} />
                            </CarteDuJeu>
                        )}
                        {regleNephilim.stase && (
                            <CarteDuJeu id="stase-nephilim" titre="La stase">
                                <StaseNephilim regle={regleNephilim} valeurs={valeursNephilim} ecrire={ecrireNephilim} consigner={consigner} />
                            </CarteDuJeu>
                        )}
                        {regleNephilim.experience && !pourLesJoueurs && (
                            <CarteDuJeu id="experience-nephilim" titre="Expérience">
                                <ExperienceNephilim regle={regleNephilim} valeurs={valeursNephilim} sections={template.sections} ecrire={ecrireNephilim} consigner={consigner} />
                            </CarteDuJeu>
                        )}
                    </>
                );
            })()}
            {regleDune && ecrireSurLaFiche && <CarteDuJeu id="carnet-dune" titre="Dune : principes, atouts et progression">
                <CarnetDune regle={regleDune} valeurs={valeursDune} ecrire={ecrireDune} meneur={!pourLesJoueurs}
                    consigner={(titre, ligne) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne })} />
            </CarteDuJeu>}
            {regleStarTrek && ecrireSurLaFiche && (() => {
                const consigner = (titre: string, ligne: string) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne });
                const champsDe = (ids: string[] | undefined) => (ids ?? []).map(i => ({ id: i, label: template.sections.flatMap(sec => sec.fields).find(f => f.id === i)?.label ?? i }));
                return (
                    <>
                        {regleStarTrek.stress && (
                            <CarteDuJeu id="stress-star-trek" titre="Stress et blessures">
                                <StressEtBlessuresStarTrek regle={regleStarTrek} valeurs={valeursStarTrek} ecrire={ecrireStarTrek} consigner={consigner} meneur={!pourLesJoueurs}
                                    attributs={champsDe(regleStarTrek.attributs)}
                                    payerImpulsion={monnaie ? (cout, motif) => setMouvements(m => [...m, ...mouvoir('impulsion', -cout, motif).avertissements, `−${cout} Impulsion (${motif})`]) : undefined} />
                            </CarteDuJeu>
                        )}
                        <CarteDuJeu id="tour-star-trek" titre="Le tour de conflit"><TourStarTrek /></CarteDuJeu>
                        {!pourLesJoueurs && regleStarTrek.reputation && (
                            <CarteDuJeu id="reputation-star-trek" titre="Réputation de fin de mission">
                                <ReputationStarTrek regle={regleStarTrek} valeurs={valeursStarTrek} ecrire={ecrireStarTrek} consigner={consigner} />
                            </CarteDuJeu>
                        )}
                        {!pourLesJoueurs && (regleStarTrek.attributs || regleStarTrek.fonctions) && (
                            <CarteDuJeu id="creation-star-trek" titre="Création et progression"><CreationStarTrek regle={regleStarTrek} valeurs={valeursStarTrek} /></CarteDuJeu>
                        )}
                    </>
                );
            })()}
            {regleSymbaroum && ecrireSurLaFiche && (() => {
                const consigner = (titre: string, ligne: string) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: ligne });
                const props = { regle: regleSymbaroum, valeurs: valeursSymbaroum, ecrire: ecrireSymbaroum, consigner };
                const libelle = (id: string) => template.sections.flatMap(sec => sec.fields).find(f => f.id === id)?.label ?? id;
                return (
                    <>
                        {regleSymbaroum.endurance && (
                            <CarteDuJeu id="endurance-symbaroum" titre="Endurance et agonie">
                                <EnduranceSymbaroum {...props} meneur={!pourLesJoueurs} />
                            </CarteDuJeu>
                        )}
                        {regleSymbaroum.corruption && (
                            <CarteDuJeu id="corruption-symbaroum" titre="Corruption et Stigmates">
                                <CorruptionSymbaroum {...props} />
                            </CarteDuJeu>
                        )}
                        <CarteDuJeu id="tour-symbaroum" titre="Le tour de combat"><TourSymbaroum /></CarteDuJeu>
                        {regleSymbaroum.argent && (
                            <CarteDuJeu id="bourse-symbaroum" titre="Bourse"><BourseSymbaroum {...props} /></CarteDuJeu>
                        )}
                        {!pourLesJoueurs && (
                            <>
                                <CarteDuJeu id="derivees-symbaroum" titre="Valeurs dérivées"><DeriveesSymbaroum {...props} libelle={libelle} /></CarteDuJeu>
                                <CarteDuJeu id="progression-symbaroum" titre="Création et progression"><ProgressionSymbaroum {...props} /></CarteDuJeu>
                                <CarteDuJeu id="voyage-symbaroum" titre="Voyage"><VoyageSymbaroum {...props} /></CarteDuJeu>
                            </>
                        )}
                        {campagne && (
                            <CarteDuJeu id="options-symbaroum" titre="Règles optionnelles">
                                <OptionsSymbaroum proposees={regleSymbaroum.options} options={optionsSymbaroum}
                                    changer={pourLesJoueurs ? undefined : o => updateCampaign(campagne.id, { reglesOptionnelles: { ...campagne.reglesOptionnelles, ...o } })} />
                            </CarteDuJeu>
                        )}
                    </>
                );
            })()}
            {regleWarhammer?.reserves && ecrireSurLaFiche && aDesReserves(regleWarhammer.reserves, valeurs) && (
                <CarteDuJeu id="reserves-warhammer" titre="Chance, Destin, Détermination, Résilience">
                    <ReservesWarhammer key={personnageId} reserves={regleWarhammer.reserves} valeurs={valeurs} ecrire={ecrireSurLaFiche} joueur={pourLesJoueurs}
                        consigner={(titre, texte) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: texte }, true)} />
                </CarteDuJeu>
            )}
            {/* La Corruption : le meneur mène l'exposition ; le joueur lit la sienne, quand il en a une (C36). */}
            {corruptionWarhammer && regleWarhammer && ecrireSurLaFiche && (!pourLesJoueurs || corruptionWarhammer.points > 0 || corruptionWarhammer.lignes.length > 0) && (
                <CarteDuJeu id="corruption-warhammer" titre={`Corruption${!pourLesJoueurs && nomDuPersonnage ? ` — ${nomDuPersonnage}` : ''}`}>
                    {pourLesJoueurs ? <CorruptionDuJoueur etat={corruptionWarhammer} />
                        : <CorruptionWarhammer key={personnageId} regle={regleWarhammer} etat={corruptionWarhammer} valeurs={valeurs} ecrire={ecrireSurLaFiche}
                            d100={() => DiceEngine.roll(100)} malus={malusDesEtats(etatsWarhammer, {}).points}
                            consigner={(titre, texte) => redire(titre, { total: 0, modifier: 0, rolls: [], totalDisplay: texte }, true)} />}
                </CarteDuJeu>
            )}
            {combatAlien?.actions&&<ActionsAlien personnageId={personnageId} joueur={pourLesJoueurs}/>}
            {combatAlien?.progression&&ecrireSurLaFiche&&<ProgressionAlien regle={combatAlien} valeurs={valeursAlien} ecrire={ecrireAlien} personnageId={personnageId} campaignId={campaignId} joueur={pourLesJoueurs}/>}
            {combatAlien && ecrireSurLaFiche && (
                <CarteDuJeu id="sante-alien" titre="Blessures et soins">
                    <SanteAlien regle={combatAlien} valeurs={valeursAlien} ecrire={ecrireAlien}
                        personnageId={personnageId} campaignId={campaignId} pourLesJoueurs={pourLesJoueurs} consigner={redire} />
                </CarteDuJeu>
            )}
            {suitesAlien && ecrireSurLaFiche && (
                <CarteDuJeu id="panique-alien" titre="Stress et Panique">
                    <PaniqueAlien regle={suitesAlien} champPanique={descripteur.panique?.champ}
                        valeurs={valeursAlien} ecrire={ecrireAlien} personnageId={personnageId}
                        campaignId={campaignId} pourLesJoueurs={pourLesJoueurs} consigner={redire} />
                </CarteDuJeu>
            )}
            {descripteur.cthulhuHack && ecrireSurLaFiche && <SuiviCthulhuHack key={personnageId} regle={descripteur.cthulhuHack} valeurs={valeursCH} ecrire={ecrireCH}
                maxPV={useSessionOSStore.getState().players.flatMap(p=>p.characters).find(c=>c.id===personnageId)?.maxHp
                    ?? Number(template.sections.flatMap(s=>s.fields).find(f=>f.id===descripteur.cthulhuHack?.pv)?.defaultValue)}
                joueur={pourLesJoueurs} libelle={id=>template.sections.flatMap(s=>s.fields).find(f=>f.id===id)?.label??id}
                consigner={(titre,texte)=>redire(titre,{total:0,modifier:0,rolls:[],totalDisplay:texte})}/>}
            {regleDeltaGreen && ecrireSurLaFiche && <CarteDuJeu id="delta-green" titre="Delta Green : suites du jet">
                <DeltaGreenAuJet key={personnageId} regle={regleDeltaGreen} valeurs={valeursDG}
                    dernier={dernierDG?.personnageId === personnageId ? dernierDG?.jet ?? null : null}
                    ecrire={ecrireDG} libelle={id => template.sections.flatMap(s => s.fields).find(f => f.id === id)?.label ?? id}
                    consigner={texte => redire('Delta Green', { total: 0, modifier: 0, rolls: [], totalDisplay: texte })} />
            </CarteDuJeu>}
            {/* **Le stress subi** (Blade Runner) : au meneur, sous le jet — un geste à part, sans lancer le test. */}
            {descripteur.stressSubi && ecrireSurLaFiche && !pourLesJoueurs && (
                <StressSubi
                    regle={descripteur.stressSubi}
                    valeurs={{ ...valeurs, ...forcage.ecrits }}
                    nom={String(valeurs.nom || valeurs.name || 'Personnage')}
                    ecrire={maj => { setForcage(f => ({ ...f, ecrits: { ...f.ecrits, ...maj } })); ecrireSurLaFiche(maj); }}
                />
            )}
        </div>
    );
};

export default PanneauDeJet;
