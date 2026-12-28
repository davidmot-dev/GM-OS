import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import { useMediaUrlAvecSource } from '../../../hooks/useMediaUrl';
import { useNatureDuMediaProjete } from '../useNatureDuMediaProjete';
import { useFonduCroise } from '../useFonduCroise';
import { useMediaStore } from '../../../stores/useMediaStore';
import { useMapStore } from '../../map/useMapStore';
import { fenetreMontreLaCarte } from '../../map/fenetreDeLaCarte';
import { useWhiteboardStore } from '../../whiteboard/useWhiteboardStore';
import PlayerMapCanvas from '../../map/components/PlayerMapCanvas';
import { PlayerDrawingCanvas } from '../../whiteboard/components/PlayerDrawingCanvas';
import { useImageStore } from '../useImageStore';
import { useTranslation } from 'react-i18next';
import { TitreProjete } from '../../../components/TitreProjete';
import { videoDuMarqueur, adresseDIntegration, PREFIXE_YOUTUBE } from '../../web/youtube';
import { laVideoBoucle } from '../../../components/media/boucleDeLaVideo';
import { sansLeSens, styleDuSens } from '../../../utils/sensDeLImage';
import { useNiveauDuLecteurYouTube } from '../../web/pilotageDuLecteurYouTube';

/**
 * Le fondu de l'image projetée, à l'entrée comme à la sortie.
 *
 * Une seule durée pour les deux : *ce qui s'allume et ce qui s'éteint au même
 * rythme se lit comme un seul geste.*
 */
export const FONDU_DE_LIMAGE_MS = 700;

type SourceProjetee = {
    magasin: string | null | undefined;
    imagePath: string | null;
    ipcRecu: boolean;
    enSortie: boolean;
    revision: number;
};

function changerLaSource(etat: SourceProjetee, source: string | null, estUneVideo: boolean): SourceProjetee {
    // Deux IPC successifs peuvent arriver avant le commit du cadre YouTube.
    const video = estUneVideo || !!etat.imagePath?.startsWith(PREFIXE_YOUTUBE);
    const enSortie = source === null && !!etat.imagePath && !video;
    return { ...etat, imagePath: enSortie ? etat.imagePath : source, enSortie, revision: etat.revision + 1 };
}

/**
 * ProjectorView - VERSION DEBUG ROBUSTE
 */
const ProjectorView: React.FC = () => {
    const storeTarget = useMapStore(state => state.projectionTarget);
    const searchParams = new URLSearchParams(window.location.search);
    const isProjectorWindow = searchParams.get('window') === 'projector' || window.location.pathname.includes('/projector');
    const urlDisplayId = searchParams.get('displayId');
    const targetId = (urlDisplayId || (isProjectorWindow ? 'monitor' : storeTarget) || 'hub') as string;

    // Une autre cible possède son propre démarrage, ses abonnements et ses délais.
    return <ProjectionDeLEcran key={targetId} targetId={targetId} isProjectorWindow={isProjectorWindow} />;
};

