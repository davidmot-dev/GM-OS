import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import { useSoundStore } from '../../sound/useSoundStore';
import { useStoryboardStore } from '../../storyboard/useStoryboardStore';
import { useCombatStore } from '../../combat/useCombatStore';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useFavoriteStore } from '../../favorite/useFavoriteStore';
import { useWhiteboardStore } from '../../whiteboard/useWhiteboardStore';
import { useClockStore } from '../../../store/useClockStore';
import { segmentDesHorloges } from '../logic/segmentDesHorloges';
import { segmentDuTableau } from '../segmentDuTableau';
import { segmentDesDes } from '../segmentDesDes';
import { segmentDeLecture } from '../segmentDeLecture';
import { useMusicStore } from '../../music/useMusicStore';
import { useHardwareStore } from '../../../stores/useHardwareStore';
import { reglagesAudio } from '../reglagesAudio';
import { useImageStore } from '../../image/useImageStore';
import { useAmbientStore } from '../../ambient/useAmbientStore';
import i18n from '../../../i18n';

import { useDiceStore } from '../../../stores/useDiceStore';
import { useMapStore } from '../../map/useMapStore';
import { cartesDeLAtlasPourLaTable } from '../cartesDeLAtlasPourLaTable';
import { useRessourcesDeTableStore } from '../../table/useRessourcesDeTableStore';
import { getDifferentialPayload } from '../../../utils/syncUtils';
import { resolveToSendableUrl } from '../../../utils/mediaResolver';
import { crossWindowSync } from '../../../services/CrossWindowEventService';
import { cartesRestantesPourLaTable, mainsPourLaTable } from '../../session/logic/mainsDuPaquet';
import { abonnerApparenceTablettes, lireApparenceTablettes } from '../../../theme/apparenceTablettes';
import type { DonneesDuHub } from '../types/donneesDuHub';
import { idsDesCosmsCourants } from '../../session/logic/cosmsCourants';
import { useOrdreDuTourStore } from '../../combat/useOrdreDuTourStore';
import { effetsDuRound } from '../../combat/logic/paquetDAction';
import { filDuLecteur } from '../../../../electron/destinatairesDesMessages';
import { caviarderPourLesJoueurs, champsDuMeneur } from '../logic/caviardageDesJoueurs';
import { annoncerQuiEstAuSol } from '../../combat/ficheDesCombattants';

/**
 * Les champs des sections réservées au meneur, lus dans le magasin (PRV-02, 09/12) : la charge
 * d'un envoi différentiel ne porte pas les gabarits, le magasin si. Une fiche sans gabarit (un
 * combattant) prend celui du pilote actif.
 */
const champsDuMeneurDuMagasin = () => {
    const s = useSessionOSStore.getState();
    return champsDuMeneur(s.customSheetTemplates, s.getActiveDriver()?.templateId);
};

/**
 * Intervalle minimal entre deux synchronisations **forcées**.
 *
 * Assez court pour qu'un appareil qui se connecte ne le remarque pas, assez
 * long pour qu'une tablette qui se reconnecte en boucle ne déclenche pas autant
 * de synchronisations complètes.
 */
const FORCED_SYNC_FLOOR_MS = 1000;

