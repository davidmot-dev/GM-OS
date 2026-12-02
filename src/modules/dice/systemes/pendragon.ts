import type { RollResult } from '../DiceEngine';
import type { DegreDeReussite } from '../degresDeReussite';

/**
 * **Le test de Pendragon** — 2026-12-02, à la demande de David (« finir le pilote »).
 *
 * Livre du joueur, chapitre 2 (p. 28 à 31 imprimées ; PDF = imprimée + 4). Un d20, au vu de
 * tous, contre la valeur **modifiée** de l'Attribut, « comme au Blackjack » : le plus haut
 * sans dépasser.
 *
 * - **Succès critique** : le dé ÉGALE la valeur modifiée — Charge 17, un 17 ; Vigilance
 *   10 + 5, un 15 (p. 28, 31). Un 1 n'a rien de particulier.
 * - **Échec critique** : un 20, sauf si la valeur atteint 20 (alors critique) (p. 28).
 * - **Bonus de critique** : au-delà de 20, l'excédent s'ajoute au dé ; Épée 20 (+4) fait
 *   critique sur 16 et plus, et ne connaît plus l'échec critique (p. 31).
 * - **Valeurs négatives** : à zéro ou moins, l'échec est automatique, mais on lance : chaque
 *   point sous zéro élargit l'échec critique — Danse 8 à −10, échec critique sur 18-20 (p. 30).
 * - **Caractéristique** : critique et échec critique n'y ont aucun effet propre, et on ne
 *   coche pas (p. 28). Le critique compte encore en opposition — seul un critique enfonce la
 *   porte de 15 avec FOR 15 (p. 29) ; on garde donc l'issue, on n'en dit que la portée.
 *
 * Le pilote générique forgé lançait un « d20 sous ou égal » : le moteur y lisait une
 * Sauvegarde, écrivait « réussite critique » sur chaque 1 et ne voyait aucun critique sur la
 * valeur exacte — le piège de Symbaroum (registre, 23/10), en pire.
 */

/** Ce que le pilote déclare pour Pendragon, sous `jet.pendragon`. */
export interface RegleDePendragon {
    /**
     * Les champs des caractéristiques (TAI, DEX, FOR, CON, APP) : leur test ne coche rien et
     * leur critique n'a pas d'effet propre (p. 28).
     */
    caracteristiques?: string[];
    /**
     * **La case d'expérience de chaque Attribut** (2.2.0, 02/12/2026, « passe à la case d'expérience ») :
     * champ de l'Attribut → champ de sa case. Un critique la coche d'office (p. 28, 32).
     */
    experience?: Record<string, string>;
    /** Les passions (Honneur compris) : un **succès** les coche aussi (table 4.2, p. 76). */
    passions?: string[];
    /** Trait → trait opposé : un échec critique coche le trait opposé (p. 63). */
    opposes?: Record<string, string>;
    /** Le champ de la Gloire, pour le test de Gloire : Gloire / 1000, arrondie (p. 34). */
    gloire?: string;
}

export type IssueDePendragon = 'critique' | 'succes' | 'echec' | 'echec-critique';
export type IssueOpposee = 'victoire' | 'succes-partiel' | 'egalite' | 'defaite' | 'echec-mutuel';

export const LIBELLES_DE_PENDRAGON: Record<IssueDePendragon, string> = {
    critique: 'Succès critique',
    succes: 'Succès',
    echec: 'Échec',
    'echec-critique': 'Échec critique',
};

/** Les cinq issues d'un test opposé (p. 28-29), vues du côté de celui qui lance. */
export const LIBELLES_OPPOSES: Record<IssueOpposee, string> = {
    victoire: 'Victoire',
    'succes-partiel': 'Succès partiel',
    egalite: 'Égalité',
    defaite: 'Défaite',
    'echec-mutuel': 'Échec mutuel',
};

export interface TestDePendragon {
    /** Le d20 tel qu'il est tombé. */
    de: number;
    /** La valeur modifiée de l'Attribut, telle quelle (peut dépasser 20 ou passer sous zéro). */
    valeur: number;
    /** Ce contre quoi le dé se compare : entre 0 et 20. */
    valeurEffective: number;
    /** L'excédent au-delà de 20, ajouté au dé (p. 31). */
    bonusDeCritique: number;
    /** Le dé plus le bonus de critique : ce qui se compare en opposition. */
    resultat: number;
    issue: IssueDePendragon;
    /** Le plus petit dé qui fait un échec critique ; `null` quand il n'y en a plus (valeur ≥ 20). */
    echecCritiqueDes: number | null;
    /** Le test portait sur une caractéristique : ni effet critique, ni croix (p. 28). */
    caracteristique: boolean;
    /** Le critique coche d'office la case de l'Attribut (p. 28) ; jamais sur une caractéristique. */
    croixDExperience: boolean;
}

