/**
 * Session-OS Store — Trame Slice
 *
 * Les actes et les scènes d'une campagne. Voir `src/types/trame.types.ts` pour
 * le modèle et ce qu'il ne contient délibérément pas.
 *
 * @module session/store/trameSlice
 */

import type { CreateurDeSlice } from './contratDesSlices';
import type { Acte, Scene, OrigineDeScene } from '../../../types/trame.types';
import type { GameSession } from '../../../types/session.types';
import {
    actesOrdonnes, scenesOrdonnees, prochainOrdre, deplacer,
    ouvrirLaScene as ouvrir, terminerLaScene as terminer,
    suspendreLesScenes, reprendreLesScenes, clonerLaScene as cloner, titreDisponible,
    /* Aliasé comme ses voisins : l'action du magasin porte le même nom, et
       une action qui s'appelle elle-même serait une récursion muette. */
    placerLaSceneApres as placerApres,
} from '../logic/trame';
import { releverLaTableMaintenant, titreParDefaut } from '../logic/etatDeLaTable';
import { entreePourLOuvertureDeScene, entreePourLaFermetureDeScene } from '../logic/journalDeLaTrame';
import {
    enchainementAjoute, enchainementRetire, enchainementLibelle,
    enchainementsSansLesScenes,
} from '../logic/enchainementsDeLaTrame';
import { useJournalStore } from '../../journal/useJournalStore';
import { useClockStore } from '../../../store/useClockStore';
import { lHorlogeOuverteEstCelleDe } from '../../clock/logic/horlogeDeLaCampagne';
import { annoncesDeLUsure, type UsureDUneJauge } from '../../clock/logic/sensDeLaJauge';
import { gmToast } from '../../../stores/useToastStore';
import type { AtlasMap } from '../../../types/chronicle.types';
import type { RencontrePreparee } from '../../../types/rencontres.types';
import { rencontresDuClone, rencontresSansLesScenes } from '../logic/rencontresDeLaTrame';

/**
 * **Ce qu'une fin de scène a coûté aux jauges, dit à voix haute.**
 *
 * ⚠️ **L'usure est la seule chose de l'application qui fasse bouger une jauge
 * sans que personne n'ait cliqué dessus.** Sans annonce, le meneur retrouverait
 * ses rations à trois sans savoir quand elles sont passées de cinq, et
 * soupçonnerait un défaut. *Un automatisme muet est indistinguable d'un bogue.*
 *
 * La mise en forme est dans `sensDeLaJauge`, pure et éprouvée ; ici il ne reste
 * que le canal.
 */
function annoncerLUsureDesJauges(usures: UsureDUneJauge[]): void {
    for (const annonce of annoncesDeLUsure(usures)) {
        gmToast(annonce.texte, annonce.alarme ? 'warning' : 'info');
    }
}

/**
 * Ce que ce slice doit voir chez son voisin, et rien de plus.
 *
 * Les séances désignent un acte et des scènes ; supprimer l'un sans nettoyer
 * l'autre laisserait une séance annoncer un acte qui n'existe plus. On élargit
 * le typage **localement** plutôt que d'importer `SessionSlice` — l'importer
 * fermerait un cycle entre les deux modules, et c'est le geste déjà retenu dans
 * `entitySlice`.
 */
type AvecSeances = TrameSlice & { sessions: GameSession[]; rencontres?: RencontrePreparee[] };

/**
 * Ce que la capture d'une scène improvisée doit voir chez ses voisins.
 *
 * Même geste que `AvecSeances` juste au-dessus, et pour la même raison :
 * importer les slices d'atlas et de séance fermerait un cycle. Tout y est
 * facultatif — une campagne sans atlas doit pouvoir marquer une scène.
 */
