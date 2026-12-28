import { useState, useEffect } from 'react';
import { portDeSynchronisation } from '../utils/portsDuRenderer';
import { adresseDUnPaquetImporte } from '../utils/adresseDesPaquets';
import { useMediaStore } from '../stores/useMediaStore';
import { dansLeSens, estALEnvers, sansLeSens } from '../utils/sensDeLImage';

/**
 * A hook that takes an ID or a URL and transparently returns a usable source string.
 * - If it's a regular http URL or a data: URI, it returns it directly.
 * - If it's a mediaId (starts with 'm-'), it fetches the Blob from IndexedDB,
 *   creates a temporary ObjectURL, and returns it.
 * 
 * Auto-cleans up ObjectURLs on unmount or when the source changes to prevent memory leaks.
 */
export const useMediaUrl = (sourceIdOrUrl: string | undefined): string | undefined =>
    useMediaUrlAvecSource(sourceIdOrUrl).url;

/**
 * **`gmos://media/m-…` redevient `m-…`** — 2026-10-17. Jusqu'à ce jour, la
 * carte du générateur de PNJ transformait l'identifiant d'une image générée en
 * chemin de fichier, qui n'existe pas. Les PNJ déjà envoyés à la galerie, au
 * combat ou aux favoris ont gardé cette adresse : on la répare à la lecture.
 */
export const reparerLAdresse = (source: string | undefined) =>
    typeof source === 'string' && /^gmos:\/\/media\/m-[\w-]+$/.test(source) ? source.slice('gmos://media/'.length) : source;