/** Arrondi du livre : 0,5 et plus au supérieur (p. 30, « Arrondir »). */
function arrondi(n: number): number {
    return Math.floor(n + 0.5);
}

/** Juge un d20 contre la valeur modifiée d'un Attribut (p. 28-31). */
export function jugerPendragon(de: number, valeur: number, options: { caracteristique?: boolean } = {}): TestDePendragon {
    const v = Number.isFinite(valeur) ? arrondi(valeur) : 0;
    const caracteristique = !!options.caracteristique;
    const bonusDeCritique = Math.max(0, v - 20);
    const valeurEffective = Math.min(20, Math.max(0, v));
    const resultat = de + bonusDeCritique;
    // Sous zéro, chaque point élargit l'échec critique (p. 30) ; à 20 et plus, il disparaît (p. 31).
    const echecCritiqueDes = v >= 20 ? null : 20 + Math.min(0, v);
    let issue: IssueDePendragon;
    if (v <= 0) issue = echecCritiqueDes !== null && de >= echecCritiqueDes ? 'echec-critique' : 'echec';
    else if (bonusDeCritique > 0) issue = resultat >= 20 ? 'critique' : 'succes';
    else if (de === v) issue = 'critique';
    else if (de < v) issue = 'succes';
    else issue = echecCritiqueDes !== null && de >= echecCritiqueDes ? 'echec-critique' : 'echec';
    return {
        de, valeur: v, valeurEffective, bonusDeCritique, resultat, issue, echecCritiqueDes, caracteristique,
        croixDExperience: issue === 'critique' && !caracteristique,
    };
}

const reussi = (t: Pick<TestDePendragon, 'issue'>) => t.issue === 'critique' || t.issue === 'succes';

/**
 * L'issue d'un test opposé, du côté de `a` (p. 28-29) : il faut réussir ET dépasser le
 * résultat adverse ; tout critique bat un succès normal, deux critiques font égalité quel
 * que soit le chiffre ; deux échecs, rien ne se passe.
 */
export function opposerPendragon(a: Pick<TestDePendragon, 'issue' | 'resultat'>, b: Pick<TestDePendragon, 'issue' | 'resultat'>): IssueOpposee {
    const okA = reussi(a), okB = reussi(b);
    if (!okA && !okB) return 'echec-mutuel';
    if (okA && !okB) return 'victoire';
    if (!okA && okB) return 'defaite';
    const critA = a.issue === 'critique', critB = b.issue === 'critique';
    if (critA && critB) return 'egalite';
    if (critA) return 'victoire';
    if (critB) return 'succes-partiel';
    if (a.resultat === b.resultat) return 'egalite';
    return a.resultat > b.resultat ? 'victoire' : 'succes-partiel';
}

/**
 * **L'opposition fixe** (p. 29) : une résistance passive — la porte de 15 — se traite comme
 * un adversaire qui aurait réussi avec ce résultat. FOR 15 ou moins ne l'enfonce que sur un
 * critique.
 */
export function contreUneValeurFixe(a: Pick<TestDePendragon, 'issue' | 'resultat'>, valeurFixe: number): IssueOpposee {
    return opposerPendragon(a, { issue: 'succes', resultat: arrondi(valeurFixe) });
}

/**
 * **Règle optionnelle** (p. 31) : deux bonus de critique opposés se réduisent du plus petit —
 * Épée 20 (+3) contre 20 (+5) devient 20 contre 20 (+2). Sans effet si l'un n'en a pas.
 */
export function reduireLesBonusOpposes(valeurA: number, valeurB: number): [number, number] {
    const reduction = Math.min(valeurA - 20, valeurB - 20);
    return reduction > 0 ? [valeurA - reduction, valeurB - reduction] : [valeurA, valeurB];
}

/** « Épée 20 (+4) » : la notation du livre pour une valeur au-delà de 20 (p. 31). */
export function notationDeLaValeur(valeur: number): string {
    const v = arrondi(valeur);
    return v > 20 ? `20 (+${v - 20})` : `${Math.max(0, v)}`;
}

