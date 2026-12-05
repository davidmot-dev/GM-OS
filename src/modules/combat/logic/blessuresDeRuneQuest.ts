import type { Localisation } from '../../dice/systemes/runequest';
import type { CoupLocalise, ZoneDuCombattant } from './coupsDeRuneQuest';

/**
 * **Les blessures qui durent** — RuneQuest, registre § 317, T1 (05/12/2026). Demandé par David
 * (« On continue les modules Runequest ? », puis « Blessures qui durent »). Livre de base, relu le
 * 05/12 : p. 137 (temps), p. 146-148 (effets par zone), p. 149 (Premiers soins).
 *
 * Ce que les coups localisés (`coupsDeRuneQuest.ts`) **disaient** sans l'appliquer :
 * - l'abdomen ou la poitrine hors d'usage : mort d'hémorragie **dans les dix minutes** sans soin ;
 *   la tête hors d'usage : **dans les cinq minutes** (p. 148) ;
 * - la tête, la poitrine ou l'abdomen **au double** : inconscient, **1 PV par round** jusqu'aux soins ;
 * - une jambe ou l'abdomen hors d'usage : **au sol** (p. 147) ;
 * - inconscient, ne peut agir, neutralisé, hors combat ; le total à 0 ou moins : mort **à la fin du
 *   round**, sauf soin (p. 146-147).
 *
 * Tout est pur : le round, les zones (lues sur la fiche) et le total entrent, une décision sort. Le
 * magasin, le crochet du round et la carte l'appliquent (T2, T3, T5).
 *
 * Lectures validées par David le 05/12 (« ok pour L1 à L6 ») : L1, au double, la perte de PV et le
 * délai courent tous deux ; L5, au sol tant qu'une jambe ou l'abdomen est hors d'usage ; L6, ce qui
 * empêche d'agir.
 */

/** Un round de mêlée dure environ 12 secondes ; un tour complet, 5 minutes, soit 25 rounds (p. 137). */
export const ROUNDS_PAR_TOUR_COMPLET = 25;

/** Le délai d'une zone vitale hors d'usage, en rounds : dix minutes, ou cinq pour la tête (p. 148). */
export const DELAIS_D_HEMORRAGIE: Partial<Record<Localisation, number>> = {
    abdomen: 2 * ROUNDS_PAR_TOUR_COMPLET,
    poitrine: 2 * ROUNDS_PAR_TOUR_COMPLET,
    tete: ROUNDS_PAR_TOUR_COMPLET,
};

const VITALES: readonly Localisation[] = ['tete', 'poitrine', 'abdomen'];
const AU_SOL: readonly Localisation[] = ['jambe-droite', 'jambe-gauche', 'abdomen'];

/** Une hémorragie qui court : la zone, le round du coup, le délai, et si elle a été arrêtée. */
export interface Hemorragie {
    zone: Localisation;
    debut: number;
    duree: number;
    arretee?: boolean;
    /** Le round où elle a été arrêtée, quand il est connu : la carte le dit (T5). */
    arreteeAuRound?: number;
}

/** Ce qui ne se lit que **sur un seul coup** : un membre au double ou au triple (p. 148). */
export interface AtteinteDUnCoup {
    zone: Localisation;
    atteinte: 'double' | 'triple';
}

const horsDUsage = (z: ZoneDuCombattant) => z.pv > 0 && z.degats >= z.pv;
const auDouble = (z: ZoneDuCombattant) => z.pv > 0 && z.degats >= 2 * z.pv;

/** Les rounds qui restent avant la mort, sans soin. */
export const roundsRestants = (h: Hemorragie, round: number) => Math.max(0, h.debut + h.duree - round);

/** Ce qu'un coup laisse derrière lui. */
export interface BlessureDuCoup {
    hemorragies: Hemorragie[];
    atteinte?: AtteinteDUnCoup;
    /** La tête, la poitrine ou l'abdomen au triple en un seul coup : mort sur le coup (p. 148). */
    mortSurLeCoup: boolean;
}

/**
 * **Un coup porté** : une zone vitale qui passe hors d'usage ouvre une hémorragie, au round du coup.
 * Une hémorragie qui court **ne se relance pas** (C8) ; une blessure neuve sur une hémorragie déjà
 * arrêtée en ouvre une autre : chaque blessure saigne, et Premiers soins vaut par blessure (p. 149).
 */
export function blessureDuCoup(coup: CoupLocalise, round: number, hemorragies: readonly Hemorragie[]): BlessureDuCoup {
    const { zone } = coup;
    const mortSurLeCoup = coup.atteinte === 'triple' && VITALES.includes(zone.cle);
    const atteinte = zone.membre && (coup.atteinte === 'double' || coup.atteinte === 'triple')
        ? { zone: zone.cle, atteinte: coup.atteinte } : undefined;
    const duree = DELAIS_D_HEMORRAGIE[zone.cle];
    const saigne = duree !== undefined && coup.net > 0 && zone.pv > 0 && coup.degatsApres >= zone.pv && !mortSurLeCoup;
    const enCours = hemorragies.some(h => h.zone === zone.cle && !h.arretee);
    const suivantes = saigne && !enCours
        ? [...hemorragies.filter(h => h.zone !== zone.cle), { zone: zone.cle, debut: round, duree }]
        : [...hemorragies];
    return { hemorragies: suivantes, ...(atteinte ? { atteinte } : {}), mortSurLeCoup };
}

/**
 * **Un soin de zone** (C4) : une zone ramenée sous ses PV ne saigne plus. La perte au double, elle,
 * se lit sur la fiche et cesse d'elle-même quand la zone repasse sous le double.
 */
