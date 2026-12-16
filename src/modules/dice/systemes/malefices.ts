import type { RollResult } from '../DiceEngine';
import type { DegreDeReussite } from '../degresDeReussite';

/**
 * **Le jet d'action de Maléfices** — 2026-12-09, demande de David (« tout d'un
 * coup ») après le contrôle du pilote forgé.
 *
 * Livre de base, p. 222-224 : un d20 sous ou égal au **seuil de
 * réussite ajusté** — la capacité (Aptitudes physiques, Habileté, Perception,
 * Culture générale), plus le modificateur de biographie (−3 à +3), plus celui
 * des circonstances (−3 à +3).
 *
 * - un « 1 » est **toujours** une réussite critique, un « 20 » **toujours** un
 *   échec critique ;
 * - une réussite est **particulière** à un tiers du seuil ajusté ou moins,
 *   arrondi à l'inférieur (tableau p. 224 : rien à 5 et moins, 2 de 6 à 8… 6 de
 *   18 à 20) ; il n'y a pas d'échec particulier ;
 * - la **Chance** parmi les lames du Destin change le « 20 » en échec normal ;
 *   la **Mort** change le « 1 » en réussite particulière ; les deux ensemble
 *   s'annulent ;
 * - un **point de Destin** fait relancer un jet raté ou insatisfaisant, une
 *   seule fois par jet.
 *
 * Le moteur générique savait le 1 et le 20 (`critique`, `complication`), mais
 * ni la réussite particulière, ni les deux lames. *Un pilote forgé ne peut pas
 * dire « un tiers du seuil » : c'est du code.*
 */
export interface RegleDeMalefices {
    /**
     * Les champs des lames du Destin (le Grand Jeu de la Connaissance) : on y
     * cherche les noms « Chance » et « Mort ».
     */
    lames?: string[];
    /** Le champ des points de Destin, que la relance dépense. */
    destin?: string;
    /** Le modificateur de biographie, réglé au jet en plus de celui des circonstances. */
    biographie?: { min: number; max: number };
    /**
     * Le champ de la Constitution courante et celui des Aptitudes physiques :
     * sous une Constitution de 9, les Aptitudes physiques baissent (p. 230).
     * Pilote 2.1.0, 09/12 (« oui aux deux », David).
     */
    constitution?: string;
    aptitudesPhysiques?: string;
    /**
     * La confrontation et le Grand Art (`grandJeuDeMalefices.ts`, pilote 2.2.0, 09/12) :
     * les champs de la Spiritualité, de la Rationalité, de la lame secrète, du Fluide et
     * des deux modificateurs de pratique, et le dossier des images du paquet.
     */
    spiritualite?: string;
    rationalite?: string;
    lameSecrete?: string;
    fluide?: string;
    mpmb?: string;
    mpmn?: string;
    grandJeu?: string;
    /**
     * L'affrontement (p. 225-227) : l'attaque au contact se jette sous la moyenne des
     * Aptitudes physiques et de l'Habileté ; ce champ nomme l'Habileté.
     */
    habilete?: string;
}

export type IssueDeMalefices = 'critique' | 'particuliere' | 'reussite' | 'echec' | 'echec-critique';

/** Les deux lames qui changent le 1 et le 20 (p. 136, 224). */
export interface LamesDuJet {
    chance: boolean;
    mort: boolean;
}

export interface TestDeMalefices {
    de: number;
    seuil: number;
    /** La valeur à faire pour une réussite particulière ; `null` sous un seuil de 6. */
    seuilParticulier: number | null;
    issue: IssueDeMalefices;
    lames: LamesDuJet;
    /** Ce que les lames ont changé, pour le dire. */
    changePar?: 'chance' | 'mort';
    /** Le jet a été relancé par un point de Destin : il ne peut plus l'être. */
    relance?: boolean;
    /** Le jet d'un affrontement (p. 225-227) : une attaque ou une défense. */
    affrontement?: ModeDAffrontement;
}

