import type { ClockTheme } from '../../../store/useClockStore';

/**
 * **Les familles d'instruments de Clock-OS** — chantier § 331, T3.
 *
 * David, 07/12/2026 : « Ok » — les couleurs viennent du thème du jeu, et une
 * poignée de **familles de forme** au lieu de 24 habillages ; puis, sur les
 * planches Stitch, « Garder » pour chacune et « Oui je garde ». Une famille ne
 * fixe que la **forme** de l'horloge, du minuteur et des jauges ; couleurs,
 * polices et ornements viennent des jetons du thème actif.
 *
 * ⚠️ **Le dessin ne change jamais la valeur.** Une famille est une donnée
 * d'affichage : elle ne touche ni l'heure, ni la durée, ni la marche du
 * minuteur, ni les segments, ni les visibilités (C3). Elle ne voyage pas avec la
 * campagne (décision du 07/12 : pas d'étage « campagne »).
 *
 * La table jeu → famille (T10) et les dessins (T5 à T7) viennent après ; ce
 * fichier pose le contrat et la règle de résolution.
 */
export const FAMILLES_D_INSTRUMENTS = [
    /** Numérique segmenté, décompte de procédure — Alien, Blade Runner, Shadowrun, Traveller, Delta Green. */
    'terminal',
    /** Bandes et arcs de console — Star Trek (équerres reprises des modules LCARS de GM-OS). */
    'console',
    /** Aiguilles géométriques, chronomètre — COC, Vampire, Cthulhu Hack, Degenesis, NOC, Torg. */
    'mecanique-moderne',
    /** Montre de gousset, chronographe à petit cadran — Crimes. */
    'gousset',
    /** Disque solaire stylisé, clepsydre — RuneQuest, Barbarians of Lemuria. */
    'solaire',
    /** Cadran gravé, sablier — Dune, Symbaroum, Argyropée, Pénombre. */
    'sablier',
    /** Astrolabe, roue des heures nommées — Nephilim, Pendragon, Rêve de Dragon. */
    'astrolabe',
    /** Le rendu historique de GM-OS (thèmes moderne, old style, cyberpunk) — BRP, Within, jeu inconnu. */
    'neutre',
] as const;

export type FamilleDInstrument = (typeof FAMILLES_D_INSTRUMENTS)[number];

export const estUneFamille = (valeur: unknown): valeur is FamilleDInstrument =>
    typeof valeur === 'string' && (FAMILLES_D_INSTRUMENTS as readonly string[]).includes(valeur);

/** D'où vient la famille retenue — pour que l'écran de choix (T8) puisse le dire. */
export type OrigineDeLaFamille = 'choix' | 'jeu' | 'neutre';

export interface InstrumentResolu {
    famille: FamilleDInstrument;
    origine: OrigineDeLaFamille;
    /**
     * **Le repli historique** : la famille neutre se dessine avec l'un des trois
     * thèmes d'avant ce chantier, pour qu'une installation existante s'ouvre à
     * l'identique (dossier § 0, « Fin de T1 »). Absent pour les autres familles.
     */
    themeHistorique?: ClockTheme;
}

/**
 * **Quelle famille dessine cet instrument ?** Le choix explicite du meneur,
 * sinon la famille du jeu actif, sinon le neutre (décision du 07/12/2026).
 *
 * Une valeur inconnue — un réglage écrit par une version plus récente, une
 * table de jeu qui nomme une famille retirée — **ne bloque jamais l'ouverture** :
 * elle est ignorée comme si elle était absente (C1).
 */
export function resoudreLInstrument(entree: {
    choix?: unknown;
    familleDuJeu?: unknown;
    theme: ClockTheme;
}): InstrumentResolu {
    const [famille, origine]: [FamilleDInstrument, OrigineDeLaFamille] =
        estUneFamille(entree.choix) ? [entree.choix, 'choix']
            : estUneFamille(entree.familleDuJeu) ? [entree.familleDuJeu, 'jeu']
                : ['neutre', 'neutre'];
    return famille === 'neutre' ? { famille, origine, themeHistorique: entree.theme } : { famille, origine };
}
