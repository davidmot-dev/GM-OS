import { SessionOSState } from '../modules/session/useSessionOSStore';
import type { DocumentIA } from './documentsIA';
import type { SessionMessage } from './session.types';
import { MusicState } from '../modules/music/useMusicStore';
import { CombatState } from '../modules/combat/useCombatStore';
import { LightState } from '../modules/light/useLightStore';
import { MapState } from '../modules/map/useMapStore';
import { ImageState } from '../modules/image/useImageStore';
import { SoundState } from '../modules/sound/useSoundStore';
import { AmbientState } from '../modules/ambient/useAmbientStore';
import { StoryboardState } from '../modules/storyboard/useStoryboardStore';
import { ToastState } from '../stores/useToastStore';
import { FavoriteState } from '../modules/favorite/useFavoriteStore';
import { JournalState } from '../modules/journal/useJournalStore';
import { ObsidianState } from '../modules/session/useObsidianStore';
import { TacticalAIState } from '../modules/tactical-ai/useTacticalAIStore';
import { TaxonomyState } from '../modules/tactical-ai/useTaxonomyStore';
import { VoiceState } from '../modules/voice/useVoiceStore';
import { ClockState } from '../store/useClockStore';
import { ImageBridge } from '../modules/image/types';
import { WebState } from '../modules/web/useWebStore';
import type { MusicEngine } from '../modules/music/MusicEngine';
import type { DiceEngine } from '../modules/dice/DiceEngine';
// Import de type seul, à travers la frontière des projets TypeScript :
// `mcpActivity` est volontairement sans dépendance à `electron` ni à `node`,
// et c'est le contrat du canal `mcp:activity` qu'on veut partager, pas du code.
import type { EvenementMcp } from '../../electron/mcpActivity';
// Même parti pris que le voisin : c'est le contrat du canal `ai:proxy-request`
// qu'on partage, pas du code. `hotesDesFournisseurs` ne dépend ni d'electron ni
// de node.
import type { FournisseurReseau } from '../../electron/hotesDesFournisseurs';
import type { GuideDuManuel } from '../../electron/guidesDuManuel';
import type { VerificationDuLivre, PropositionDeDecalage, DemandeDOuverture, OuvertureDuLivre, DemandeDePages, LectureDesPages } from '../modules/forge/rules/livres';
// Idem : `groupesDuCorpus` est pur, et c'est le contrat des canaux `purge:*`
// qu'on partage. Les deux types du bilan viennent du module qui les rend.
import type { InventaireDuCorpus, BilanDeQuarantaine } from '../../electron/groupesDuCorpus';