export const useNexusSynchronizer = (isMainPC: boolean) => {
    const lastSyncRef = useRef(0);
    /** Dernière synchronisation **forcée**, pour en borner la cadence. */
    const lastForcedSyncRef = useRef(0);
    /** Rafale en cours : la dernière valeur part à l'expiration du frein. */
    const trailingSyncRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    /** Toujours la version courante de `handleSync`, pour que le report s'y réfère. */
    const handleSyncRef = useRef<((force?: boolean) => void) | null>(null);
    const lastBroadcastRef = useRef<Record<string, unknown>>({});
    const lastMapFastSyncRef = useRef(0);
    const lastWhiteboardFastSyncRef = useRef(0);

    const syncFast = useCallback((segmentName: string) => {
        if (!isMainPC) return;
        // Avoid re-broadcasting updates that are already being handled by CrossWindowSync
        if (crossWindowSync.isSyncing()) return;

        // Throttle map fast sync to avoid flooding the network (e.g. 100ms = 10fps)
        if (segmentName === 'map') {
            const now = Date.now();
            if (now - lastMapFastSyncRef.current < 100) return;
            lastMapFastSyncRef.current = now;
        }

        // Throttle whiteboard fast sync during drawing to 50ms (20fps), but bypass on end (activePath: null)
        if (segmentName === 'whiteboard') {
            const s = useWhiteboardStore.getState();
            const now = Date.now();
            const isDrawingEnd = s.activePath === null;
            if (!isDrawingEnd && (now - lastWhiteboardFastSyncRef.current < 50)) return;
            lastWhiteboardFastSyncRef.current = now;
        }
        
        try {
            const payload: DonneesDuHub = {};
            if (segmentName === 'dice') {
                const s = useDiceStore.getState();
                payload.dice = segmentDesDes(s);
            } else if (segmentName === 'clock') {
                const s = useClockStore.getState();
                payload.clock = segmentDesHorloges(s);
            } else if (segmentName === 'combat') {
                const s = useCombatStore.getState();
                // `isCombatProjected` fait partie du segment, comme les visibilités
                // pour l'horloge : sans lui, un destinataire qui ne recevrait que ce
                // segment garderait indéfiniment son ancien état de projection.
                payload.combat = {
                    combatants: annoncerQuiEstAuSol(s.combatants, useSessionOSStore.getState().getActiveDriver()?.combat?.coupsLocalises),
                    currentTurnIdx: s.currentTurnIdx,
                    round: s.round,
                    isCombatProjected: s.isCombatProjected,
                };
            } else if (segmentName === 'whiteboard') {
                const s = useWhiteboardStore.getState();
                payload.whiteboard = { 
                    // T4/M2 : les choix faits sur le PC voyagent aussi dans le flux rapide.
                    ...segmentDuTableau(s),
                    activeDrawerId: s.activeDrawerId, 
                    pathsCount: s.paths.length, 
                    version: s.version
                };
            } else if (segmentName === 'map') {
                const s = useMapStore.getState();
                payload.map = {
                    projectionTarget: s.projectionTarget,
                    projectedMapUrl: s.projectedMapUrl,
                    projectedIsVideo: s.projectedIsVideo,
                    projectedTokens: s.projectedTokens,
                    projectedPings: s.projectedPings,
                    projectedFogDataUrl: s.projectedFogDataUrl,
                    projectedMapWidth: s.projectedMapWidth,
                    projectedMapHeight: s.projectedMapHeight,
                    projectedIsGridEnabled: s.projectedIsGridEnabled,
                    projectedGridSize: s.projectedGridSize,
                    projectedGridDecalage: s.projectedGridDecalage,
                    projectedMesure: s.projectedMesure,
                    projectedGridColor: s.projectedGridColor,
                    projectedGridOpacity: s.projectedGridOpacity,
                    projectedIsMapMuted: s.projectedIsMapMuted,
                    projectedMapVolume: s.projectedMapVolume
                };
            }

            if (Object.keys(payload).length > 0 && window.appBridge) {
                window.appBridge.remote?.sendSync?.(payload, 'remote');
                window.appBridge.remote?.sendSync?.(payload, 'gm');
                const pourLaTable = caviarderPourLesJoueurs(payload, undefined, champsDuMeneurDuMagasin());
                window.appBridge.remote?.sendSync?.(pourLaTable, 'player');
                window.appBridge.remote?.sendSync?.(pourLaTable, 'hub');
            }
        } catch (e) {
            console.error(`[NexusSync] Fast-Sync Error (${segmentName}):`, e);
        }
    }, [isMainPC]);

    const handleSync = useCallback(async (force: boolean = false) => {
        if (!isMainPC) return;
        
        // Skip sync if the system is performing an atomic operation (Nexus import)
        if (useSessionOSStore.getState().isSystemSyncing || crossWindowSync.isSyncing()) {
            console.log('[NexusSync] Sync skipped: system or cross-window sync in progress.');
            return;
        }

        const now = Date.now();

        // Une demande forcée court-circuite le frein, et c'est voulu : un
        // appareil qui se connecte doit recevoir l'état sans attendre. Mais rien
        // n'en bornait la cadence, et `remote:request-sync` est déclenché par le
        // réseau — à chaque connexion de socket (SyncServer), et sur simple
        // message d'une tablette. Une tablette qui se reconnecte en boucle
        // relançait donc autant de synchronisations complètes, résolution des
        // médias comprise.
        //
        // Le plancher ne refuse pas la demande : il la reporte, et les demandes
        // d'une même rafale se fondent en une seule.
        if (force && now - lastForcedSyncRef.current < FORCED_SYNC_FLOOR_MS) {
            const reste = FORCED_SYNC_FLOOR_MS - (now - lastForcedSyncRef.current);
            if (trailingSyncRef.current) clearTimeout(trailingSyncRef.current);
            trailingSyncRef.current = setTimeout(() => {
                trailingSyncRef.current = null;
                handleSyncRef.current?.(true);
            }, reste);
            return;
        }
        if (force) lastForcedSyncRef.current = now;

        if (!force && now - lastSyncRef.current < 500) {
            // Report plutôt qu'abandon. Un `return` sec perdait définitivement la
            // dernière valeur d'une rafale : l'état diffusé restait celui d'avant,
            // sans que rien ne le rattrape.
            //
            // C'est la seule voie qu'emprunte le combat — `useCombatStore` est
            // abonné à `handleSync`, quand l'horloge, le tableau et la carte
            // passent par `syncFast`, qui ne freine ni l'horloge ni les dés. D'où
            // une bascule de projection qui s'appliquait pour ces trois-là et pas
            // pour le combat.
            if (trailingSyncRef.current) clearTimeout(trailingSyncRef.current);
            trailingSyncRef.current = setTimeout(() => {
                trailingSyncRef.current = null;
                handleSyncRef.current?.(true);
            }, 500 - (now - lastSyncRef.current));
            return;
        }

        if (trailingSyncRef.current) {
            clearTimeout(trailingSyncRef.current);
            trailingSyncRef.current = null;
        }
        lastSyncRef.current = now;

        try {
            const soundStore = useSoundStore.getState();
            const storyboardStore = useStoryboardStore.getState();
            const combatStore = useCombatStore.getState();
            const freshSessionOS = useSessionOSStore.getState();
            const favoriteStore = useFavoriteStore.getState();
            const materiel = useHardwareStore.getState();
            const musicStore = useMusicStore.getState();
            const imageStore = useImageStore.getState();
            const ambientStore = useAmbientStore.getState();


            const { sessions, campaigns, entities, players, activeCampaignId: currentCampaignId, clues, atlasMaps, customSheetTemplates, customGameDrivers } = freshSessionOS;

            /*
              **Le pilote de la campagne, pour le pupitre de la tablette.**

              *Défaut trouvé en corrigeant les dés échelonnés, le 2026-09-03 :*
              `RemoteSyncData` déclare `session.activeDiceConfig` depuis
              toujours, la tablette le lit — et **personne ne l'écrivait**. La
              carte « Système actif » et son bouton « Lancer Système » ne se sont
              donc jamais affichés : tout jet parti d'une tablette était un jet
              manuel. *Un champ déclaré des deux côtés et rempli par personne ne
              rend pas une erreur, il rend `undefined` — et une carte qui ne
              s'affiche pas ne se signale pas.*
            */
            const piloteActif = freshSessionOS.getActiveDriver();

            // 1. SOUNDS/PADS
            const atmosId = soundStore.activeAtmosphereId;
            const atmosphere = soundStore.atmospheres.find(a => a.id === atmosId) || soundStore.atmospheres[0];
            const sounds = atmosphere ? Object.values(atmosphere.pads).filter(p => !!p.filePath).map(p => ({
                id: p.id, title: p.title || p.id, active: true 
            })) : [];

            // 2. UNIVERSAL PADS
            /*
              **Quels pads sont actifs, et ce qui joue.**

              `RemoteUniversalPad.isActive` existait, la tablette dessinait son
              anneau lumineux — et **rien ne posait jamais le champ** : le point
              n'a donc pu s'allumer sur aucun pad depuis qu'il est écrit. Ce sont
              les deux platines de Music-OS et le thème chargé d'Ambient-OS qui
              détiennent la réponse ; il suffisait de la demander.
            */
            const platines = [musicStore.deckA, musicStore.deckB];
            const padsMusiqueActifs = new Set(
                platines.filter(d => d?.isPlaying && d.activePadId).map(d => d!.activePadId as string),
            );
            const pistesDAmbiance = ambientStore.tracks.filter(t => t.isPlaying).length;
            const themeDAmbianceActif = pistesDAmbiance > 0 ? ambientStore.themeChargeId : null;

            const musicPlaylist = musicStore.playlists.find(p => p.id === musicStore.activePlaylistId) || musicStore.playlists[0];
            const morceauxJouables = musicPlaylist?.pads.filter(p => !!p.url) || [];
            const musicPads = morceauxJouables.slice(0, 5).map(p => ({
                id: p.id, type: 'music' as const, label: p.label || 'Sans Nom', color: 'var(--accent)',
                isActive: padsMusiqueActifs.has(p.id),
            }));

            const toutesLesFavorites = imageStore.mediaList.filter(m => m.isFavorite);
            const favoriteImages = toutesLesFavorites.slice(0, 12);
            /* Une image projetée quelque part est un pad actif : le meneur voit d'un
               coup d'œil ce qui est déjà à l'écran, et n'a pas à le rappuyer. */
            const imagesProjetees = new Set(Object.values(imageStore.projections ?? {}).filter(Boolean) as string[]);
            const resolvedImagePads = await Promise.all(favoriteImages.map(async (m) => ({
                id: m.id, type: 'image' as const, label: m.name, imageUrl: await resolveToSendableUrl(m.path), color: 'var(--emerald-500)',
                isActive: imagesProjetees.has(m.id),
            })));

            /*
              **Les thèmes d'ambiance, ajoutés le 2026-09-04.**

              `sceneActions` savait déjà en lancer un depuis un pad — mais rien
              ne lui en envoyait jamais : la branche était **inatteignable**, et
              le guide d'Ambient-OS promettait depuis des mois un geste qui
              n'existait pas.

              Le sous-titre porte l'univers : deux jeux peuvent avoir leur
              « Taverne », et sur un téléphone on ne survole rien pour lever le
              doute.

              ⛔ **Traduits ici, avant l'envoi** (2026-10-03). Les thèmes livrés
              portent une clé (`modules:ambient.presets.themes.arcology`) que
              l'écran d'Ambient-OS traduit ; la tablette recevait la clé brute.
              Seules les clés livrées passent par `t` : un nom à vous qui
              contiendrait « : » serait lu comme un espace de noms, et coupé.
            */
            const traduit = (texte: string) => texte.startsWith('modules:') ? i18n.t(texte) : texte;
            const ambientPads = ambientStore.presets.slice(0, 8).map(p => ({
                id: p.id,
                type: 'ambient' as const,
                label: traduit(p.name),
                sublabel: traduit(p.universe),
                color: 'var(--cyan-500)',
                isActive: p.id === themeDAmbianceActif,
            }));

            const universalPads = [...musicPads, ...ambientPads, ...resolvedImagePads];

            /*
              **Les plafonds se disent.** La grille tronquait en silence : trente
              favoris en donnaient douze, et rien à l'écran ne l'indiquait. On
              envoie les deux nombres et la tablette écrit « 12 sur 30 » —
              *une liste tronquée sans le dire se lit comme une liste complète.*
            */
            const comptesDePads = {
                music: { montres: musicPads.length, total: morceauxJouables.length },
                ambient: { montres: ambientPads.length, total: ambientStore.presets.length },
                image: { montres: resolvedImagePads.length, total: toutesLesFavorites.length },
            };

            /*
              **Ce qui joue en ce moment.** Le flux portait ce qu'on peut
              déclencher et jamais ce qui est en cours : il fallait changer
              d'onglet — ou regarder l'écran du PC — pour savoir si une musique
              tournait.

              L'ambiance porte **son compte de pistes en plus de son nom** : une
              ambiance composée à la main n'a pas de thème, et dire « 3 pistes »
              reste vrai là où un nom serait inventé.
            */
            const platineQuiJoue = platines.find(d => d?.isPlaying);
            const lecture = {
                musique: platineQuiJoue?.activeTrackLabel ?? null,
                // T4/M1 : la ligne d'état porte le même nom traduit que le pad.
                ambiance: traduit(ambientStore.presets.find(p => p.id === themeDAmbianceActif)?.name ?? '') || null,
                pistesDAmbiance,
            };

            // 3. COMBAT & ENTITIES
            /*
              Tous les combattants, cachés compris : l'Aide au MJ les montre au meneur. Les cachés
              sont retirés pour la table par `caviarderPourLesJoueurs`, qui recalcule aussi
              l'indice du tour — le filtre d'ici le laissait sur la liste complète (essai T15 sur
              la Fire, 25/11/2026).
            */
            const resolvedCombatants = await Promise.all(annoncerQuiEstAuSol(combatStore.combatants, freshSessionOS.getActiveDriver?.()?.combat?.coupsLocalises).map(async (c) => ({
                id: c.id, name: c.name, hp: c.hp, hpMax: c.hpMax, init: c.init, isPlayer: c.isPlayer, faction: c.faction,
                healthSystem: c.healthSystem, avatar: await resolveToSendableUrl(c.avatar || ''), statuses: c.statuses,
                /*
                  De quel personnage et qui il vise : sa tablette y lit l'Avantage de Warhammer et la cible au sol
                  de RuneQuest (30/12/2026). La voie rapide les portait, cette copie-ci les effaçait.
                */
                ...(c.isPlayer ? { sourcePlayerId: c.sourcePlayerId, targetId: c.targetId, ...(c.warhammer ? { warhammer: c.warhammer } : {}) } : {}),
                ...(c.auSol ? { auSol: c.auSol } : {}),
            })));

            // 4. SESSION & NOTES
            const activeSession = sessions.find(s => s.status === 'active' && String(s.campaignId) === String(currentCampaignId));
            const notes = {
                public: activeSession?.publicSummary || 'Aucun résumé public.',
                private: activeSession?.gmSecrets || 'Confidentiel.'
            };

            // ── RÉSOLUTION GLOBALE DES MÉDIAS (m-xxx → URL HTTP/base64) ────────
            // Champs réels utilisés par les composants Hub :
            //   Entity    → .avatar
            //   AtlasMap  → .fileUrl
            //   Clue      → .mediaUrl
            //   Player    → .avatarUrl  |  PlayerCharacter → .portraitUrl
            //   Favorite  → .imageUrl, .tokenUrl

            // 4a. Avatars des joueurs et portraits des personnages
            const resolvedPlayers = await Promise.all(players.map(async (player) => ({
                ...player,
                avatarUrl: player.avatarUrl ? await resolveToSendableUrl(player.avatarUrl) : '',
                characters: await Promise.all((player.characters || []).map(async (char) => ({
                    ...char,
                    portraitUrl: char.portraitUrl ? await resolveToSendableUrl(char.portraitUrl) : '',
                }))),
            })));

            // 4b. Avatars des entités (PNJ, créatures) — champ réel : .avatar
            const resolvedEntities = await Promise.all(entities.map(async (entity) => ({
                ...entity,
                avatar: entity.avatar ? await resolveToSendableUrl(entity.avatar) : '',
            })));

            // 4c. Images des lieux (AtlasMap) — champ réel : .fileUrl
            // L'échelle de chaque carte part avec elle, lue sous son adresse d'origine avant
            // qu'elle devienne une adresse envoyable : la règle de la tablette (T19) en a besoin.
            const resolvedAtlasMaps = await cartesDeLAtlasPourLaTable(
                atlasMaps, useMapStore.getState().echellesDesCartes ?? {}, resolveToSendableUrl,
            );

            // 4d. Indices (Clue) — champ réel : .mediaUrl
            const resolvedClues = await Promise.all(clues.map(async (clue) => ({
                ...clue,
                mediaUrl: clue.mediaUrl ? await resolveToSendableUrl(clue.mediaUrl) : undefined,
            })));

            // 4e. Wallpaper de campagne
            const activeCampaign = campaigns.find(c => c.id === currentCampaignId);
            const rawWallpaper = activeCampaign?.wallpaperUrl || freshSessionOS.activeCampaignWallpaper;
            const resolvedWallpaper = rawWallpaper
                ? await resolveToSendableUrl(rawWallpaper)
                : null;

            if (resolvedWallpaper && rawWallpaper) {
                console.log(`[NexusSync] Wallpaper resolved: ${rawWallpaper.substring(0, 30)}... -> ${resolvedWallpaper.substring(0, 50)}...`);
            }

            // 4f. Favoris — champs réels : .imageUrl, .tokenUrl
            const resolvedFavorites = await Promise.all(favoriteStore.favorites.map(async (fav) => ({
                ...fav,
                imageUrl: (fav as { imageUrl?: string }).imageUrl
                    ? await resolveToSendableUrl((fav as { imageUrl?: string }).imageUrl!)
                    : undefined,
                tokenUrl: (fav as { tokenUrl?: string }).tokenUrl
                    ? await resolveToSendableUrl((fav as { tokenUrl?: string }).tokenUrl!)
                    : undefined,
            })));

            /*
              ⛔ **L'état en direct se lit APRÈS les résolutions, jamais avant.**

              Ces cinq lectures se faisaient en tête, avant une douzaine
              d'`await` — les médias des entités, de l'Atlas, des indices, des
              favoris. Une synchronisation partie au début d'un moment de
              storyboard (la musique, les lumières, le moment lui-même
              l'éveillent) arrivait donc au Player Hub **environ une seconde
              plus tard, avec la carte d'avant la projection** : la carte
              apparaissait, puis s'effaçait devant le décor. Trouvé par David
              le 2026-09-25 ; le moniteur n'était pas touché, le projecteur ne
              lisant pas cette voie.

              *Une photo prise avant d'attendre montre ce qui était, pas ce qui
              est.* Rien de ce qui suit n'est attendu : l'envoi part avec l'état
              du moment où il part.
            */
            const clockStore = useClockStore.getState();
            const whiteboardStore = useWhiteboardStore.getState();
            const diceStore = useDiceStore.getState();
            const mapStore = useMapStore.getState();
            const reservesStore = useRessourcesDeTableStore.getState();

            const fullState = {
                apparence: lireApparenceTablettes(),
                sounds, moments: storyboardStore.moments.filter(m => String(m.campaignId) === String(currentCampaignId)).map(m => ({ id: m.id, name: m.name })),
                /*
                  ⭐ **Les trois voies partent ensemble, avec la liste des sorties
                  DU MENEUR.** La tablette ne peut pas l'établir : `enumerateDevices()`
                  y rendrait ses propres haut-parleurs, et le choix ne changerait
                  rien — *avec une liste qui aurait pourtant l'air juste.*
                */
                audio: reglagesAudio({
                    appareils: materiel.audioDevices,
                    nomDeLaSortie: materiel.getAudioLabel,
                    sound: soundStore,
                    music: musicStore,
                    ambient: ambientStore,
                }),
                combat: { 
                    combatants: resolvedCombatants, 
                    currentTurnIdx: combatStore.currentTurnIdx, 
                    round: combatStore.round,
                    isCombatProjected: combatStore.isCombatProjected
                },
                notes,
                /*
                  **Sept champs déclarés, quatre envoyés — corrigé le 2026-09-05.**

                  `RemoteSyncData.whiteboard` annonçait `currentTool`,
                  `currentColor` et `currentWidth` ; **rien ne les mettait dans
                  le message**. Ils restaient donc à leur valeur de départ sur la
                  tablette — crayon, blanc, épaisseur 3 — pour toujours.

                  Ce n'était pas qu'un affichage faux : `RemoteDrawingCanvas`
                  recopie ces trois champs dans **chaque tracé qu'il émet**. Tout
                  ce qui était dessiné depuis une tablette partait donc en crayon
                  blanc d'épaisseur 3 quel que soit l'outil touché, et **la gomme
                  dessinait au lieu d'effacer**.

                  *C'est mot pour mot l'asymétrie que l'en-tête de
                  `remote.types.ts` décrit pour `RemoteCombatant`, trois champs
                  plus haut dans le même fichier : une divergence entre celui qui
                  écrit et celui qui lit est indétectable par construction.*
                */
                whiteboard: segmentDuTableau(whiteboardStore),
                clock: segmentDesHorloges(clockStore),
                universalPads,
                comptesDePads,
                lecture,
                /*
                  **Le fil de messages, ajouté le 2026-09-05.** Les cent
                  derniers seulement : les envoyer tous à chaque diffusion
                  grossirait la charge pour un historique que personne ne relit
                  sur une tablette.

                  ⛔ **Le fil DU MENEUR, de la campagne active** (2026-10-12) : la
                  tablette du meneur reçoit ce que GM-OS montre — jamais ce que
                  deux joueurs se disent (décision de David : gardés mais
                  cachés). Et cette clé est **retirée** de la charge des joueurs
                  plus bas : elle partait à chaque tablette.
                */
                messages: filDuLecteur(freshSessionOS.messages ?? [], currentCampaignId, { role: 'meneur' }, 100),
                /*
                  **La trame, le wiki et les indices** — ajoutés le 2026-09-05.
                  L'onglet Notes ne portait que deux champs de texte libre ;
                  tout ce qu'un meneur relit vraiment en séance restait sur
                  l'écran du PC, hors de portée dès qu'il tient la tablette.
                */
                lectureDuMeneur: segmentDeLecture(currentCampaignId, {
                    actes: freshSessionOS.actes,
                    scenes: freshSessionOS.scenes,
                    wikiEntries: freshSessionOS.wikiEntries,
                    clues: freshSessionOS.clues,
                }),
                dice: segmentDesDes(diceStore),
                map: { 
                    projectionTarget: mapStore.projectionTarget, 
                    projectedMapUrl: mapStore.projectedMapUrl, 
                    projectedIsVideo: mapStore.projectedIsVideo,
                    projectedTokens: mapStore.projectedTokens, 
                    projectedPings: mapStore.projectedPings,
                    projectedFogDataUrl: mapStore.projectedFogDataUrl,
                    projectedMapWidth: mapStore.projectedMapWidth,
                    projectedMapHeight: mapStore.projectedMapHeight,
                    projectedIsGridEnabled: mapStore.projectedIsGridEnabled,
                    projectedGridSize: mapStore.projectedGridSize,
                    projectedGridDecalage: mapStore.projectedGridDecalage,
                    projectedMesure: mapStore.projectedMesure,
                    projectedGridColor: mapStore.projectedGridColor,
                    projectedGridOpacity: mapStore.projectedGridOpacity,
                    projectedIsMapMuted: mapStore.projectedIsMapMuted,
                    projectedMapVolume: mapStore.projectedMapVolume
                },
                // ── Session Data ──────────────────────────────────────────────────
                session: {
                    sessions,
                    campaigns,
                    players: resolvedPlayers,
                    entities: resolvedEntities,
                    atlasMaps: resolvedAtlasMaps,
                    clues: resolvedClues,
                    customSheetTemplates,
                    customGameDrivers,
                    activeCampaignId: currentCampaignId,
                    activeCampaignName: freshSessionOS.activeCampaignName || campaigns.find(c => c.id === currentCampaignId)?.name || 'NONE',
                    activeCampaignWallpaper: resolvedWallpaper,
                    // Torg : la tablette n'a pas les scènes, le meneur lui dit le cosm courant.
                    cosmsCourants: idsDesCosmsCourants(activeCampaign, freshSessionOS.scenes ?? []),
                    // Torg : la carte du round, pour le jet des Héros sur tablette (Déstabilisés, Un de plus).
                    effetsDuRound: (() => {
                        const ordre = useOrdreDuTourStore.getState();
                        return effetsDuRound(ordre, ordre.carte ? (freshSessionOS.decks ?? []).find(d => d.id === ordre.carte!.deckId) : undefined, 'joueurs');
                    })(),
                    characterLocks: freshSessionOS.connectedCharacters,
                    favorites: resolvedFavorites,
                    /*
                      **Les réserves de table, et l'état qu'elles portent.**

                      Demandé par David le 2026-08-15 : *« permet juste aux
                      joueurs d'avoir une vue sur l'Impulsion et de la gérer »*.
                      L'Impulsion est **commune aux joueurs** et n'existait que
                      dans la fenêtre du meneur — une réserve partagée que le
                      groupe ne voit pas n'est pas partagée, c'est la réserve du
                      MJ qu'il annonce à voix haute.

                      On envoie l'état brut, sans le filtrer par ce qui est
                      visible : le caviardage se fait à l'affichage, et un
                      filtrage ici priverait le panneau de jet du montant à
                      débiter sur une réserve que le joueur ne voit pas mais
                      dont le report l'alimente — la Menace, précisément.
                    */
                    reservesDeTable: currentCampaignId ? (reservesStore.reserves[currentCampaignId] ?? {}) : {},
                    /*
                      **Ce que la tablette a besoin de savoir du pilote pour
                      lancer** : sa configuration de dés, et **s'il s'agit d'un
                      jeu à dés échelonnés**.

                      Ce second point ne se déduit pas de `dice.engine` seul : un
                      pilote peut déclarer `jet.desEchelonnes` et un moteur qui
                      dit autre chose — c'est le défaut que David a trouvé au
                      pupitre le 2026-09-03, et la Forge a un contrôle exprès
                      pour lui. *On envoie donc la réponse, pas la question.*
                    */
                    activeDiceConfig: piloteActif?.dice ?? null,
                    desEchelonnes: !!piloteActif?.jet?.desEchelonnes
                        || piloteActif?.dice?.engine === 'yze-echelonne',
                    plafondDesD12: piloteActif?.jet?.desEchelonnes?.plafondDesD12,
                    // Year Zero : le dernier jet du pupitre se force depuis la télécommande (2026-10-14).
                    jetForcable: !!piloteActif?.jet?.forcer,
                    // 2d20 : la télécommande règle les réserves du dernier jet (C1, 2026-10-22).
                    reservesAuPupitre: !!piloteActif?.jet?.reserve?.ressource && !!piloteActif?.jet?.reserve?.cout?.length,
                    /*
                      **Les cartes tenues en main — décidé par David le 2026-08-30.**

                      Le paquet détient la vérité ; la tablette n'en reçoit que
                      ce qu'elle a le droit de montrer. `mainsPourLaTable`
                      **retire l'index de toute carte face cachée** et n'en
                      laisse que le compte : la diffusion est un seul message
                      pour toutes les tablettes, et un secret caviardé à
                      l'affichage serait déposé sur l'appareil de chaque joueur.

                      Les manifestes suivent, sans quoi la tablette recevrait
                      des numéros de carte et aucun moyen d'en tirer une image.
                    */
                    decks: freshSessionOS.decks ?? [],
                    /*
                      Les propositions de carte, pour que le destinataire les
                      voie et puisse répondre. Seules celles **en attente**
                      partent : une demande acceptée ou refusée n'a plus rien à
                      dire, et l'historique complet grossirait la charge à
                      chaque diffusion.
                    */
                    demandesDeCarte: (freshSessionOS.demandesDeCarte ?? [])
                        .filter(d => d.statut === 'en-attente'),
                    /*
                      **Le compte des pioches, et rien de plus.** Sans lui, la
                      tablette d'un paquet ouvert ne saurait ni annoncer ce
                      qu'il reste ni éteindre son bouton sur un paquet vide.
                      `cartesRestantesPourLaTable` n'en sort que des nombres :
                      `remainingIndices` est le paquet **dans l'ordre où il sera
                      tiré**, et le diffuser livrerait la suite de la partie.
                    */
                    cartesRestantes: cartesRestantesPourLaTable(freshSessionOS.deckStates ?? {}),
                    mainsDesPaquets: Object.fromEntries(
                        Object.entries(freshSessionOS.deckStates ?? {})
                            .map(([deckId, etat]) => [deckId, mainsPourLaTable(etat)])
                            .filter(([, mains]) => (mains as unknown[]).length > 0),
                    ),
                },
            } satisfies DonneesDuHub;

            if (isMainPC) {
                console.log('[NexusSync] Broadcasting state update:', {
                    activeCampaignId: currentCampaignId,
                    activeCampaignName: fullState.session.activeCampaignName,
                    sessions: fullState.session.sessions.length,
                    activeSessionId: fullState.session.sessions.find(s => s.status === 'active')?.id
                });
            }

            // `session` agrège campagnes, entités, lieux, indices et favoris —
            // les médias résolus compris. Comparé d'un bloc, renommer un
            // personnage retransmettait tout le reste ; comparé champ par champ,
            // seul ce qui bouge repart. Les destinataires appliquent déjà ces
            // champs individuellement (voir applySyncPayload).
            // La comparaison ne fabrique aucune valeur : elle ne conserve que
            // des champs de fullState, lui-même contrôlé par DonneesDuHub.
            const diffPayload: DonneesDuHub = force
                ? fullState
                : getDifferentialPayload(fullState, lastBroadcastRef.current, { deepSegments: ['session'] }) as DonneesDuHub;
            
            if (Object.keys(diffPayload).length > 0 && window.appBridge) {
                // Roles: remote/gm see everything. player sees sanitized.
                window.appBridge.remote?.sendSync?.(diffPayload, 'remote');
                window.appBridge.remote?.sendSync?.(diffPayload, 'gm');

                // Copie de notre propre message typé, pas une entrée distante.
                // JetTransmis accepte la chaîne produite par JSON pour Date.
                /*
                  **Une seule fonction pour tout ce que la table ne reçoit pas**
                  (S1, S2 de l'audit du 2026-10-22) : notes privées, fil du
                  meneur (2026-10-12), avis de séance, secrets des entités et des
                  combattants, objectifs Alien — et désormais la trame du meneur
                  (`lectureDuMeneur`) et les `gmNotes` des lieux, des campagnes et
                  des personnages, qui partaient sur chaque tablette.
                */
                const playerDiff = caviarderPourLesJoueurs(JSON.parse(JSON.stringify(diffPayload)), undefined, champsDuMeneurDuMagasin()) as DonneesDuHub;

                window.appBridge.remote?.sendSync?.(playerDiff, 'player');
                window.appBridge.remote?.sendSync?.(playerDiff, 'hub'); // Ensuring Hubs get the player-sanitized data too

                lastBroadcastRef.current = fullState;
            }
        } catch (e) {
            console.error('[NexusSync] Full Sync Error:', e);
        }
    }, [isMainPC]);

    // Le report du frein passe par cette référence : `handleSync` ne peut pas
    // s'appeler lui-même depuis son propre `useCallback`.
    useLayoutEffect(() => { handleSyncRef.current = handleSync; }, [handleSync]);

    // Subscriptions logic
    useEffect(() => {
        if (!isMainPC) return;

        const unsubs = [
            abonnerApparenceTablettes(apparence => {
                // Segment isolé : pas de nouvelle résolution des médias, ni d'envoi à chaque battement.
                window.appBridge?.remote?.sendSync?.({ apparence }, 'remote');
                window.appBridge?.remote?.sendSync?.({ apparence }, 'player');
                window.appBridge?.remote?.sendSync?.({ apparence }, 'hub');
            }),
            useWhiteboardStore.subscribe(() => syncFast('whiteboard')),
            useClockStore.subscribe(() => syncFast('clock')),
            useMusicStore.subscribe(() => handleSync()),
            useSoundStore.subscribe(() => handleSync()),
            useImageStore.subscribe(() => handleSync()),
            useCombatStore.subscribe(() => handleSync()),
            useDiceStore.subscribe(() => syncFast('dice')),
            // Une échelle rangée ou corrigée repart avec les cartes de l'Atlas (T19) : c'est la
            // séance entière qui la porte, pas le flux rapide de la carte.
            useMapStore.subscribe((s, prev) => (s.projectedMapUrl !== prev.projectedMapUrl || s.echellesDesCartes !== prev.echellesDesCartes)
                ? handleSync() : syncFast('map')),
            useSessionOSStore.subscribe(() => handleSync()),
            /*
              **Deux magasins diffusés dans la séance, mais que rien n'écoutait**
              (16/10) : la carte du round (Torg) et les réserves de table. Un
              clic sur le bandeau ou une carte retournée ne partait vers les
              tablettes qu'au prochain changement d'un autre magasin.
            */
            useOrdreDuTourStore.subscribe(() => handleSync()),
            useRessourcesDeTableStore.subscribe(() => handleSync()),
        ];

        handleSync(true); // Initial sync

        return () => {
            unsubs.forEach(u => u());
            if (trailingSyncRef.current) {
                clearTimeout(trailingSyncRef.current);
                trailingSyncRef.current = null;
            }
        };
    }, [isMainPC, handleSync, syncFast]);

    return { handleSync, syncFast };
};
