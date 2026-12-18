import type { DieResult, RollResult } from '../DiceEngine';
import type { DegreDeReussite } from '../degresDeReussite';

/**
 * **Le jet d'Arkeos Adventures** — 17/12/2026, à la demande de David (« /finir-un-pilote
 * Arkéos », puis « oui » : tout, dans l'ordre). *Manuel du Héros*, pages **imprimées**
 * (PDF = imprimée + 1).
 *
 * Le pilote forgé lançait **un dé à une face** et exigeait autant de réussites que la
 * difficulté (4 à 12) : une seule réussite possible, tout échouait. Arkeos ne lance pas de
 * dé pour agir. Le héros **mise** de 1 à 12 points d'Audace, ajoute ses bonus (Archétype,
 * Atout +2, Ressource, Vécu, Souvenir utile +2), et la somme se compare au **Danger** que
 * le Meneur dévoile, de 4 à 24 : **marge = mises − Danger** (p. 34, 37, 40-41, 56). Une
 * mise au-delà de la moitié de l'Audace disponible fait **prendre des risques** : on tire
 * une carte de Fortune, ou un d6 puis un d10 sans les cartes (p. 46-47).
 *
 * Tout ici est pur : des nombres et des dés entrent, un résultat sort. Le panneau de jet
 * tire les dés et écrit sur la fiche, jamais ce module.
 */

/** Ce que le pilote nomme pour Arkeos (`jet.arkeos`). */
export interface RegleDArkeos {
    /** La réserve d'Audace (12 au départ) : ce que les Touches subies font baisser (p. 61). */
    audace?: string;
    /** Les points d'Audace immobilisés : Faiblesse (2), fardeaux et liens (2 à 12), p. 41, 45. */
    immobilises?: string;
    /** Les points de Réminiscience, pour les technologies antédiluviennes (p. 52-53). */
    reminiscience?: string;
    /**
     * La réserve de table de la jauge d'Intrigue des héros (pilote 2.1.0, 18/12/2026 ; David : « fais la
     * suite », la suite étant « souvenir ») : un Souvenir utile y prend son point, défaussé (p. 26, 50).
     * Absente, le Souvenir donne son +2 et le point se retire à la main.
     */
    intrigue?: string;
}

/** Ce que le joueur, et le Meneur pour le Danger, règlent avant la résolution. */
export interface ChoixDArkeos {
    /** Les points d'Audace misés sur l'action : de 1 à 12 (p. 40). */
    mise: number;
    /** Un Atout mis en jeu : +2, sans risque ; neutralisé si l'action échoue (p. 49). */
    atout: boolean;
    /** Le bonus d'une Ressource applicable, tel qu'écrit sur la carte (p. 19-21). */
    ressource: number;
    /** La Ressource utilisée est la Ressource fétiche : +1 (p. 8, 12). */
    fetiche: boolean;
    /** Le bonus d'une carte de Vécu, de 1 à 3 (p. 60-61). */
    vecu: number;
    /** Un Souvenir utile : 1 point d'Intrigue, +2 (p. 50). */
    souvenir: boolean;
    /** Ce qui s'ajoute encore : coup de pouce d'alliés (2 points chacun, p. 48), effet de Fortune d'un tour passé… */
    autre: number;
    /** Le Danger dévoilé en fin de tour, Complications comprises : 4 à 24 (p. 37). */
    danger: number;
    /** Les Ressources qui relèvent le seuil de prise de risque (Brodequins, Cigare, Machette…), p. 19-21. */
    seuilEnPlus: number;
    /** L'action manipule une technologie antédiluvienne : la Réminiscience fixe le risque (p. 52). */
    antediluvien: boolean;
    /** Catégorie d'Amplitude du héros moins celle de son adversaire (p. 56-59) ; 0 hors combat et poursuite. */
    ecartDAmplitude: number;
}

export const CHOIX_DARKEOS: ChoixDArkeos = {
    mise: 4, atout: false, ressource: 0, fetiche: false, vecu: 0, souvenir: false, autre: 0,
    danger: 8, seuilEnPlus: 0, antediluvien: false, ecartDAmplitude: 0,
};

