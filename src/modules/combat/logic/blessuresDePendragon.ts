import type { GameDriver } from '../../../types/drivers';
import type { DamageImpact } from '../../../types/entity.types';
import { DiceEngine } from '../../dice/DiceEngine';
import { valeurDuChamp } from './SanteDuCombattant';

/**
 * **Les blessures de Pendragon** — 2026-12-02, à la demande de David (« fais C1 puis C2 puis C3 »).
 *
 * Livre du joueur, p. 134 et chapitre 11, p. 189-197 (PDF = imprimée + 4). Un coup encaissé est
 * une **blessure**, notée à part sur la fiche, parce que les Premiers soins se donnent blessure
 * par blessure (p. 190, 199) ; les points de vie baissent comme partout ailleurs. Ce qui s'y
 * ajoute, et que la jauge seule ne disait pas :
 *
 * - **Blessure mineure** : moins que la Blessure majeure (la CON) ;
 * - **Blessure majeure** : un seul coup ≥ CON — inconscient, Affaibli, un 1D6 sur la table 11.1
 *   (une caractéristique perd un point, p. 190-191) ; Hunwulf, CON 9, prend 9 : majeure ;
 * - **Blessure mortelle** : un seul coup ≥ le total des points de vie — inconscient, Affaibli,
 *   Premiers soins dans l'heure ou la mort, puis trois lancers sur la table 11.1 (p. 191-192) ;
 * - **sous l'Inconscience** : inconscient, Affaibli (p. 134, 196) ; Dame Lynelle à 6 pour 7 ;
 * - **à zéro ou moins** : mort imminente, à minuit sans points de vie positifs (p. 197).
 *
 * La perte de caractéristique se **dit**, elle ne s'écrit pas : les valeurs dérivées de la fiche
 * se recalculent à la main, comme sur la fiche imprimée (choix annoncé à David le 02/12).
 *
 * L'aggravation, la détérioration, le froid retirent des points de vie **sans blessure**
 * (p. 192, 194, 195) : un coup de ce type ne prend pas de case.
 */
export type RegleDesBlessuresDePendragon = NonNullable<GameDriver['combat']['blessuresPendragon']>;

export type GenreDeBlessure = 'mineure' | 'majeure' | 'mortelle';

/** Table 11.1 : Diminution de caractéristique (p. 191). */
export const TABLE_11_1: readonly (string | null)[] = ['TAI', 'DEX', 'FOR', 'CON', 'ATT', null];

export interface BilanDeBlessure {
    degats: number;
    /** `null` pour une perte sans blessure (aggravation, détérioration, froid). */
    genre: GenreDeBlessure | null;
    /** La case où la blessure s'inscrit ; `null` si toutes sont prises, ou sans blessure. */
    caseDeLaBlessure: string | null;
    /** Le rang de la case, de 1 à 7. */
    rang: number | null;
    pvAvant: number;
    pvApres: number;
    seuilMajeure: number | null;
    inconscience: number;
    inconscient: boolean;
    /** La case Affaibli se coche par ce coup (elle l'était peut-être déjà). */
    affaibli: boolean;
    dejaAffaibli: boolean;
    mortImminente: boolean;
    /** Le 1D6 de la table 11.1 lancé pour une Blessure majeure. */
    diminution: { de: number; caracteristique: string | null } | null;
}

const arrondi = (n: number) => Math.floor(n + 0.5);
const SANS_BLESSURE = /aggravation|d[ée]t[ée]rioration|froid|sans blessure/i;

/** Une case de blessure est libre quand elle est vide ou à zéro (Premiers soins l'effacent, p. 199). */
function caseLibre(fiche: Record<string, unknown> | undefined, champ: string): boolean {
    const v = fiche?.[champ];
    if (v === undefined || v === null || String(v).trim() === '') return true;
    const n = Number(v);
    return Number.isFinite(n) && n <= 0;
}

/** Une valeur saisie et positive ; une case vide (lue 0) ne vaut pas seuil. */
function positive(fiche: Record<string, unknown> | undefined, champ: string | undefined): number | undefined {
    if (!champ) return undefined;
    const v = valeurDuChamp(fiche, champ);
    return v !== undefined && v > 0 ? v : undefined;
}

export function lireLaSanteDePendragon(regle: RegleDesBlessuresDePendragon, fiche: Record<string, unknown> | undefined) {
    const total = positive(fiche, regle.total);
    const pv = valeurDuChamp(fiche, regle.pointsDeVie);
    const pvLus = pv !== undefined && !(pv === 0 && String(fiche?.[regle.pointsDeVie] ?? '').trim() === '') ? pv : total;
    const seuilMajeure = positive(fiche, regle.blessureMajeure) ?? positive(fiche, regle.constitution) ?? null;
    const inconscience = positive(fiche, regle.inconscience) ?? (total !== undefined ? arrondi(total / 4) : 0);
    return { total, pv: pvLus, seuilMajeure, inconscience };
}

/**
 * Le bilan d'un coup de `degats` points (protection déjà retirée) sur cette fiche. `null` si la
 * fiche ne porte pas encore ses points de vie : le coup suit alors la jauge seule.
 */
