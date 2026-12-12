/**
 * **Le geste de la règle de mesure** — chantier « L'échelle des cartes et les portées des
 * pilotes », T14 (C10). Un bout de règle posé sur un pion s'aimante à son centre : on mesure
 * « d'un pion à un autre » sans viser au pixel.
 */

import type { PointDeCarte } from './echelle';

/** Le rayon d'un pion affiché (`MapTokenNode` : 48 px × taille, centré sur `x`, `y`). */
const RAYON_D_UN_PION = 24;

export function aimanterAuPion(
    point: PointDeCarte,
    pions: readonly { x: number; y: number; size?: number }[],
): PointDeCarte {
    let plusProche: { x: number; y: number } | null = null;
    let ecart = Infinity;
    for (const pion of pions) {
        const d = Math.hypot(pion.x - point.x, pion.y - point.y);
        if (d <= RAYON_D_UN_PION * (pion.size ?? 1) && d < ecart) {
            plusProche = pion;
            ecart = d;
        }
    }
    return plusProche ? { x: plusProche.x, y: plusProche.y } : { x: point.x, y: point.y };
}
