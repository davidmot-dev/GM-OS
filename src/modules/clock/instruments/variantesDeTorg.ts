import type { FamilleDInstrument } from './familles';
import { formeDuCorpus } from './familleDuJeu';

/**
 * **Les variantes de Torg, par Cosm** — chantier § 331, T12 (08/12/2026, David :
 * « Commencé t11 et t12 »).
 *
 * Torg traverse plusieurs réalités dans une même scène ; sa famille d'office
 * reste la mécanique moderne (Terre Prime). Le dossier (§ 3, « Torg : variantes
 * proposées ») donne pour chaque Cosm une direction ; chacune tombe sur une
 * famille déjà dessinée — on n'invente pas de neuvième dessin.
 *
 * ⚠️ **Jamais appliquée seule** : une variante est un raccourci du choix du
 * meneur, posé instrument par instrument (« la sélection reste par instrument
 * pour une scène traversant plusieurs réalités »). Changer de Cosm en jeu ne
 * change rien tant qu'il ne clique pas.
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