/**
 * **L'affrontement** (p. 225-227, M8, 09/12) — « aucun » : une action simple.
 * - `contact` : mains nues ou arme blanche, sous la moyenne des Aptitudes physiques et de
 *   l'Habileté arrondie à l'inférieur ;
 * - `distance` : sous l'Habileté seule, la portée dans le modificateur du panneau ;
 * - `defense` : parer ou esquiver, sous l'Habileté corrigée selon celle de l'attaquant ; ce
 *   jet se fait **avant** l'attaque, et il n'y a pas de réussite particulière.
 */
export type ModeDAffrontement = 'aucun' | 'contact' | 'distance' | 'defense';

/** Ce qu'a donné la défense de la cible, à reporter sur l'attaque (p. 226). */
export type IssueDeLaDefense = 'aucune' | 'reussie' | 'critique' | 'echec-critique';

export const EFFET_DE_LA_DEFENSE: Record<IssueDeLaDefense, number> = {
    aucune: 0, reussie: -3, critique: -6, 'echec-critique': 3,
};

export const LIBELLES_DE_LA_DEFENSE: Record<IssueDeLaDefense, string> = {
    aucune: 'Pas de défense', reussie: 'Défense réussie (−3)', critique: 'Défense critique (−6)', 'echec-critique': 'Échec critique de la défense (+3)',
};

export interface Affrontement {
    mode: ModeDAffrontement;
    /** Pour une défense : l'Habileté de l'attaquant. */
    habileteAdverse: number;
    /** Pour une attaque : ce qu'a donné la défense de la cible. */
    defenseAdverse: IssueDeLaDefense;
}

export const SANS_AFFRONTEMENT: Affrontement = { mode: 'aucun', habileteAdverse: 10, defenseAdverse: 'aucune' };

/** Le modificateur du jet de défense selon l'Habileté de l'attaquant (tableau p. 226). */
export function modificateurDefensif(habileteDeLAttaquant: number): number {
    const h = Math.trunc(habileteDeLAttaquant);
    if (h <= 5) return 3;
    if (h <= 7) return 2;
    if (h <= 9) return 1;
    if (h === 10) return 0;
    if (h <= 12) return -1;
    if (h <= 14) return -2;
    return -3;
}

/** Ce qu'une défense fait à l'attaque adverse, d'après l'issue de son jet (p. 226). */
export function issueDeLaDefense(issue: IssueDeMalefices): IssueDeLaDefense {
    if (issue === 'critique') return 'critique';
    if (issue === 'echec-critique') return 'echec-critique';
    return issue === 'echec' ? 'aucune' : 'reussie';
}

/**
 * La capacité d'une attaque au contact : la moyenne des Aptitudes physiques (baissées par
 * la Constitution, p. 230) et de l'Habileté, arrondie à l'inférieur (p. 226). `undefined`
 * si la règle ne nomme pas les deux champs.
 */
export function capaciteDeContact(regle: RegleDeMalefices | undefined, valeurs: Record<string, unknown>): number | undefined {
    if (!regle?.aptitudesPhysiques || !regle.habilete) return undefined;
    const ap = Number(valeurs[regle.aptitudesPhysiques]) || 0;
    const effectives = regle.constitution ? aptitudesPhysiquesEffectives(ap, valeurs[regle.constitution]) : ap;
    return Math.floor((effectives + (Number(valeurs[regle.habilete]) || 0)) / 2);
}

/**
 * Le seuil ajusté du jet, affrontement compris.
 * - `capacite` : la capacité composée, déjà baissée par la Constitution s'il le faut ;
 * - `modificateurs` : ce que le panneau ajoute (circonstances, difficulté, portée) ;
 * - au contact, la capacité devient la moyenne des Aptitudes physiques et de l'Habileté.
 */
export function seuilDeMalefices(p: {
    capacite: number;
    modificateurs: number;
    biographie: number;
    affrontement: Affrontement;
    contact?: number;
}): number {
    const a = p.affrontement;
    const base = a.mode === 'contact' && p.contact !== undefined ? p.contact : p.capacite;
    const defense = a.mode === 'contact' || a.mode === 'distance' ? EFFET_DE_LA_DEFENSE[a.defenseAdverse] : 0;
    const defensif = a.mode === 'defense' ? modificateurDefensif(a.habileteAdverse) : 0;
    return base + p.modificateurs + p.biographie + defense + defensif;
}

