import { useEffect } from 'react';
import { useMapStore } from '../useMapStore';
import { useSessionOSStore } from '../../session/store';
import { reparerLAdresse, useMediaUrlAvecSource } from '../../../hooks/useMediaUrl';
import { doitProposer, propositionPourLaCarte } from '../echelle/correctionDeLEchelle';
import { lireLImageDeLaCarte } from '../echelle/lectureDeLImage';

/**
 * **Chercher une échelle pour la carte qu'on vient de charger** (T12, C5) : le nom du fichier,
 * la grille dessinée dans l'image et le genre de la carte de l'Atlas. La réponse n'est qu'une
 * proposition (`proposerUneEchelle`) : rien ne s'applique avant « Accepter ».
 *
 * Seulement pour une carte jamais vue, ou dont l'échelle vient d'un ancien preset jamais revu
 * (`doitProposer`). Une vidéo n'est pas lue.
 */
export function usePropositionDEchelle(): void {
    const mapUrl = useMapStore(s => s.mapUrl);
    const mapName = useMapStore(s => s.mapName);
    const isVideo = useMapStore(s => s.isVideo);
    const resolution = useMediaUrlAvecSource(mapUrl ?? undefined);
    const genre = useSessionOSStore(s => (mapUrl ? s.atlasMaps.find(m => m.fileUrl === mapUrl)?.type : undefined) ?? null);

    // L'adresse résolue d'une carte précédente ne doit pas faire proposer sa grille à celle-ci.
    const adresse = mapUrl && resolution.source === reparerLAdresse(mapUrl) ? resolution.url : undefined;

    useEffect(() => {
        if (!mapUrl || !adresse || isVideo) return;
        if (!doitProposer(useMapStore.getState().echelle)) return;

        let abandonnee = false;
        void lireLImageDeLaCarte(adresse).then(image => {
            if (abandonnee || !image) return;
            const proposition = propositionPourLaCarte({
                existante: useMapStore.getState().echelle,
                nom: mapName,
                largeur: image.largeur,
                hauteur: image.hauteur,
                grille: image.grille,
                genre,
            });
            // `proposerUneEchelle` ignore la réponse si le meneur est passé à une autre carte.
            if (proposition) useMapStore.getState().proposerUneEchelle(mapUrl, proposition);
        });
        return () => { abandonnee = true; };
    }, [mapUrl, adresse, isVideo, mapName, genre]);
}
