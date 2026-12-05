import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { stockageLocalDuMJ } from '../../utils/ecritureReserveeAuMJ';
import type { Camp, StatutChamanique } from '../dice/systemes/combatSpirituelDeRuneQuest';

/**
 * **Le combat spirituel de RuneQuest en cours** — 04/12/2026, registre § 315, T3
 * (`combat.combatSpirituel`, pilote 2.4.0), sur le modèle de `useRangsDActionStore`.
 *
 * Ce que le plateau ne porte pas : **qui est engagé contre qui**, le round où chaque paire a
 * été résolue (une paire ne se résout qu'une fois par round, C18), le désengagement annoncé,
 * et pour chaque combattant son **statut chamanique** et son **armure spirituelle** du moment.
 * Les PM, eux, vivent sur les fiches : ce magasin n'en garde aucune copie.
 *
 * Un seul écrivain, le panneau du combat spirituel. Réservé à la fenêtre du meneur
 * (`stockageLocalDuMJ`) : le hub et le projecteur ne l'écrasent pas.
 */
export interface PaireSpirituelle {
    id: string;
    /** `a` : celui qui attaque — un être désincarné, seul à pouvoir engager (p. 366). */
    attaquantId: string;
    /** `b` : sa cible. */
    cibleId: string;
    /** Le dernier round où l'opposition a été résolue. */
    resolueAuRound?: number;
    /** Le camp qui a annoncé se désengager à la fin du round (p. 370). */
    desengagement?: Camp;
}

export type Engagement = { ok: true; id: string } | { ok: false; raison: string };

/**
 * Un esprit tombé à 0 PM (§ 316) : qui l'a vaincu, proposé comme élève, et le sort qu'il a
 * enseigné, **un seul** (p. 368 ; décision de David D3, 04/12).
 */
export interface EspritVaincu {
    par?: string;
    appris?: string;
}

interface CombatSpirituelState {
    paires: Record<string, PaireSpirituelle>;
    statuts: Record<string, StatutChamanique>;
    armures: Record<string, number>;
    /**
     * Le round où un esprit s'est désengagé ou a été chassé : pour reprendre le combat, il doit
     * d'abord rester visible un round de mêlée (p. 370). Il ne peut donc pas réengager ce round-là.
     */
    retraites: Record<string, number>;
    /**
     * Le round d'un échec critique 76-79 (p. 370) : la compétence de Combat spirituel du combattant
     * est réduite de moitié pendant les **deux rounds suivants** (décision prise en T6, 04/12).
     */
    moities: Record<string, number>;
    /** Les esprits vaincus, par id de combattant (§ 316). */
    vaincus: Record<string, EspritVaincu>;
    engager: (attaquantId: string, cibleId: string, round: number) => Engagement;
    marquerResolue: (id: string, round: number) => void;
    annoncerLeDesengagement: (id: string, camp: Camp | undefined) => void;
    /** Ferme la paire : PM à zéro, désengagement, fin du combat. `retraite` : l'attaquant ne réengage pas ce round. */
    fermer: (id: string, round: number, retraite?: boolean) => void;
    definirStatut: (combattantId: string, statut: StatutChamanique) => void;
    definirArmure: (combattantId: string, armure: number) => void;
    marquerLaMoitie: (combattantId: string, round: number) => void;
    /** L'esprit tombe à 0 PM : son vainqueur, s'il est connu. Un sort déjà enseigné le reste. */
    noterLeVaincu: (espritId: string, parId?: string) => void;
    noterLeSortAppris: (espritId: string, sort: string, parId: string) => void;
    clore: () => void;
}

let compteur = 0;
/** Pas de `crypto.randomUUID` : un identifiant lisible suffit, et il se teste. */
const nouvelId = () => `cs-${Date.now().toString(36)}-${(compteur++).toString(36)}`;

/** Une paire se résout si elle ne l'a pas encore été ce round-ci (C18). */
export const peutSeResoudre = (p: PaireSpirituelle, round: number) => p.resolueAuRound !== round;

/** La compétence est-elle réduite de moitié ce round-ci ? Les deux rounds qui suivent l'échec 76-79. */
export const competenceEnMoitie = (depuis: number | undefined, round: number) =>
    depuis !== undefined && round > depuis && round <= depuis + 2;

/** Les paires dont les deux combattants sont encore au plateau : un retiré ferme les siennes, à la lecture. */
export const pairesAuPlateau = (paires: Record<string, PaireSpirituelle>, presents: Iterable<string>) => {
    const ici = new Set(presents);
    return Object.values(paires).filter(p => ici.has(p.attaquantId) && ici.has(p.cibleId));
};

export const useCombatSpirituelStore = create<CombatSpirituelState>()(
    persist(
        (set, get) => ({
            paires: {},
            statuts: {},
            armures: {},
            retraites: {},
            moities: {},
            vaincus: {},
            engager: (attaquantId, cibleId, round) => {
                if (attaquantId === cibleId) return { ok: false, raison: 'Un combattant ne s’engage pas contre lui-même.' };
                const s = get();
                if (Object.values(s.paires).some(p => p.attaquantId === attaquantId && p.cibleId === cibleId)) {
                    return { ok: false, raison: 'Cette paire est déjà engagée.' };
                }
                if (s.retraites[attaquantId] === round) {
                    return { ok: false, raison: 'Après s’être retiré, l’esprit doit rester visible un round de mêlée avant de reprendre le combat (p. 370).' };
                }
                const id = nouvelId();
                set({ paires: { ...s.paires, [id]: { id, attaquantId, cibleId } } });
                return { ok: true, id };
            },
            marquerResolue: (id, round) => set(s => (s.paires[id]
                ? { paires: { ...s.paires, [id]: { ...s.paires[id], resolueAuRound: round, desengagement: undefined } } }
                : s)),
            annoncerLeDesengagement: (id, camp) => set(s => (s.paires[id]
                ? { paires: { ...s.paires, [id]: { ...s.paires[id], desengagement: camp } } }
                : s)),
            fermer: (id, round, retraite = false) => set(s => {
                const paire = s.paires[id];
                if (!paire) return s;
                const { [id]: _fermee, ...paires } = s.paires;
                return { paires, retraites: retraite ? { ...s.retraites, [paire.attaquantId]: round } : s.retraites };
            }),
            definirStatut: (cid, statut) => set(s => ({ statuts: { ...s.statuts, [cid]: statut } })),
            definirArmure: (cid, armure) => set(s => ({ armures: { ...s.armures, [cid]: Math.max(0, Math.trunc(armure) || 0) } })),
            marquerLaMoitie: (cid, round) => set(s => ({ moities: { ...s.moities, [cid]: round } })),
            noterLeVaincu: (eid, parId) => set(s => ({ vaincus: { ...s.vaincus, [eid]: { ...s.vaincus[eid], ...(parId ? { par: parId } : {}) } } })),
            noterLeSortAppris: (eid, sort, parId) => set(s => ({ vaincus: { ...s.vaincus, [eid]: { par: parId, appris: sort } } })),
            clore: () => set({ paires: {}, statuts: {}, armures: {}, retraites: {}, moities: {}, vaincus: {} }),
        }),
        {
            name: 'gmos-combat-spirituel',
            storage: stockageLocalDuMJ(),
            partialize: s => ({ paires: s.paires, statuts: s.statuts, armures: s.armures, retraites: s.retraites, moities: s.moities, vaincus: s.vaincus }),
        },
    ),
);
