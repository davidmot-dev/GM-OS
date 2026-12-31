import { bonusDeCaracteristique, type TestDeWarhammer } from './warhammer';
import { net } from './competencesDeWarhammer';
import type { RegleDeWarhammer } from './jetDeWarhammer';
import { niveauDuTalent } from './talentsDeWarhammer';

/**
 * **La Corruption et les mutations de Warhammer** — 31/12/2026, tâche T1 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (critères C1, C3 à C6), à la
 * demande de David (« commence la Corruption »).
 *
 * Livre de base de la 4e édition, version française, p. 182-185, et son errata ; pages **imprimées** (PDF =
 * imprimée + 2). Les lignes des deux tables vivent dans Table-OS (`tablesDeWarhammer.ts`).
 *
 * Tout est pur : rien ici n'écrit sur une fiche ni ne lance un dé.
 */

/** Les trois forces d'une Influence corruptrice (p. 182-183), et ce qu'un Test y fait gagner. */
export const EXPOSITIONS_DE_WARHAMMER = [
    { cle: 'mineure', label: 'Mineure', echec: 1, succes: [] },
    { cle: 'moderee', label: 'Modérée', echec: 2, succes: [{ dr: 2, points: 1 }] },
    { cle: 'majeure', label: 'Majeure', echec: 3, succes: [{ dr: 2, points: 2 }, { dr: 4, points: 1 }] },
] as const;

export type ExpositionDeWarhammer = typeof EXPOSITIONS_DE_WARHAMMER[number]['cle'];

/** Les Points de Corruption gagnés, le Test de Résistance ou de Calme en main (C1). `succes` : **sous** ce DR. */
export function pointsDeLExposition(exposition: ExpositionDeWarhammer, test: Pick<TestDeWarhammer, 'reussi' | 'dr'>): number {
    const { echec, succes } = EXPOSITIONS_DE_WARHAMMER.find(e => e.cle === exposition)!;
    return test.reussi ? succes.find(s => test.dr < s.dr)?.points ?? 0 : echec;
}

/** « échec : 2 · DR 0-1 : 1 », sous le nom de l'exposition. */
export function direLeBareme(exposition: ExpositionDeWarhammer): string {
    const { echec, succes } = EXPOSITIONS_DE_WARHAMMER.find(e => e.cle === exposition)!;
    return [`échec : ${echec}`, ...succes.map(s => `DR ${s.dr - 2}-${s.dr - 1} : ${s.points}`)].join(' · ');
}

/** Les deux Caractéristiques dont les Bonus bornent la Corruption, en valeurs courantes. */
export interface AmeDeWarhammer {
    forceMentale: number;
    endurance: number;
}

/** Ce qu'une âme porte sans danger : les deux Bonus (p. 183), plus le niveau d'Âme pure (p. 132). */
export function seuilDeCorruption({ forceMentale, endurance }: AmeDeWarhammer, amePure = 0): number {
    return bonusDeCaracteristique(forceMentale) + bonusDeCaracteristique(endurance) + Math.max(0, amePure);
}

/**
 * Faut-il un Test de Résistance (C3) ? À **chaque gain** qui laisse le total au-dessus du seuil : un Test
 * réussi ne contient la Corruption que « pour cette fois » (p. 183).
 */
export const doitContenirLaCorruption = (avant: number, apres: number, seuil: number): boolean => apres > avant && apres > seuil;

export const RACES_DE_WARHAMMER = [
    /** `corps` : la dernière face du d100 qui touche le corps ; au-delà, c'est l'esprit (p. 183). */
    { cle: 'elfe', label: 'Elfe', corps: 0, mots: ['elfe', 'elfes', 'elf'] },
    { cle: 'halfling', label: 'Halfling', corps: 10, mots: ['halfling', 'halflings'] },
    { cle: 'humain', label: 'Humain', corps: 50, mots: ['humain', 'humaine', 'humains'] },
    { cle: 'nain', label: 'Nain', corps: 5, mots: ['nain', 'naine', 'nains'] },
] as const;

export type RaceDeWarhammer = typeof RACES_DE_WARHAMMER[number]['cle'];

/** « Haut Elfe » → elfe, « Humaine (Reikland) » → humain. `null` : la fiche ne le dit pas, ou en dit deux. */
export function lireLaRace(texte: unknown): RaceDeWarhammer | null {
    const mots = new Set(net(String(texte ?? '')).split(' '));
    const lues = RACES_DE_WARHAMMER.filter(r => r.mots.some(m => mots.has(m)));
    return lues.length === 1 ? lues[0].cle : null;
}

