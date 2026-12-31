import { atoutsEnVigueur, lireLesAtouts, type ArmeDuTest, type TraitsDArme } from '../../dice/systemes/atoutsDeWarhammer';
import { armureContreLArme, degatsDuCoup, effetsSurLesDegats, perdreLesPoints, lireLaSilhouette, perteDeBlessures, type SilhouetteDeWarhammer, type SuiteDeLaPerte, type ZoneDeWarhammer } from '../../dice/systemes/degatsDeWarhammer';
import { etatsPortes, nommerLEtat } from '../../dice/systemes/etatsDeWarhammer';
import { jugerLeCamp, type CampDeWarhammer, type NatureDuTest } from '../../dice/systemes/jetDeWarhammer';
import { bonusDeCaracteristique, opposerLesTests, type OptionsDeWarhammer, type TestDeWarhammer } from '../../dice/systemes/warhammer';
import type { Combatant } from '../types';

/**
 * **Le coup de Warhammer, l'Avantage et la fin du Round** — 30/12/2026, tâche T6 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md` (critères C10, C11, C16, C17).
 *
 * Tout est pur : ici se lit la fiche et se fait le calcul ; `porterUnCoupDeWarhammer.ts` écrit, sur le
 * geste de David. Pages **imprimées** (PDF = imprimée + 2).
 */

/** `combat.blessuresWarhammer` d'un pilote : où la fiche range de quoi compter un coup. */
export interface RegleDesBlessuresDeWarhammer {
    mecanique: 'warhammer';
    /** La Caractéristique, en valeur courante : GM-OS en prend le Bonus. */
    endurance: string;
    force: string;
    /** Les Points d'Armure de chaque zone ; une zone sans champ n'en a pas. */
    armures?: Partial<Record<ZoneDeWarhammer, string>>;
    /** Les lignes d'armes de la fiche : leur nom, leurs Dégâts tels que le livre les écrit, leurs Atouts et Défauts (T8). */
    armes?: { nom: string; degats: string; atouts?: string }[];
    /** Le champ texte de la silhouette d'une créature (p. 310) ; vide, un humanoïde. */
    silhouette?: string;
}

/** Ce que dit la fiche ; `inconnue` : le mot qu'elle porte et que GM-OS ne sait pas lire. */
export function silhouetteDe(regle: RegleDesBlessuresDeWarhammer | undefined, valeurs: Record<string, unknown>): { silhouette: SilhouetteDeWarhammer; inconnue?: string } {
    const texte = regle?.silhouette ? String(valeurs[regle.silhouette] ?? '').trim() : '';
    const lue = lireLaSilhouette(texte);
    return lue ? { silhouette: lue } : { silhouette: 'humanoide', inconnue: texte };
}

type Valeurs = Record<string, unknown>;

const nombre = (brut: unknown): number => {
    const n = Number(String(brut ?? '').trim().replace('−', '-') || 0);
    return Number.isFinite(n) ? Math.trunc(n) : 0;
};

export interface DegatsDArme {
    total: number;
    /** « Bonus de Force 3 + 4 » ; absent pour un nombre seul. */
    detail?: string;
}

/**
 * Les Dégâts d'une arme : « +BF +4 » au Corps à corps, « +9 » pour une arbalète (p. 294-295). `null`
 * quand la case ne se lit pas : on ne devine pas, David saisit.
 */
export function lireLesDegatsDArme(texte: unknown, force: number): DegatsDArme | null {
    const net = String(texte ?? '').replace(/−|–/g, '-').replace(/[\s*]/g, '').toUpperCase();
    const lu = /^\+?(BF)?([+-]?\d+)?$/.exec(net);
    if (!net || !lu || (lu[1] === undefined && lu[2] === undefined)) return null;
    // « BF4 » n'est pas une notation du livre : bonus plus quatre, ou quarante ?
    if (lu[1] && lu[2] && !/^[+-]/.test(lu[2])) return null;
    const fixe = Number(lu[2] ?? 0);
    if (!lu[1]) return { total: fixe };
    const bf = bonusDeCaracteristique(force);
    return { total: bf + fixe, detail: `Bonus de Force ${bf}${fixe ? ` ${fixe < 0 ? '−' : '+'} ${Math.abs(fixe)}` : ''}` };
}

