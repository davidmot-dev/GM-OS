import type { RollResult } from '../DiceEngine';
import { nomDeLaLame, type RegleDeMalefices } from './malefices';

/**
 * **Le Grand Jeu de la Connaissance : la confrontation au surnaturel et le Grand
 * Art** — 2026-12-09, demande de David (« fais M5-M6-M7-M8 », le paquet chargé dans
 * `public/assets/decks/malefice/grand-jeu-de-la-connaissance/`).
 *
 * Livre de base, PDF = imprimée + 1 :
 * - les **22 lames** (p. 134-140) : 8 arcanes majeurs, 6 mineurs, 8 de Métiers. Chacune
 *   porte deux numéros dont la somme fait 23 : le chiffre romain en bas quand elle est à
 *   l'endroit, l'autre quand elle est à l'envers. La Lune Noire (XVIII) à l'endroit vaut
 *   18 (exemple de Bastien, p. 238) ; l'Alchimiste (XIX) à l'envers vaut 4 (Odette,
 *   p. 247) ;
 * - la **confrontation** (p. 237-239) : une lame sous la Spiritualité ou la Rationalité,
 *   moins le degré de l'événement (0 à 5), plus un ajustement du meneur (−1 à +1). Réussie :
 *   + degré ÷ 2 arrondi au supérieur ; perdue : − degré. Pas de réussite particulière. La
 *   réussite critique n'est pas définie pour un tirage : **la valeur 1**, comme le « 1 » du
 *   d20 (décision de David, 09/12), donne 1 point de plus. Un arcane majeur qui figure
 *   parmi les lames du Destin du personnage ajoute son effet (encadré p. 239) ;
 * - le **Grand Art** (p. 245-247) : pas de jet ; le Fluide du meneur du rituel, son
 *   modificateur de pratique, les bonus des participants, des supports et des conditions
 *   optionnelles, contre le Seuil de pratique ; conditions matérielles réunies, ou rien.
 *   Une lame d'effets secondaires, une confrontation dont le degré suit le Seuil, et un
 *   jet de Fluide après un acte réussi.
 *
 * Le Fluide et les modificateurs de pratique sont **secrets** (p. 239, 245) : ces cartes
 * ne vivent que chez le meneur (décision de David, 09/12).
 */

export type FamilleDeLame = 'majeur' | 'mineur' | 'metier';

export interface LameDuGrandJeu {
    /** Le chiffre romain de la lame, de 1 (l'Artiste) à 22 (le Sorcier). */
    numero: number;
    nom: string;
    famille: FamilleDeLame;
    /** Le nom sans article ni accent, tel que `nomDeLaLame` le rend. */
    cle: string;
}

const lame = (numero: number, nom: string, famille: FamilleDeLame, cle: string): LameDuGrandJeu => ({ numero, nom, famille, cle });

/** Les 22 lames, dans l'ordre de leur chiffre romain (p. 134-140, et les lames du paquet). */
export const LAMES_DU_GRAND_JEU: readonly LameDuGrandJeu[] = [
    lame(1, 'L’Artiste', 'metier', 'artiste'),
    lame(2, 'L’Archange', 'majeur', 'archange'),
    lame(3, 'Ève', 'mineur', 'eve'),
    lame(4, 'Adam', 'mineur', 'adam'),
    lame(5, 'Le Vicaire', 'majeur', 'vicaire'),
    lame(6, 'Le Médium', 'mineur', 'medium'),
    lame(7, 'La Chance', 'majeur', 'chance'),
    lame(8, 'Le Juge', 'metier', 'juge'),
    lame(9, 'Le Moine', 'metier', 'moine'),
    lame(10, 'La Roue de la Fortune', 'mineur', 'roue de la fortune'),
    lame(11, 'Le Centurion', 'metier', 'centurion'),
    lame(12, 'Le Savetier', 'metier', 'savetier'),
    lame(13, 'La Mort', 'majeur', 'mort'),
    lame(14, 'L’Archiviste', 'metier', 'archiviste'),
    lame(15, 'Le Diable', 'majeur', 'diable'),
    lame(16, 'Hippocrate', 'metier', 'hippocrate'),
    lame(17, 'Le Cabaliste', 'mineur', 'cabaliste'),
    lame(18, 'La Lune Noire', 'majeur', 'lune noire'),
    lame(19, 'L’Alchimiste', 'mineur', 'alchimiste'),
    lame(20, 'Le Grand Livre', 'majeur', 'grand livre'),
    lame(21, 'Le Laboureur', 'metier', 'laboureur'),
    lame(22, 'Le Sorcier', 'majeur', 'sorcier'),
];

export const ROMAINS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV',
    'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII'];

export function lameDeNumero(numero: number): LameDuGrandJeu | undefined {
    return LAMES_DU_GRAND_JEU.find(l => l.numero === numero);
}

