import type { CoupLocalise, RegleDesCoupsLocalises } from './logic/coupsDeRuneQuest';
import { zonesDuCombattant } from './logic/coupsDeRuneQuest';
import { etatsDuCombattant, type EtatLu } from './logic/blessuresDeRuneQuest';
import { champDeSantePrincipale, valeurDuChamp } from './logic/SanteDuCombattant';
import type { Combatant } from './types';
import { useBlessuresDeRuneQuestStore, type BlessuresDUnCombattant } from './useBlessuresDeRuneQuestStore';

/**
 * **Noter une blessure qui dure** — RuneQuest, registre § 317, T2 (05/12/2026). Appelé par les deux
 * portes d'un coup localisé, et par elles seules : `handleApplyImpact` (`entitySlice.ts`) pour un PJ ou
 * un PNJ de la Galerie, `porterUnCoupLocalise` (`coupsLocalises.ts`) pour le combattant autonome.
 * Chaque coup passe par une seule des deux : rien n'est compté deux fois (C8).
 */

/** La clé d'un combattant : sa fiche, ou lui-même s'il n'en a pas (le combattant autonome). */
export const cleDesBlessures = (c: Pick<Combatant, 'id' | 'sourcePlayerId' | 'sourceEntityId'>) =>
    c.sourcePlayerId ?? c.sourceEntityId ?? c.id;

const AUCUNE: BlessuresDUnCombattant = { hemorragies: [], atteintes: [] };

/** Les blessures notées d'un combattant, ou aucune. */
export const blessuresDe = (parCombattant: Record<string, BlessuresDUnCombattant>, cle: string) => parCombattant[cle] ?? AUCUNE;

/**
 * Après qu'un impact localisé a été converti par `coupLocaliseSelonLeJeu` : un **coup** ouvre
 * l'hémorragie ou note l'atteinte, au round du combat en cours — **hors combat, aucun round ne
 * passe**, l'hémorragie ne se note pas (`round` absent) ; un **soin** relit les zones après lui et
 * arrête l'hémorragie de celles revenues sous leurs PV (C4).
 */
export function noterLaBlessure(
    cle: string,
    regle: RegleDesCoupsLocalises | undefined,
    ficheAvant: Record<string, unknown> | undefined,
    resultat: { fiche: Record<string, number>; coup?: CoupLocalise },
    round: number | undefined,
): void {
    if (!regle) return;
    const magasin = useBlessuresDeRuneQuestStore.getState();
    if (resultat.coup) {
        if (round !== undefined) magasin.noterLeCoup(cle, resultat.coup, round);
        return;
    }
    magasin.noterLeSoin(cle, zonesDuCombattant(regle, { ...(ficheAvant ?? {}), ...resultat.fiche }), round);
}

/** Le total d'un combattant : le champ de santé principale de sa fiche, sinon ses PV du plateau. */
export function totalDuCombattant(
    pilote: Parameters<typeof champDeSantePrincipale>[0], valeurs: Record<string, unknown> | undefined, hp: number | undefined,
): number | undefined {
    const principale = champDeSantePrincipale(pilote);
    return (principale ? valeurDuChamp(valeurs, principale) : undefined) ?? hp;
}

/** Les états d'un combattant relus sur sa fiche (L5, L6), pour la carte et les rangs d'action (T5). */
export function etatsDesBlessures(
    regle: RegleDesCoupsLocalises | undefined, valeurs: Record<string, unknown> | undefined, total: number | undefined,
    blessures: BlessuresDUnCombattant,
): EtatLu[] {
    if (!regle) return [];
    const zones = zonesDuCombattant(regle, valeurs);
    return zones.length > 0 ? etatsDuCombattant(zones, total, blessures.atteintes) : [];
}

/** **Au sol**, lu sur la fiche (L5) : la raison, ou rien. Pour le jet au sol (T6). */
export function raisonDEtreAuSol(regle: RegleDesCoupsLocalises | undefined, valeurs: Record<string, unknown> | undefined): string | undefined {
    if (!regle) return undefined;
    return etatsDuCombattant(zonesDuCombattant(regle, valeurs), undefined).find(e => e.etat === 'au-sol')?.raison;
}