declare global {
    export interface DisplayInfo {
        id: string;
        bounds: {
            x: number;
            y: number;
            width: number;
            height: number;
        };
        label: string;
    }

    export type AIDocument = DocumentIA;

    export interface AIProxyResponse {
        ok: boolean;
        status?: number;
        statusText?: string;
        data: unknown;
    }

    export interface MCPTool {
        name: string;
        description: string;
        inputSchema: {
            type: "object";
            properties: Record<string, unknown>;
            required?: string[];
        };
    }

    export interface MCPCallResult {
        content: string;
    }

    export interface RemoteAction {
        type: string;
        payload?: unknown; // payload can be anything depending on the type
    }

    export interface NoteEntry {
        name: string;
        path: string;
        type: 'file' | 'directory';
        children?: NoteEntry[];
    }

    export interface ClientContext {
        deviceId: string;
        pseudo: string;
        role: 'combat' | 'narrative' | 'player' | 'remote';
        status: 'active' | 'ghost' | 'disconnected';
        lastSeen: number;
    }

    export interface SyncPayload {
        clock?: Partial<ClockState>;
        combat?: Partial<CombatState>;
        music?: Partial<MusicState>;
        sound?: Partial<SoundState>;
        ambient?: Partial<AmbientState>;
        whiteboard?: unknown;
        image?: Partial<ImageState>;
        light?: Partial<LightState>;
        storyboard?: Partial<StoryboardState>;
        session?: Partial<SessionOSState>;
        voiceLevel?: number;
        clients?: ClientContext[]; // The list of active clients for the MJ to see
    }

    interface AppBridge {
        image?: ImageBridge;
        /**
         * **Les calendriers fantastiques, sur le disque.**
         *
         * La lecture existait depuis toujours ; l'écriture arrive avec l'Atelier
         * le 2026-09-15. ⚠️ **Ce pont était accédé par transtypage en ligne**
         * dans `useClockStore` — deux fois — faute d'être déclaré ici : un
         * `window as unknown as { appBridge?: { clock?: ... } }` à chaque
         * appelant. *Un pont qu'on redeclare à chaque usage est un pont dont
         * personne ne vérifie la forme.*
         */
        clock?: {
            listCalendars: () => Promise<string[]>;
            loadCalendar: (id: string) => Promise<Record<string, unknown> | null>;
            saveCalendar: (
                id: string, data: unknown,
            ) => Promise<{ ok: boolean; motif?: string; chemin?: string }>;
            deleteCalendar: (id: string) => Promise<{ ok: boolean; motif?: string }>;
        };
        session?: {
            launchHubWindow: (tag?: string) => void;
            saveSession: (data: Record<string, unknown>) => Promise<boolean>;
            loadSession: () => Promise<Record<string, unknown> | null>;
        };
        /**
         * La sauvegarde automatique. Elle écrit un fichier, sans dialogue et
         * **sans jamais invoquer git** — le pont `git` qui vivait ici a vidé
         * l'application en mars 2026. Voir `electron/sauvegardeAutomatique.ts`.
         */
        sauvegarde?: {
            ecrire: (
                donnees: unknown,
                options?: { baisseAttendue?: boolean },
            ) => Promise<
                | { statut: 'ecrite'; chemin: string; octets: number }
                | { statut: 'refusee'; raison: string; octets: number; octetsPrecedents?: number }
            >;
            lister: () => Promise<{ nom: string; chemin: string; octets: number }[]>;
            ouvrirLeDossier: () => Promise<void>;
            surDemandeDeFermeture: (rappel: () => void) => void;
            fermetureTerminee: () => void;

            /**
             * **Le miroir des médias.** Les images ne voyagent pas dans la
             * sauvegarde de session : 261 Mo mesurés, et la rotation de douze en
             * ferait trois gigaoctets. Chaque image est copiée **une fois**.
             *
             * `mediasCopies` est ce qui rend l'incrément possible : sans elle il
             * faudrait relire 261 Mo à chaque passage.
             */
            mediasCopies?: () => Promise<string[]>;
            copierUnMedia?: (id: string, octets: ArrayBuffer) => Promise<
                | { ecrit: boolean; octets: number }
                | { statut: 'echec'; raison: string }
            >;
            inscrireAuCatalogue?: (fiches: unknown[]) => Promise<
                | { statut: 'ecrit'; medias: number }
                | { statut: 'echec'; raison: string }
            >;
            /** Le retour : sans lui, le miroir n'est qu'un dossier plein d'octets. */
            lireLeCatalogue?: () => Promise<Record<string, {
                id: string; name: string; type: string; size: number;
                createdAt?: number; tags?: string[]; campaignIds?: string[]; copieLe: string;
            }>>;
            lireUnMedia?: (id: string) => Promise<ArrayBuffer | null>;
        };
        /**
         * Ouvre un fichier avec l'application par défaut du système.
         *
         * ⚠️ Le verdict est rendu par `electron/ouvertureDeFichier.ts` : un
         * exécutable est refusé, parce qu'*une campagne s'importe et que son
         * chemin de fichier voyage avec elle.*
         */
        openFile?: (path: string) => Promise<{ ouvert: boolean; raison?: string }>;
        utils?: {
            formatFileUrl: (path: string) => string;
        };
        /**
         * Le manuel du meneur. **Lecture seule** : aucune ecriture n'existe en
         * regard, et c'est voulu.
         */
        aide?: {
            guides: () => Promise<GuideDuManuel[]>;
        };
        /** Instances privées, accessibles uniquement à la fenêtre native du MJ. */
        modulesDuJeu?: import('../modules/modulesDuJeu/protocole').PontDesModules;
        /** La semence d'une instance de répétition ; null sans GMOS_SEMENCE. */
        semence?: {
            lire: () => Promise<unknown | null>;
        };
        web?: {
            openExternal: (url: string) => void;
            saveList: (data: unknown) => Promise<boolean>;
            loadList: () => Promise<unknown>;
        };
        remote: {
            // `port` sert à charger l'app sur la tablette (Vite en dev) ;
            // `mediaPort` est celui du proxy média, toujours le SyncServer.
            getConnectionInfo?: () => Promise<{ ip: string; port: number; mediaPort?: number; mediaEpoch?: string }>;
            /**
             * @param role Sans lui, **tout le monde recoit**. Avec lui, seuls
             *             les clients de ce role. Le pont l'avalait jusqu'au
             *             2026-09-10, et `useNexusSynchronizer` devait donc
             *             passer par le pont generique pour envoyer une charge
             *             caviardee aux joueurs et la charge complete au meneur.
             *
             * ⚠️ La charge n'est pas toujours un `SyncPayload` nominal :
             * `useNexusSynchronizer` envoie un **differentiel** calcule champ a
             * champ, structurellement plus laxiste que le type. Le pont
             * generique l'acceptait en `any` ; on l'admet ici explicitement,
             * plutot que de faire mentir le type de l'autre appelant.
             */
            sendSync?: (payload: SyncPayload | Record<string, unknown>, role?: string) => void;
            /** S'abonne a la synchronisation du meneur. Rend sa fonction de retrait. */
            onBroadcastSync?: (rappel: (donnees: unknown) => void) => () => void;
            /** La liste des appareils connectes. Rend sa fonction de retrait. */
            onSyncClients?: (rappel: (clients: unknown[]) => void) => () => void;
            /** Le principal reclame une synchronisation complete. Rend sa fonction de retrait. */
            onRequestSync?: (rappel: () => void) => () => void;
            /** Redemande la liste des appareils — le moniteur de salon au montage. */
            requestClientSync?: () => void;
            /** Oublie les appareils deconnectes. */
            clearDisconnected?: () => void;
            /** ⚠️ Deconnecte **tous** les appareils de la table. */
            ejectAll?: () => void;
            /**
             * @param role Quand il est donné, **seuls les clients de ce rôle
             *             reçoivent l'action**. Sans lui, tout le monde reçoit
             *             — y compris les tablettes des joueurs.
             */
            broadcastUIAction?: (action: RemoteAction, role?: string) => void;
            /**
             * Un message de séance, remis par le serveur à ses seuls lecteurs
             * (`electron/destinatairesDesMessages.ts`). ⛔ Jamais
             * `broadcastUIAction` pour un message : il partirait à tous.
             */
            acheminerUnMessage?: (message: SessionMessage) => void;
            /** Une tablette de joueur vient de s'inscrire. Rend sa fonction de retrait. */
            onDemandeDuFil?: (rappel: (demande: unknown) => void) => () => void;
            /** Rend son fil à un appareil ; le serveur le refiltre (`destinatairesDesMessages`). */
            rendreLeFil?: (deviceId: string, messages: SessionMessage[]) => void;
            getDisplays: () => Promise<DisplayInfo[]>;
            onAction: (callback: (data: RemoteAction) => void) => () => void;
            // Ordre des arguments aligné sur preload.ts : (buffer, id).
            // La déclaration les inversait, sans conséquence jusqu'ici faute d'appelant.
            cacheMedia: (buffer: ArrayBuffer, id: string) => Promise<boolean>;
            removeActions: () => void;
        };
        relay?: {
            // Relais entre fenêtres locales par le process principal.
            // Le message est une chaîne DÉJÀ sérialisée — le relais refuse les
            // objets. Voir electron/WindowRelay.ts pour la raison mesurée.
            publish: (type: string, message: string) => void;
            // `senderRole` est estampillé par le process principal : il dit d'où
            // vient réellement le message, indépendamment de ce qu'il contient.
            onMessage: (callback: (message: string, senderRole: string) => void) => () => void;
        };
        pairing?: {
            getSecret: () => Promise<string>;
            rotate: () => Promise<string>;
            /** Le code du meneur de la tablette de la table (§ 256, T14). */
            etatDuCode?: () => Promise<{ regle: boolean }>;
            reglerLeCode?: (code: string | null) => Promise<{ ok: boolean; regle: boolean }>;
        };
        /** La télécommande du meneur sur l'écran du bas du Zenbook Duo (2026-09-25). */
        pupitre?: {
            ouvrir: () => Promise<{ ok: true } | { ok: false; raison: 'pas-d-ecran-du-bas' | 'pas-de-fenetre-mj' }>;
            fermer: () => Promise<boolean>;
            estOuvert: () => Promise<boolean>;
            surFermeture: (rappel: () => void) => () => void;
        };
        app?: {
            quit: () => void;
            onDisplayChanged: (callback: (count: number) => void) => () => void;
        };
        logger?: {
            info: (message: string, ...args: unknown[]) => void;
            warn: (message: string, ...args: unknown[]) => void;
            error: (message: string, ...args: unknown[]) => void;
            debug: (message: string, ...args: unknown[]) => void;
        };
        security?: {
            getSecret: (id: string) => Promise<string | null>;
            /**
             * Rend ce que l'écriture a fait, et non un `true` de politesse.
             *
             * Une valeur vide est **refusée** : l'écrire supprimait l'entrée en
             * silence, et le champ de saisie appelle à chaque frappe.
             */
            saveSecret: (id: string, value: string) => Promise<{ ecrit: boolean; ecarte?: string; raison?: string }>;
            deleteSecret: (id: string) => Promise<{ ecrit: boolean; ecarte?: string; raison?: string }>;
            /**
             * L'état du coffre et les NOMS de ses entrées — jamais les valeurs.
             *
             * Sans lui, un écran de réglages ne peut pas distinguer « aucune clé
             * n'a jamais été saisie » de « le coffre n'a pas pu être lu ». La
             * seconde phrase est celle qui évite de tout retaper — et de tout
             * perdre.
             */
            etatDuCoffre?: () => Promise<{
                etat: 'jamais-lu' | 'vide' | 'lu' | 'illisible';
                entrees: string[];
            }>;
        };
        /** Les chemins des livres (06/11/2026) : choisir, vérifier, proposer le décalage. */
        livres?: {
            choisir: (cheminActuel?: string) => Promise<string | null>;
            verifier: (chemin: string) => Promise<VerificationDuLivre>;
            proposerDecalage: (chemin: string) => Promise<PropositionDeDecalage>;
            ouvrir: (demande: DemandeDOuverture) => Promise<OuvertureDuLivre>;
            /** F4 (06/11/2026) : le texte des pages imprimées, pour confronter une fiche au livre. */
            lirePages?: (demande: DemandeDePages) => Promise<LectureDesPages>;
        };
        ai?: {
            listDocs: () => Promise<AIDocument[]>;
            /** Dossiers presents sous docs/systems/. */
            listSystems?: () => Promise<string[]>;
            /** Fichiers d'un dossier de `docs/`, sans récursion. */
            listDir?: (relativePath: string) => Promise<string[]>;
            /** Supprime un document. Réservé aux brouillons de la Forge. */
            deleteDoc?: (relativePath: string) => Promise<boolean>;
            /**
             * Crée les dossiers d'un corpus et rend ceux qui l'ont réellement
             * été — un dossier déjà présent n'y figure pas. C'est ce qui permet
             * de distinguer un corpus neuf d'un corpus rejoint.
             */
            createCorpus?: (dossiers: string[]) => Promise<string[]>;
            /**
             * Résout les sections citées par une fiche en pages du livre.
             *
             * `indexDisponible: false` distingue « pas d'index pour ce système »
             * de « aucune section résolue » : le premier n'accuse pas la fiche.
             */
            resolveSections?: (systeme: string, contenuFiche: string) => Promise<{
                indexDisponible: boolean;
                sources: string[];
                resolutions: {
                    demande: string;
                    statut: 'exact' | 'approche' | 'introuvable';
                    page?: number;
                    entree?: string;
                    score: number;
                }[];
                /** Pages citées au-delà de la pagination attestée par l'index. */
                pagesDouteuses: number[];
                plage: { min: number; max: number } | null;
            }>;
            readDoc: (filePath: string) => Promise<string | null>;
            writeDoc: (filePath: string, content: string) => Promise<boolean>;
            /**
             * Extrait le texte d'un PDF du corpus.
             *
             * ⛔ **Ce nom etait declare DEUX FOIS, `extractPdf` et
             * `extractPDF`.** Le preload n'exposait que le second, l'unique
             * appelant ecrivait le premier — et c'est ce fichier qui rendait
             * la faute invisible : *un contrat qui declare les deux
             * orthographes ne peut plus arbitrer entre elles.*
             */
            extractPdf: (filePath: string) => Promise<string>;
            /**
             * @param fournisseur Pour qui cet appel parle. **Obligatoire** : c'est
             *        lui qui autorise l'hôte visé (voir
             *        `electron/hotesDesFournisseurs.ts`). Un fournisseur absent de
             *        la table est refusé — ce qui fait échouer au développement
             *        tout chemin réseau ajouté sans y passer.
             */
            proxyRequest: (url: string, method: string, headers: Record<string, string>, body: unknown, fournisseur: FournisseurReseau) => Promise<AIProxyResponse>;
            /**
             * Contexte RAG pour la question en cours.
             * `query` est ce qui permet de trier par sujet plutôt que par ordre
             * alphabétique ; `systemPath`/`campaignPath` sont les chemins déclarés
             * sur la fiche de campagne, qui priment sur la déduction par nom.
             */
            /**
             * Ce que le livre dit d'une question, sans invoquer de modèle.
             *
             * Étage 2 de l'axe M : à défaut d'une fiche, la référence — « p. 142,
             * section Ivresse ». `indexDisponible` distingue « le livre n'en
             * parle pas » de « aucun index n'a été déposé », qui ne se
             * ressemblent pas.
             */
            chercherDansLIndex: (
                systeme: string,
                question: string,
            ) => Promise<{
                indexDisponible: boolean;
                trouvailles: { titre: string; page: number; mots: number }[];
            }>;
            searchContext: (
                systemId: string,
                campaignName: string,
                options?: {
                    query?: string;
                    systemName?: string;
                    systemPath?: string;
                    campaignPath?: string;
                    maxTokens?: number;
                    /**
                     * Le penchant du cortex qui pose la question.
                     *
                     * `campagne` monte les notes de la campagne à PARITÉ avec les
                     * fiches du corpus et laisse la pertinence trancher ; il ne
                     * les fait pas passer devant. Absent, rien ne change.
                     */
                    penchant?: 'regles' | 'campagne';
                },
                /**
                 * **Le contexte ET les fiches qui l'ont fourni.**
                 *
                 * Ne rendait qu'une chaîne : la liste des fiches retenues était
                 * calculée dans le processus principal puis jetée au dernier
                 * étage. L'écran ne pouvait donc pas dire d'où venait une
                 * réponse, ni qu'une fiche n'avait jamais été relue.
                 */
            ) => Promise<{ context: string; sources: { path: string; relu?: boolean; aRegenerer?: boolean; provenance: string; sujet?: string }[] }>;
            /** Reindexe `docs/`. La racine est fixe : rien ne la deplace. */
            reindex: () => Promise<boolean>;
            /**
             * Branche le coffre Obsidian **en plus** de `docs/` ; `null` l'éteint.
             * Rend toujours un verdict — un refus muet laisserait croire les
             * notes indexées alors que l'Oracle répondrait de sa mémoire.
             */
            coffreBrancher: (chemin: string | null) => Promise<{ accepte: boolean; raison?: string }>;
            coffreEtat: () => Promise<{ chemin: string | null; fichiers: number }>;
            /**
             * `options.json` pose `format: 'json'` côté Ollama — le décodage
             * est alors contraint par une grammaire, et la sortie ne peut plus
             * être autre chose que du JSON valide.
             */
            ollamaCapacites: (model: string, endpoint?: string) => Promise<string[] | null>;
            ollamaChat: (
                model: string,
                messages: { role: string; content: string; images?: string[] }[],
                endpoint?: string,
                options?: { json?: boolean; schema?: Record<string, unknown>; num_ctx?: number; num_predict?: number },
                requete?: { id: string; libelle: string },
            ) => Promise<string>;
            ollamaChatStream: (
                model: string,
                messages: { role: string; content: string; images?: string[] }[],
                endpoint?: string,
                options?: { num_ctx?: number; num_predict?: number },
                requete?: { id: string; libelle: string },
            ) => Promise<unknown>;
            /** Arrête une requête en vol. `false` si elle était déjà finie. */
            ollamaAbort?: (requeteId: string) => Promise<boolean>;
            /** Combien de requêtes tournent chez Ollama. */
            ollamaEnVol?: () => Promise<{ id: string; libelle: string; depuis: number }[]>;
            /**
             * Charge le modèle d'avance. **Facultatif** : un pont plus ancien
             * ne l'expose pas, et l'appelant doit le vérifier avant d'appeler.
             */
            ollamaPrechauffer?: (model: string, endpoint?: string, numCtx?: number) => Promise<boolean>;
            ollamaStatus: (endpoint?: string) => Promise<boolean>;
            ollamaListModels: (endpoint?: string) => Promise<string[]>;
            ollamaPull: (model: string, endpoint?: string) => Promise<boolean>;
            ollamaGenerateImage: (model: string, prompt: string, endpoint?: string, requete?: { id: string; libelle: string }) => Promise<string>;
            onStreamToken: (callback: (token: string) => void) => () => void;
        };
        sound?: {
            loadAudios: () => Promise<string[]>;
        };
        tactical?: {
            listSounds: () => Promise<string[]>;
        };
        light?: {
            request: (url: string, method: string, body?: unknown, headers?: Record<string, string>) => Promise<unknown>;
        };
        /** Alias du relais ci-dessus, pour l'afficheur Ulanzi. Un seul canal. */
        ulanzi?: {
            request: (url: string, method: string, body?: unknown, headers?: Record<string, string>) => Promise<unknown>;
            /** GM-OS va se fermer : dernière occasion de rendre l'afficheur. */
            surDemandeDeFermeture?: (rappel: () => void) => void;
            /** « J'ai rendu » — la fermeture n'attend pas le délai de sécurité. */
            fermetureTerminee?: () => void;
            /**
             * Dépose les icônes animées du signal sur l'afficheur, et dit **ce
             * qui manque encore**. Ne dépose que ce qui manque.
             *
             * `manquantes` vide est la seule preuve que le signal peut
             * s'afficher : c'est elle qui espace la veille du battement.
             *
             * **Facultatif** : un pont plus ancien ne l'expose pas.
             */
            deposerLesIcones?: (hote: string) => Promise<{ deposees: string[]; manquantes: string[] }>;
            /**
             * Un des trois boutons physiques a été pressé — relayé par Home
             * Assistant. Rend son propre retrait.
             *
             * **Facultatif** : un pont plus ancien ne l'expose pas.
             */
            surAppuiDeBouton?: (rappel: (bouton: string) => void) => () => void;
        };
        mcp?: {
            listTools: (serverName: string) => Promise<MCPTool[]>;
            callTool: (serverName: string, toolName: string, args: Record<string, unknown>) => Promise<MCPCallResult>;
            reauthenticate: () => Promise<{ success: boolean; message: string }>;
            restart: () => Promise<{ success: boolean; message: string }>;
            /*
              `checkStatus` a été retiré le 2026-08-29 : **il était déclaré ici
              et implémenté nulle part.** `preload.ts` n'expose que `listTools`,
              `callTool`, `reauthenticate`, `restart` et `onActivity`. Son seul
              lecteur — le voyant de la carte OBSIDIAN — testait donc une
              fonction absente, et affichait « hors-ligne » pour toujours.

              *Un type qui décrit une méthode inexistante est pire qu'un type
              manquant : le compilateur bénit l'appel qui ne marchera jamais.*
            */
            /** S'abonne au journal d'activité du pont. Rend la fonction de désabonnement. */
            onActivity?: (callback: (evenement: EvenementMcp) => void) => () => void;
        };
        /**
         * Le verrou de la souris des joueurs (Windows uniquement).
         *
         * `couper` rend `retourDans` : le nombre de millisecondes au bout
         * desquelles la coupure **se rend d'elle-même** si `confirmer` n'a pas
         * été appelé. C'est le filet qui rend l'erreur sans conséquence quand
         * deux souris portent le même nom.
         */
        souris?: {
            inventaire: () => Promise<{ id: string; nom: string; active: boolean }[]>;
            couper: (id: string) => Promise<{ ok: boolean; message?: string; retourDans?: number }>;
            confirmer: (id: string) => Promise<{ ok: boolean }>;
            rendre: (id: string) => Promise<{ ok: boolean; message?: string }>;
        };
        /**
         * La purge d'un corpus — `electron/purgeDesCorpus.ts`.
         *
         * ⚠️ Optionnelle comme ses voisines : hors Electron (le hub des joueurs,
         * la tablette), le pont n'existe pas. L'appelant doit le vérifier, et
         * `PurgeService` s'en charge une fois pour tous.
         */
        purge?: {
            inventaireDuCorpus: (relatif: string) => Promise<InventaireDuCorpus>;
            mettreEnQuarantaine: (relatif: string, chemins: string[], etiquette: string) => Promise<BilanDeQuarantaine>;
            dossiers: (racine: 'systems' | 'campaigns') => Promise<string[]>;
            ouvrirLaQuarantaine: () => Promise<void>;
        };
        obsidian?: {
            listNotes: (vaultPath?: string) => Promise<NoteEntry[]>;
            readNote: (relativePath: string, vaultPath?: string) => Promise<string | null>;
            writeNote: (relativePath: string, content: string, vaultPath?: string) => Promise<boolean>;
            ensureDirectory: (relativePath: string, vaultPath?: string) => Promise<boolean>;
            /** Le dossier existe-t-il ? `write-note` crée l'arborescence, donc il ne peut pas le dire. */
            vaultExists: (vaultPath?: string) => Promise<boolean>;
            selectVault: () => Promise<string | null>;
        };
        /**
         * Nexus-OS : Système de packaging & portabilité (.gmos)
         * Implémenté dans le main process Electron.
         */
        /** Deck-OS : les images des paquets importés (registre § 381), voir `electron/paquetsImportes.ts`. */
        paquets?: {
            ouvrir: () => Promise<string>;
            ecrireImage: (dossierId: string, nom: string, octets: Uint8Array) => Promise<void>;
            /** Tout ou rien. Un texte par carte ; `copie: false` : la sauvegarde des images reste à refaire. */
            clore: (paquets: { dossierId: string; textes: string[] }[]) => Promise<{ copie: boolean }>;
            abandonner: (dossierIds: string[]) => Promise<void>;
            /** `false` : rien d'effacé, un autre paquet cite encore ce dossier. */
            effacer: (dossierId: string, encoreCites: string[]) => Promise<boolean>;
            lireLesTextes: (dossierId: string) => Promise<string[]>;
            remettreEnPlace: (cites: string[]) => Promise<{ remis: string[]; introuvables: string[] }>;
        };
        nexus?: {
            /**
             * Streame un seul asset Media Hub vers le cache du main process.
             * À appeler pour chaque asset AVANT exportBundle.
             */
            registerAsset: (mediaHubId: string, dataUrl: string) => Promise<{ ok: boolean; error?: string }>;
            /** Vide le cache d'assets du main process. */
            clearAssets: () => Promise<{ ok: boolean }>;
            /**
             * Exporte une campagne dans un bundle .gmos.
             * Les Media Hub assets sont transférés via registerAsset avant cet appel.
             */
            exportBundle: (
                campaignId: string,
                outputPath: string,
                stateJson: string,
                manifestJson: string,
                assetRefs: string[]
            ) => Promise<import('../modules/system/archive/nexus.types').NexusExportResult>;
            /**
             * Importe un bundle .gmos et retourne son contenu brut.
             * @param filePath - Chemin du fichier .gmos à importer
             */
            importBundle: (filePath: string) => Promise<import('../modules/system/archive/nexus.types').NexusImportRaw>;
            /** Pose les images des paquets importés de l'archive. `neufs` : dossiers nés ici ; `refuses` : illisibles. */
            poserLesPaquets: (filePath: string, paquets: { dossierId: string; cartes: number }[]) => Promise<{ neufs: string[]; refuses: string[] }>;
            /** Ouvre un sélecteur de fichier pour choisir le chemin d'export. */
            selectExportPath: (bundleType?: 'campaign' | 'driver' | 'medias') => Promise<string | null>;
            /** Ouvre un sélecteur de fichier pour choisir un bundle .gmos à importer. */
            selectImportFile: () => Promise<string | null>;
        };
        npc?: {
            listDatabases: (category: string) => Promise<string[]>;
            loadDatabase: (category: string, name: string) => Promise<Record<string, string[]>>;
            selectAvatar: () => Promise<string | null>;
            saveAvatar: (buffer: ArrayBuffer, fileName: string) => Promise<string | null>;
        };
        logger?: {
            info: (message: string, ...args: unknown[]) => void;
            warn: (message: string, ...args: unknown[]) => void;
            error: (message: string, ...args: unknown[]) => void;
            debug: (message: string, ...args: unknown[]) => void;
        };
    }

    interface Window {
        appBridge?: AppBridge;
        useMusicStore: { getState: () => MusicState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<MusicState>) => void; subscribe: (cb: (s: MusicState) => void) => () => void };
        useLightStore: { getState: () => LightState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<LightState>) => void; subscribe: (cb: (s: LightState) => void) => () => void };
        useMapStore: { getState: () => MapState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<MapState>) => void; subscribe: (cb: (s: MapState) => void) => () => void };
        useImageStore: { getState: () => ImageState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<ImageState>) => void; subscribe: (cb: (s: ImageState) => void) => () => void };
        useSoundStore: { getState: () => SoundState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<SoundState>) => void; subscribe: (cb: (s: SoundState) => void) => () => void };
        useAmbientStore: { getState: () => AmbientState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<AmbientState>) => void; subscribe: (cb: (s: AmbientState) => void) => () => void };
        useStoryboardStore: { getState: () => StoryboardState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<StoryboardState>) => void; subscribe: (cb: (s: StoryboardState) => void) => () => void };
        useToastStore: { getState: () => ToastState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<ToastState>) => void; subscribe: (cb: (s: ToastState) => void) => () => void };
        useSessionOSStore: { getState: () => SessionOSState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<SessionOSState>) => void; subscribe: (cb: (s: SessionOSState) => void) => () => void };
        useCombatStore: { getState: () => CombatState & { applySnapshot?: (s: unknown) => void }; setState: (s: Partial<CombatState>) => void; subscribe: (cb: (s: CombatState) => void) => () => void };
        useClockStore: { getState: () => ClockState; setState: (s: Partial<ClockState>) => void; subscribe: (cb: (s: ClockState) => void) => () => void };
        useFavoriteStore: { getState: () => FavoriteState; setState: (s: Partial<FavoriteState>) => void; subscribe: (cb: (s: FavoriteState) => void) => () => void };
        useJournalStore: { getState: () => JournalState; setState: (s: Partial<JournalState>) => void; subscribe: (cb: (s: JournalState) => void) => () => void };
        useObsidianStore: { getState: () => ObsidianState; setState: (s: Partial<ObsidianState>) => void; subscribe: (cb: (s: ObsidianState) => void) => () => void };
        useTacticalAIStore: { getState: () => TacticalAIState; setState: (s: Partial<TacticalAIState>) => void; subscribe: (cb: (s: TacticalAIState) => void) => () => void };
        useTaxonomyStore: { getState: () => TaxonomyState; setState: (s: Partial<TaxonomyState>) => void; subscribe: (cb: (s: TaxonomyState) => void) => () => void };
        useVoiceStore: { getState: () => VoiceState; setState: (s: Partial<VoiceState>) => void; subscribe: (cb: (s: VoiceState) => void) => () => void };
        useWebStore: { getState: () => WebState; setState: (s: Partial<WebState>) => void; subscribe: (cb: (s: WebState) => void) => () => void };
        
        hueEngine?: { 
            applyScene: (id: string | null, isAutomatic?: boolean) => Promise<void>; 
            revertToManualScene: () => Promise<void>;
            revenirALEclairageNormal: () => Promise<void>;
            extinguishAll: () => Promise<void>;
            triggerFlash: (hex: string, duration?: number, intensity?: number) => Promise<void>;
            applyTacticalState: (hex: string, name: string, intensity?: number) => Promise<void>;
            clearTacticalState: () => Promise<void>;
        };
        soundEngine?: { 
            loadAudio: (id: string, path: string) => Promise<void>;
            play: (id: string, volume?: number, onEnded?: () => void) => void;
            stop: (id: string) => void;
            stopAll: () => void;
            setVolume: (id: string, volume: number) => void;
            setMasterVolume: (volume: number) => void;
        };
        musicEngine?: {
            setMasterVolume: (v: number) => void;
            setCrossfader: (v: number) => void;
            /** Mène la transition entière : fondu à puissance égale ET arrêt de la platine sortante. */
            crossfadeTo: (target: 'A' | 'B', durationMs: number) => void;
            positionDuCrossfader: () => number;
            resume: () => Promise<void>;
            deckA: MusicEngine['deckA'];
            deckB: MusicEngine['deckB'];
        };
        voiceEngine?: {
            initialize: () => Promise<void>;
            stop: () => void;
            refreshAvailableDevices: () => Promise<void>;
            updateOutputDevice: (id: string) => Promise<void>;
        };
        diceEngine?: Pick<typeof DiceEngine, 'roll' | 'rollFormula' | 'rollFromConfig'>;
    }
}

export {};
