import type { IssueDePendragon } from '../../dice/systemes/pendragon';

/**
 * **L'écurie de Pendragon** — 02/12/2026, à la demande de David (« commit et fait l'écurie ») ;
 * spécification `documentation/Planning/2026-12-02-ecurie-pendragon.md`, registre § 309.
 * Livre du joueur (PDF = imprimée + 4) : tables 10.1, 10.2 à 10.4 (lues en image), 10.6, p. 180-189.
 *
 * Décisions de David (02/12) : les **cinq chevaux de la fiche** ; leurs caractéristiques **déduites du
 * type** écrit sur leur ligne, le destrier gardant les siennes ; le petit destrier garde la **FOR 10** du
 * livre, signalée.
 */

export interface LigneDeCheval {
    nom: string;
    /** Les mots qui reconnaissent le type écrit sur la fiche (sans accents, en minuscules). */
    mots: string[];
    table: '10.2' | '10.3' | '10.4';
    /** Dégâts normaux et de charge, en d6 ; la charge n'existe que pour les chevaux de combat. */
    normal: number;
    charge: number | null;
    mouvement: number;
    armure: number;
    tai: number;
    dex: number;
    for: number;
    con: number;
    pv: number;
    /** Entraîné au combat : les chevaux de la table 10.2 (p. 180-181). */
    entraine: boolean;
    commentaire: string;
}

const ligne = (nom: string, mots: string, table: LigneDeCheval['table'], v: [number, number | null, number, number, number, number, number, number, number], commentaire = ''): LigneDeCheval => ({
    nom, mots: mots.split(' '), table, normal: v[0], charge: v[1], mouvement: v[2], armure: v[3], tai: v[4], dex: v[5], for: v[6], con: v[7], pv: v[8],
    entraine: table === '10.2', commentaire,
});

/** Les tables 10.2 (combat), 10.3 (monte) et 10.4 (travail), p. 183. */
export const TABLE_DES_CHEVAUX: readonly LigneDeCheval[] = [
    ligne('Hobby', 'hobby', '10.2', [2, 4, 18, 5, 30, 15, 26, 12, 42], 'Reconnaissance, escarmouche'),
    ligne('Destrier, petit', 'destrier petit', '10.2', [3, 5, 15, 4, 32, 13, 10, 12, 44], 'Peut porter une protection matelassée'),
    ligne('Destrier, normal', 'destrier normal', '10.2', [3, 6, 16, 5, 40, 13, 32, 15, 55], 'Peut porter une protection matelassée, un demi gambison ou gambison complet'),
    ligne('Cheval féerique', 'cheval feerique', '10.2', [4, 7, 27, 8, 42, 25, 42, 20, 62], 'Seulement pour les fées'),
    ligne('Genet', 'genet', '10.3', [2, null, 16, 3, 34, 16, 30, 15, 49], 'Va à l’amble'),
    ligne('Roncin, inférieur', 'roncin inferieur', '10.3', [2, null, 14, 3, 26, 11, 22, 16, 42]),
    ligne('Roncin, petit', 'roncin petit', '10.3', [2, null, 15, 4, 30, 12, 26, 18, 48]),
    ligne('Roncin, normal', 'roncin normal', '10.3', [3, null, 16, 4, 36, 12, 32, 18, 54]),
    ligne('Roncin, grand', 'roncin grand', '10.3', [3, null, 16, 5, 40, 10, 36, 18, 58]),
    ligne('Coursier', 'coursier', '10.3', [2, null, 20, 5, 35, 16, 31, 15, 50], 'Va à l’amble'),
    ligne('Poney cambrien, irlandais ou dales', 'poney', '10.3', [2, null, 14, 4, 25, 17, 21, 20, 45], 'Ne ralentit pas dans les collines ou les terrains tourbeux'),
    ligne('Cheval d’attelage', 'cheval attelage', '10.4', [3, null, 14, 3, 33, 10, 33, 12, 45], 'Traction'),
    ligne('Bidet', 'bidet', '10.4', [3, null, 15, 3, 33, 10, 33, 12, 45], 'Monte'),
    ligne('Haridelle', 'haridelle', '10.4', [2, null, 12, 2, 24, 10, 18, 7, 31], 'Usage paysan'),
    ligne('Sommier', 'sommier', '10.4', [3, null, 14, 3, 30, 12, 30, 16, 46], 'Bât'),
    ligne('Sommier, fort', 'sommier fort', '10.4', [4, null, 15, 4, 32, 13, 35, 16, 48], 'Bât'),
    ligne('Haquenée', 'haquenee', '10.4', [3, null, 14, 3, 34, 10, 34, 14, 48], 'Traction'),
    ligne('Âne', 'ane', '10.4', [3, null, 12, 3, 26, 18, 30, 15, 41], 'Bât'),
    ligne('Mule', 'mule', '10.4', [4, null, 16, 6, 32, 17, 38, 25, 57], 'Traction, bât'),
];

