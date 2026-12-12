import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MapTool, MagicStyle, MagicShape, FogMode } from './types';
import { exposerMagasinDuHub } from '../../utils/magasinsDuHub';

interface MapUIState {
    currentTool: MapTool;
    magicStyle: MagicStyle;
    magicShape: MagicShape;
    fogMode: FogMode;
    selectedDangerPresetId: string | null;
    brushSize: number;
    isDraggingToken: boolean;
    selectedTokenId: string | null;
    isPanning: boolean;
    isDrawing: boolean;

    // Interaction Overrides
    dangerShape: 'circle' | 'rect' | 'line' | 'cone';
    auraOverride: boolean;
    difficultTerrainOverride: boolean;
    movementCostOverride: number;
    dangerRotation: number;

    /*
      **Le calage par un trait** (chantier des échelles, T12, C3). Le meneur tire un trait sur
      la carte (`MapCanvas`), le panneau « Échelle » lui demande sa longueur réelle. En
      mémoire seulement : un calage interrompu ne doit pas revenir au démarrage.
    */
    calageEnCours: boolean;
    /** Les deux bouts du trait, en pixels de l'image ; `null` tant qu'il n'est pas tiré. */
    traitDeCalage: { a: { x: number; y: number }; b: { x: number; y: number } } | null;

    /*
      **La règle de mesure du meneur** (chantier des échelles, T14, C10). Un geste de séance :
      en mémoire seulement, jamais gardé.
    */
    regleActive: boolean;
    traitDeLaRegle: { a: { x: number; y: number }; b: { x: number; y: number } } | null;
    /** Les cercles de portée autour du pion choisi (T15, C15) ; en mémoire seulement. */
    cerclesActifs: boolean;

    setTool: (tool: MapTool) => void;
    setMagicSettings: (style: MagicStyle, shape: MagicShape) => void;
    setFogMode: (mode: FogMode) => void;
    setBrushSize: (size: number) => void;
    setSelectedDangerPresetId: (id: string | null) => void;
    setIsDraggingToken: (val: boolean) => void;
    setSelectedTokenId: (id: string | null) => void;
    setIsPanning: (val: boolean) => void;
    setIsDrawing: (val: boolean) => void;

    // Actions for Overrides
    setDangerShape: (shape: 'circle' | 'rect' | 'line' | 'cone') => void;
    setAuraOverride: (val: boolean) => void;
    setDifficultTerrainOverride: (val: boolean) => void;
    setMovementCostOverride: (val: number) => void;
    setDangerRotation: (val: number) => void;

    setCalageEnCours: (val: boolean) => void;
    setTraitDeCalage: (trait: { a: { x: number; y: number }; b: { x: number; y: number } } | null) => void;
    setRegleActive: (val: boolean) => void;
    setTraitDeLaRegle: (trait: { a: { x: number; y: number }; b: { x: number; y: number } } | null) => void;
    setCerclesActifs: (val: boolean) => void;
}

export const useMapUIStore = create<MapUIState>()(
    persist(
        (set) => ({
            currentTool: 'move_token',
            magicStyle: 'fire',
            magicShape: 'circle',
            fogMode: 'reveal',
            selectedDangerPresetId: 'preset-fire',
            brushSize: 50,
            isDraggingToken: false,
            selectedTokenId: null,
            isPanning: false,
            isDrawing: false,

            dangerShape: 'circle',
            auraOverride: false,
            difficultTerrainOverride: false,
            movementCostOverride: 2,
            dangerRotation: 0,

            calageEnCours: false,
            traitDeCalage: null,
            regleActive: false,
            traitDeLaRegle: null,
            cerclesActifs: false,

            setTool: (currentTool) => set({ currentTool }),
            setMagicSettings: (magicStyle, magicShape) => set({ magicStyle, magicShape }),
            setFogMode: (fogMode) => set({ fogMode }),
            setBrushSize: (brushSize) => set({ brushSize }),
            setSelectedDangerPresetId: (selectedDangerPresetId) => set({ selectedDangerPresetId }),
            setIsDraggingToken: (isDraggingToken) => set({ isDraggingToken }),
            setSelectedTokenId: (selectedTokenId) => set({ selectedTokenId }),
            setIsPanning: (isPanning) => set({ isPanning }),
            setIsDrawing: (isDrawing) => set({ isDrawing }),

            setDangerShape: (dangerShape) => set({ dangerShape }),
            setAuraOverride: (auraOverride) => set({ auraOverride }),
            setDifficultTerrainOverride: (difficultTerrainOverride) => set({ difficultTerrainOverride }),
            setMovementCostOverride: (movementCostOverride) => set({ movementCostOverride }),
            setDangerRotation: (dangerRotation) => set({ dangerRotation }),

            // Commencer ou finir un calage efface le trait d'avant.
            setCalageEnCours: (calageEnCours) => set({ calageEnCours, traitDeCalage: null }),
            setTraitDeCalage: (traitDeCalage) => set({ traitDeCalage }),
            // Prendre ou poser la règle efface le trait d'avant ; on ne cale pas en mesurant.
            setRegleActive: (regleActive) => set(regleActive
                ? { regleActive, traitDeLaRegle: null, calageEnCours: false, traitDeCalage: null }
                : { regleActive, traitDeLaRegle: null }),
            setTraitDeLaRegle: (traitDeLaRegle) => set({ traitDeLaRegle }),
            setCerclesActifs: (cerclesActifs) => set({ cerclesActifs }),
        }),
        {
            name: 'gmos-map-ui-storage',
            version: 1,
            partialize: (state) => ({
                currentTool: state.currentTool,
                brushSize: state.brushSize,
                dangerShape: state.dangerShape,
                auraOverride: state.auraOverride,
                difficultTerrainOverride: state.difficultTerrainOverride,
                movementCostOverride: state.movementCostOverride,
                magicStyle: state.magicStyle,
                magicShape: state.magicShape,
                fogMode: state.fogMode
            })
        }
    )
);

exposerMagasinDuHub('useMapUIStore', useMapUIStore);
