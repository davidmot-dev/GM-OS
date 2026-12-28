import { useEffect, useRef } from 'react';
import i18next from 'i18next';
import { gmToast } from '../../../stores/useToastStore';
import { remettreLesImages } from '../import/imagesDesPaquets';
import { useSessionOSStore } from '../useSessionOSStore';

/** Une fois par lancement, au poste du meneur, la bibliothèque relue (registre § 381, C14). */
export function useImagesDesPaquets(actif: boolean): void {
    const fait = useRef(false);
    useEffect(() => {
        if (!actif || fait.current) return;
        fait.current = true;
        remettreLesImages(useSessionOSStore.getState().decks ?? [])
            .then(perdus => {
                if (perdus.length) gmToast(i18next.t('modules:session.deck_module.import.images_introuvables', { paquets: perdus.join(', ') }), 'warning');
            })
            .catch(err => console.error('[Deck-OS] Images des paquets importés non vérifiées :', err));
    }, [actif]);
}
