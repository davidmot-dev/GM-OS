import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18next from 'i18next';
import { gmToast } from '../../stores/useToastStore';
import { useJournalStore } from '../journal/useJournalStore';
import { campDeTraveller, finDeLEmbuscade, initiativeDeTraveller, mdDInitiative } from './logic/initiativeDeTraveller';
import { useInitiativeDeTravellerStore } from './useInitiativeDeTravellerStore';
import {
    raconterLeCombat, ajouterUnCoup, estTombe, porteLEtiquetteDeMort, type FaitsDArmes,
} from './logic/RecitDuCombat';
import { raconterLImpact } from './logic/RecitDeLImpact';
import { observerLesChutes, raconterLeDeces } from './logic/DecesAuJournal';
import { avantagesPerdus } from './logic/coupsDeWarhammer';
import { BORNES_DU_CHOIX } from '../dice/systemes/jetDeWarhammer';
import { isMainWindow } from '../../utils/windowRole';
import { stockageLocalDuMJ } from '../../utils/ecritureReserveeAuMJ';
import { exposerMagasinDuHub } from '../../utils/magasinsDuHub';
import type { Player, Entity, PlayerCharacter, SessionOSState } from '../session/useSessionOSStore';
import { 
    type Combatant, 
    type StatusEffect 
} from './types';
import { 
    calculateDamageImpact, 
    filterConflictingStatuses, 
    generateEffectId, 
    processStatusDurations, 
    resolveInitiativeFormula
} from './logic/CombatRules';
import { HealthInterpreter } from '../session/logic/HealthInterpreter';
import { laSantePasseSousZero } from '../session/logic/santeSousZero';
import { impactDeTorg } from './logic/impactDeTorg';
import { horlogeDeDefaite } from './logic/TacheDeDefaite';
import { lireDune, santeDuConflitDune } from '../dice/systemes/duneRegles';
import { comparerLInitiative, departager } from './logic/departageDInitiative';
import { champsDuMeneur, sansLesChampsDuMeneur } from '../remote/logic/caviardageDesJoueurs';
import { estHorsDeCombat, santeDeDepart, valeurDuChamp, santeAlignee, santePrincipaleDeLaFiche, santeDeLaFicheDuCombattant, champDeSantePrincipale } from './logic/SanteDuCombattant';
import { armureDeLAdversaire } from './logic/attaqueDeLAdversaire';
import { coupSurLAdversaire, estUnAdversaireAutonome } from './logic/adversairesDeDegenesis';
import { degatsDeVampireSelonLeJeu } from './logic/pistesDeVampire';
import { physiqueDeTravellerSelonLeJeu } from './logic/physiqueDeTraveller';
import { blessuresDePendragonSelonLeJeu, lireLaSanteDePendragon } from './logic/blessuresDePendragon';
import { neutralisation } from '../dice/systemes/depensesDeTraveller';
import { moniteurSelonLeJeu, positionDuMoniteur } from './logic/moniteurDeShadowrun';
import { capacitesShadowrun } from '../dice/systemes/suiviDeShadowrun';
import { DiceEngine } from '../dice/DiceEngine';
import { actionsDuRound, lancerDegenesis, reserveDeDegenesis } from '../dice/systemes/degenesis';
import { faceDuD10 } from '../dice/systemes/argyropee';
import { malusDeSante } from '../dice/systemes/coc';
import { finDeTourCoc, porterImpactCoc, lireCibleCoc, nouvelleInitiativeCoc } from './coc';
import { combattantAuNouveauGenre } from './logic/genreDuCombattant';
import { lireProfilCoc, ROLES_COC } from '../dice/systemes/profilsDeCoc';
import { bonusAvantageCoc } from '../dice/systemes/avantagesDeCoc';
import { malusDefensePsychismeCoc } from '../dice/systemes/psychismeDeCoc';
// `logic/trame` ne connaît que des types : l'importer ne ferme aucun cycle,
// contrairement au store de séance qui reste atteint par le global.
import { etatDeLaScene } from '../session/logic/trame';
import type { Scene } from '../../types/trame.types';
import type { HealthSystem } from '../../types/entity.types';
import type { GameDriver } from '../../types/drivers';
import { estUnAndroide } from '../dice/systemes/paniqueAlien';
import { CLE_COMBAT_ALIEN, demanderUnCritique, lireLeCombatAlien } from '../dice/systemes/combatAlien';
import { immuniteSynthetique, projeterLaSanteSynthetique } from '../dice/systemes/synthetiquesAlien';
import { refusDeRecuperationAlien } from '../dice/systemes/survieAlien';
import { budgetDuCombattantAlien, distribuerCartesAlien, fileDesInitiativesAlien, payerActionAlien, type ActionAlien } from '../dice/systemes/actionsAlien';
import { apresImpactXeno, projeterSanteXeno } from '../dice/systemes/xenomorphesAlien';
import { caviarderObjectifsAlien } from '../dice/systemes/progressionAlien';

/**
 * L'horloge de défaite d'un nouveau combattant, quand le système en veut une.
 *
 * **Pourquoi ici plutôt qu'aux appelants.** Huit écrans ajoutent des
 * combattants — la grille des personnages, la galerie de PNJ, les favoris, le
 * panneau de rencontre — et un seul d'entre eux connaît le pilote actif. Poser
 * la question à cet endroit unique évite d'instruire les sept autres, et surtout
 * évite qu'on en oublie un : un combattant sans horloge encaisse des coups qui
 * ne comptent nulle part.
 *
 * Le pilote est lu par le global que `useSessionOSStore` installe — un import
 * direct fermerait un cycle entre les deux stores. C'est le même accès que la
 * synchronisation vers Session OS emploie déjà, et l'absence du global est
 * traitée comme un cas normal : sans pilote, pas d'horloge.
 */
function santeSelonLeSysteme(sheetData?: Record<string, unknown>): HealthSystem | undefined {
    if (!sheetData) return undefined;
    try {
        const session = (window as unknown as {
            useSessionOSStore?: { getState: () => { getActiveDriver?: () => { combat?: { tacheDeDefaite?: Parameters<typeof horlogeDeDefaite>[0] } } | undefined } };
        }).useSessionOSStore?.getState();
        const tache = session?.getActiveDriver?.()?.combat?.tacheDeDefaite;
        if (!tache) return undefined;
        const defaiteDune = lireDune(sheetData).defaite;
        if (defaiteDune) return santeDuConflitDune(defaiteDune);
        return horlogeDeDefaite(tache, sheetData).sante;
    } catch {
        // Un combat ne s'interrompt pas parce qu'un pilote est mal renseigné.
        return undefined;
    }
}

/** Le pilote actif, lu par le global — un import direct fermerait un cycle. */
function piloteActif(): { combat?: { santeDeDepart?: string; initiativeSort?: 'asc' | 'desc'; alien?: import('../dice/systemes/combatAlien').RegleDeCombatAlien;
    initiativeEnReserve?: GameDriver['combat']['initiativeEnReserve']; pistesDeSante?: GameDriver['combat']['pistesDeSante'];
    physiqueTraveller?: GameDriver['combat']['physiqueTraveller'];
    blessuresPendragon?: GameDriver['combat']['blessuresPendragon'];
    blessuresWarhammer?: GameDriver['combat']['blessuresWarhammer'];
    statsToTrack?: GameDriver['combat']['statsToTrack'];
    encaissement?: GameDriver['combat']['encaissement']; moniteurDEtat?: GameDriver['combat']['moniteurDEtat'] }; jet?: { coc?: { des?: 'd20' | '3d6'; heroisme?: boolean }; argyropee?: { sante?: string }; deltaGreen?: { sante?: string };
        vampire?: import('../dice/systemes/vampire').RegleDeVampire; traveller?: unknown; warhammer?: unknown } } | undefined {
    try {
        return (window as unknown as {
            useSessionOSStore?: { getState: () => { getActiveDriver?: () => ReturnType<typeof piloteActif> } };
        }).useSessionOSStore?.getState()?.getActiveDriver?.() ?? undefined;
    } catch {
        return undefined;
    }
}

/**
 * Un combat qui démarre alors qu'aucune scène ne tourne en ouvre une.
 *
 * **La condition de déclenchement a une histoire.** Le type `OrigineDeScene`
 * annonçait depuis le 2026-08-08 une scène « née d'un combat lancé sans scène
 * active » — et le marqueur `improvisée` est resté **inatteignable** jusqu'ici :
 * aucun appelant ne passait `'improvisee'`, parce que « scène active » n'existait
 * pas. Le parcours réel arrivé le 2026-08-17 lui donne enfin son sens.
 *
 * **Trois garde-fous, et chacun évite une scène fantôme :**
 *
 * 1. *Une séance doit être active.* Il n'existe aucun « lancement de combat »
 *    dans ce store — un combat commence quand le premier combattant arrive sur
 *    un plateau vide. Sans cette condition, **préparer le combat de la semaine
 *    prochaine un dimanche après-midi créerait une scène** dans la campagne.
 * 2. *Aucune scène ne doit tourner.* Si le groupe est déjà quelque part, le
 *    combat s'y déroule ; en ouvrir une seconde dédoublerait le lieu.
 * 3. *La séance doit annoncer un acte.* Sans lui, la scène n'aurait nulle part
 *    où se ranger, et deviner l'acte la rangerait au mauvais endroit sans un mot.
 */
function rattacherLeCombatQuiDemarre(rattacher: (sceneId: string) => void): void {
    try {
        const s = magasinDeSeance();
        const campaignId = s?.activeCampaignId;
        if (!s || !campaignId) return;

        const seance = (s.sessions ?? [])
            .find(x => x.campaignId === campaignId && x.status === 'active');
        if (!seance) return;

        const ouvertes = (s.scenes ?? [])
            .filter(sc => sc.campaignId === campaignId && etatDeLaScene(sc) === 'en-cours');

        // UNE scène : aucune ambiguïté, on s'y rattache et ses PJ entrent.
        if (ouvertes.length === 1) {
            rattacher(ouvertes[0].id);
            return;
        }

        /*
          PLUSIEURS : on ne choisit pas à la place du meneur. Le combat reste
          non rattaché et **l'écran le demande** — un combat rangé dans la
          mauvaise scène fausserait le résumé sans jamais se signaler, et c'est
          exactement la classe de défaut qu'on passe nos journées à retirer.
        */
        if (ouvertes.length > 1) return;

        // AUCUNE : la scène improvisée, qui existe pour ce cas précis.
        if (!seance.acteId) return;
        const id = s.creerSceneImprovisee?.(seance.acteId, 'Combat improvisé', seance.id);
        if (id) rattacher(id);
    } catch {
        // Un combat ne s'interrompt pas parce que la trame est mal en point.
    }
}

/** Le magasin de séance, lu par le global — un import direct fermerait un cycle. */
function magasinDeSeance() {
    try {
        return (window as unknown as {
            useSessionOSStore?: { getState: () => {
                activeCampaignId?: string | null;
                sessions?: { id: string; campaignId: string; status: string; acteId?: string }[];
                scenes?: Scene[];
                players?: { characters?: { id: string; name: string; campaignId?: string | null; portraitUrl?: string }[] }[];
                creerSceneImprovisee?: (acteId: string, titre: string, seanceId?: string) => string;
            } };
        }).useSessionOSStore?.getState();
    } catch {
        return undefined;
    }
}

/** Les personnages joueurs qu'une scène déclare présents. */
function personnagesDeLaScene(sceneId: string): { id: string; name: string; portraitUrl?: string }[] {
    const s = magasinDeSeance();
    const scene = (s?.scenes ?? []).find(x => x.id === sceneId);
    if (!s || !scene) return [];
    const ids = new Set(scene.personnagesIds ?? []);
    return (s.players ?? [])
        .flatMap(p => p.characters ?? [])
        .filter(c => ids.has(c.id))
        .map(c => ({ id: c.id, name: c.name, portraitUrl: c.portraitUrl }));
}

/**
 * **Les PJ de la scène entrent sur le plateau.** La scène sait qui est présent
 * — le meneur vient de le poser —, et le lui redemander combattant par
 * combattant serait lui faire saisir deux fois la même chose. On n'ajoute que
 * les absents : un personnage déjà engagé garde ses points de vie et son
 * initiative.
 *
 * **Partagée par les deux portes qui mènent à une scène**, et c'est tout
 * l'objet de cette fonction. Elle ne vivait que dans `rattacherLeCombat` :
 * basculer vers une scène jamais jouée rendait donc un plateau vide, sans les
 * PJ, et le meneur les rajoutait à la main. Trouvé par David en jouant le
 * combat de test du 2026-08-20 — invisible à la lecture, comme les quatre
 * défauts de la veille.
 */
function faireEntrerLesPJDeLaScene(
    sceneId: string,
    get: () => Pick<CombatState, 'combatants' | 'addCombatant'>,
): void {
    faireEntrerCesPJ(personnagesDeLaScene(sceneId), get);
}

/**
 * **Ces PJ-là entrent sur le plateau**, s'ils n'y sont pas déjà. La scène en
 * fournit la liste à la bascule ; le meneur la coche à l'invocation d'une
 * rencontre (2026-10-12 : *« je veux pouvoir mettre les PJ au moment de
 * commencer le combat »*).
 */
function faireEntrerCesPJ(
    perso: readonly { id: string; name: string; portraitUrl?: string }[],
    get: () => Pick<CombatState, 'combatants' | 'addCombatant'>,
): void {
    const dejaLa = new Set(get().combatants.map(c => c.sourcePlayerId).filter(Boolean));
    for (const pj of perso) {
        if (dejaLa.has(pj.id)) continue;
        /*
          **Pas de cast ici, et c'est délibéré.** La première version écrivait
          `as unknown as Omit<Combatant, 'id'>` sur un objet qui disait
          `initiative` au lieu d'`init`, `portraitUrl` au lieu d'`avatar`, et
          **oubliait `statuses`** — d'où le « Cannot read properties of undefined
          (reading 'length') » de `CombatCard`, tombé en séance chez David le
          2026-08-17.

          Le compilateur savait. *Un cast qui force n'est pas un raccourci :
          c'est une vérification qu'on éteint, et elle s'éteint exactement là où
          on se trompe.*
        */
        get().addCombatant({
            name: pj.name,
            init: 0,
            isPlayer: true,
            faction: 'player',
            statuses: [],
            sourcePlayerId: pj.id,
            avatar: pj.portraitUrl,
        });
    }
}

/** L'état de table qu'une bascule de scène doit emporter et rendre. */
interface EtatDeLaCarte {
    mapUrl: string | null;
    mapName: string | null;
    isVideo: boolean;
    tokens: unknown[];
}

