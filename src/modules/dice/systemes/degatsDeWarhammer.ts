/**
 * **Le coup porté de Warhammer** — 30/12/2026, à la demande de David (« enchaîne avec T3 »).
 *
 * Livre de base de la 4e édition, version française, et son errata ; pages **imprimées**
 * (PDF = imprimée + 2). Critères C9 à C13 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`.
 *
 * - Localisation : le dé d'attaque **inversé** (p. 159) ; un Coup Critique relance un d100, lu tel
 *   quel (p. 174).
 * - Dégâts = Dégâts d'Arme + DR ; perte = Dégâts − Bonus d'Endurance − PA de la zone, 1 au moins (p. 159).
 * - Un double réussi est un Critique, un double raté une Maladresse, pour les **deux** camps (p. 159-160).
 *
 * - Les Atouts et Défauts d'arme qui changent ce compte (T8, p. 298-299) ; `atoutsDeWarhammer.ts` les lit.
 *
 * Hors d'ici : la Taille, et les lignes des tables (Critiques, Oups !). Tout est pur : des nombres
 * entrent, un résultat sort.
 */

import type { AtoutDArme } from './atoutsDeWarhammer';
import type { TestDeWarhammer } from './warhammer';

/** Le Tableau de Localisation (p. 159) ; `max` est la dernière face de la zone. Les créatures : {@link SILHOUETTES_DE_WARHAMMER}. */
export const ZONES_DE_WARHAMMER = [
    { cle: 'tete', label: 'Tête', max: 9 },
    /** « Ou bras secondaire » : pour un gaucher, c'est le droit. */
    { cle: 'brasGauche', label: 'Bras gauche', max: 24 },
    /** « Ou bras principal ». */
    { cle: 'brasDroit', label: 'Bras droit', max: 44 },
    { cle: 'corps', label: 'Corps', max: 79 },
    { cle: 'jambeGauche', label: 'Jambe gauche', max: 89 },
    { cle: 'jambeDroite', label: 'Jambe droite', max: 100 },
] as const;

export type ZoneDeWarhammer = typeof ZONES_DE_WARHAMMER[number]['cle'];

export interface ZoneDeSilhouette { cle: ZoneDeWarhammer; label: string; max: number }

/** Le tableau du livre avec d'autres noms : « remplacez simplement les bras par les membres antérieurs » (p. 310). */
const renommer = (noms: Partial<Record<ZoneDeWarhammer, string>>): ZoneDeSilhouette[] => ZONES_DE_WARHAMMER.map(z => ({ ...z, label: noms[z.cle] ?? z.label }));

/**
 * **Les silhouettes des créatures** (p. 310) — 31/12/2026, T12 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (C33, C34).
 *
 * Chaque zone garde la clé de son équivalent humain : l'armure de la fiche et le Tableau des Critiques en
 * découlent. Une aile est un bras, « faites un jet sur le Tableau des Bras » ; un abdomen est un corps. Les pattes
 * d'une araignée ne font qu'une zone, et lisent les PA de la jambe droite.
 */
export const SILHOUETTES_DE_WARHAMMER = {
    humanoide: { label: 'Humanoïde', zones: [...ZONES_DE_WARHAMMER] },
    quadrupede: { label: 'Quadrupède', zones: renommer({
        brasGauche: 'Patte avant gauche', brasDroit: 'Patte avant droite', jambeGauche: 'Patte arrière gauche', jambeDroite: 'Patte arrière droite' }) },
    oiseau: { label: 'Oiseau', zones: renommer({ brasGauche: 'Aile gauche', brasDroit: 'Aile droite', jambeGauche: 'Patte gauche', jambeDroite: 'Patte droite' }) },
    serpent: { label: 'Serpent', zones: [{ cle: 'tete', label: 'Tête', max: 19 }, { cle: 'corps', label: 'Corps', max: 100 }] },
    araignee: { label: 'Araignée', zones: [{ cle: 'tete', label: 'Tête', max: 9 }, { cle: 'jambeDroite', label: 'Pattes', max: 79 }, { cle: 'corps', label: 'Abdomen', max: 100 }] },
} as const satisfies Record<string, { label: string; zones: readonly ZoneDeSilhouette[] }>;

export type SilhouetteDeWarhammer = keyof typeof SILHOUETTES_DE_WARHAMMER;

export const zonesDe = (silhouette: SilhouetteDeWarhammer): readonly ZoneDeSilhouette[] => SILHOUETTES_DE_WARHAMMER[silhouette].zones;

/** Le champ texte de la fiche : « Quadrupède », « araignee géante ». Vide, un humanoïde ; `null`, un mot que GM-OS ne connaît pas. */
export function lireLaSilhouette(texte: unknown): SilhouetteDeWarhammer | null {
    const net = String(texte ?? '').normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();
    if (!net) return 'humanoide';
    return (Object.keys(SILHOUETTES_DE_WARHAMMER) as SilhouetteDeWarhammer[]).find(cle => net.includes(cle)) ?? null;
}

export const libelleDeZone = (zone: ZoneDeWarhammer, silhouette: SilhouetteDeWarhammer = 'humanoide'): string =>
    zonesDe(silhouette).find(z => z.cle === zone)?.label ?? ZONES_DE_WARHAMMER.find(z => z.cle === zone)?.label ?? zone;

