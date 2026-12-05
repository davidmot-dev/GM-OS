import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Localisation } from '../dice/systemes/runequest';
import { stockageLocalDuMJ } from '../../utils/ecritureReserveeAuMJ';
import {
    apresLeSoin, arreterLHemorragie, blessureDuCoup, type AtteinteDUnCoup, type Hemorragie,
} from './logic/blessuresDeRuneQuest';
import type { CoupLocalise, ZoneDuCombattant } from './logic/coupsDeRuneQuest';

/**
 * **Les blessures qui durent, en RuneQuest** — 05/12/2026, registre § 317, T2, sur le modèle de
 * `useCombatSpirituelStore`.
 *
 * Ce que la fiche ne porte pas : les **hémorragies** qui courent (la zone, le round du coup, le
 * délai, arrêtée ou non), les **atteintes d'un seul coup** (un membre au double ou au triple, qui ne
 * se relisent pas ensuite sur les dégâts cumulés de la zone) et la **mort à annoncer** au meneur
 * (Q2 : la règle annonce, le meneur confirme). Les dégâts des zones et le total, eux, vivent sur les
 * fiches : ce magasin n'en garde aucune copie.
 *
 * La clé d'un combattant est l'identifiant de sa fiche (PJ ou PNJ de la Galerie), ou celui du
 * combattant autonome de Combat-OS, qui n'en a pas (`cleDesBlessures`).
 *
 * Écrivains : les deux portes d'un coup localisé (`noterLaBlessure`), la carte du combattant
 * (« Hémorragie arrêtée ») et le crochet du round (`suivreLesBlessures`). Réservé à la fenêtre du meneur
 * (`stockageLocalDuMJ`) : le hub et le projecteur ne l'écrasent pas.
 */
export interface BlessuresDUnCombattant {
    hemorragies: Hemorragie[];
    atteintes: AtteinteDUnCoup[];
    /** La raison d'une mort que la règle annonce ; le meneur la confirme ou l'écarte (Q2). */
    mortAnnoncee?: string;
}

interface BlessuresDeRuneQuestState {
    parCombattant: Record<string, BlessuresDUnCombattant>;
    /**
     * Le dernier round dont le passage a été traité (T3) : chaque round ne se traite qu'une fois, même
     * après un redémarrage ou un retour en arrière (C2, C9).
     */
    dernierRoundTraite?: number;
    /** Un coup localisé porté au round `round` : l'hémorragie, l'atteinte, la mort sur le coup. */
    noterLeCoup: (cle: string, coup: CoupLocalise, round: number) => void;
    /** Un soin de zone : une zone revenue sous ses PV ne saigne plus (C4). */
    noterLeSoin: (cle: string, zones: readonly ZoneDuCombattant[], round?: number) => void;
    /** « Hémorragie arrêtée » : Premiers soins ou soin magique, dits à la table (Q3). */
    arreterLHemorragie: (cle: string, zone: Localisation, round?: number) => void;
    /** La règle annonce une mort (Q2) ; la première raison reste, le meneur confirme ou écarte. */
    annoncerLaMort: (cle: string, raison: string) => void;
    /** « Mort » posé ou « Écarter » : le bandeau s'en va. */
    ecarterLAnnonce: (cle: string) => void;
    noterLeRoundTraite: (round: number) => void;
    /** Vide les blessures du combat ; le dernier round traité reste, le crochet le recale. */
    clore: () => void;
}

const VIDE: BlessuresDUnCombattant = { hemorragies: [], atteintes: [] };

/** Une atteinte par membre, la pire : un membre tranché le reste, même touché au double ensuite. */
function garderLaPire(atteintes: AtteinteDUnCoup[], neuve: AtteinteDUnCoup): AtteinteDUnCoup[] {
    const ancienne = atteintes.find(a => a.zone === neuve.zone);
    if (ancienne?.atteinte === 'triple' || ancienne?.atteinte === neuve.atteinte) return atteintes;
    return [...atteintes.filter(a => a.zone !== neuve.zone), neuve];
}

export const useBlessuresDeRuneQuestStore = create<BlessuresDeRuneQuestState>()(
    persist(
        (set) => ({
            parCombattant: {},
            noterLeCoup: (cle, coup, round) => set(s => {
                const avant = s.parCombattant[cle] ?? VIDE;
                const b = blessureDuCoup(coup, round, avant.hemorragies);
                const atteintes = b.atteinte ? garderLaPire(avant.atteintes, b.atteinte) : avant.atteintes;
                const neuve = b.hemorragies.some(h => !avant.hemorragies.includes(h));
                if (!neuve && atteintes === avant.atteintes && !b.mortSurLeCoup) return s;
                const mortAnnoncee = b.mortSurLeCoup
                    ? `${coup.zone.label.toLowerCase()} au triple en un seul coup : mort sur le coup (p. 148)`
                    : avant.mortAnnoncee;
                return { parCombattant: { ...s.parCombattant, [cle]: { ...avant, hemorragies: b.hemorragies, atteintes, ...(mortAnnoncee ? { mortAnnoncee } : {}) } } };
            }),
            noterLeSoin: (cle, zones, round) => set(s => {
                const avant = s.parCombattant[cle];
                if (!avant) return s;
                const hemorragies = apresLeSoin(zones, avant.hemorragies, round);
                if (hemorragies.every((h, i) => h === avant.hemorragies[i])) return s;
                return { parCombattant: { ...s.parCombattant, [cle]: { ...avant, hemorragies } } };
            }),
            arreterLHemorragie: (cle, zone, round) => set(s => {
                const avant = s.parCombattant[cle];
                if (!avant) return s;
                return { parCombattant: { ...s.parCombattant, [cle]: { ...avant, hemorragies: arreterLHemorragie(avant.hemorragies, zone, round) } } };
            }),
            ecarterLAnnonce: cle => set(s => {
                const avant = s.parCombattant[cle];
                if (!avant?.mortAnnoncee) return s;
                const { mortAnnoncee: _ecartee, ...reste } = avant;
                return { parCombattant: { ...s.parCombattant, [cle]: reste } };
            }),
            annoncerLaMort: (cle, raison) => set(s => {
                const avant = s.parCombattant[cle] ?? VIDE;
                if (avant.mortAnnoncee) return s;
                return { parCombattant: { ...s.parCombattant, [cle]: { ...avant, mortAnnoncee: raison } } };
            }),
            noterLeRoundTraite: round => set({ dernierRoundTraite: round }),
            clore: () => set({ parCombattant: {} }),
        }),
        {
            name: 'gmos-blessures-runequest',
            storage: stockageLocalDuMJ(),
            partialize: s => ({ parCombattant: s.parCombattant, dernierRoundTraite: s.dernierRoundTraite }),
        },
    ),
);