/** La FOR 10 du petit destrier (TAI 32) : vraisemblable coquille du livre, gardée et dite (David, 02/12). */
export const FOR_DOUTEUSE = 'FOR 10 : la valeur de la table 10.2, vraisemblablement une coquille du livre ; à corriger à la main au besoin.';

const sansAccents = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const motsDe = (t: string) => new Set(sansAccents(t).split(/[^a-z]+/).filter(m => m.length > 1));

/**
 * Le type écrit sur la fiche → sa ligne : tous les mots d'une ligne présents, la plus précise d'abord ;
 * sinon le premier mot seul, la variante « normal » d'abord (« Roncin » = roncin normal, « Destrier » =
 * destrier normal). `null` si rien ne correspond.
 */
export function typeDeCheval(texte: unknown): LigneDeCheval | null {
    const t = String(texte ?? '').trim();
    if (!t) return null;
    const mots = motsDe(t);
    const complets = TABLE_DES_CHEVAUX.filter(l => l.mots.every(m => mots.has(m))).sort((a, b) => b.mots.length - a.mots.length);
    if (complets.length) return complets[0]!;
    const premiers = TABLE_DES_CHEVAUX.filter(l => mots.has(l.mots[0]!));
    return premiers.find(l => l.mots.includes('normal')) ?? premiers[0] ?? null;
}

/** Les cinq chevaux de la fiche (décision de David, 02/12). */
export type EmplacementDeCheval = 'war' | 'best' | 'squire' | 'other_0' | 'other_1';
export const EMPLACEMENTS: readonly EmplacementDeCheval[] = ['war', 'best', 'squire', 'other_0', 'other_1'];
export const LIBELLES_DES_EMPLACEMENTS: Record<EmplacementDeCheval, string> = {
    war: 'Destrier', best: 'Meilleure monture', squire: 'Cheval de l’écuyer', other_0: 'Autre cheval 1', other_1: 'Autre cheval 2',
};

/** La monture du jour, retenue sur la fiche du cavalier. */
export const MONTURE_DU_JOUR = 'ecurie_monture';

/** Les champs simples de l'état d'un cheval : le destrier garde ceux du § 308. */
export function champsDEtat(e: EmplacementDeCheval) {
    const p = e === 'war' ? 'destrier' : `ecurie_${e}`;
    return {
        perdus: e === 'war' ? 'destrier_pv_perdus' : `${p}_perdus`,
        perdusDuRound: `${p}_perdus_round`,
        round: `${p}_round`,
        calme: `${p}_calme`,
        /** Épuisement (table 10.1) : '', 'fatigue', 'epuise', 'mort'. */
        etat: `${p}_etat`,
        /** Pansage (table 10.6) : 0, −5, −10 aux tests d'Équitation, jusqu'au maréchal-ferrant. */
        pansage: `${p}_pansage`,
        // L'élevage (03/12/2026, § 312) : la robe, l'âge, la personnalité (table 10.5), les tours (p. 184-187).
        robe: `${p}_robe`,
        age: `${p}_age`,
        personnalite: `${p}_personnalite`,
        tours: `${p}_tours`,
        // L'armure portée (03/12/2026, table 10.7) : son nom dans la table.
        harnois: `${p}_harnois`,
    };
}