export interface ArmeDeWarhammer extends TraitsDArme {
    nom: string;
    /** `null` : la fiche nomme l'arme sans Dégâts lisibles. */
    degats: DegatsDArme | null;
}

export const MAINS_NUES = 'Mains nues';

/** Les armes nommées sur la fiche, puis les mains nues, « +BF +0 », Inoffensives (p. 294). */
export function armesDeWarhammer(regle: RegleDesBlessuresDeWarhammer | undefined, valeurs: Valeurs): ArmeDeWarhammer[] {
    if (!regle) return [];
    const force = nombre(valeurs[regle.force]);
    return [
        ...(regle.armes ?? []).flatMap(a => {
            const nom = String(valeurs[a.nom] ?? '').trim();
            return nom ? [{ nom, degats: lireLesDegatsDArme(valeurs[a.degats], force), ...lireLesAtouts(a.atouts && valeurs[a.atouts]) }] : [];
        }),
        { nom: MAINS_NUES, degats: lireLesDegatsDArme('BF', force), atouts: ['inoffensive'], autres: [] },
    ];
}

/** Celles qui servent à ce Test : on ne tire pas à mains nues. */
export const armesDuTest = (regle: RegleDesBlessuresDeWarhammer | undefined, valeurs: Valeurs, nature: NatureDuTest | null): ArmeDeWarhammer[] =>
    nature ? armesDeWarhammer(regle, valeurs).filter(a => nature !== 'projectiles' || a.nom !== MAINS_NUES) : [];

/**
 * L'arme proposée. Au contact, la première qui ajoute le Bonus de Force. Pour un tir, un arc l'ajoute
 * aussi : sans arme à valeur fixe et avec plusieurs lignes, mieux vaut demander que prendre l'épée.
 */
export function armeProposee(armes: readonly ArmeDeWarhammer[], nature: NatureDuTest | null): ArmeDeWarhammer | undefined {
    if (nature !== 'projectiles') return armes.find(a => a.degats?.detail);
    return armes.length === 1 ? armes[0] : armes.find(a => a.degats && !a.degats.detail);
}

/** Ce qui a été réglé pour l'arme d'un Test ; vide, GM-OS propose. */
export interface ReglageDeLArme {
    /** `''` : aucune des armes de la fiche. */
    nom?: string;
    sansMaitrise?: boolean;
}

/**
 * L'arme avec laquelle le Test se lance. `sansAugmentation` : la Compétence testée n'en a aucune, donc
 * les Atouts sont perdus d'office (p. 296) ; David peut dire le contraire.
 */
export function armeDuTest(armes: readonly ArmeDeWarhammer[], nature: NatureDuTest | null, reglage: ReglageDeLArme, {
    sansAugmentation = false, enDefense = false,
} = {}): ArmeDuTest | undefined {
    const arme = reglage.nom === '' ? undefined : armes.find(a => a.nom === reglage.nom) ?? armeProposee(armes, nature);
    return arme && { nom: arme.nom, atouts: arme.atouts,
        ...(reglage.sansMaitrise ?? sansAugmentation ? { sansMaitrise: true } : {}), ...(enDefense ? { enDefense: true } : {}) };
}

/** Le coup, ligne à ligne, comme le panneau l'affiche. */
export interface CoupDeWarhammer {
    degats: number;
    bonusDEndurance: number;
    /** Les PA qui comptent contre cette arme. */
    armure: number;
    /** Ceux de la fiche, quand l'arme ou le Sort en change le compte. */
    armureDeLaFiche?: number;
    /** Dévastatrice : le dé des unités a remplacé un DR plus bas. */
    uniteALaPlaceDuDR?: number;
    /** Percutante : ce que le dé des unités ajoute. */
    percutante?: number;
    perte: number;
    /** Ce que deviennent les Points de Blessure ; absent quand on ne les connaît pas. */
    suite?: SuiteDeLaPerte;
}