/** Le magasin de cartes, lu par le global — un import direct fermerait un cycle. */
function magasinDeCartes() {
    try {
        return (window as unknown as {
            useMapStore?: { getState: () => {
                mapUrl: string | null; mapName: string | null; isVideo: boolean; tokens: unknown[];
                setMap?: (url: string | null, isVideo?: boolean, name?: string) => void;
            } & Record<string, unknown> };
        }).useMapStore?.getState();
    } catch {
        return undefined;
    }
}

/** Ce que la table montre en ce moment — carte et pions. */
function releverLaCarte(): EtatDeLaCarte | undefined {
    const m = magasinDeCartes();
    if (!m) return undefined;
    return { mapUrl: m.mapUrl, mapName: m.mapName, isVideo: m.isVideo, tokens: m.tokens ?? [] };
}

/**
 * Repose la carte et les pions d'une scène.
 *
 * **Les tokens sont écrits directement, sans passer par `addToken`** : ce
 * dernier attribue un identifiant neuf, et un pion qui change d'identité à
 * chaque bascule perdrait ses liens vers son combattant.
 */
function reposerLaCarte(carte: EtatDeLaCarte | undefined): void {
    const m = magasinDeCartes();
    if (!m || !carte) return;
    try {
        m.setMap?.(carte.mapUrl, carte.isVideo, carte.mapName ?? 'Sans titre');
        (window as unknown as {
            useMapStore?: { setState: (p: Record<string, unknown>) => void };
        }).useMapStore?.setState({ tokens: carte.tokens });
    } catch {
        // Une carte qui ne se repose pas ne doit pas empêcher le combat de
        // repartir : le meneur la remettra à la main.
    }
}

/**
 * La fiche d'un combattant, retrouvée depuis sa source.
 *
 * Plusieurs écrans n'envoient que `sourcePlayerId` ou `sourceEntityId` — c'est
 * suffisant pour eux, et il serait absurde de leur demander de connaître le
 * pilote. Sans cette résolution, tout ce qui se lit **sur la fiche** (le seuil
 * de la tâche de défaite, la santé de départ) n'avait rien à lire.
 */
function ficheDuCombattant(c: { sourcePlayerId?: string; sourceEntityId?: string }): Combatant['sheetData'] {
    try {
        const session = (window as unknown as {
            useSessionOSStore?: { getState: () => {
                players?: { characters?: { id: string; sheetData?: Combatant['sheetData'] }[] }[];
                entities?: { id: string; sheetData?: Combatant['sheetData'] }[];
            } };
        }).useSessionOSStore?.getState();
        if (!session) return undefined;

        if (c.sourcePlayerId) {
            const perso = (session.players ?? [])
                .flatMap(p => p.characters ?? [])
                .find(p => p.id === c.sourcePlayerId);
            if (perso?.sheetData) return perso.sheetData;
        }
        if (c.sourceEntityId) {
            return (session.entities ?? []).find(e => e.id === c.sourceEntityId)?.sheetData;
        }
        return undefined;
    } catch {
        // Un combat ne s'interrompt pas parce qu'une fiche est introuvable.
        return undefined;
    }
}

/**
 * Les points de vie de départ, quand le pilote dit où les lire.
 *
 * **N'écrase jamais une valeur déjà fournie** : un combattant qu'on ajoute avec
 * ses points de vie courants les garde, sinon rejoindre un combat en cours
 * remettrait tout le monde à neuf. La formule ne sert qu'à **naître**.
 */
function pointsDeVieDeDepart(
    c: { hp?: number; hpMax?: number },
    fiche: Combatant['sheetData'],
): { hp?: number; hpMax?: number } {
    if (typeof c.hp === 'number' && typeof c.hpMax === 'number') return {};
    if (!fiche) return {};

    const formule = piloteActif()?.combat?.santeDeDepart;
    // `valeurDuChamp` est la SEULE lecture d'un champ de fiche : trois portes
    // sur cinq s'en écartaient, et le même personnage n'obtenait pas la même
    // santé selon l'écran qui l'avait touché.
    const depart = santeDeDepart(formule, champ => valeurDuChamp(fiche, champ));

    return depart === null ? {} : { hp: c.hp ?? depart, hpMax: c.hpMax ?? depart };
}

function santeDeCombatDG(c: { hp?: number; hpMax?: number; healthSystem?: HealthSystem }, fiche: Combatant['sheetData']): Partial<Combatant> {
    const pilote = piloteActif();
    if (!pilote?.jet?.deltaGreen?.sante) return {};
    const principale = santePrincipaleDeLaFiche(pilote, fiche)
        ?? (typeof c.hp === 'number' && typeof c.hpMax === 'number' ? { courant: c.hp, max: c.hpMax, inconscienceA: 2 } : null);
    if (!principale) return {};
    return { hp: principale.courant, hpMax: principale.max,
        healthSystem: santeAlignee(c.healthSystem ?? HealthInterpreter.createDefault('hp'), principale) };
}

/**
 * **Vampire : la Santé d'un combattant qui entre** (17/11/2026, bestiaire relu contre le livre,
 * p. 370-377). La Santé de GM-OS compte les cases sans « X » (`degatsDeVampire.ts`) ; sa capacité est
 * Vigueur + 3 (p. 119). Une créature du livre n'a souvent pas de Vigueur — un lieutenant de police
 * n'a que « Physique 4 » et « Santé 6 » (p. 371) : la formule ne se lit pas, et elle entrait à 10 / 10,
 * la santé par défaut. On prend alors la Santé que porte sa fiche. Les points de vie et la santé
 * détaillée sont alignés, comme pour Delta Green : le coup suivant part des mêmes chiffres.
 */
function santeDeCombatVampire(c: { hp?: number; hpMax?: number; healthSystem?: HealthSystem }, fiche: Combatant['sheetData']): Partial<Combatant> {
    const pilote = piloteActif();
    const degats = pilote?.jet?.vampire?.degats;
    if (!degats || !fiche || (typeof c.hp === 'number' && typeof c.hpMax === 'number')) return {};
    const portee = valeurDuChamp(fiche, degats.jaugeDeSante);
    const max = santeDeDepart(pilote?.combat?.santeDeDepart, champ => valeurDuChamp(fiche, champ)) ?? portee;
    if (max === undefined || max === null || max <= 0) return {};
    const courant = Math.max(0, Math.min(max, portee ?? max));
    return { hp: courant, hpMax: max, healthSystem: santeAlignee(c.healthSystem ?? HealthInterpreter.createDefault('hp'), { courant, max }) };
}

/**
 * **Un combattant autonome naît avec la santé de sa fiche** (registre § 263, T20, 19/11/2026).
 * Une créature posée depuis le livre (l'Agent du LAPD de Blade Runner, Santé 5 ; le Rôdeur d'Alien,
 * 6) entrait avec la santé par défaut, 10/10, pendant que sa fiche portait celle du livre : la carte
 * montrait les deux. Quand le jeu déclare sa santé principale, `hp`, `hpMax` et la santé du combat
 * prennent celle de la fiche (`santeDeLaFicheDuCombattant`).
 *
 * Seulement pour un combattant **sans fiche de campagne**, et quand l'appelant n'a pas donné ses
 * points de vie : un PJ ou un PNJ de la Galerie garde les siens, un combattant qui rejoint un combat
 * en cours aussi. Delta Green et Vampire ont leur propre règle, au-dessus : on ne la double pas.
 */
function santeDuCombattantAutonome(c: Pick<Combatant, 'hp' | 'hpMax' | 'healthSystem' | 'isPlayer' | 'sourcePlayerId' | 'sourceEntityId'>, fiche: Combatant['sheetData']): Partial<Combatant> {
    if (c.isPlayer || c.sourcePlayerId || c.sourceEntityId || !fiche) return {};
    if (typeof c.hp === 'number' && typeof c.hpMax === 'number') return {};
    const pilote = piloteActif();
    if (pilote?.jet?.deltaGreen?.sante || pilote?.jet?.vampire?.degats) return {};
    return santeDeLaFicheDuCombattant(pilote, fiche, c.healthSystem) ?? {};
}

/**
 * **Le champ de santé de la fiche d'un combattant autonome, après un coup** (§ 263, T20) : la fiche
 * fait foi, elle suit donc le coup. Seulement quand elle porte déjà ce champ — on n'invente pas une
 * santé à un combattant fabriqué sans elle.
 */
function santeSurLaFicheAutonome(c: Combatant, hp: number | undefined): Pick<Combatant, 'sheetData'> | Record<string, never> {
    if (c.isPlayer || c.sourcePlayerId || c.sourceEntityId || typeof hp !== 'number') return {};
    const champ = champDeSantePrincipale(piloteActif());
    if (!champ || c.sheetData?.[champ] === undefined) return {};
    return { sheetData: { ...c.sheetData, [champ]: hp } };
}

// Re-export pour compatibilité descendante
export type { Combatant, StatusEffect };
export { STATUS_CONFLICT_MAP, COMBAT_AUTO_STATUS_RULES } from './logic/CombatRules';

/**
 * Interface d'état globale pour le Combat-OS.
 * Gère le cycle de vie d'un combat, de l'initiative au résumé final.
 */
interface CombatState {
    /** Liste des combattants actifs sur le plateau */
    combatants: Combatant[];
    /**
     * La scène à laquelle ce combat appartient.
     *
     * **Sans elle, un combat n'entre dans aucun résumé de séance** — c'est le
     * constat de David du 2026-08-17 : le journal saura dire qu'un combat a eu
     * lieu, jamais *où*, ni avec qui. Le rattachement se fait au premier
     * combattant posé sur un plateau vide, et **seulement quand il n'y a pas
     * d'ambiguïté** : une scène en cours, on s'y rattache ; aucune, on en
     * improvise une ; plusieurs, on laisse `null` et **l'écran demande**.
     */
    sceneId: string | null;
    /**
     * Les combats mis de côté, par scène.
     *
     * **Un meneur ne joue pas deux combats à la fois — il alterne.** C'est la
     * question tranchée avec David le 2026-08-17 : plutôt que rendre le combat
     * multiple (48 fichiers le lisent, tous supposant une instance unique), on
     * gare le plateau courant sous sa scène et on restaure celui de la scène
     * qu'on rejoint. Le groupe séparé se joue donc en alternant, ce qui est ce
     * qui se passe réellement à la table.
     *
     * **La carte et ses tokens sont garés avec le combat.** Demande de David :
     * changer de scène sans retenir *où se trouve chaque token* rendrait le
     * retour inutile — on retrouverait les combattants et plus le terrain. La
     * position d'un pion est l'état le plus coûteux à reconstituer de mémoire.
     *
     * Le brouillard n'y est pas, et c'est délibéré : `useMapStore` l'exclut déjà
     * de sa persistance et le range dans IndexedDB par carte. Le recopier ici en
     * dupliquerait des images entières à chaque bascule.
     */
    combatsGares: Record<string, {
        combatants: Combatant[];
        currentTurnIdx: number;
        round: number;
        carte?: { mapUrl: string | null; mapName: string | null; isVideo: boolean; tokens: unknown[] };
        /**
         * Ce combat garé a déjà son récit au journal.
         *
         * Voyage avec le plateau, et non à côté : un drapeau global serait faux
         * dès la première bascule — soit il resterait levé et le combat de la
         * scène suivante ne s'écrirait jamais, soit il retomberait et revenir
         * sur un combat déjà raconté le raconterait deux fois.
         */
        dejaConsigne?: boolean;
        /**
         * Ce combat garé a déjà son ouverture au journal.
         *
         * Voyage avec le plateau pour la raison exacte de `dejaConsigne` : un
         * drapeau global ferait qu'alterner entre deux scènes ouvrirait deux
         * fois le même combat, ou n'ouvrirait jamais le second.
         */
        ouvertureConsignee?: boolean;
        /**
         * Ce que ce plateau-là a encaissé.
         *
         * Même raison de voyager avec lui : les coups pris dans le hangar ne
         * doivent pas apparaître dans le récit du combat de la cave.
         */
        faitsDArmes?: Record<string, FaitsDArmes>;
    }>;
    /** Index du combattant dont c'est le tour */
    currentTurnIdx: number;
    /** Numéro du round actuel */
    round: number;
    /** Indique si le tracker de combat est projeté sur le Player Hub */
    isCombatProjected: boolean;
    /** État de synchronisation avec les terminaux distants */
    isRemoteSyncing?: boolean;

    // --- Actions --- //
    agirAlien: (id: string, action: ActionAlien, recu: string, carte?: number, direction?: string) => boolean;

    // CRUD
    /** Ajoute un nouveau participant au combat */
    addCombatant: (combatant: Omit<Combatant, 'id'>) => void;
    /** Retire un participant du combat */
    removeCombatant: (id: string) => void;
    /** Met à jour les données d'un combattant */
    updateCombatant: (id: string, updates: Partial<Combatant>) => void;
    /** Vide la liste complète des combattants et génère un rapport dans le Journal */
    clearCombatants: () => void;
    /**
     * Écrit au journal le récit du combat en cours — **une seule fois**.
     *
     * C'est le seul événement de combat de nature `chronique`, donc le seul que
     * le résumé par IA reçoive. Il n'était produit que par `clearCombatants`,
     * derrière le bouton rouge de réinitialisation : terminer un combat par le
     * bouton « Fin de combat » n'en laissait aucune trace narrative.
     */
    /**
     * Écrit au journal que le combat s'engage — **une seule fois par plateau**.
     *
     * L'autre moitié de l'étape 8 du plan du 2026-08-08 : le store n'émettait
     * que l'initiative et le récit de fin, si bien qu'un combat n'avait dans le
     * fil qu'une borne sur deux. La curation scène par scène ne pouvait donc pas
     * dire ce qui appartient au combat et ce qui l'entoure.
     *
     * **Appelée par les deux gestes qui ouvrent réellement un combat** — tirer
     * l'initiative, ou porter le premier coup. Le meneur fait l'un ou l'autre,
     * jamais aucun des deux, et l'idempotence est portée ici plutôt que chez les
     * appelants : *une garde recopiée chez ses appelants est une garde qui
     * finira par manquer chez l'un d'eux.*
     */
    consignerLOuvertureDuCombat: () => void;
    consignerLeCombat: () => void;
    /**
     * Le combat courant a déjà son récit au journal.
     *
     * Évite le doublon quand le meneur termine son combat puis vide le plateau.
     * Retombe à `false` quand le plateau repart à zéro.
     */
    dejaConsigne: boolean;
    ouvertureConsignee: boolean;
    /**
     * Ce que chaque combattant a encaissé pendant CE combat, par identifiant.
     *
     * **Décision de David du 2026-08-18** : le détail des coups ne doit pas
     * entrer dans le résumé, mais le récit du combat doit en tenir compte pour
     * raconter quelque chose d'intéressant. On agrège donc au fil de l'eau —
     * quatre nombres par combattant — au lieu d'envoyer trente lignes de trace
     * au modèle.
     */
    faitsDArmes: Record<string, FaitsDArmes>;
    /**
     * Compte un coup au crédit du combattant visé.
     *
     * **Accepte l'identifiant du combattant ou celui de sa fiche** — entité de
     * la Galerie ou personnage joueur. Les dégâts arrivent par deux chemins qui
     * ne désignent pas leur cible de la même façon : le pupitre du tracker
     * (`applyDamage`, identifiant de combattant) et le panneau de santé de
     * Session-OS (`handleApplyImpact`, identifiant de fiche). Une seule porte
     * d'entrée évite d'avoir à choisir laquelle des deux compte vraiment.
     *
     * Un coup porté hors combat ne compte pour personne, et c'est sans effet.
     */
    noterUnCoup: (cibleId: string, impact: { value: number; isRecovery?: boolean }) => void;

