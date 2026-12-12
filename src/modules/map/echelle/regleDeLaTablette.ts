/**
 * **La règle de la tablette, sur l'image d'une carte de l'Atlas** — chantier « L'échelle des
 * cartes et les portées des pilotes », T19 (C21).
 *
 * La tablette n'a pas de carte vivante : elle montre l'image fixe d'une carte de l'Atlas. Le
 * joueur touche deux points ; la distance et la bande sont celles **du jeu de son personnage**,
 * sur l'échelle que le meneur a rangée pour cette carte. Tout se mesure en pixels de l'image
 * réelle (celle que le meneur a calée), jamais en pixels affichés.
 *
 * ⛔ La tablette est un contexte **non sûr** (`http://192.168…`) : rien ici n'emploie
 * `crypto.randomUUID` ni d'API réservée aux contextes sûrs.
 */
import type { TacticalConfig } from '../../../types/drivers';
import { lireEchelle, lireUniteDuJeu, type EchelleDeCarte } from './echelle';
import { porteeEntre } from './porteeEntre';
import { libelleDeLaMesure, type LibelleDeLaMesure, type Traduire } from './libelleDeLaMesure';

export interface PointDeLImage { x: number; y: number }

/** Les deux touchers : aucun, le premier, puis les deux. */
export interface TouchersDeLaRegle { a: PointDeLImage | null; b: PointDeLImage | null }

export const AUCUN_TOUCHER: TouchersDeLaRegle = { a: null, b: null };

/**
 * L'échelle qu'une carte de l'Atlas apporte à la tablette, relue : ce qui arrive du réseau
 * n'est pas cru sur parole.
 */
export function echelleDeLAtlas(carte: { echelle?: unknown } | null | undefined): EchelleDeCarte | null {
    return carte?.echelle ? lireEchelle(carte.echelle) : null;
}

/**
 * La règle est offerte quand la carte a une échelle qui dit quelque chose : une valeur d'une
 * case, ou un jeu qui compte en cases. Sans échelle, pas de règle (C21).
 */
export function regleOfferte(echelle: EchelleDeCarte | null, tactical: TacticalConfig | undefined): boolean {
    if (!echelle || !(echelle.caseEnPixels > 0)) return false;
    return echelle.valeurDUneCase !== null || lireUniteDuJeu(tactical?.uniteDeDistance) === 'cases';
}

/** Un toucher de plus : le premier pose A, le second B, le troisième recommence. */
export function toucherSuivant(touchers: TouchersDeLaRegle, point: PointDeLImage): TouchersDeLaRegle {
    if (!touchers.a || touchers.b) return { a: point, b: null };
    return { a: touchers.a, b: point };
}

/**
 * Le point de l'image sous le doigt : la position dans l'image affichée, ramenée à la taille
 * réelle de l'image. `null` hors de l'image ou avant qu'elle soit chargée.
 */
export function pointSurLImage(
    clientX: number,
    clientY: number,
    affichee: { left: number; top: number; width: number; height: number },
    reelle: { largeur: number; hauteur: number },
): PointDeLImage | null {
    if (!(affichee.width > 0 && affichee.height > 0 && reelle.largeur > 0 && reelle.hauteur > 0)) return null;
    const fx = (clientX - affichee.left) / affichee.width;
    const fy = (clientY - affichee.top) / affichee.height;
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return null;
    return { x: fx * reelle.largeur, y: fy * reelle.hauteur };
}

/** Ce que la règle affiche entre deux points : le libellé de la règle du meneur. */
export function mesureDeLaTablette(
    touchers: TouchersDeLaRegle,
    echelle: EchelleDeCarte,
    tactical: TacticalConfig | undefined,
    t: Traduire,
    langue: string,
): LibelleDeLaMesure | null {
    const { a, b } = touchers;
    if (!a || !b || (a.x === b.x && a.y === b.y)) return null;
    const portee = porteeEntre(a, b, { echelle, gridSize: echelle.caseEnPixels, tactical });
    return libelleDeLaMesure(portee, t, langue);
}
