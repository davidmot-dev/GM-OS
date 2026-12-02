/**
 * **Les points de vie du destrier** — 02/12/2026, à la demande de David (« passe aux actions à distance
 * et les points de vie du destrier »). Livre du joueur p. 150, 152, 181.
 *
 * - À la fin d'un tour où le cheval a perdu **5 points ou plus**, ses blessures se vérifient comme pour
 *   un humain ; au tour suivant, son cavalier teste l'Équitation **à −(points perdus pendant ce combat)**.
 * - Un cheval de guerre **se calme** sur un succès ou un critique de ce test, jusqu'à sa prochaine blessure.
 *
 * Le suivi vit sur la fiche du cavalier, en **champs simples** hors de la fiche HTML (choix annoncé à David
 * le 02/12) : les points perdus, ceux du round en cours et son numéro, le cheval calmé. Le total reste le
 * « Destrier — Points de vie » de la fiche. Les points perdus ne s'effacent qu'à la main.
 */

export const DESTRIER_PERDUS = 'destrier_pv_perdus';
export const DESTRIER_PERDUS_DU_ROUND = 'destrier_perdus_round';
export const DESTRIER_ROUND = 'destrier_round';
export const DESTRIER_CALME = 'destrier_calme';

const entier = (v: unknown): number | null => {
    if (v === undefined || v === null || String(v).trim() === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? Math.trunc(n) : null;
};

export interface EtatDuDestrier {
    /** Le total de la fiche ; `null` quand elle ne le porte pas. */
    pv: number | null;
    con: number | null;
    armure: number;
    perdus: number;
    perdusDuRound: number;
    round: number | null;
    calme: boolean;
}

export function lireLeDestrier(valeurs: Record<string, unknown>): EtatDuDestrier {
    return {
        pv: entier(valeurs.horses_war_hp),
        con: entier(valeurs.horses_war_constitution),
        armure: Math.max(0, entier(valeurs.horses_war_armour) ?? 0),
        perdus: Math.max(0, entier(valeurs[DESTRIER_PERDUS]) ?? 0),
        perdusDuRound: Math.max(0, entier(valeurs[DESTRIER_PERDUS_DU_ROUND]) ?? 0),
        round: entier(valeurs[DESTRIER_ROUND]),
        calme: valeurs[DESTRIER_CALME] === true || valeurs[DESTRIER_CALME] === 'true',
    };
}

/** Un destrier suivi : sa fiche a un total, ou il a déjà perdu des points. */
export function destrierSuivi(valeurs: Record<string, unknown>): boolean {
    const e = lireLeDestrier(valeurs);
    return e.pv !== null || e.perdus > 0;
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

/** Le destrier perd `points` (armure déjà retirée) au round `round` (p. 181). */
export function blesserLeDestrier(etat: EtatDuDestrier, points: number, round: number): BlessureDuDestrier {
    const p = Math.max(0, Math.trunc(points));
    const perdus = etat.perdus + p;
    const perdusDuRound = (etat.round === round ? etat.perdusDuRound : 0) + p;
    const restants = etat.pv !== null ? etat.pv - perdus : null;
    const aControler = perdusDuRound >= 5;
    const majeure = etat.con !== null && p >= etat.con;
    const mortelle = etat.pv !== null && p >= etat.pv;
    const mort = restants !== null && restants <= 0;
    const morceaux = [
        `Le destrier perd ${p} point${p > 1 ? 's' : ''} (${perdus} pendant ce combat${restants !== null ? `, ${restants} restants sur ${etat.pv}` : ''}).`,
        mort ? 'Il s’effondre, mort ou mourant.' : '',
        !mort && mortelle ? 'Une blessure mortelle (au moins ses points de vie).' : '',
        !mort && !mortelle && majeure ? `Une blessure majeure (au moins sa CON, ${etat.con}) : il tombe, comme un humain (p. 190).` : '',
        !mort && aControler ? `${perdusDuRound} points ce round : ses blessures se vérifient, et au début du tour suivant son cavalier teste l’Équitation à −${perdus} ; un cheval de guerre se calme sur un succès (p. 181).` : '',
    ].filter(Boolean);
    return {
        maj: { [DESTRIER_PERDUS]: perdus, [DESTRIER_PERDUS_DU_ROUND]: perdusDuRound, [DESTRIER_ROUND]: round, ...(p > 0 ? { [DESTRIER_CALME]: false } : {}) },
        restants, aControler, majeure, mortelle, mort, texte: morceaux.join(' '),
    };
}

/** Le cheval soigné, ou le combat fini : tout revient à zéro (à la main, p. 181). */
export const DESTRIER_A_ZERO: Record<string, number | boolean> = {
    [DESTRIER_PERDUS]: 0, [DESTRIER_PERDUS_DU_ROUND]: 0, [DESTRIER_ROUND]: 0, [DESTRIER_CALME]: false,
};

/** Cible montée touchée par un projectile : 1 à 4, le cheval ; 5 ou 6, le cavalier (p. 152). */
export function localiserLeProjectile(d6: number): 'cheval' | 'cavalier' {
    return d6 <= 4 ? 'cheval' : 'cavalier';
}
