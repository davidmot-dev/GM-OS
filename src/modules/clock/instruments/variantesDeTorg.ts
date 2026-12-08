import type { FamilleDInstrument } from './familles';
import { familleDuJeu, formeDuCorpus } from './familleDuJeu';

/**
 * **Les variantes de Torg, par Cosm** — chantier § 331, T12 (08/12/2026, David :
 * « Commencé t11 et t12 »).
 *
 * Torg traverse plusieurs réalités dans une même scène ; sa famille d'office
 * reste la mécanique moderne (Terre Prime). Le dossier (§ 3, « Torg : variantes
 * proposées ») donne pour chaque Cosm une direction ; chacune tombe sur une
 * famille déjà dessinée — on n'invente pas de neuvième dessin.
 *
 * Deux usages :
 * - **un raccourci du choix du meneur**, posé instrument par instrument dans les
 *   galeries de Clock-OS ;
 * - **« Automatique » suit le Cosm en cours** (David, 08/12/2026 : « tu as le
 *   lien entre les cosm et Clock OS ? », puis « oui vas-y ») : le Cosm de la
 *   scène en cours, sinon celui de la campagne (`idsDesCosmsCourants`, la règle
 *   des Lois du Monde) donne la famille du jeu (`familleDuJeuEtDuCosm`). Un
 *   instrument choisi à la main garde son choix.
 */
export const VARIANTES_DE_TORG: readonly { cosm: string; famille: FamilleDInstrument }[] = [
    /** Moderne, montre et chronomètre. */
    { cosm: 'terre-prime', famille: 'mecanique-moderne' },
    /** Médiéval, sablier et disque gravé. */
    { cosm: 'aysle', famille: 'sablier' },
    /** Pulp, chronomètre Art déco et cadran de machine. */
    { cosm: 'empire-du-nil', famille: 'gousset' },
    /** Numérique technique, géométrie gothique contenue. */
    { cosm: 'cyberpapaute', famille: 'terminal' },
    /** Numérique contemporain, instrumentation de laboratoire. */
    { cosm: 'pan-pacifica', famille: 'terminal' },
    /** Instrument industriel sombre, pression et témoins techniques. */
    { cosm: 'tharkold', famille: 'mecanique-moderne' },
    /** Cycle solaire, marques de pierre et réservoir stylisé. */
    { cosm: 'terre-vivante', famille: 'solaire' },
    /** Horlogerie ancienne inquiétante, bois sombre et cadran patiné. */
    { cosm: 'orrorsh', famille: 'gousset' },
];

/** Le jeu de la campagne est-il Torg ? Même forme réduite que la table jeu → famille. */
export const estTorg = (corpus: string | null | undefined): boolean => !!corpus && formeDuCorpus(corpus) === 'torg';

/**
 * Les identifiants du pilote qui ne sont pas ceux d'ici : le pilote Torg nomme
 * Terre Prime « Prime Terre » (`prime-terre`) ; les sept autres sont les mêmes.
 */
const ALIAS_DES_COSMS: Readonly<Record<string, string>> = { 'prime-terre': 'terre-prime' };

/** La famille d'un Cosm, par son identifiant dans le pilote ; `null` pour un Cosm inconnu. */
export function familleDuCosm(id: string | null | undefined): FamilleDInstrument | null {
    if (!id) return null;
    const cle = ALIAS_DES_COSMS[id] ?? id;
    return VARIANTES_DE_TORG.find(v => v.cosm === cle)?.famille ?? null;
}

/**
 * **La famille du jeu, Cosm compris** : sous Torg, celle du Cosm en cours (le
 * premier d'une zone mixte, celui que la scène nomme d'abord) ; sinon, ou sans
 * Cosm connu, la table jeu → famille.
 */
export function familleDuJeuEtDuCosm(corpus: string | null | undefined, cosm: string | null | undefined): FamilleDInstrument | null {
    return (estTorg(corpus) ? familleDuCosm(cosm) : null) ?? familleDuJeu(corpus);
}