/** L'échelle du Danger : Difficulté (4 à 12) plus Complications (2 à 8), p. 37. */
export const NIVEAUX_DE_DANGER = [
    { valeur: 4, label: 'Évident' }, { valeur: 8, label: 'Facile' }, { valeur: 12, label: 'Incertain' },
    { valeur: 16, label: 'Épineux' }, { valeur: 20, label: 'Insensé' }, { valeur: 24, label: 'Dantesque' },
] as const;

/**
 * La marge et son mot, p. 37 et 56. Le livre ne gradue que de deux en deux (−6, −4, −2, 0,
 * +2, +4, +6) : une marge impaire se lit sur le palier pair qu'elle n'atteint pas encore
 * (+1 et +3 : « Ouf ! De justesse »). C'est notre lecture, le livre ne la dit pas.
 */
export function libelleDeLaMarge(marge: number): string {
    if (marge >= 6) return 'Magnifique !';
    if (marge >= 4) return 'Très bien !';
    if (marge >= 1) return 'Ouf ! De justesse';
    if (marge === 0) return 'Statu quo ou Baraka';
    if (marge >= -3) return 'À un cheveu';
    if (marge >= -5) return 'Et merde !';
    return 'Là, j’me suis bien planté !';
}

export type ChanceDeFortune = 'bonne' | 'neutre' | 'mauvaise';

/** Où porte le bonus d'une Bonne Fortune (p. 47). */
export type PorteeDeFortune = 'allies' | 'marge' | 'prochaine' | 'en-cours' | 'intrigue';

export interface EffetDeFortune {
    /** Le d10, lu de 1 à 0 comme dans la table. */
    numero: number;
    nom: string;
    texte: string;
    /** Bonne Fortune seulement : le bonus et ce qu'il touche. */
    bonus?: number;
    portee?: PorteeDeFortune;
}

/** Les dix Bonnes Fortunes (p. 47). */
export const BONNES_FORTUNES: readonly EffetDeFortune[] = [
    { numero: 1, nom: 'Aide inattendue', texte: '+2 à la prochaine action des alliés présents', bonus: 2, portee: 'allies' },
    { numero: 2, nom: 'Acte remarquable', texte: '+4 à la prochaine action des alliés présents', bonus: 4, portee: 'allies' },
    { numero: 3, nom: 'Action d’éclat', texte: '+2 à la marge de réussite', bonus: 2, portee: 'marge' },
    { numero: 4, nom: 'Réussite incroyable', texte: '+4 à la marge de réussite', bonus: 4, portee: 'marge' },
    { numero: 5, nom: 'Inspiration', texte: '+2 à la prochaine action', bonus: 2, portee: 'prochaine' },
    { numero: 6, nom: 'Situation avantageuse', texte: '+4 à la prochaine action', bonus: 4, portee: 'prochaine' },
    { numero: 7, nom: 'Point sensible', texte: '+2 à l’action en cours', bonus: 2, portee: 'en-cours' },
    { numero: 8, nom: 'Chance insolente', texte: '+4 à l’action en cours', bonus: 4, portee: 'en-cours' },
    { numero: 9, nom: 'Mais c’est bien sûr !', texte: 'gain d’un point d’Intrigue', bonus: 1, portee: 'intrigue' },
    { numero: 0, nom: 'Retournement', texte: 'gain de 2 points d’Intrigue', bonus: 2, portee: 'intrigue' },
];