const entier = (v: unknown): number | null => {
    if (v === undefined || v === null || String(v).trim() === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? Math.trunc(n) : null;
};

export interface ChevalDeLaFiche {
    emplacement: EmplacementDeCheval;
    /** Son nom ou son type, sinon le nom de l'emplacement. */
    libelle: string;
    type: LigneDeCheval | null;
    /** La ligne porte un cheval : le destrier a des caractéristiques, les autres un type. */
    present: boolean;
    entraine: boolean;
    pv: number | null;
    con: number | null;
    /** L'armure naturelle plus l'armure portée (table 10.7) : ce qu'arrête un coup porté au cheval. */
    armure: number;
    armureNaturelle: number;
    /** L'armure portée, et l'avertissement quand sa FOR minimum n'est pas atteinte ou pas connue. */
    harnois: ArmureDeCheval | null;
    harnoisTropLourd?: string;
    tai: number | null;
    dex: number | null;
    for: number | null;
    mouvement: number | null;
    /** En d6. */
    degatsNormaux: number;
    degatsCharge: number | null;
    douteux?: string;
}

/** Les dégâts normaux d'un cheval de combat d'après sa charge (table 10.2) : 4D6 → 2D6, 5 ou 6 → 3D6, 7 → 4D6. */
export function normauxDApresLaCharge(charge: number): number {
    return charge <= 0 ? 0 : charge <= 4 ? 2 : charge <= 6 ? 3 : 4;
}

/**
 * **Les armures pour chevaux** (table 10.7, p. 187, lue en image le 03/12/2026) — « fait l'armure des
 * cheveaux ». Le livre se contredit : la règle exige la FOR minimum, mais la table 10.2 dit qu'un destrier
 * normal (FOR 32) peut porter un gambison complet (FOR 34) et qu'un petit destrier (FOR 10) peut porter le
 * matelassage. Décision de David (03/12) : **avertir sans refuser**.
 */
export interface ArmureDeCheval { nom: string; armure: number; forMinimum: number | null; notes: string }
export const ARMURES_DE_CHEVAL: readonly ArmureDeCheval[] = [
    { nom: 'Caparaçon, ouvert', armure: 0, forMinimum: null, notes: 'Décoratif' },
    { nom: 'Caparaçon, demi', armure: 0, forMinimum: null, notes: 'Décoratif' },
    { nom: 'Caparaçon, complet', armure: 0, forMinimum: null, notes: 'Décoratif, protège des intempéries' },
    { nom: 'Matelassage, complet', armure: 1, forMinimum: 30, notes: 'Peut être porté par les destriers petits et plus grands' },
    { nom: 'Gambison, demi', armure: 2, forMinimum: 32, notes: 'Peut être porté par les destriers moyens et plus grands' },
    { nom: 'Gambison, complet', armure: 4, forMinimum: 34, notes: 'Peut être porté par les grands destriers et plus grands' },
];
export const armureNommee = (nom: unknown): ArmureDeCheval | undefined => {
    const n = String(nom ?? '').trim().toLowerCase();
    return ARMURES_DE_CHEVAL.find(a => a.nom.toLowerCase() === n);
};
/** L'avertissement d'une armure trop lourde pour la FOR du cheval, ou portée sans FOR connue ; `undefined` sinon. */
export function avertissementDuHarnois(a: ArmureDeCheval | null, forDuCheval: number | null): string | undefined {
    if (!a || a.forMinimum === null) return undefined;
    if (forDuCheval === null) return `${a.nom} demande FOR ${a.forMinimum} : la FOR du cheval n'est pas connue (p. 187).`;
    if (forDuCheval < a.forMinimum) return `${a.nom} demande FOR ${a.forMinimum}, le cheval n'a que ${forDuCheval} : les chevaux doivent avoir la FOR requise (p. 187) ; à trancher par le meneur.`;
    return undefined;
}

/** Un cheval de la fiche, lu d'abord sur sa ligne, puis complété par son type (décision de David, 02/12). */
export function lireLeCheval(valeurs: Record<string, unknown>, e: EmplacementDeCheval): ChevalDeLaFiche {
    const sans = lireLeChevalNu(valeurs, e);
    const harnois = armureNommee(valeurs[champsDEtat(e).harnois]) ?? null;
    const avertissement = avertissementDuHarnois(harnois, sans.for);
    return { ...sans, armureNaturelle: sans.armure, armure: sans.armure + (harnois?.armure ?? 0), harnois, ...(avertissement ? { harnoisTropLourd: avertissement } : {}) };
}

function lireLeChevalNu(valeurs: Record<string, unknown>, e: EmplacementDeCheval): Omit<ChevalDeLaFiche, 'armureNaturelle' | 'harnois' | 'harnoisTropLourd'> {
    if (e === 'war') {
        const charge = entier(valeurs.horses_war_damage);
        const pv = entier(valeurs.horses_war_hp);
        const tai = entier(valeurs.horses_war_size);
        const present = [pv, tai, charge, entier(valeurs.horses_war_strength)].some(v => v !== null);
        const forc = entier(valeurs.horses_war_strength);
        return {
            emplacement: e, libelle: LIBELLES_DES_EMPLACEMENTS.war, type: null, present, entraine: true,
            pv, con: entier(valeurs.horses_war_constitution), armure: Math.max(0, entier(valeurs.horses_war_armour) ?? 0),
            tai, dex: entier(valeurs.horses_war_dexterity), for: forc, mouvement: entier(valeurs.horses_war_movement),
            degatsNormaux: normauxDApresLaCharge(charge ?? 0), degatsCharge: charge,
            ...(forc === 10 && tai === 32 ? { douteux: FOR_DOUTEUSE } : {}),
        };
    }
    const texte = String(valeurs[`horses_${e}_type`] ?? '').trim();
    const t = typeDeCheval(texte);
    const nom = e === 'best' ? String(valeurs.horses_best_name ?? '').trim() : '';
    return {
        emplacement: e, libelle: nom || texte || LIBELLES_DES_EMPLACEMENTS[e], type: t, present: texte !== '' || nom !== '',
        entraine: t?.entraine ?? false,
        pv: (e === 'best' ? entier(valeurs.horses_best_hp) : null) ?? t?.pv ?? null,
        con: (e === 'best' ? entier(valeurs.horses_best_constitution) : null) ?? t?.con ?? null,
        armure: t?.armure ?? 0, tai: t?.tai ?? null, dex: t?.dex ?? null, for: t?.for ?? null,
        mouvement: entier(valeurs[`horses_${e}_movement`]) ?? t?.mouvement ?? null,
        degatsNormaux: t?.normal ?? 0, degatsCharge: t?.charge ?? null,
        ...(t?.nom === 'Destrier, petit' ? { douteux: FOR_DOUTEUSE } : {}),
    };
}

/** La monture du jour : celle retenue sur la fiche si elle porte un cheval, sinon le destrier. */
export function montureDuJour(valeurs: Record<string, unknown>): EmplacementDeCheval {
    const e = String(valeurs[MONTURE_DU_JOUR] ?? '') as EmplacementDeCheval;
    return EMPLACEMENTS.includes(e) && lireLeCheval(valeurs, e).present ? e : 'war';
}

/** Les caractéristiques d'un type, à écrire sur la ligne du destrier (C6). */
export function caracteristiquesDuDestrier(t: LigneDeCheval): Record<string, number> {
    return {
        horses_war_size: t.tai, horses_war_dexterity: t.dex, horses_war_strength: t.for, horses_war_constitution: t.con,
        horses_war_armour: t.armure, horses_war_movement: t.mouvement, horses_war_hp: t.pv, horses_war_damage: t.charge ?? 0,
    };
}

export type EtatDEpuisement = '' | 'fatigue' | 'epuise' | 'mort';
export const LIBELLES_D_EPUISEMENT: Record<Exclude<EtatDEpuisement, ''>, string> = { fatigue: 'fatigué', epuise: 'épuisé', mort: 'mort' };

/** La table 10.1 : le test de CON du cheval à la fin de l'effort excessif (p. 182). */
export function epuisement(issue: IssueDePendragon): { etat: EtatDEpuisement; texte: string } {
    switch (issue) {
        case 'critique': return { etat: '', texte: 'Pas de problème (table 10.1).' };
        case 'succes': return { etat: 'fatigue', texte: 'Trop fatigué pour continuer, il récupère avec du repos et de la nourriture (table 10.1).' };
        case 'echec': return { etat: 'epuise', texte: 'Épuisé : il ne peut plus galoper ni aller au grand galop, et ne récupérera jamais (table 10.1).' };
        case 'echec-critique': return { etat: 'mort', texte: 'La monture s’effondre, morte (table 10.1).' };
    }
}

/** La table 10.6 : le pansage, un test d'Équitation (p. 187). */
export function pansage(issue: IssueDePendragon): { malus: 0 | -5 | -10; texte: string } {
    switch (issue) {
        case 'critique': return { malus: 0, texte: 'Le cheval est revigoré : il pourra aller à vive allure deux fois plus longtemps (table 10.6).' };
        case 'succes': return { malus: 0, texte: 'Le cheval se comporte normalement (table 10.6).' };
        case 'echec': return { malus: -5, texte: 'Faible ou courbaturé : −5 à tous les tests d’Équitation jusqu’au maréchal-ferrant ; −1 au test de Survie de Monture de la prochaine Phase d’hiver (table 10.6).' };
        case 'echec-critique': return { malus: -10, texte: 'Terriblement faible ou courbaturé : −10 à tous les tests d’Équitation jusqu’au maréchal-ferrant ; −2 au test de Survie de Monture de la prochaine Phase d’hiver (table 10.6).' };
    }
}

/** Le taux de guérison d'un cheval : CON/5, comme pour un humain (p. 187). */
export function guerisonDuCheval(con: number | null): number {
    return Math.max(0, Math.trunc((con ?? 0) / 5));
}