export function blessureDePendragon(
    regle: RegleDesBlessuresDePendragon,
    fiche: Record<string, unknown> | undefined,
    degats: number,
    options: { sansBlessure?: boolean; de?: () => number } = {},
): BilanDeBlessure | null {
    const lu = lireLaSanteDePendragon(regle, fiche);
    if (lu.pv === undefined) return null;
    const d = Math.max(0, Math.trunc(degats));
    const pvAvant = Math.trunc(lu.pv);
    const pvApres = pvAvant - d;
    const sansBlessure = !!options.sansBlessure;
    const genre: GenreDeBlessure | null = sansBlessure || d === 0 ? null
        : lu.total !== undefined && d >= lu.total ? 'mortelle'
        : lu.seuilMajeure !== null && d >= lu.seuilMajeure ? 'majeure' : 'mineure';
    const rangLibre = genre ? regle.cases.findIndex(c => caseLibre(fiche, c)) : -1;
    const sousInconscience = pvApres < lu.inconscience;
    const inconscient = genre === 'majeure' || genre === 'mortelle' || sousInconscience;
    const dejaAffaibli = fiche?.[regle.affaibli] === true || fiche?.[regle.affaibli] === 'true';
    const de = options.de ?? (() => DiceEngine.roll(6));
    let diminution: BilanDeBlessure['diminution'] = null;
    if (genre === 'majeure') {
        const tire = Math.min(6, Math.max(1, Math.trunc(de())));
        diminution = { de: tire, caracteristique: TABLE_11_1[tire - 1] ?? null };
    }
    return {
        degats: d, genre,
        caseDeLaBlessure: rangLibre >= 0 ? regle.cases[rangLibre] : null,
        rang: rangLibre >= 0 ? rangLibre + 1 : null,
        pvAvant, pvApres, seuilMajeure: lu.seuilMajeure, inconscience: lu.inconscience,
        inconscient, affaibli: inconscient, dejaAffaibli,
        mortImminente: pvApres <= 0 && d > 0,
        diminution,
    };
}

const LIBELLES: Record<GenreDeBlessure, string> = {
    mineure: 'Blessure mineure', majeure: 'Blessure majeure', mortelle: 'Blessure mortelle',
};

/** Ce que le journal et l'écran disent du coup. */
export function decrireLaBlessure(b: BilanDeBlessure, nombreDeCases: number): string {
    const tete = b.genre
        ? `${LIBELLES[b.genre]} de ${b.degats}${b.rang ? ` (blessure ${b.rang})` : ` — plus de case libre sur ${nombreDeCases} : à noter à la main`}`
        : `${b.degats} point${b.degats > 1 ? 's' : ''} perdu${b.degats > 1 ? 's' : ''} sans blessure (p. 192)`;
    const suites: string[] = [`${b.pvAvant} → ${b.pvApres} PV`];
    if (b.genre === 'majeure') {
        suites.push('inconscient (p. 190)');
        const d = b.diminution;
        if (d) suites.push(`table 11.1 : ${d.de}, ${d.caracteristique ? `${d.caracteristique} −1, valeurs dérivées à recalculer` : 'aucune perte'} (p. 191)`);
    } else if (b.genre === 'mortelle') {
        suites.push('inconscient : Premiers soins dans l’heure ou la mort ; sauvé, trois lancers sur la table 11.1 (p. 191-192)');
    } else if (b.inconscient) {
        suites.push(`sous l’Inconscience (${b.inconscience}) : inconscient jusqu’aux Premiers soins (p. 134, 196)`);
    }
    if (b.affaibli) suites.push(b.dejaAffaibli ? 'déjà Affaibli' : 'Affaibli coché (p. 189)');
    if (b.mortImminente) suites.push('mort imminente : mort à minuit sans points de vie positifs (p. 197)');
    return `${tete} : ${suites.join(' ; ')}.`;
}

/**
 * **La porte du jeu** (`handleApplyImpact`, et l'adversaire autonome dans `applyDamage`) : le coup
 * garde son montant — la jauge principale baisse comme ailleurs ; la fiche reçoit la blessure et
 * la case Affaibli. Un soin passe tel quel (les Premiers soins ont leur carte).
 */
export function blessuresDePendragonSelonLeJeu(
    regle: RegleDesBlessuresDePendragon | undefined,
    fiche: Record<string, unknown> | undefined,
    impact: DamageImpact,
    de?: () => number,
): { impact: DamageImpact; fiche: Record<string, unknown>; texte: string; bilan: BilanDeBlessure } | null {
    if (!regle || regle.mecanique !== 'pendragon' || impact.isRecovery || !(impact.value > 0)) return null;
    const bilan = blessureDePendragon(regle, fiche, impact.value, { sansBlessure: SANS_BLESSURE.test(impact.type ?? ''), ...(de ? { de } : {}) });
    if (!bilan) return null;
    const maj: Record<string, unknown> = {};
    if (bilan.caseDeLaBlessure) maj[bilan.caseDeLaBlessure] = bilan.degats;
    if (bilan.affaibli) maj[regle.affaibli] = true;
    if (!bilan.genre && regle.aggravation && /aggravation/i.test(impact.type ?? '')) {
        maj[regle.aggravation] = Math.max(0, Math.trunc(valeurDuChamp(fiche, regle.aggravation) ?? 0)) + bilan.degats;
    }
    return { impact, fiche: maj, texte: decrireLaBlessure(bilan, regle.cases.length), bilan };
}
