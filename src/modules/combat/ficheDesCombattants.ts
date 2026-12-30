import { useSessionOSStore } from '../session/useSessionOSStore';
import { useCombatStore } from './useCombatStore';
import type { Combatant } from './types';
import type { InventoryItem, PlayerCharacter } from '../../types/player.types';
import { ficheDuCombattant } from './logic/ficheDuCombattant';
import { champDeSantePrincipale, maximumDeLaJauge, santeDeLaFicheDuCombattant, valeurDuChamp } from './logic/SanteDuCombattant';
import { ajouterLeChoc } from './logic/dommagesDeTorg';
import { campDe, type Camp } from './logic/OrdreDuTour';
import { alignerLaFicheDeTraveller } from './logic/physiqueDeTraveller';
import { raisonDEtreAuSol } from './blessuresQuiDurent';
import type { RegleDesCoupsLocalises } from './logic/coupsDeRuneQuest';

/**
 * **Lire et écrire la fiche d'un combattant, par le chemin de son porteur** —
 * PJ, PNJ de la Galerie, ou combattant autonome.
 *
 * Écrit d'abord dans `CombatCard` pour les jauges, puis demandé par les gestes
 * de camp du Paquet d'Action de Torg (Inspiration, Fatigués, 2026-10-13) :
 * deux écrivains d'une même fiche finissent toujours par diverger, d'où cette
 * seule porte.
 */

/** Une valeur de fiche — un suivi structuré (Blade Runner, Cthulhu Hack) compris. */
type Valeur = unknown;

/** La fiche de campagne du combattant, quand il en a une. */
function source(c: Combatant): { sheetData?: Record<string, unknown> } | undefined {
    const s = useSessionOSStore.getState();
    return c.isPlayer
        ? s.players.flatMap(p => p.characters).find(ch => ch.id === c.sourcePlayerId)
        : s.entities.find(e => e.id === c.sourceEntityId);
}

/** Les valeurs de la fiche, d'où qu'elles viennent — même lecture que la carte. */
/**
 * Le Sac à dos du combattant : celui de son PJ (un PNJ de la Galerie et un combattant autonome n'en
 * ont pas). Lu par « Appliquer à [cible] » pour l'armure de Vampire (06/12/2026, p. 304).
 */
export function sacDuCombattant(c: Combatant): InventoryItem[] {
    return c.isPlayer ? ((source(c) as Pick<PlayerCharacter, 'inventoryItems'> | undefined)?.inventoryItems ?? []) : [];
}

export function valeursDuCombattant(c: Combatant): Record<string, unknown> {
    return ficheDuCombattant(c, source(c), [], null).valeurs;
}

export function ecrireLaFicheDuCombattant(c: Combatant, majDemandee: Record<string, Valeur>): void {
    const s = useSessionOSStore.getState();
    /*
      TRV-A3 (27/11/2026) : un clic sur la jauge de DEX, une END permanente perdue aux radiations —
      les MD, le total physique et les maxima suivent, comme chez les trois autres écrivains de la fiche.
    */
    const maj = { ...majDemandee, ...alignerLaFicheDeTraveller(s.getActiveDriver?.(), { ...valeursDuCombattant(c), ...majDemandee }) };
    if (c.isPlayer && c.sourcePlayerId) {
        const joueur = s.players.find(p => p.characters.some(ch => ch.id === c.sourcePlayerId));
        if (joueur) for (const [champ, v] of Object.entries(maj)) s.updateCharacterSheetData(joueur.id, c.sourcePlayerId, champ, v as string);
        return;
    }
    if (c.sourceEntityId) {
        for (const [champ, v] of Object.entries(maj)) s.updateEntitySheetData(c.sourceEntityId, champ, v as string);
        return;
    }
    // Le combattant autonome : sa fiche vit sur le plateau.
    const sheetData = { ...(c.sheetData ?? {}), ...maj };
    /*
      § 263, T20 (19/11/2026) : écrire sa Santé (un clic sur la jauge de la carte) doit aussi déplacer
      ses points de vie et sa barre ; sinon la jauge dit 3 et la barre 5, et le coup suivant repart
      de 5. La fiche fait foi (`santeDeLaFicheDuCombattant`).
    */
    const champ = champDeSantePrincipale(s.getActiveDriver());
    const sante = champ && champ in maj ? santeDeLaFicheDuCombattant(s.getActiveDriver(), sheetData, c.healthSystem) : null;
    useCombatStore.getState().updateCombatant(c.id, { sheetData, ...(sante ?? {}) });
}

/**
 * **Ajouter (ou retirer) du Choc à tout un camp** — Inspiration (−2) et
 * Fatigués (+2) du Paquet d'Action. Le champ est celui que les dommages du
 * pilote déclarent ; le Choc ajouté plafonne au maximum de la jauge, et le
 * dépasser se dit (KO). Rend une phrase par combattant touché.
 */
export function ajusterLeChocDuCamp(camp: Camp, delta: number, reveiller = false): string[] {
    const pilote = useSessionOSStore.getState().getActiveDriver();
    const champ = pilote?.combat?.dommages?.choc;
    if (!champ) return ['Le pilote ne déclare pas de champ de Choc (`combat.dommages.choc`).'];
    const dits: string[] = [];
    for (const c of useCombatStore.getState().combatants.filter(x => campDe(x) === camp)) {
        const valeurs = valeursDuCombattant(c);
        const actuel = valeurDuChamp(valeurs, champ) ?? 0;
        if (delta < 0) {
            const apres = Math.max(0, actuel + delta);
            const ko = pilote?.torg?.etats?.ko;
            if (apres !== actuel || (reveiller && ko && valeurs[ko])) {
                ecrireLaFicheDuCombattant(c, { [champ]: apres, ...(reveiller && ko ? { [ko]: false } : {}) });
                dits.push(`${c.name} : Choc ${actuel} → ${apres}`);
            }
            continue;
        }
        const max = maximumDeLaJauge(champ, pilote?.combat?.statsToTrack, valeurs);
        const choc = ajouterLeChoc(actuel, delta, max);
        const ko = pilote?.torg?.etats?.ko;
        if (choc.valeur !== actuel || choc.ko) ecrireLaFicheDuCombattant(c, { [champ]: choc.valeur, ...(choc.ko && ko ? { [ko]: true } : {}) });
        useCombatStore.getState().noterSuiteTorg(c.id, { id: crypto.randomUUID(), blessures: 0, ko: choc.ko });
        dits.push(`${c.name} : Choc ${actuel} → ${choc.valeur}${choc.ko ? ' — KO' : ''}`);
    }
    return dits;
}

/** Dit à la table quels adversaires sont au sol : leur fiche n'y part plus (`caviardageDesJoueurs.ts`). */
export function annoncerQuiEstAuSol(combattants: readonly Combatant[], regle: RegleDesCoupsLocalises | undefined): Combatant[] {
    return combattants.map(c => (regle && !c.isPlayer && raisonDEtreAuSol(regle, valeursDuCombattant(c)) ? { ...c, auSol: true as const } : c));
}
