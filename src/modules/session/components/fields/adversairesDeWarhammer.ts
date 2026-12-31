import type { SheetSection } from '../../../../data/defaultSheetTemplates';
import { useCombatStore } from '../../../combat/useCombatStore';
import { ecrireLaFicheDuCombattant, valeursDuCombattant } from '../../../combat/ficheDesCombattants';
import { champsProposes, libelleDuChampPropose, type ChampPropose } from '../../../dice/demandeDeJet';
import type { ComposanteDeJet } from '../../../dice/DescripteurDeJet';
import { etatsPortes, malusDesEtats, type EtatPorte } from '../../../dice/systemes/etatsDeWarhammer';
import {
    CHOIX_DE_WARHAMMER, calculerWarhammer, lAvantageAide, lireLeScore, natureDuTest, type CampDeWarhammer, type ChoixDeWarhammer, type NatureDuTest, type RegleDeWarhammer,
} from '../../../dice/systemes/jetDeWarhammer';
import type { ArmeDuTest } from '../../../dice/systemes/atoutsDeWarhammer';
import {
    armeDuTest, armesDuTest, type ArmeDeWarhammer, type RegleDesBlessuresDeWarhammer, type ReglageDeLArme,
} from '../../../combat/logic/coupsDeWarhammer';
import { EMPETRE } from '../../../combat/logic/empoignadeDeWarhammer';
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
    /** Son identifiant sur le plateau : c'est lui qui reçoit le coup (T6). */
    combattant?: string;
    /** Son Avantage et ses États, lus sur le plateau. */
    avantage: number;
    etats: EtatPorte[];
    valeurs: Record<string, unknown>;
}

/** Ce que David règle pour l'adversaire. Le Soutien n'y est pas : il se dit dans « Autre ». */
export interface ReglageDeLAdversaire extends Pick<ChoixDeWarhammer, 'difficultes' | 'exceptionnel' | 'situations'> {
    /** Vide : le Test n'est pas opposé. */
    cle: string;
    champ: string;
    /** Son Test a été proposé d'office : contre un tir, il ne se défend pas (p. 159). */
    dOffice?: boolean;
    /** L'Avantage saisi, et celui du plateau à cet instant : quand le plateau bouge, il fait foi à nouveau. */
    avantage?: { valeur: number; plateau: number };
    /** L'arme de son Test de combat ; absent, GM-OS propose. */
    arme?: ReglageDeLArme;
    /** Son Test de Force d'une Empoignade (T13) : l'Avantage et l'État Empêtré y comptent (p. 163, 168). */
    empoignade?: boolean;
    /** La valeur nue, quand elle ne se lit sur aucune fiche. */
    saisie: string;
}

export const SANS_ADVERSAIRE: ReglageDeLAdversaire = { cle: '', champ: '', saisie: '', difficultes: [], exceptionnel: 0 };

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
            .map(c => ({ cle: `combat:${c.id}`, nom: c.name, pj: !!c.isPlayer, enCombat: true, combattant: c.id,
                avantage: c.warhammer?.avantage ?? 0, etats: etatsPortes(c.statuses), valeurs: valeursDuCombattant(c) })),
        ...players.flatMap(p => p.characters)
            .filter(c => c.campaignId === activeCampaignId && c.id !== lanceur && !auPlateau.has(c.id))
            .map(c => ({ cle: `pj:${c.id}`, nom: c.name, pj: true, enCombat: false, avantage: 0, etats: [], valeurs: c.sheetData ?? {} })),
        ...entities.filter(e => e.campaignId === activeCampaignId && e.type === 'npc' && e.id !== lanceur && !auPlateau.has(e.id))
            .map(e => ({ cle: `pnj:${e.id}`, nom: e.name, pj: false, enCombat: false, avantage: 0, etats: [], valeurs: (e.sheetData ?? {}) as Record<string, unknown> })),
    ];
}

/** Écrit sur la fiche d'un adversaire de la liste : la Chance qu'il dépense (T7). */
export function ecrireChezLAdversaire(cle: string, maj: Record<string, number>): void {
    const { players, updateCharacterSheetData, updateEntitySheetData } = useSessionOSStore.getState();
    const id = cle.slice(cle.indexOf(':') + 1);
    if (cle.startsWith('combat:')) {
        const combattant = useCombatStore.getState().combatants.find(c => c.id === id);
        if (combattant) ecrireLaFicheDuCombattant(combattant, maj);
        return;
    }
    const joueur = players.find(p => p.characters.some(c => c.id === id));
    for (const [champ, valeur] of Object.entries(maj)) {
        if (!cle.startsWith('pj:')) updateEntitySheetData(id, champ, valeur);
        else if (joueur) updateCharacterSheetData(joueur.id, id, champ, valeur);
    }
}

/** Le nom de chaque champ, comme le menu l'écrit : une ligne libre porte celui que la fiche lui donne. */
const nomsDe = (sections: readonly SheetSection[], valeurs: Record<string, unknown>) =>
    Object.fromEntries(sections.flatMap(s => s.fields).map(f => [f.id, libelleDuChampPropose(f, valeurs).trim()]));

/** Les Tests que sa fiche permet ; aucun quand elle vient d'un autre gabarit ou reste vide. */
export function testsDeLAdversaire(
    regle: RegleDeWarhammer, composantes: readonly ComposanteDeJet[], sections: SheetSection[], valeurs: Record<string, unknown>,
): (ChampPropose & { score: number })[] {
    return composantes.flatMap(c => champsProposes(c, sections, valeurs, regle)).flatMap(champ => {
        const score = lireLeScore(regle, champ.id, valeurs)?.score;
        return typeof score === 'number' ? [{ ...champ, score }] : [];
    });
}