/** La valeur qui se lit en bas de la lame : son chiffre romain à l'endroit, 23 moins lui à l'envers. */
export function valeurDuTirage(numero: number, aLEndroit: boolean): number {
    return aLEndroit ? numero : 23 - numero;
}

/** La lame que nomme une case de la fiche (« XIII. La Mort — peur du noir »), ou rien. */
export function lameNommee(texte: unknown): LameDuGrandJeu | undefined {
    const nom = nomDeLaLame(texte);
    if (!nom) return undefined;
    return LAMES_DU_GRAND_JEU.find(l => new RegExp(`^${l.cle}\\b`).test(nom));
}

/**
 * Les lames du Destin du personnage, lame secrète comprise : tirée par le meneur à la
 * création, elle « se combine à celles déjà choisies pour dévoiler la destinée » (p. 136).
 */
export function lamesDuDestin(regle: RegleDeMalefices | undefined, valeurs: Record<string, unknown>): LameDuGrandJeu[] {
    const champs = [...(regle?.lames ?? []), ...(regle?.lameSecrete ? [regle.lameSecrete] : [])];
    const lues = champs.map(c => lameNommee(valeurs[c])).filter((l): l is LameDuGrandJeu => !!l);
    return lues.filter((l, i) => lues.findIndex(m => m.numero === l.numero) === i);
}

/** L'image de la lame dans le paquet chargé : le fichier `N−1.jpg` pour la lame de chiffre romain N. */
export function imageDeLaLame(dossier: string, numero: number): string {
    return `${dossier.replace(/\/+$/, '')}/${numero - 1}.jpg`;
}

// ─── La confrontation (p. 237-239) ─────────────────────────────────────────────

export type CaracteristiqueDeConfrontation = 'spiritualite' | 'rationalite';

/** Ce qu'un arcane majeur du Destin ajoute à la confrontation (encadré p. 239). */
export interface EffetDeLame {
    texte: string;
    /** Le champ de la règle et ce qu'il gagne. */
    gain?: { cle: 'spiritualite' | 'rationalite' | 'destin' | 'fluide' | 'mpmb' | 'mpmn'; points: number };
    /** L'effet ne doit pas être dit au joueur (Fluide, modificateurs de pratique). */
    secret?: boolean;
}

export const EFFETS_EN_CONFRONTATION: Record<string, EffetDeLame> = {
    archange: { texte: 'L’Archange : un soudain besoin de faire le Bien — +1 Spiritualité.', gain: { cle: 'spiritualite', points: 1 } },
    vicaire: { texte: 'Le Vicaire : agir contre le Mal — +1 au modificateur de magie blanche (secret).', gain: { cle: 'mpmb', points: 1 }, secret: true },
    chance: { texte: 'La Chance : béni des dieux — +1 point de Destin.', gain: { cle: 'destin', points: 1 } },
    mort: { texte: 'La Mort : il s’est vu mourir — paralysé de terreur un moment.' },
    diable: { texte: 'Le Diable : tout est affaire de pouvoir — +1 Rationalité.', gain: { cle: 'rationalite', points: 1 } },
    'lune noire': { texte: 'La Lune Noire : une brèche vers une connaissance cachée — +1 Fluide (secret).', gain: { cle: 'fluide', points: 1 }, secret: true },
    'grand livre': { texte: 'Le Grand Livre : la soif de comprendre — +1 Fluide (secret).', gain: { cle: 'fluide', points: 1 }, secret: true },
    sorcier: { texte: 'Le Sorcier : une porte vers les forces du Mal — +1 au modificateur de magie noire (secret).', gain: { cle: 'mpmn', points: 1 }, secret: true },
};

export interface ResultatDeConfrontation {
    caracteristique: CaracteristiqueDeConfrontation;
    score: number;
    degre: number;
    ajustement: number;
    seuil: number;
    lame: LameDuGrandJeu;
    aLEndroit: boolean;
    valeur: number;
    reussie: boolean;
    critique: boolean;
    /** Ce que la caractéristique gagne (positif) ou perd (négatif). */
    variation: number;
    /** Un échec au degré 0 : le personnage reste spectateur, hébété (p. 237). */
    hebete: boolean;
    /** L'arcane majeur tiré figure parmi les lames du Destin : son effet s'ajoute. */
    effet?: EffetDeLame;
}