    /**
     * Le plateau apprend ce que la fiche vient de subir.
     *
     * **Le retour qui manquait, trouvé le 2026-08-19 en relisant une vraie
     * séance.** `syncCombatantToSession` pousse le combattant *vers* la fiche,
     * et rien ne faisait le chemin inverse : le panneau de santé de Session-OS
     * soignait un personnage sans que le plateau l'apprenne. Deux conséquences,
     * toutes deux vues dans le journal du 19/08 :
     *
     * - **Le récit de fin de combat mentait sur l'état de chacun**, puisqu'il
     *   lit le plateau : « AL SIMPSON 8/10 » quand le fil disait 0/10.
     * - **Les soins étaient annulés.** Le prochain `syncCombatantToSession` —
     *   un statut posé, le bouton « Sync HP », ou « Fin de combat » — réécrivait
     *   les points de vie périmés du plateau par-dessus la fiche. D'où trois
     *   `Récupère **1** — 1/4` d'affilée, sur un personnage qui ne remontait
     *   jamais.
     *
     * *Une synchronisation à sens unique entre deux copies d'une même donnée
     * n'est pas une synchronisation : c'est un écrasement périodique.*
     *
     * Ne resynchronise rien en retour, délibérément : la fiche est déjà à jour,
     * c'est elle qui appelle, et repartir vers elle fermerait la boucle.
     */
    refleterLaFiche: (
        cibleId: string,
        sante: { hp?: number; healthSystem?: HealthSystem; sheetData?: Record<string, unknown> },
    ) => void;

    // Initiative
    /** Définit manuellement l'initiative d'un combattant */
    setInitiative: (id: string, init: number) => void;
    /** Trie la liste par initiative */
    sortInitiative: (ascending?: boolean) => void;
    /**
     * Rêve de Dragon (mode `phases`) : l'ordre vient des phases du round, pas
     * d'un classement des nombres. Les combattants prennent l'ordre donné, leur
     * initiative tirée s'affiche, les autres suivent.
     */
    ordonnerLeRound: (ordre: string[], initiatives: Record<string, number>) => void;
    /** Lance l'initiative automatique pour tous les combattants via DiceEngine ou formules */
    rollAutoInitiative: (params: { diceMax?: number; formula?: string; resolver?: (name: string, combatant: Combatant) => number; sortOrder?: 'asc' | 'desc'; cards?: number; departages?: string[];
        /** Embuscade ou attaque surprise réussie : ce combattant reçoit la carte 1, les autres tirent (Blade Runner, p. 65, 67). */
        carteUn?: string }) => void;
    /**
     * **Échanger sa carte d'initiative** (Blade Runner, « Échange d'initiative », p. 65) :
     * avec un combattant qui n'a pas encore joué ce round ; il prend la carte et
     * agit aussitôt, et ne peut pas échanger de nouveau avant le round suivant.
     * Rend la raison d'un refus, ou `null`.
     */
    echangerLInitiative: (id: string, avecId: string) => string | null;
    /** Réordonne manuellement les combattants (ex: via Drag & Drop) */
    reorderCombatants: (startIndex: number, endIndex: number) => void;

    // Turns
    /** Passe au tour suivant et réduit la durée des effets d'état */
    nextTurn: () => void;
    /** Revient au tour précédent */
    prevTurn: () => void;
    /**
     * Désigne directement le combattant actif.
     *
     * Ce que `nextTurn` ne sait pas faire : il avance d'un cran dans une liste
     * triée. Quand l'ordre d'action n'est pas un classement — l'alternance de
     * Dune, où le camp actif choisit son intervenant — c'est le seul geste qui
     * ait un sens.
     */
    setCurrentTurnTo: (combatantId: string) => void;
    /**
     * **Le round suivant, d'un bloc** — registre § 1 bis, corrigé le 05/12/2026. Les jeux qui jouent
     * le round entier par leur propre panneau (rangs d'action de RuneQuest, rounds de Degenesis et du
     * Voyageur) avançaient le numéro sans passer par `nextTurn` : la durée des statuts ne décroissait
     * jamais. Ici, comme un round complet de `nextTurn` : le numéro + 1, et chaque combattant voit ses
     * statuts décroître d'un cran (`processStatusDurations`).
     */
    avancerLeRound: () => void;
    /** Réinitialise les rounds et les initiatives sans vider la liste */
    resetCombat: () => void;

    // Statuses
    /** Ajoute un effet d'état à un combattant (gère les conflits automatiques) */
    addStatus: (combatantId: string, status: Omit<StatusEffect, 'id'>) => void;
    /** Retire un effet d'état spécifique */
    removeStatus: (combatantId: string, statusId: string) => void;
    /** Active/Désactive la projection sur le Player Hub */
    setIsCombatProjected: (projected: boolean) => void;

    // Sync
    /** Synchronise les PV actuels des combattants vers Session-OS (Persistance) */
    syncCombatantHPToSession: () => void;
    /** Synchronise un combattant spécifique vers Session-OS */
    syncCombatantToSession: (id: string) => void;
    /** Propage les états critiques (mort, etc.) vers Session-OS */
    propagateStatusToSession: () => void;
    /** Envoie l'état actuel du combat vers les écrans distants via le Bridge */
    broadcastSync: () => void;
    
    // Damage/Heal
    /** Applique des dégâts ou des soins à un groupe de cibles (gère résistances/vulnérabilités) */
    applyDamage: (amount: number, type: string, targetIds: string[]) => void;
    noterSuiteTorg: (id: string, suite: import('../dice/systemes/torgPersonnage').SuiteDeCoupTorg) => void;
    /** Définit la cible prioritaire d'un participant */
    setTarget: (combatantId: string, targetId: string | null) => void;
    /**
     * Retient la dernière attaque d'un combattant (§ 263, T6, décision D4). Seul écrivain de
     * `derniereAttaque` ; n'appelle pas `syncCombatantToSession` : rien ne part vers la fiche.
     */
    retenirLAttaque: (combatantId: string, attaque: NonNullable<Combatant['derniereAttaque']>) => void;
    /**
     * **L'Avantage de Warhammer** (T6, 30/12/2026, p. 164), de 0 à 20. Une hausse retient le Round : qui
     * n'en a gagné aucun en perd 1 à la fin. Rien ne part vers la fiche.
     */
    reglerLAvantage: (combatantId: string, points: number) => void;
    /** Le Round `round` est réglé : ceux que David a cochés perdent 1 point d'Avantage (C17). */
    cloreLeRoundDeWarhammer: (round: number, perdants: readonly string[]) => void;
    /** **L'Empoignade de Warhammer** (T13, 01/01/2027, p. 163) : ces deux-là se tiennent ; un lien précédent tombe. */
    empoigner: (a: string, b: string) => void;
    /** Il n'est plus Empoigné, ni celui qui le tenait. Les États Empêtré restent : David les retire. */
    finirLEmpoignade: (combatantId: string) => void;
    /** Warhammer, T14 (01/01/2027, p. 163) : à cheval, avec la Force de sa monture ; `null`, il met pied à terre. */
    mettreEnSelle: (combatantId: string, monture: { force?: number } | null) => void;
    /**
     * Le personnage de ce combattant vient de devenir PJ, ou PNJ (§ 268) : son genre, son lien et
     * son camp suivent (`logic/genreDuCombattant.ts`). N'appelle pas `syncCombatantToSession` : la
     * santé n'a pas changé, rien ne repart vers la fiche.
     */
    changerLeGenreDuCombattant: (personnageId: string, versPersonnage: boolean, role?: import('../../types/entity.types').Entity['role']) => void;
    
    // Snapshot System
    /** Restaure l'état du combat à partir d'un snapshot de session */
    applySnapshot: (snapshot: { combatants: Combatant[]; currentTurnIdx: number; round: number }) => void;
    /** Réinitialise complètement le store */
    reset: () => void;

    /* ---- Le combat et sa scène, depuis le 2026-08-17 -------------------- */

    /**
     * Rattache le combat courant à une scène, et y fait entrer ses personnages.
     *
     * Les PJ de la scène rejoignent le plateau **s'ils n'y sont pas déjà** :
     * c'est la moitié du geste, puisque la scène sait qui est présent et que le
     * meneur vient de les y placer.
     */
    rattacherLeCombat: (sceneId: string, options?: { sansLesPJ?: boolean }) => void;
    /**
     * Gare le plateau courant sous sa scène, et restaure celui de la scène visée.
     *
     * Une scène rejointe qui n'a jamais eu de combat reçoit les PJ qu'elle
     * déclare présents, exactement comme au rattachement — les deux portes vers
     * une scène posent le même plateau. Rien d'autre n'est fabriqué : un plateau
     * garé est restauré tel qu'il a été laissé.
     */
    basculerVersLaScene: (sceneId: string, options?: { sansLesPJ?: boolean }) => void;

    /**
     * **Invoque une rencontre préparée** (2026-10-12) : rattache le combat à sa
     * scène, pose les adversaires et **les PJ cochés par le meneur** — et ne
     * tire pas l'initiative (décision de David).
     *
     * ⛔ **La scène se rattache AVANT le premier combattant, et sans ses PJ.**
     * `addCombatant` rattache tout seul un plateau vide à la scène en cours et
     * y fait entrer **tous** ses PJ : un PJ décoché entrerait quand même.
     *
     * Une seconde invocation (les renforts) **ajoute** au plateau.
     */
    invoquerLaRencontre: (invocation: {
        sceneId: string | null;
        adversaires: Omit<Combatant, 'id'>[];
        pjs: { id: string; name: string; portraitUrl?: string }[];
    }) => void;
}

