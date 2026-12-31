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

/** Le Tableau de Localisation (p. 159) ; `max` est la dernière face de la zone. Les créatures ont les leurs. */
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

export const libelleDeZone = (zone: ZoneDeWarhammer): string => ZONES_DE_WARHAMMER.find(z => z.cle === zone)?.label ?? zone;

/** 23 devient 32, 05 devient 50. 00 reste 00, donc 100. */
export function inverserLeDe(de: number): number {
    const d = de % 100;
    return (d % 10) * 10 + Math.floor(d / 10) || 100;
}

/** La zone d'un nombre déjà prêt à lire, de 1 à 100 (0 vaut « 00 »). */
export function localiser(nombre: number): ZoneDeWarhammer {
    const n = nombre === 0 ? 100 : nombre;
    return ZONES_DE_WARHAMMER.find(z => n <= z.max)?.cle ?? 'jambeDroite';
}

/** La zone d'un coup ordinaire : le dé d'attaque, inversé (p. 159). */
export function localiserLeCoup(deDAttaque: number): ZoneDeWarhammer {
    return localiser(inverserLeDe(deDAttaque));
}

/**
 * La zone d'un Coup Critique : un **nouveau** d100, sans l'inverser. Elle remplace celle du coup, y
 * compris pour l'armure qui protège des Dégâts ordinaires (p. 174).
 */
export function localiserLeCoupCritique(nouveauDe: number): ZoneDeWarhammer {
    return localiser(nouveauDe);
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