export function compterLeCoup({ regle, degatsDArme, dr, zone, valeursDeLaCible, pointsDeBlessure, arme, de = 0, charge, sansMetal, ignore }: {
    regle: RegleDesBlessuresDeWarhammer;
    degatsDArme: number;
    /** Le DR final d'un Test opposé, ou celui du tir. */
    dr: number;
    zone: ZoneDeWarhammer;
    valeursDeLaCible: Valeurs;
    pointsDeBlessure?: number;
    arme?: ArmeDuTest;
    /** Le dé d'attaque : son chiffre des unités sert à Dévastatrice et à Percutante. */
    de?: number;
    /** L'attaquant a Chargé ce Tour (Épuisante, p. 299). */
    charge?: boolean;
    /** Les PA de la zone qui ne viennent pas du métal (Perforante, p. 298). */
    sansMetal?: number;
    /** Ce qu'un Sort ignore (p. 240-257) : des PA de la zone, le Bonus d'Endurance. */
    ignore?: { armure?: number; endurance?: boolean };
}): CoupDeWarhammer {
    const champ = regle.armures?.[zone];
    const bonusDEndurance = ignore?.endurance ? 0 : bonusDeCaracteristique(nombre(valeursDeLaCible[regle.endurance]));
    const armureDeLaFiche = champ ? Math.max(0, nombre(valeursDeLaCible[champ])) : 0;
    const atouts = atoutsEnVigueur(arme);
    const armure = Math.max(0, armureContreLArme(armureDeLaFiche, atouts, sansMetal) - Math.max(0, ignore?.armure ?? 0));
    const effets = effetsSurLesDegats(atouts, { de, dr, charge });
    const degats = degatsDuCoup(degatsDArme, effets.dr) + effets.percutante;
    const perte = perteDeBlessures({ degats, bonusDEndurance, armure, inoffensive: atouts.has('inoffensive') });
    return { degats, bonusDEndurance, armure, perte, ...(armure === armureDeLaFiche ? {} : { armureDeLaFiche }),
        ...(effets.dr === dr ? {} : { uniteALaPlaceDuDR: effets.dr }), ...(effets.percutante ? { percutante: effets.percutante } : {}), ...(pointsDeBlessure === undefined ? {} : { suite: perdreLesPoints(pointsDeBlessure, perte) }) };
}

/** Un camp du dernier lancer : celui qui lance, ou celui qu'il affronte. */
export interface CampDuCoup {
    nom: string;
    /** Son identifiant sur le plateau ; absent, rien ne s'écrit sur lui. */
    combattant?: string;
    valeurs: Record<string, unknown>;
    nature: NatureDuTest | null;
    /** Son Test ; absent quand il ne se défend pas (un tir, une cible Surprise). */
    test?: Pick<CampDeWarhammer, 'valeur' | 'score' | 'bonusDR' | 'arme'> & { de: number };
}

export interface IssueDuCoup {
    attaquant: CampDuCoup & { jugement: TestDeWarhammer };
    defenseur: CampDuCoup & { jugement?: TestDeWarhammer };
    /** `attaquant` : il touche. `null` : un Test simple raté, ou une égalité parfaite. */
    vainqueur: 'attaquant' | 'defenseur' | null;
    /** Le DR du coup : le DR final d'un Test opposé, celui de l'attaque sinon. */
    dr: number;
}

/**
 * Qui attaque, et qui l'emporte (p. 159). Celui qui lance attaque dès que son Test porte un coup ; sinon
 * c'est l'autre, et le lanceur se défendait (Esquive contre Corps à corps). `null` hors du combat.
 */
export function issueDuCoup(premier: CampDuCoup, second: CampDuCoup, options: OptionsDeWarhammer = {}): IssueDuCoup | null {
    const [a, d] = premier.nature ? [premier, second] : [second, premier];
    if (!a.nature || !a.test) return null;
    const attaque = jugerLeCamp(a.test, options);
    if (!d.test) {
        return { attaquant: { ...a, jugement: attaque }, defenseur: d, vainqueur: attaque.reussi ? 'attaquant' : null, dr: attaque.dr };
    }
    const defense = jugerLeCamp(d.test, options);
    const issue = opposerLesTests({ dr: attaque.dr, score: a.test.score }, { dr: defense.dr, score: d.test.score });
    return {
        attaquant: { ...a, jugement: attaque }, defenseur: { ...d, jugement: defense },
        vainqueur: issue.vainqueur === null ? null : issue.vainqueur === 'premier' ? 'attaquant' : 'defenseur', dr: issue.dr,
    };
}