/** Les bornes du livre : le degré de 0 à 5, l'ajustement du meneur de −1 à +1 (p. 237-238). */
export function jugerConfrontation(
    entree: { caracteristique: CaracteristiqueDeConfrontation; score: number; degre: number; ajustement: number },
    numero: number,
    aLEndroit: boolean,
    destin: readonly LameDuGrandJeu[],
): ResultatDeConfrontation {
    const degre = Math.max(0, Math.min(5, Math.trunc(entree.degre)));
    const ajustement = Math.max(-1, Math.min(1, Math.trunc(entree.ajustement)));
    const tiree = lameDeNumero(numero);
    if (!tiree) throw new Error(`Lame inconnue : ${numero}`);
    const seuil = entree.score - degre + ajustement;
    const valeur = valeurDuTirage(numero, aLEndroit);
    const reussie = valeur <= seuil;
    const critique = reussie && valeur === 1;
    // L'ajustement ne change pas les points perdus, qui ne suivent que le degré (encadré p. 238).
    const variation = reussie ? Math.ceil(degre / 2) + (critique ? 1 : 0) : 0 - degre;
    const effet = tiree.famille === 'majeur' && destin.some(l => l.numero === numero) ? EFFETS_EN_CONFRONTATION[tiree.cle] : undefined;
    return {
        caracteristique: entree.caracteristique, score: entree.score, degre, ajustement, seuil, lame: tiree, aLEndroit, valeur,
        reussie, critique, variation, hebete: !reussie && degre === 0, ...(effet ? { effet } : {}),
    };
}

type CleDeGain = NonNullable<EffetDeLame['gain']>['cle'];

/** Une Spiritualité ou une Rationalité reste entre 0 et 22 (p. 134). */
const borne = (n: number) => Math.max(0, Math.min(22, n));

/**
 * Ce que la confrontation écrit sur la fiche : la caractéristique, puis l'effet de la
 * lame. Un champ que la règle ne nomme pas n'est pas écrit.
 */
export function majDeLaConfrontation(
    regle: RegleDeMalefices | undefined,
    valeurs: Record<string, unknown>,
    r: ResultatDeConfrontation,
): Record<string, number> {
    const champs: Record<CleDeGain, string | undefined> = {
        spiritualite: regle?.spiritualite, rationalite: regle?.rationalite, destin: regle?.destin,
        fluide: regle?.fluide, mpmb: regle?.mpmb, mpmn: regle?.mpmn,
    };
    const maj: Record<string, number> = {};
    const lire = (champ: string) => (champ in maj ? maj[champ] : Number(valeurs[champ]) || 0);
    const ajouter = (cle: keyof typeof champs, points: number, borner: boolean) => {
        const champ = champs[cle];
        if (!champ || points === 0) return;
        const n = lire(champ) + points;
        maj[champ] = borner ? borne(n) : n;
    };
    ajouter(r.caracteristique, r.variation, true);
    if (r.effet?.gain) {
        const g = r.effet.gain;
        ajouter(g.cle, g.points, g.cle === 'spiritualite' || g.cle === 'rationalite');
    }
    return maj;
}

/**
 * **L'équilibre mental** (p. 240-241) : le comportement s'altère dès 3 et dès 19, chaque
 * palier ajoutant une séquelle ; à 0 ou à 22, le personnage est perdu.
 */
export function palierDEquilibre(valeur: number): 'perdu' | 'altere' | null {
    if (valeur <= 0 || valeur >= 22) return 'perdu';
    if (valeur <= 3 || valeur >= 19) return 'altere';
    return null;
}

/** La confrontation dite comme un jet, pour l'historique des jets. */
export function resultatDeConfrontation(r: ResultatDeConfrontation): RollResult {
    const nomDeLaCaracteristique = r.caracteristique === 'spiritualite' ? 'Spiritualité' : 'Rationalité';
    const issue = r.reussie ? (r.critique ? 'Réussite critique' : 'Réussite') : 'Échec';
    const variation = r.variation === 0 ? '' : ` · ${nomDeLaCaracteristique} ${r.variation > 0 ? '+' : '−'}${Math.abs(r.variation)}`;
    return {
        total: r.valeur,
        rolls: [],
        modifier: 0,
        successes: r.reussie ? 1 : 0,
        // Un échec n'est pas un « fléau » (les 1 d'une réserve) : voir `resultatDeMalefices`.
        fails: 0,
        tagSuccess: r.reussie,
        degre: r.reussie ? (r.critique ? 'reussite-particuliere' : 'reussite-normale') : 'echec-normal',
        libelleDuDegre: issue,
        totalDisplay: `${r.lame.nom} ${r.aLEndroit ? 'à l’endroit' : 'à l’envers'} : ${r.valeur} sur ${r.seuil}${variation}${r.hebete ? ' · hébété' : ''}`,
    };
}

// ─── Le Grand Art (p. 245-247) ─────────────────────────────────────────────────

export type NatureDeLActe = 'blanche' | 'noire' | 'neutre';