/** Ce que vaut un test sur cette valeur, dit avant de lancer (p. 28-31). */
export function zonesDuTest(valeur: number): string {
    if (valeur <= 0) return `Échec automatique ; échec critique sur ${20 + valeur >= 20 ? '20' : `${Math.max(1, 20 + valeur)}–20`} (p. 30).`;
    if (valeur >= 20) {
        const bonus = valeur - 20;
        return bonus > 0
            ? `${notationDeLaValeur(valeur)} : succès sur tout dé, critique sur ${20 - bonus} et plus, plus d’échec critique (p. 31).`
            : 'Succès sur tout dé, critique sur 20, plus d’échec critique (p. 28).';
    }
    const succes = valeur > 1 ? `Succès sur 1–${valeur - 1}, critique` : 'Critique';
    return `${succes} sur ${valeur}, échec critique sur 20 (p. 28).`;
}

/** Le degré de l'échelle commune : critique et échec critique d'une caractéristique sont ordinaires (p. 28). */
function degreDe(t: TestDePendragon): DegreDeReussite {
    switch (t.issue) {
        case 'critique': return t.caracteristique ? 'reussite-normale' : 'reussite-particuliere';
        case 'succes': return 'reussite-normale';
        case 'echec': return 'echec-normal';
        case 'echec-critique': return t.caracteristique ? 'echec-normal' : 'echec-total';
    }
}

export interface OppositionDePendragon {
    /**
     * `fixe` : une résistance passive ; `adversaire` : un second d20 contre sa valeur ; `interieur` : un
     * second d20 contre une passion ou un trait du même personnage (conflit intérieur, p. 65, 77).
     */
    genre: 'fixe' | 'adversaire' | 'interieur';
    /** L'Attribut du conflit intérieur, tel que la fiche le nomme. */
    libelle?: string;
    /** Les actions de combat retenues, après annulation de l'outrance par la défense (p. 138). */
    actions?: { personnage: ActionDePendragon; adversaire: ActionDePendragon };
    /** Qui était à cheval à ce jet (p. 147-150) : le tour en tire la Chute contrôlée et Piétiner. */
    montures?: MonturesDuTour;
    /** Le personnage plante sa lance à deux mains (p. 142). */
    lanceADeuxMains?: boolean;
    valeur: number;
    /** Le test de l'adversaire, quand il a lancé. */
    adverse?: TestDePendragon;
    issue: IssueOpposee;
}

export interface JetDePendragon extends RollResult {
    pendragon: TestDePendragon & { opposition?: OppositionDePendragon; controleDeMonture?: boolean; tir?: { volee: boolean }; zigzag?: boolean };
}

/** Ce que le panneau règle avant de lancer. */
export interface ChoixDePendragon {
    opposition: 'aucune' | 'fixe' | 'adversaire' | 'interieur';
    /** Les actions de combat déclarées, contre un adversaire (p. 137-143). */
    action?: ActionDePendragon;
    actionAdverse?: ActionDePendragon;
    /** Percuter de loin ou au bouclier, saisir à une main (p. 145-146). */
    rixe?: OptionsDeRixe;
    /** Qui est à cheval : la limite d'Équitation et l'avantage de hauteur (p. 147, 149). */
    montures?: MonturesDuTour;
    /** Planter sa lance tenue à deux mains : +2D6 aux dégâts, sans bouclier (p. 142). */
    lanceADeuxMains?: boolean;
    /**
     * **Contrôler sa monture** (p. 139, 181) : un test d'Équitation sans opposition, −5 pour une monture
     * non entraînée au combat, moins les points de vie que le cheval a perdus.
     */
    controlerSaMonture?: boolean;
    montureNonEntrainee?: boolean;
    pointsPerdusDuCheval?: number;
    /** **Attaquer à distance** (p. 151-152) : un test d'arme de jet sans opposition, et ses modificateurs. */
    tirADistance?: boolean;
    tir?: OptionsDeTir;
    /** **Se mouvoir en zigzag** (p. 143) : un test de Mouvement sans opposition, +5 sans armure. */
    zigzag?: boolean;
    sansArmure?: boolean;
    /** Le trait dirigé ou l'Obsession dont la cible est en jeu : le rang de sa ligne sur la fiche (p. 71). */
    faceA?: number;
    /** Le conflit intérieur : l'autre Attribut du personnage, et son nom pour le journal (p. 77). */
    champInterieur?: string;
    libelleInterieur?: string;
    /** La valeur fixe, ou la valeur modifiée de l'Attribut adverse. */
    valeurAdverse: number;
    /** Règle optionnelle p. 31, contre un adversaire qui a lui aussi un bonus de critique. */
    reduireLesBonus: boolean;
    /** Le test de Gloire (p. 34) : contre Gloire / 1000, sans Attribut ni case d'expérience. */
    testDeGloire: boolean;
}

