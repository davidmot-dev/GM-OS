import { DUREE_D_UN_PING } from './dureeDUnPing';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { stockageLocalDuMJ } from '../../utils/ecritureReserveeAuMJ';
import type { 
    MapToken, MapPing, MagicEffect, DangerZone, 
    WeatherType, TimeOfDay, LayerId, LayerVisibility, FogRegistry, MapPreset, DangerZonePreset 
} from './types';
import { useJournalStore } from '../journal/useJournalStore';
import { fogDB } from '../../utils/indexedDB';
import { exposerMagasinDuHub } from '../../utils/magasinsDuHub';
import { echelleDUnAncienPreset, lireEchelle, type EchelleDeCarte } from './echelle/echelle';
import type { MesureProjetee } from './echelle/mesureProjetee';
import {
    avecLEchelle, echelleALaMain, echelleDeLaCarte, echelleSansValeur, graineDuRegistre,
    lireLeRegistre, type RegistreDesEchelles,
} from './echelle/registreDesEchelles';

/**
 * **Le décalage de la grille dessinée** : celui de l'échelle de la carte, quand sa taille est
 * celle de la grille (T13). Une taille réglée autrement (preset d'avant, curseur sans carte) ne
 * reprend pas un décalage pensé pour une autre case.
 */
export function decalageDeLaGrille(state: { gridSize: number; echelle: EchelleDeCarte | null }): { x: number; y: number } {
    const { echelle, gridSize } = state;
    return echelle && echelle.caseEnPixels === gridSize ? { ...echelle.decalage } : { x: 0, y: 0 };
}

/** La grille d'une carte jamais vue : elle n'hérite plus de celle de la précédente (C7). */
const GRILLE_PAR_DEFAUT = 50;

/**
 * Le combattant né de cette entité, s'il y en a un sur le plateau.
 *
 * **Lu par le global et non importé** : `useCombatStore` fait déjà l'inverse
 * pour la même raison — un import direct fermerait un cycle entre les deux
 * magasins. On suit la convention du dépôt plutôt que d'en inventer une
 * seconde.
 */
function combattantDeLEntite(sourceEntityId?: string): string | undefined {
    if (!sourceEntityId) return undefined;
    try {
        const combat = (window as unknown as {
            useCombatStore?: { getState: () => { combatants: { id: string; sourceEntityId?: string }[] } };
        }).useCombatStore?.getState();
        return combat?.combatants.find(c => c.sourceEntityId === sourceEntityId)?.id;
    } catch {
        return undefined;
    }
}

interface MapState {
    mapUrl: string | null;
    mapName: string | null;
    isVideo: boolean;
    fogDataUrl: string | null;
    fogRegistry: FogRegistry;
    layerVisibility: LayerVisibility;

    tokens: MapToken[];
    pings: MapPing[];
    magicEffects: MagicEffect[];
    dangerZones: DangerZone[];
    dangerZonePresets: DangerZonePreset[];

    // Environment
    weatherType: WeatherType;
    weatherIntensity: number;
    timeOfDay: TimeOfDay;

    // Grid
    isGridEnabled: boolean;
    gridSize: number;
    gridColor: string;
    gridOpacity: number;

    /*
      **L'échelle, une par carte** (chantier « L'échelle des cartes et les portées des
      pilotes », T6 — `documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`).

      `echellesDesCartes` range, sous l'adresse de chaque carte, ce que le meneur a décidé :
      échelle acceptée, calée, taille réglée au curseur, « sans échelle ». **Le meneur seul
      l'écrit** ; le contrat entre fenêtres (`contratsEntreFenetres.ts`) ne laisse passer
      aucun de ces trois champs, si bien qu'un écho du Player Hub ne peut pas l'écraser (C22).
      `echelle` est celle de la carte chargée, déduite du registre par `setMap` ; `gridSize`
      la suit. `propositionDEchelle` attend l'accord du meneur et n'est pas persistée.
    */
    echellesDesCartes: RegistreDesEchelles;
    echelle: EchelleDeCarte | null;
    propositionDEchelle: { mapUrl: string; echelle: EchelleDeCarte } | null;

    // View
    zoom: number;
    panX: number;
    panY: number;
    viewResetCounter: number;

    // Audio (Persistent for projection)
    isMapMuted: boolean;
    mapVolume: number;
    mapOutputDeviceId: string;

    // Actions
    setMap: (url: string | null, isVideo?: boolean, name?: string, narrativeDescription?: string) => void;
    setFogDataUrl: (dataUrl: string | null) => void;
    addToken: (token: Omit<MapToken, 'id'> & { sourceEntityId?: string }) => void;
    updateToken: (id: string, updates: Partial<MapToken>) => void;
    updateProjectedToken: (id: string, updates: Partial<MapToken>) => void;
    removeToken: (id: string) => void;
    clearTokens: () => void;
    
    addPing: (x: number, y: number, color: string) => void;
    removePing: (id: string) => void;

    addMagicEffect: (effect: Omit<MagicEffect, 'id'>) => void;
    removeMagicEffect: (id: string) => void;
    clearMagicEffects: () => void;