export type NatureDeMutation = 'corps' | 'esprit';

/** « Dissolution du corps et de l'esprit » (p. 183) : ce que le d100 fait muter. Un dé rendu 0 vaut 100. */
export function corpsOuEsprit(race: RaceDeWarhammer, de: number): NatureDeMutation {
    return (de === 0 ? 100 : de) <= RACES_DE_WARHAMMER.find(r => r.cle === race)!.corps ? 'corps' : 'esprit';
}

/** Une mutation emporte autant de points que le Bonus de Force Mentale, sans descendre sous 0 (p. 183). */
export const corruptionApresMutation = (points: number, { forceMentale }: Pick<AmeDeWarhammer, 'forceMentale'>): number =>
    Math.max(0, points - bonusDeCaracteristique(forceMentale));

export const NOMS_DES_NATURES: Record<NatureDeMutation, string> = { corps: 'Corps', esprit: 'Esprit' };

/**
 * La case « Mutation » de la fiche est un texte libre, relié à la fiche HTML. GM-OS y **ajoute** une ligne
 * (« Corps · Peau d'acier ») et n'y touche plus : ce que le joueur a écrit reste.
 */
export function inscrireLaMutation(texte: unknown, nature: NatureDeMutation, titre: string): string {
    const avant = String(texte ?? '').trimEnd();
    return `${avant}${avant ? '\n' : ''}${NOMS_DES_NATURES[nature]} · ${titre.trim()}`;
}

/** Les mutations comptées dans la case : les lignes de {@link inscrireLaMutation}, tiret ou deux-points admis. */
export function compterLesMutations(texte: unknown): Record<NatureDeMutation, number> {
    const lignes = String(texte ?? '').split(/\r?\n/);
    const de = (nature: NatureDeMutation) =>
        lignes.filter(l => new RegExp(`^\\s*(?:[-•*]\\s*)?${NOMS_DES_NATURES[nature]}\\s*[·:–—-]\\s*\\S`, 'i').test(l)).length;
    return { corps: de('corps'), esprit: de('esprit') };
}

/**
 * « Vous avez basculé dans le Chaos » (p. 183, C6) : plus de mutations que le Bonus d'Endurance, ou plus de
 * mutations mentales que le Bonus de Force Mentale. Le livre ne dit pas « physiques » dans le premier cas ;
 * puisqu'il donne sa limite à l'esprit, on lit le premier compte comme celui du corps. GM-OS le dit, rien de plus.
 */
export function limiteFranchie(mutations: Record<NatureDeMutation, number>, { forceMentale, endurance }: AmeDeWarhammer): NatureDeMutation | null {
    if (mutations.corps > bonusDeCaracteristique(endurance)) return 'corps';
    return mutations.esprit > bonusDeCaracteristique(forceMentale) ? 'esprit' : null;
}

/** Ce que la fiche dit de la Corruption d'un personnage. */
export interface CorruptionLue {
    points: number;
    ame: AmeDeWarhammer;
    bonusDEndurance: number;
    bonusDeForceMentale: number;
    amePure: number;
    seuil: number;
    /** La case « Mutation », ligne à ligne, prose du joueur comprise. */
    lignes: string[];
    mutations: Record<NatureDeMutation, number>;
}

/** `null` : le pilote ne dit pas où lire la Corruption, la Force Mentale ou l'Endurance (un pilote 2.0.0). */
export function lireLaCorruption({ corruption, codes, talents }: RegleDeWarhammer, valeurs: Record<string, unknown>): CorruptionLue | null {
    if (!corruption || !codes?.FM || !codes.E) return null;
    const entier = (champ: string) => Math.max(0, Math.floor(Number(valeurs[champ])) || 0);
    const ame = { forceMentale: entier(codes.FM), endurance: entier(codes.E) };
    const amePure = niveauDuTalent(talents, valeurs, 'Âme pure');
    const texte = valeurs[corruption.mutation];
    return {
        points: entier(corruption.points), ame, amePure, seuil: seuilDeCorruption(ame, amePure),
        bonusDEndurance: bonusDeCaracteristique(ame.endurance), bonusDeForceMentale: bonusDeCaracteristique(ame.forceMentale),
        lignes: String(texte ?? '').split(/\r?\n/).map(l => l.trim()).filter(Boolean),
        mutations: compterLesMutations(texte),
    };
}
