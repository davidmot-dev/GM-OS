/**
 * **Les cercles de portée d'un pion** — chantier « L'échelle des cartes et les portées des
 * pilotes », T15 (C15).
 *
 * Un cercle par bande du jeu, au seuil où elle finit : contact, courte, moyenne, longue ;
 * l'extrême est ce qui reste au-delà du dernier. Les seuils sont ceux que compare
 * `GridEngine.getRangeInfo` (repli par défaut et plancher du contact compris) : un pion posé
 * juste en deçà d'un cercle est dans sa bande pour la règle, le pupitre et le Cortex.
 *
 * Pas de cercles quand la carte ne peut pas les tracer : carte sans valeur d'une case (sauf pour
 * un jeu qui compte en cases), jeu à zones ou abstrait, jeu à portée d'arme (les seuils viennent
 * de l'arme, choisie au pupitre), unité illisible.
 */

import { PORTEES_PAR_DEFAUT, type RangeCategory } from '../../tactical-ai/logic/GridEngine';
import type { TacticalConfig } from '../../../types/drivers';
import { convertir, echelleDUnAncienPreset, lireUniteDuJeu, valeurEstSupposee, type EchelleDeCarte, type UniteDeLongueur } from './echelle';
import type { RaisonSansBande } from './porteeEntre';

export interface CercleDePortee {
    category: RangeCategory;
    label: string;
    modifier: number;
    rayonEnPixels: number;
}

export interface CerclesDePortee {
    cercles: CercleDePortee[];
    /** La bande au-delà du dernier cercle (l'extrême) ; `null` sans cercles. */
    auDela: { category: RangeCategory; label: string; modifier: number } | null;
    raison: RaisonSansBande | null;
    /** La valeur d'une case n'est que supposée : les cercles sont « environ ». */
    supposee: boolean;
    /** Le pilote ne dit pas comment il compte : le calcul d'avant (en cases). */
    faconNonDite: boolean;
}

const ANNEAUX: [keyof TacticalConfig['ranges'], RangeCategory][] = [
    ['contact', 'Contact'], ['courte', 'Courte'], ['moyenne', 'Moyenne'], ['longue', 'Longue'],
];

export function cerclesDePortee(contexte: {
    echelle: EchelleDeCarte | null;
    gridSize: number;
    tactical?: TacticalConfig;
}): CerclesDePortee {
    const { tactical } = contexte;
    const echelle = contexte.echelle ?? echelleDUnAncienPreset(contexte.gridSize > 0 ? contexte.gridSize : 50);
    const facon = tactical?.mesure ?? null;
    const rien = (raison: RaisonSansBande): CerclesDePortee => ({ cercles: [], auDela: null, raison, supposee: false, faconNonDite: false });

    if (facon === 'zones' || facon === 'abstraite' || facon === 'arme') return rien(facon);

    let uniteDuJeu: UniteDeLongueur = 'cases';
    if (facon === 'distance') {
        const lue = lireUniteDuJeu(tactical?.uniteDeDistance);
        if (lue === null) return rien('unite-inconnue');
        uniteDuJeu = lue;
    }
    // Combien de pixels pour une unité du jeu.
    let pixelsParUnite: number;
    if (uniteDuJeu === 'cases') {
        pixelsParUnite = echelle.caseEnPixels;
    } else {
        if (echelle.valeurDUneCase === null) return rien('sans-valeur');
        const valeurDUneCase = convertir(echelle.valeurDUneCase, echelle.unite, uniteDuJeu);
        if (valeurDUneCase === null || !(valeurDUneCase > 0)) return rien('unite-inconnue');
        pixelsParUnite = echelle.caseEnPixels / valeurDUneCase;
    }

    const ranges = { ...PORTEES_PAR_DEFAUT, ...(tactical?.ranges ?? {}) };
    const cercles: CercleDePortee[] = [];
    let precedent = 0;
    for (const [cle, category] of ANNEAUX) {
        const bande = ranges[cle];
        let seuil = Number(bande.maxUnits);
        // Le plancher du contact, comme `getRangeInfo` : une unité au moins, en cases seulement.
        if (cle === 'contact' && uniteDuJeu === 'cases') seuil = Math.max(seuil, 1);
        const rayon = seuil * pixelsParUnite;
        if (!Number.isFinite(rayon) || !(rayon > precedent)) continue;
        cercles.push({ category, label: bande.label || category, modifier: bande.modifier, rayonEnPixels: rayon });
        precedent = rayon;
    }
    const extreme = ranges.extreme;
    return {
        cercles,
        auDela: cercles.length ? { category: 'Extrême', label: extreme.label || 'Extrême', modifier: extreme.modifier } : null,
        raison: null,
        supposee: uniteDuJeu !== 'cases' && valeurEstSupposee(echelle),
        faconNonDite: facon === null,
    };
}