export function apresLeSoin(zones: readonly ZoneDuCombattant[], hemorragies: readonly Hemorragie[], round?: number): Hemorragie[] {
    return hemorragies.map(h => {
        const z = zones.find(x => x.cle === h.zone);
        return !h.arretee && z && !horsDUsage(z) ? arretee(h, round) : h;
    });
}

const arretee = (h: Hemorragie, round?: number): Hemorragie => ({ ...h, arretee: true, ...(round !== undefined ? { arreteeAuRound: round } : {}) });

/** « Hémorragie arrêtée » : Premiers soins réussis ou soin magique, dits à la table (Q3, L1). */
export function arreterLHemorragie(hemorragies: readonly Hemorragie[], zone: Localisation, round?: number): Hemorragie[] {
    return hemorragies.map(h => (h.zone === zone && !h.arretee ? arretee(h, round) : h));
}

export type EtatDeBlessure = 'inconscient' | 'ne-peut-agir' | 'neutralise' | 'hors-combat' | 'au-sol';

export interface EtatLu {
    etat: EtatDeBlessure;
    libelle: string;
    raison: string;
}

const LIBELLES: Record<EtatDeBlessure, string> = {
    inconscient: 'Inconscient',
    'ne-peut-agir': 'Ne peut agir',
    neutralise: 'Neutralisé, en état de choc',
    'hors-combat': 'Hors combat',
    'au-sol': 'Au sol',
};

/**
 * **Les états d'un combattant**, relus sur ses zones et son total (L5, L6). Un membre neutralisé ou
 * tranché se lit sur l'atteinte de son coup, notée à part ; il le reste tant que la zone est hors
 * d'usage (« jusqu'à ce qu'il soit soigné », p. 148). Un seul état par sorte, la première raison.
 */
export function etatsDuCombattant(
    zones: readonly ZoneDuCombattant[], total: number | undefined, atteintes: readonly AtteinteDUnCoup[] = [],
): EtatLu[] {
    const lus = new Map<EtatDeBlessure, string>();
    const noter = (etat: EtatDeBlessure, raison: string) => { if (!lus.has(etat)) lus.set(etat, raison); };
    if (total !== undefined && total > 0 && total <= 2) noter('inconscient', `${total} PV au total (p. 146)`);
    for (const z of zones) {
        if (VITALES.includes(z.cle) && auDouble(z)) noter('inconscient', `${z.label.toLowerCase()} au double (p. 148)`);
        if (z.cle === 'tete' && horsDUsage(z)) noter('inconscient', 'tête hors d’usage (p. 148)');
        if (z.cle === 'poitrine' && horsDUsage(z)) noter('ne-peut-agir', 'poitrine hors d’usage : ni agir ni se soigner (p. 148)');
        if (AU_SOL.includes(z.cle) && horsDUsage(z)) noter('au-sol', `${z.label.toLowerCase()} hors d’usage (p. 147)`);
    }
    for (const a of atteintes) {
        const z = zones.find(x => x.cle === a.zone);
        if (!z) continue;
        if (a.atteinte === 'triple') noter('hors-combat', `${z.label.toLowerCase()} tranché ou estropié (p. 148)`);
        else if (horsDUsage(z)) noter('neutralise', `${z.label.toLowerCase()} au double en un seul coup (p. 148)`);
    }
    const ordre: EtatDeBlessure[] = ['inconscient', 'ne-peut-agir', 'hors-combat', 'neutralise', 'au-sol'];
    return ordre.filter(e => lus.has(e)).map(e => ({ etat: e, libelle: LIBELLES[e], raison: lus.get(e)! }));
}

/** **N'agit pas** aux rangs d'action (L6) : la raison, ou rien. Au sol, on agit encore. */
export function nAgitPas(etats: readonly EtatLu[]): string | undefined {
    return etats.find(e => e.etat !== 'au-sol')?.raison;
}

/** **Au sol** (L5) : pour le jet, ÷ 2 à ses attaques, +40 % à qui l'attaque (p. 147). */
export const estAuSol = (zones: readonly ZoneDuCombattant[]) => zones.some(z => AU_SOL.includes(z.cle) && horsDUsage(z));

/** Ce qu'un round qui passe doit faire. */
export interface PassageDuRound {
    /** Les zones au double qui saignent : 1 PV au total chacune (p. 148). */
    pertes: Localisation[];
    /** Les hémorragies dont le délai est écoulé ce round : la mort à annoncer (Q2). */
    echues: Hemorragie[];
    /** Le total était à 0 ou moins quand le round s'est achevé : la mort à annoncer (p. 146-147). */
    mortDuTotal: boolean;
}

/**
 * **Le passage au round `round`** (C2, C3, C5). Le total se lit **avant** la perte du round : à 0 ou
 * moins à la fin du round passé, sans soin, la mort s'annonce. Puis chaque zone vitale au double qui
 * n'a pas été soignée retire 1 PV : le livre dit la perte par zone, deux zones au double en coûtent
 * deux. Enfin, une hémorragie arrive à son terme au round où il ne lui reste plus rien. Aucune
 * hémorragie arrêtée ne compte (C8).
 */
export function auPassageDuRound(
    zones: readonly ZoneDuCombattant[], total: number | undefined, hemorragies: readonly Hemorragie[], round: number,
): PassageDuRound {
    const actives = hemorragies.filter(h => !h.arretee);
    const pertes = zones.filter(z => VITALES.includes(z.cle) && auDouble(z) && !hemorragies.some(h => h.zone === z.cle && h.arretee))
        .map(z => z.cle);
    const echues = actives.filter(h => roundsRestants(h, round) === 0 && roundsRestants(h, round - 1) > 0);
    return { pertes, echues, mortDuTotal: total !== undefined && total <= 0 };
}
