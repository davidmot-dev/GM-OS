import { champsDEtat, guerisonDuCheval, lireLeCheval, montureDuJour, type EmplacementDeCheval } from './ecurieDePendragon';

/**
 * **Les points de vie du destrier** — 02/12/2026, à la demande de David (« passe aux actions à distance
 * et les points de vie du destrier »). Livre du joueur p. 150, 152, 181.
 *
 * - À la fin d'un tour où le cheval a perdu **5 points ou plus**, ses blessures se vérifient comme pour
 *   un humain ; au tour suivant, son cavalier teste l'Équitation **à −(points perdus pendant ce combat)**.
 * - Un cheval de guerre **se calme** sur un succès ou un critique de ce test, jusqu'à sa prochaine blessure.
 *
 * Le suivi vit sur la fiche du cavalier, en **champs simples** hors de la fiche HTML (choix annoncé à David
 * le 02/12). Les points perdus ne s'effacent qu'à la main, ou par les soins de l'écurie.
 *
 * **L'écurie** (02/12/2026, § 309) : le même suivi pour chacun des cinq chevaux de la fiche ; sans
 * emplacement nommé, c'est la **monture du jour**. Le destrier garde les champs `destrier_*`.
 */

const DU_DESTRIER = champsDEtat('war');
export const DESTRIER_PERDUS = DU_DESTRIER.perdus;
export const DESTRIER_PERDUS_DU_ROUND = DU_DESTRIER.perdusDuRound;
export const DESTRIER_ROUND = DU_DESTRIER.round;
export const DESTRIER_CALME = DU_DESTRIER.calme;

const entier = (v: unknown): number | null => {
    if (v === undefined || v === null || String(v).trim() === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? Math.trunc(n) : null;
};

export interface EtatDuDestrier {
    emplacement: EmplacementDeCheval;
    /** Le total du cheval ; `null` quand ni sa ligne ni son type ne le donnent. */
    pv: number | null;
    con: number | null;
    armure: number;
    perdus: number;
    perdusDuRound: number;
    round: number | null;
    calme: boolean;
    /** Épuisement (table 10.1) et malus de pansage (table 10.6), de l'écurie. */
    etat: string;
    pansage: number;
}

/** L'état d'un cheval de la fiche ; sans emplacement, la monture du jour. */
export function lireLeDestrier(valeurs: Record<string, unknown>, emplacement?: EmplacementDeCheval): EtatDuDestrier {
    const e = emplacement ?? montureDuJour(valeurs);
    const c = champsDEtat(e);
    const cheval = lireLeCheval(valeurs, e);
    return {
        emplacement: e,
        pv: cheval.pv,
        con: cheval.con,
        armure: cheval.armure,
        perdus: Math.max(0, entier(valeurs[c.perdus]) ?? 0),
        perdusDuRound: Math.max(0, entier(valeurs[c.perdusDuRound]) ?? 0),
        round: entier(valeurs[c.round]),
        calme: valeurs[c.calme] === true || valeurs[c.calme] === 'true',
        etat: String(valeurs[c.etat] ?? ''),
        pansage: Math.min(0, entier(valeurs[c.pansage]) ?? 0),
    };
}

/** Un cheval suivi : l'un des cinq porte un cheval, ou le destrier a déjà perdu des points. */
export function destrierSuivi(valeurs: Record<string, unknown>): boolean {
    return (['war', 'best', 'squire', 'other_0', 'other_1'] as const).some(e => lireLeCheval(valeurs, e).present)
        || lireLeDestrier(valeurs, 'war').perdus > 0;
}

export interface BlessureDuDestrier {
    maj: Record<string, number | boolean>;
    restants: number | null;
    /** 5 points ou plus perdus dans le round : blessures à vérifier, test d'Équitation au tour suivant. */
    aControler: boolean;
    majeure: boolean;
    mortelle: boolean;
    mort: boolean;
    texte: string;
}

/** Le cheval perd `points` (armure déjà retirée) au round `round` (p. 181). */
export function blesserLeDestrier(etat: EtatDuDestrier, points: number, round: number): BlessureDuDestrier {
    const c = champsDEtat(etat.emplacement);
    const p = Math.max(0, Math.trunc(points));
    const perdus = etat.perdus + p;
    const perdusDuRound = (etat.round === round ? etat.perdusDuRound : 0) + p;
    const restants = etat.pv !== null ? etat.pv - perdus : null;
    const aControler = perdusDuRound >= 5;
    const majeure = etat.con !== null && p >= etat.con;
    const mortelle = etat.pv !== null && p >= etat.pv;
    const mort = restants !== null && restants <= 0;
    const qui = etat.emplacement === 'war' ? 'Le destrier' : 'Le cheval';
    const morceaux = [
        `${qui} perd ${p} point${p > 1 ? 's' : ''} (${perdus} pendant ce combat${restants !== null ? `, ${restants} restants sur ${etat.pv}` : ''}).`,
        mort ? 'Il s’effondre, mort ou mourant.' : '',
        !mort && mortelle ? 'Une blessure mortelle (au moins ses points de vie).' : '',
        !mort && !mortelle && majeure ? `Une blessure majeure (au moins sa CON, ${etat.con}) : il tombe, comme un humain (p. 190).` : '',
        !mort && aControler ? `${perdusDuRound} points ce round : ses blessures se vérifient, et au début du tour suivant son cavalier teste l’Équitation à −${perdus} ; un cheval de guerre se calme sur un succès (p. 181).` : '',
    ].filter(Boolean);
    return {
        maj: { [c.perdus]: perdus, [c.perdusDuRound]: perdusDuRound, [c.round]: round, ...(p > 0 ? { [c.calme]: false } : {}) },
        restants, aControler, majeure, mortelle, mort, texte: morceaux.join(' '),
    };
}

/** Le cheval soigné ou le combat fini : ses points perdus reviennent à zéro (à la main, p. 181). */
export function chevalAZero(e: EmplacementDeCheval): Record<string, number | boolean> {
    const c = champsDEtat(e);
    return { [c.perdus]: 0, [c.perdusDuRound]: 0, [c.round]: 0, [c.calme]: false };
}
export const DESTRIER_A_ZERO = chevalAZero('war');

/**
 * **La semaine** d'un cheval (p. 187) : il guérit de CON/5 ; le repos efface aussi la fatigue de la
 * table 10.1 (pas l'épuisement, définitif).
 */
export function semaineDuCheval(etat: EtatDuDestrier): { maj: Record<string, number | string>; rendus: number; texte: string } {
    const c = champsDEtat(etat.emplacement);
    const g = guerisonDuCheval(etat.con);
    const rendus = Math.min(g, etat.perdus);
    const fatigue = etat.etat === 'fatigue';
    return {
        maj: { [c.perdus]: etat.perdus - rendus, ...(fatigue ? { [c.etat]: '' } : {}) },
        rendus,
        texte: `La semaine : ${rendus} point${rendus > 1 ? 's' : ''} rendu${rendus > 1 ? 's' : ''} (guérison ${g}, CON/5, p. 187)${fatigue ? ' ; reposé, il n’est plus fatigué' : ''}.`,
    };
}

/** Cible montée touchée par un projectile : 1 à 4, le cheval ; 5 ou 6, le cavalier (p. 152). */
export function localiserLeProjectile(d6: number): 'cheval' | 'cavalier' {
    return d6 <= 4 ? 'cheval' : 'cavalier';
}