/** Les points d'Avantage des deux camps, celui qui lance d'abord. */
export interface AvantageDesCamps {
    premier: number;
    second: number;
}

/**
 * L'Avantage après un Test de combat (p. 159, 164) : le vainqueur en gagne 1, le perdant n'en a plus.
 * Contre un tir, « le défenseur ne gagne aucun Avantage ». Une égalité ne change rien.
 */
export function avantageApresLOpposition(avant: AvantageDesCamps, vainqueur: 'premier' | 'second' | null, nature: NatureDuTest | null): AvantageDesCamps {
    if (vainqueur === 'premier') return { premier: avant.premier + 1, second: 0 };
    if (vainqueur === 'second') return { premier: 0, second: avant.second + (nature === 'projectiles' ? 0 : 1) };
    return avant;
}

/** Ce que la fin d'un Round propose à David (C17). */
export interface FinDuRound {
    round: number;
    /** Ceux qui ont de l'Avantage. `perd` : proposé d'office, faute d'en avoir gagné. */
    avantages: { id: string; nom: string; avantage: number; perd: boolean }[];
    /** Ce que les États demandent : GM-OS le rappelle, David le joue. */
    rappels: { id: string; nom: string; etat: string; texte: string }[];
}

/**
 * Le Round qui vient de finir, tant qu'il n'est pas réglé ; `null` quand il n'y a rien à dire. Un gain
 * du Round déjà entamé compte aussi : David a pu jouer un coup avant de régler le précédent.
 */
export function finDuRoundDeWarhammer(
    combattants: readonly Pick<Combatant, 'id' | 'name' | 'statuses' | 'warhammer'>[], roundEnCours: number,
): FinDuRound | null {
    const round = roundEnCours - 1;
    if (round < 1 || combattants.some(c => (c.warhammer?.regleAuRound ?? 0) >= round)) return null;
    const avantages = combattants.flatMap(c => {
        const avantage = c.warhammer?.avantage ?? 0;
        return avantage > 0 ? [{ id: c.id, nom: c.name, avantage, perd: (c.warhammer?.gagneAuRound ?? 0) < round }] : [];
    });
    const rappels = combattants.flatMap(c => etatsPortes(c.statuses)
        .flatMap(e => (e.finDuRound ? [{ id: c.id, nom: c.name, etat: nommerLEtat(e), texte: e.finDuRound }] : [])));
    return avantages.length || rappels.length ? { round, avantages, rappels } : null;
}

type Observe = Pick<Combatant, 'id' | 'hp' | 'statuses' | 'warhammer'>;

/**
 * **Qui vient de perdre tout son Avantage** (C16) : un Point de Blessure perdu ou un État subi, par
 * n'importe quelle porte — le coup, « Calculer », la console, le menu des États (p. 164, 167).
 *
 * L'objet `warhammer` doit être **le même** avant et après : un plateau repris ou un instantané
 * restauré en apporte un autre, et ce n'est pas un coup.
 */
export function avantagesPerdus(avant: readonly Observe[], apres: readonly Observe[]): string[] {
    const hier = new Map(avant.map(c => [c.id, c]));
    return apres.flatMap(c => {
        const a = hier.get(c.id);
        if (!a || !c.warhammer?.avantage || a.warhammer !== c.warhammer) return [];
        const blesse = typeof a.hp === 'number' && typeof c.hp === 'number' && c.hp < a.hp;
        const connus = new Set(a.statuses.map(s => s.id));
        const etatSubi = etatsPortes(c.statuses.filter(s => !connus.has(s.id))).length > 0;
        return blesse || etatSubi ? [c.id] : [];
    });
}
