import type { SheetSection } from '../../../../data/defaultSheetTemplates';
import { useCombatStore } from '../../../combat/useCombatStore';
import { valeursDuCombattant } from '../../../combat/ficheDesCombattants';
import { champsProposes, type ChampPropose } from '../../../dice/demandeDeJet';
import type { ComposanteDeJet } from '../../../dice/DescripteurDeJet';
import {
    CHOIX_DE_WARHAMMER, calculerWarhammer, lireLeScore, type CampDeWarhammer, type ChoixDeWarhammer, type RegleDeWarhammer,
} from '../../../dice/systemes/jetDeWarhammer';
import { useSessionOSStore } from '../../useSessionOSStore';

/**
 * **Contre qui se fait le Test opposé** — 30/12/2026, tâche T5 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`. Au poste du meneur seulement : la
 * fiche d'un adversaire ne passe jamais par une tablette (décision de David, Q4 et Q5).
 */

/** « Un autre » : David ne lit pas la fiche, il tape la valeur. */
export const ADVERSAIRE_SAISI = 'saisi';

export interface AdversaireDeWarhammer {
    cle: string;
    nom: string;
    /** Un personnage de joueur : son dé ne se lance pas d'office, David le lance ou le saisit (Q4). */
    pj: boolean;
    enCombat: boolean;
    valeurs: Record<string, unknown>;
}

/** Ce que David règle pour l'adversaire. Le Soutien n'y est pas : il se dit dans « Autre ». */
export interface ReglageDeLAdversaire extends Pick<ChoixDeWarhammer, 'difficultes' | 'avantage' | 'exceptionnel'> {
    /** Vide : le Test n'est pas opposé. */
    cle: string;
    champ: string;
    /** La valeur nue, quand elle ne se lit sur aucune fiche. */
    saisie: string;
}

export const SANS_ADVERSAIRE: ReglageDeLAdversaire = { cle: '', champ: '', saisie: '', difficultes: [], avantage: 0, exceptionnel: 0 };

/**
 * Ceux du plateau d'abord, puis les personnages de la campagne qui n'y sont pas. Lit les magasins à
 * l'instant : ce n'est pas un sélecteur, qui bouclerait à rendre un tableau neuf.
 */
export function adversairesDeWarhammer(lanceur?: string): AdversaireDeWarhammer[] {
    const { players, entities, activeCampaignId } = useSessionOSStore.getState();
    const plateau = useCombatStore.getState().combatants;
    const auPlateau = new Set(plateau.flatMap(c => [c.sourcePlayerId, c.sourceEntityId]).filter(Boolean));
    return [
        ...plateau.filter(c => !lanceur || ![c.id, c.sourcePlayerId, c.sourceEntityId].includes(lanceur))
            .map(c => ({ cle: `combat:${c.id}`, nom: c.name, pj: !!c.isPlayer, enCombat: true, valeurs: valeursDuCombattant(c) })),
        ...players.flatMap(p => p.characters)
            .filter(c => c.campaignId === activeCampaignId && c.id !== lanceur && !auPlateau.has(c.id))
            .map(c => ({ cle: `pj:${c.id}`, nom: c.name, pj: true, enCombat: false, valeurs: c.sheetData ?? {} })),
        ...entities.filter(e => e.campaignId === activeCampaignId && e.type === 'npc' && e.id !== lanceur && !auPlateau.has(e.id))
            .map(e => ({ cle: `pnj:${e.id}`, nom: e.name, pj: false, enCombat: false, valeurs: (e.sheetData ?? {}) as Record<string, unknown> })),
    ];
}

const nomsDe = (sections: readonly SheetSection[]) =>
    Object.fromEntries(sections.flatMap(s => s.fields).map(f => [f.id, String(f.label ?? f.id).trim()]));

/** Les Tests que sa fiche permet ; aucun quand elle vient d'un autre gabarit ou reste vide. */
export function testsDeLAdversaire(
    regle: RegleDeWarhammer, composantes: readonly ComposanteDeJet[], sections: SheetSection[], valeurs: Record<string, unknown>,
): (ChampPropose & { score: number })[] {
    return composantes.flatMap(c => champsProposes(c, sections, valeurs, regle)).flatMap(champ => {
        const score = lireLeScore(regle, champ.id, valeurs)?.score;
        return typeof score === 'number' ? [{ ...champ, score }] : [];
    });
}

/** Le camp de l'adversaire, prêt à lancer ; `null` tant que sa valeur manque. */
export function campDeLAdversaire(
    regle: RegleDeWarhammer, reglage: ReglageDeLAdversaire, adversaire: AdversaireDeWarhammer | undefined, sections: SheetSection[],
): CampDeWarhammer | null {
    if (!reglage.cle) return null;
    const valeurs = adversaire?.valeurs ?? {};
    const noms = nomsDe(sections);
    const lue = adversaire && reglage.champ ? lireLeScore(regle, reglage.champ, valeurs, noms) : null;
    const saisie = reglage.saisie.trim() === '' ? NaN : Number(reglage.saisie);
    const score = lue ? lue.score : Number.isInteger(saisie) && saisie >= 0 && saisie <= 200 ? saisie : null;
    if (score === null) return null;
    // Sans fiche, le Bonus qui plafonne l'Avantage est inconnu : à David d'en juger, plutôt que de l'annuler.
    const { valeur } = calculerWarhammer(lue ? regle : { ...regle, plafondDAvantage: undefined }, { ...(lue ?? { champ: '' }), score },
        { ...CHOIX_DE_WARHAMMER, difficultes: reglage.difficultes, avantage: reglage.avantage, exceptionnel: reglage.exceptionnel }, valeurs);
    return { nom: adversaire?.nom ?? 'Adversaire', ...(lue ? { test: noms[reglage.champ] ?? reglage.champ } : {}), score, valeur };
}