/** Les dix Mauvaises Fortunes (p. 47) : l'action échoue, le mot-clef dit comment. */
export const MAUVAISES_FORTUNES: readonly EffetDeFortune[] = [
    { numero: 1, nom: 'À sec', texte: 'gourde vide, chargeur vide, panne d’essence, à court d’arguments…' },
    { numero: 2, nom: 'Trahison', texte: 'l’arme qui s’enraye, la corde qui s’effiloche, le guide qui s’enfuit…' },
    { numero: 3, nom: 'Maladresse', texte: 'laisser tomber quelque chose, faux pas, erreur de calcul ou de traduction…' },
    { numero: 4, nom: 'Surprise', texte: 'un ennemi qui sort un coutelas, un animal qui bondit, un revirement…' },
    { numero: 5, nom: 'Casse', texte: 'un équipement qui rompt, un texte détruit, un compagnon blessé…' },
    { numero: 6, nom: 'Renfort', texte: 'adversaires supplémentaires, environnement favorable à l’adversaire…' },
    { numero: 7, nom: 'Distraction', texte: 'un reflet, un bruit, un visage dans la foule…' },
    { numero: 8, nom: 'Altération', texte: 'vue brouillée, confusion, trajectoire déviée, dédale de couloirs…' },
    { numero: 9, nom: 'Perte', texte: 'une arme qui n’est plus dans son étui, une cible qui disparaît, un blanc…' },
    { numero: 0, nom: 'Raté splendide', texte: 'un peu de tout cela, en version exacerbée' },
];

/**
 * Le d6 de la Fortune : 1-2 Bonne, **3-4** Neutre, 5-6 Mauvaise. Le livre imprime « 2-4 »
 * pour Neutre (p. 46), qui chevauche la ligne du dessus : une coquille, relevée à la
 * relecture du corpus (registre § 359).
 */
export function chanceDuD6(d6: number): ChanceDeFortune {
    return d6 <= 2 ? 'bonne' : d6 <= 4 ? 'neutre' : 'mauvaise';
}

/** Le d10 se lit de 1 à 0 : un 10 est le « 0 » de la table. */
export function effetDuD10(chance: ChanceDeFortune, d10: number): EffetDeFortune | undefined {
    if (chance === 'neutre') return undefined;
    const numero = d10 % 10;
    return (chance === 'bonne' ? BONNES_FORTUNES : MAUVAISES_FORTUNES).find(e => e.numero === numero);
}

export interface FortuneTiree {
    d6: number;
    d10: number;
    chance: ChanceDeFortune;
    effet?: EffetDeFortune;
}

export function tirerLaFortune(d6: number, d10: number): FortuneTiree {
    const chance = chanceDuD6(d6);
    const effet = effetDuD10(chance, d10);
    return { d6, d10, chance, ...(effet ? { effet } : {}) };
}

const entier = (v: unknown) => { const n = Math.trunc(Number(v)); return Number.isFinite(n) ? n : 0; };

/** Ce que la fiche dit de l'Audace : la réserve, les points immobilisés, ce qui reste à miser. */
export function audaceDeLaFiche(regle: RegleDArkeos, valeurs: Record<string, unknown>) {
    const reserve = regle.audace && valeurs[regle.audace] !== undefined && valeurs[regle.audace] !== ''
        ? Math.max(0, entier(valeurs[regle.audace])) : 12;
    const immobilises = regle.immobilises ? Math.max(0, entier(valeurs[regle.immobilises])) : 0;
    const reminiscience = regle.reminiscience ? Math.max(0, entier(valeurs[regle.reminiscience])) : 0;
    return { reserve, immobilises, disponible: Math.max(0, reserve - immobilises), reminiscience };
}

/**
 * La moitié de l'Audace disponible, **arrondie à l'entier supérieur, à l'avantage du héros**
 * (p. 46, note) : on prend des risques en misant **plus** que cela (7 sur 12, 5 sur 8, p. 40).
 * Les Ressources qui « augmentent le seuil de prise de risque » ajoutent leur point.
 */
export function seuilDeRisque(disponible: number, seuilEnPlus = 0): number {
    return Math.ceil(Math.max(0, disponible) / 2) + Math.max(0, seuilEnPlus);
}

/**
 * Le héros prend-il des risques ? Seule la mise d'Audace compte, jamais les bonus (p. 40-41).
 * Sur une technologie antédiluvienne, tant que la Réminiscience ne dépasse pas 6, on prend
 * des risques au-delà d'elle — dès 1 point à zéro Réminiscience ; au-delà de 6, la règle
 * usuelle seule (p. 52).
 */
