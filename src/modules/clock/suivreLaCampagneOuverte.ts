import { useClockStore } from '../../store/useClockStore';
import { useSessionOSStore } from '../session/useSessionOSStore';

/**
 * **L'horloge suit la campagne ouverte** — T3 du chantier « Clock-OS voyage avec la campagne »
 * (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350).
 *
 * Changer de campagne range l'horloge de la précédente et sort celle de la nouvelle
 * (`ouvrirLaCampagne`, une seule écriture). Branché une fois, dans la fenêtre du meneur
 * (`Shell`) : le Player Hub, le projecteur et les tablettes reçoivent le résultat par le relais.
 *
 * ⚠️ **Rien avant que les deux magasins soient rechargés.** Les deux se rechargent à part, et
 * celui des campagnes en asynchrone : échanger sur l'état d'usine d'un magasin pas encore relu
 * rangerait cet état d'usine sous la campagne, puis la relecture écraserait l'horloge rangée —
 * les jauges de David perdues sans un mot. D'où la garde `estPret`, et une nouvelle tentative à
 * la fin de chaque rechargement.
 *
 * Rend la fonction qui arrête le suivi.
 */
export function suivreLaCampagneOuverte(options?: { estPret?: () => boolean }): () => void {
    const estPret = options?.estPret
        ?? (() => useClockStore.persist.hasHydrated() && useSessionOSStore.persist.hasHydrated());

    const ouvrir = () => {
        if (!estPret()) return;
        useClockStore.getState().ouvrirLaCampagne(useSessionOSStore.getState().activeCampaignId);
    };

    ouvrir();
    const arreterLaSession = useSessionOSStore.subscribe((etat, avant) => {
        if (etat.activeCampaignId !== avant.activeCampaignId) ouvrir();
    });
    const arreterLHorlogeRelue = useClockStore.persist.onFinishHydration(ouvrir);
    const arreterLaSessionRelue = useSessionOSStore.persist.onFinishHydration(ouvrir);

    return () => {
        arreterLaSession();
        arreterLHorlogeRelue();
        arreterLaSessionRelue();
    };
}