type AvecLaTable = TrameSlice & {
    atlasMaps?: AtlasMap[];
    selectedAtlasMapId?: string | null;
    sessions?: GameSession[];
    /*
      Déclarés par leur FORME et non par leur type, volontairement : la trame n'a
      besoin que d'un identifiant et d'un nom pour écrire au journal. Importer
      `Player` et `Entity` ferait dépendre ce fichier de deux modèles entiers
      pour deux champs.
    */
    players?: { characters?: { id: string; name: string }[] }[];
    entities?: { id: string; name: string }[];
};

/** Retire un acte et ses scènes des prévisions de toutes les séances. */
function oublierDansLesSeances(
    sessions: GameSession[],
    { acteId, sceneIds }: { acteId?: string; sceneIds?: Set<string> },
): GameSession[] {
    return sessions.map(s => {
        const perdSonActe = !!acteId && s.acteId === acteId;
        const prevues = s.scenesPrevuesIds ?? [];
        const restantes = sceneIds ? prevues.filter(id => !sceneIds.has(id)) : prevues;
        if (!perdSonActe && restantes.length === prevues.length) return s;
        return {
            ...s,
            ...(perdSonActe ? { acteId: undefined } : {}),
            scenesPrevuesIds: restantes,
        };
    });
}

// ─────────────────────────────────────────────
// State
// ─────────────────────────────────────────────

export interface TrameSliceState {
    actes: Acte[];
    scenes: Scene[];
}

// ─────────────────────────────────────────────
// Actions
// ─────────────────────────────────────────────

export interface TrameSliceActions {
    /** Rend l'identifiant attribué : l'écran a besoin d'ouvrir ce qu'il vient de créer. */
    ajouterActe: (campaignId: string, titre: string) => string;
    modifierActe: (id: string, updates: Partial<Omit<Acte, 'id' | 'campaignId'>>) => void;
    /** Supprime l'acte **et ses scènes** — voir `scenesEmportees` pour l'annoncer avant. */
    supprimerActe: (id: string) => void;
    deplacerActe: (id: string, sens: 'haut' | 'bas') => void;

    ajouterScene: (acteId: string, titre: string, origine?: OrigineDeScene) => string;
    modifierScene: (id: string, updates: Partial<Omit<Scene, 'id' | 'campaignId' | 'creeeLe'>>) => void;
    supprimerScene: (id: string) => void;
    deplacerScene: (id: string, sens: 'haut' | 'bas') => void;
    /** Déplace une scène vers un autre acte, à la fin. */
    rattacherSceneAUnActe: (id: string, acteId: string) => void;
    /**
     * Pose une scène juste après une autre — dans l'acte de celle-ci.
     *
     * Le geste du graphe : *glisser une scène sur une autre.* Il couvre le
     * changement de rang **et** le changement d'acte, voir `placerLaSceneApres`.
     */
    placerLaSceneApres: (id: string, cibleId: string) => void;

    /* ---- « Cette scène mène à celle-là », depuis le 2026-09-22 ---------- */

    /**
     * Ouvre une sortie de `id` vers `versId`, avec sa condition.
     *
     * ⚠️ **Une scène peut en avoir plusieurs** — c'est la demande même : *« une
     * scène A mène vers une scène B ou une scène C »*.
     */
    ajouterUnEnchainement: (id: string, versId: string, libelle?: string) => void;
    retirerUnEnchainement: (id: string, versId: string) => void;
    libellerUnEnchainement: (id: string, versId: string, libelle: string) => void;

    /* ---- Le parcours réel, depuis le 2026-08-17 ------------------------- */