/** Le bonus qu'un participant donne à celui qui conduit le rituel, selon son Fluide (p. 245). */
export function bonusDeParticipant(fluide: number): number {
    if (fluide < 5) return 0;
    if (fluide <= 8) return 1;
    if (fluide <= 11) return 2;
    if (fluide <= 14) return 3;
    if (fluide <= 17) return 4;
    if (fluide <= 20) return 5;
    return 6;
}

/**
 * Le degré de la confrontation qui suit un acte magique (p. 246) : 10-11 → 1 … 18 et plus
 * → 5. La table commence à 10 ; sous 10, le degré 1 (décision de David, 09/12).
 */
export function degreDeLActe(seuilDePratique: number): number {
    if (seuilDePratique <= 11) return 1;
    if (seuilDePratique <= 13) return 2;
    if (seuilDePratique <= 15) return 3;
    if (seuilDePratique <= 17) return 4;
    return 5;
}

export interface ActeMagique {
    nature: NatureDeLActe;
    seuilDePratique: number;
    /** Le Fluide de celui qui conduit l'acte. */
    fluide: number;
    mpmb: number;
    mpmn: number;
    /** Le Fluide de chacun des autres participants. */
    participants: readonly number[];
    /** Supports magiques et conditions optionnelles, bonus et malus ensemble. */
    bonus: number;
    conditionsReunies: boolean;
}

export interface CalculDeLActe {
    total: number;
    modificateurDePratique: number;
    bonusDesParticipants: number;
    reussi: boolean;
    degre: number;
    /** La caractéristique de la confrontation : la Spiritualité pour la magie blanche, la Rationalité pour la noire, au choix pour un acte neutre. */
    caracteristique?: CaracteristiqueDeConfrontation;
}

export function calculerLActe(a: ActeMagique): CalculDeLActe {
    // Le modificateur de la magie pratiquée ; un acte neutre n'en prend aucun (p. 245-246).
    const modificateurDePratique = a.nature === 'blanche' ? a.mpmb : a.nature === 'noire' ? a.mpmn : 0;
    const bonusDesParticipants = a.participants.reduce((s, f) => s + bonusDeParticipant(f), 0);
    const total = a.fluide + modificateurDePratique + bonusDesParticipants + a.bonus;
    return {
        total, modificateurDePratique, bonusDesParticipants,
        reussi: a.conditionsReunies && total >= a.seuilDePratique,
        degre: degreDeLActe(a.seuilDePratique),
        ...(a.nature === 'neutre' ? {} : { caracteristique: a.nature === 'blanche' ? 'spiritualite' as const : 'rationalite' as const }),
    };
}

const DE_LA_MAGIE: Record<'blanche' | 'noire', readonly string[]> = {
    noire: ['diable', 'sorcier', 'lune noire'],
    blanche: ['archange', 'vicaire', 'grand livre'],
};

export interface EffetSecondaire {
    texte: string;
    /** Le Fluide gagné. */
    fluide: number;
    /** L'effet secondaire décrit dans la fiche de l'acte se produit. */
    effetDeLActe?: boolean;
}

/**
 * La lame des effets secondaires (p. 246), tirée par chaque participant, l'acte réussi ou
 * non. Le livre ne dit rien des arcanes mineurs : rien de standard. Un acte neutre n'a pas
 * d'arcane « de sa magie » : tout majeur hors la Mort et la Chance déclenche son effet.
 */
export function effetSecondaire(numero: number, nature: NatureDeLActe, reussi: boolean): EffetSecondaire {
    const l = lameDeNumero(numero);
    if (!l) throw new Error(`Lame inconnue : ${numero}`);
    if (l.famille === 'metier') return { texte: `${l.nom} (Métiers) : rien de particulier.`, fluide: 0 };
    if (l.famille === 'mineur') return { texte: `${l.nom} (arcane mineur) : le livre n'en dit rien — rien de standard.`, fluide: 0 };
    if (l.cle === 'mort') return { texte: 'La Mort : crise cardiaque, évanouissement ou syncope.', fluide: 0 };
    if (l.cle === 'chance') return { texte: 'La Chance : +1 Fluide.', fluide: 1 };
    if (nature !== 'neutre' && DE_LA_MAGIE[nature].includes(l.cle)) {
        return reussi
            ? { texte: `${l.nom}, arcane de cette magie, l'acte réussi : +1 Fluide définitif.`, fluide: 1 }
            : { texte: `${l.nom}, arcane de cette magie, mais l'acte a échoué : rien de plus.`, fluide: 0 };
    }
    return { texte: `${l.nom} ne correspond pas à cette magie : l'effet secondaire de l'acte se produit, inévitable.`, fluide: 0, effetDeLActe: true };
}

/** Après un acte réussi, le jet de Fluide : un d20 au-dessus du Fluide en fait gagner 1 (p. 246). */
export function jetDeFluide(de: number, fluide: number): number {
    return de > fluide ? 1 : 0;
}
