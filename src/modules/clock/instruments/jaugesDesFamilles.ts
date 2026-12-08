import type { FormeDeJauge, SilhouetteDuReservoir } from '../components/formesDeJauge';
import type { FamilleDInstrument } from './familles';

/**
 * **Les jauges que chaque famille suggère** — chantier § 331, T7 et T8
 * (08/12/2026, David : « fait T7 T8 »).
 *
 * Tiré de la colonne « Jauges et alternatives » du catalogue (§ 3 du dossier),
 * jeu par jeu, regroupé par famille : Dune et Pénombre ont leur colonne, Argyropée
 * et Cthulhu Hack leurs secteurs, Degenesis son manomètre, RuneQuest et Vampire
 * leur réservoir, Rêve de Dragon son disque illustré.
 *
 * ⚠️ **Une suggestion n'est jamais appliquée d'office** (C2, § 1 « Portée ») :
 * le choix de la forme marque les formes suggérées, et c'est le meneur qui
 * clique. Une jauge existante garde sa forme quand la famille change.
 */
export const JAUGES_SUGGEREES: Record<FamilleDInstrument, readonly FormeDeJauge[]> = {
    terminal: ['barre', 'anneau'],
    console: ['barre', 'aiguille'],
    'mecanique-moderne': ['barre', 'aiguille', 'secteurs', 'reservoir'],
    gousset: ['aiguille', 'barre'],
    solaire: ['anneau', 'reservoir'],
    sablier: ['secteurs', 'reservoir'],
    astrolabe: ['anneau', 'secteurs', 'reservoir'],
    neutre: ['anneau', 'barre', 'points'],
};

/**
 * **La silhouette du réservoir, par famille.** La jarre de RuneQuest (correction
 * de David sur la planche du 07/12 : « jarre ou amphore pour l'Oxygène »), la
 * colonne minérale de Dune et de Pénombre ; ailleurs, la fiole graduée.
 */
export function silhouettePourLaFamille(famille: FamilleDInstrument | null | undefined): SilhouetteDuReservoir {
    if (famille === 'solaire') return 'jarre';
    if (famille === 'sablier') return 'colonne';
    return 'tube';
}