export const CHOIX_DE_PENDRAGON: ChoixDePendragon = { opposition: 'aucune', valeurAdverse: 10, reduireLesBonus: false, testDeGloire: false };

/**
 * **Les actions de combat** — 02/12/2026, à la demande de David (« passe aux actions de combat »).
 * Livre du joueur, p. 137-143. Chaque combattant en déclare une au début du tour.
 */
export type ActionDePendragon = 'attaquer' | 'outrance' | 'defendre' | 'esquiver' | 'desengager' | 'desarmer' | 'retenir' | 'charge'
    // La rixe avancée (02/12/2026, « passe à la rixe avancée » ; p. 144-147).
    | 'mainsNues' | 'percuter' | 'saisir' | 'liberer'
    // Les chevaux (02/12/2026, « passe aux chevaux » ; p. 141).
    | 'pietiner'
    // 02/12/2026, « passe à Planter sa lance et Harponner » (p. 141-142).
    | 'planter' | 'harponner';

export const LIBELLES_DES_ACTIONS: Record<ActionDePendragon, string> = {
    attaquer: 'Attaquer',
    outrance: 'Attaquer à outrance',
    defendre: 'Se défendre',
    esquiver: 'Esquiver',
    desengager: 'Se désengager',
    desarmer: 'Désarmer',
    retenir: 'Retenir ses coups',
    charge: 'Charge montée',
    mainsNues: 'Attaquer à mains nues (Rixe)',
    percuter: 'Percuter (Rixe)',
    saisir: 'Saisir (Rixe)',
    liberer: 'Se libérer (Rixe)',
    pietiner: 'Piétiner (Équitation)',
    planter: 'Planter sa lance (Lance)',
    harponner: 'Harponner',
};

/** Le champ de la compétence Lance sur la fiche. */
export const CHAMP_DE_LANCE = 'skills_spear_value';

/** Les actions qui se lancent avec la Lance : Planter sa lance (p. 142). */
export const ACTIONS_A_LA_LANCE: readonly ActionDePendragon[] = ['planter'];

/**
 * **Le tir à distance** — 02/12/2026, à la demande de David (« passe aux actions à distance »). Livre du
 * joueur p. 151-153 et table 9.4 (p. 176).
 */
export interface OptionsDeTir {
    /** Courte 0, moyenne −5, longue −10 (p. 152). */
    portee?: 'courte' | 'moyenne' | 'longue';
    /** Le bouclier d'une cible qui se sait visée : petit 0, moyen −5, grand −10 (p. 152, table 9.4). */
    bouclier?: 0 | -5 | -10;
    /** Couvert léger −5, moyen −10, important −15 (p. 152). */
    couvert?: 0 | -5 | -10 | -15;
    /** Brise 0, vent intermittent −5, vent fort −10 ; sans effet sur une arme lancée (p. 152). */
    vent?: 0 | -5 | -10;
    armeLancee?: boolean;
    /** Une cible immobile réduit de 5 les pénalités de distance (p. 152). */
    immobile?: boolean;
    surprise?: boolean;
    /** La cible zigzague : −5 sur son succès, −10 sur son critique (p. 143). */
    zigzag?: 0 | -5 | -10;
    /** Tirer une volée : deux tirs, chacun à la moitié de la compétence (p. 151). */
    volee?: boolean;
}

/** Ce que le tir ajoute à la compétence (p. 152-153). */
export function modificateurDuTir(o: OptionsDeTir | undefined): number {
    if (!o) return 0;
    const distance = o.portee === 'longue' ? -10 : o.portee === 'moyenne' ? -5 : 0;
    const portee = o.immobile ? Math.min(0, distance + 5) : distance;
    return portee + (o.bouclier ?? 0) + (o.couvert ?? 0) + (o.armeLancee ? 0 : o.vent ?? 0) + (o.zigzag ?? 0) + (o.surprise ? 5 : 0);
}

/** Le champ de la compétence Équitation sur la fiche. */
export const CHAMP_D_EQUITATION = 'skills_horsemanship_value';