    /** On y est. Rouvre une scène terminée si c'est elle qu'on désigne. */
    ouvrirLaScene: (id: string, seanceId?: string) => void;
    /** La scène est finie — elle se barre. */
    terminerLaScene: (id: string) => void;
    /** Une scène née en cours de partie, ouverte dans la foulée. Rend son identifiant. */
    /**
     * Une scène née en cours de partie, ouverte dans la foulée. Rend son
     * identifiant.
     *
     * **Le titre est facultatif, et c'est tout l'objet du § 3 du plan du
     * 2026-08-08** : *« une scène improvisée se crée en un clic, sans rien
     * taper »*. Sans titre, elle prend celui du lieu sur la table, et capture
     * l'état — lieu, PNJ en piste, PJ présents, ambiance en cours.
     */
    creerSceneImprovisee: (acteId: string, titre?: string, seanceId?: string) => string;
    /**
     * Une copie du contenu, état de jeu vierge, posée juste après l'originale.
     * Rend son identifiant, ou `''` si la scène source n'existe pas.
     */
    clonerLaScene: (id: string) => string;
    /** Suspend les scènes en cours d'une campagne — la séance s'arrête. */
    suspendreLesScenesDeLaCampagne: (campaignId: string) => void;
    /** Relance les scènes en pause d'une campagne — une séance s'ouvre. */
    reprendreLesScenesDeLaCampagne: (campaignId: string, seanceId: string) => void;
}

export type TrameSlice = TrameSliceState & TrameSliceActions;

// ─────────────────────────────────────────────
// Creator
// ─────────────────────────────────────────────