const ProjectionDeLEcran: React.FC<{ targetId: string; isProjectorWindow: boolean }> = ({ targetId, isProjectorWindow }) => {
    const { t } = useTranslation('common');
    const sourceDuMagasin = useImageStore(state => state.projections[targetId]);
    const [source, setSource] = useState<SourceProjetee>(() => ({
        magasin: sourceDuMagasin, imagePath: sourceDuMagasin || null,
        ipcRecu: false, enSortie: false, revision: 0,
    }));
    const { imagePath, enSortie, revision } = source;
    const mediaType = useNatureDuMediaProjete(imagePath);

    // Le magasin local sert seulement jusqu'au premier IPC d'image. Une commande
    // nulle est mémorisée même pendant le fondu, pour ne pas réarmer son délai.
    if (!source.ipcRecu && sourceDuMagasin !== undefined && source.magasin !== sourceDuMagasin) {
        setSource({ ...changerLaSource(source, sourceDuMagasin || null, mediaType === 'video' || mediaType === 'youtube'), magasin: sourceDuMagasin });
    } else if (enSortie && (mediaType === 'video' || mediaType === 'youtube')) {
        // L'extinction a pu arriver pendant la lecture du type : une vidéo
        // découverte ensuite ne doit jamais démarrer au milieu de la sortie.
        setSource({ ...source, imagePath: null, enSortie: false });
    }

    const cheminDuMedia = imagePath && !imagePath.startsWith('__') ? imagePath : undefined;
    const resolution = useMediaUrlAvecSource(cheminDuMedia);
    // Les images gardent leur fondu ; une vidéo attend l'adresse de SA source.
    const resolvedUrl = mediaType === 'video' && resolution.source !== cheminDuMedia ? undefined : resolution.url;
    /*
      **L'image d'avant reste sous celle qui arrive, le temps du fondu — et
      rien ne bouge avant que la nouvelle soit décodée.**

      Sans la première moitié, une image qui en remplace une autre monte depuis
      le **fond de l'écran** : la table voit un passage par le noir.

      ⛔ Sans la seconde, le fondu **s'anime sur du vide** : `resolvedUrl` porte
      un `data:` base64 que le navigateur doit encore décoder, et l'animation
      partait à la seconde où l'adresse arrivait. David, après essai : *« un
      temps mort puis un saut »*. Voir [[useFonduCroise]].

      ⚠️ **C'est donc `entrante` qu'on rend, jamais `resolvedUrl`** : la
      dernière image **prête**, et non la dernière adresse reçue.
    */
    const adresseDeLImage = imagePath && !imagePath.startsWith('__') && mediaType !== 'video' && mediaType !== 'youtube'
        ? resolvedUrl : undefined;
    const { entrante, sortante } = useFonduCroise(adresseDeLImage, FONDU_DE_LIMAGE_MS);
    const initDB = useMediaStore(s => s.initDB);
    /*
      ⭐ **La boucle est un réglage du média**, depuis le 2026-09-21 : *« c'est
      bien que cela boucle, mais je voudrais avoir le choix »*. L'absence vaut
      boucle — sans quoi toutes les ambiances déjà rangées s'arrêteraient d'un
      coup. La règle est partagée avec le fond du Player Hub, qui rend l'autre
      `<video>` de la même vidéo.
    */
    const media = useMediaStore(s => s.mediaList.find(m => m.id === imagePath));
    const boucler = laVideoBoucle(media);
    /* Le même fait que `mediaType`, lisible depuis un rappel qui ne re-rend pas. */
    const estUneVideo = useRef(false);
    useLayoutEffect(() => { estUneVideo.current = mediaType === 'video' || mediaType === 'youtube'; }, [mediaType]);

    /*
      **Le niveau dicté par le meneur — 2026-09-05.**

      La vidéo joue ici, dans la fenêtre de projection, et ne peut pas rejoindre
      le bus audio qui vit dans celle du meneur. Celui-ci calcule le niveau et
      l'envoie ; on l'applique. Voir [[gainDeLaVideo]].

      ⚠️ **Il part à 1 et non à 0.** Un projecteur ouvert avant que le meneur
      n'ait touché à quoi que ce soit n'a rien reçu — *un silence qu'on ne
      s'explique pas coûte plus cher qu'un son trop fort, parce qu'on ne sait pas
      où chercher.* Le meneur renvoie de toute façon le niveau à chaque
      changement de projection.
    */
    const [niveauDuSon, setNiveauDuSon] = useState(1);
    const elementVideo = useRef<HTMLVideoElement | null>(null);
    const cadreYouTube = useRef<HTMLIFrameElement | null>(null);

    /*
      ⭐ **Le cadre YouTube obéit au même niveau — 2026-09-05.** L'enceinte de
      sortie reste hors de portée ; le niveau, non. Voir
      [[pilotageDuLecteurYouTube]].
    */
    const [muetAuDepart] = useState(() => niveauDuSon === 0);

    /* Sans condition : un cadre absent ne reçoit rien, et il n'y a rien à dire. */
    useNiveauDuLecteurYouTube(cadreYouTube, niveauDuSon, true);

    /*
      **L'image s'éteint en fondu, elle ne disparaît pas d'un coup.**

      *Demandé par David le 2026-08-31 : « quand je lance une autre séquence, tu
      dois aussi éteindre l'image en fade out de la séquence précédente ».*

      Effacer le chemin dès l'ordre reçu démonterait le nœud, et **supprimerait
      le fondu au lieu de le jouer** — la même leçon que le titre, une heure plus
      tôt. On garde donc le chemin le temps du fondu, et on ne pilote que
      l'opacité ; le chemin ne part qu'ensuite.

      ⚠️ **Une vidéo, elle, part tout de suite** : la garder montée en la rendant
      transparente la laisserait **jouer son son**. Une image muette peut
      s'attarder, pas une vidéo.
    */
    useEffect(() => {
        if (!enSortie) return;
        const delai = setTimeout(() => {
            setSource(etat => etat.enSortie && etat.revision === revision
                ? { ...etat, imagePath: null, enSortie: false } : etat);
        }, FONDU_DE_LIMAGE_MS);
        return () => clearTimeout(delai);
    }, [enSortie, revision]);

    const updateImageSource = useCallback((newSource: string | null) => {
        console.log(`[ProjectorView] [${targetId}] Updating Source:`, newSource);
        setSource(etat => ({ ...changerLaSource(etat, newSource, estUneVideo.current), ipcRecu: true }));
    }, [targetId]);

    // Initialisation
    useEffect(() => {
        initDB();
        let actif = true;

        const handleUpdateDisplay = (paths: string[]) => {
            if (!actif) return;
            const data = paths && paths.length > 0 ? paths[0] : 'EMPTY';
            updateImageSource(data === 'EMPTY' ? null : data);
        };

        const handleSyncHubData = (type: string, data: string) => {
            if (!actif) return;
            if (type === 'image') {
                updateImageSource(data || null);
            }
            if (type === 'son-video') {
                const niveau = Number(data);
                // Un message abîmé ne doit pas rendre la vidéo muette pour de bon.
                if (Number.isFinite(niveau)) setNiveauDuSon(Math.min(1, Math.max(0, niveau)));
            }
        };

        const image = window.appBridge?.image;
        if (image?.onUpdateDisplay && image?.onSyncHubData) {
            const retirerAffichage = image.onUpdateDisplay(handleUpdateDisplay);
            const retirerDonnees = image.onSyncHubData(handleSyncHubData);

            /*
              ⛔ **On demande ce qu'on doit afficher, une fois écouteurs posés.**

              La fenêtre reçoit son image sur `did-finish-load` — donc **avant**
              cette ligne, la plupart du temps. *Un message émis avant que la
              fenêtre ne sache écouter est perdu, pas en retard* : la leçon du
              02/09 sur le titre, qui avait déjà `requestCurrentTitle` pour
              remède. L'image avait le même trou, et le processus principal
              répondait déjà à cette demande **que personne ne lui faisait**.

              Ce qui le cachait : le projecteur retombait sur le magasin, dont
              `projections` porte la **marque** — *ce qui occupe l'écran*, pas
              *où le trouver*. Les deux coïncident pour une image d'Image-OS, et
              divergent pour un lieu ou un PNJ, dont la marque est l'identifiant
              de la fiche. Trouvé par David le 2026-09-06 en projetant un lieu.
            */
            image.requestCurrentDisplay?.(targetId);

            /* Les deux fonctions rendues par l'abonnement ferment sur l'ecouteur
               reellement pose. L'ancien `off` visait une autre fonction et ne
               retirait donc rien : chaque remontage laissait un doublon. */
            return () => {
                actif = false;
                retirerAffichage();
                retirerDonnees();
            };
        }
    }, [initDB, targetId, updateImageSource]);

    /*
      **Le niveau s'applique à l'élément, pas par un attribut.**

      React n'a pas de propriété `volume` : la seule voie est l'élément lui-même.
      L'effet se rejoue aussi quand la source change, parce qu'un nouveau
      `<video>` naît toujours à plein volume — *un réglage qui ne se réapplique
      pas à la relève n'est vrai qu'une fois.*
    */
    useEffect(() => {
        const element = elementVideo.current;
        if (!element) return;
        element.volume = niveauDuSon;
    }, [niveauDuSon, imagePath, mediaType, resolvedUrl]);

    /*
      **Si la lecture avec son est refusée, on joue en muet plutôt que rien.**

      Electron autorise la lecture automatique, mais le réglage est modifiable et
      un navigateur ordinaire la refuse. Le refus est **silencieux** : la vidéo
      resterait figée sur sa première image, indiscernable d'une photographie, en
      pleine séance. *Une dégradation annoncée vaut mieux qu'une panne muette* —
      d'où la seconde tentative, et la trace dans la console.
    */
    useEffect(() => {
        const element = elementVideo.current;
        if (!element || mediaType !== 'video') return;
        let actif = true;

        element.play().catch((raison) => {
            if (!actif) return;
            console.warn('[ProjectorView] Lecture avec son refusée, reprise en muet :', raison);
            element.muted = true;
            element.play().catch(() => { /* Là, il n'y a plus rien à tenter. */ });
        });
        return () => { actif = false; };
    }, [imagePath, mediaType, resolvedUrl]);

    const { projectedMapUrl, projectionTarget: mapTarget, ecranDeLaCarte } = useMapStore();
    const { projectionTarget: whiteboardTarget, backgroundMode } = useWhiteboardStore();
    
    // Logic: Active if either the store target matches OR the bridge sent the special signal
    // We separate "intent" (is this window a map window?) from "readiness" (do we have the data?)
    // "monitor" is a generic target that should match any projector window
    /* ⛔ `'monitor'` ne dit pas LEQUEL : sans l'écran, la carte s'affichait dans
       toutes les fenêtres de projection ouvertes (2026-09-25). La règle vit
       dans `fenetreDeLaCarte.ts`, avec ses essais. */
    const isMapWindow = fenetreMontreLaCarte({
        cibleDeLaCarte: mapTarget,
        ecranDeLaCarte,
        idDeLaFenetre: targetId,
        estUnProjecteur: isProjectorWindow,
        imageAffichee: imagePath,
    });
    const isWhiteboardWindow = whiteboardTarget === targetId || (whiteboardTarget === 'monitor' && isProjectorWindow) || imagePath === '__whiteboard__';
    
    const isMapActive = !!(projectedMapUrl && isMapWindow);
    const isWhiteboardActive = isWhiteboardWindow; // Whiteboard doesn't need a URL to be "active" (blank canvas)

    return (
        <div className="w-screen h-screen bg-fixe-noir flex items-center justify-center overflow-hidden relative">
            {/* LAYER 0: MAP */}
            {isMapActive && (
                <div className="absolute inset-0 z-0">
                    <PlayerMapCanvas 
                        onMapClick={(x, y) => {
                            useMapStore.getState().addPing(x, y, '#06b6d4');
                        }}
                    />
                </div>
            )}

            {/* LAYER 1: WHITEBOARD */}
            {isWhiteboardActive && (
                <div className={`absolute inset-0 z-10 transition-colors duration-500 ${
                    backgroundMode === 'light' ? 'bg-fixe-blanc' : 'bg-fixe-noir'
                }`}>
                    <PlayerDrawingCanvas />
                </div>
            )}

            {/* LAYER 2: IMAGES / VIDEOS (IMAGE-OS) */}
            {!isMapActive && !isWhiteboardActive && (
                <>
                    {!imagePath && <div className="text-fixe-blanc/10 uppercase text-xs tracking-widest">{t('common:standby')}</div>}
                    
                    {mediaType === 'youtube' && videoDuMarqueur(imagePath ?? '') ? (
                        /*
                          **Le cadre YouTube — 2026-09-05, à la demande de David.**

                          ⚠️ **Son son n'obéit à personne ici.** Un cadre distant
                          ne se branche sur aucun contexte audio, et `niveauDuSon`
                          ne l'atteint pas : c'est le lecteur de YouTube qui tient
                          son volume. Le meneur le sait avant de projeter — Web-OS
                          le lui dit — et le geste de repli est de couper l'écran.

                          `allow` liste ce que le cadre a le droit de faire : sans
                          `autoplay`, la vidéo attendrait un clic que personne ne
                          peut donner sur un écran de projection.

                          ⭐ **Son niveau, lui, obéit depuis le 2026-09-05** :
                          `enablejsapi=1` et un ordre par `postMessage`. Ce qui
                          reste hors de portée est l'enceinte de sortie, pas le
                          volume.
                        */
                        <iframe
                            ref={cadreYouTube}
                            key={imagePath}
                            src={adresseDIntegration(videoDuMarqueur(imagePath ?? '')!, { muet: muetAuDepart })}
                            title="Vidéo YouTube projetée"
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full border-0"
                            style={{ animation: `gmos-fondu-entrant ${FONDU_DE_LIMAGE_MS}ms ease-in-out` }}
                        />
                    ) : resolvedUrl && mediaType === 'video' ? (
                        /*
                          **La vidéo a du son depuis le 2026-09-05.** Elle était
                          `muted` en dur : elle jouait, et personne ne l'entendait.

                          ⭐ **La boucle se choisit par vidéo depuis le
                          2026-09-21.** Elle reste le défaut — c'est l'usage
                          courant, une ambiance — et une vidéo réglée sur
                          « jouer une fois » **garde sa dernière image**, comme
                          une image projetée : *rien ne disparaît de l'écran
                          sans que le meneur l'ait demandé.*
                        */
                        <video 
                            ref={elementVideo}
                            key={imagePath || 'vid'} 
                            src={resolvedUrl} 
                            autoPlay 
                            loop={boucler}
                            playsInline
                            className="w-full h-full object-contain"
                            style={{ animation: `gmos-fondu-entrant ${FONDU_DE_LIMAGE_MS}ms ease-in-out` }}
                        />
                    ) : entrante ? (
                        <div
                            className="w-full h-full relative flex items-center justify-center transition-opacity ease-in-out"
                            style={{
                                opacity: enSortie ? 0 : 1,
                                transitionDuration: `${FONDU_DE_LIMAGE_MS}ms`,
                            }}
                        >
                            {/*
                              **La couche du dessous : l'image qui s'en va.**

                              Aucune clé, **aucune animation** — elle est déjà à
                              l'écran, et lui en donner une la ferait rentrer une
                              seconde fois. Elle ne fait rien d'autre qu'attendre
                              d'être recouverte, puis elle part. *C'est la
                              différence entre un fondu croísé et un fondu au noir
                              suivi d'un fondu depuis le noir.*
                            */}
                            {sortante && sortante !== entrante && (
                                /*
                                  ⛔ **`z-0` n'est pas décoratif : sans lui, l'ancienne
                                  image passe PAR-DESSUS la nouvelle.**

                                  David, le 2026-09-13 : *« le fondu de la première
                                  image fonctionne, mais après je n'ai pas de fondu
                                  entre les images suivantes »*. Le « après » désignait
                                  la seule différence : la présence de cette couche.

                                  Les deux couches portent la même `relative z-10` sur
                                  leur image nette — copiée de l'existant. Mais la
                                  couche **entrante** anime son opacité, ce qui lui
                                  **crée un contexte d'empilement** : son `z-10` y reste
                                  enfermé, et elle-même ne vaut que `z-auto`. Celle-ci
                                  n'anime rien, donc n'en crée aucun : *son `z-10`
                                  s'échappe et écrase le `0` de sa sœur.*

                                  Résultat à l'écran : l'ancienne image reste opaque
                                  pendant tout le fondu — la nouvelle apparaît
                                  **derrière elle** — puis disparaît d'un coup au bout
                                  des 700 ms. **Un fondu qui joue entièrement caché se
                                  voit comme une coupe franche.**

                                  ⚠️ Un `z-index` explicite sur un élément positionné
                                  crée un contexte d'empilement : `z-0` suffit donc à
                                  rendre le `z-10` intérieur à sa couche.
                                */
                                <div className="absolute inset-0 z-0 flex items-center justify-center" aria-hidden>
                                    <img
                                        src={sansLeSens(sortante)}
                                        alt=""
                                        className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-30 transform scale-110"
                                    />
                                    <img
                                        src={sansLeSens(sortante)}
                                        alt=""
                                        className="relative z-10 w-full h-full object-contain shadow-2xl"
                                        style={styleDuSens(sortante)}
                                    />
                                </div>
                            )}

                            {/*
                              **Deux couches, deux rôles.** Celle du dessus, avec
                              sa clé, rejoue le fondu d'ENTRÉE à chaque nouvelle
                              image ; celle du dessous ne pilote que l'opacité, et
                              c'est elle qui joue le fondu de SORTIE en gardant le
                              nœud monté. Une seule couche ne pourrait pas faire
                              les deux : la clé qui rejoue l'entrée démonte la
                              sortie.
                            */}
                            {/*
                              ⛔ **Le fondu d'entrée est une vraie animation, pas
                              `animate-in fade-in`** : ce projet n'a pas le
                              greffon `tailwindcss-animate`, ces classes n'y
                              produisent aucune règle, et l'image apparaissait
                              donc d'un coup depuis toujours — seule la SORTIE,
                              portée par le style en ligne du parent, jouait.

                              ⚠️ Sans mode de remplissage : `both` garderait
                              l'opacité de fin et **battrait l'opacité en ligne
                              du parent**, qui est ce qui joue le fondu de
                              sortie ; l'image ne s'éteindrait plus jamais.
                            */}
                            <div
                                key={entrante}
                                /* `z-10` **explicite** : l'ordre des couches ne doit pas
                                   dépendre du contexte d'empilement que l'animation
                                   crée — elle ne joue que pendant 700 ms, et l'ordre
                                   doit tenir aussi après. Voir la couche du dessous. */
                                className="w-full h-full relative z-10 flex items-center justify-center"
                                style={{ animation: `gmos-fondu-entrant ${FONDU_DE_LIMAGE_MS}ms ease-in-out` }}
                            >
                                <img 
                                    src={sansLeSens(entrante)} 
                                    alt="" 
                                    className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-30 transform scale-110" 
                                />
                                {/*
                                  ⛔ **`w-full h-full`, et non `max-w-[95%]`.**

                                  Une `<img>` sans dimension s'affiche à sa
                                  **taille naturelle** : `object-contain` ne
                                  décide rien, et `max-w/max-h` ne font que
                                  plafonner. Une image de 4 000 px était donc
                                  ramenée à l'écran, mais **une image de 1 200 px
                                  restait à 1 200 px** au milieu du fond flou.

                                  David, le 2026-09-13 : *« le redimensionnement
                                  des images qui parfois ne prennent pas tout
                                  l'écran »*. Le « parfois » était la définition
                                  du fichier. *Un défaut qui dépend de la donnée
                                  passe pour une lubie de l'écran.*

                                  ⚠️ Les proportions restent gardées : une image
                                  qui n'a pas le format de l'écran garde ses
                                  bandes, et c'est le flou d'elle-même qui les
                                  remplit — c'est à ça qu'il sert.
                                */}
                                <img 
                                    src={sansLeSens(entrante)} 
                                    alt="GM-OS Projector" 
                                    className="relative z-10 w-full h-full object-contain shadow-2xl" 
                                    style={styleDuSens(entrante)}
                                />
                            </div>
                        </div>
                    ) : (imagePath || isMapWindow) ? (
                        <div className="flex flex-col items-center gap-4 text-accent/20">
                            <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            {isMapWindow && <div className="text-ui-10 uppercase tracking-widest animate-pulse">Chargement de la carte...</div>}
                        </div>
                    ) : null}
                </>
            )}

            {/* LAYER 3 : LE TITRE DU MOMENT — au-dessus de l'image, jamais de la carte */}
            <TitreProjete cible={targetId} />

            {/* Subtle overlay for identity */}
            <div className="absolute bottom-4 right-4 flex flex-col items-end gap-1 z-50">
                <div className="text-ui-10 text-fixe-blanc/20 uppercase tracking-[0.3em]">
                    {isMapWindow ? 'Map-OS' : isWhiteboardWindow ? 'Whiteboard-OS' : 'Image-OS'}
                </div>
            </div>
        </div>
    );
};

export default ProjectorView;