export const useCombatStore = create<CombatState>()(
    persist(
        (set, get) => ({
            combatants: [],
            currentTurnIdx: 0,
            round: 1,
            isCombatProjected: true,
            sceneId: null,
            combatsGares: {},
            dejaConsigne: false,
            ouvertureConsignee: false,
            faitsDArmes: {},

            noterUnCoup: (cibleId, impact) => {
                const cible = get().combatants.find(c =>
                    c.id === cibleId || c.sourceEntityId === cibleId || c.sourcePlayerId === cibleId);
                if (!cible) return;

                if(impact.value>0&&!impact.isRecovery&&cible.alien){
                    set({combatants:get().combatants.map(c=>c.id===cible.id?{...c,alien:{...c.alien!,budgets:Object.fromEntries(Object.entries(c.alien!.budgets).map(([k,b])=>[k,{...b,surveillance:undefined}]))}}:c)});
                }

                set((state) => ({
                    faitsDArmes: {
                        ...state.faitsDArmes,
                        [cible.id]: ajouterUnCoup(state.faitsDArmes[cible.id], impact),
                    },
                }));
            },

            refleterLaFiche: (cibleId, sante) => {
                // Même triple correspondance que `noterUnCoup` : les deux
                // chemins ne désignent pas leur cible de la même façon.
                const cible = get().combatants.find(c =>
                    c.id === cibleId || c.sourceEntityId === cibleId || c.sourcePlayerId === cibleId);
                if (!cible) return;

                set((state) => ({
                    combatants: state.combatants.map(c => c.id === cible.id
                        ? {
                            ...c,
                            ...(piloteActif()?.jet?.coc?.heroisme && sante.sheetData ? { init: c.init + bonusAvantageCoc(sante.sheetData, 'initiative') - bonusAvantageCoc(c.sheetData ?? {}, 'initiative') } : {}),
                            // Une fiche sans jauge ne doit pas inventer un `0`
                            // sur le plateau : chaque moitié ne s'écrit que si
                            // elle existe.
                            ...(typeof sante.hp === 'number' ? { hp: sante.hp } : {}),
                            ...(sante.healthSystem ? { healthSystem: sante.healthSystem } : {}),
                            // Le Choc de Torg : les valeurs de fiche qu'un coup a changées.
                            ...(sante.sheetData ? { sheetData: { ...(c.sheetData ?? {}), ...sante.sheetData } } : {}),
                        }
                        : c),
                }));
            },

            rattacherLeCombat: (sceneId, options) => {
                set({ sceneId });
                if (!options?.sansLesPJ) faireEntrerLesPJDeLaScene(sceneId, get);
            },

            basculerVersLaScene: (sceneId, options) => {
                const { sceneId: courante, combatants, currentTurnIdx, round, combatsGares, dejaConsigne, ouvertureConsignee, faitsDArmes } = get();
                if (courante === sceneId) return;

                /*
                  On gare avant de restaurer, sinon le plateau courant serait
                  écrasé par celui qu'on rejoint et perdu sans un mot. Un plateau
                  vide sans scène n'a rien à garer.
                */
                const gares = { ...combatsGares };
                if (courante) {
                    // Le « déjà raconté » et les compteurs de coups se garent AVEC
                    // leur plateau : ce sont des faits de ce combat-là, pas de la
                    // session.
                    gares[courante] = {
                        combatants, currentTurnIdx, round, carte: releverLaCarte(),
                        dejaConsigne, ouvertureConsignee, faitsDArmes,
                    };
                }

                const repris = gares[sceneId];
                set({
                    sceneId,
                    combatants: repris?.combatants ?? [],
                    currentTurnIdx: repris?.currentTurnIdx ?? 0,
                    round: repris?.round ?? 1,
                    combatsGares: gares,
                    dejaConsigne: repris?.dejaConsigne ?? false,
                    ouvertureConsignee: repris?.ouvertureConsignee ?? false,
                    faitsDArmes: repris?.faitsDArmes ?? {},
                });
                /*
                  **Une scène jamais jouée reçoit ses PJ, comme au rattachement.**
                  Les deux portes vers une scène doivent poser le même plateau :
                  sans ceci, entrer par la bascule rendait un plateau vide que le
                  meneur regarnissait à la main — c'est ce que David a trouvé au
                  combat de test du 2026-08-20.

                  **Et seulement là où rien n'est garé.** Un plateau garé est le
                  compte rendu de ce combat-là : y refaire entrer les PJ y
                  ressusciterait ceux que le meneur en a retirés. *Restaurer,
                  c'est rendre ce qu'on avait, pas ce qu'on aurait dû avoir.*
                */
                if (!repris && !options?.sansLesPJ) faireEntrerLesPJDeLaScene(sceneId, get);

                // Un plateau jamais joué n'a pas de carte à reposer : on laisse
                // celle qui est là plutôt que de vider l'écran de la table.
                reposerLaCarte(repris?.carte);
                get().broadcastSync();
            },

            invoquerLaRencontre: ({ sceneId, adversaires, pjs }) => {
                const { sceneId: courante, combatants } = get();
                if (sceneId && sceneId !== courante) {
                    /* Un plateau vide et sans scène se rattache ; un plateau en
                       jeu se gare sous sa scène, comme à la bascule. */
                    if (!courante && combatants.length === 0) get().rattacherLeCombat(sceneId, { sansLesPJ: true });
                    else get().basculerVersLaScene(sceneId, { sansLesPJ: true });
                } else if (!sceneId && !courante && combatants.length === 0) {
                    /* Une rencontre libre, nulle part où se jouer : le rattachement
                       qu'aurait fait le premier combattant (scène unique, ou scène
                       improvisée), mais SANS ses PJ — ce sont ceux cochés qui entrent. */
                    rattacherLeCombatQuiDemarre(id => get().rattacherLeCombat(id, { sansLesPJ: true }));
                }
                faireEntrerCesPJ(pjs, get);
                adversaires.forEach(a => get().addCombatant(a));
                get().broadcastSync();
            },

            applySnapshot: (snapshot) => {
                set({
                    combatants: snapshot.combatants,
                    currentTurnIdx: snapshot.currentTurnIdx,
                    round: snapshot.round
                });
                get().broadcastSync();
            },

            reset: () => {
                set({
                    combatants: [],
                    currentTurnIdx: 0,
                    round: 1,
                    // Un plateau vide n'appartient à aucune scène : garder le
                    // rattachement ferait entrer le combat SUIVANT dans le
                    // résumé de la scène précédente.
                    sceneId: null,
                });
                get().broadcastSync();
            },

            broadcastSync: async () => {
                if (typeof window === 'undefined') return;
                const bridge = window.appBridge;
                if (!bridge?.remote?.sendSync) return;
                
                const { combatants, currentTurnIdx, round, isCombatProjected } = get();
                const { resolveToSendableUrl } = await import('../../utils/mediaResolver');

                const resolvedCombatants = (await Promise.all(
                    combatants.map(async (c) => ({
                        ...c,
                        avatar: await resolveToSendableUrl(c.avatar)
                    }))
                )).filter(c => c.isPlayer || !c.statuses.some(s => {
                    const n = s.name.toLowerCase();
                    return n === 'invisible' || n === 'invisibilité' || n === 'caché' || n === 'hidden';
                }));
                
                /*
                  PRV-02 (09/12) : la fiche d'un combattant porte aussi les champs réservés au meneur
                  (le Fluide d'un PNJ de Maléfices). Cette diffusion part sans rôle et le serveur ne
                  connaît pas les gabarits : on les retire ici. Le meneur les garde dans son magasin.
                */
                let reserves = champsDuMeneur(undefined);
                try {
                    const session = (window as unknown as {
                        useSessionOSStore?: { getState: () => { customSheetTemplates?: { id?: unknown; sections?: unknown }[]; getActiveDriver?: () => { templateId?: string } | null } };
                    }).useSessionOSStore?.getState();
                    reserves = champsDuMeneur(session?.customSheetTemplates, session?.getActiveDriver?.()?.templateId);
                } catch { /* sans magasin, rien à retirer */ }
                bridge.remote.sendSync(caviarderObjectifsAlien(sansLesChampsDuMeneur({
                    combat: { combatants: resolvedCombatants, currentTurnIdx, round, isCombatProjected }
                }, reserves)));
            },

            addCombatant: (combatant) => {
                /*
                  **La fiche du combattant, retrouvée si l'écran ne l'a pas
                  passée.** Huit écrans ajoutent des combattants ; un seul
                  connaît le pilote, et plusieurs ne transmettent que
                  `sourcePlayerId`. `CharacterGrid` est dans ce cas : il envoie
                  `hp` et `maxHp` sans `sheetData`, si bien que la tâche de
                  défaite de Dune — qui lit le seuil **sur la fiche** — n'avait
                  rien à lire pour un personnage joueur.

                  On complète ici plutôt que d'instruire huit appelants : c'est
                  la règle déjà tenue pour `healthSystem`.
                */
                const fiche = combatant.sheetData ?? ficheDuCombattant(combatant);

                /*
                  **Un combat commence quand le premier combattant arrive sur un
                  plateau vide** — il n'existe aucun autre signal dans ce store,
                  ni `startCombat` ni `isCombatActive`. C'est donc ici, et
                  seulement à ce moment-là, qu'une scène peut naître du combat.
                */
                const premierDuCombat = get().combatants.length === 0;

                set((state) => ({
                    combatants: [...state.combatants, {
                        ...combatant,
                        id: generateEffectId(),
                        /*
                          **Un combattant dont personne n'a dit le camp n'est
                          pas un ennemi.** Cette ligne rendait `enemy` par
                          défaut : un PNJ allié, une créature neutre ou un PJ
                          charmé arrivaient donc en CIBLE dans le rapport du
                          Cortex, et faussaient au passage l'estimation de
                          déroute — l'un des rares éléments stratégiques du
                          rapport.

                          `neutral` ne prétend rien : le Cortex le nomme sans le
                          ranger d'aucun côté, et le meneur tranche d'un clic sur
                          la carte du combattant. *L'absence n'est pas une
                          hostilité, comme l'absence n'est pas un zéro.*

                          Les écrans qui SAVENT continuent de dire ce qu'ils
                          savent : `CombatControls` pose `enemy` en ajoutant un
                          adversaire, le dossier de favori aussi.
                        */
                        faction: combatant.faction || (combatant.isPlayer ? 'player' : 'neutral'),
                        /*
                          **Le seul endroit qui garantisse l'invariant.** Huit
                          écrans ajoutent des combattants et `CombatCard` lit
                          `statuses.length` sans se protéger — à raison : un
                          combattant sans liste d'états est malformé, et rendre
                          le lecteur tolérant masquerait la prochaine
                          occurrence au lieu de la montrer. On complète donc au
                          goulot, comme pour `sheetData` et `healthSystem`.
                        */
                        statuses: combatant.statuses ?? [],
                        // Argyropée : sous zéro, inconscient et non mort (p. 52) — `santeSousZero.ts`.
                        ...(combatant.santeSousZero ?? laSantePasseSousZero(piloteActif()) ? { santeSousZero: true } : {}),
                        sheetData: fiche,
                        healthSystem: fiche && lireDune(fiche).defaite ? santeSelonLeSysteme(fiche) ?? combatant.healthSystem : combatant.healthSystem ?? santeSelonLeSysteme(fiche),
                        // La santé de départ vient de la fiche quand le pilote
                        // dit où la lire. Sans formule, ou sans fiche, on garde
                        // ce que l'appelant a fourni : *on ne fait pas payer une
                        // nouveauté à l'existant.*
                        ...pointsDeVieDeDepart(combatant, fiche),
                        ...santeDeCombatDG(combatant, fiche),
                        ...santeDeCombatVampire(combatant, fiche),
                        // § 263, T20 : un combattant autonome naît avec la santé de sa fiche.
                        ...santeDuCombattantAutonome({ ...combatant, healthSystem: combatant.healthSystem ?? santeSelonLeSysteme(fiche) }, fiche),
                    }]
                }));
                // Le rattachement suit l'ajout, jamais l'inverse : il peut lui
                // aussi ajouter des combattants (les PJ de la scène), et le
                // faire avant aurait rendu `premierDuCombat` faux.
                if (premierDuCombat && !get().sceneId) {
                    rattacherLeCombatQuiDemarre(id => get().rattacherLeCombat(id));
                }
                get().broadcastSync();
            },

            removeCombatant: (id) => {
                set((state) => {
                    const newCombatants = state.combatants.filter(c => c.id !== id);
                    let newIdx = state.currentTurnIdx;
                    const removedIdx = state.combatants.findIndex(c => c.id === id);
                    if (removedIdx < newIdx) {
                        newIdx = Math.max(0, newIdx - 1);
                    } else if (newIdx >= newCombatants.length) {
                        newIdx = 0;
                    }
                    return { combatants: newCombatants, currentTurnIdx: newIdx };
                });
                get().broadcastSync();
            },

            updateCombatant: (id, updates) => {
                set((state) => ({
                    combatants: state.combatants.map(c => c.id === id ? { ...c, ...updates } : c)
                }));
                get().syncCombatantToSession(id);
                get().broadcastSync();
            },

            agirAlien: (id, action, recu, carte, direction) => {
                if (!piloteActif()?.combat?.alien?.actions) return true;
                const c=get().combatants.find(c=>c.id===id); if(!c)return true;
                const choisie=carte??c.alien?.carteActive??c.init;
                if(estHorsDeCombat(c)||!(c.alien?.cartes??[c.init]).includes(choisie))return false;
                const b=budgetDuCombattantAlien(c,get().round,choisie),apres=payerActionAlien(b,action,recu,direction);
                if(apres===b)return false;
                get().updateCombatant(id,{alien:{cartes:c.alien?.cartes??[c.init],carteActive:c.alien?.carteActive,
                    budgets:{...c.alien?.budgets,[`${get().round}:${choisie}`]:apres}}});
                return true;
            },

            /*
              **Le récit du combat, écrit une fois, par quelque porte qu'on sorte.**

              Il ne vivait que dans `clearCombatants` — c'est-à-dire derrière le
              bouton rouge **« Reset Combat »** et sa demande de confirmation
              « voulez-vous vraiment vider la liste des combattants ? ». Le bouton
              qui s'appelle **« Fin de combat »**, lui, exportait un événement de
              chronologie et ne touchait pas au journal.

              Conséquence exacte du défaut signalé par David le 2026-08-18 —
              *« les données de combat ne sont pas prises en compte dans le
              résumé »* : ce résumé de fin est **le seul événement de combat de
              nature `chronique`**, donc le seul que `generateAISummary` laisse
              passer. Terminer ses combats par le bouton qui dit « fin de
              combat » revenait à n'en jamais rien raconter au modèle.

              *Un artefact narratif accroché à l'action destructrice plutôt qu'à
              l'action d'achèvement n'est produit que par ceux qui détruisent.*

              `dejaConsigne` garde l'écriture unique : le meneur qui termine son
              combat **puis** vide le plateau ne doit pas obtenir deux récits du
              même combat.
            */
            consignerLOuvertureDuCombat: () => {
                const { combatants, round, sceneId, ouvertureConsignee } = get();
                if (combatants.length === 0 || ouvertureConsignee) return;

                const scene = sceneId
                    ? (magasinDeSeance()?.scenes ?? []).find(s => s.id === sceneId)
                    : undefined;

                useJournalStore.getState().addEvent({
                    type: 'COMBAT',
                    /*
                      **De nature `trace`, comme l'initiative et les impacts.**
                      Décision reprise du 2026-08-19, § 4 : ce qui est mécanique
                      reste mécanique. L'ouverture borne le combat dans le fil et
                      sert la curation scène par scène ; ce qu'il faut en
                      raconter, le récit de fin le dit déjà mieux — l'écrire deux
                      fois au modèle ne l'informerait pas, ça le répéterait.
                    */
                    title: scene ? `Combat engagé : ${scene.titre}` : 'Combat engagé',
                    content: `Le combat s'engage${scene ? ` — *${scene.titre}*` : ''}. `
                        + `${combatants.length} combattants : `
                        + combatants.map(c => `**${c.name}**`).join(', ')
                        + '.',
                    sceneId: sceneId ?? undefined,
                    metadata: { round, totalCombatants: combatants.length },
                });

                set({ ouvertureConsignee: true });
            },

            consignerLeCombat: () => {
                // Warhammer (T6) : l'Avantage finit avec le combat (p. 164), même quand son récit est déjà écrit.
                if (get().combatants.some(c => c.warhammer)) {
                    set(s => ({ combatants: s.combatants.map(c => ({ ...c, warhammer: undefined })) }));
                    get().broadcastSync();
                }
                const { combatants, round, sceneId, dejaConsigne, faitsDArmes } = get();
                if (combatants.length === 0 || dejaConsigne) return;

                const scene = sceneId
                    ? (magasinDeSeance()?.scenes ?? []).find(s => s.id === sceneId)
                    : undefined;

                const casualities = combatants.filter(estTombe);

                useJournalStore.getState().addEvent({
                    type: 'COMBAT',
                    /* Le seul événement de combat qui raconte : ce qui s'est
                       passé, qui est tombé, qui a survécu, et ce que chacun a
                       encaissé pour en arriver là. Son type est mécanique, sa
                       nature ne l'est pas. */
                    nature: 'chronique',
                    title: scene ? `Combat : ${scene.titre}` : 'Combat : Résumé de fin',
                    content: raconterLeCombat({
                        titreDeScene: scene?.titre,
                        round,
                        combattants: combatants,
                        faits: faitsDArmes,
                    }),
                    /*
                      **La scène est un champ de premier ordre, pas une entrée
                      de `metadata`.** Le § 9 du plan du 2026-08-08 l'exige, et
                      elle y voyageait depuis le 2026-08-17 : dette contractée
                      en même temps que le rattachement. Ce qui reste dans
                      `metadata` est bien accessoire — des compteurs qu'on relit
                      à l'oeil ; le lien vers la scène, lui, est structurel.
                    */
                    sceneId: sceneId ?? undefined,
                    metadata: {
                        round,
                        totalCombatants: combatants.length,
                        casualitiesCount: casualities.length,
                    }
                });

                set({ dejaConsigne: true });
            },

            clearCombatants: () => {
                // Vider sans avoir terminé reste une fin de combat : on consigne
                // avant de perdre le plateau, et la garde évite le doublon quand
                // « Fin de combat » vient d'être pressé.
                get().consignerLeCombat();

                const { sceneId } = get();

                /*
                  Le combat est fini : il ne reste pas garé. Sans ce nettoyage,
                  revenir à cette scène ressusciterait les morts d'un combat déjà
                  résumé au journal.
                */
                const gares = { ...get().combatsGares };
                if (sceneId) delete gares[sceneId];

                // Le plateau repart à zéro, donc le prochain combat est à écrire
                // et ses compteurs repartent vides.
                set({
                    combatants: [], currentTurnIdx: 0, round: 1, sceneId: null,
                    combatsGares: gares, dejaConsigne: false, ouvertureConsignee: false,
                    faitsDArmes: {},
                });
                get().broadcastSync();
            },

            setInitiative: (id, init) => {
                set((state) => ({
                    combatants: state.combatants.map(c => c.id === id ? { ...c, init } : c)
                }));
                get().broadcastSync();
            },

            sortInitiative: (ascending = false) => {
                set((state) => {
                    // Les départages du tirage (Symbaroum, S6) tiennent aussi au retri.
                    const sorted = [...state.combatants].sort((a, b) => comparerLInitiative(a, b, ascending ? 'asc' : 'desc'));
                    return { combatants: sorted, currentTurnIdx: 0 };
                });
                get().broadcastSync();
            },

            ordonnerLeRound: (ordre, initiatives) => {
                get().consignerLOuvertureDuCombat();
                set((state) => {
                    const rang = (id: string) => { const i = ordre.indexOf(id); return i < 0 ? ordre.length : i; };
                    const combatants = [...state.combatants]
                        .map(c => (initiatives[c.id] === undefined ? c : { ...c, init: initiatives[c.id] }))
                        .sort((a, b) => rang(a.id) - rang(b.id));
                    return { combatants, currentTurnIdx: 0 };
                });
                get().broadcastSync();
            },

            rollAutoInitiative: ({ diceMax = 20, formula, resolver, sortOrder = 'desc', cards, departages, carteUn }) => {
                nouvelleInitiativeCoc();
                // Porte 1 de l'ouverture : le rituel qui commence un combat dans
                // presque tous les jeux. Avant le tirage, pour que le fil ouvre
                // le combat puis annonce l'initiative.
                get().consignerLOuvertureDuCombat();

                if(piloteActif()?.combat?.alien?.actions){
                    if(get().combatants.some(c=>c.alien?.cartes.some(n=>n>0))){gmToast('Alien : les cartes sont conservées pendant le combat. Réinitialiser le combat pour un nouveau tirage.','info');return;}
                    const session=(window as unknown as {useSessionOSStore?:{getState:()=>SessionOSState}}).useSessionOSStore?.getState();
                    const distribues=distribuerCartesAlien(get().combatants,c=>{
                        const source=c.isPlayer?session?.players.flatMap(p=>p.characters).find(p=>p.id===c.sourcePlayerId):session?.entities.find(e=>e.id===c.sourceEntityId);
                        return lireLeCombatAlien(source?.sheetData??c.sheetData??{}).xenomorphe?.vitesse??1;
                    });
                    if(!distribues){gmToast('Plus de dix cartes nécessaires : grouper les PNJ identiques avant le tirage.','warning');return;}
                    set({combatants:distribues,currentTurnIdx:0,round:1});get().broadcastSync();return;
                }

                const departagesDuPilote = departages;
                /*
                  **Degenesis** (2026-10-30) : la formule donne le nombre de d6, le score
                  est le nombre de succès, moins un dé par Traumatisme ; chaque paire de
                  déclencheurs donne une action de plus (p. 100-101). L'Égo dépensé ne se
                  lance pas d'ici : il se joue au panneau de jet, et le score se corrige.
                */
                const enReserve = piloteActif()?.combat?.initiativeEnReserve?.mecanique === 'degenesis';
                /*
                  **Traveller** (TRV-A4, 27/11/2026) : un test de DEX ou d'INT, le meilleur MD, contre 8 ;
                  l'Effet est l'Initiative, plus la Tactique du camp et l'embuscade du premier round (p. 71).
                */
                const traveller = !!piloteActif()?.jet?.traveller && !cards;
                const preparationTraveller = traveller ? useInitiativeDeTravellerStore.getState() : null;
                const initiativesTraveller: string[] = [];
                const champDesTraumatismes = piloteActif()?.combat?.pistesDeSante?.traumatismes;
                const actionsDegenesis: string[] = [];
                // COC (2026-10-31) : l'état de santé retire son malus à l'Init. (p. 71) — Blessé, −5.
                const encaissementCoc = piloteActif()?.combat?.encaissement;
                const desCoc = piloteActif()?.jet?.coc?.des ?? 'd20';
                const malusCoc: string[] = [];
                // Argyropée (12/11/2026, écart COM-01) : le d10 se lit de 0 à 9, la face 10 vaut 0 (p. 44).
                const lireLaFace = piloteActif()?.jet?.argyropee
                    ? (face: number, faces: number) => (faces === 10 ? faceDuD10(face) : face)
                    : undefined;
                set((state) => {
                    const combatants = state.combatants;
                    if (combatants.length === 0) {
                        gmToast("Aucun combattant dans la liste !", "warning");
                        return state;
                    }

                    const newCombatants = combatants.map(c => ({ ...c }));
                    let cardPool: number[] = [];
                    if (cards && cards > 0) {
                        cardPool = Array.from({ length: cards }, (_, i) => i + 1);
                        for (let i = cardPool.length - 1; i > 0; i--) {
                            const j = Math.floor(Math.random() * (i + 1));
                            [cardPool[i], cardPool[j]] = [cardPool[j], cardPool[i]];
                        }
                    }

                    // L'embuscade réussie : la carte 1 d'office, retirée du paquet des autres (p. 65, 67).
                    const surprend = cardPool.length > 0 && carteUn && newCombatants.some(c => c.id === carteUn) ? carteUn : undefined;
                    if (surprend) cardPool = cardPool.filter(n => n !== 1);
                    let cardIdx = 0;
                    newCombatants.forEach(c => {
                        let rolled = 0;
                        c.echangeAuRound = undefined;
                        if (surprend && c.id === surprend) {
                            rolled = 1;
                        } else if (cardPool.length > 0) {
                            if (cardIdx < cardPool.length) rolled = cardPool[cardIdx++];
                            else rolled = Math.floor(Math.random() * (cards || 10)) + 1;
                        } else if (preparationTraveller) {
                            const lire = (champ: string) => {
                                const v = resolver ? resolver(champ, c) : Number(c.sheetData?.[champ]);
                                return v === undefined || Number.isNaN(v) || (v === 0 && !/_md$/.test(champ)) ? undefined : v;
                            };
                            const r = initiativeDeTraveller({
                                des: [DiceEngine.roll(6), DiceEngine.roll(6)], md: mdDInitiative(lire),
                                camp: campDeTraveller(c.faction, c.isPlayer), preparation: preparationTraveller,
                            });
                            rolled = r.init;
                            c.bonusDEmbuscade = r.embuscade || undefined;
                            initiativesTraveller.push(`${c.name} ${r.init} (${r.detail})`);
                        } else if (formula && enReserve) {
                            const va = resolveInitiativeFormula({ formula, combatant: c, resolver, diceMax });
                            const traumatismes = champDesTraumatismes && resolver ? resolver(champDesTraumatismes, c) : 0;
                            const jet = lancerDegenesis(reserveDeDegenesis(va, {}, traumatismes), 1, () => DiceEngine.roll(6));
                            rolled = jet.degenesis.succes;
                            const actions = actionsDuRound(jet.degenesis.declencheurs);
                            actionsDegenesis.push(`${c.name} ${rolled}${actions > 1 ? ` (${actions} actions)` : ''}`);
                        } else if (formula) {
                            rolled = resolveInitiativeFormula({
                                formula,
                                combatant: c,
                                resolver,
                                diceMax,
                                lireLaFace,
                            });
                            const sourceCoc = encaissementCoc?.suivi ? lireCibleCoc({ type: 'combatant', id: c.id }) : undefined;
                            const profil = lireProfilCoc(sourceCoc?.fiche ?? c.sheetData ?? {});
                            if (encaissementCoc?.suivi && profil) rolled = ROLES_COC[profil.role].defense;
                            const malus = encaissementCoc?.mecanique === 'coc' && resolver ? malusDeSante(sourceCoc ? Number(sourceCoc.fiche[encaissementCoc.sante]) || 0 : resolver(encaissementCoc.sante, c), desCoc, profil) : 0;
                            if (malus) { rolled -= malus; malusCoc.push(`${c.name} −${malus}`); }
                            if (sourceCoc?.regle.psychisme) rolled -= Math.max(0, malusDefensePsychismeCoc(sourceCoc.fiche, desCoc) - malus);
                            if (sourceCoc?.regle.heroisme) rolled += bonusAvantageCoc(sourceCoc.fiche, 'initiative');
                        } else {
                            rolled = Math.floor(Math.random() * diceMax) + 1;
                        }
                        c.init = Number.isNaN(rolled) ? 0 : rolled;
                    });

                    /*
                      **Départager les ex aequo** (Symbaroum, S6, 2026-10-23) : la
                      Vigilance, puis un d20 relancé jusqu'à ce que l'un l'emporte
                      (p. 161). Sans départage déclaré, rien ne change.
                    */
                    const departages = (formula && !cardPool.length && departagesDuPilote?.length) ? departagesDuPilote : null;
                    const ordonnes = departages
                        ? departager(newCombatants, c => departages.map(f => {
                            const v = resolveInitiativeFormula({ formula: f, combatant: c, resolver, diceMax });
                            return Number.isNaN(v) ? 0 : v;
                        }), () => Math.floor(Math.random() * 20) + 1)
                        : newCombatants.map(c => ({ ...c, departage: undefined }));
                    newCombatants.splice(0, newCombatants.length, ...ordonnes);
                    newCombatants.sort((a, b) => comparerLInitiative(a, b, sortOrder));
                    gmToast(`Initiative système lancée (${sortOrder === 'desc' ? 'Décroissant' : 'Croissant'})`, "success");
                    
                    useJournalStore.getState().addEvent({
                        type: 'COMBAT',
                        title: 'Combat : Initiative',
                        content: `Round ${state.round} - L'initiative a été tirée pour ${newCombatants.length} combattants.`
                            + (actionsDegenesis.length ? ` Succès de PSY+Réactivité : ${actionsDegenesis.join(', ')}.` : '')
                            + (initiativesTraveller.length ? ` Effets (DEX ou INT, p. 71) : ${initiativesTraveller.join(' ; ')}.` : '')
                            + (malusCoc.length ? ` État de santé : ${malusCoc.join(', ')}.` : ''),
                        sceneId: state.sceneId ?? undefined,
                        metadata: { round: state.round, count: newCombatants.length }
                    });

                    return { combatants: newCombatants, currentTurnIdx: 0 };
                });
                get().broadcastSync();
            },

            echangerLInitiative: (id, avecId) => {
                const s = get();
                const i = s.combatants.findIndex(c => c.id === id);
                const j = s.combatants.findIndex(c => c.id === avecId);
                if (i < 0 || j < 0 || i === j) return 'Combattant introuvable.';
                if (i !== s.currentTurnIdx) return "Seul le combattant dont c'est le tour peut échanger sa carte.";
                if (j <= s.currentTurnIdx) return `${s.combatants[j].name} a déjà joué ce round.`;
                if (s.combatants[i].echangeAuRound === s.round) return `${s.combatants[i].name} vient de recevoir sa carte par un échange : pas avant le round suivant.`;
                const a = s.combatants[i], b = s.combatants[j];
                const sens = piloteActif()?.combat?.initiativeSort ?? 'asc';
                const combatants = s.combatants
                    .map(c => (c.id === a.id ? { ...c, init: b.init } : c.id === b.id ? { ...c, init: a.init, echangeAuRound: s.round } : c))
                    .sort((x, y) => comparerLInitiative(x, y, sens));
                // Le partenaire prend la carte du tour en cours : c'est lui qui agit, tout de suite.
                set({ combatants, currentTurnIdx: Math.max(0, combatants.findIndex(c => c.id === b.id)) });
                useJournalStore.getState().addEvent({
                    type: 'COMBAT', title: "Combat : échange d'initiative",
                    content: `Round ${s.round} — ${a.name} échange sa carte ${a.init} avec ${b.name} (${b.init}), qui agit aussitôt.`,
                    sceneId: s.sceneId ?? undefined, metadata: { round: s.round },
                });
                get().broadcastSync();
                return null;
            },

            reorderCombatants: (startIndex, endIndex) => {
                set((state) => {
                    const result = Array.from(state.combatants);
                    const [removed] = result.splice(startIndex, 1);
                    result.splice(endIndex, 0, removed);
                    return { combatants: result };
                });
                get().broadcastSync();
            },

            nextTurn: () => {
                finDeTourCoc();
                if(piloteActif()?.combat?.alien?.actions){
                    const s=get(),courant=s.combatants[s.currentTurnIdx],file=fileDesInitiativesAlien(s.combatants);
                    if(!courant||!file.length)return;
                    const carte=courant.alien?.carteActive??courant.init;
                    let i=file.findIndex(e=>e.id===courant.id&&e.carte===carte)+1;
                    if(!file.some(e=>e.id===courant.id&&e.carte===carte))i=file.findIndex(e=>e.carte>carte);
                    const round=s.round+(i<0||i>=file.length?1:0);if(i<0||i>=file.length)i=0;
                    const prochain=file[i];
                    set({round,currentTurnIdx:s.combatants.findIndex(c=>c.id===prochain.id),combatants:s.combatants.map(c=>{
                        const a=c.alien??{cartes:[c.init],budgets:{}};
                        const budgets={...a.budgets};
                        if(c.id===prochain.id){const cle=`${round}:${prochain.carte}`;const b=budgets[cle];budgets[cle]=b&&!b.herite?{...b,surveillance:undefined}:{lentes:0,rapides:0,recus:[]};}
                        return {...c,alien:{...a,budgets,carteActive:c.id===prochain.id?prochain.carte:a.carteActive},
                            statuses:c.id===prochain.id&&prochain.carte===Math.min(...a.cartes)?processStatusDurations(c.statuses):c.statuses};
                    })});
                    const session=(window as unknown as {useSessionOSStore?:{getState:()=>SessionOSState}}).useSessionOSStore?.getState(),c=get().combatants.find(c=>c.id===prochain.id);
                    const source=c?.sourceEntityId?session?.entities.find(e=>e.id===c.sourceEntityId):undefined;
                    const fiche=source?.sheetData??c?.sheetData??{},suivi=lireLeCombatAlien(fiche),r=piloteActif()?.combat?.alien;
                    if(c&&r&&suivi.xenomorphe?.etat==='ruse'){
                        const sheetData={...fiche,[r.sante]:1,[CLE_COMBAT_ALIEN]:{...suivi,xenomorphe:{...suivi.xenomorphe,etat:'actif' as const}}};
                        if(source)session?.updateEntity(source.id,{sheetData});else get().updateCombatant(c.id,{sheetData,hp:1,healthSystem:projeterSanteXeno(r,sheetData,lireLeCombatAlien(sheetData),c.healthSystem)});
                    }
                    get().broadcastSync();return;
                }
                set((state) => {
                    if (state.combatants.length === 0) return state;
                    let nextIdx = state.currentTurnIdx + 1;
                    let nextRound = state.round;
                    if (nextIdx >= state.combatants.length) {
                        nextIdx = 0;
                        nextRound++;
                    }
                    const newCombatants = state.combatants.map((c, i) => {
                        if (i === nextIdx) {
                            return {
                                ...c,
                                statuses: processStatusDurations(c.statuses)
                            };
                        }
                        return c;
                    });
                    /*
                      ⛔ **Trois appels à `appBridge.highlightMapToken` vivaient
                      ici, et frappaient le vide** : le préload n'a jamais exposé
                      ce nom (audit du 2026-09-09).

                      ⭐ Mais **le pion du combattant actif EST bien souligné** :
                      `MapTokenNode` lit ce magasin lui-même et pose
                      `ring-accent shadow-glow-accent animate-pulse` sur le jeton
                      dont le `linkedCombatantId` est celui du tour. Sur les trois
                      écrans, meneur et joueurs, sans que personne n'ait rien à
                      appeler.

                      *Ce qui était mort n'était donc pas la fonctionnalité, mais
                      une seconde façon impérative de la demander* — par nom, là
                      où la vraie se fait par identifiant. La supprimer, c'est
                      retirer le doublon, pas l'effet.
                    */
                    
                    /*
                      Traveller (TRV-A4, 27/11/2026) : l'embuscade ne vaut que pour le premier round (p. 71).
                      Au round 2, elle s'en va de l'Initiative et l'ordre se refait sur l'Effet seul.
                    */
                    const sansEmbuscade = nextRound === 2 && state.round === 1 ? finDeLEmbuscade(newCombatants) : null;
                    if (sansEmbuscade) return { currentTurnIdx: 0, round: nextRound, combatants: sansEmbuscade };
                    const newState = { currentTurnIdx: nextIdx, round: nextRound, combatants: newCombatants };
                    return newState;
                });
                get().broadcastSync();
            },

            avancerLeRound: () => {
                set(s => ({
                    round: s.round + 1,
                    combatants: s.combatants.map(c => ({ ...c, statuses: processStatusDurations(c.statuses) })),
                }));
                get().broadcastSync();
            },

            setCurrentTurnTo: (combatantId) => {
                if(piloteActif()?.combat?.alien?.actions){const i=get().combatants.findIndex(c=>c.id===combatantId);if(i>=0)set({currentTurnIdx:i});get().broadcastSync();return;}
                set((state) => {
                    const idx = state.combatants.findIndex(c => c.id === combatantId);
                    if (idx < 0) return state;
                    // Même traitement des durées que `nextTurn` : un effet doit
                    // décroître parce qu'un tour commence, pas parce qu'on a
                    // cliqué sur un bouton plutôt qu'un autre.
                    const newCombatants = state.combatants.map((c, i) =>
                        i === idx ? { ...c, statuses: processStatusDurations(c.statuses) } : c
                    );
                    /* Le pion du tour est souligné par `MapTokenNode` lui-même —
                       voir `nextTurn`. */
                    return { currentTurnIdx: idx, combatants: newCombatants };
                });
                get().broadcastSync();
            },

            prevTurn: () => {
                if(piloteActif()?.combat?.alien?.actions){gmToast('Alien : revenir par la carte souhaitée ; les actions déjà payées sont conservées.','info');return;}
                set((state) => {
                    if (state.combatants.length === 0) return state;
                    let prevIdx = state.currentTurnIdx - 1;
                    let prevRound = state.round;
                    if (prevIdx < 0) {
                        prevIdx = state.combatants.length - 1;
                        prevRound = Math.max(1, prevRound - 1);
                    }
                    /* Idem : rien à demander, le jeton suit ce magasin. */
                    return { currentTurnIdx: prevIdx, round: prevRound };
                });
                get().broadcastSync();
            },

            resetCombat: () => {
                set((state) => ({
                    currentTurnIdx: 0,
                    round: 1,
                    combatants: state.combatants.map(c => ({ ...c, init: 0, alien:undefined, departage: undefined, warhammer: undefined }))
                }));
                get().broadcastSync();
            },

            addStatus: (combatantId, status) => {
                set((state) => {
                    return {
                        combatants: state.combatants.map(c => {
                            if (c.id === combatantId) {
                                const filteredStatuses = filterConflictingStatuses(c.statuses, status.name);
                                return {
                                    ...c,
                                    statuses: [...filteredStatuses, { ...status, id: generateEffectId() }]
                                };
                            }
                            return c;
                        })
                    };
                });
                get().syncCombatantToSession(combatantId);
                get().broadcastSync();
            },

            removeStatus: (combatantId, statusId) => {
                set((state) => ({
                    combatants: state.combatants.map(c => {
                        if (c.id === combatantId) {
                            return { ...c, statuses: c.statuses.filter(s => s.id !== statusId) };
                        }
                        return c;
                    })
                }));
                get().syncCombatantToSession(combatantId);
                get().broadcastSync();
            },

            setIsCombatProjected: (projected: boolean) => {
                set({ isCombatProjected: projected });
                get().broadcastSync();
            },

            syncCombatantToSession: (id: string) => {
                const combatant = get().combatants.find(c => c.id === id);
                if (!combatant) return;

                const sessionStore = (window as unknown as { useSessionOSStore?: { getState: () => SessionOSState } }).useSessionOSStore?.getState();
                if (!sessionStore) return;

                // 1. Sync HP — seulement s'il y a des PV à synchroniser. Sans
                //    jauge, écrire un 0 dans la fiche inventerait une blessure.
                const pv = combatant.hp;
                if (combatant.isPlayer && combatant.sourcePlayerId) {
                    if (typeof pv === 'number') {
                        sessionStore.players.forEach((p: Player) => {
                            const char = p.characters.find((char: PlayerCharacter) => char.id === combatant.sourcePlayerId);
                            // Une recopie : un plateau en retard ne doit pas effacer une blessure de la fiche.
                            if (char) sessionStore.updateCharacterHP(p.id, char.id, pv, { recopie: true });
                        });
                    }
                } else if (!combatant.isPlayer && combatant.sourceEntityId) {
                    if (typeof pv === 'number' && typeof sessionStore.updateEntityHP === 'function') {
                        sessionStore.updateEntityHP(combatant.sourceEntityId, pv, { recopie: true });
                    }
                    
                    // 2. Sync Narrative & Status
                    // Le nom, pas l'icône 💀 que « maudit » porte aussi (§ 1 bis, 05/12/2026).
                    const isMort = porteLEtiquetteDeMort(combatant);
                    const entityUpdates: Partial<Entity> = {
                        status: isMort ? 'dead' : 'alive',
                        roleplayingNotes: combatant.roleplayingNotes,
                        gmSecretInfo: combatant.gmSecretInfo
                    };
                    
                    if (typeof sessionStore.updateEntity === 'function') {
                        sessionStore.updateEntity(combatant.sourceEntityId, entityUpdates);
                    }
                }
            },

            syncCombatantHPToSession: () => {
                const { combatants } = get();
                combatants.forEach(c => get().syncCombatantToSession(c.id));
            },

            /*
              **Inscrit la mort sur les fiches de la Galerie.** Rien de plus
              depuis le 2026-08-20 : le décès au journal est écrit par
              `observerLesChutes`, à l'instant où le combattant tombe, et pour
              tout le monde. Le laisser ici l'aurait écrit deux fois pour un PNJ,
              et jamais pour un PJ.

              **Sur l'étiquette seule, et c'est voulu.** Un PNJ à zéro peut
              n'être qu'assommé ; une fiche marquée morte l'est pour de bon. Le
              journal raconte la chute, la Galerie enregistre la décision du
              meneur — voir `porteLEtiquetteDeMort`.
            */
            propagateStatusToSession: () => {
                const { combatants } = get();
                const sessionStore = (window as unknown as { useSessionOSStore?: { getState: () => SessionOSState } }).useSessionOSStore?.getState();
                if (!sessionStore) return;
                combatants.forEach(c => {
                    if (!porteLEtiquetteDeMort(c) || c.isPlayer || !c.sourceEntityId) return;
                    if (typeof sessionStore.updateEntity !== 'function') return;
                    sessionStore.updateEntity(c.sourceEntityId, { status: 'dead' });
                    gmToast(`${c.name} marqué comme MORT dans la Galerie.`, "info");
                });
            },

            noterSuiteTorg: (id, suite) => set(s => ({ combatants: s.combatants.map(c => c.id === id || c.sourcePlayerId === id || c.sourceEntityId === id ? { ...c, suiteTorg: { ...suite, dernierTour: c.suiteTorg?.dernierTour } } : c) })),

            applyDamage: (amount, type, targetIds) => {
                const sessionTorg = (window as unknown as { useSessionOSStore?: { getState: () => SessionOSState } }).useSessionOSStore?.getState();
                const torg = sessionTorg?.getActiveDriver?.();
                if (torg?.combat?.dommages?.mecanique === 'torg' && sessionTorg && Number.isFinite(amount)) {
                    get().consignerLOuvertureDuCombat();
                    const actionId = crypto.randomUUID();
                    for (const c of get().combatants.filter(c => targetIds.includes(c.id))) {
                        if (c.horde) { gmToast(`${c.name} : utiliser « Coup sur la horde ».`, 'info'); continue; }
                        const source = c.isPlayer ? sessionTorg.players.flatMap(p => p.characters).find(p => p.id === c.sourcePlayerId) : sessionTorg.entities.find(e => e.id === c.sourceEntityId);
                        if (source) sessionTorg.handleApplyImpact(source.id, c.isPlayer ? 'pc' : 'npc', { value: Math.abs(amount), isRecovery: amount < 0, torg: { actionId } });
                        else {
                            const r = impactDeTorg(torg, c.sheetData ?? {}, c.healthSystem, amount);
                            get().updateCombatant(c.id, { healthSystem: r.healthSystem, sheetData: { ...c.sheetData, ...r.fiche } });
                            if (amount >= 0) get().noterSuiteTorg(c.id, { id: actionId, blessures: r.blessures, ko: r.ko });
                            get().noterUnCoup(c.id, { value: amount < 0 ? -amount : r.blessures, isRecovery: amount < 0 });
                            useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${c.name} — ${amount < 0 ? 'soins' : 'dommages'}`, content: r.texte });
                        }
                    }
                    get().broadcastSync(); return;
                }
                // COC-A1/A2/A3 : plateau, Galerie et PJ passent par la même RD et le même suivi.
                if (piloteActif()?.combat?.encaissement?.suivi) {
                    for (const id of targetIds) porterImpactCoc({ type: 'combatant', id }, { value: Math.abs(amount), isRecovery: amount < 0, type });
                    get().broadcastSync(); return;
                }
                // Porte 2 de l'ouverture : le premier coup. Avant le calcul, pour
                // que le fil lise « le combat s'engage » puis l'impact, et non
                // l'inverse.
                get().consignerLOuvertureDuCombat();

                const session = (window as unknown as { useSessionOSStore?: { getState: () => SessionOSState } }).useSessionOSStore?.getState();
                /*
                  **Traveller : neutralisé par une arme Incapacitante** (TRV-A6, C6, 27/11/2026 ; David :
                  « Les cinq »). L'END à 0, la cible ne peut rien faire pendant dégâts − END rounds (p. 76).
                  L'état se pose ici, sur l'END d'avant le coup, quel que soit le chemin que prend le coup
                  ensuite (porte de la fiche ou adversaire autonome) ; Combat-OS le décompte à chaque tour.
                */
                const regleIncapacitante = piloteActif()?.combat?.physiqueTraveller;
                if (regleIncapacitante && amount > 0 && /incapacit/i.test(type ?? '')) {
                    for (const c of get().combatants.filter(x => targetIds.includes(x.id))) {
                        const fiche = ficheDuCombattant(c);
                        const end = valeurDuChamp(fiche && Object.keys(fiche).length ? fiche : c.sheetData, regleIncapacitante.endurance);
                        if (end === undefined) continue;
                        const n = neutralisation(amount, end);
                        if (!n.neutralise || n.rounds <= 0) continue;
                        get().updateCombatant(c.id, { statuses: [
                            ...c.statuses.filter(st => st.name !== 'Neutralisé'),
                            { id: `neutralise-${Date.now()}-${c.id}`, name: 'Neutralisé', duration: n.rounds, icon: '💫' },
                        ] });
                        useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${c.name} — neutralisé`,
                            content: `${amount} dégâts incapacitants sur une END de ${end} : neutralisé ${n.rounds} round${n.rounds > 1 ? 's' : ''}, sans aucune action (p. 76) ; guéri après une heure de repos.` });
                    }
                }
                const alien = session?.getActiveDriver?.()?.combat.alien;
                const transmis = new Set<string>();
                if (alien && session) for (const c of get().combatants.filter(c => targetIds.includes(c.id))) {
                    const source = c.isPlayer ? session.players.flatMap(p => p.characters).find(p => p.id === c.sourcePlayerId) : session.entities.find(e => e.id === c.sourceEntityId);
                    const refus=amount<0?refusDeRecuperationAlien(alien,source?.sheetData??c.sheetData??{},'sante'):undefined;
                    if(refus){gmToast(refus,'info');transmis.add(c.id);continue;}
                    if (!source || !(estUnAndroide(alien, source.sheetData ?? {}) || lireLeCombatAlien(source.sheetData??{}).xenomorphe)) continue;
                    const { finalAmount } = calculateDamageImpact({ amount, type, target: c });
                    // Les résistances ont déjà été calculées ; l'immunité biologique précède le raccord.
                    const valeur = finalAmount > 0 && immuniteSynthetique(type) ? 0 : finalAmount;
                    session.handleApplyImpact(source.id, c.isPlayer ? 'pc' : 'npc', { value: Math.abs(valeur), isRecovery: valeur < 0 });
                    transmis.add(c.id);
                }
                targetIds = targetIds.filter(id => !transmis.has(id));

                /*
                  **Vampire : la nature du coup compte** (2026-11-17, p. 126-127). Le calcul en PV
                  ignore « / » et « X » : un combattant lié à une fiche passe par la porte du panneau
                  de santé, **avec le type du coup** ; un adversaire autonome qui porte la règle se
                  compte ici, sur sa propre fiche. Sans capacité lisible, le coup reste en PV.
                */
                const reglesVampire = piloteActif()?.jet?.vampire;
                if (reglesVampire?.degats) {
                    const comptes = new Set<string>();
                    for (const c of get().combatants.filter(x => targetIds.includes(x.id))) {
                        const source = !session ? undefined : c.isPlayer
                            ? session.players.flatMap(p => p.characters).find(p => p.id === c.sourcePlayerId)
                            : session.entities.find(e => e.id === c.sourceEntityId);
                        const impact = { value: Math.abs(amount), isRecovery: amount < 0, type };
                        if (source && session) {
                            session.handleApplyImpact(source.id, c.isPlayer ? 'pc' : 'npc', impact);
                            comptes.add(c.id); continue;
                        }
                        const r = degatsDeVampireSelonLeJeu(piloteActif(), c.sheetData, impact, piloteActif()?.combat?.statsToTrack);
                        if (!r) continue;
                        const hpMax = c.hpMax ?? c.hp ?? 0;
                        const montant = r.impact.isRecovery ? -r.impact.value : r.impact.value;
                        const healthSystem = c.healthSystem && montant !== 0
                            ? HealthInterpreter.calculateNextState(c.healthSystem, { value: Math.abs(montant), isRecovery: montant < 0 })
                            : c.healthSystem;
                        get().updateCombatant(c.id, { hp: Math.max(0, Math.min(hpMax, (c.hp ?? hpMax) - montant)), healthSystem, sheetData: { ...c.sheetData, ...r.fiche } });
                        get().noterUnCoup(c.id, r.impact);
                        useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${c.name} — ${amount < 0 ? 'soins' : 'dégâts'}`, content: r.texte });
                        gmToast(`${c.name} — ${r.texte}`, 'info');
                        comptes.add(c.id);
                    }
                    targetIds = targetIds.filter(id => !comptes.has(id));
                    if (targetIds.length === 0) { get().broadcastSync(); return; }
                }

                /*
                  Warhammer (T6) : aucun État ne se pose seul. Le « Soin » automatique retirait
                  « Empoisonné », et le livre demande un Test de Résistance ou de Guérison (p. 168).
                */
                const sansEtatAuto = !!piloteActif()?.jet?.warhammer;

                /*
                  **Un combattant lié à une fiche passe par la porte de la fiche** (T21, registre
                  § 263, 19/11/2026 ; accord de David : « Oui, fais T21 »).

                  Le cas commun, plus bas, écrivait `hp` sur le plateau puis le recopiait par
                  `updateCharacterHP`, qui ne touche pas le champ de santé de la fiche. Or ce champ
                  fait foi (la Santé de Blade Runner et d'Alien, les PV de Cthulhu Hack) : la barre
                  le lit, et le coup suivant en repart. « Calculer 3 » sur une Santé de 8 donnait 5
                  à la carte, 8 à la fiche, et un coup de 1 à la console ramenait à 7. Les
                  conséquences propres au jeu (Stress et critique d'un humain d'Alien, signal
                  d'impact de Cthulhu Hack) ne vivent aussi que dans `handleApplyImpact`.

                  Même porte que la console de santé, donc : le montant et son type, jamais de type
                  sur un soin (décision de David du 2026-08-19, « une seule règle pour les deux
                  portes »). Si les listes de résistances du combattant ont agi, leur résultat part
                  sans type, pour que les étiquettes de la fiche ne le divisent pas une seconde
                  fois. `handleApplyImpact` reflète la fiche sur le plateau (`refleterLaFiche`) ; ici
                  ne s'ajoute que l'état automatique (« En feu », « Soin ») que le cas commun posait.
                */
                if (session && typeof session.handleApplyImpact === 'function') {
                    const parLaFiche = new Set<string>();
                    const etats: [string, Omit<StatusEffect, 'id'>][] = [];
                    for (const c of get().combatants.filter(x => targetIds.includes(x.id))) {
                        const source = c.isPlayer
                            ? session.players.flatMap(p => p.characters).find(p => p.id === c.sourcePlayerId)
                            : session.entities.find(e => e.id === c.sourceEntityId);
                        if (!source) continue;
                        const { finalAmount, statusToAdd } = calculateDamageImpact({ amount, type, target: c });
                        const soin = finalAmount < 0;
                        const listesOntAgi = finalAmount !== amount;
                        session.handleApplyImpact(source.id, c.isPlayer ? 'pc' : 'npc', {
                            value: Math.abs(finalAmount), isRecovery: soin, ...(soin || listesOntAgi || !type ? {} : { type }),
                        });
                        if (statusToAdd && !sansEtatAuto) etats.push([c.id, statusToAdd]);
                        parLaFiche.add(c.id);
                    }
                    if (etats.length > 0) set(s => ({
                        combatants: s.combatants.map(c => {
                            const etat = etats.find(([id]) => id === c.id)?.[1];
                            return etat ? { ...c, statuses: [...filterConflictingStatuses(c.statuses, etat.name), { ...etat, id: generateEffectId() }] } : c;
                        }),
                    }));
                    targetIds = targetIds.filter(id => !parLaFiche.has(id));
                    if (targetIds.length === 0) { get().broadcastSync(); return; }
                }

                /*
                  **Degenesis : l'adversaire sans fiche, à deux pistes** (DEG-A6, 2026-11-04). Préparé
                  au panneau du round, il passe par la même porte qu'un PJ : le coup coche ses Blessures
                  superficielles puis ses Traumatismes, le « mental » va à son Égo, et sa santé perd ce
                  que les pistes retiennent. Non préparé, le coup reste en PV, et on le dit.
                */
                /*
                  **Shadowrun : Anarchy — l'adversaire sans fiche, à son moniteur d'état** (§ 267, T10, 23/11/2026).
                  Le manuel le promettait (« la valeur des Dégâts est la VD finale ») ; un PJ ou un PNJ de campagne
                  y passait par `handleApplyImpact`, mais un adversaire posé sur le plateau prenait la VD en cases :
                  une VD 8 en cochait huit. Il passe maintenant par la même règle — la VD contre ses seuils, une
                  seule blessure (p. 68) —, et ses cases suivent la pire blessure.
                */
                const moniteur = piloteActif()?.combat?.moniteurDEtat;
                if (moniteur?.mecanique === 'shadowrun') {
                    const comptes = new Set<string>();
                    for (const c of get().combatants.filter(x => targetIds.includes(x.id) && estUnAdversaireAutonome(x))) {
                        const r = moniteurSelonLeJeu(moniteur, c.sheetData, { value: Math.abs(amount), isRecovery: amount < 0, type });
                        if (!r) continue;
                        const fiche = { ...c.sheetData, ...r.fiche };
                        const compte = (champ: string) => Math.max(0, Math.trunc(Number(fiche[champ]) || 0));
                        const position = positionDuMoniteur(
                            { legeres: compte(moniteur.legeres), graves: compte(moniteur.graves), incapacitantes: compte(moniteur.incapacitantes) },
                            capacitesShadowrun(moniteur, fiche));
                        const healthSystem = c.healthSystem && r.impact.value !== 0
                            ? HealthInterpreter.calculateNextState(c.healthSystem, { value: r.impact.value, isRecovery: !!r.impact.isRecovery })
                            : c.healthSystem;
                        get().updateCombatant(c.id, { healthSystem, sheetData: { ...fiche, ...(moniteur.sante ? { [moniteur.sante]: position } : {}) } });
                        get().noterUnCoup(c.id, r.impact);
                        useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${c.name} — ${amount < 0 ? 'soins' : 'dommages'}`, content: r.texte });
                        gmToast(`${c.name} — ${r.texte}`, 'info');
                        comptes.add(c.id);
                    }
                    targetIds = targetIds.filter(id => !comptes.has(id));
                    if (targetIds.length === 0) { get().broadcastSync(); return; }
                }

                const regleDesPistes = piloteActif()?.combat?.pistesDeSante;
                const pistesPour: Record<string, { montant: number; fiche: Record<string, unknown>; texte: string; titre?: string }> = {};
                if (regleDesPistes) for (const c of get().combatants.filter(x => targetIds.includes(x.id) && estUnAdversaireAutonome(x))) {
                    const r = coupSurLAdversaire(regleDesPistes, piloteActif()?.combat?.statsToTrack, c.sheetData, amount, type);
                    if (r === 'a-preparer') { gmToast(`${c.name} n’est pas préparé pour Degenesis : le coup reste en PV (panneau du round).`, 'warning'); continue; }
                    pistesPour[c.id] = r;
                }
                /*
                  **Traveller : un adversaire autonome qui a END, FOR et DEX** (26/11/2026) : la même règle
                  que la porte d'un PJ — l'END, puis la FOR ou la DEX, MD recalculés (p. 74). Une créature
                  du bestiaire n'a que ses PdV (p. 81) : la règle rend `null`, le coup reste en PV.
                */
                const regleTraveller = piloteActif()?.combat?.physiqueTraveller;
                if (regleTraveller) for (const c of get().combatants.filter(x => targetIds.includes(x.id) && estUnAdversaireAutonome(x))) {
                    const r = physiqueDeTravellerSelonLeJeu(regleTraveller, c.sheetData, { value: Math.abs(amount), isRecovery: amount < 0, type }, piloteActif()?.combat?.statsToTrack);
                    if (r) pistesPour[c.id] = { montant: r.impact.isRecovery ? -r.impact.value : r.impact.value, fiche: r.fiche, texte: r.texte };
                }
                /*
                  **Pendragon : un adversaire autonome qui porte ses points de vie** (02/12/2026, C1) : la même
                  règle que la porte d'un PJ — la blessure dans sa case, majeure, mortelle, Inconscience,
                  Affaibli (p. 189-197). Ses points de vie s'écrivent aussi sur sa fiche : la porte d'un PJ les
                  laisse à `updateCharacterHealth`, ici personne d'autre ne les écrirait.
                */
                const reglePendragon = piloteActif()?.combat?.blessuresPendragon;
                if (reglePendragon) for (const c of get().combatants.filter(x => targetIds.includes(x.id) && estUnAdversaireAutonome(x))) {
                    // Un soin (C3 : Premiers soins, la semaine) remonte aussi les points de vie de sa fiche, sans dépasser le total.
                    const sante = amount < 0 ? lireLaSanteDePendragon(reglePendragon, c.sheetData) : null;
                    if (sante?.pv !== undefined && sante.pv !== null) {
                        const apres = Math.min(sante.total ?? Infinity, Math.trunc(sante.pv) - amount);
                        pistesPour[c.id] = { montant: amount, fiche: { [reglePendragon.pointsDeVie]: apres }, texte: `${-amount} points de vie rendus : ${Math.trunc(sante.pv)} → ${apres}.`, titre: 'soins' };
                        continue;
                    }
                    const r = blessuresDePendragonSelonLeJeu(reglePendragon, c.sheetData, { value: Math.abs(amount), isRecovery: amount < 0, type });
                    if (r) pistesPour[c.id] = {
                        montant: r.impact.value, fiche: { ...r.fiche, [reglePendragon.pointsDeVie]: r.bilan.pvApres }, texte: r.texte, titre: 'blessure',
                    };
                }

                const coupsPortes: [string, number][] = [];
                /*
                  **Cthulhu Hack : l'Armure d'un adversaire du livre** (registre § 263, T17, C7,
                  19/11/2026). « Jetez les dés de dégâts et déduisez la valeur des points d'Armure »
                  (livre, p. 51). Pour un adversaire autonome posé depuis le bestiaire, l'Armure se
                  retire du coup avant tout calcul, jamais d'un soin ; le journal le dit. La console
                  de la carte passe ici elle aussi (`CombatCard`, `onApplyImpact`) : une seule règle.
                */
                const piloteCH = piloteActif() as (Parameters<typeof armureDeLAdversaire>[0] & { jet?: { cthulhuHack?: unknown } }) | undefined;
                const armuresRetirees: Record<string, number> = {};
                const armurePour = (c: Combatant) => (piloteCH?.jet?.cthulhuHack && amount > 0 && !c.isPlayer && !c.sourcePlayerId && !c.sourceEntityId
                    ? armureDeLAdversaire(piloteCH, c) : 0);
                set((state) => {
                    const newCombatants = state.combatants.map(c => {
                        if (!targetIds.includes(c.id)) return c;

                        // Degenesis (DEG-A6) : les pistes ont déjà compté le coup ; l'armure était retirée avant.
                        const pistes = pistesPour[c.id];
                        if (pistes) {
                            const hpMax = c.hpMax ?? c.hp ?? 0;
                            const hp = Math.max(0, Math.min(hpMax, (c.hp ?? hpMax) - pistes.montant));
                            coupsPortes.push([c.id, pistes.montant]);
                            const healthSystem = c.healthSystem && pistes.montant !== 0
                                ? HealthInterpreter.calculateNextState(c.healthSystem, { value: Math.abs(pistes.montant), isRecovery: pistes.montant < 0 })
                                : c.healthSystem;
                            return { ...c, hp, healthSystem, sheetData: { ...c.sheetData, ...pistes.fiche } };
                        }

                        // Calcul pur des conséquences (Moteur de règles)
                        const synthetique = !!alien && estUnAndroide(alien, c.sheetData ?? {});
                        const armure = armurePour(c);
                        if (armure) armuresRetirees[c.id] = Math.min(armure, amount);
                        const montant = armure ? Math.max(0, amount - armure) : amount;
                        const { finalAmount, newHp, statusToAdd } = calculateDamageImpact({ amount: synthetique && montant > 0 && immuniteSynthetique(type) ? 0 : montant, type, target: c });

                        let newStatuses = [...c.statuses];
                        if (statusToAdd && !sansEtatAuto) {
                            const filtered = filterConflictingStatuses(newStatuses, statusToAdd.name);
                            newStatuses = [...filtered, { ...statusToAdd, id: generateEffectId() }];
                        }

                        /**
                         * **Le système de santé suit enfin les dégâts.**
                         *
                         * `HealthInterpreter` sait remplir une horloge, cocher une
                         * case, descendre un palier de blessure — cinq modèles,
                         * purs et testés. Rien ne l'appelait ici : on n'écrivait
                         * que `hp`, si bien qu'un combattant à horloges encaissait
                         * des coups sans que son horloge ne bouge. Le modèle
                         * existait, il n'était pas branché.
                         *
                         * Les résistances ont déjà été appliquées ci-dessus, par
                         * les listes du combattant. On ne transmet donc pas le
                         * `type` : `processResistances` les rejouerait depuis les
                         * étiquettes de la fiche de santé, et un coup de feu
                         * résisté serait divisé deux fois.
                         */
                        const healthSystem = c.healthSystem
                            ? HealthInterpreter.calculateNextState(c.healthSystem, {
                                value: Math.abs(finalAmount),
                                isRecovery: finalAmount < 0,
                            })
                            : c.healthSystem;

                        /*
                          Le coup est compté APRÈS résistances : c'est ce que le
                          combattant a réellement pris, et c'est ce nombre-là que
                          le récit de fin de combat doit annoncer.
                        */
                        coupsPortes.push([c.id, finalAmount]);

                        if (synthetique && alien) {
                            const suivi = lireLeCombatAlien(c.sheetData ?? {});
                            const fiche = { ...c.sheetData, [alien.sante]: newHp, [CLE_COMBAT_ALIEN]: finalAmount > 0 && newHp === 0 ? demanderUnCritique(suivi, crypto.randomUUID()) : suivi };
                            return { ...c, sheetData: fiche, hp: newHp, healthSystem: projeterLaSanteSynthetique(alien, fiche, lireLeCombatAlien(fiche), healthSystem), statuses: newStatuses };
                        }
                        if(alien&&lireLeCombatAlien(c.sheetData??{}).xenomorphe){
                            const suivi=apresImpactXeno(lireLeCombatAlien(c.sheetData??{}),newHp??0,Math.max(0,finalAmount),type,crypto.randomUUID());
                            const fiche={...c.sheetData,[alien.sante]:newHp,[CLE_COMBAT_ALIEN]:suivi};
                            return {...c,hp:newHp,sheetData:fiche,healthSystem:projeterSanteXeno(alien,fiche,suivi,healthSystem),statuses:newStatuses};
                        }
                        // § 263, T20 : la fiche d'un combattant autonome suit le coup — sa jauge de Santé avec.
                        return { ...c, hp: newHp, healthSystem, statuses: newStatuses, ...santeSurLaFicheAutonome(c, newHp) };
                    });
                    return { combatants: newCombatants };
                });

                // Hors du calcul d'état : `noterUnCoup` écrit lui-même dans le
                // store, et le faire pendant une mise à jour reviendrait à muter
                // pendant qu'on se met à jour.
                coupsPortes.forEach(([id, valeur]) => get().noterUnCoup(id, { value: valeur }));
                // DEG-A6 : ce que les pistes ont retenu se dit au journal, comme pour un PJ.
                Object.entries(pistesPour).forEach(([id, p]) => {
                    const c = get().combatants.find(x => x.id === id);
                    if (c) useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${c.name} — ${p.titre ?? 'pistes'}`, content: p.texte, sceneId: get().sceneId ?? undefined });
                });

                /*
                  **Le pupitre écrit sa trace, lui aussi.**

                  Il ne l'écrivait pas : seul le panneau de santé de Session-OS
                  consignait ses impacts. Le fil du 19/08 le montre en creux —
                  AL SIMPSON y passe de 9/10 à 2/10 sans une seule ligne entre
                  les deux, et les compteurs du récit voyaient des coups dont le
                  journal n'avait aucune trace. *Deux chemins vers la même
                  donnée, un seul qui la raconte.*

                  Écrit après le `set` : la ligne dit l'état d'arrivée, il faut
                  donc relire le combattant une fois le coup appliqué.
                */
                coupsPortes.forEach(([id, valeur]) => {
                    const c = get().combatants.find(x => x.id === id);
                    if (!c) return;
                    const soin = valeur < 0;
                    useJournalStore.getState().addEvent({
                        type: 'COMBAT',
                        title: i18next.t('modules:session.events.impact_title', { name: c.name }),
                        // Le type de dégâts ne se dit que sur une blessure : « Récupère
                        // 2 (balistique) » n'aurait aucun sens.
                        content: raconterLImpact(
                            { value: Math.abs(valeur), isRecovery: soin, ...(soin ? {} : { type }) },
                            c,
                        ) + (armuresRetirees[id] ? ` — ${amount} − Armure ${armuresRetirees[id]}` : ''),
                        sceneId: get().sceneId ?? undefined,
                    });
                });

                // Synchronisation différée pour la stabilité
                targetIds.forEach(id => get().syncCombatantToSession(id));
                get().broadcastSync();
            },

            retenirLAttaque: (combatantId, attaque) => set(state => ({
                combatants: state.combatants.map(c => c.id === combatantId
                    ? { ...c, derniereAttaque: { champs: { ...attaque.champs }, libelle: attaque.libelle } } : c),
            })),

            reglerLAvantage: (combatantId, points) => {
                const vise = Math.min(BORNES_DU_CHOIX.avantage, Math.max(0, Math.trunc(points) || 0));
                const avant = get().combatants.find(c => c.id === combatantId);
                if (!avant || (avant.warhammer?.avantage ?? 0) === vise) return;
                set(s => ({
                    combatants: s.combatants.map(c => c.id === combatantId ? { ...c, warhammer: {
                        ...c.warhammer, avantage: vise, ...(vise > (c.warhammer?.avantage ?? 0) ? { gagneAuRound: s.round } : {}),
                    } } : c),
                }));
                get().broadcastSync();
            },

            cloreLeRoundDeWarhammer: (round, perdants) => {
                set(s => ({
                    combatants: s.combatants.map(c => ({ ...c, warhammer: {
                        ...c.warhammer, regleAuRound: round,
                        avantage: Math.max(0, (c.warhammer?.avantage ?? 0) - (perdants.includes(c.id) ? 1 : 0)),
                    } })),
                }));
                get().broadcastSync();
            },

            empoigner: (a, b) => {
                if (a === b || ![a, b].every(id => get().combatants.some(c => c.id === id))) return;
                get().finirLEmpoignade(a);
                get().finirLEmpoignade(b);
                set(s => ({
                    combatants: s.combatants.map(c => (c.id === a || c.id === b
                        ? { ...c, warhammer: { ...c.warhammer, avantage: c.warhammer?.avantage ?? 0, empoigneAvec: c.id === a ? b : a } } : c)),
                }));
                get().broadcastSync();
            },

            finirLEmpoignade: (combatantId) => {
                const concerne = (c: Combatant) => !!c.warhammer?.empoigneAvec && [c.id, c.warhammer.empoigneAvec].includes(combatantId);
                if (!get().combatants.some(concerne)) return;
                set(s => ({
                    combatants: s.combatants.map(c => {
                        if (!concerne(c)) return c;
                        const reste = { ...c.warhammer!, avantage: c.warhammer!.avantage };
                        delete reste.empoigneAvec;
                        return { ...c, warhammer: reste };
                    }),
                }));
                get().broadcastSync();
            },

            mettreEnSelle: (combatantId, monture) => {
                set(s => ({
                    combatants: s.combatants.map(c => {
                        if (c.id !== combatantId) return c;
                        const warhammer = { ...c.warhammer, avantage: c.warhammer?.avantage ?? 0, ...(monture ? { monture } : {}) };
                        if (!monture) delete warhammer.monture;
                        return { ...c, warhammer };
                    }),
                }));
                get().broadcastSync();
            },

            changerLeGenreDuCombattant: (personnageId, versPersonnage, role) => {
                const avant = get().combatants;
                const apres = avant.map(c => combattantAuNouveauGenre(c, personnageId, versPersonnage, role));
                if (apres.every((c, i) => c === avant[i])) return;
                set({ combatants: apres });
                get().broadcastSync();
            },

            setTarget: (combatantId, targetId) => {
                set((state) => ({
                    combatants: state.combatants.map(c => 
                        c.id === combatantId ? { ...c, targetId: targetId || undefined } : c
                    )
                }));
                get().broadcastSync();
            }
        }),
        {
            name: 'gmos-combat-storage',
            /*
              **Seule la fenêtre MJ écrit ce plateau.**

              Le Player Hub importe ce store, appelle `persist.rehydrate()`
              (`PlayerHub.tsx`) et reçoit du combat par **deux** chemins —
              `useHubSync` sur le WebSocket et `CrossWindowEventService` sur le
              relais. Les deux font un `setState`, et un `setState` sur un store
              persisté écrit. Or le hub tourne sur la **même origine** que le MJ,
              donc dans le **même `localStorage`**, sous cette même clé.

              Deux dégâts, et aucun ne se voit sur le moment parce que le MJ
              garde tout en mémoire :

              1. **Ce que le hub ne reçoit jamais, il l'écrase.** La charge
                 diffusée ne porte que quatre champs — `combatants`,
                 `currentTurnIdx`, `round`, `isCombatProjected` — quand
                 `partialize` en persiste neuf. `sceneId`, `combatsGares`,
                 `dejaConsigne`, `ouvertureConsignee` et `faitsDArmes` repartent
                 donc tels que le hub les avait à SON démarrage. *Un combat garé
                 le samedi soir disparaît parce qu'une fenêtre d'affichage a
                 réécrit par-dessus ce qu'elle n'avait pas.*
              2. **La liste elle-même arrive dégradée.** `broadcastSync` retire
                 les combattants invisibles et remplace les `avatar` par leur
                 forme résolue. Persistée, cette liste rend les adversaires
                 cachés **définitivement absents** du plateau, et grave du base64
                 là où la médiathèque avait un identifiant — le dégât exact que
                 `utils/windowRole.ts` annonce depuis le 2026-08-07.

              Aucune fenêtre secondaire n'a besoin d'écrire : les commandes de la
              télécommande sont dispatchées **sur le MJ seul** (`App.tsx`, garde
              `isMainPC`). La lecture reste ouverte à toutes.
            */
            storage: stockageLocalDuMJ(),
            /*
              **Réparer ce qui est DÉJÀ écrit.**

              Le 2026-08-17, un combattant sans `statuses` est parti en
              stockage — `CombatCard` lit `statuses.length` et l'écran plantait
              **au démarrage**, avant même qu'on puisse vider le combat. Poser
              l'invariant dans `addCombatant` protège les suivants ; il
              n'atteint pas ce qui est déjà sur le disque. *Une garantie posée
              en écriture ne dit rien des données écrites avant elle.*

              On répare donc à la lecture, plateau courant **et combats garés** —
              ces derniers portent des combattants de la même origine, et un
              plateau repris planterait exactement pareil.

              On ne rend pas `CombatCard` tolérant pour autant : un combattant
              sans liste d'états reste malformé, et masquer le symptôme au
              lecteur cacherait la prochaine occurrence au lieu de la montrer.
            */
            merge: (persiste, courant) => {
                const p = (persiste ?? {}) as Partial<CombatState>;
                const reparer = (liste: Combatant[] | undefined) =>
                    (liste ?? []).map(c => ({ ...c, statuses: c.statuses ?? [] }));

                return {
                    ...courant,
                    ...p,
                    combatants: reparer(p.combatants),
                    combatsGares: Object.fromEntries(
                        Object.entries(p.combatsGares ?? {}).map(([sceneId, gare]) => [
                            sceneId,
                            { ...gare, combatants: reparer(gare?.combatants) },
                        ]),
                    ),
                };
            },
            partialize: (state) => ({
                combatants: state.combatants,
                round: state.round,
                currentTurnIdx: state.currentTurnIdx,
                isCombatProjected: state.isCombatProjected,
                // Le rattachement et les combats garés survivent au
                // rechargement : un combat qu'on reprend le lendemain doit
                // retrouver sa scène, sinon il n'entrera dans aucun résumé.
                sceneId: state.sceneId,
                combatsGares: state.combatsGares,
                // Sinon un rechargement en pleine séance rendrait racontable un
                // combat déjà raconté, et effacerait ce qu'il a coûté.
                dejaConsigne: state.dejaConsigne,
                ouvertureConsignee: state.ouvertureConsignee,
                faitsDArmes: state.faitsDArmes,
            })
        }
    )
);

// Export for cross-store access (safe window cast)
exposerMagasinDuHub('useCombatStore', useCombatStore);

/*
  **Les décès s'écrivent au journal quand ils arrivent.** Voir `DecesAuJournal.ts`
  pour le pourquoi : ils ne valaient que pour les PNJ, et n'étaient émis qu'au
  bouton d'export.

  Branché ici, sur le plateau, plutôt que dans chacune des cinq portes qui
  changent la santé d'un combattant — c'est la leçon des impacts du 19/08, où
  une porte racontait et l'autre se taisait.
*/
observerLesChutes(
    useCombatStore,
    (chute) => {
        const { title, content } = raconterLeDeces(chute);
        useJournalStore.getState().addEvent({
            // Décision de David du 2026-08-20 : ce qui arrive à un PJ porte son
            // propre type. Les deux sont de nature `chronique`, donc les deux
            // atteignent le résumé.
            type: chute.isPlayer ? 'PJ' : 'NPC',
            title,
            content,
            sceneId: useCombatStore.getState().sceneId ?? undefined,
            metadata: chute.sourceEntityId
                ? { entityId: chute.sourceEntityId }
                : chute.sourcePlayerId
                    ? { characterId: chute.sourcePlayerId }
                    : undefined,
        });
    },
    isMainWindow,
    () => !!piloteActif()?.jet?.warhammer,
);

/*
  **Warhammer : l'Avantage tombe à 0** dès qu'un Point de Blessure est perdu ou qu'un État est subi
  (T6, 30/12/2026, p. 164, 167). Observé sur le plateau, comme les décès : la console, « Calculer »,
  « Porter le coup » et le menu des États passent par des portes différentes, et aucune ne peut l'oublier.
*/
useCombatStore.subscribe((etat, precedent) => {
    if (etat.combatants === precedent.combatants || !isMainWindow() || !piloteActif()?.jet?.warhammer) return;
    for (const id of avantagesPerdus(precedent.combatants, etat.combatants)) etat.reglerLAvantage(id, 0);
});