/** 23 devient 32, 05 devient 50. 00 reste 00, donc 100. */
export function inverserLeDe(de: number): number {
    const d = de % 100;
    return (d % 10) * 10 + Math.floor(d / 10) || 100;
}

/** La zone d'un nombre déjà prêt à lire, de 1 à 100 (0 vaut « 00 »). */
export function localiser(nombre: number, silhouette: SilhouetteDeWarhammer = 'humanoide'): ZoneDeWarhammer {
    const n = nombre === 0 ? 100 : nombre;
    const zones = zonesDe(silhouette);
    return (zones.find(z => n <= z.max) ?? zones[zones.length - 1]).cle;
}

/** La zone d'un coup ordinaire : le dé d'attaque, inversé (p. 159). */
export function localiserLeCoup(deDAttaque: number, silhouette?: SilhouetteDeWarhammer): ZoneDeWarhammer {
    return localiser(inverserLeDe(deDAttaque), silhouette);
}

/**
 * La zone d'un Coup Critique : un **nouveau** d100, sans l'inverser. Elle remplace celle du coup, y
 * compris pour l'armure qui protège des Dégâts ordinaires (p. 174).
 */
export function localiserLeCoupCritique(nouveauDe: number, silhouette?: SilhouetteDeWarhammer): ZoneDeWarhammer {
    return localiser(nouveauDe, silhouette);
}

/** Dégâts d'Arme, Bonus de Force compris s'il y a lieu, plus le DR final du Test (p. 159). */
export function degatsDuCoup(degatsDArme: number, dr: number): number {
    return degatsDArme + dr;
}

/** Le « dé des unités » du lancer d'attaque : 34 donne 4, 40 et 00 donnent 0. */
export const chiffreDesUnites = (de: number): number => de % 10;

/**
 * Ce que l'arme fait du DR et des Dégâts d'une touche (p. 298). Dévastatrice prend le plus haut du DR et
 * du dé des unités ; Percutante ajoute ce dé en plus. Épuisante ne les donne que le Tour d'une Charge.
 */
export function effetsSurLesDegats(atouts: ReadonlySet<AtoutDArme>, { de, dr, charge = false }: {
    /** Le dé d'**attaque**, tel que lancé. */
    de: number;
    dr: number;
    charge?: boolean;
}): { dr: number; percutante: number } {
    const unites = !atouts.has('epuisante') || charge ? chiffreDesUnites(de) : 0;
    return { dr: atouts.has('devastatrice') ? Math.max(dr, unites) : dr, percutante: atouts.has('percutante') ? unites : 0 };
}

/**
 * Les PA qui comptent contre cette arme (p. 298-299). Perforante ignore tous ceux qui ne viennent pas du
 * métal, et le premier des autres ; Inoffensive double ce qui reste.
 */
export function armureContreLArme(armure: number, atouts: ReadonlySet<AtoutDArme>, sansMetal = 0): number {
    const reste = atouts.has('perforante') ? Math.max(0, armure - Math.min(armure, Math.max(0, sansMetal)) - 1) : armure;
    return atouts.has('inoffensive') ? 2 * reste : reste;
}

/** Les Points de Blessure perdus : au moins 1, même quand tout est absorbé (p. 159), sauf arme Inoffensive (p. 299). */
export function perteDeBlessures({ degats, bonusDEndurance, armure = 0, inoffensive = false }: {
    degats: number;
    bonusDEndurance: number;
    /** Les PA de la zone touchée. */
    armure?: number;
    inoffensive?: boolean;
}): number {
    return Math.max(inoffensive ? 0 : 1, degats - bonusDEndurance - armure);
}

export interface SuiteDeLaPerte {
    /** Les Points de Blessure qui restent, jamais négatifs (p. 172). */
    restants: number;
    /** À 0, la cible est À Terre, même sur une perte exacte (p. 172). */
    aTerre: boolean;
    /** La perte dépassait ce qui restait (p. 159, 172). */
    blessureCritique: boolean;
    /** De combien elle le dépassait : l'errata s'en sert pour le jet sur le Tableau des Critiques. */
    depassement: number;
}

export function perdreLesPoints(restants: number, perte: number): SuiteDeLaPerte {
    const depassement = Math.max(0, perte - restants);
    const apres = Math.max(0, restants - perte);
    return { restants: apres, aTerre: apres === 0, blessureCritique: depassement > 0, depassement };
}

/**
 * Ce que vaut le double d'un Test de combat, attaque ou défense (p. 159-160). Il ne dit rien du
 * vainqueur : une Maladresse peut gagner l'opposition, et un défenseur battu garde son Critique.
 *
 * `sansCritique` : seuls le Corps à corps et les Projectiles font un Critique (p. 159, errata). Le camp
 * se défend avec une autre Compétence, Esquive ou Intimidation, ou il retient ses coups (p. 173).
 *
 * `empaleuse` : un multiple de 10 réussi est aussi un Critique (p. 298). Raté, ce n'est pas une Maladresse.
 */
export function critiqueOuMaladresse(
    test: Pick<TestDeWarhammer, 'double' | 'reussi' | 'de'>,
    { sansCritique = false, empaleuse = false }: { sansCritique?: boolean; empaleuse?: boolean } = {},
): 'critique' | 'maladresse' | null {
    if (!test.double && !(empaleuse && test.reussi && test.de % 10 === 0)) return null;
    if (!test.reussi) return 'maladresse';
    return sansCritique ? null : 'critique';
}