/** Les actions qui se lancent avec l'Équitation : Piétiner (p. 141). */
export const ACTIONS_A_L_EQUITATION: readonly ActionDePendragon[] = ['pietiner'];

/** Qui est à cheval, déclaré à « Préparer » pour ce jet (p. 147-150). */
export interface MonturesDuTour {
    personnage: boolean;
    adversaire: boolean;
}

/**
 * **L'avantage de hauteur** (p. 147) : un cavalier contre un adversaire à pied, +5/−5. En piétinant, le
 * cavalier n'a pas son bonus, mais l'adversaire garde sa pénalité (p. 141).
 */
export function modificateursDeHauteur(montures: MonturesDuTour | undefined, personnage: ActionDePendragon, adversaire: ActionDePendragon): { personnage: number; adversaire: number } {
    if (!montures || montures.personnage === montures.adversaire) return { personnage: 0, adversaire: 0 };
    const haut: Camp = montures.personnage ? 'personnage' : 'adversaire';
    const action = haut === 'personnage' ? personnage : adversaire;
    const bonus = action === 'pietiner' ? 0 : 5;
    return haut === 'personnage' ? { personnage: bonus, adversaire: -5 } : { personnage: -5, adversaire: bonus };
}
type Camp = 'personnage' | 'adversaire';

/** Les actions qui se lancent contre le Mouvement, et non une compétence d'arme (p. 140, 143). */
export const ACTIONS_AU_MOUVEMENT: readonly ActionDePendragon[] = ['esquiver', 'desengager'];

/**
 * **Les actions de rixe** (p. 144-147) : elles se lancent avec la compétence Rixe, même si le jet a été
 * ouvert depuis une arme — comme Esquiver passe au Mouvement. La case cochée est celle de Rixe.
 */
export const ACTIONS_A_LA_RIXE: readonly ActionDePendragon[] = ['mainsNues', 'percuter', 'saisir', 'liberer'];

/** Le champ de la compétence Rixe sur la fiche. */
export const CHAMP_DE_RIXE = 'skills_brawling_value';

/**
 * Ce que le personnage règle pour sa propre action de rixe (p. 145-146) : la distance d'où il percute
 * (−5 au combat rapproché, +5 de loin), le bouclier qui percute (+5), la saisie à une main (−5).
 */
export interface OptionsDeRixe {
    distance?: 'rapproche' | 'normale' | 'longue';
    bouclier?: boolean;
    uneMain?: boolean;
}

/** Le modificateur des options de rixe pour l'action déclarée (p. 145-146). */
export function modificateurDeRixe(action: ActionDePendragon, options: OptionsDeRixe | undefined): number {
    if (!options) return 0;
    if (action === 'percuter') return (options.distance === 'rapproche' ? -5 : options.distance === 'longue' ? 5 : 0) + (options.bouclier ? 5 : 0);
    if (action === 'saisir') return options.uneMain ? -5 : 0;
    return 0;
}

/**
 * **Les actions retenues** : une Attaque à outrance face à « Se défendre » s'annulent, et le combat se
 * résout normalement (p. 138) — les deux redeviennent « Attaquer ».
 */
export function actionsEffectives(personnage: ActionDePendragon = 'attaquer', adversaire: ActionDePendragon = 'attaquer') {
    const annulees = (personnage === 'outrance' && adversaire === 'defendre') || (personnage === 'defendre' && adversaire === 'outrance');
    return annulees ? { personnage: 'attaquer' as const, adversaire: 'attaquer' as const, annulees }
        : { personnage, adversaire, annulees };
}

/**
 * **Ce que les actions ajoutent aux valeurs** (p. 138, 143) : +10 à qui se défend ; +5 à qui affronte une
 * Attaque à outrance avec une compétence d'arme (pas en esquivant ni en se désengageant). Se libérer :
 * −10 à qui se libère, +10 à qui le tient (p. 147). `options` : celles de la rixe du personnage (p. 145-146).
 * Piétiner : l'adversaire −5 (p. 141). `montures` : l'avantage de hauteur (p. 147).
 */