export function prendDesRisques(mise: number, disponible: number, choix: Pick<ChoixDArkeos, 'seuilEnPlus' | 'antediluvien'>, reminiscience = 0): boolean {
    if (mise > seuilDeRisque(disponible, choix.seuilEnPlus)) return true;
    return choix.antediluvien && reminiscience <= 6 && mise > reminiscience;
}

/** La somme des bonus, sans la mise (p. 41). */
export function bonusDArkeos(trait: number, choix: ChoixDArkeos): number {
    return trait + (choix.atout ? 2 : 0) + Math.max(0, entier(choix.ressource)) + (choix.fetiche ? 1 : 0)
        + Math.max(0, Math.min(3, entier(choix.vecu))) + (choix.souvenir ? 2 : 0) + entier(choix.autre);
}

export type BilanDArkeos = 'reussite' | 'egalite' | 'echec' | 'mauvaise-fortune';

export interface JetDArkeos extends RollResult {
    arkeos: {
        mise: number;
        bonus: number;
        /** Mise + bonus, et le bonus de Fortune sur l'action en cours. */
        mises: number;
        danger: number;
        /** Mises − Danger, et le bonus de Fortune sur la marge. */
        marge: number;
        libelle: string;
        bilan: BilanDArkeos;
        risque: boolean;
        fortune?: FortuneTiree;
        /** Les Touches, Amplitude appliquée : infligées au Danger si le héros l'emporte, subies sinon (p. 56). */
        touches: number;
        /** Le héros encaisse-t-il les Touches ? */
        subies: boolean;
        /** Un malus d'Amplitude plus grand que la marge : touché, à peine égratigné (p. 58). */
        egratigne: boolean;
        /** Plus de la moitié de la réserve perdue en une fois : blessure grave, il faudra des soins (p. 62). */
        blessureGrave: boolean;
        /** La réserve d'Audace avant le jet, pour la blessure grave et la Baraka. */
        reserve: number;
        /** Après une Baraka : le côté de la pièce et ce qui passe à zéro (p. 53). */
        baraka?: 'danger' | 'audace';
    };
}

const DEGRES: Record<BilanDArkeos, DegreDeReussite> = {
    reussite: 'reussite-normale', egalite: 'echec-normal', echec: 'echec-normal', 'mauvaise-fortune': 'echec-normal',
};

const avecSigne = (n: number) => (n > 0 ? `+${n}` : `${n}`);

function rendre(a: JetDArkeos['arkeos'], rolls: DieResult[]): JetDArkeos {
    const reussi = a.bilan === 'reussite';
    const fortune = a.fortune
        ? a.fortune.chance === 'neutre' ? ' · Fortune neutre'
        : ` · ${a.fortune.chance === 'bonne' ? 'Bonne' : 'Mauvaise'} Fortune : ${a.fortune.effet?.nom ?? '?'}`
        : '';
    const titre = a.baraka ? (a.baraka === 'danger' ? 'Baraka : le Danger tombe à zéro' : 'Baraka : l’Audace tombe à zéro')
        : a.bilan === 'mauvaise-fortune' ? 'Échec (Mauvaise Fortune)' : a.libelle;
    return {
        total: a.mises,
        rolls,
        modifier: a.bonus,
        successes: reussi ? 1 : 0,
        fails: 0,
        tagSuccess: reussi,
        degre: DEGRES[a.bilan],
        libelleDuDegre: titre,
        totalDisplay: `${titre} — mise ${a.mise}${a.bonus ? ` ${a.bonus < 0 ? '−' : '+'} ${Math.abs(a.bonus)}` : ''} = ${a.mises} contre Danger ${a.danger} : marge ${avecSigne(a.marge)}${fortune}`,
        arkeos: a,
    };
}