/** Le projecteur doit savoir à quel média appartient une adresse encore en mémoire. */
export const useMediaUrlAvecSource = (adresse: string | undefined) => {
    /* Le sens d'une carte inversée n'est pas dans le nom du fichier : on résout sans
       lui, puis il repart avec l'adresse résolue. L'écran le retire pour charger. */
    const inversee = typeof adresse === 'string' && estALEnvers(adresse);
    const sourceIdOrUrl = reparerLAdresse(inversee ? sansLeSens(adresse) : adresse);
    const [resolution, setResolution] = useState<{ source: string | undefined; url: string | undefined }>({
        source: undefined, url: undefined,
    });
    const getMediaBlob = useMediaStore(state => state.getMediaBlob);
    /*
      **Le média est-il en base ?** Trouvé par la vitrine le 2026-09-27 : les
      tuiles d'Image-OS montées pendant « Restaurer depuis la sauvegarde »
      cherchaient leur image AVANT que `restaurerUnMedia` ne la remette, et ne
      réessayaient jamais — le chemin, seul déclencheur, ne change pas. Elles
      restaient vides jusqu'à ce qu'on quitte le module.

      `restaurerUnMedia`, `addMedia` et `initDB` inscrivent tous le média dans
      `mediaList` : son arrivée relance la résolution. Seulement pour un
      identifiant `m-`, les seuls que la base résout.
    */
    const estEnBase = useMediaStore(state =>
        typeof sourceIdOrUrl === 'string'
        && sourceIdOrUrl.startsWith('m-')
        && state.mediaList.some(m => m.id === sourceIdOrUrl)
    );

    useEffect(() => {
        let objectUrl: string | null = null;
        let isMounted = true;
        const setResolvedUrl = (url: string | undefined) => setResolution({
            source: inversee && sourceIdOrUrl ? dansLeSens(sourceIdOrUrl, true) : sourceIdOrUrl,
            url: inversee && url ? dansLeSens(url, true) : url,
        });

        const resolveSource = async () => {
            try {
                if (!sourceIdOrUrl || typeof sourceIdOrUrl !== 'string' || sourceIdOrUrl.trim() === '') {
                    if (isMounted) setResolvedUrl(undefined);
                    return;
                }

                if (sourceIdOrUrl.includes('m-') || sourceIdOrUrl.includes('temp/')) {
                    console.log(`[useMediaUrl] Resolving media: "${sourceIdOrUrl.substring(0, 50)}${sourceIdOrUrl.length > 50 ? '...' : ''}"`);
                }

                // Return directly if it's already a usable URL
                if (sourceIdOrUrl.startsWith('http') || sourceIdOrUrl.startsWith('gmos://') || sourceIdOrUrl.startsWith('blob:')) {
                    if (isMounted) setResolvedUrl(sourceIdOrUrl);
                    return;
                }

                const dUnPaquet = adresseDUnPaquetImporte(sourceIdOrUrl);
                if (dUnPaquet) {
                    if (isMounted) setResolvedUrl(window.appBridge
                        ? `gmos://media/${dUnPaquet}`
                        : `http://${window.location.hostname}:${portDeSynchronisation()}/media/${encodeURIComponent(dUnPaquet)}`);
                    return;
                }

                // Root-relative paths (e.g. /assets/decks/...) or plain relative paths
                // that don't match any other prefix - return as-is for Electron/browser to resolve
                if (sourceIdOrUrl.startsWith('/') || 
                    sourceIdOrUrl.startsWith('assets/') || 
                    sourceIdOrUrl.startsWith('./')) {
                    if (isMounted) setResolvedUrl(sourceIdOrUrl);
                    return;
                }

                // Pour les data URI très longs (Gemini), on les convertit en Blob ObjectURL
                // pour éviter les problèmes de lenteur ou de limites de taille d'URL dans Chromium
                if (sourceIdOrUrl.startsWith('data:')) {
                    try {
                        const response = await fetch(sourceIdOrUrl);
                        const blob = await response.blob();
                        objectUrl = URL.createObjectURL(blob);
                        console.log(`[useMediaUrl] Created Blob URL from Data URI: ${objectUrl}`);
                        if (isMounted) setResolvedUrl(objectUrl);
                    } catch (e) {
                        console.warn("[useMediaUrl] Erreur conversion data URI en Blob, usage direct:", e);
                        if (isMounted) setResolvedUrl(sourceIdOrUrl);
                    }
                    return;
                }

                // Try to resolve as a media ID from the DB
                if (sourceIdOrUrl.startsWith('m-')) {
                    // Try local IndexedDB first
                    const blob = await getMediaBlob(sourceIdOrUrl);
                    if (blob) {
                        // 🛡️ CONVERSION BASE64 SÉCURISÉE (Évite les bugs file:// et webSecurity Blob d'Electron)
                        const reader = new FileReader();
                        reader.onloadend = () => {
                            if (isMounted) {
                                const base64data = reader.result as string;
                                setResolvedUrl(base64data);
                            }
                        };
                        reader.onerror = () => {
                            console.error("[useMediaUrl] Erreur FileReader:", reader.error);
                            if (isMounted) setResolvedUrl(undefined);
                        };
                        reader.readAsDataURL(blob);
                        return;
                    }

                    // FAILSAFE: If no local blob and we are on a remote device (tablet), 
                    // use the media proxy on port 3001 of the GM's machine
                    if (!window.appBridge) {
                        const host = window.location.hostname; // Main PC IP
                        const remoteUrl = `http://${host}:${portDeSynchronisation()}/temp/${sourceIdOrUrl}`;
                        console.log(`[useMediaUrl] Remote failsafe: resolving ${sourceIdOrUrl} to ${remoteUrl}`);
                        if (isMounted) setResolvedUrl(remoteUrl);
                        return;
                    }
                    
                    if (isMounted) setResolvedUrl(undefined);
                } else {
                // Unknown format (local path or ID), try to format as local file URL
                const formatted = (() => {
                    if (sourceIdOrUrl.startsWith('data:') || sourceIdOrUrl.startsWith('blob:')) {
                        return sourceIdOrUrl;
                    }
                    if (window.appBridge?.utils?.formatFileUrl) {
                        return window.appBridge.utils.formatFileUrl(sourceIdOrUrl);
                    }
                    const cleanPath = (typeof sourceIdOrUrl === 'string') ? sourceIdOrUrl.replace(/^(file:\/\/\/|gmos:\/\/media\/)/i, '') : '';
                    
                    // If we are in Electron (main MJ app), use the custom secure protocol for all local paths
                    if (window.appBridge && (
                        cleanPath.startsWith('C:') || 
                        cleanPath.startsWith('D:') || 
                        cleanPath.startsWith('/') || 
                        cleanPath.startsWith('\\') ||
                        cleanPath.startsWith('temp/') ||
                        cleanPath.startsWith('npcs/') ||
                        cleanPath.startsWith('portraits/') ||
                        cleanPath.startsWith('characters/')
                    )) {
                        return `gmos://media/${cleanPath.replace(/\\/g, '/')}`;
                    }
                    
                    // If we are on a remote device (tablet), use the media proxy on port 3001
                    if (!window.appBridge && 
                        (
                            cleanPath.startsWith('C:') || 
                            cleanPath.startsWith('D:') || 
                            cleanPath.startsWith('/') || 
                            cleanPath.startsWith('\\') ||
                            cleanPath.startsWith('temp/') ||
                            cleanPath.startsWith('npcs/') ||
                            cleanPath.includes('\\')
                        )
                    ) {
                        const host = window.location.hostname; // Main PC IP
                        // Classification: temp/ and m- IDs go to /temp/, others to /media/
                        const isTemp = cleanPath.startsWith('temp/') || cleanPath.startsWith('m-');
                        const endpoint = isTemp ? 'temp' : 'media';
                        const finalCleanPath = isTemp ? cleanPath.replace('temp/', '') : cleanPath;
                        
                        return `http://${host}:${portDeSynchronisation()}/${endpoint}/${encodeURIComponent(finalCleanPath.replace(/\\/g, '/'))}`;
                    }

                    if (cleanPath.startsWith('C:') || cleanPath.startsWith('D:') || cleanPath.startsWith('/') || cleanPath.startsWith('\\')) {
                        return `file:///${cleanPath.replace(/\\/g, '/')}`;
                    }
                    return sourceIdOrUrl;
                })();
                
                if (isMounted) setResolvedUrl(formatted);
                }
            } catch (err) {
                console.error("[useMediaUrl] Failed to resolve source:", sourceIdOrUrl, err);
                if (isMounted) setResolvedUrl(undefined);
            }
        };

        resolveSource();

        return () => {
            isMounted = false;
            // Add a small delay for revocation to give the browser time to finish any pending internal requests
            if (objectUrl) {
                const urlToRevoke = objectUrl;
                setTimeout(() => {
                    URL.revokeObjectURL(urlToRevoke);
                }, 1000);
            }
        };
    }, [sourceIdOrUrl, inversee, estEnBase, getMediaBlob]);

    return resolution;
};