export interface JetDeMalefices extends RollResult {
    malefices: TestDeMalefices;
}

export const LIBELLES_DE_MALEFICES: Record<IssueDeMalefices, string> = {
    critique: 'Réussite critique',
    particuliere: 'Réussite particulière',
    reussite: 'Réussite',
    echec: 'Échec',
    'echec-critique': 'Échec critique',
};

/** L'échelle commune : la critique en haut, l'échec critique en bas. */
const DEGRES: Record<IssueDeMalefices, DegreDeReussite> = {
    critique: 'reussite-particuliere',
    particuliere: 'reussite-significative',
    reussite: 'reussite-normale',
    echec: 'echec-normal',
    'echec-critique': 'echec-total',
};

/**
 * La valeur sous laquelle (ou à laquelle) la réussite est particulière : le
 * seuil ajusté divisé par trois, arrondi à l'inférieur (p. 224). Sous 6, il
 * n'y en a pas — seul le « 1 », critique. Au-delà de 20, le tableau du livre
 * s'arrête ; on prolonge la même division.
 */
export function seuilDeReussiteParticuliere(seuil: number): number | null {
    return seuil >= 6 ? Math.floor(seuil / 3) : null;
}

const sansAccents = (texte: unknown) =>
    String(texte ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Le nom de la lame, en tête de la case : la fiche de PJ (et le pilote 2.1.0)
 * n'a qu'une case par lame, « Lame du Destin N et orientation » — « XIII. La
 * Mort — peur du noir ». On écarte un numéro (romain ou arabe) et l'article ;
 * ce qui suit est la lame. L'orientation peut parler de la mort (« La Lune —
 * hantée par la mort de sa sœur ») sans que le personnage ait tiré la Mort.
 */
