/**
 * Nexus-OS — Service de Packaging & Portabilité
 *
 * Moteur principal d'export et d'import des campagnes au format `.gmos`.
 *
 * Architecture :
 * - Pattern Singleton (comme MediaCleanupService)
 * - Lecture des stores via .getState() — jamais de mutations lors de l'export
 * - Import exclusif : remplace les données de la campagne cible, ne fusionne pas
 * - Accès Electron via window.appBridge.nexus (pattern Bridge)
 *
 * Flux d'export :
 *   1. scrapeCampaignData()   — Extrait les slices Zustand
 *   2. collectAssetPaths()    — Liste tous les fichiers médias liés
 *   3. exportBundle()         — Orchestre et appelle le bridge IPC
 *
 * Flux d'import :
 *   1. importBundle()         — Valide, parse, remap les assets
 *   2. injectState()          — Injecte dans les stores (import exclusif)
 *
 * @module system/archive/NexusService
 */

import { clonerLaCampagne, type Fabrique } from './clonerLaCampagne';
import { rejouerLaCampagne } from './rejouerLaCampagne';
import { signalerDependancesConservees } from './versionsDesDependances';
import { recenserLArchive, enUneLigne, direLesIntrouvables } from './recensementDeLArchive';
import {
    rassemblerLesMedias, recenserLesMedias, planifierLImportDesMedias, pointerVersLesMediasEntres, completerImageOs,
    NEXUS_MEDIAS_EXTENSION, type NexusMediasState,
} from './archiveDesMedias';
import { useLightStore } from '../../light/useLightStore';
import { useImageStore } from '../../image/useImageStore';
import { useStoryboardStore } from '../../storyboard/useStoryboardStore';
import { instantaneAvant } from '../../session/logic/SessionBackupManager';
import { Logger } from '../../../utils/logger';
import { extraireLesSatellites, injecterLesSatellites } from './satellitesDeLaCampagne';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useClockStore } from '../../../store/useClockStore';
import { horlogesAEmporter, horlogesApresImport } from '../../clock/logic/horlogesDansLArchive';
import { useBestiaireStore } from '../../combat/useBestiaireStore';
import { useMediaStore } from '../../../stores/useMediaStore';
import { useSoundStore } from '../../sound/useSoundStore';
import { useJournalStore } from '../../journal/useJournalStore';
import { useMusicStore } from '../../music/useMusicStore';
import { gmToast } from '../../../stores/useToastStore';
import i18next from 'i18next';
import type {
    NexusManifest,
    NexusCampaignState,
    NexusExportOptions,
    NexusExportResult,
    NexusImportRaw,
    NexusImportResult,
    NexusProgress,
    NexusOperationPhase,
    AssetEntry,
    NexusConflict,
    NexusDriverState,
    NexusConflictResolution,
    OnConflictCallback,
    ArriveeDUneCampagne,
} from './nexus.types';
import {
    NEXUS_SCHEMA_VERSION,
    NEXUS_EXTENSION,
    DEFAULT_NEXUS_EXPORT_OPTIONS,
} from './nexus.types';
import type { GameDriver } from '../../../types/drivers';
import { exigerReferencesDeModules } from '../../modulesDuJeu/catalogue';
import { useModulesDuJeuMJ, importerLesModules } from '../../modulesDuJeu/magasins';
import { validerSauvegardeDesModules } from '../../modulesDuJeu/protocole';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';
import { gabaritComplet } from '../../session/store/gabaritsComplets';
import type {
    Campaign,
    Entity,
    Player,
    GameSession,
    AtlasMap,
    WikiEntry,
    TimelineEvent,
    Clue,
} from '../../session/store/types';
import type { DeckManifest } from '../../session/store/types';
import { DeckInterpreter } from '../../session/logic/DeckInterpreter';
import { effacerLesImages } from '../../session/import/imagesDesPaquets';
import { useMapStore } from '../../map/useMapStore';
import { echelleDeLaCarte, echellesAEmporter, registreApresImport } from '../../map/echelle/registreDesEchelles';

// ─────────────────────────────────────────────
// CONSTANTES INTERNES
// ─────────────────────────────────────────────

const GMOS_VERSION = '5.3.0';

/**
 * Chemins de destination dans l'archive pour chaque type d'asset.
 * Correspond à la structure définie dans le blueprint.
 */
const ASSET_PATHS = {
    profiles: 'assets/profiles',
    maps: 'assets/maps',
    decks: 'assets/decks',
    misc: 'assets/misc',
} as const;

// ─────────────────────────────────────────────
// PATTERN DE CHEMINS MALVEILLANTS
// ─────────────────────────────────────────────

/** Expressions régulières pour détecter les path traversal attacks */
const DANGEROUS_PATH_PATTERNS = [
    /\.\.\//g,      // ../
    /\.\.\\/g,      // ..\
    /^\/\//,        // //
    /^[a-zA-Z]:\//,  // Chemins absolus Windows lors de l'import
    /^\/(?!assets|manifest|state)/,  // Chemins absolus Unix hors des dossiers autorisés
];

// ─────────────────────────────────────────────
// SERVICE
// ─────────────────────────────────────────────

/**
 * **Verse une liste importée dans une liste existante, sans rien perdre.**
 *
 * Trois cas, et le troisième est celui qui manquait :
 *
 * - un élément de l'archive qui porte un identifiant **déjà présent** le
 *   remplace — c'est la version importée qu'on a demandée ;
 * - un élément **nouveau** s'ajoute ;
 * - un élément **absent de l'archive reste en place**. C'est tout le sujet :
 *   une archive de campagne décrit *une* campagne, elle n'a jamais eu vocation
 *   à définir toute la bibliothèque du meneur.
 *
 * Une archive **vide n'écrase rien** : même prudence que la restauration de
 * session, où une bibliothèque vide ne remplace jamais une pleine.
 */
function fusionnerParIdentifiant<T extends { id: string }>(
    importes: T[] | undefined,
    lire: () => T[],
    ecrire: (fusionnes: T[]) => void,
): void {
    if (!importes || importes.length === 0) return;

    const existants = lire();
    const parId = new Map(importes.map(e => [e.id, e]));
    const remplaces = existants.map(e => parId.get(e.id) ?? e);
    const dejaLa = new Set(existants.map(e => e.id));
    const nouveaux = importes.filter(e => !dejaLa.has(e.id));

    ecrire([...remplaces, ...nouveaux]);
}

/*
 * Les PNJ d'autres campagnes partaient caviardés (secrets du meneur vidés) pour
 * garder le réseau social entier. Depuis le lot E2 (2026-10-19, décision de
 * David), ils ne partent plus du tout : le lien est coupé à l'extraction.
 */

export class NexusService {
    private static instance: NexusService;

    /** Callback pour les mises à jour de progression (pour le HUD v2) */
    private progressCallback: ((progress: NexusProgress) => void) | null = null;

    /** Promise pour attendre une interaction utilisateur (ex: URLs distantes) */
    private interactionResolver: ((choice: 'localize' | 'ignore') => void) | null = null;

    /** ID de la campagne en cours d'export (pour lier les nouveaux médias) */
    private currentExportCampaignId: string | null = null;

    private constructor() {}

    public static getInstance(): NexusService {
        if (!NexusService.instance) {
            NexusService.instance = new NexusService();
        }
        return NexusService.instance;
    }

    /**
     * Enregistre un callback pour les mises à jour de progression.
     * Utilisé par le HUD v2 (non implémenté en V1).
     */
    public onProgress(callback: (progress: NexusProgress) => void): void {
        this.progressCallback = callback;
    }

    private emitProgress(
        phase: NexusOperationPhase,
        progress: number,
        message: string,
        extra?: Partial<NexusProgress>
    ): void {
        this.progressCallback?.({ phase, progress, message, ...extra });
    }

    /**
     * Appelé par le HUD pour résoudre une attente d'interaction.
     */
    public resolveInteraction(choice: 'localize' | 'ignore'): void {
        if (this.interactionResolver) {
            this.interactionResolver(choice);
            this.interactionResolver = null;
        }
    }

    // ─────────────────────────────────────────────
    // EXPORT : Scraping des données
    // ─────────────────────────────────────────────

    /**
     * Extrait toutes les données d'une campagne depuis les stores Zustand.
     * Opération en LECTURE SEULE. Ne mutate aucun store.
     *
     * @param campaignId - ID de la campagne à exporter
     * @returns Objet NexusCampaignState avec toutes les données liées
     * @throws Error si la campagne est introuvable
     */
    public scrapeCampaignData(campaignId: string): NexusCampaignState {
        const store = useSessionOSStore.getState();

        const campaign = store.campaigns.find((c: Campaign) => c.id === campaignId);
        if (!campaign) {
            throw new Error(`[NexusService] Campaign not found: ${campaignId}`);
        }

        // Niveau 1 : Données directement liées à la campagne
        const sessions = store.sessions.filter((s: GameSession) => s.campaignId === campaignId);
        const atlasMaps = store.atlasMaps.filter((m: AtlasMap) => m.campaignId === campaignId);
        const wikiEntries = store.wikiEntries?.filter((w: WikiEntry) => w.campaignId === campaignId) ?? [];
        const timelineEvents = store.timelineEvents?.filter((e: TimelineEvent) => e.campaignId === campaignId) ?? [];
        const clues = store.clues?.filter((cl: Clue) => cl.campaignId === campaignId) ?? [];

        /*
          **La trame, ajoutée le 2026-09-04.** Actes et scènes portent tous deux
          `campaignId` — volontairement redondant côté scène —, donc le filtre
          est le même que pour le reste du niveau 1.
        */
        const actes = store.actes?.filter((a: { campaignId: string }) => a.campaignId === campaignId) ?? [];
        const scenes = store.scenes?.filter((sc: { campaignId: string }) => sc.campaignId === campaignId) ?? [];
        /* Les rencontres préparées (2026-10-12) : de la préparation, elles
           voyagent avec la trame. */
        const rencontres = store.rencontres?.filter((r: { campaignId: string }) => r.campaignId === campaignId) ?? [];

        /*
          **Les journaux de seance, ajoutes le 2026-09-12.** Meme filtre que la
          trame — mais `campaignId` est FACULTATIF sur un journal : ceux d'avant
          le rattachement n'en portent pas, et ils restent donc chez eux. *Un
          journal rattache a tort serait pire qu'un journal absent.*
        */
        const journaux = useJournalStore.getState().journals
            .filter((j: { campaignId?: string }) => j.campaignId === campaignId);

        // Niveau 2 : Entités et joueurs
        const entities = store.entities.filter((e: Entity) => e.campaignId === campaignId);

        // Pour les joueurs, on extrait uniquement les personnages liés à cette campagne
        const players: Player[] = store.players
            .map((p: Player) => ({
                ...p,
                characters: p.characters.filter((c) => c.campaignId === campaignId),
            }))
            .filter((p: Player) => p.characters.length > 0);

        /*
          **Les PNJ d'autres campagnes ne partent plus : le lien est coupé** —
          décision de David du 2026-10-18 (lot E2 du chantier des archives). Ils
          partaient caviardés pour garder le réseau social entier ; une archive
          de campagne n'emporte désormais que la campagne, et une relation vers
          un PNJ qui n'y est pas est retirée de la copie emportée.
        */
        const entityIds = new Set(entities.map((e: Entity) => e.id));
        const entitiesEmportees = entities.map((e: Entity) => (e.relations?.some(r => r.targetId && !entityIds.has(r.targetId))
            ? { ...e, relations: e.relations.filter(r => !r.targetId || entityIds.has(r.targetId)) }
            : e));
        const relatedEntities: Entity[] = [];

        /*
          ⛔ **Deck-OS ne part plus avec la campagne** (2026-10-19, décision de
          David) : les paquets appartiennent au jeu et voyagent avec le pilote
          (`scrapeDriverData`). Leur état ne voyage nulle part.
        */

        // Niveau 4 : Snapshot des GameDrivers et SheetTemplates requis (manifeste uniquement)
        // Permet à l'importateur de vérifier la disponibilité des dépendances.
        const requiredDriverIds = campaign.system ? [campaign.system] : [];
        const requiredDriverData = (store.customGameDrivers ?? []).filter(
            (d) => requiredDriverIds.includes(d.id)
        );
        for (const pilote of requiredDriverData) exigerReferencesDeModules(pilote.modulesDuJeu);
        const allTemplateIds = [
            ...new Set([
                ...entities.map((e) => e.templateId).filter(Boolean) as string[],
                ...players.flatMap((p) =>
                    p.characters.map((c) => c.templateId).filter(Boolean)
                ) as string[],
            ]),
        ];
        const requiredTemplateData = (store.customSheetTemplates ?? []).filter(
            (t) => allTemplateIds.includes(t.id)
        );

        /*
          **Niveau 5 : TOUTES les atmosphères et TOUTES les playlists partent**,
          campagne ou pas. Elles sont l'environnement de jeu du meneur plus que
          celui d'une partie — le même orage sert dans trois campagnes.

          *Revu le 2026-09-05 (point N8) et laissé large, pour une raison qui
          n'existait pas quand ce code a été écrit* : depuis le 2026-09-04,
          **l'import fusionne par identifiant au lieu de remplacer**. Une
          bibliothèque large qui arrive chez quelqu'un ne détruit donc plus la
          sienne — elle s'y ajoute. C'était le danger, il est fermé.

          ⚠️ Ce qui reste vrai, et que le guide dit : envoyer un bundle envoie
          **toute** sa sonothèque. C'est de l'encombrement, plus une perte.
        */
        /*
          ⚠️ **Revu le 2026-10-19 (lot E2)** : seules celles **de cette campagne**
          partent. La bibliothèque commune voyagera dans l'archive des médias
          (`.gmos-medias`, lot E5), faite pour elle.
        */
        const atmospheres = (useSoundStore.getState().atmospheres ?? []).filter(a => a.campagneId === campaignId);
        const playlists = (useMusicStore.getState().playlists ?? []).filter(p => p.campagneId === campaignId);
        // L'échelle de ses cartes (chantier des échelles, T7) : absente si aucune n'en a.
        const echellesDesCartes = echellesAEmporter(atlasMaps, useMapStore.getState().echellesDesCartes);

        return {
            campaign,
            entities: entitiesEmportees,
            // Lot E2 : le butin, les messages, et ce qui vit dans les autres magasins.
            lootPool: (store.lootPool ?? []).filter(i => i.campaignId === campaignId),
            lootHistory: (store.lootHistory ?? []).filter(e => e.campaignId === campaignId),
            lootReserve: (store.lootReserve ?? []).filter(i => i.campaignId === campaignId),
            messages: (store.messages ?? []).filter(m => m.campaignId === campaignId),
            ...extraireLesSatellites(campaignId, scenes.map((sc: { id: string }) => sc.id)),
            players,
            sessions,
            atlasMaps,
            wikiEntries,
            timelineEvents,
            clues,
            actes,
            scenes,
            rencontres,
            journaux,
            relatedEntities,       // Méta : entités cross-campagne (pour info)
            requiredDriverData,    // Snapshot des drivers personnalisés requis
            ...(useModulesDuJeuMJ.getState().sauvegarde?.campagnes[campaignId] ? { modulesDuJeu: useModulesDuJeuMJ.getState().sauvegarde!.campagnes[campaignId] } : {}),
            requiredTemplateData,  // Snapshot des templates personnalisés requis
            atmospheres,           // Niveau 5 : Sound pads
            playlists,             // Niveau 5 : Music playlists
            ...(echellesDesCartes ? { echellesDesCartes } : {}),
            // Son horloge et son calendrier (Clock-OS, § 350, T5) : absents si elle n'en a jamais eu.
            ...horlogesAEmporter(useClockStore.getState(), campaignId),
        };
    }