export function modificateursDesActions(personnage: ActionDePendragon, adversaire: ActionDePendragon, options?: OptionsDeRixe, montures?: MonturesDuTour): { personnage: number; adversaire: number } {
    const de = (soi: ActionDePendragon, autre: ActionDePendragon) =>
        (soi === 'defendre' ? 10 : 0) + (autre === 'outrance' && !ACTIONS_AU_MOUVEMENT.includes(soi) ? 5 : 0)
        + (soi === 'liberer' ? -10 : 0) + (autre === 'liberer' ? 10 : 0)
        // Piétiner : l'adversaire −5 (p. 141).
        + (autre === 'pietiner' ? -5 : 0);
    const h = modificateursDeHauteur(montures, personnage, adversaire);
    return { personnage: de(personnage, adversaire) + modificateurDeRixe(personnage, options) + h.personnage, adversaire: de(adversaire, personnage) + h.adversaire };
}

/**
 * **Le test de Gloire** (p. 34) : contre la Gloire divisée par 1000, arrondie à l'entier le plus proche —
 * 3755 points font une valeur de 4. `null` sans Gloire lisible.
 */
export function valeurDuTestDeGloire(gloire: unknown): number | null {
    if (gloire === undefined || gloire === null || String(gloire).trim() === '') return null;
    const n = Number(gloire);
    return Number.isFinite(n) && n >= 0 ? arrondi(n / 1000) : null;
}

/** Ce que le test fait de la case d'expérience (p. 28, 32, 63, 76). */
export interface CaseDExperience {
    /** La case cochée d'office par le livre. */
    auto: { champ: string; attribut: string; raison: string } | null;
    /** La case que le meneur peut cocher, à sa discrétion. */
    proposee: { champ: string; attribut: string; raison: string } | null;
}

/**
 * **La case d'expérience après un test** — 2.2.0 (02/12/2026) :
 * - critique sur une compétence, un trait, une passion ou l'Honneur : d'office (p. 28, 32) ;
 * - succès sur une passion ou l'Honneur : d'office (table 4.2, p. 76) ;
 * - échec critique sur un trait : le **trait opposé**, d'office (p. 63) ;
 * - succès sur un trait ou une compétence : au meneur, « si l'action importe » (p. 32, 63) ;
 * - échec critique sur une compétence : au meneur (p. 32) ;
 * - une caractéristique ne se coche jamais (p. 28) ; un Attribut sans case non plus.
 * En opposition (`issueOpposee`), le succès d'une passion ne la coche que si elle l'emporte : « si la passion
 * l'emporte, Sire Clydno […] gagne une croix d'expérience pour sa Haine » (p. 77).
 */
export function caseDExperience(
    issue: IssueDePendragon,
    attribut: string | undefined,
    regle: RegleDePendragon | undefined,
    issueOpposee?: IssueOpposee,
): CaseDExperience {
    const rien: CaseDExperience = { auto: null, proposee: null };
    if (!attribut || !regle?.experience || regle.caracteristiques?.includes(attribut)) return rien;
    const caseDe = (a: string) => regle.experience?.[a];
    const propre = caseDe(attribut);
    const passion = !!regle.passions?.includes(attribut);
    const oppose = regle.opposes?.[attribut];
    if (issue === 'critique' && propre) return { auto: { champ: propre, attribut, raison: 'critique (p. 28)' }, proposee: null };
    if (issue === 'succes' && passion && propre && (!issueOpposee || issueOpposee === 'victoire')) return { auto: { champ: propre, attribut, raison: 'succès sur une passion (table 4.2, p. 76)' }, proposee: null };
    if (issue === 'echec-critique' && oppose && caseDe(oppose)) {
        return { auto: { champ: caseDe(oppose)!, attribut: oppose, raison: 'échec critique : le trait opposé (p. 63)' }, proposee: null };
    }
    if (issue === 'succes' && propre) return { auto: null, proposee: { champ: propre, attribut, raison: 'succès : si l’action importe (p. 32, 63)' } };
    if (issue === 'echec-critique' && propre && !passion) return { auto: null, proposee: { champ: propre, attribut, raison: 'échec critique : au gré du meneur (p. 32)' } };
    return rien;
}

function dire(t: TestDePendragon): string {
    const calcul = t.bonusDeCritique > 0 ? `${t.de} + ${t.bonusDeCritique} = ${t.resultat}` : `${t.de}`;
    const contre = t.valeur <= 0 ? `valeur ${t.valeur} : échec automatique, échec critique sur ${t.echecCritiqueDes}–20` : `sur ${notationDeLaValeur(t.valeur)}`;
    const portee = t.caracteristique && (t.issue === 'critique' || t.issue === 'echec-critique')
        ? ' (sans effet propre sur une caractéristique, p. 28)' : '';
    return `${LIBELLES_DE_PENDRAGON[t.issue]}${portee} — ${calcul} ${contre}`;
}

