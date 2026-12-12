import React, { useRef, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { decalageDeLaGrille, useMapStore } from '../useMapStore';
import { lignesDeLaGrille, tracerLaGrille } from '../echelle/grilleDessinee';
import { porteeEntre } from '../echelle/porteeEntre';
import { libelleDeLaMesure } from '../echelle/libelleDeLaMesure';
import { aimanterAuPion } from '../echelle/regleDeMesure';
import { cerclesDePortee } from '../echelle/cerclesDePortee';
import { memesMesures, mesureAProjeter } from '../echelle/mesureProjetee';
import CoucheDeMesure from './CoucheDeMesure';
import { useSessionOSStore } from '../../session/store';
import { useFermetureParEchap } from '../../../hooks/useFermetureParEchap';
import { useMapUIStore } from '../useMapUIStore';
import { FogEngine } from '../FogEngine';
import MapTokenNode from './MapTokenNode';
import MapPingLayer from './MapPingLayer';
import WeatherLayer from './WeatherLayer';
import MagicLayer from './MagicLayer';
import DangerZoneLayer from './DangerZoneLayer';
import { AmbianceLayer } from './AmbianceLayer';

import { useMediaUrl } from '../../../hooks/useMediaUrl';
import { useMapNavigation } from '../hooks/useMapNavigation';
import { useMapInteraction } from '../hooks/useMapInteraction';

const MapCanvas: React.FC = () => {
    const { t, i18n } = useTranslation(['modules', 'common']);
    // Stores
    const mapStore = useMapStore();
    const uiStore = useMapUIStore();

    const resolvedMapUrl = useMediaUrl(mapStore.mapUrl || undefined);

    // Refs
    const containerRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const fogCanvasRef = useRef<HTMLCanvasElement>(null);
    const previewCanvasRef = useRef<HTMLCanvasElement>(null);
    const gridCanvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<FogEngine | null>(null);
    // Un objet neuf à chaque rendu redessinerait la grille sans fin : on le garde par ses nombres.
    const decalageCalcule = decalageDeLaGrille(mapStore);
    const decalageDuMeneur = useMemo(
        () => ({ x: decalageCalcule.x, y: decalageCalcule.y }),
        [decalageCalcule.x, decalageCalcule.y],
    );
    // Le trait du calage se tire bouton enfoncé (chantier des échelles, T12).
    const tirageDuTraitRef = useRef(false);
    // La règle de mesure se tire de même (T14).
    const tirageDeLaRegleRef = useRef(false);
    const tactiqueDuJeu = useSessionOSStore(s => s.getActiveDriver()?.tactical);

    // Hooks
    const { 
        zoom, panX, panY, isPanning,
        fitToScreen, getCoordinates, handleWheel,
        startPanning, updatePanning, stopPanning
    } = useMapNavigation(containerRef, mapStore.mapWidth, mapStore.mapHeight);

    const {
        magicPreview, dangerPreview,
        handleInteractionStart, handleInteractionMove, handleInteractionEnd,
        clearPreviews
    } = useMapInteraction(engineRef, previewCanvasRef);

    // Fog Engine Initialization
    useEffect(() => {
        if (!fogCanvasRef.current || !previewCanvasRef.current) return;
        if (!engineRef.current) engineRef.current = new FogEngine();
        
        engineRef.current.initialize(
            fogCanvasRef.current,
            previewCanvasRef.current,
            mapStore.mapWidth,
            mapStore.mapHeight
        );

        if (mapStore.fogDataUrl) engineRef.current.loadFromDataUrl(mapStore.fogDataUrl);
        else engineRef.current.fillBlack();
    }, [mapStore.mapWidth, mapStore.mapHeight, mapStore.fogDataUrl]);

    // Media Load & Auto-Fit
    useEffect(() => {
        if (!resolvedMapUrl) return;

        const handleDimensions = (w: number, h: number) => {
            setTimeout(() => {
                mapStore.setMapDimensions(w, h);
                fitToScreen(w, h);
            }, 10);
        };

        if (mapStore.isVideo) {
            const video = document.createElement('video');
            video.src = resolvedMapUrl;
            video.onloadedmetadata = () => handleDimensions(video.videoWidth, video.videoHeight);
        } else {
            const img = new Image();
            img.src = resolvedMapUrl;
            img.onload = () => handleDimensions(img.width, img.height);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resolvedMapUrl, mapStore.isVideo]);

    // Audio & Device Sync
    useEffect(() => {
        if (videoRef.current) videoRef.current.volume = mapStore.mapVolume;
    }, [mapStore.mapVolume]);

    useEffect(() => {
        const setDevice = async () => {
            if (videoRef.current && 'setSinkId' in videoRef.current) {
                try {
                    const deviceId = mapStore.mapOutputDeviceId === 'default' ? '' : mapStore.mapOutputDeviceId;
                    await (videoRef.current as HTMLVideoElement & { setSinkId: (id: string) => Promise<void> }).setSinkId(deviceId);
                } catch (err) {
                    console.error("[MapCanvas] Failed to set output device:", err);
                }
            }
        };
        setDevice();
    }, [mapStore.mapOutputDeviceId]);

    // Reset View Trigger
    useEffect(() => {
        if (mapStore.viewResetCounter > 0) fitToScreen();
    }, [mapStore.viewResetCounter, fitToScreen]);

    // Fog Commands (Reveal/Hide All)
    useEffect(() => {
        if (!engineRef.current || !mapStore.fogCommand) return;
        if (mapStore.fogCommand === 'reveal_all') engineRef.current.revealAll();
        else if (mapStore.fogCommand === 'hide_all') engineRef.current.fillBlack();
        mapStore.setFogDataUrl(engineRef.current.getFogDataUrl());
        mapStore.triggerFogCommand(null);
    }, [mapStore.fogCommand, mapStore]);


    // Grid Rendering
    useEffect(() => {
        const canvas = gridCanvasRef.current;
        if (!canvas || !mapStore.isGridEnabled) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = mapStore.mapWidth;
        canvas.height = mapStore.mapHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        ctx.strokeStyle = mapStore.gridColor;
        ctx.globalAlpha = mapStore.gridOpacity;
        ctx.lineWidth = 1;
        // La grille se pose sur celle de l'image (chantier des échelles, T13, C6).
        tracerLaGrille(ctx, mapStore.mapWidth, mapStore.mapHeight, mapStore.gridSize, decalageDuMeneur);
    }, [mapStore.isGridEnabled, mapStore.gridSize, mapStore.gridColor, mapStore.gridOpacity, mapStore.mapWidth, mapStore.mapHeight, decalageDuMeneur]);

    /*
      **La grille proposée, par-dessus l'image** (T13, C5) : en couleur d'accent, tant que la
      proposition attend « Accepter ». Elle se voit même grille éteinte : c'est elle qu'on juge.
    */
    const propositionMontree = mapStore.propositionDEchelle && mapStore.propositionDEchelle.mapUrl === mapStore.mapUrl
        ? mapStore.propositionDEchelle.echelle
        : null;
    const traitsProposes = useMemo(() => {
        if (!propositionMontree) return null;
        const { xs, ys } = lignesDeLaGrille(mapStore.mapWidth, mapStore.mapHeight, propositionMontree.caseEnPixels, propositionMontree.decalage);
        return xs.map(x => `M${x} 0V${mapStore.mapHeight}`).join('') + ys.map(y => `M0 ${y}H${mapStore.mapWidth}`).join('');
    }, [propositionMontree, mapStore.mapWidth, mapStore.mapHeight]);

    // Event Handlers
    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button === 1) {
            startPanning(e.clientX, e.clientY);
            return;
        }
        // La règle se tire par les événements de pointeur (plus bas) : rien d'autre ne doit peindre.
        if (e.button === 0 && uiStore.regleActive && !uiStore.calageEnCours) return;
        if (e.button === 0 && uiStore.calageEnCours) {
            const debut = getCoordinates(e.clientX, e.clientY);
            tirageDuTraitRef.current = true;
            uiStore.setTraitDeCalage({ a: debut, b: debut });
            return;
        }
        if (e.button === 0) {
            uiStore.setSelectedTokenId(null);
            if (uiStore.currentTool === 'move_token') return;
            
            const coords = getCoordinates(e.clientX, e.clientY);
            if (uiStore.currentTool === 'ping') {
                mapStore.addPing(coords.x, coords.y, '#eab308');
                return;
            }
            handleInteractionStart(coords);
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isPanning) {
            updatePanning(e.clientX, e.clientY);
            return;
        }
        if (uiStore.regleActive && !uiStore.calageEnCours) return;
        if (tirageDuTraitRef.current && uiStore.traitDeCalage) {
            uiStore.setTraitDeCalage({ a: uiStore.traitDeCalage.a, b: getCoordinates(e.clientX, e.clientY) });
            return;
        }
        if (uiStore.isDraggingToken) return;
        
        const coords = getCoordinates(e.clientX, e.clientY);
        handleInteractionMove(coords, zoom);
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        if (isPanning) {
            stopPanning();
            return;
        }
        if (uiStore.regleActive && !uiStore.calageEnCours) return;
        if (tirageDuTraitRef.current) {
            tirageDuTraitRef.current = false;
            if (uiStore.traitDeCalage) {
                uiStore.setTraitDeCalage({ a: uiStore.traitDeCalage.a, b: getCoordinates(e.clientX, e.clientY) });
            }
            return;
        }
        const coords = getCoordinates(e.clientX, e.clientY);
        handleInteractionEnd(coords);
    };

    /*
      **La règle de mesure** (chantier des échelles, T14, C10). Elle passe par la capture des
      événements de pointeur : posée sur un pion, elle ne doit ni le déplacer (son
      `onPointerDown`), ni être arrêtée par lui (son `onMouseDown` arrête la propagation). Un
      bout posé sur un pion s'aimante à son centre.
    */
    const regleEnMain = uiStore.regleActive && !uiStore.calageEnCours;
    const pointDeLaRegle = (clientX: number, clientY: number) =>
        aimanterAuPion(getCoordinates(clientX, clientY), mapStore.tokens);
    const handleRegleDown = (e: React.PointerEvent) => {
        if (!regleEnMain || e.button !== 0) return;
        e.stopPropagation();
        const debut = pointDeLaRegle(e.clientX, e.clientY);
        tirageDeLaRegleRef.current = true;
        uiStore.setTraitDeLaRegle({ a: debut, b: debut });
    };
    const handleRegleMove = (e: React.PointerEvent) => {
        if (!regleEnMain || !tirageDeLaRegleRef.current || !uiStore.traitDeLaRegle) return;
        uiStore.setTraitDeLaRegle({ a: uiStore.traitDeLaRegle.a, b: pointDeLaRegle(e.clientX, e.clientY) });
    };
    const handleRegleUp = (e: React.PointerEvent) => {
        if (!tirageDeLaRegleRef.current) return;
        tirageDeLaRegleRef.current = false;
        if (uiStore.traitDeLaRegle) {
            uiStore.setTraitDeLaRegle({ a: uiStore.traitDeLaRegle.a, b: pointDeLaRegle(e.clientX, e.clientY) });
        }
    };
    useFermetureParEchap(uiStore.regleActive, () => uiStore.setRegleActive(false), 'Règle de mesure');
    useFermetureParEchap(uiStore.cerclesActifs, () => uiStore.setCerclesActifs(false), 'Cercles de portée');

    /*
      **Les cercles de portée du pion choisi** (T15, C15) : un cercle au seuil de chaque bande du
      jeu, tirés de l'échelle de la carte. Sans cercles possibles (carte sans échelle, jeu à
      zones, portée d'arme), le pion dit pourquoi.
    */
    const pionDesCercles = uiStore.cerclesActifs && uiStore.selectedTokenId
        ? mapStore.tokens.find(tk => tk.id === uiStore.selectedTokenId) ?? null
        : null;
    const cercles = useMemo(
        () => (pionDesCercles ? cerclesDePortee({ echelle: mapStore.echelle, gridSize: mapStore.gridSize, tactical: tactiqueDuJeu }) : null),
        [pionDesCercles, mapStore.echelle, mapStore.gridSize, tactiqueDuJeu],
    );

    const trait = uiStore.traitDeLaRegle;
    const libelleDeLaRegle = useMemo(() => {
        if (!trait || (trait.a.x === trait.b.x && trait.a.y === trait.b.y)) return null;
        const portee = porteeEntre(trait.a, trait.b, { echelle: mapStore.echelle, gridSize: mapStore.gridSize, tactical: tactiqueDuJeu });
        return libelleDeLaMesure(portee, t, i18n.language);
    }, [trait, mapStore.echelle, mapStore.gridSize, tactiqueDuJeu, t, i18n.language]);

    /*
      **Ce que le meneur montre, et que la table voit** (T18, C22) : la règle et les cercles,
      déjà calculés. Ils partent vers le Player Hub et la projection tant que la carte y est
      projetée ; posés, ou Map-OS quitté, ils en disparaissent.
    */
    const mesureMontree = useMemo(() => mesureAProjeter({
        trait: libelleDeLaRegle ? trait : null,
        texteDeLaRegle: libelleDeLaRegle?.texte ?? null,
        pion: pionDesCercles,
        cercles,
    }), [trait, libelleDeLaRegle, pionDesCercles, cercles]);
    const projetee = mapStore.projectionTarget !== null;
    useEffect(() => {
        const aEnvoyer = projetee ? mesureMontree : null;
        if (!memesMesures(useMapStore.getState().projectedMesure, aEnvoyer)) {
            useMapStore.setState({ projectedMesure: aEnvoyer });
        }
    }, [mesureMontree, projetee]);
    useEffect(() => () => {
        if (useMapStore.getState().projectedMesure !== null) useMapStore.setState({ projectedMesure: null });
    }, []);

    // Native Wheel Listener (Non-Passive)
    // React's onWheel is passive by default, preventing preventDefault() which is needed for map zoom
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const onNativeWheel = (e: WheelEvent) => {
            handleWheel(e);
        };

        container.addEventListener('wheel', onNativeWheel, { passive: false });
        return () => container.removeEventListener('wheel', onNativeWheel);
    }, [handleWheel]);

    return (
        <div 
            ref={containerRef} 
            className={`relative w-full h-full bg-obsidian-dark overflow-hidden border border-app-border rounded-xl ${
                isPanning ? 'cursor-grabbing' : uiStore.currentTool === 'move_token' ? 'cursor-default' : 'cursor-crosshair'
            }`}
            onPointerDownCapture={handleRegleDown}
            onPointerMoveCapture={handleRegleMove}
            onPointerUpCapture={handleRegleUp}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
                stopPanning();
                tirageDuTraitRef.current = false;
                tirageDeLaRegleRef.current = false;
                uiStore.setIsDrawing(false);
                clearPreviews();
            }}
            onContextMenu={(e: React.MouseEvent) => {
                e.preventDefault();
                if (uiStore.currentTool === 'magic') {
                    const coords = getCoordinates(e.clientX, e.clientY);
                    const nearest = mapStore.magicEffects.find(eff => {
                        const dist = Math.sqrt(Math.pow(eff.x - coords.x, 2) + Math.pow(eff.y - coords.y, 2));
                        return dist < (eff.width || 50);
                    });
                    if (nearest) mapStore.removeMagicEffect(nearest.id);
                }
            }}
        >
            {!resolvedMapUrl && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-app-muted z-0">
                    <span className="text-4xl mb-2">🗺️</span>
                    <p className="text-xl font-bold font-display">{t('map.canvas.empty', { defaultValue: 'Aucune carte chargée' })}</p>
                    <p className="text-sm">{t('map.canvas.emptySub', { defaultValue: 'Utilisez le panneau latéral pour importer une image ou vidéo.' })}</p>
                </div>
            )}

            <div 
                className="absolute top-0 left-0 origin-top-left pointer-events-none"
                style={{
                    width: mapStore.mapWidth,
                    height: mapStore.mapHeight,
                    transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
                }}
            >
                {resolvedMapUrl && mapStore.isVideo ? (
                    <video 
                        ref={videoRef}
                        src={resolvedMapUrl} 
                        autoPlay loop muted={mapStore.isMapMuted} 
                        className="absolute inset-0 w-full h-full object-cover z-10" 
                    />
                ) : resolvedMapUrl ? (
                    <img 
                        src={resolvedMapUrl} 
                        alt="Map Background" 
                        className="absolute inset-0 w-full h-full object-cover z-10" 
                    />
                ) : null}

                {mapStore.isGridEnabled && mapStore.layerVisibility.grid && (
                    <canvas ref={gridCanvasRef} className="absolute inset-0 w-full h-full z-15" />
                )}

                {traitsProposes && (
                    <svg
                        data-grille-proposee
                        className="absolute inset-0 z-15 pointer-events-none overflow-visible"
                        width={mapStore.mapWidth}
                        height={mapStore.mapHeight}
                    >
                        <path d={traitsProposes} className="stroke-accent" strokeOpacity={0.4} strokeWidth={1.5 / zoom} fill="none" />
                    </svg>
                )}

                <div className="absolute inset-0 w-full h-full z-16 pointer-events-none">
                    {mapStore.layerVisibility.tokens && mapStore.tokens.map(token => (
                        <MapTokenNode key={token.id} token={token} />
                    ))}
                </div>

                {mapStore.layerVisibility.magic && <MagicLayer isProjectedView={false} />}
                {mapStore.layerVisibility.danger && <DangerZoneLayer isProjectedView={false} />}

                {mapStore.layerVisibility.fog && (
                    <canvas
                        ref={fogCanvasRef}
                        className="absolute inset-0 w-full h-full z-20 opacity-80"
                        style={{ display: resolvedMapUrl ? 'block' : 'none' }}
                    />
                )}

                <MapPingLayer isProjectedView={false} />
                {mapStore.layerVisibility.weather && <WeatherLayer isProjectedView={false} />}
                {mapStore.layerVisibility.ambiance && <AmbianceLayer />}

                <canvas ref={previewCanvasRef} className="absolute inset-0 w-full h-full z-40 pointer-events-none" />

                {pionDesCercles && cercles && cercles.cercles.length === 0 && cercles.raison && (
                    <div
                        data-cercles-impossibles
                        className="absolute z-50 pointer-events-none whitespace-nowrap rounded border border-app-border bg-app-bg/90 px-2 py-0.5 text-ui-11 text-app-muted"
                        style={{
                            left: pionDesCercles.x,
                            top: pionDesCercles.y - 24 * pionDesCercles.size - 8 / zoom,
                            transform: `translate(-50%, -100%) scale(${1 / zoom})`,
                            transformOrigin: 'bottom center',
                        }}
                    >
                        {t(`map.regle.notes.${cercles.raison}`)}
                    </div>
                )}

                {/* La règle (T14) et les cercles (T15) : le même dessin qu'au Player Hub et à la projection (T18). */}
                {mesureMontree && (
                    <CoucheDeMesure mesure={mesureMontree} zoom={zoom} largeur={mapStore.mapWidth} hauteur={mapStore.mapHeight} />
                )}

                {/* Le trait du calage (T12) : sa longueur réelle se tape dans le panneau « Échelle ». */}
                {uiStore.traitDeCalage && (
                    <svg
                        data-trait-de-calage
                        className="absolute inset-0 z-50 pointer-events-none overflow-visible"
                        width={mapStore.mapWidth}
                        height={mapStore.mapHeight}
                    >
                        <line
                            x1={uiStore.traitDeCalage.a.x} y1={uiStore.traitDeCalage.a.y}
                            x2={uiStore.traitDeCalage.b.x} y2={uiStore.traitDeCalage.b.y}
                            className="stroke-accent"
                            strokeWidth={3 / zoom}
                            strokeDasharray={`${8 / zoom} ${5 / zoom}`}
                        />
                        <circle cx={uiStore.traitDeCalage.a.x} cy={uiStore.traitDeCalage.a.y} r={5 / zoom} className="fill-accent" />
                        <circle cx={uiStore.traitDeCalage.b.x} cy={uiStore.traitDeCalage.b.y} r={5 / zoom} className="fill-accent" />
                    </svg>
                )}

                {magicPreview && (
                    <div 
                        className={`absolute border-2 border-fixe-blanc/50 border-dashed pointer-events-none z-50 ${uiStore.magicShape === 'circle' ? 'rounded-full' : ''}`}
                        style={{
                            left: magicPreview.x,
                            top: magicPreview.y,
                            width: (uiStore.magicShape === 'rect' || uiStore.magicShape === 'cone' || uiStore.magicShape === 'line') ? 0 : magicPreview.w * 2,
                            height: (uiStore.magicShape === 'rect' || uiStore.magicShape === 'cone' || uiStore.magicShape === 'line') ? 0 : magicPreview.h * 2,
                            transform: `translate(-50%, -50%) rotate(${uiStore.magicShape === 'line' || uiStore.magicShape === 'cone' ? magicPreview.r : 0}deg)`,
                        }}
                    >
                        {uiStore.magicShape === 'rect' && (
                            <div className="absolute top-0 left-0 border-2 border-fixe-blanc/50 border-dashed"
                                 style={{
                                     width: Math.abs(magicPreview.w),
                                     height: Math.abs(magicPreview.h),
                                     transform: `translate(${magicPreview.w < 0 ? magicPreview.w : 0}px, ${magicPreview.h < 0 ? magicPreview.h : 0}px)`
                                 }}
                            />
                        )}
                        {(uiStore.magicShape === 'line' || uiStore.magicShape === 'cone') && (
                            <svg className="absolute top-0 left-0 overflow-visible" style={{ width: 1, height: 1 }}>
                                {uiStore.magicShape === 'line' ? (
                                    <line x1="0" y1="0" x2={magicPreview.w} y2="0" stroke="rgba(255,255,255,0.5)" strokeWidth="40" strokeDasharray="5,5" />
                                ) : (
                                    <path 
                                        d={`M 0 0 L ${magicPreview.w * Math.cos(-Math.PI/6)} ${magicPreview.w * Math.sin(-Math.PI/6)} A ${magicPreview.w} ${magicPreview.w} 0 0 1 ${magicPreview.w * Math.cos(Math.PI/6)} ${magicPreview.w * Math.sin(Math.PI/6)} Z`}
                                        fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeDasharray="5,5"
                                    />
                                )}
                            </svg>
                        )}
                    </div>
                )}

                {dangerPreview && (
                    <div 
                        className={`absolute border border-etat-danger/50 bg-etat-danger/10 pointer-events-none z-50 border-dashed ${mapStore.dangerShape === 'circle' ? 'rounded-full text-center flex items-center justify-center' : ''}`}
                        style={{
                            left: mapStore.dangerShape === 'circle' ? (dangerPreview.x - dangerPreview.radius) : Math.min(dangerPreview.x, dangerPreview.x + dangerPreview.w),
                            top: mapStore.dangerShape === 'circle' ? (dangerPreview.y - dangerPreview.radius) : Math.min(dangerPreview.y, dangerPreview.y + dangerPreview.h),
                            width: mapStore.dangerShape === 'circle' ? (dangerPreview.radius * 2) : Math.abs(dangerPreview.w),
                            height: mapStore.dangerShape === 'circle' ? (dangerPreview.radius * 2) : Math.abs(dangerPreview.h)
                        }}
                    >
                        {mapStore.dangerShape === 'circle' && <div className="w-1 h-1 bg-etat-danger rounded-full" />}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MapCanvas;