    /**
     * Extrait les données d'un GameDriver et son template associé.
     */
    public scrapeDriverData(driverId: string): NexusDriverState {
        const store = useSessionOSStore.getState();
        const customGameDrivers = store.customGameDrivers ?? [];
        const customSheetTemplates = store.customSheetTemplates ?? [];

        const gameDriver = customGameDrivers.find((d: GameDriver) => d.id === driverId);
        if (!gameDriver) {
            throw new Error(`[NexusService] Driver not found: ${driverId}`);
        }
        exigerReferencesDeModules(gameDriver.modulesDuJeu);

        /*
          **La fiche du jeu part avec lui — celle que désigne `templateId`.**

          Elle était cherchée sous l'identifiant du PILOTE (« convention
          GM-OS »), qu'aucune fiche ne porte : une fiche a le sien (`tpl-…`),
          et le pilote la désigne par `templateId`. Relevé le 2026-10-13 : les
          six exports du jour ne contenaient que `gameDriver` — partager un jeu
          donnait un pilote sans fiche. L'ancienne règle reste en secours, pour
          un pilote dont la fiche porterait vraiment son identifiant.
        */
        const sheetTemplate = customSheetTemplates.find((t: SheetTemplate) => t.id === gameDriver.templateId)
            ?? customSheetTemplates.find((t: SheetTemplate) => t.id === driverId);

        /*
          **Le bestiaire voyage avec son jeu.** Il est deja indexe par
          `driver.id` : le ramasser ici ne demande qu'une lecture. On l'omet
          quand il est vide plutot que d'ecrire un tableau nul — *un bundle ne
          doit pas grossir de champs qui ne disent rien.*
        */
        const bestiaire = useBestiaireStore.getState().gabaritsDuJeu(driverId);

        /*
          **Les paquets de cartes du jeu partent avec lui** (2026-10-19, décision
          de David) : Deck-OS appartient au système, pas à la campagne. Les
          définitions seulement — les images sont livrées avec l'application.
          Les paquets universels n'appartiennent à aucun jeu : ils restent.

          Un paquet importé part avec ses images, que le pont copie depuis le
          disque (registre § 381, T10). Le texte de ses cartes reste au meneur.
        */
        const paquets = (store.decks ?? []).filter((d: DeckManifest) => d.systemId === driverId);

        return {
            gameDriver,
            sheetTemplate,
            ...(bestiaire.length ? { bestiaire } : {}),
            ...(paquets.length ? { paquets } : {}),
        };
    }


    // ─────────────────────────────────────────────
    // EXPORT : Moissonnage des assets (Harvest)
    // ─────────────────────────────────────────────

    /**
     * Collecte tous les chemins/IDs de médias référencés dans les données de campagne.
     * Implémente la "Cartographie des Dépendances d'Actifs" du blueprint (section 3).
     *
     * @param state - Données de campagne extraites par scrapeCampaignData
     * @returns Set des refs d'assets uniques (m-xxx IDs ou chemins locaux)
     */
    public collectAssetPaths(state: NexusCampaignState, usages?: Map<string, string>): Set<string> {
        const assets = new Set<string>();

        /* `usages` (2026-10-19) : à quoi sert chaque référence — pour que le
           bilan de l'export dise « 30 portraits de PNJ introuvables » plutôt
           qu'un nombre. La première trouvée l'emporte. */
        const addRef = (ref: string | undefined | null, usage = 'médias'): void => {
            if (!ref || !this.isValidAssetRef(ref)) return;
            assets.add(ref);
            if (usages && !usages.has(ref)) usages.set(ref, usage);
        };

        // Campaign-OS
        addRef(state.campaign.wallpaperUrl, 'fond de campagne');
        // ragPath est un dossier local — exclure (il peut être très volumineux)

        // NPC/PC-OS : avatars, portraits, tokens
        state.entities.forEach((e) => {
            addRef(e.avatar, 'portraits de PNJ');
        });

        state.players.forEach((p) => {
            p.characters.forEach((c) => {
                addRef(c.portraitUrl, 'portraits de personnages');
                addRef(c.tokenUrl, 'jetons de personnages');
            });
        });

        // Map-OS : fichiers de carte (Image ou Vidéo)
        state.atlasMaps.forEach((m) => {
            addRef(m.fileUrl, "cartes de l'Atlas");
        });

        // Wiki-OS : galeries d'images
        state.wikiEntries.forEach((w) => {
            w.imageUrls?.forEach((url) => addRef(url, 'images du wiki'));
        });

        // Clues-OS : médias d'indices
        state.clues.forEach((cl) => {
            addRef(cl.mediaUrl, "médias d'indices");
        });

        // Deck-OS : plus emporté avec la campagne (2026-10-19). Ses images sont livrées avec l'application.

        // Sound-OS : fichiers audio liés aux Sound Pads (filePath absolu)
        // On n'exporte que les chemins absolus valides (pas les chemins réseaux)
        state.atmospheres?.forEach((atmos) => {
            Object.values(atmos.pads).forEach((pad) => {
                if (pad.filePath) addRef(pad.filePath, 'sons');
            });
        });

        // Music-OS : URLs locales des Music Pads (type 'local' uniquement)
        // Les URLs 'link' (YouTube, Spotify, etc.) sont des liens distants — non-exportables
        state.playlists?.forEach((playlist) => {
            playlist.pads.forEach((pad) => {
                if (pad.type === 'local' && pad.url) addRef(pad.url, 'musiques');
            });
        });

        return assets;
    }

    /**
     * Vérifie qu'une référence d'asset est valide (m-xxx ID ou chemin local).
     * Exclut les URLs distantes (http/https).
     */
    private isValidAssetRef(ref: string): boolean {
        if (!ref) return false;
        if (ref.startsWith('http://') || ref.startsWith('https://')) return false;
        if (ref.startsWith('blob:')) return false;
        if (ref.trim() === '') return false;
        return true;
    }


    /**
     * Sépare les références d'assets en deux catégories :
     * - Chemins absolus (fichiers locaux accessibles par le main process)
     * - IDs Media Hub (m-xxx : Blobs stockés dans IndexedDB, inaccessibles par le main process)
     */
    private splitAssetRefs(refs: Set<string>): {
        absolutePaths: string[];
        mediaHubIds: string[];
    } {
        const absolutePaths: string[] = [];
        const mediaHubIds: string[] = [];

        for (const ref of refs) {
            if (/^m-/.test(ref)) {
                mediaHubIds.push(ref);
            } else {
                absolutePaths.push(ref);
            }
        }

        return { absolutePaths, mediaHubIds };
    }

    /**
     * Résout les IDs Media Hub (m-xxx) en data URLs base64.
     * Lit directement les Blobs depuis IndexedDB via useMediaStore.getMediaBlob().
     *
     * @param mediaHubIds - Liste des IDs m-xxx à résoudre
     * @param onProgress - Callback de progression optionnel
     * @returns Map: mediaHubId -> base64 data URL (les IDs non-résolvables sont omis)
     */
    public async resolveMediaHubAssets(
        mediaHubIds: string[],
        onProgress?: (resolved: number, total: number) => void
    ): Promise<Record<string, string>> {
        const mediaStore = useMediaStore.getState();
        const inlineAssets: Record<string, string> = {};
        let resolved = 0;

        for (const id of mediaHubIds) {
            try {
                const blob = await mediaStore.getMediaBlob(id);
                if (!blob) {
                    console.warn(`[NexusService] Media Hub ID non-résolvable : ${id}`);
                    resolved++;
                    onProgress?.(resolved, mediaHubIds.length);
                    continue;
                }

                // Convertir le Blob en base64 data URL
                const dataUrl = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result as string);
                    reader.onerror = () => reject(new Error(`FileReader échoué pour ${id}`));
                    reader.readAsDataURL(blob);
                });