/**
 * Le jet complet, tel que le panneau et la tablette le rendent. `de` lance un d20 ; il sert
 * une seconde fois pour l'adversaire.
 */
export function lancerPendragon(
    valeur: number,
    de: () => number,
    options: { caracteristique?: boolean; choix?: ChoixDePendragon; sansCroix?: boolean } = {},
): JetDePendragon {
    const demande = options.choix ?? CHOIX_DE_PENDRAGON;
    // Contrôler sa monture est un test sans opposition (p. 139).
    // Le tir à distance et le zigzag aussi (p. 143, 151).
    const seul = demande.controlerSaMonture || demande.tirADistance || demande.zigzag;
    const choix: ChoixDePendragon = seul ? { ...demande, opposition: 'aucune' } : demande;
    let propre = valeur;
    if (choix.controlerSaMonture) propre -= (choix.montureNonEntrainee ? 5 : 0) + Math.max(0, Math.trunc(choix.pointsPerdusDuCheval ?? 0));
    // Une volée : chaque tir à la moitié de la compétence, puis les modificateurs du tir (p. 151).
    else if (choix.tirADistance) propre = (choix.tir?.volee ? arrondi(valeur / 2) : valeur) + modificateurDuTir(choix.tir);
    else if (choix.zigzag && choix.sansArmure) propre += 5;
    let adverseValeur = choix.valeurAdverse;
    // Actions de combat (p. 137-143) : leurs modificateurs s'appliquent aux valeurs, avant la règle optionnelle.
    const actions = choix.opposition === 'adversaire' ? actionsEffectives(choix.action, choix.actionAdverse) : null;
    if (actions) {
        const m = modificateursDesActions(actions.personnage, actions.adversaire, choix.rixe, choix.montures);
        propre += m.personnage;
        adverseValeur += m.adversaire;
    }
    if (choix.opposition === 'adversaire' && choix.reduireLesBonus) [propre, adverseValeur] = reduireLesBonusOpposes(valeur, choix.valeurAdverse);
    const juge = jugerPendragon(de(), propre, { caracteristique: options.caracteristique });
    // Le test de Gloire n'a pas de case (p. 34).
    const test = options.sansCroix ? { ...juge, croixDExperience: false } : juge;
    let opposition: OppositionDePendragon | undefined;
    if (choix.opposition === 'fixe') {
        opposition = { genre: 'fixe', valeur: arrondi(choix.valeurAdverse), issue: contreUneValeurFixe(test, choix.valeurAdverse) };
    } else if (choix.opposition === 'adversaire' || choix.opposition === 'interieur') {
        const adverse = jugerPendragon(de(), adverseValeur);
        opposition = {
            genre: choix.opposition, valeur: adverse.valeur, adverse, issue: opposerPendragon(test, adverse),
            ...(choix.opposition === 'interieur' && choix.libelleInterieur ? { libelle: choix.libelleInterieur } : {}),
            ...(actions && (actions.personnage !== 'attaquer' || actions.adversaire !== 'attaquer' || actions.annulees)
                ? { actions: { personnage: actions.personnage, adversaire: actions.adversaire } } : {}),
            ...(choix.opposition === 'adversaire' && (choix.montures?.personnage || choix.montures?.adversaire) ? { montures: choix.montures } : {}),
            ...(actions?.personnage === 'planter' && choix.lanceADeuxMains ? { lanceADeuxMains: true } : {}),
        };
    }
    const reussite = opposition ? opposition.issue === 'victoire' : reussi(test);
    const suite = opposition
        ? ` · ${LIBELLES_OPPOSES[opposition.issue]} ${opposition.genre === 'fixe'
            ? `contre une valeur fixe de ${opposition.valeur}`
            : opposition.genre === 'interieur'
            ? `contre ${opposition.libelle ?? 'l’autre Attribut'} (conflit intérieur : ${LIBELLES_DE_PENDRAGON[opposition.adverse!.issue].toLowerCase()}, ${opposition.adverse!.de} sur ${notationDeLaValeur(opposition.valeur)})`
            : `contre ${opposition.adverse!.issue === 'critique' ? 'un critique' : `${opposition.adverse!.resultat}`} adverse (${LIBELLES_DE_PENDRAGON[opposition.adverse!.issue].toLowerCase()} sur ${notationDeLaValeur(opposition.valeur)})`}`
        : '';
    return {
        total: test.resultat,
        rolls: [
            { val: test.de, sides: 20, isCritMax: test.issue === 'critique', isCritMin: test.issue === 'echec-critique' },
            ...(opposition?.adverse ? [{ val: opposition.adverse.de, sides: 20, source: 'gear' as const, displayStr: `adv. ${opposition.adverse.de}` }] : []),
        ],
        modifier: test.bonusDeCritique,
        successes: reussite ? 1 : 0,
        fails: 0,
        tagSuccess: reussite,
        degre: degreDe(test),
        libelleDuDegre: LIBELLES_DE_PENDRAGON[test.issue],
        totalDisplay: `${dire(test)}${suite}${opposition?.actions
            ? ` · ${LIBELLES_DES_ACTIONS[opposition.actions.personnage]} contre ${LIBELLES_DES_ACTIONS[opposition.actions.adversaire]}` : ''}`,
        pendragon: {
            ...test, ...(opposition ? { opposition } : {}), ...(choix.controlerSaMonture ? { controleDeMonture: true } : {}),
            ...(choix.tirADistance && !choix.controlerSaMonture ? { tir: { volee: !!choix.tir?.volee } } : {}),
            ...(choix.zigzag && !choix.controlerSaMonture && !choix.tirADistance ? { zigzag: true } : {}),
        },
    };
}

