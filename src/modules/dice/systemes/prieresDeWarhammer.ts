import { critiqueOuMaladresse } from './degatsDeWarhammer';
import type { TestDeWarhammer } from './warhammer';

/**
 * **Les prières de Warhammer et la Colère des dieux** — 31/12/2026, tâche T5 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (critères C10 à C12), à la
 * demande de David (« enchaîne avec T5 »).
 *
 * Livre de base de la 4e édition, version française, p. 217-222, et son errata ; pages **imprimées** (PDF =
 * imprimée + 2). Les lignes de la Colère vivent dans Table-OS (`TABLE_DE_LA_COLERE`, `tablesDeWarhammer.ts`).
 *
 * Tout est pur : rien ici n'écrit sur une fiche ni ne lance un dé.
 */

/** Une Bénédiction gagne un montant fixe (p. 220) ; un Miracle ajoute à nouveau sa propre valeur (p. 222). */
export type NatureDePriere = 'benediction' | 'miracle';

/** Ce qu'une amélioration peut allonger. Les clés sont celles de la table « Sorts et Prières » de la fiche. */
export type AxeDePriere = 'portee' | 'cible' | 'duree';

/** Une amélioration par tranche de + 2 DR, sur un Test réussi (p. 220 et 222). */
export const ameliorationsDePriere = (test: Pick<TestDeWarhammer, 'reussi' | 'dr'>): number =>
    test.reussi ? Math.max(0, Math.floor(test.dr / 2)) : 0;

/** Ce qu'une Bénédiction gagne à chaque amélioration (p. 220). */
const GAINS_DE_BENEDICTION: Record<AxeDePriere, { nombre: number; unite: string }> = {
    portee: { nombre: 6, unite: 'mètre' },
    cible: { nombre: 1, unite: '' },
    duree: { nombre: 6, unite: 'Round' },
};

/** « 6 mètres », « 1 heure », « 1 ». Une formule (« (Bonus de Sociabilité) Rounds ») ou une phrase n'en est pas. */
function lireLaMesure(texte: string): { nombre: number; unite: string } | null {
    const lu = /^(\d+)(?:\s+(m|km|mètre|kilomètre|round|minute|heure|jour)s?)?$/i.exec(texte);
    return lu && { nombre: Number(lu[1]), unite: lu[2] ?? '' };
}

function direLaMesure(nombre: number, unite: string): string {
    if (!unite) return String(nombre);
    return `${nombre} ${unite}${nombre > 1 && !/^k?m$/i.test(unite) ? 's' : ''}`;
}

/** Une valeur que rien n'allonge : le prêtre lui-même, ou une durée qui n'en est pas une. */
const FIGEES: Record<AxeDePriere, RegExp> = {
    portee: /^vous$/i,
    cible: /^vous$/i,
    duree: /^instantanée?$/i,
};

/** Ce qu'un Miracle n'ajoute pas à lui-même : ces mots ne portent aucune valeur. */
const SANS_VALEUR = /^(contact|spéciale?|zone d['’]effet)$/i;

/**
 * La portée, la cible ou la durée d'une prière après `fois` améliorations. `null` : elle ne s'allonge pas, donc
 * ce choix ne se propose pas.
 *
 * `base` est ce que la fiche porte, un texte libre. Quand GM-OS n'y lit pas un nombre (une formule, une case
 * vide), il écrit l'augmentation à côté au lieu de deviner un total.
 */
export function augmenterLaPriere(nature: NatureDePriere, axe: AxeDePriere, base: string | undefined, fois: number): string | null {
    const texte = (base ?? '').normalize('NFC').trim();
    if (FIGEES[axe].test(texte)) return null;
    const mesure = lireLaMesure(texte);

    if (nature === 'miracle') {
        if (SANS_VALEUR.test(texte)) return null;
        if (fois < 1) return texte;
        if (mesure) return direLaMesure(mesure.nombre * (1 + fois), mesure.unite);
        return `${texte || 'valeur de base'} × ${1 + fois}`;
    }

    if (fois < 1) return texte;
    const { nombre, unite } = GAINS_DE_BENEDICTION[axe];
    // Une Bénédiction au Contact part de zéro : + 4 DR portent la Guérison à 12 mètres (p. 220).
    if (axe === 'portee' && /^contact$/i.test(texte)) return direLaMesure(nombre * fois, unite);
    const memeUnite = mesure && (mesure.unite.toLowerCase() === unite.toLowerCase() || (axe === 'portee' && /^m$/i.test(mesure.unite)));
    if (memeUnite) return direLaMesure(mesure.nombre + nombre * fois, mesure.unite);
    return `${texte} + ${direLaMesure(nombre * fois, unite)}`.trim();
}

/** Pourquoi les dieux s'irritent ; une seule Colère, même quand les deux raisons sont là. */
export type CauseDeColere = 'maladresse' | 'peche';

/**
 * Un Test de Prière appelle-t-il la Colère des dieux (p. 217-218, C11) ? Sur une Maladresse, ou quand le dé des
 * unités est inférieur ou égal aux Points de Péché, **même si le Test est réussi**.
 *
 * Un 0 aux unités vaut 10 (David, 31/12/2026) : lu 0, il punirait un jet sur dix du prêtre sans Péché.
 */
export function colereDesDieux(test: Pick<TestDeWarhammer, 'double' | 'reussi' | 'de'>, peche: number): CauseDeColere | null {
    if (critiqueOuMaladresse(test) === 'maladresse') return 'maladresse';
    return (test.de % 10 || 10) <= peche ? 'peche' : null;
}

/** Le nombre à lire sur la table : le d100, + 10 par Point de Péché (p. 218). 151 et plus : la dernière ligne. */
export const lireLaColere = (de: number, peche: number): number => (de === 0 ? 100 : de) + 10 * Math.max(0, peche);

/** La Colère subie, un Point de Péché s'en va, sans passer sous 0 (p. 218). Les effets se lisent **avant**. */
export const pecheApresLaColere = (peche: number): number => Math.max(0, peche - 1);