    addDangerZone: (zone: Omit<DangerZone, 'id' | 'activeTokenIds'>) => void;
    updateDangerZone: (id: string, updates: Partial<DangerZone>) => void;
    removeDangerZone: (id: string) => void;
    clearDangerZones: () => void;
    attachZoneToToken: (zoneId: string, tokenId: string | null) => void;
    
    addDangerZonePreset: (preset: Omit<DangerZonePreset, 'id'>) => DangerZonePreset;
    removeDangerZonePreset: (id: string) => void;
    updateDangerZonePreset: (id: string, updates: Partial<DangerZonePreset>) => void;

    triggerFogCommand: (command: 'reveal_all' | 'hide_all' | null) => void;
    fogCommand: 'reveal_all' | 'hide_all' | null;

    toggleLayer: (layerId: LayerId) => void;

    setWeather: (type: WeatherType, intensity?: number) => void;
    setTimeOfDay: (time: TimeOfDay) => void;

    setGridEnabled: (enabled: boolean) => void;
    setGridSize: (size: number) => void;
    setGridColor: (color: string) => void;
    setGridOpacity: (opacity: number) => void;

    /** Pose une proposition pour cette carte ; ignorée si une autre carte est chargée entre-temps. */
    proposerUneEchelle: (mapUrl: string, echelle: EchelleDeCarte | null) => void;
    /** Applique et range l'échelle de la carte chargée. */
    accepterLEchelle: (echelle: EchelleDeCarte) => void;
    /** Range « sans échelle » : la grille reste, la valeur d'une case est inconnue. */
    carteSansEchelle: () => void;
    /**
     * Range l'échelle d'une carte qui n'est pas forcément la carte chargée : celle d'un export
     * VTT qu'on vient d'importer dans la médiathèque (T20, C19). Si c'est la carte chargée,
     * elle se pose aussitôt.
     */
    rangerLEchelleDUneCarte: (adresse: string, echelle: EchelleDeCarte) => void;

    setMapMuted: (muted: boolean) => void;
    setMapVolume: (volume: number) => void;
    setMapOutputDevice: (deviceId: string) => void;

    setViewState: (zoom: number, panX: number, panY: number) => void;
    setMapDimensions: (width: number, height: number) => void;
    resetView: () => void;
    mapWidth: number;
    mapHeight: number;
    
    // Projected state
    projectedMapUrl: string | null;
    projectedIsVideo: boolean;
    projectedFogDataUrl: string | null;
    projectedTokens: MapToken[];
    projectedPings: MapPing[];
    projectedMagicEffects: MagicEffect[];
    projectedDangerZones: DangerZone[];

    projectedWeatherType: WeatherType;
    projectedWeatherIntensity: number;
    projectedTimeOfDay: TimeOfDay;
    projectedMapWidth: number;
    projectedMapHeight: number;
    projectedIsGridEnabled: boolean;
    projectedGridSize: number;
    /** Le décalage de la grille de la carte projetée (chantier des échelles, T13). */
    projectedGridDecalage: { x: number; y: number };
    /**
     * La règle et les cercles du meneur, déjà calculés, vers le Player Hub et la projection
     * (chantier des échelles, T18, C22). Écrit par `MapCanvas` chez le meneur seulement ; en
     * mémoire, jamais rangé.
     */
    projectedMesure: MesureProjetee | null;
    projectedGridColor: string;
    projectedGridOpacity: number;
    projectedIsMapMuted: boolean;
    projectedMapVolume: number;

    projectionTarget: 'hub' | 'monitor' | null;
    /**
     * **Le moniteur qui porte la carte**, quand `projectionTarget` vaut
     * `'monitor'` — lequel, `'monitor'` ne le dit pas.
     *
     * Écrit par `projeterLaCarteSur`, lu par le Storyboard pour rendre la
     * projection d'avant un moment (2026-09-25) — **et par les projecteurs**,
     * où il voyage avec la cible : sans lui, `'monitor'` allumait la carte dans
     * toutes les fenêtres de projection (`fenetreDeLaCarte.ts`). Comme la
     * cible, il appartient au MJ : une fenêtre secondaire ne le réécrit pas.
     */
    ecranDeLaCarte: string | null;
    /**
     * Rafraîchit l'instantané projeté de la carte.
     *
     * `start: true` **démarre** la projection si aucune n'est active — réservé au
     * geste explicite du MJ, dans `MapProjectionModal`.
     */
    syncToPlayers: (options?: { start?: boolean }) => void;
    clearProjectedState: () => void;
    resetProjectionState: () => void;

    // Map Presets
    mapPresets: MapPreset[];
    saveCurrentAsPreset: (name: string) => void;
    loadPreset: (id: string) => void;
    deletePreset: (id: string) => void;

    // These specific UI-related fields are kept in MapStore for projection parity but edited via UIStore usually
    dangerShape: 'circle' | 'rect' | 'line' | 'cone';
    setDangerShape: (shape: 'circle' | 'rect' | 'line' | 'cone') => void;
    auraOverride: boolean;
    setAuraOverride: (val: boolean) => void;
    difficultTerrainOverride: boolean;
    setDifficultTerrainOverride: (val: boolean) => void;
    movementCostOverride: number;
    setMovementCostOverride: (val: number) => void;
    dangerRotation: number;
    setDangerRotation: (val: number) => void;
}