                inlineAssets[id] = dataUrl;
                console.log(`[NexusService] Media Hub ID résolu : ${id} (${blob.size} octets)`);
            } catch (err) {
                console.error(`[NexusService] Erreur résolution ${id} :`, err);
            }

            resolved++;
            onProgress?.(resolved, mediaHubIds.length);
        }

        return inlineAssets;
    }

    /**
     * Détermine le dossier de destination dans l'archive pour un asset.
     * Utilisé par le bridge IPC (main process) pour organiser l'archive.
     * Exposé publiquement pour tests et pour le bridge lors de l'export.
     */
    public getAssetDestinationFolder(ref: string): string {
        if (ref.startsWith('assets/decks/')) return ASSET_PATHS.decks;

        const ext = ref.split('.').pop()?.toLowerCase() ?? '';
        const imageExts = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'];
        const videoExts = ['mp4', 'webm', 'mov'];

        if (imageExts.includes(ext)) {
            // Heuristique : les avatars/portraits sont probablement des profils
            if (ref.includes('avatar') || ref.includes('portrait') || ref.includes('token')) {
                return ASSET_PATHS.profiles;
            }
            return ASSET_PATHS.maps;
        }

        if (videoExts.includes(ext)) return ASSET_PATHS.maps;

        // IDs Media Hub (m-xxx) → profils par défaut
        if (ref.startsWith('m-')) return ASSET_PATHS.profiles;

        return ASSET_PATHS.misc;
    }

    // ─────────────────────────────────────────────
    // EXPORT : Construction du manifeste
    // ─────────────────────────────────────────────

    /**
     * Construit le manifeste de l'archive.
     * Les checksums réels sont calculés par le bridge IPC (accès natif au FS).
     * Ici, on fournit la liste et la structure attendues.
     */
    public buildManifest(
        state: NexusCampaignState,
        assetRefs: Set<string>
    ): Omit<NexusManifest, 'assetMap' | 'stats'> & { assetRefList: string[] } {
        return {
            schemaVersion: NEXUS_SCHEMA_VERSION,
            bundleId: `nexus-camp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            bundleType: 'campaign',
            campaignId: state.campaign.id,
            campaignName: state.campaign.name,
            exportedAt: new Date().toISOString(),
            gmosVersion: GMOS_VERSION,
            requiredDriverIds: state.campaign.system ? [state.campaign.system] : [],
            requiredTemplateIds: [
                ...new Set([
                    ...state.entities.map((e) => e.templateId).filter(Boolean) as string[],
                    ...state.players.flatMap((p) =>
                        p.characters.map((c) => c.templateId).filter(Boolean)
                    ) as string[],
                ]),
            ],
            assetRefList: Array.from(assetRefs),
        };
    }

    // ─────────────────────────────────────────────
    // EXPORT : Scan & Téléchargement des URLs distantes
    // ─────────────────────────────────────────────
    
    /**
     * Parcourt récursivement l'état de la campagne pour identifier les URLs distantes.
     * Cette méthode ne modifie pas l'état original mais retourne une liste d'URLs.
     */
    public scanForRemoteUrls(state: NexusCampaignState): string[] {
        const remoteUrls = new Set<string>();
        const httpRegex = /^https?:\/\//;

        const scan = (obj: unknown) => {
            if (!obj || typeof obj !== 'object') return;
            
            if (Array.isArray(obj)) {
                obj.forEach(scan);
                return;
            }

            Object.entries(obj as Record<string, unknown>).forEach(([cle, value]) => {
                if (cle === 'modulesDuJeu') return; // Les codes et textes privés ne sont pas des références de médias.
                if (typeof value === 'string' && httpRegex.test(value)) {
                    // Exclure les domaines connus non-portables/techniques si besoin
                    if (!value.includes('youtube.com') && !value.includes('spotify.com') && !value.includes('localhost')) {
                        remoteUrls.add(value);
                    }
                } else if (typeof value === 'object') {
                    scan(value);
                }
            });
        };

        scan(state);
        return Array.from(remoteUrls);
    }

    /**
     * Télécharge les URLs distantes et les remplace par des IDs Media Hub (m-xxx).
     * Modifie l'objet state passé en paramètre (clone d'export).
     */
    public async downloadAndLocalize(
        urls: string[],
        state: NexusCampaignState,
        onProgress?: (done: number, total: number) => void
    ): Promise<{ state: NexusCampaignState; failedCount: number }> {
        const mediaStore = useMediaStore.getState();
        const urlToMediaId = new Map<string, string>();
        let done = 0;
        let failedCount = 0;

        for (const url of urls) {
            try {
                const response = await fetch(url);
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                
                const blob = await response.blob();
                const fileName = url.split('/').pop()?.split('?')[0] || 'remote_asset';
                const file = new File([blob], fileName, { type: blob.type });
                
                const campaignIds = this.currentExportCampaignId ? [this.currentExportCampaignId] : [];
                const mediaId = await mediaStore.addMedia(file, ['nexus-import'], campaignIds);
                
                urlToMediaId.set(url, mediaId);
            } catch (err) {
                failedCount++;
                const fileName = url.split('/').pop()?.split('?')[0] || 'asset';
                this.emitProgress('remote_check', (done / urls.length) * 100, `⚠️ ${i18next.t('modules:system.nexus.phases.error')} : ${fileName}`);
                console.error(`[NexusService] Échec localisation URL ${url} :`, err);
            }
            
            done++;
            onProgress?.(done, urls.length);
        }

        // 3. Remplacement récursif dans le state
        const replace = (obj: unknown) => {
            if (!obj || typeof obj !== 'object') return;
            
            if (Array.isArray(obj)) {
                obj.forEach(replace);
                return;
            }

            const record = obj as Record<string, unknown>;
            Object.keys(record).forEach(key => {
                if (key === 'modulesDuJeu') return;
                const value = record[key];
                if (typeof value === 'string' && urlToMediaId.has(value)) {
                    record[key] = urlToMediaId.get(value);
                } else if (typeof value === 'object') {
                    replace(value);
                }
            });
        };

        replace(state);
        return { state, failedCount };
    }

    /**
     * Construit le manifeste pour un Game Driver.
     */
    public buildDriverManifest(
        state: NexusDriverState
    ): Omit<NexusManifest, 'assetMap' | 'stats'> & { assetRefList: string[] } {
        return {
            schemaVersion: NEXUS_SCHEMA_VERSION,
            bundleId: `nexus-drv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            bundleType: 'driver',
            driverId: state.gameDriver.id,
            driverName: state.gameDriver.name,
            exportedAt: new Date().toISOString(),
            gmosVersion: GMOS_VERSION,
            requiredDriverIds: [], 
            requiredTemplateIds: [], 
            assetRefList: [], 
        };
    }


    // ─────────────────────────────────────────────
    // EXPORT : Orchestrateur principal
    // ─────────────────────────────────────────────

    /**
     * Exporte une campagne complète dans un bundle `.gmos`.
     *
     * @param campaignId - ID de la campagne à exporter
     * @param options - Options d'export
     * @returns Résultat de l'opération
     */
    public async exportBundle(
        campaignId: string,
        options: NexusExportOptions = DEFAULT_NEXUS_EXPORT_OPTIONS
    ): Promise<NexusExportResult> {
        // Guard : vérification du pont IPC
        if (!window.appBridge?.nexus) {
            console.warn('[NexusService] appBridge.nexus non disponible. Mode développement Web?');
            gmToast(i18next.t('modules:session.campaign_details.status.no_electron'), 'error');
            return { success: false, missingAssets: [], error: i18next.t('modules:system.nexus.messages.bridge_unavailable') };
        }

        this.currentExportCampaignId = campaignId;

        try {
            // Phase 1 : Scraping
            this.emitProgress('scraping', 10, i18next.t('modules:system.nexus.messages.export_scraping'));
            let state = this.scrapeCampaignData(campaignId);

            // Phase 1b : Vérification des URLs distantes (NOUVEAU Nexus-OS v2)
            this.emitProgress('remote_check', 20, i18next.t('modules:system.nexus.phases.remote_check'));
            const remoteUrls = this.scanForRemoteUrls(state);

            if (remoteUrls.length > 0) {
                this.emitProgress('remote_check', 20, `${remoteUrls.length} actifs distants trouvés.`, {
                    interactionRequired: true,
                    interactionType: 'remote_assets_found',
                    remoteUrlCount: remoteUrls.length
                });

                // Attendre le choix de l'utilisateur (Pause du HUD)
                const choice = await new Promise<'localize' | 'ignore'>((resolve) => {
                    this.interactionResolver = resolve;
                });

                if (choice === 'localize') {
                    this.emitProgress('remote_check', 22, i18next.t('modules:system.nexus.hud.interaction.localize_all'));
                    const result = await this.downloadAndLocalize(remoteUrls, state, (done, total) => {
                        const subProgress = 22 + Math.round((done / total) * 13); // 22% to 35%
                        this.emitProgress('remote_check', subProgress, `${i18next.t('modules:system.nexus.hud.interaction.localize_all')} : ${done}/${total}`);
                    });
                    
                    state = result.state;
                    if (result.failedCount > 0) {
                        this.emitProgress('remote_check', 35, i18next.t('modules:system.nexus.phases.remote_check'));
                    } else {
                        this.emitProgress('remote_check', 35, i18next.t('modules:system.nexus.phases.remote_check'));
                    }
                } else {
                    this.emitProgress('remote_check', 35, i18next.t('modules:system.nexus.hud.interaction.ignore'));
                }
            } else {
                this.emitProgress('remote_check', 35, i18next.t('modules:system.nexus.phases.remote_check'));
            }

            // Phase 2 : Harvesting — collecte et séparation des refs d'assets locaux
            this.emitProgress('harvesting', 40, i18next.t('modules:system.nexus.phases.harvesting'));
            const usages = new Map<string, string>();
            const assetRefs = options.includeAssets
                ? this.collectAssetPaths(state, usages)
                : new Set<string>();

            // Phase 2b : Résolution des Media Hub IDs (IDB → base64)
            const { absolutePaths, mediaHubIds } = this.splitAssetRefs(assetRefs);
            let inlineAssets: Record<string, string> = {};

            if (mediaHubIds.length > 0) {
                const mediaStore = useMediaStore.getState();
                if (!mediaStore.isInitialized) {
                    await mediaStore.initDB();
                }

                this.emitProgress('harvesting', 45, i18next.t('modules:system.nexus.messages.media_transfer', { count: mediaHubIds.length }));
                inlineAssets = await this.resolveMediaHubAssets(mediaHubIds, (done, total) => {
                    const pct = 45 + Math.round((done / total) * 10); // 45→55%
                    this.emitProgress('harvesting', pct, i18next.t('modules:system.nexus.messages.media_transferred', { current: done, total }));
                });
            }

            // Phase 3 : Manifest
            this.emitProgress('packaging', 60, i18next.t('modules:system.nexus.messages.manifest_validation'));
            const partialManifest = this.buildManifest(state, assetRefs);
            const stateJson = JSON.stringify(state);

            // Phase 4 : Sélection du chemin de sortie
            const outputPath = await window.appBridge.nexus.selectExportPath();
            if (!outputPath) {
                this.emitProgress('idle', 0, '');
                return { success: false, missingAssets: [], error: i18next.t('modules:system.nexus.messages.export_cancelled') };
            }

            // Phase 4.5 : Transfert des assets vers le main process (Streaming)
            if (Object.keys(inlineAssets).length > 0) {
                this.emitProgress('packaging', 65, i18next.t('modules:system.nexus.messages.media_transfer', { count: Object.keys(inlineAssets).length }));
                await window.appBridge.nexus.clearAssets();
                let streamed = 0;
                const total = Object.keys(inlineAssets).length;
                for (const [id, dataUrl] of Object.entries(inlineAssets)) {
                    await window.appBridge.nexus.registerAsset(id, dataUrl);
                    streamed++;
                    const pct = 65 + Math.round((streamed / total) * 15); // 65→80%
                    this.emitProgress('packaging', pct, i18next.t('modules:system.nexus.messages.media_transferred', { current: streamed, total }));
                }
            }

            // Phase 5 : Finalisation
            this.emitProgress('packaging', 85, i18next.t('modules:system.nexus.messages.bundle_compression'));
            const result = await window.appBridge.nexus.exportBundle(
                campaignId,
                outputPath,
                stateJson,
                JSON.stringify(partialManifest),
                absolutePaths
            );

            if (result.success) {
                /*
                  **Le bilan de l'export** (2026-10-19) : ce qui est parti, et
                  ce qui manquait. Un média du Media Hub sans contenu sur ce
                  poste, ou un fichier du disque disparu, partait en silence.
                */
                const introuvables = [
                    ...mediaHubIds.filter(id => !(id in inlineAssets)),
                    ...result.missingAssets.filter(ref => !/^m-/.test(ref)),
                ];
                const emportes = Object.keys(inlineAssets).length + absolutePaths.length - result.missingAssets.filter(ref => !/^m-/.test(ref)).length;
                const bilan = [
                    `« ${state.campaign.name} » exportée : ${enUneLigne(recenserLArchive(state))}.`,
                    options.includeAssets
                        ? `Médias : ${emportes} emporté(s).`
                        : 'Archive légère : aucun média emporté.',
                    ...(introuvables.length ? [
                        `⚠️ ${introuvables.length} média(s) désigné(s) par la campagne introuvable(s) sur ce poste, partis sans leur contenu : `
                            + `${direLesIntrouvables(introuvables.map(ref => usages.get(ref) ?? 'médias'))}.`,
                    ] : []),
                ];
                this.consignerLeBilan(bilan);
                this.emitProgress('done', 100, i18next.t('modules:system.nexus.messages.export_success'), { bilan });
                gmToast(`${i18next.t('modules:system.nexus.messages.export_success')} : ${state.campaign.name}${NEXUS_EXTENSION}`, 'success');
                return { ...result, bilan };
            } else {
                this.emitProgress('error', 0, result.error ?? i18next.t('modules:system.nexus.messages.unknown_error'));
                gmToast(i18next.t('modules:system.nexus.messages.export_error'), 'error');
            }

            return result;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Erreur inconnue';
            console.error('[NexusService] Export échoué:', err);
            this.emitProgress('error', 0, message);
            gmToast(`Export échoué : ${message}`, 'error');
            return { success: false, missingAssets: [], error: message };
        }
    }

    /**
     * **Exporte les médias d'une campagne** dans une archive `.gmos-medias` —
     * lot E5 du chantier des archives (2026-10-19). Voir `archiveDesMedias.ts`
     * pour ce qui part : les médias du Media Hub de la campagne (et ceux que ses
     * pads désignent), ses ambiances et playlists **avec leurs fichiers audio**,
     * ses tuiles de lumière.
     */
    public async exportMediasBundle(campaignId: string): Promise<NexusExportResult> {
        if (!window.appBridge?.nexus) {
            gmToast(i18next.t('modules:session.campaign_details.status.no_electron'), 'error');
            return { success: false, missingAssets: [], error: i18next.t('modules:system.nexus.messages.bridge_unavailable') };
        }
        const campagne = useSessionOSStore.getState().campaigns.find(c => c.id === campaignId);
        if (!campagne) return { success: false, missingAssets: [], error: `Campagne introuvable : ${campaignId}` };

        try {
            this.emitProgress('scraping', 10, i18next.t('modules:system.nexus.messages.export_scraping'));
            const mediaStore = useMediaStore.getState();
            if (!mediaStore.isInitialized) await mediaStore.initDB();
            /* Ce que la campagne utilise, lu par la MÊME liste que l'archive de
               campagne (registre § 323, David le 06/12 : « Ajouter ce qu'elle
               utilise ») : un portrait de PNJ non étiqueté part aussi ici. */
            const utilisesParLaCampagne = new Map<string, string>();
            this.collectAssetPaths(this.scrapeCampaignData(campaignId), utilisesParLaCampagne);
            const { state, fichiers, introuvables, sansEtiquette } = rassemblerLesMedias(campagne, {
                utilisesParLaCampagne,
                mediaList: useMediaStore.getState().mediaList,
                atmospheres: useSoundStore.getState().atmospheres ?? [],
                playlists: useMusicStore.getState().playlists ?? [],
                scenes: useLightStore.getState().scenes ?? {},
                // Image-OS : ce que la campagne utilise (décision de David, 19/10).
                imageOs: {
                    mediaList: useImageStore.getState().mediaList ?? [],
                    folders: useImageStore.getState().folders ?? [],
                    diaporamas: useImageStore.getState().diaporamas ?? [],
                },
                moments: useStoryboardStore.getState().moments ?? [],
            });

            this.emitProgress('harvesting', 30, i18next.t('modules:system.nexus.messages.media_transfer', { count: state.medias.length }));
            const inlineAssets = await this.resolveMediaHubAssets(state.medias.map(m => m.id), (done, total) => {
                this.emitProgress('harvesting', 30 + Math.round((done / total) * 25), i18next.t('modules:system.nexus.messages.media_transferred', { current: done, total }));
            });

            const outputPath = await window.appBridge.nexus.selectExportPath('medias');
            if (!outputPath) {
                this.emitProgress('idle', 0, '');
                return { success: false, missingAssets: [], error: i18next.t('modules:system.nexus.messages.export_cancelled') };
            }

            await window.appBridge.nexus.clearAssets();
            const total = Object.keys(inlineAssets).length;
            let envoyes = 0;
            for (const [id, dataUrl] of Object.entries(inlineAssets)) {
                await window.appBridge.nexus.registerAsset(id, dataUrl);
                envoyes++;
                this.emitProgress('packaging', 60 + Math.round((envoyes / Math.max(total, 1)) * 20), i18next.t('modules:system.nexus.messages.media_transferred', { current: envoyes, total }));
            }

            this.emitProgress('packaging', 85, i18next.t('modules:system.nexus.messages.bundle_compression'));
            const manifeste = {
                schemaVersion: NEXUS_SCHEMA_VERSION,
                bundleId: `nexus-medias-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                bundleType: 'medias' as const,
                campaignId: campagne.id,
                campaignName: campagne.name,
                exportedAt: new Date().toISOString(),
                gmosVersion: GMOS_VERSION,
                requiredDriverIds: [],
                requiredTemplateIds: [],
                assetRefList: [...state.medias.map(m => m.id), ...fichiers],
            };
            const result = await window.appBridge.nexus.exportBundle(
                campaignId, outputPath, JSON.stringify(state), JSON.stringify(manifeste), fichiers,
            );

            if (result.success) {
                /* Ce qui manque : les références que rien ne trouve dans le Media
                   Hub, les médias sans contenu, et les fichiers du disque disparus. */
                const usagesManquants = [
                    ...introuvables.map(i => i.usage),
                    ...state.medias.filter(m => !(m.id in inlineAssets)).map(() => 'médias du hub sans contenu'),
                    ...result.missingAssets.map(() => 'fichiers du disque'),
                ];
                const bilan = [
                    `Médias de « ${campagne.name} » exportés : ${enUneLigne(recenserLesMedias(state))}.`,
                    ...(sansEtiquette ? [`Dont ${sansEtiquette} média(s) sans l'étiquette de la campagne, partis parce qu'elle les utilise.`] : []),
                    `${total + fichiers.length - result.missingAssets.length} fichier(s) dans l'archive.`,
                    ...(usagesManquants.length ? [
                        `⚠️ ${usagesManquants.length} média(s) désigné(s) introuvable(s) sur ce poste, partis sans leur contenu : ${direLesIntrouvables(usagesManquants)}.`,
                    ] : []),
                ];
                this.consignerLeBilan(bilan);
                this.emitProgress('done', 100, i18next.t('modules:system.nexus.messages.export_success'), { bilan });
                gmToast(`${i18next.t('modules:system.nexus.messages.export_success')} : ${campagne.name}${NEXUS_MEDIAS_EXTENSION}`, 'success');
                return { ...result, bilan };
            }
            this.emitProgress('error', 0, result.error ?? i18next.t('modules:system.nexus.messages.unknown_error'));
            gmToast(i18next.t('modules:system.nexus.messages.export_error'), 'error');
            return result;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Erreur inconnue';
            console.error('[NexusService] Export des médias échoué:', err);
            this.emitProgress('error', 0, message);
            gmToast(`Export échoué : ${message}`, 'error');
            return { success: false, missingAssets: [], error: message };
        }
    }

    /**
     * **Importe une archive des médias** dans la campagne que le meneur choisit
     * — lot E5 (2026-10-19). Les trois règles sont dans `archiveDesMedias.ts` :
     * un média garde son identifiant, ambiances, playlists et tuiles sont copiées
     * pour la cible, une tuile ne s'écrase jamais. Même garde que l'import d'une
     * campagne : choix, instantané, puis écriture, puis bilan.
     */
    private async importerLArchiveDesMedias(
        manifest: NexusManifest,
        raw: NexusImportRaw,
        onConflict?: OnConflictCallback,
    ): Promise<NexusImportResult> {
        let archive: NexusMediasState;
        try {
            archive = JSON.parse(raw.stateJson!) as NexusMediasState;
            if (!archive?.origine || !Array.isArray(archive.medias)) throw new Error('forme');
        } catch {
            const errMsg = i18next.t('modules:system.nexus.messages.state_corrupted');
            this.emitProgress('error', 0, errMsg);
            gmToast(errMsg, 'error');
            return { success: false, failedAssets: [], warnings: [], error: errMsg };
        }

        const session = useSessionOSStore.getState();
        const campagnes = session.campaigns.map(c => ({ id: c.id, name: c.name }));
        const parDefaut = campagnes.some(c => c.id === archive.origine.campaignId)
            ? archive.origine.campaignId
            : (session.activeCampaignId ?? campagnes[0]?.id);
        const arrivee: ArriveeDUneCampagne = {
            genre: 'medias',
            nom: archive.origine.campaignName,
            exporteeLe: manifest.exportedAt,
            entites: 0,
            seances: 0,
            contenu: recenserLesMedias(archive),
            medias: Object.keys(raw.assetData ?? {}).length,
            campagnes,
            campagneParDefaut: parDefaut,
        };

        this.emitProgress('remapping', 50, i18next.t('modules:system.nexus.messages.waiting_user'));
        const resolution: NexusConflictResolution = onConflict
            ? await onConflict([], arrivee)
            : { strategy: 'replace', campagneCible: parDefaut };
        if (resolution.strategy === 'cancel') {
            this.emitProgress('idle', 0, '');
            gmToast(i18next.t('modules:system.nexus.messages.import_cancelled'), 'info');
            return { success: false, failedAssets: [], warnings: [], error: i18next.t('modules:system.nexus.messages.import_cancelled') };
        }
        const cible = campagnes.find(c => c.id === (resolution.campagneCible ?? parDefaut));
        if (!cible) {
            const errMsg = 'Aucune campagne pour recevoir les médias : créez-en une d\'abord. Rien n\'a été importé.';
            this.emitProgress('error', 0, errMsg);
            gmToast(errMsg, 'error');
            return { success: false, failedAssets: [], warnings: [], error: errMsg };
        }

        const instantane = await instantaneAvant(`avant l'import des médias de « ${archive.origine.campaignName} » dans « ${cible.name} »`);
        if (instantane.statut === 'refuse' || instantane.statut === 'non-abouti') {
            const errMsg = instantane.statut === 'refuse'
                ? `Sauvegarde préalable impossible — ${instantane.details} Rien n'a été importé.`
                : "La sauvegarde préalable n'a pas abouti : rien n'a été importé.";
            this.emitProgress('error', 0, errMsg);
            gmToast(errMsg, 'error');
            return { success: false, failedAssets: [], warnings: [], error: errMsg };
        }
        const bilan: string[] = [instantane.statut === 'ecrit'
            ? `Sauvegarde automatique écrite juste avant l'import, à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`
            : `Aucune sauvegarde préalable : ${instantane.details}`];

        // ── Les médias : chacun garde son identifiant ───────────────────────
        this.emitProgress('remapping', 60, i18next.t('modules:system.nexus.messages.remap_media'));
        const mediaStore = useMediaStore.getState();
        if (!mediaStore.isInitialized) await mediaStore.initDB();
        const cheminDe = new Map((manifest.assetMap ?? []).map(a => [a.originalRef, a.relativePath]));
        const blobDe = async (ref: string): Promise<Blob | undefined> => {
            const chemin = cheminDe.get(ref);
            const dataUrl = chemin ? raw.assetData?.[chemin] : undefined;
            if (!chemin || !dataUrl || this.isDangerousPath(chemin)) return undefined;
            return (await fetch(dataUrl)).blob();
        };
        let etiquetes = 0, restaures = 0;
        const echecs: string[] = [];
        for (const media of archive.medias) {
            try {
                const local = useMediaStore.getState().mediaList.find(m => m.id === media.id);
                if (local) {
                    if (!local.campaignIds.includes(cible.id)) await useMediaStore.getState().updateMediaCampaigns(local.id, [...local.campaignIds, cible.id]);
                    etiquetes++;
                    continue;
                }
                const blob = await blobDe(media.id);
                if (!blob) { echecs.push(media.name); continue; }
                const ok = await useMediaStore.getState().restaurerUnMedia({ ...media, campaignIds: [cible.id] }, blob);
                if (ok) restaures++;
                else { await useMediaStore.getState().updateMediaCampaigns(media.id, [cible.id]); etiquetes++; }
            } catch (err) {
                console.error(`[NexusService] Média non importé : ${media.name}`, err);
                echecs.push(media.name);
            }
        }

        // ── Les sons venus du disque : au Media Hub, sous un identifiant neuf ──
        const entres: Record<string, string> = {};
        const fichiers = (manifest.assetMap ?? []).filter(a => !a.originalRef.startsWith('m-'));
        for (const fichier of fichiers) {
            try {
                const blob = await blobDe(fichier.originalRef);
                if (!blob) { echecs.push(fichier.relativePath); continue; }
                const nom = fichier.originalRef.split(/[\\/]/).pop() ?? 'son';
                // Le même fichier déjà entré (même nom, même taille) n'entre pas deux fois.
                const deja = useMediaStore.getState().mediaList.find(m => m.name === nom && m.size === blob.size);
                if (deja) {
                    if (!deja.campaignIds.includes(cible.id)) await useMediaStore.getState().updateMediaCampaigns(deja.id, [...deja.campaignIds, cible.id]);
                    entres[fichier.originalRef] = deja.id;
                    continue;
                }
                const id = await useMediaStore.getState().addMedia(new File([blob], nom, { type: blob.type }), ['nexus-import'], [cible.id]);
                if (id) { entres[fichier.originalRef] = id; restaures++; } else echecs.push(nom);
            } catch (err) {
                console.error(`[NexusService] Fichier non importé : ${fichier.relativePath}`, err);
                echecs.push(fichier.relativePath);
            }
        }

        // ── Ambiances, playlists, tuiles : copiées pour la cible ──────────────
        this.emitProgress('injecting', 85, i18next.t('modules:system.nexus.messages.injecting_campaign'));
        const plan = pointerVersLesMediasEntres(
            planifierLImportDesMedias(archive, cible.id, useLightStore.getState().scenes ?? {}),
            entres,
        );
        fusionnerParIdentifiant(plan.atmospheres, () => useSoundStore.getState().atmospheres ?? [], atmospheres => useSoundStore.setState({ atmospheres }));
        fusionnerParIdentifiant(plan.playlists, () => useMusicStore.getState().playlists ?? [], playlists => useMusicStore.setState({ playlists }));
        if (plan.tuilesDeLumiere.length) {
            useLightStore.setState(etat => {
                const scenes = { ...(etat.scenes ?? {}) };
                for (const tuile of plan.tuilesDeLumiere) scenes[tuile.id] = tuile;
                return { scenes };
            });
        }
        // Image-OS est commun : on ajoute ce qui manque, on ne remplace rien.
        let ajoutsImageOs: { images: number; dossiers: number; diaporamas: number } | undefined;
        if (plan.imageOs) {
            const image = useImageStore.getState();
            const complete = completerImageOs(
                { mediaList: image.mediaList ?? [], folders: image.folders ?? [], diaporamas: image.diaporamas ?? [] },
                plan.imageOs,
            );
            ajoutsImageOs = complete.ajouts;
            useImageStore.setState({ mediaList: complete.mediaList, folders: complete.folders, diaporamas: complete.diaporamas });
        }

        bilan.push(
            `Médias de « ${archive.origine.campaignName} » importés dans « ${cible.name} »`
                + (plan.telQuel ? ' (sa campagne d\'origine : ambiances, playlists et tuiles remplacées par identifiant).' : ' (ambiances, playlists et tuiles copiées pour elle).'),
            `Entré : ${enUneLigne(recenserLesMedias({ ...archive, ...plan }))}.`,
            `Media Hub : ${restaures} média(s) ajouté(s), ${etiquetes} déjà présent(s) étiqueté(s) pour « ${cible.name} »`
                + (echecs.length ? `, ${echecs.length} en échec (${echecs.join(', ')}).` : '.'),
            ...(ajoutsImageOs ? [`Image-OS : ${ajoutsImageOs.images} image(s), ${ajoutsImageOs.diaporamas} diaporama(s) et ${ajoutsImageOs.dossiers} dossier(s) ajoutés ; ce qui y était déjà n'a pas été touché.`] : []),
        );
        this.consignerLeBilan(bilan);
        this.emitProgress('done', 100, i18next.t('modules:system.nexus.messages.import_success'), { bilan });
        gmToast(`${i18next.t('modules:system.nexus.messages.import_success')} : ${archive.origine.campaignName}`, 'success');
        return { success: true, campaignName: cible.name, failedAssets: echecs, warnings: [], bilan };
    }

    /**
     * Exporte un GameDriver dans un bundle `.gmos-driver`.
     */
    public async exportDriverBundle(
        driverId: string
    ): Promise<NexusExportResult> {
        if (!window.appBridge?.nexus) {
            console.warn('[NexusService] appBridge.nexus non disponible.');
            return { success: false, missingAssets: [], error: 'Bridge IPC non disponible.' };
        }

        try {
            this.emitProgress('scraping', 20, i18next.t('modules:system.nexus.messages.driver_scraping'));
            const state = this.scrapeDriverData(driverId);

            this.emitProgress('packaging', 50, i18next.t('modules:system.nexus.messages.manifest_validation'));
            const partialManifest = this.buildDriverManifest(state);
            const stateJson = JSON.stringify(state);

            const outputPath = await window.appBridge.nexus.selectExportPath('driver');
            if (!outputPath) {
                this.emitProgress('idle', 0, '');
                return { success: false, missingAssets: [], error: i18next.t('modules:system.nexus.messages.export_cancelled') };
            }

            this.emitProgress('packaging', 70, i18next.t('modules:system.nexus.messages.bundle_compression'));
            const result = await window.appBridge.nexus.exportBundle(
                driverId,
                outputPath,
                stateJson,
                JSON.stringify(partialManifest),
                [] 
            );

            if (result.success) {
                const bilan = this.bilanDesPaquetsPartis(result.paquetsImportes);
                if (bilan) this.consignerLeBilan(bilan);
                this.emitProgress('done', 100, i18next.t('modules:system.nexus.messages.export_success'), bilan && { bilan });
                gmToast(`${i18next.t('modules:system.nexus.messages.export_success')} : ${state.gameDriver.name}.gmos-driver`, 'success');
                return bilan ? { ...result, bilan } : result;
            } else {
                this.emitProgress('error', 0, result.error ?? i18next.t('modules:system.nexus.messages.unknown_error'));
                gmToast(i18next.t('modules:system.nexus.messages.export_error'), 'error');
            }

            return result;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Erreur inconnue';
            console.error('[NexusService] Export échoué:', err);
            this.emitProgress('error', 0, message);
            gmToast(`Export driver échoué : ${message}`, 'error');
            return { success: false, missingAssets: [], error: message };
        }
    }

    /** Ce que l'export d'un pilote dit de ses paquets importés — rien s'il n'en a pas. */
    private bilanDesPaquetsPartis(paquets: NexusExportResult['paquetsImportes']): string[] | undefined {
        if (!paquets) return undefined;
        const mo = Math.max(0.1, paquets.octets / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 });
        return [
            ...(paquets.nombre ? [
                `Paquets importés : ${paquets.nombre} dans l'archive, images comprises (${mo} Mo). Le texte de leurs cartes reste sur ce poste.`,
                "Si ces cartes viennent d'un produit acheté, garde cette archive pour toi.",
            ] : []),
            ...(paquets.sansImages.length ? [
                `⚠️ ${paquets.sansImages.length} paquet(s) importé(s) laissé(s) de côté, images introuvables : ${paquets.sansImages.join(', ')}.`,
            ] : []),
        ];
    }

    /**
     * **Pose les images des paquets importés qui entrent** — registre § 381, T10.
     * Un paquet dont les images sont illisibles n'entre pas, et `ecartes` le nomme.
     * Une archive sans paquet importé n'appelle rien.
     */
    private async poserLesPaquets(filePath: string, state: NexusDriverState): Promise<{
        state: NexusDriverState; neufs: DeckManifest[]; ecartes: string[]; entres: number;
    }> {
        const dejaLa = new Set((useSessionOSStore.getState().decks ?? []).map((d: DeckManifest) => d.id));
        const entrants = (state.paquets ?? []).filter(p => p.importe && !dejaLa.has(p.id));
        if (entrants.length === 0) return { state, neufs: [], ecartes: [], entres: 0 };
        const { neufs, refuses } = await window.appBridge!.nexus!.poserLesPaquets(
            filePath, entrants.map(p => ({ dossierId: p.importe!.dossierId, cartes: p.cardCount })));
        const ecartes = entrants.filter(p => refuses.includes(p.importe!.dossierId));
        return {
            state: { ...state, paquets: state.paquets!.filter(p => !ecartes.includes(p)) },
            neufs: entrants.filter(p => neufs.includes(p.importe!.dossierId)),
            ecartes: ecartes.map(p => p.name),
            entres: entrants.length - ecartes.length,
        };
    }

    // ─────────────────────────────────────────────
    // IMPORT : Validation du manifeste
    // ─────────────────────────────────────────────

    /**
     * Valide le schéma d'un manifeste JSON parsé.
     * Protège contre les archives corrompues ou malformées.
     *
     * @param manifest - Objet manifeste à valider
     * @returns Liste des erreurs de validation (vide = valide)
     */
    public validateManifest(manifest: unknown): string[] {
        const errors: string[] = [];

        if (typeof manifest !== 'object' || manifest === null) {
            return [i18next.t('modules:system.nexus.messages.invalid_archive', { errors: 'Not an object' })];
        }

        const m = manifest as Record<string, unknown>;

        if (m['schemaVersion'] !== NEXUS_SCHEMA_VERSION) {
            errors.push(
                i18next.t('modules:system.nexus.messages.invalid_archive', { errors: `Version schema: ${m['schemaVersion']}` })
            );
        }

        if (m['bundleType'] === 'driver') {
            if (typeof m['driverId'] !== 'string' || !m['driverId']) {
                errors.push(i18next.t('modules:system.nexus.messages.manifest_field_missing', { field: 'driverId' }));
            }
            if (typeof m['driverName'] !== 'string' || !m['driverName']) {
                errors.push(i18next.t('modules:system.nexus.messages.manifest_field_missing', { field: 'driverName' }));
            }
        } else {
            if (typeof m['campaignId'] !== 'string' || !m['campaignId']) {
                errors.push(i18next.t('modules:system.nexus.messages.manifest_field_missing', { field: 'campaignId' }));
            }
            if (typeof m['campaignName'] !== 'string' || !m['campaignName']) {
                errors.push(i18next.t('modules:system.nexus.messages.manifest_field_missing', { field: 'campaignName' }));
            }
        }

        if (typeof m['exportedAt'] !== 'string') {
            errors.push(i18next.t('modules:system.nexus.messages.manifest_field_missing', { field: 'exportedAt' }));
        }

        // Validation des entrées d'assets (protection path traversal)
        const assetMap = m['assetMap'] as AssetEntry[] | undefined;
        if (assetMap) {
            assetMap.forEach((entry) => {
                if (this.isDangerousPath(entry.relativePath)) {
                    errors.push(i18next.t('modules:system.nexus.messages.malicious_path', { path: entry.relativePath }));
                }
            });
        }

        return errors;
    }

    /**
     * Détecte les path traversal attacks dans un chemin relatif.
     */
    public isDangerousPath(path: string): boolean {
        if (!path || typeof path !== 'string') return true;
        return DANGEROUS_PATH_PATTERNS.some((pattern) => pattern.test(path));
    }

    // ─────────────────────────────────────────────
    // IMPORT : Remappage des chemins
    // ─────────────────────────────────────────────

    /**
     * Remappe les chemins d'assets dans les données extraites.
     * Transforme les chemins relatifs de l'archive en chemins locaux absolus.
     *
     * @param state - Données de campagne extraites de l'archive
     * @param assetMap - Table de correspondance relativePath -> resolvedLocalPath
     * @returns NexusCampaignState avec les chemins mis à jour
     */
    public remapPaths(
        state: NexusCampaignState,
        assetMap: Record<string, string>
    ): NexusCampaignState {
        const remap = (ref: string | undefined): string | undefined => {
            if (!ref) return undefined;
            return assetMap[ref] ?? ref;
        };

        return {
            ...state,
            campaign: {
                ...state.campaign,
                wallpaperUrl: remap(state.campaign.wallpaperUrl),
            },
            entities: state.entities.map((e) => ({
                ...e,
                avatar: remap(e.avatar) ?? e.avatar,
            })),
            players: state.players.map((p) => ({
                ...p,
                characters: p.characters.map((c) => ({
                    ...c,
                    portraitUrl: remap(c.portraitUrl) ?? c.portraitUrl,
                    tokenUrl: remap(c.tokenUrl),
                })),
            })),
            atlasMaps: state.atlasMaps.map((m) => ({
                ...m,
                fileUrl: remap(m.fileUrl) ?? m.fileUrl,
            })),
            wikiEntries: state.wikiEntries.map((w) => ({
                ...w,
                imageUrls: w.imageUrls?.map((url) => remap(url) ?? url) ?? [],
            })),
            clues: state.clues.map((cl) => ({
                ...cl,
                mediaUrl: remap(cl.mediaUrl),
            })),
            // Sound-OS : remap des filePaths des Sound Pads
            atmospheres: state.atmospheres?.map((atmos) => ({
                ...atmos,
                pads: Object.fromEntries(
                    Object.entries(atmos.pads).map(([padId, pad]) => [
                        padId,
                        { ...pad, filePath: pad.filePath ? (remap(pad.filePath) ?? pad.filePath) : null },
                    ])
                ),
            })),
            // Music-OS : remap des urls locales des Music Pads
            playlists: state.playlists?.map((playlist) => ({
                ...playlist,
                pads: playlist.pads.map((pad) =>
                    pad.type === 'local'
                        ? { ...pad, url: remap(pad.url) ?? pad.url }
                        : pad
                ),
            })),
        };
    }

    // ─────────────────────────────────────────────
    // IMPORT : Injection dans les stores
    // ─────────────────────────────────────────────

    /**
     * Injecte les données importées dans les stores Zustand.
     * IMPORT EXCLUSIF : les données existantes de cette campagne sont
     * remplacées, non fusionnées. Les autres campagnes ne sont pas touchées.
     *
     * @param state - Données à injecter (chemins déjà remappés)
     */
    private injectState(state: NexusCampaignState): void {
        const store = useSessionOSStore.getState();
        const campaignId = state.campaign.id;

        console.log(`[NexusService] Preparing atomic injection for campaign: ${campaignId}`);

        // 1. Campagnes
        const updatedCampaigns = store.campaigns.some(c => c.id === campaignId)
            ? store.campaigns.map(c => c.id === campaignId ? state.campaign : c)
            : [...store.campaigns, state.campaign];

        // 2. Entités
        const updatedEntities = [
            ...store.entities.filter(e => e.campaignId !== campaignId),
            ...state.entities,
        ];

        // 3. Joueurs & Personnages
        const playersWithoutThisCampaign = store.players.map(p => ({
            ...p,
            characters: p.characters.filter(c => c.campaignId !== campaignId),
        }));

        const mergedPlayers = playersWithoutThisCampaign.map(existing => {
            const imported = state.players.find(p => p.id === existing.id);
            if (!imported) return existing;
            return {
                ...existing,
                characters: [...existing.characters, ...imported.characters],
            };
        });

        const newPlayers = state.players.filter(
            p => !store.players.some(ep => ep.id === p.id)
        );
        const finalPlayers = [...mergedPlayers, ...newPlayers];

        // 4. Sous-systèmes (Sessions, Maps, Wiki, etc.)
        const nextPartialState: Partial<ReturnType<typeof useSessionOSStore.getState>> = {
            campaigns: updatedCampaigns,
            entities: updatedEntities,
            players: finalPlayers,
            sessions: [
                ...store.sessions.filter(s => s.campaignId !== campaignId),
                ...state.sessions,
            ],
            atlasMaps: [
                ...store.atlasMaps.filter(m => m.campaignId !== campaignId),
                ...state.atlasMaps,
            ],
        };

        if (store.wikiEntries !== undefined) {
            nextPartialState.wikiEntries = [
                ...(store.wikiEntries.filter(w => w.campaignId !== campaignId)),
                ...(state.wikiEntries ?? []),
            ];
        }

        if (store.timelineEvents !== undefined) {
            nextPartialState.timelineEvents = [
                ...(store.timelineEvents.filter(e => e.campaignId !== campaignId)),
                ...(state.timelineEvents ?? []),
            ];
        }

        if (store.clues !== undefined) {
            nextPartialState.clues = [
                ...(store.clues.filter(c => c.campaignId !== campaignId)),
                ...(state.clues ?? []),
            ];
        }

        /*
          **La trame — ce qui manquait le plus.**

          `undefined` et `[]` ne disent pas la même chose ici : une archive
          d'avant le 2026-09-04 n'a **aucune** trame, et remplacer par du vide
          effacerait les actes que le meneur aurait écrits de son côté sur la
          campagne cible. On ne touche donc à la trame que si l'archive en
          apporte une.
        */
        if (state.actes !== undefined) {
            nextPartialState.actes = [
                ...(store.actes ?? []).filter((a: { campaignId: string }) => a.campaignId !== campaignId),
                ...state.actes,
            ];
        }
        if (state.scenes !== undefined) {
            nextPartialState.scenes = [
                ...(store.scenes ?? []).filter((sc: { campaignId: string }) => sc.campaignId !== campaignId),
                ...state.scenes,
            ];
        }
        // Même règle que la trame : une archive qui n'en parle pas ne vide rien.
        if (state.rencontres !== undefined) {
            nextPartialState.rencontres = [
                ...(store.rencontres ?? []).filter((r: { campaignId: string }) => r.campaignId !== campaignId),
                ...state.rencontres,
            ];
        }

        /*
          **Les journaux suivent la meme regle que la trame**, et pour la meme
          raison : `undefined` veut dire « l'archive n'en parle pas », et non
          « il n'y en a aucun ». Une archive d'avant le 2026-09-12 ne doit pas
          effacer les journaux que le meneur aurait ecrits de son cote.

          ⚠️ Ils ne vivent pas dans le magasin de session mais dans le leur :
          l'ecriture est donc separee, apres le `set` du magasin principal.
        */
        if (state.journaux !== undefined) {
            const existants = useJournalStore.getState().journals;
            useJournalStore.setState({
                journals: [
                    ...existants.filter((j: { campaignId?: string }) => j.campaignId !== campaignId),
                    ...(state.journaux as never[]),
                ],
            });
        }

        /*
          ⛔ **Les paquets d'une archive de campagne sont IGNORÉS** (2026-10-19,
          décision de David). Deck-OS appartient au jeu : ses paquets arrivent
          avec le pilote (`.gmos-driver`). Une archive d'avant cette date en
          porte encore, et les reposer remplaçait des paquets que le meneur
          avait pu modifier depuis — importer une campagne ne touche plus jamais
          aux paquets du poste.
        */

        /*
          **Le pilote personnalisé, et son gabarit de fiche.**

          Ils étaient exportés et jamais réinjectés : une campagne bâtie sur un
          jeu forgé arrivait en désignant un `system` absent de la machine — et
          rien ne le disait.

          ⚠️ **On AJOUTE, on ne remplace jamais.** Un pilote portant déjà cet
          identifiant est le travail du meneur d'ici : l'écraser avec la version
          de l'archive ferait de l'import de campagne un outil de destruction de
          système. Le résolveur de conflits existe pour ça, et il ne s'applique
          qu'aux bundles de pilote.
        */
        if (state.requiredDriverData?.length) {
            const dejaLa = new Set((store.customGameDrivers ?? []).map((d: { id: string }) => d.id));
            const manquants = state.requiredDriverData.filter(d => !dejaLa.has(d.id));
            if (manquants.length) {
                nextPartialState.customGameDrivers = [...(store.customGameDrivers ?? []), ...manquants];
            }
        }
        if (state.requiredTemplateData?.length) {
            const dejaLa = new Set((store.customSheetTemplates ?? []).map((t: { id: string }) => t.id));
            const manquants = state.requiredTemplateData.filter(t => !dejaLa.has(t.id));
            if (manquants.length) {
                nextPartialState.customSheetTemplates = [...(store.customSheetTemplates ?? []), ...manquants];
            }
        }

        /*
          **Le butin et les messages** (lot E2) : même règle que la trame — on
          remplace ce qui portait cette campagne, et une archive qui n'en parle
          pas ne vide rien.
        */
        const deCetteCampagne = <T extends { campaignId?: string }>(existants: T[] | undefined, importes: T[] | undefined) =>
            importes === undefined ? undefined : [...(existants ?? []).filter(x => x.campaignId !== campaignId), ...importes];
        const butin = {
            lootPool: deCetteCampagne(store.lootPool, state.lootPool),
            lootHistory: deCetteCampagne(store.lootHistory, state.lootHistory),
            lootReserve: deCetteCampagne(store.lootReserve, state.lootReserve),
            messages: deCetteCampagne(store.messages, state.messages),
        };
        for (const [cle, valeur] of Object.entries(butin)) {
            if (valeur !== undefined) (nextPartialState as Record<string, unknown>)[cle] = valeur;
        }

        // Injection atomique
        useSessionOSStore.setState(nextPartialState);
        console.log(`[NexusService] Atomic injection complete for: ${campaignId}`);

        // Lot E2 : storyboard, réserves, combats préparés, favoris, tuiles — chacun dans son magasin.
        injecterLesSatellites(campaignId, (state.scenes ?? []).map(sc => sc.id), state);

        /*
          **L'échelle des cartes de l'Atlas** (chantier des échelles, T7) : rangée dans le
          magasin de Map-OS sous l'adresse, déjà recopiée, de chaque image. La carte chargée
          reprend aussitôt la sienne. Une archive qui n'en porte pas ne touche à rien.
        */
        const carte = useMapStore.getState();
        const echellesDesCartes = registreApresImport(carte.echellesDesCartes, state.atlasMaps, state.echellesDesCartes);
        if (echellesDesCartes !== carte.echellesDesCartes) {
            const echelle = echelleDeLaCarte(echellesDesCartes, carte.mapUrl);
            useMapStore.setState({
                echellesDesCartes,
                ...(echelle ? { echelle, gridSize: echelle.caseEnPixels } : {}),
            });
        }

        /*
          **L'horloge de la campagne** (Clock-OS, § 350, T5) : rangée sous l'identifiant que porte
          l'archive — le nouveau, pour une copie —, ou à la place de l'état ouvert si c'est cette
          campagne qui est ouverte. Une archive d'avant ne touche à aucune horloge.
        */
        const horloge = horlogesApresImport(useClockStore.getState(), campaignId, state);
        if (horloge) useClockStore.setState(horloge);
    }

    /**
     * Stores Zustand : `useSessionOSStore.setState` mettra à jour à la fois 
     * `customGameDrivers` et `customSheetTemplates`.
     *
     * @param state - Données du driver à injecter
     */
    private injectDriverState(state: NexusDriverState): void {
        exigerReferencesDeModules(state.gameDriver.modulesDuJeu);
        const store = useSessionOSStore.getState();
        const driverId = state.gameDriver.id;

        const previousState = {
            customGameDrivers: store.customGameDrivers ? [...store.customGameDrivers] : [],
            customSheetTemplates: store.customSheetTemplates ? [...store.customSheetTemplates] : [],
            /* Le bestiaire entre dans le rollback comme le reste : une injection
               qui echoue a mi-chemin ne doit pas laisser la moitie d'un jeu. */
            gabarits: [...useBestiaireStore.getState().gabarits],
            decks: store.decks ? [...store.decks] : [],
            deckStates: store.deckStates ?? {},
        };

        try {
            useSessionOSStore.setState((s) => {
                const gameDrivers = s.customGameDrivers ?? [];
                const updatedDrivers = [
                    ...gameDrivers.filter((d: GameDriver) => d.id !== driverId),
                    state.gameDriver,
                ];

                const sheetTemplates = s.customSheetTemplates ?? [];
                let updatedTemplates = sheetTemplates;

                // Si le bundle contient un template, le lier au même ID
                if (state.sheetTemplate) {
                    updatedTemplates = [
                        ...sheetTemplates.filter((t: SheetTemplate) => t.id !== state.sheetTemplate!.id),
                        // Un pilote exporté avec un modèle sans sections ne
                        // doit pas faire tomber l'atelier (2026-12-02).
                        gabaritComplet(state.sheetTemplate),
                    ];
                }

                /* Les paquets du jeu s'AJOUTENT : un paquet déjà là (même
                   identifiant) n'est jamais remplacé — la version du poste est
                   la plus récente (2026-10-19). */
                const decks = s.decks ?? [];
                const dejaLa = new Set(decks.map((d: DeckManifest) => d.id));
                const paquetsNeufs = (state.paquets ?? []).filter(p => !dejaLa.has(p.id));

                /* L'état d'un paquet ne voyage pas, mais sans pioche il ne se joue pas :
                   le lecteur disait « Aucun paquet configuré » (28/12/2026). Un paquet du
                   poste entré ainsi avant cette date reçoit la sienne ; les autres la gardent. */
                const pioches = { ...s.deckStates };
                for (const p of [...paquetsNeufs, ...decks.filter(d => d.systemId === driverId && !s.deckStates?.[d.id])]) {
                    pioches[p.id] = {
                        deckId: p.id, remainingIndices: DeckInterpreter.initializeIndices(p),
                        discardedIndices: [], currentCardIndex: null, enMain: [],
                    };
                }

                return {
                    customGameDrivers: updatedDrivers,
                    customSheetTemplates: updatedTemplates,
                    ...(paquetsNeufs.length ? { decks: [...decks, ...paquetsNeufs] } : {}),
                    deckStates: pioches,
                };
            });
            /*
              **Les gabarits sont RE-CLES sur le pilote importe.** Ils portent
              deja le bon `jeuId` en principe — mais un bundle bricole a la main,
              ou un pilote renomme avant l'export, suffirait a les rendre
              invisibles : ils seraient importes puis introuvables, ce qui est
              pire que ne pas les importer du tout.

              `enregistrer` applique sa regle habituelle : meme nom pour le meme
              jeu, on remplace. Reimporter deux fois le meme bundle ne fabrique
              donc pas de doublons.
            */
            for (const gabarit of state.bestiaire ?? []) {
                useBestiaireStore.getState().enregistrer({
                    jeuId: driverId,
                    nom: gabarit.nom,
                    archetypeId: gabarit.archetypeId,
                    rangId: gabarit.rangId,
                    sheetData: gabarit.sheetData,
                    notes: gabarit.notes,
                });
            }
            if (state.bestiaire?.length) {
                console.log(`[NexusService] ${state.bestiaire.length} gabarit(s) d'adversaire importe(s)`);
            }
            console.log(`[NexusService] Driver injecté avec succès : ${driverId}`);
        } catch (err) {
            console.error('[NexusService] Injection driver échouée, rollback...', err);
            useSessionOSStore.setState({
                customGameDrivers: previousState.customGameDrivers,
                customSheetTemplates: previousState.customSheetTemplates,
                decks: previousState.decks,
                deckStates: previousState.deckStates,
            });
            useBestiaireStore.setState({ gabarits: previousState.gabarits });
            throw err;
        }
    }

    // ─────────────────────────────────────────────
    // IMPORT : Détection de conflits
    // ─────────────────────────────────────────────

    /**
     * Détecte les conflits entre les données d'un bundle importé
     * et celles du store actuel.
     *
     * Un conflit existe si la campagne du bundle possède le même ID
     * qu'une campagne déjà présente dans le store.
     * d'une campagne intégrée ou d'un driver déjà présent.
     */
    public detectConflicts(
        manifest: NexusManifest,
        incomingState?: NexusCampaignState | NexusDriverState
    ): NexusConflict[] {
        const store = useSessionOSStore.getState();
        const conflicts: NexusConflict[] = [];

        if (manifest.bundleType === 'driver') {
            const existingDriver = store.customGameDrivers?.find((d: GameDriver) => d.id === manifest.driverId);
            if (existingDriver) {
                conflicts.push({
                    type: 'driver',
                    existingId: existingDriver.id,
                    existingName: existingDriver.name,
                    incomingName: manifest.driverName ?? existingDriver.name,
                    exportedAt: manifest.exportedAt,
                });
            }
        } else {
            const castedState = incomingState as NexusCampaignState | undefined;
            const existingCampaign = store.campaigns.find(
                (c: Campaign) => c.id === (manifest.campaignId ?? castedState?.campaign.id)
            );

            if (existingCampaign) {
                conflicts.push({
                    type: 'campaign',
                    existingId: existingCampaign.id,
                    existingName: existingCampaign.name,
                    incomingName: manifest.campaignName ?? existingCampaign.name,
                    exportedAt: manifest.exportedAt,
                    entityCount: manifest.stats?.entityCount ?? castedState?.entities.length ?? 0,
                    sessionCount: manifest.stats?.sessionCount ?? castedState?.sessions.length ?? 0,
                });
            }
        }

        return conflicts;
    }

    /**
     * Applique la stratégie "Clone" à un état importé :
     * régénère tous les UUIDs internes pour que la campagne
     * importée coexiste avec la campagne originale sans écraser quoi que ce soit.
     */
    public applyResolutionToState(
        state: NexusCampaignState,
        resolution: NexusConflictResolution,
        existeDeja = true,
        nouvelId?: Fabrique,
    ): NexusCampaignState {
        // Lot E4 : rejouer, c'est cloner et effacer le parcours. Voir `rejouerLaCampagne.ts`.
        if (resolution.strategy === 'rejouer') return rejouerLaCampagne(state, { existeDeja, nouvelId });
        if (resolution.strategy !== 'clone') return state;
        /*
          **Le clonage juste** — lot E3 du chantier des archives (2026-10-19).
          Il ne réécrivait, dans la trame, que `acteId` : une copie pointait vers
          l'original par tous ses autres liens. Voir `clonerLaCampagne.ts`.
        */
        return clonerLaCampagne(state, nouvelId);
    }

    /**
     * Applique la stratégie "Clone" à un état importé de type Driver :
     * régénère l'ID du driver et de son template (s'il existe).
     */
    public applyResolutionToDriver(
        state: NexusDriverState,
        resolution: NexusConflictResolution
    ): NexusDriverState {
        if (resolution.strategy !== 'clone') return state;

        const newDriverId = `tpl-${crypto.randomUUID()}`;

        const newState: NexusDriverState = {
            gameDriver: {
                ...state.gameDriver,
                id: newDriverId,
                name: `${state.gameDriver.name} (Copie)`,
                /*
                  ⛔ **La copie désigne SA fiche** (audit des clés, 2026-10-24).
                  La fiche copiée prend le nouvel identifiant ci-dessous ; le
                  pilote copié gardait l'ancien `templateId`, et jouait donc la
                  fiche de l'original pendant que la sienne restait orpheline.
                */
                ...(state.sheetTemplate ? { templateId: newDriverId } : {}),
            },
        };

        if (state.sheetTemplate) {
            newState.sheetTemplate = {
                ...state.sheetTemplate,
                id: newDriverId,
                name: `${state.sheetTemplate.name} (Copie)`,
            };
        }

        /*
          La copie d'un jeu garde son bestiaire — il se perdait au clonage, la
          copie ne reprenant que le pilote et sa fiche — et ses paquets, qui
          deviennent les siens : nouvel identifiant, rattachés au nouveau pilote
          (2026-10-19).
        */
        if (state.bestiaire?.length) newState.bestiaire = state.bestiaire;
        if (state.paquets?.length) {
            newState.paquets = state.paquets.map(p => ({ ...p, id: `deck-${crypto.randomUUID()}`, systemId: newDriverId }));
        }

        return newState;
    }


    // ─────────────────────────────────────────────
    // IMPORT : Orchestrateur principal
    // ─────────────────────────────────────────────

    /**
     * Importe un bundle `.gmos` dans GM-OS.
     * Import EXCLUSIF : les données de la campagne cible sont remplacées.
     * Les autres campagnes ne sont pas affectées.
     *
     * @param onConflict - Callback UI appelé si un conflit est détecté.
     *                     La Promise doit être résolue avec la stratégie choisie.
     *                     Si absent, la stratégie "replace" est appliquée par défaut.
     * @returns Résultat de l'opération d'import
     */
    /**
     * **Le journal de ce qui est entré** — lot E6 (2026-10-19). Le bilan part au
     * journal de l'application (le fichier de log, relisible après coup) et à
     * l'écran de progression, qui reste ouvert tant qu'on ne l'a pas lu.
     */
    private consignerLeBilan(bilan: readonly string[]): void {
        for (const ligne of bilan) Logger.info(`[Nexus] Import — ${ligne}`);
    }

    public async importBundle(onConflict?: OnConflictCallback): Promise<NexusImportResult> {
        // Guard : vérification du pont IPC
        if (!window.appBridge?.nexus) {
            console.warn('[NexusService] appBridge.nexus non disponible.');
            gmToast('Import Nexus non disponible hors Electron.', 'error');
            return { success: false, failedAssets: [], warnings: [], error: 'Bridge IPC non disponible.' };
        }

        try {
            // Phase 1 : Sélection du fichier
            const filePath = await window.appBridge.nexus.selectImportFile();
            if (!filePath) {
                return { success: false, failedAssets: [], warnings: [], error: i18next.t('modules:system.nexus.messages.import_cancelled') };
            }

            // Phase 2 : Lecture de l'archive par le bridge
            this.emitProgress('importing', 10, i18next.t('modules:system.nexus.messages.import_reading'));
            const raw: NexusImportRaw = await window.appBridge.nexus.importBundle(filePath);

            if (!raw.success || !raw.manifestJson || !raw.stateJson) {
                const errMsg = raw.error ?? i18next.t('modules:system.nexus.messages.archive_unreadable');
                this.emitProgress('error', 0, errMsg);
                gmToast(errMsg, 'error');
                return { success: false, failedAssets: [], warnings: [], error: errMsg };
            }

            // Phase 3 : Parsing & Validation du manifeste
            this.emitProgress('importing', 30, i18next.t('modules:system.nexus.messages.manifest_validation'));
            let manifest: NexusManifest;
            try {
                manifest = JSON.parse(raw.manifestJson) as NexusManifest;
            } catch {
                const errMsg = 'Le manifeste n\'est pas un JSON valide.';
                this.emitProgress('error', 0, errMsg);
                gmToast(errMsg, 'error');
                return { success: false, failedAssets: [], warnings: [], error: errMsg };
            }

            const validationErrors = this.validateManifest(manifest);
            if (validationErrors.length > 0) {
                const errMsg = i18next.t('modules:system.nexus.messages.invalid_archive', { errors: validationErrors.join('; ') });
                this.emitProgress('error', 0, errMsg);
                gmToast(errMsg, 'error');
                return { success: false, failedAssets: [], warnings: [], error: errMsg };
            }

            // Lot E5 : l'archive des médias suit son propre chemin, vers une campagne choisie.
            if (manifest.bundleType === 'medias') return await this.importerLArchiveDesMedias(manifest, raw, onConflict);

            // Phase 4 : Parsing de l'état
            let campaignState: NexusCampaignState | undefined;
            let driverState: NexusDriverState | undefined;
            const isDriver = manifest.bundleType === 'driver';

            try {
                if (isDriver) {
                    driverState = JSON.parse(raw.stateJson) as NexusDriverState;
                    exigerReferencesDeModules(driverState.gameDriver.modulesDuJeu);
                } else {
                    campaignState = JSON.parse(raw.stateJson) as NexusCampaignState;
                    if (campaignState.modulesDuJeu !== undefined) validerSauvegardeDesModules({ version: 1, campagnes: { [campaignState.campaign.id]: campaignState.modulesDuJeu } });
                    for (const pilote of campaignState.requiredDriverData ?? []) exigerReferencesDeModules(pilote.modulesDuJeu);
                }
            } catch {
                const errMsg = i18next.t('modules:system.nexus.messages.state_corrupted');
                this.emitProgress('error', 0, errMsg);
                gmToast(errMsg, 'error');
                return { success: false, failedAssets: [], warnings: [], error: errMsg };
            }

            /*
              **Phase 5 : le choix AVANT les médias** — lot E4 (2026-10-19).

              Les médias de l'archive entraient avant qu'on ait choisi quoi
              faire : « Annuler » laissait des orphelins dans le Media Hub,
              « Remplacer » retirait ensuite l'étiquette de la campagne aux
              médias qu'on venait d'importer, et une copie recevait des médias
              étiquetés pour l'original. On choisit d'abord, on écrit ensuite.

              Et une campagne qui arrive **demande toujours** : rejouer se fait
              le plus souvent sans conflit — la campagne a été purgée, ou
              l'archive vient d'un autre poste.
            */
            const conflicts = this.detectConflicts(manifest, isDriver ? driverState : campaignState);
            const arrivee: ArriveeDUneCampagne | undefined = !isDriver && campaignState ? {
                nom: manifest.campaignName ?? campaignState.campaign.name,
                exporteeLe: manifest.exportedAt,
                entites: manifest.stats?.entityCount ?? campaignState.entities.length,
                seances: manifest.stats?.sessionCount ?? campaignState.sessions.length,
                // Lot E6 : l'aperçu de ce qui va entrer, compté comme le bilan le comptera.
                contenu: recenserLArchive(campaignState),
                medias: Object.keys(raw.assetData ?? {}).length,
            } : undefined;
            let resolution: NexusConflictResolution = { strategy: 'replace' };

            if (conflicts.length > 0 || arrivee) {
                if (onConflict) {
                    // Suspendre la progression HUD le temps de l'interaction utilisateur
                    this.emitProgress('remapping', 50, i18next.t('modules:system.nexus.messages.waiting_user'));
                    resolution = await onConflict(conflicts, arrivee);
                } else if (conflicts.length > 0) {
                    // Pas de callback : fallback silencieux vers "replace"
                    console.warn('[NexusService] Conflit détecté, aucun callback défini — stratégie "replace" appliquée.');
                }
            }

            // Annulation demandée par l'utilisateur — rien n'a encore été écrit.
            if (resolution.strategy === 'cancel') {
                this.emitProgress('idle', 0, '');
                gmToast(i18next.t('modules:system.nexus.messages.import_cancelled'), 'info');
                return { success: false, failedAssets: [], warnings: [], error: i18next.t('modules:system.nexus.messages.import_cancelled') };
            }

            /*
              **Un instantané avant d'écrire** — lot E6 (2026-10-19). Un import
              qui remplace écrase une campagne ou un pilote ; même une copie
              écrit dans une dizaine de magasins. La garde est celle de la
              purge (`instantaneAvant`) : si l'état n'est pas digne de confiance,
              ou si la sauvegarde n'a pas abouti, **rien n'entre**.

              Un GM-OS neuf n'a rien à sauver : l'import y passe sans sauvegarde,
              à condition de ne rien remplacer (29/12/2026).
            */
            const remplaceUneFiche = !!driverState?.sheetTemplate
                && (useSessionOSStore.getState().customSheetTemplates ?? []).some(t => t.id === driverState.sheetTemplate!.id);
            const ajoutSeul = resolution.strategy !== 'replace' || (conflicts.length === 0 && !remplaceUneFiche);
            const nomQuiArrive = isDriver ? (manifest.driverName ?? '?') : (manifest.campaignName ?? '?');
            this.emitProgress('importing', 55, 'Sauvegarde avant import…');
            const instantane = await instantaneAvant(`avant l'import ${isDriver ? 'du pilote' : 'de la campagne'} « ${nomQuiArrive} »`, { ajoutSeul });
            const bilan: string[] = [];
            if (instantane.statut === 'refuse' || instantane.statut === 'non-abouti') {
                const errMsg = instantane.statut === 'refuse'
                    ? `Sauvegarde préalable impossible — ${instantane.details} Rien n'a été importé.`
                    : "La sauvegarde préalable n'a pas abouti : rien n'a été importé.";
                this.emitProgress('error', 0, errMsg);
                gmToast(errMsg, 'error');
                return { success: false, failedAssets: [], warnings: [], error: errMsg };
            }
            bilan.push(instantane.statut === 'ecrit'
                ? `Sauvegarde automatique écrite juste avant l'import, à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`
                : `Aucune sauvegarde préalable : ${instantane.details}`);

            // Si stratégie 'replace' et qu'un ID de campagne est présent, on nettoie les anciennes références média
            // pour éviter de saturer le Media Hub avec des imports orphelins.
            if (conflicts.length > 0 && resolution.strategy === 'replace' && manifest.campaignId) {
                await useMediaStore.getState().removeCampaignReference(manifest.campaignId);
            }

            /*
              L'identifiant sous lequel la campagne entrera, fixé AVANT les
              médias pour qu'ils soient étiquetés pour elle — une copie ou une
              reprise en reçoit un neuf. La copie elle-même se fait après la
              réécriture des chemins (phase 6), comme avant : un chemin de média
              peut contenir l'identifiant de la campagne, et la copie le
              réécrirait.
            */
            const enCopie = resolution.strategy === 'clone' || resolution.strategy === 'rejouer';
            const idQuiEntre = campaignState
                ? (enCopie ? `camp-${crypto.randomUUID()}` : campaignState.campaign.id)
                : undefined;

            // Phase 5b : Remappage des assets (campagnes uniquement)
            this.emitProgress('remapping', 60, i18next.t('modules:system.nexus.messages.remap_media'));
            const failedAssets: string[] = [];
            const assetMap: Record<string, string> = {};

            if (raw.assetData) {
                const mediaStore = useMediaStore.getState();
                for (const [relativePath, dataUrl] of Object.entries(raw.assetData)) {
                    if (this.isDangerousPath(relativePath)) {
                        console.warn(`[NexusService] Path dangereux ignoré : ${relativePath}`);
                        failedAssets.push(relativePath);
                        continue;
                    }

                    try {
                        const response = await fetch(dataUrl);
                        const blob = await response.blob();
                        const fileName = relativePath.split('/').pop() ?? 'asset';

                        const assetEntry = manifest.assetMap?.find(
                            (a) => a.relativePath === relativePath
                        );
                        const originalRef = assetEntry?.originalRef;

                        const campaignId = isDriver ? (manifest.campaignId ?? null) : (idQuiEntre ?? manifest.campaignId);
                        const newMediaId = await mediaStore.addMedia(
                            new File([blob], fileName, { type: blob.type }),
                            ['nexus-import'],
                            campaignId ? [campaignId] : []
                        );

                        if (newMediaId && originalRef) {
                            assetMap[originalRef] = newMediaId;
                        }
                    } catch (assetErr) {
                        console.error(`[NexusService] Échec de l'import de l'asset : ${relativePath}`, assetErr);
                        failedAssets.push(relativePath);
                    }
                }
            }

            // Phrase 6 & 7 & 8 séparées par type
            if (isDriver && driverState) {
                // DRIVER IMPORT
                let finalState = driverState;
                if (resolution.strategy === 'clone') {
                    this.emitProgress('remapping', 80, 'Clonage du driver...');
                    finalState = this.applyResolutionToDriver(finalState, resolution);
                }

                this.emitProgress('injecting', 85, 'Injection dans la base de données système...');
                const decksAvant = new Set((useSessionOSStore.getState().decks ?? []).map((d: DeckManifest) => d.id));
                const poses = await this.poserLesPaquets(filePath, finalState);
                finalState = poses.state;
                try {
                    this.injectDriverState(finalState);
                } catch (err) {
                    // Le pilote n'est pas entré : les images qu'on vient de poser non plus.
                    await effacerLesImages(poses.neufs, useSessionOSStore.getState().decks ?? []);
                    throw err;
                }

                // Fin Driver
                bilan.push(resolution.strategy === 'clone'
                    ? `Pilote « ${finalState.gameDriver.name} » importé en copie.`
                    : conflicts.length > 0
                        ? `Pilote « ${finalState.gameDriver.name} » importé : la version locale « ${conflicts[0].existingName} » a été remplacée.`
                        : `Pilote « ${finalState.gameDriver.name} » importé.`);
                if (finalState.paquets?.length) {
                    const neufs = finalState.paquets.filter(p => !decksAvant.has(p.id)).length;
                    bilan.push(`Paquets de cartes du jeu : ${neufs} ajouté(s)`
                        + (finalState.paquets.length > neufs ? `, ${finalState.paquets.length - neufs} déjà présent(s), laissé(s) tels quels.` : '.'));
                }
                if (poses.entres) bilan.push(`Dont ${poses.entres} paquet(s) importé(s), avec leurs images. Le texte des cartes ne voyage pas dans l'archive.`);
                if (poses.ecartes.length) bilan.push(`⚠️ ${poses.ecartes.length} paquet(s) importé(s) écarté(s), images absentes ou illisibles : ${poses.ecartes.join(', ')}.`);
                this.consignerLeBilan(bilan);
                this.emitProgress('done', 100, i18next.t('modules:system.nexus.messages.import_success'), { bilan });
                gmToast(`${i18next.t('modules:system.nexus.messages.import_success')} : ${manifest.driverName}`, 'success');

                return {
                    success: true,
                    campaignName: manifest.driverName,
                    failedAssets: [],
                    warnings: [],
                    bilan,
                };
            } else if (campaignState) {
                // CAMPAIGN IMPORT
                // Phase 6 : Remappage des chemins dans l'état
                const remappedState = this.remapPaths(campaignState, assetMap);

                // Phrase 6 & 7 & 8 : Sync & Landing — copie ou reprise sous l'identifiant fixé en phase 5
                const finalState = this.applyResolutionToState(
                    remappedState, resolution, conflicts.length > 0,
                    prefixe => prefixe === 'camp' && idQuiEntre ? idQuiEntre : `${prefixe}-${crypto.randomUUID()}`,
                );

                const store = useSessionOSStore.getState();
                
                // Activer le mode Sync (bloque les re-renders intempestifs)
                if (finalState.modulesDuJeu !== undefined) await importerLesModules({ version: 1, campagnes: { [finalState.campaign.id]: finalState.modulesDuJeu } });
                store.setSystemSyncing(true);

                try {
                    this.emitProgress('injecting', 85, i18next.t('modules:system.nexus.messages.injecting_campaign'));
                    bilan.push(...signalerDependancesConservees(finalState.requiredDriverData, store.customGameDrivers,
                        finalState.requiredTemplateData, store.customSheetTemplates));
                    this.injectState(finalState);

                    /*
                      **Phase 7 : les deux bibliothèques audio, FUSIONNÉES.**

                      Les atmosphères étaient **remplacées** :
                      `setState({ atmospheres })` pur et simple. Importer le
                      bundle d'un ami effaçait donc toute la SoundBoard du
                      meneur — des heures de pads rangés, sans un mot et sans
                      retour possible.

                      *Le bon code était déjà là, deux lignes plus bas* : les
                      playlists fusionnaient proprement depuis le début. Les
                      deux suivent désormais la même règle — **ce qui porte le
                      même identifiant est remplacé, ce qui est nouveau
                      s'ajoute, ce qui n'est pas dans l'archive reste**.

                      Relevé le 2026-09-04 en relisant le guide de Nexus-OS.
                    */
                    fusionnerParIdentifiant(
                        finalState.atmospheres,
                        () => useSoundStore.getState().atmospheres,
                        (atmospheres) => useSoundStore.setState({ atmospheres }),
                    );

                    fusionnerParIdentifiant(
                        finalState.playlists,
                        () => useMusicStore.getState().playlists,
                        (playlists) => useMusicStore.setState({ playlists }),
                    );

                    // CRITIQUE : Navigation Landing Post-Import
                    console.log(`[NexusService] Finalizing import for ${finalState.campaign.id}. Landing on Cockpit.`);
                    store.setActiveCampaign(finalState.campaign.id);
                    store.setCurrentView('cockpit');

                    // Phase 8 : Succès — et le bilan de ce qui est entré (lot E6)
                    const nom = finalState.campaign.name;
                    bilan.push(
                        resolution.strategy === 'rejouer' ? `« ${nom} » importée en nouvelle partie : séances, journaux et parcours effacés, réserves au départ.`
                        : resolution.strategy === 'clone' ? `« ${nom} » importée en copie, à côté de l'original.`
                        : conflicts.length > 0 ? `« ${nom} » importée : la version locale « ${conflicts[0].existingName} » a été remplacée.`
                        : `« ${nom} » importée telle quelle.`,
                        `Entré : ${enUneLigne(recenserLArchive(finalState))}.`,
                        `Médias : ${Object.keys(assetMap).length} entré(s)`
                            + (failedAssets.length ? `, ${failedAssets.length} en échec (${failedAssets.join(', ')}).` : '.'),
                    );
                    this.consignerLeBilan(bilan);
                    this.emitProgress('done', 100, i18next.t('modules:system.nexus.messages.import_success'), { bilan });
                    gmToast(`${i18next.t('modules:system.nexus.messages.import_success')} : ${manifest.campaignName}`, 'success');

                    return {
                        success: true,
                        campaignName: manifest.campaignName,
                        failedAssets,
                        warnings: [],
                        bilan,
                    };
                } finally {
                    // Désactiver le mode Sync
                    store.setSystemSyncing(false);
                }
            }

            return { success: false, failedAssets: [], warnings: [], error: 'Type de bundle inconnu ou état manquant.' };

        } catch (err) {
            const message = err instanceof Error ? err.message : 'Erreur inconnue';
            console.error('[NexusService] Import échoué:', err);
            this.emitProgress('error', 0, message);
            gmToast(`Import échoué : ${message}`, 'error');
            return { success: false, failedAssets: [], warnings: [], error: message };
        }
    }
}

// ─────────────────────────────────────────────
// SINGLETON EXPORT
// ─────────────────────────────────────────────

export const nexusService = NexusService.getInstance();