/** L'Avantage du plateau qui compte pour son Test : une Compétence que l'Avantage n'aide pas n'en a pas. */
export const avantageAuPlateau = (regle: RegleDeWarhammer, reglage: ReglageDeLAdversaire, adversaire?: AdversaireDeWarhammer): number =>
    adversaire && (!reglage.champ || reglage.empoignade || lAvantageAide(regle, reglage.champ, adversaire.valeurs)) ? adversaire.avantage : 0;

/** Le pire de ses États pour ce Test. */
export const malusDeLAdversaire = (reglage: ReglageDeLAdversaire, etats: readonly EtatPorte[]) =>
    malusDesEtats(etats, reglage.empoignade ? { [EMPETRE]: true } : {});

/** Son Avantage : celui du plateau, sauf ce que David a saisi depuis (C18). */
export function avantageDeLAdversaire(regle: RegleDeWarhammer, reglage: ReglageDeLAdversaire, adversaire?: AdversaireDeWarhammer): number {
    const plateau = avantageAuPlateau(regle, reglage, adversaire);
    return reglage.avantage?.plateau === plateau ? reglage.avantage.valeur : plateau;
}

/** L'attaque proposée à un adversaire du plateau : sa meilleure mêlée, à défaut son meilleur tir. */
export function attaqueDeWarhammer(
    regle: RegleDeWarhammer, composantes: readonly ComposanteDeJet[], sections: SheetSection[], valeurs: Record<string, unknown>,
): string | null {
    const tests = testsDeLAdversaire(regle, composantes, sections, valeurs).sort((a, b) => b.score - a.score);
    const de = (nature: NatureDuTest) => tests.find(t => natureDuTest(regle, t.id, valeurs) === nature)?.id;
    return de('corps-a-corps') ?? de('projectiles') ?? null;
}

/** L'adversaire d'une attaque au corps à corps, avec sa meilleure défense de mêlée ; David en choisit une autre. */
export function faceA(
    regle: RegleDeWarhammer, composantes: readonly ComposanteDeJet[], sections: SheetSection[], adversaire: AdversaireDeWarhammer,
): ReglageDeLAdversaire {
    const melee = testsDeLAdversaire(regle, composantes, sections, adversaire.valeurs)
        .filter(t => natureDuTest(regle, t.id, adversaire.valeurs) === 'corps-a-corps').sort((a, b) => b.score - a.score)[0];
    return { ...SANS_ADVERSAIRE, cle: adversaire.cle, ...(melee ? { champ: melee.id, dOffice: true } : {}) };
}

/** Ses armes pour ce Test, et celle qu'il tient. Il se défend dès que le lanceur attaque (`natureDuLanceur`). */
export function armeDeLAdversaire(
    regle: RegleDeWarhammer, reglage: ReglageDeLAdversaire, adversaire: AdversaireDeWarhammer | undefined,
    regleDuCoup: RegleDesBlessuresDeWarhammer | undefined, natureDuLanceur: NatureDuTest | null,
): { armes: ArmeDeWarhammer[]; arme?: ArmeDuTest } {
    const nature = reglage.champ && adversaire ? natureDuTest(regle, reglage.champ, adversaire.valeurs) : null;
    if (!adversaire || !nature) return { armes: [] };
    const armes = armesDuTest(regleDuCoup, adversaire.valeurs, nature);
    const arme = armeDuTest(armes, nature, reglage.arme ?? {}, {
        sansAugmentation: lireLeScore(regle, reglage.champ, adversaire.valeurs)?.augmentations === 0, enDefense: natureDuLanceur !== null,
    });
    return { armes, ...(arme ? { arme } : {}) };
}

/** Le camp de l'adversaire, prêt à lancer ; `null` tant que sa valeur manque. */
export function campDeLAdversaire(
    regle: RegleDeWarhammer, reglage: ReglageDeLAdversaire, adversaire: AdversaireDeWarhammer | undefined, sections: SheetSection[],
    arme?: ArmeDuTest,
): CampDeWarhammer | null {
    if (!reglage.cle) return null;
    const valeurs = adversaire?.valeurs ?? {};
    const noms = nomsDe(sections, valeurs);
    const lue = adversaire && reglage.champ ? lireLeScore(regle, reglage.champ, valeurs, noms) : null;
    const saisie = reglage.saisie.trim() === '' ? NaN : Number(reglage.saisie);
    const score = lue ? lue.score : Number.isInteger(saisie) && saisie >= 0 && saisie <= 200 ? saisie : null;
    if (score === null) return null;
    // Sans fiche, le Bonus qui plafonne l'Avantage est inconnu : à David d'en juger, plutôt que de l'annuler.
    const { valeur } = calculerWarhammer(lue ? regle : { ...regle, plafondDAvantage: undefined }, { ...(lue ?? { champ: '' }), score },
        { ...CHOIX_DE_WARHAMMER, difficultes: reglage.difficultes, avantage: avantageDeLAdversaire(regle, reglage, adversaire),
            exceptionnel: reglage.exceptionnel, etats: malusDeLAdversaire(reglage, adversaire?.etats ?? []).points,
            ...(reglage.situations ? { situations: reglage.situations } : {}), ...(arme ? { arme } : {}) }, valeurs);
    return { nom: adversaire?.nom ?? 'Adversaire', ...(lue ? { test: noms[reglage.champ] ?? reglage.champ } : {}), score, valeur, ...(arme ? { arme } : {}) };
}