/**
 * Résout une mise. `trait` : le bonus d'Archétype du Trait retenu (0 à 2, p. 7) ; `fortune` :
 * le tirage, seulement s'il y a prise de risque ; `reserve` : l'Audace avant le jet.
 */
export function resoudreArkeos(trait: number, choix: ChoixDArkeos, risque: boolean, reserve: number, fortune?: FortuneTiree): JetDArkeos {
    const mise = Math.max(0, entier(choix.mise));
    const bonus = bonusDArkeos(trait, choix);
    const effet = fortune?.chance === 'bonne' ? fortune.effet : undefined;
    const mises = mise + bonus + (effet?.portee === 'en-cours' ? effet.bonus ?? 0 : 0);
    const danger = Math.max(0, entier(choix.danger));
    const marge = mises - danger + (effet?.portee === 'marge' ? effet.bonus ?? 0 : 0);
    const mauvaise = fortune?.chance === 'mauvaise';
    // Mauvaise Fortune : l'action échoue, quels que soient la mise et les scores (p. 46).
    const bilan: BilanDArkeos = mauvaise ? 'mauvaise-fortune' : marge > 0 ? 'reussite' : marge === 0 ? 'egalite' : 'echec';
    const ecart = entier(choix.ecartDAmplitude);
    let touches = 0;
    let egratigne = false;
    if (bilan === 'reussite' || bilan === 'echec' || (mauvaise && marge < 0)) {
        // L'Amplitude se lit du côté du vainqueur : son avantage de catégorie s'ajoute (p. 56).
        const brut = Math.abs(marge) + (bilan === 'reussite' ? ecart : -ecart);
        touches = Math.max(0, brut);
        egratigne = brut <= 0;
    }
    // Une Mauvaise Fortune sur une mise qui dépassait le Danger : l'action rate, et le Meneur
    // peut juger qu'elle ne coûte rien (exemple de partie, p. 77). Aucune Touche comptée.
    const subies = bilan !== 'reussite' && touches > 0;
    const blessureGrave = subies && touches > reserve / 2;
    const rolls: DieResult[] = fortune ? [{ val: fortune.d6, sides: 6 }, { val: fortune.d10, sides: 10 }] : [];
    return rendre({
        mise, bonus, mises, danger, marge, libelle: libelleDeLaMarge(marge), bilan, risque,
        ...(fortune ? { fortune } : {}), touches, subies, egratigne, blessureGrave, reserve,
    }, rolls);
}

/** Prépare et résout : `d6` et `d10` ne sont tirés que si le héros prend des risques. */
export function lancerArkeos(
    trait: number, choix: ChoixDArkeos, audace: { disponible: number; reserve: number; reminiscience: number },
    d6: () => number, d10: () => number,
): JetDArkeos {
    const risque = prendDesRisques(entier(choix.mise), audace.disponible, choix, audace.reminiscience);
    return resoudreArkeos(trait, choix, risque, audace.reserve, risque ? tirerLaFortune(d6(), d10()) : undefined);
}

/**
 * La Baraka, sur une égalité : pile ou face (p. 53). Gagnée, le Danger tombe à zéro ;
 * perdue, l'Audace du héros, qui est hors-jeu — ou meurt si la situation était mortelle,
 * et même la carte Cliffhanger ne le sauve pas.
 */
export function tenterLaBaraka(jet: JetDArkeos, gagnee: boolean): JetDArkeos {
    if (jet.arkeos.bilan !== 'egalite' || jet.arkeos.baraka) return jet;
    return rendre({ ...jet.arkeos, bilan: gagnee ? 'reussite' : 'echec', baraka: gagnee ? 'danger' : 'audace' }, jet.rolls);
}

/** Les mots de l'état du héros selon sa réserve (p. 61) : 12, 9, 6, 3, 0. */
export function etatDuHeros(audace: number): string {
    if (audace <= 0) return 'HS';
    if (audace <= 3) return 'Affaibli';
    if (audace <= 6) return 'Diminué';
    if (audace <= 9) return 'Égratigné';
    return 'En pleine forme';
}