export const createTrameSlice: CreateurDeSlice<TrameSlice> = (set, get) => ({
    actes: [],
    scenes: [],

    ajouterActe: (campaignId, titre) => {
        const id = `acte-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const acte: Acte = {
            id,
            campaignId,
            ordre: prochainOrdre(actesOrdonnes(get().actes, campaignId)),
            titre,
            resume: '',
        };
        set((state) => ({ actes: [...state.actes, acte] }));
        return id;
    },

    /*
      **Achever un acte termine toutes ses scènes.** Règle de David du
      2026-08-17, et c'est une cascade au même titre que la suppression : le
      nombre s'annonce AVANT, par `scenesACloreAvecLActe`, sinon on découvre
      après coup que six scènes jamais jouées viennent d'être barrées.

      Elle ne se déclenche qu'au **passage** à `acheve` : rééditer le titre d'un
      acte déjà achevé ne doit pas re-terminer des scènes qu'on aurait rouvertes
      depuis. Et l'inverse ne se déduit pas — dé-marquer l'acte ne ressuscite
      rien, parce qu'on ne saurait pas lesquelles ressusciter.
    */
    modifierActe: (id, updates) =>
        set((state) => {
            const avant = state.actes.find((a) => a.id === id);
            const actes = state.actes.map((a) => (a.id === id ? { ...a, ...updates } : a));
            if (!avant || updates.acheve !== true || avant.acheve === true) return { actes };

            const quand = Date.now();
            return {
                actes,
                scenes: state.scenes.map((s) => (s.acteId === id ? terminer(s, quand) : s)),
            };
        }),

    /*
      **Cascade, et assumée.** Une scène dont l'acte a disparu n'apparaîtrait sur
      aucun écran tout en pesant dans la base : elle serait perdue *et*
      invisible. On la supprime avec son acte, et c'est l'écran qui annonce le
      nombre avant de demander confirmation — `scenesEmportees` est là pour ça.
    */
    supprimerActe: (id) =>
        (set as unknown as (fn: (state: AvecSeances) => Partial<AvecSeances>) => void)((state) => {
            const emportees = new Set(state.scenes.filter((s) => s.acteId === id).map((s) => s.id));
            /* La cascade laisse autant de flèches pendantes qu'elle emporte de
               scènes : on recoud celles qui restent. */
            const recousues = enchainementsSansLesScenes(state.scenes, emportees);
            return {
                actes: state.actes.filter((a) => a.id !== id),
                scenes: state.scenes
                    .filter((s) => s.acteId !== id)
                    .map((s) => {
                        const maj = recousues.find((r) => r.id === s.id);
                        return maj ? { ...s, enchainements: maj.enchainements } : s;
                    }),
                // Une séance qui annoncerait un acte disparu afficherait un vide
                // sans dire pourquoi. On oublie la référence en même temps que
                // sa cible.
                sessions: oublierDansLesSeances(state.sessions ?? [], { acteId: id, sceneIds: emportees }),
                // Les rencontres des scènes emportées deviennent libres, jamais effacées.
                rencontres: rencontresSansLesScenes(state.rencontres, emportees),
            };
        }),

    deplacerActe: (id, sens) => {
        const acte = get().actes.find((a) => a.id === id);
        if (!acte) return;
        const echange = deplacer(actesOrdonnes(get().actes, acte.campaignId), id, sens);
        if (echange.length === 0) return;
        set((state) => ({
            actes: state.actes.map((a) => {
                const nouveau = echange.find((e) => e.id === a.id);
                return nouveau ? { ...a, ordre: nouveau.ordre } : a;
            }),
        }));
    },

    ajouterScene: (acteId, titre, origine = 'preparee') => {
        const acte = get().actes.find((a) => a.id === acteId);
        // Sans acte, la scène serait orpheline dès sa naissance. On ne crée rien
        // plutôt que de fabriquer un rattachement à un acte inventé.
        if (!acte) return '';

        const id = `scene-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const scene: Scene = {
            id,
            // `campaignId` est repris de l'acte, jamais reçu en paramètre : c'est
            // la seule façon que les deux liens ne se contredisent pas.
            campaignId: acte.campaignId,
            acteId,
            ordre: prochainOrdre(scenesOrdonnees(get().scenes, acteId)),
            titre,
            resume: '',
            origine,
            entiteIds: [],
            indiceIds: [],
            creeeLe: Date.now(),
        };
        set((state) => ({ scenes: [...state.scenes, scene] }));
        return id;
    },

    modifierScene: (id, updates) =>
        set((state) => ({
            scenes: state.scenes.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        })),

    /*
      ⛔ **Supprimer une scène doit effacer les flèches qui la visaient.** Sans
      ça, toutes celles qui y menaient gardent une sortie vers le vide, et le
      meneur la lit comme une sortie valide jusqu'à cliquer. *Une suppression qui
      laisse des renvois pendants est la forme la plus courante du défaut muet
      dans ce dépôt* — la purge d'un pilote l'a montré le 2026-09-18.
    */
    supprimerScene: (id) =>
        (set as unknown as (fn: (state: AvecSeances) => Partial<AvecSeances>) => void)((state) => {
            const disparues = new Set([id]);
            const recousues = enchainementsSansLesScenes(state.scenes, disparues);
            return {
                scenes: state.scenes
                    .filter((s) => s.id !== id)
                    .map((s) => {
                        const maj = recousues.find((r) => r.id === s.id);
                        return maj ? { ...s, enchainements: maj.enchainements } : s;
                    }),
                sessions: oublierDansLesSeances(state.sessions ?? [], { sceneIds: disparues }),
                // Ses rencontres deviennent libres, jamais effacées (2026-10-12).
                rencontres: rencontresSansLesScenes(state.rencontres, disparues),
            };
        }),

    deplacerScene: (id, sens) => {
        const scene = get().scenes.find((s) => s.id === id);
        if (!scene) return;
        const echange = deplacer(scenesOrdonnees(get().scenes, scene.acteId), id, sens);
        if (echange.length === 0) return;
        set((state) => ({
            scenes: state.scenes.map((s) => {
                const nouveau = echange.find((e) => e.id === s.id);
                return nouveau ? { ...s, ordre: nouveau.ordre } : s;
            }),
        }));
    },

    rattacherSceneAUnActe: (id, acteId) => {
        const acte = get().actes.find((a) => a.id === acteId);
        if (!acte) return;
        const ordre = prochainOrdre(scenesOrdonnees(get().scenes, acteId));
        set((state) => ({
            scenes: state.scenes.map((s) =>
                // Les deux liens bougent ensemble : une scène rattachée à l'acte
                // d'une autre campagne sans que `campaignId` suive disparaîtrait
                // de tous les écrans qui filtrent par campagne.
                s.id === id ? { ...s, acteId, campaignId: acte.campaignId, ordre } : s,
            ),
        }));
    },

    placerLaSceneApres: (id, cibleId) => {
        const aEcrire = placerApres(get().scenes, id, cibleId);
        if (aEcrire.length === 0) return;

        set((state) => ({
            scenes: state.scenes.map((s) => {
                const maj = aEcrire.find((e) => e.id === s.id);
                if (!maj) return s;
                if (!maj.acteId) return { ...s, ordre: maj.ordre };
                /* Les deux liens bougent ensemble — même règle que
                   `rattacherSceneAUnActe` : une scène dont `campaignId` ne suit
                   pas son acte disparaît de tous les écrans qui filtrent. */
                const acte = get().actes.find((a) => a.id === maj.acteId);
                return acte
                    ? { ...s, acteId: acte.id, campaignId: acte.campaignId, ordre: maj.ordre }
                    : { ...s, ordre: maj.ordre };
            }),
        }));
    },

    /*
      **Les trois gestes d'un enchaînement.** Tout le calcul est dans
      `enchainementsDeLaTrame` : ici on ne fait que poser ce qu'il rend. Un geste
      sans effet — vers soi-même, ou une sortie qui existe déjà — n'écrit rien.
    */
    ajouterUnEnchainement: (id, versId, libelle) => {
        const scene = get().scenes.find((s) => s.id === id);
        if (!scene) return;
        const updates = enchainementAjoute(scene, versId, libelle);
        if (!updates) return;
        set((state) => ({
            scenes: state.scenes.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        }));
    },

    retirerUnEnchainement: (id, versId) => {
        const scene = get().scenes.find((s) => s.id === id);
        if (!scene) return;
        const updates = enchainementRetire(scene, versId);
        if (!updates) return;
        set((state) => ({
            scenes: state.scenes.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        }));
    },

    libellerUnEnchainement: (id, versId, libelle) => {
        const scene = get().scenes.find((s) => s.id === id);
        if (!scene) return;
        const updates = enchainementLibelle(scene, versId, libelle);
        if (!updates) return;
        set((state) => ({
            scenes: state.scenes.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        }));
    },

    /* ─────────────────────────────────────────────
       Le parcours réel
       ───────────────────────────────────────────── */

    /*
      **Ouvrir une scène laisse une trace au journal** — le trou trouvé par David
      le 2026-09-12. Sans elle, une scène jouée mais silencieuse n'apparaissait
      pas dans la revue de séance : `preparerLaRevue` part des événements, jamais
      de la trame. Le filet prévu par le plan du 08/08 — *scinder à la revue ce
      qu'on a oublié de marquer* — était donc absent dans le seul cas qui
      l'exigeait. Voir `logic/journalDeLaTrame.ts`.
    */
    ouvrirLaScene: (id, seanceId) => {
        /*
          ⚠️ **L'entrée se décide sur l'état d'AVANT**, parce que c'est lui qui
          dit s'il se passe quelque chose : une scène déjà en cours ne bouge pas,
          et une scène terminée est *rouverte*, pas ouverte.
        */
        const avant = get() as AvecLaTable;
        const scene = avant.scenes.find((s) => s.id === id);
        /*
          **Le décor de la scène, résolu ICI.** Le journal ne doit pas porter des
          identifiants : « PJ présents : Nel Varga, Idris Koa » se relit six mois
          plus tard, « PJ présents : temoin-pj-1 » non. Et c'est le magasin qui
          sait résoudre — la fonction pure, elle, reste éprouvable sans lui.
        */
        const entree = entreePourLOuvertureDeScene(scene, {
            acte: avant.actes.find((a) => a.id === scene?.acteId),
            lieu: avant.atlasMaps?.find((m) => m.id === scene?.lieuId),
            personnages: (avant.players ?? []).flatMap((p) => p.characters ?? []),
            entites: avant.entities ?? [],
        });

        set((state) => {
            const quand = Date.now();
            return { scenes: state.scenes.map((s) => (s.id === id ? ouvrir(s, quand, seanceId) : s)) };
        });

        /*
          ⛔ **Hors du `set`, et ce n'est pas un détail de style.** Un `set` de
          Zustand est un calcul d'état ; y glisser une écriture au journal en
          ferait un effet de bord que chaque test déclencherait — la leçon déjà
          payée par la sonnerie du minuteur, qui sonne depuis le battement et
          jamais depuis `tickTimer`.

          ⚠️ Et sous garde d'enregistrement : `addEvent` laisse passer les
          `SYSTEM` à l'arrêt, si bien que préparer sa trame un dimanche après-midi
          ajouterait des lignes à un journal archivé des semaines plus tôt. Le
          même garde protège déjà « Campagne activée ».
        */
        if (entree && useJournalStore.getState().isRecording) {
            useJournalStore.getState().addEvent(entree);
        }
    },

    /*
      **Et la frontière de sortie se marque aussi** — décision de David le
      2026-09-12, dans la foulée de l'entrée d'ouverture. Elle porte le seul fait
      que l'ouverture ne pouvait pas connaître : la durée jouée.
    */
    terminerLaScene: (id) => {
        /*
          ⚠️ `quand` est calculé UNE fois et partagé : l'entrée dit la durée
          arrêtée à l'instant même où le passage se ferme. Deux `Date.now()`
          donneraient deux instants, et la trace mentirait de quelques
          millisecondes sur ce que la trame enregistre.
        */
        const quand = Date.now();
        const avant = get();
        const scene = avant.scenes.find((s) => s.id === id);
        const entree = entreePourLaFermetureDeScene(scene, quand);

        set((state) => ({
            scenes: state.scenes.map((s) => (s.id === id ? terminer(s, quand) : s)),
        }));

        /* Hors du `set`, et sous garde d'enregistrement — voir `ouvrirLaScene`. */
        if (entree && useJournalStore.getState().isRecording) {
            useJournalStore.getState().addEvent(entree);
        }

        /*
          **L'usure des jauges de Clock-OS — la seule chose de l'application qui
          attendait qu'une scène se termine.**

          *Portée demandée par David le 2026-09-15* : une jauge peut déclarer ce
          qu'une scène lui coûte — une ration par scène, un segment de rituel par
          scène.

          ⚠️ **On l'accroche au vrai passage, pas à un second bouton.** Le
          panneau des réserves de table en portait un, écrit le 2026-08-15 sous
          le commentaire *« rien dans l'application ne sait quand une scène se
          termine »*. C'était vrai ce jour-là ; la trame est arrivée deux jours
          plus tard. *Un second geste pour « fin de scène » aurait garanti qu'un
          soir on presse l'un et pas l'autre.*

          ⚠️ **Et seulement si la scène se ferme VRAIMENT.** `terminerLaScene`
          est idempotente — une scène déjà close se rend telle quelle — mais
          l'usure, elle, ne l'est pas : sans cette garde, rouvrir le panneau et
          recliquer « Terminer » mangerait une seconde ration en silence.
        */
        /*
          ⚠️ **Et seulement sur les jauges de SA campagne** (Clock-OS, § 350, T7) : depuis que
          l'horloge suit la campagne, l'horloge ouverte peut être celle d'une autre.
        */
        if (scene && !scene.termineeLe && lHorlogeOuverteEstCelleDe(useClockStore.getState(), scene.campaignId)) {
            annoncerLUsureDesJauges(useClockStore.getState().laSceneSeTermine());
        }
    },

    /*
      **Improvisée ET ouverte du même geste.** C'est tout l'intérêt : on
      l'improvise parce qu'on y est déjà. Deux actions séparées auraient laissé
      exister l'état « scène improvisée jamais ouverte », qui ne veut rien dire.

      `ajouterScene` refuse déjà un acte inexistant et rend `''` — on suit sa
      décision au lieu de la contredire.
    */
    creerSceneImprovisee: (acteId, titre, seanceId) => {
        const voisin = get() as AvecLaTable;
        const atlasMaps = voisin.atlasMaps ?? [];

        /*
          **L'état de la table est relevé AVANT de créer la scène**, parce que
          créer en ouvre une : la capture doit décrire le moment où le meneur a
          cliqué, pas celui d'après.
        */
        const seance = (voisin.sessions ?? []).find(x => x.id === seanceId);
        const capture = releverLaTableMaintenant({
            atlasMaps,
            lieuSelectionne: voisin.selectedAtlasMapId,
            personnagesDeLaSeance: seance?.sessionEntityIds,
        });

        /*
          **Le titre du lieu plutôt qu'une invite à taper.** Le § 3 le disait :
          *« tout ce qui demande de la frappe pendant que les joueurs attendent
          ne sera pas fait. »* Le meneur corrigera à la revue de fin de séance,
          qui sait éditer le titre sur place ; ce qu'il lui faut d'ici là, c'est
          reconnaître la scène dans une liste.
        */
        const nomDuLieu = capture.lieuId
            ? atlasMaps.find(m => m.id === capture.lieuId)?.name
            : undefined;
        const voulu = titre?.trim() || titreParDefaut(nomDuLieu, new Date());

        // Un homonyme dans la même campagne casserait la résolution par nom de
        // la Forge — deux scènes prises au même endroit dans la soirée est le
        // cas le plus probable, et le moins visible.
        const pris = get().scenes
            .filter((s) => s.campaignId === get().actes.find((a) => a.id === acteId)?.campaignId)
            .map((s) => s.titre);
        const id = get().ajouterScene(
            acteId,
            pris.includes(voulu) ? titreDisponible(voulu, pris) : voulu,
            'improvisee',
        );
        if (!id) return '';

        get().modifierScene(id, capture);
        get().ouvrirLaScene(id, seanceId);
        return id;
    },

    clonerLaScene: (id) => {
        const source = get().scenes.find((s) => s.id === id);
        if (!source) return '';

        const voisines = scenesOrdonnees(get().scenes, source.acteId);
        const nouvelId = `scene-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const clone = cloner(
            source,
            nouvelId,
            titreDisponible(source.titre, voisines.map((s) => s.titre)),
            source.ordre + 1,
            Date.now(),
        );

        (set as unknown as (fn: (state: AvecSeances) => Partial<AvecSeances>) => void)((state) => ({
            // Les rencontres de la scène suivent le clone, recopiées (2026-10-12).
            rencontres: [...(state.rencontres ?? []), ...rencontresDuClone(state.rencontres, id, nouvelId, Date.now())],
            scenes: [
                // Le clone se pose JUSTE APRÈS son original, pas à la fin : une
                // scène clonée l'est pour être rejouée là où elle est, et la
                // retrouver dix lignes plus bas serait la perdre.
                ...state.scenes.map((s) =>
                    s.acteId === source.acteId && s.ordre > source.ordre ? { ...s, ordre: s.ordre + 1 } : s),
                clone,
            ],
        }));
        return nouvelId;
    },

    suspendreLesScenesDeLaCampagne: (campaignId) =>
        set((state) => ({ scenes: suspendreLesScenes(state.scenes, campaignId, Date.now()) })),

    reprendreLesScenesDeLaCampagne: (campaignId, seanceId) =>
        set((state) => ({ scenes: reprendreLesScenes(state.scenes, campaignId, seanceId, Date.now()) })),
});