export function nomDeLaLame(texte: unknown): string {
    return sansAccents(texte).trim()
        .replace(/^lame\s+(?:du\s+destin\s+)?(?:n[°o]\s*)?/, '')
        .replace(/^(?:[ivxlc]+|\d+)\s*[.\-–—:)]?\s+/, '')
        .replace(/^(?:la|le|les)\s+|^l['’]\s*/, '');
}

/** La Chance et la Mort, lues en tête des lames du Destin de la fiche. */
export function lamesDeLaFiche(regle: RegleDeMalefices | undefined, valeurs: Record<string, unknown>): LamesDuJet {
    const noms = (regle?.lames ?? []).map(champ => nomDeLaLame(valeurs[champ]));
    return {
        chance: noms.some(nom => /^chance\b/.test(nom)),
        mort: noms.some(nom => /^mort\b/.test(nom)),
    };
}

/**
 * **Les Aptitudes physiques baissent avec la Constitution** (p. 230) : −1 à 8,
 * −2 à 7… −8 à 1. Rien de 9 à 20. Rien non plus sous 1 : à 0 le personnage est
 * dans le coma, à −1 il est mort (p. 131) — il ne lance plus ; et une
 * Constitution vide ou illisible ne doit pas coûter la baisse entière.
 */
export function malusDesAptitudesPhysiques(constitution: unknown): number {
    if (constitution === '' || constitution === null || constitution === undefined) return 0;
    const c = Math.floor(Number(constitution));
    if (!Number.isFinite(c) || c < 1 || c > 8) return 0;
    return 9 - c;
}

/** Les Aptitudes physiques telles que la Constitution les laisse, jamais sous zéro. */
export function aptitudesPhysiquesEffectives(base: number, constitution: unknown): number {
    return Math.max(0, base - malusDesAptitudesPhysiques(constitution));
}

/**
 * Ce que la Constitution retire au seuil d'un jet sur le champ `champ` : rien
 * si ce n'est pas celui des Aptitudes physiques. Jamais plus que la valeur du
 * champ (les Aptitudes ne descendent pas sous zéro).
 */
export function baisseDuSeuilParLaConstitution(
    regle: RegleDeMalefices | undefined,
    champ: string | undefined,
    valeurs: Record<string, unknown>,
): number {
    if (!regle?.aptitudesPhysiques || !regle.constitution || !champ || champ !== regle.aptitudesPhysiques) return 0;
    const base = Number(valeurs[champ]) || 0;
    return base - aptitudesPhysiquesEffectives(base, valeurs[regle.constitution]);
}

/**
 * Juge un d20 contre le seuil ajusté, avec les lames du personnage. Une défense n'a pas
 * de réussite particulière (p. 226) : elle s'arrête à la réussite, ou au critique.
 */
export function jugerMalefices(de: number, seuil: number, lames: LamesDuJet, affrontement?: ModeDAffrontement): TestDeMalefices {
    const enDefense = affrontement === 'defense';
    const seuilParticulier = enDefense ? null : seuilDeReussiteParticuliere(seuil);
    // Les deux lames ensemble annulent leurs effets (p. 224).
    const chance = lames.chance && !lames.mort;
    const mort = lames.mort && !lames.chance;
    let issue: IssueDeMalefices;
    let changePar: TestDeMalefices['changePar'];
    if (de === 1) {
        issue = mort ? (enDefense ? 'reussite' : 'particuliere') : 'critique';
        if (mort) changePar = 'mort';
    } else if (de === 20) {
        issue = chance ? 'echec' : 'echec-critique';
        if (chance) changePar = 'chance';
    } else if (de <= seuil) {
        issue = seuilParticulier !== null && de <= seuilParticulier ? 'particuliere' : 'reussite';
    } else {
        issue = 'echec';
    }
    return {
        de, seuil, seuilParticulier, issue, lames, ...(changePar ? { changePar } : {}),
        ...(affrontement && affrontement !== 'aucun' ? { affrontement } : {}),
    };
}

/** Le jet, dit comme le moteur le dit — avec le degré commun et les mots du livre. */
export function resultatDeMalefices(test: TestDeMalefices): JetDeMalefices {
    const reussi = test.issue === 'critique' || test.issue === 'particuliere' || test.issue === 'reussite';
    const lame = test.changePar === 'chance' ? ' (la Chance)' : test.changePar === 'mort' ? ' (la Mort)' : '';
    return {
        total: test.de,
        rolls: [{ val: test.de, sides: 20, isCritMin: test.de === 1, isCritMax: test.de === 20 }],
        modifier: 0,
        successes: reussi ? 1 : 0,
        // `fails` compte les « fléaux » (les 1 d'une réserve), que le panneau affiche :
        // un échec n'en est pas un (16/12, « 1 fléau » s'écrivait sous chaque échec).
        fails: 0,
        tagSuccess: reussi,
        degre: DEGRES[test.issue],
        libelleDuDegre: LIBELLES_DE_MALEFICES[test.issue] + lame,
        totalDisplay: `${test.de} sur ${test.seuil}${test.seuilParticulier !== null ? ` (particulière à ${test.seuilParticulier})` : ''}`,
        malefices: test,
    };
}

/** Lance le d20 et le juge. */
export function lancerMalefices(seuil: number, de: () => number, lames: LamesDuJet, affrontement?: ModeDAffrontement): JetDeMalefices {
    return resultatDeMalefices(jugerMalefices(de(), seuil, lames, affrontement));
}

/** Ce qu'il faut pour relancer : un jet pas encore relancé, et un point de Destin. */
export function relancePossible(test: TestDeMalefices | undefined, pointsDeDestin: number): boolean {
    return !!test && !test.relance && pointsDeDestin >= 1;
}

/** Relance le même jet, en dépensant un point de Destin (p. 224) ; il ne pourra plus l'être. */
export function relancerMalefices(test: TestDeMalefices, de: () => number): JetDeMalefices {
    return resultatDeMalefices({ ...jugerMalefices(de(), test.seuil, test.lames, test.affrontement), relance: true });
}