/**
 * **Le trait opposé à tester ensuite** — 02/12/2026, « passe aux traits face aux passions ». `null` si
 * aucun second test n'est dû :
 * - un test de trait **raté** sans opposition oblige à tester aussitôt le trait opposé (p. 63) ;
 * - un trait qui **perd** une opposition — contre un autre personnage ou une passion, ou dans un conflit
 *   intérieur — teste aussitôt le trait opposé (p. 65) ;
 * - un échec critique n'en demande pas : le chevalier agit déjà selon le trait opposé (p. 63).
 * `perdant` : le trait qui a perdu — celui du test, ou l'Attribut du conflit intérieur quand c'est lui.
 */
export function traitOpposeATester(
    jet: Pick<TestDePendragon, 'issue'> & { opposition?: Pick<OppositionDePendragon, 'genre' | 'issue'> },
    attribut: string | undefined,
    regle: RegleDePendragon | undefined,
    attributInterieur?: string,
): { perdant: string; oppose: string; cause: 'echec' | 'opposition-perdue' } | null {
    const opposes = regle?.opposes ?? {};
    const o = jet.opposition;
    if (!o) {
        return attribut && opposes[attribut] && jet.issue === 'echec' ? { perdant: attribut, oppose: opposes[attribut], cause: 'echec' } : null;
    }
    if (o.genre === 'fixe') return null;
    // Le trait du test perd (défaite, ou succès partiel) — sauf sur son propre échec critique.
    if (attribut && opposes[attribut] && (o.issue === 'defaite' || o.issue === 'succes-partiel') && jet.issue !== 'echec-critique') {
        return { perdant: attribut, oppose: opposes[attribut], cause: 'opposition-perdue' };
    }
    // Conflit intérieur : c'est le trait de l'autre côté qui perd quand le test l'emporte.
    if (o.genre === 'interieur' && attributInterieur && opposes[attributInterieur] && o.issue === 'victoire') {
        return { perdant: attributInterieur, oppose: opposes[attributInterieur], cause: 'opposition-perdue' };
    }
    return null;
}

/**
 * **Ce que dit le second test** (p. 63-65) : critique, le chevalier agit fortement selon le trait opposé,
 * qui se coche ; succès, il agit selon lui et le coche (Dame Lynelle, p. 63 ; « pour savoir s'il doit agir
 * en fonction de celui-ci et le cocher », p. 65) ; échec, le joueur décide ; échec critique, il agit
 * fortement selon le trait de départ, qui se coche.
 */
export function issueDuSecondTest(issue: IssueDePendragon, perdant: string, oppose: string): { agit: 'oppose' | 'libre' | 'initial'; fortement: boolean; coche: string | null } {
    switch (issue) {
        case 'critique': return { agit: 'oppose', fortement: true, coche: oppose };
        case 'succes': return { agit: 'oppose', fortement: false, coche: oppose };
        case 'echec': return { agit: 'libre', fortement: false, coche: null };
        case 'echec-critique': return { agit: 'initial', fortement: true, coche: perdant };
    }
}