export const useMapStore = create<MapState>()(
    persist(
        (set, get) => ({
            mapUrl: null,
            mapName: null,
            isVideo: false,
            fogDataUrl: null,
            fogRegistry: {},
            layerVisibility: {
                fog: true,
                grid: true,
                tokens: true,
                magic: true,
                danger: true,
                weather: true,
                ambiance: true
            },
            tokens: [],
            pings: [],
            magicEffects: [],
            dangerZones: [],
            dangerZonePresets: [
                { id: 'preset-fire', name: 'Zone de Feu', color: '#ef4444', hueSceneId: 'fire-scene-id', audioAtmosphereId: 'fire-ambience-id' },
                { id: 'preset-poison', name: 'Nuage Toxique', color: '#10b981', hueSceneId: 'poison-scene-id', audioAtmosphereId: 'poison-ambience-id' },
                { id: 'preset-cold', name: 'Zone de Givre', color: '#3b82f6', hueSceneId: 'cold-scene-id', audioAtmosphereId: 'cold-ambience-id' }
            ],

            weatherType: 'none',
            weatherIntensity: 0.5,
            timeOfDay: 'day',
            mapWidth: 0,
            mapHeight: 0,

            isGridEnabled: false,
            gridSize: 50,
            gridColor: '#ffffff',
            gridOpacity: 0.2,

            echellesDesCartes: {},
            echelle: null,
            propositionDEchelle: null,

            zoom: 1,
            panX: 0,
            panY: 0,
            viewResetCounter: 0,

            isMapMuted: false,
            mapVolume: 0.5,
            mapOutputDeviceId: 'default',

            projectionTarget: null,
            ecranDeLaCarte: null,
            projectedMapUrl: null,
            projectedIsVideo: false,
            projectedFogDataUrl: null,
            projectedTokens: [],
            projectedPings: [],
            projectedMagicEffects: [],
            projectedDangerZones: [],
            projectedWeatherType: 'none',
            projectedWeatherIntensity: 0.5,
            projectedTimeOfDay: 'day',
            projectedMapWidth: 0,
            projectedMapHeight: 0,
            projectedIsGridEnabled: false,
            projectedGridSize: 50,
            projectedGridDecalage: { x: 0, y: 0 },
            projectedMesure: null,
            projectedGridColor: '#ffffff',
            projectedGridOpacity: 0.2,
            projectedIsMapMuted: false,
            projectedMapVolume: 0.5,

            setMap: async (mapUrl: string | null, isVideo = false, mapName = 'Sans titre', narrativeDescription?: string) => {
                const state = get();
                
                // Load fog from IndexedDB instead of memory registry primarily
                let savedFog: string | null = null;
                if (mapUrl) {
                    savedFog = await fogDB.getItem(mapUrl);
                    // Fallback to memory registry for legacy transition
                    if (!savedFog) savedFog = state.fogRegistry[mapUrl];
                }

                /*
                  **L'échelle de CETTE carte, ou aucune** (C7). Avant le 12/12/2026, la
                  grille restait celle de la carte précédente : une carte neuve héritait
                  d'une taille qui n'était pas la sienne. Les cinq chemins de chargement
                  passent ici. Le registre est relu après l'attente du brouillard : il a
                  pu changer pendant ce temps.
                */
                const echelle = echelleDeLaCarte(get().echellesDesCartes, mapUrl);
                set({
                    mapUrl, isVideo, mapName, fogDataUrl: savedFog || null,
                    echelle,
                    propositionDEchelle: null,
                    ...(mapUrl ? { gridSize: echelle ? echelle.caseEnPixels : GRILLE_PAR_DEFAUT } : {}),
                });
                
                if (mapUrl) {
                    useJournalStore.getState().addEvent({
                        type: 'LOCATION',
                        /*
                          **Le lieu est le sujet, le geste ne l'est pas.**
                          `LOCATION` retombe sur `chronique`, donc « Le MJ a
                          chargé la carte "X" » — qui dit lui-même que c'est le
                          MJ qui agit — partait au modèle comme matière de
                          récit. Charger une carte est un geste de table, au même
                          titre que lancer une musique. Le type reste
                          `LOCATION` pour l'icône et le filtre ; c'est la nature
                          qui est corrigée.
                        */
                        nature: 'trace',
                        title: `🗺️ Carte chargée: ${mapName}`,
                        content: narrativeDescription || `Le MJ a chargé la carte "${mapName}".`
                    });
                }
                if (get().projectionTarget) get().syncToPlayers();
            },

            setFogDataUrl: async (fogDataUrl: string | null) => {
                const mapUrl = get().mapUrl;
                if (!mapUrl) return;

                const updatedRegistry = { ...get().fogRegistry };
                if (fogDataUrl) {
                    updatedRegistry[mapUrl] = fogDataUrl;
                    // Persist to IndexedDB
                    await fogDB.setItem(mapUrl, fogDataUrl);
                } else {
                    delete updatedRegistry[mapUrl];
                    await fogDB.removeItem(mapUrl);
                }

                set({ fogDataUrl, fogRegistry: updatedRegistry });
                if (get().projectionTarget) get().syncToPlayers();
            },

            /**
             * **Le lien vers le combattant se pose ICI, au goulot.**
             *
             * `linkedCombatantId` n'était posé que par UN des cinq chemins de
             * création — le bouton de la carte. Les quatre autres — fiche de
             * PNJ, dossier de favori, détail d'entité — envoyaient un jeton
             * anonyme, et le Cortex retombait alors sur une **égalité de noms**
             * pour le relier : « Garde 1 » et « Garde #1 » ne se lient pas, et
             * le combattant disparaissait de l'analyse sans un mot.
             *
             * Le remède n'est pas de rendre l'appariement plus malin, c'est de
             * **poser le lien quand on le connaît**. Ces quatre chemins partent
             * d'une entité : on retrouve le combattant par son `sourceEntityId`,
             * qui est un identifiant et non un mot.
             *
             * Au goulot plutôt que chez les cinq appelants, pour la même raison
             * que les états manquants d'un combattant : *un invariant tenu à
             * cinq endroits finit tenu à quatre.*
             */
            addToken: (token: Omit<MapToken, 'id'> & { sourceEntityId?: string }) => {
                const id = Math.random().toString(36).substring(2, 9);
                const { sourceEntityId, ...jeton } = token;
                set(state => ({
                    tokens: [...state.tokens, {
                        ...jeton,
                        linkedCombatantId: jeton.linkedCombatantId ?? combattantDeLEntite(sourceEntityId),
                        id,
                        isVisible: true,
                    }],
                }));
                if (get().projectionTarget) get().syncToPlayers();
            },

            /*
              ⭐ **Un seul `set()`, là où il y en avait deux.**

              ⛔ Zustand écrit sur le disque à **chaque** `set()` d'un magasin
              persisté, sans condition. Ce déplacement en faisait deux — les
              pions, puis les zones — donc **deux sérialisations complètes du
              magasin de carte par mouvement de souris**, pendant tout un
              glissement. Une troisième suivait par `syncToPlayers` en
              projection.

              ⚠️ *Le commentaire de `partialize` en bas de ce fichier affirme que
              les projections ne sont pas persistées « to avoid massive
              performance drops during real-time movement ».* C'est une croyance
              fausse, et elle a coûté cher : **`partialize` ne décide pas SI l'on
              écrit, seulement CE QU'ON écrit.** L'écriture avait lieu quand
              même. Le vrai remède est dans `ecritureDifferee`.

              Les zones rattachées suivent leur pion dans la même mutation — ce
              qui, au passage, les empêche de se désolidariser le temps d'un
              rendu intermédiaire.
            */
            updateToken: (id: string, updates: Partial<MapToken>) => {
                const oldToken = get().tokens.find(t => t.id === id);
                const dx = oldToken ? (updates.x ?? oldToken.x) - oldToken.x : 0;
                const dy = oldToken ? (updates.y ?? oldToken.y) - oldToken.y : 0;
                const zonesSuivent = dx !== 0 || dy !== 0;

                set(state => ({
                    tokens: state.tokens.map(t => t.id === id ? { ...t, ...updates } : t),
                    ...(zonesSuivent ? {
                        dangerZones: state.dangerZones.map(z => z.parentTokenId === id
                            ? { ...z, x: z.x + dx, y: z.y + dy }
                            : z),
                    } : {}),
                }));

                if (get().projectionTarget) get().syncToPlayers();
            },

            updateProjectedToken: (id: string, updates: Partial<MapToken>) => {
                set(state => ({
                    projectedTokens: state.projectedTokens.map(t => t.id === id ? { ...t, ...updates } : t)
                }));
            },

            removeToken: (id: string) => {
                set(state => ({ tokens: state.tokens.filter(t => t.id !== id) }));
                if (get().projectionTarget) get().syncToPlayers();
            },

            clearTokens: () => {
                set({ tokens: [] });
                if (get().projectionTarget) get().syncToPlayers();
            },

            addPing: (x: number, y: number, color: string) => {
                const id = Math.random().toString(36).substring(2, 9);
                const ping = { id, x, y, color, createdAt: Date.now() };
                set(state => ({ pings: [...state.pings, ping], projectedPings: [...state.projectedPings, ping] }));
                if (get().projectionTarget) get().syncToPlayers();
                setTimeout(() => get().removePing(id), DUREE_D_UN_PING);
            },

            removePing: (id: string) => set(state => ({
                pings: state.pings.filter(p => p.id !== id),
                projectedPings: state.projectedPings.filter(p => p.id !== id)
            })),

            addMagicEffect: (effect: Omit<MagicEffect, 'id'>) => {
                const id = Math.random().toString(36).substring(2, 9);
                set(state => ({ magicEffects: [...state.magicEffects, { ...effect, id }] }));
                if (get().projectionTarget) get().syncToPlayers();
            },

            removeMagicEffect: (id: string) => {
                set(state => ({ magicEffects: state.magicEffects.filter(e => e.id !== id) }));
                if (get().projectionTarget) get().syncToPlayers();
            },

            clearMagicEffects: () => {
                set({ magicEffects: [] });
                if (get().projectionTarget) get().syncToPlayers();
            },

            fogCommand: null,
            triggerFogCommand: (command: 'reveal_all' | 'hide_all' | null) => {
                set({ fogCommand: command });
                if (get().projectionTarget) get().syncToPlayers();
            },

            setMapMuted: (isMapMuted: boolean) => {
                set({ isMapMuted });
                if (get().projectionTarget) get().syncToPlayers();
            },
            setMapVolume: (mapVolume: number) => {
                set({ mapVolume: Math.max(0, Math.min(1, mapVolume)) });
                if (get().projectionTarget) get().syncToPlayers();
            },
            setMapOutputDevice: (mapOutputDeviceId: string) => set({ mapOutputDeviceId }),

            setWeather: (weatherType: WeatherType, weatherIntensity?: number) => {
                set(state => ({ weatherType, weatherIntensity: weatherIntensity ?? state.weatherIntensity }));
                if (get().projectionTarget) get().syncToPlayers();
            },

            setTimeOfDay: (timeOfDay: TimeOfDay) => {
                const updates: Partial<MapState> = { timeOfDay };
                
                // Logic: Overcast increases weather intensity if not already high
                if (timeOfDay === 'overcast') {
                    updates.weatherIntensity = Math.max(0.7, get().weatherIntensity);
                }

                set(updates);
                if (get().projectionTarget) get().syncToPlayers();
            },

            setGridEnabled: (isGridEnabled: boolean) => {
                set({ isGridEnabled });
                if (get().projectionTarget) get().syncToPlayers();
            },
            /*
              Le curseur de Map-OS range aussi sa taille pour la carte chargée (« à la
              main », valeur d'une case gardée) : une grille réglée hier se retrouve
              aujourd'hui, avant même le panneau « Échelle ».
            */
            setGridSize: (gridSize: number) => {
                const { mapUrl, echelle, echellesDesCartes } = get();
                if (mapUrl && Number.isFinite(gridSize) && gridSize > 0) {
                    const aLaMain = echelleALaMain(gridSize, echelle);
                    set({ gridSize, echelle: aLaMain, echellesDesCartes: avecLEchelle(echellesDesCartes, mapUrl, aLaMain) });
                } else {
                    set({ gridSize });
                }
                if (get().projectionTarget) get().syncToPlayers();
            },
            setGridColor: (gridColor: string) => {
                set({ gridColor });
                if (get().projectionTarget) get().syncToPlayers();
            },
            setGridOpacity: (gridOpacity: number) => {
                set({ gridOpacity });
                if (get().projectionTarget) get().syncToPlayers();
            },

            proposerUneEchelle: (mapUrl: string, echelle: EchelleDeCarte | null) => {
                // Le repérage de la grille prend du temps : sa réponse peut arriver
                // quand le meneur est déjà passé à une autre carte.
                if (get().mapUrl !== mapUrl) return;
                set({ propositionDEchelle: echelle ? { mapUrl, echelle } : null });
            },

            accepterLEchelle: (proposee: EchelleDeCarte) => {
                const { mapUrl, echellesDesCartes } = get();
                const lue = lireEchelle(proposee);
                if (!mapUrl || !lue) return;
                const echelle: EchelleDeCarte = { ...lue, acceptee: true };
                set({
                    echelle,
                    gridSize: echelle.caseEnPixels,
                    echellesDesCartes: avecLEchelle(echellesDesCartes, mapUrl, echelle),
                    propositionDEchelle: null,
                });
                if (get().projectionTarget) get().syncToPlayers();
            },

            carteSansEchelle: () => {
                const { mapUrl, gridSize, echelle, echellesDesCartes } = get();
                if (!mapUrl) return;
                const sans = echelleSansValeur(gridSize, echelle);
                set({
                    echelle: sans,
                    gridSize: sans.caseEnPixels,
                    echellesDesCartes: avecLEchelle(echellesDesCartes, mapUrl, sans),
                    propositionDEchelle: null,
                });
                if (get().projectionTarget) get().syncToPlayers();
            },

            rangerLEchelleDUneCarte: (adresse: string, echelle: EchelleDeCarte) => {
                const lue = lireEchelle(echelle);
                if (!adresse || !lue) return;
                const { mapUrl, echellesDesCartes } = get();
                const registre = avecLEchelle(echellesDesCartes, adresse, lue);
                if (mapUrl !== adresse) {
                    set({ echellesDesCartes: registre });
                    return;
                }
                set({
                    echelle: lue,
                    gridSize: lue.caseEnPixels,
                    echellesDesCartes: registre,
                    propositionDEchelle: null,
                });
                if (get().projectionTarget) get().syncToPlayers();
            },

            setViewState: (zoom: number, panX: number, panY: number) => set({ zoom, panX, panY }),
            setMapDimensions: (mapWidth: number, mapHeight: number) => {
                set(state => ({ mapWidth, mapHeight, ...(state.projectionTarget ? { projectedMapWidth: mapWidth, projectedMapHeight: mapHeight } : {}) }));
            },

            resetView: () => set(state => ({ viewResetCounter: state.viewResetCounter + 1 })),

            syncToPlayers: (options?: { start?: boolean }) => {
                const state = get();
                
                // CRITICAL FIX: Slaves (Hub/Projector/Tablet) should NEVER run syncToPlayers.
                // It would destructively overwrite their projected state with stale local state.
                // We check BOTH 'window' (used by App.tsx routing) and legacy 'mode' params.
                const searchParams = new URLSearchParams(window.location.search);
                const windowParam = searchParams.get('window');
                const modeParam = searchParams.get('mode');
                const isSlaveWindow = 
                    windowParam === 'hub' || windowParam === 'projector' || windowParam === 'tablet' ||
                    modeParam === 'hub' || modeParam === 'projector' || modeParam === 'tablet';
                if (isSlaveWindow) {
                    return;
                }

                // Rafraîchir ce qui n'est pas projeté n'a pas de sens, et le
                // `|| 'hub'` ci-dessous transformait ce rafraîchissement en
                // démarrage de projection.
                //
                // Les appels internes du store se gardaient déjà tous par
                // `if (get().projectionTarget)`. `App.tsx` avait oublié cette
                // garde en resynchronisant la carte à chaque changement de la
                // liste des combattants — et comme `nextTurn` reconstruit ce
                // tableau, « Tour Suivant » projetait la carte. La règle vit
                // désormais ici, où on ne peut plus l'oublier.
                if (!options?.start && state.projectionTarget === null) return;

                const updates: Partial<MapState> = {
                    projectionTarget: state.projectionTarget || 'hub',
                    projectedTokens: [...state.tokens],
                    projectedPings: [...state.pings],
                    projectedMagicEffects: [...state.magicEffects],
                    projectedWeatherType: state.weatherType,
                    projectedWeatherIntensity: state.weatherIntensity,
                    projectedTimeOfDay: state.timeOfDay,
                    projectedMapWidth: state.mapWidth,
                    projectedMapHeight: state.mapHeight,
                    projectedIsGridEnabled: state.isGridEnabled,
                    projectedGridSize: state.gridSize,
                    projectedGridDecalage: decalageDeLaGrille(state),
                    projectedGridColor: state.gridColor,
                    projectedGridOpacity: state.gridOpacity,
                    projectedIsMapMuted: state.isMapMuted,
                    projectedMapVolume: state.mapVolume,
                    projectedDangerZones: [...state.dangerZones],
                };

                if (state.mapUrl) {
                    updates.projectedMapUrl = state.mapUrl;
                    updates.projectedIsVideo = state.isVideo;
                }
                
                /*
                  **Le brouillard part TOUJOURS, y compris quand il n'y en a pas.**

                  La garde `if (state.fogDataUrl)` laissait la valeur projetée
                  intacte lorsque la carte courante n'avait aucun brouillard
                  enregistré — c'est-à-dire **exactement au chargement d'une
                  carte jamais explorée**. L'écran des joueurs gardait alors le
                  brouillard de la carte précédente : des trous révélés au
                  mauvais endroit, sur un plan qu'ils n'ont pas encore vu.

                  *La garde protégeait la mauvaise chose.* Elle évitait d'écrire
                  `null`, alors que `null` est précisément ce qu'il faut dire —
                  les deux toiles, celle du meneur et celle des joueurs, peignent
                  **le noir complet** quand elles ne reçoivent rien. Le repli
                  était déjà juste ; c'est le chemin qui n'y menait pas.

                  Relevé le 2026-09-04 en écrivant le guide de Map-OS, corrigé le
                  même jour.
                */
                updates.projectedFogDataUrl = state.fogDataUrl;

                set(updates);
            },

            clearProjectedState: () => set({
                projectionTarget: null,
                ecranDeLaCarte: null,
                projectedMapUrl: null,
                projectedIsVideo: false,
                projectedFogDataUrl: null,
                projectedPings: [],
                projectedDangerZones: [],
            }),

            resetProjectionState: () => set({
                projectionTarget: null,
                ecranDeLaCarte: null,
                projectedMapUrl: null,
                projectedIsVideo: false,
                projectedFogDataUrl: null,
                projectedTokens: [],
                projectedPings: [],
                projectedMagicEffects: [],
                projectedDangerZones: [],
            }),

            addDangerZone: (zone: Omit<DangerZone, 'id' | 'activeTokenIds'>) => {
                const id = Math.random().toString(36).substring(2, 9);
                set(state => ({ dangerZones: [...state.dangerZones, { ...zone, id, activeTokenIds: [] }] }));
                if (get().projectionTarget) get().syncToPlayers();
            },

            updateDangerZone: (id: string, updates: Partial<DangerZone>) => {
                set(state => ({ dangerZones: state.dangerZones.map(z => z.id === id ? { ...z, ...updates } : z) }));
                if (get().projectionTarget) get().syncToPlayers();
            },

            removeDangerZone: (id: string) => {
                set(state => ({ dangerZones: state.dangerZones.filter(z => z.id !== id) }));
                if (get().projectionTarget) get().syncToPlayers();
            },

            clearDangerZones: () => {
                set({ dangerZones: [] });
                if (get().projectionTarget) get().syncToPlayers();
            },

            attachZoneToToken: (zoneId: string, tokenId: string | null) => {
                set(state => ({ dangerZones: state.dangerZones.map(z => z.id === zoneId ? { ...z, parentTokenId: tokenId || undefined, isAura: !!tokenId } : z) }));
                if (get().projectionTarget) get().syncToPlayers();
            },

            addDangerZonePreset: (preset: Omit<DangerZonePreset, 'id'>) => {
                const id = Math.random().toString(36).substring(2, 9);
                const newPreset = { ...preset, id };
                set(state => ({ dangerZonePresets: [...state.dangerZonePresets, newPreset] }));
                return newPreset;
            },

            removeDangerZonePreset: (id: string) => set(state => ({ dangerZonePresets: state.dangerZonePresets.filter(p => p.id !== id) })),
            updateDangerZonePreset: (id: string, updates: Partial<DangerZonePreset>) => set(state => ({ dangerZonePresets: state.dangerZonePresets.map(p => p.id === id ? { ...p, ...updates } : p) })),

            toggleLayer: (layerId: LayerId) => set(state => ({
                layerVisibility: { ...state.layerVisibility, [layerId]: !state.layerVisibility[layerId] }
            })),

            mapPresets: [],
            saveCurrentAsPreset: (name: string) => {
                const state = get();
                const newPreset: MapPreset = {
                    id: Math.random().toString(36).substring(2, 9),
                    name,
                    mapUrl: state.mapUrl,
                    mapName: state.mapName,
                    isVideo: state.isVideo,
                    tokens: state.tokens,
                    dangerZones: state.dangerZones,
                    magicEffects: state.magicEffects,
                    weatherType: state.weatherType,
                    weatherIntensity: state.weatherIntensity,
                    timeOfDay: state.timeOfDay,
                    isGridEnabled: state.isGridEnabled,
                    gridSize: state.gridSize,
                    gridColor: state.gridColor,
                    gridOpacity: state.gridOpacity,
                    echelle: state.echelle,
                    fogDataUrl: state.fogDataUrl,
                    mapWidth: state.mapWidth,
                    mapHeight: state.mapHeight,
                    zoom: state.zoom,
                    panX: state.panX,
                    panY: state.panY,
                };
                set(state => ({ mapPresets: [...state.mapPresets, newPreset] }));
            },

            loadPreset: async (id: string) => {
                const preset = get().mapPresets.find(p => p.id === id);
                if (!preset) return;

                // Load fog from DB if missing in preset but available in DB for that URL
                let finalFog = preset.fogDataUrl;
                if (!finalFog && preset.mapUrl) {
                    finalFog = await fogDB.getItem(preset.mapUrl);
                }

                /*
                  **L'échelle du preset** (C8). Un preset d'avant le 12/12/2026 n'en a
                  pas : sa taille de grille devient un « ancien preset », valeur d'une
                  case inconnue. Un preset ne remplace jamais l'échelle déjà rangée pour
                  sa carte ; à taille égale, c'est elle qui s'applique, avec sa valeur.
                */
                const etat = get();
                const duPreset = lireEchelle(preset.echelle)
                    ?? (preset.gridSize > 0 ? echelleDUnAncienPreset(preset.gridSize) : null);
                const rangee = echelleDeLaCarte(etat.echellesDesCartes, preset.mapUrl);
                const echelle = preset.mapUrl && duPreset
                    ? (rangee && rangee.caseEnPixels === duPreset.caseEnPixels ? rangee : duPreset)
                    : null;
                const echellesDesCartes = preset.mapUrl && duPreset && !rangee
                    ? avecLEchelle(etat.echellesDesCartes, preset.mapUrl, duPreset)
                    : etat.echellesDesCartes;

                set({
                    echelle,
                    echellesDesCartes,
                    propositionDEchelle: null,
                    mapUrl: preset.mapUrl,
                    mapName: preset.mapName,
                    isVideo: preset.isVideo,
                    tokens: preset.tokens,
                    dangerZones: preset.dangerZones,
                    magicEffects: preset.magicEffects,
                    weatherType: preset.weatherType,
                    weatherIntensity: preset.weatherIntensity,
                    timeOfDay: preset.timeOfDay || 'day',
                    isGridEnabled: preset.isGridEnabled,
                    gridSize: preset.gridSize,
                    gridColor: preset.gridColor,
                    gridOpacity: preset.gridOpacity,
                    fogDataUrl: finalFog,
                    mapWidth: preset.mapWidth,
                    mapHeight: preset.mapHeight,
                    zoom: preset.zoom,
                    panX: preset.panX,
                    panY: preset.panY,
                });
                if (get().projectionTarget) get().syncToPlayers();
            },

            deletePreset: (id: string) => set(state => ({ mapPresets: state.mapPresets.filter(p => p.id !== id) })),

            dangerShape: 'circle',
            setDangerShape: (dangerShape: 'circle' | 'rect' | 'line' | 'cone') => set({ dangerShape }),
            auraOverride: false,
            setAuraOverride: (auraOverride: boolean) => set({ auraOverride }),
            difficultTerrainOverride: false,
            setDifficultTerrainOverride: (difficultTerrainOverride: boolean) => set({ difficultTerrainOverride }),
            movementCostOverride: 2,
            setMovementCostOverride: (movementCostOverride: number) => set({ movementCostOverride }),
            dangerRotation: 0,
            setDangerRotation: (dangerRotation: number) => set({ dangerRotation }),
        }),
        {
            name: 'gmos-map-storage',
            /*
              **Seule la fenêtre MJ écrit ce store.**

              Le hub applique la carte par `useHubSync` **et** par le relais — et
              les joueurs y **déplacent des jetons**.
              Or le hub et le projecteur tournent sur la **même origine** que le
              MJ (`electron/main.ts` ne change que la chaîne de requête), donc
              dans le **même `localStorage`**, sous cette même clé. Un `setState`
              sur un store persisté écrit : la fenêtre secondaire réécrivait le
              magasin du MJ avec **sa** vue, qui est partielle — ce qu'elle n'a
              jamais reçu repart tel qu'elle l'avait à SON démarrage.

              **Rien n'est perdu pour autant, et c'est ce qui rend la garde sûre
              ici** : la synchronisation entre fenêtres est
              **bidirectionnelle** (`CrossWindowEventService.init` — *« everyone
              subscribes to their local store to broadcast changes »*). Ce que la
              fenêtre secondaire change part au MJ, qui l'applique
              (`applyRemoteUpdate`) puis rediffuse la version qui fait autorité.
              **C'est donc le MJ qui écrit sur le disque, et lui seul** ;
              l'écriture du hub n'était qu'un doublon — un doublon partiel, donc
              destructeur.

              Même garde que `PersistenceService` depuis la perte des campagnes
              du 2026-08-07, et que `useCombatStore` depuis le 2026-08-24.
              Détail et liste complète : `utils/ecritureReserveeAuMJ.ts`.
            */
            storage: stockageLocalDuMJ(),
            version: 1,
            /*
              **Ce qui n'est pas ici ne survit pas au redémarrage, et c'est
              voulu pour `magicEffects`** (point M6, écrit le 2026-09-05).

              Les effets magiques sont posés pendant un combat et valent pour
              ce combat : *rouvrir une partie sous la boule de feu de la semaine
              dernière n'aurait aucun sens.* Ils voyagent dans les presets de
              carte — c'est là qu'un effet permanent se range, un cercle de
              protection gravé dans le décor.

              L'absence était juste ; rien ne la disait. Une omission qui a
              l'air d'un oubli finit par être « corrigée » par quelqu'un.
            */
            partialize: (state) => ({
                mapUrl: state.mapUrl,
                mapName: state.mapName,
                isVideo: state.isVideo,
                // fogDataUrl: Removed from persistence (Stored in IndexedDB)
                // fogRegistry: Removed from persistence
                layerVisibility: state.layerVisibility,
                tokens: state.tokens,
                weatherType: state.weatherType,
                weatherIntensity: state.weatherIntensity,
                timeOfDay: state.timeOfDay,
                mapWidth: state.mapWidth,
                mapHeight: state.mapHeight,
                isGridEnabled: state.isGridEnabled,
                gridSize: state.gridSize,
                gridColor: state.gridColor,
                gridOpacity: state.gridOpacity,
                dangerZones: state.dangerZones,
                dangerZonePresets: state.dangerZonePresets,
                dangerShape: state.dangerShape,
                dangerRotation: state.dangerRotation,
                zoom: state.zoom,
                panX: state.panX,
                panY: state.panY,
                projectionTarget: state.projectionTarget,
                mapPresets: state.mapPresets,
                isMapMuted: state.isMapMuted,
                mapVolume: state.mapVolume,
                mapOutputDeviceId: state.mapOutputDeviceId,
                /* L'échelle courante et la proposition se déduisent ou se recalculent :
                   seul le registre est rangé (voir `merge`). */
                echellesDesCartes: state.echellesDesCartes,
                // Projections are NOT persisted to avoid massive performance drops during real-time movement
                // They are re-synced automatically via CrossWindowEventService upon window load
            }),
            /*
              **Le démarrage** : la fusion par défaut (l'état rangé par-dessus l'état
              initial), plus deux choses pour les échelles. Le registre est relu
              défensivement — ou, pour un magasin d'avant le 12/12/2026 qui n'en a pas,
              semé de la taille de grille de la carte en cours et de chaque preset (rien
              de ce que David avait réglé ne se perd). L'échelle courante s'en déduit.
              *Pas de changement de `version`* : sans fonction de migration, zustand
              aurait refusé de réhydrater l'ancien état.
            */
            merge: (persiste, courant) => {
                const rangee = (typeof persiste === 'object' && persiste !== null ? persiste : {}) as
                    Partial<MapState> & Record<string, unknown>;
                const echellesDesCartes = rangee.echellesDesCartes !== undefined
                    ? lireLeRegistre(rangee.echellesDesCartes)
                    : graineDuRegistre(rangee);
                const fusion: MapState = { ...courant, ...rangee, echellesDesCartes };
                return { ...fusion, echelle: echelleDeLaCarte(echellesDesCartes, fusion.mapUrl), propositionDEchelle: null };
            },
        }
    )
);

exposerMagasinDuHub('useMapStore', useMapStore);

