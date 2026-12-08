/** La géométrie des cadrans de Clock-OS (§ 331, T5) : pure, sans composant. */

/** Un point du cercle, l'angle compté depuis midi dans le sens horaire. */
export const point = (cx: number, cy: number, r: number, angle: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
};

/** Un arc de cercle SVG, de `debut` à `fin` en degrés depuis midi. */
export function arc(cx: number, cy: number, r: number, debut: number, fin: number): string {
    const balayage = Math.max(0, Math.min(359.999, fin - debut));
    const a = point(cx, cy, r, debut);
    const b = point(cx, cy, r, debut + balayage);
    return `M ${a.x} ${a.y} A ${r} ${r} 0 ${balayage > 180 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

/** Les chiffres romains d'un cadran de douze heures. */
export const ROMAINS = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

/** Un secteur d'anneau, entre les rayons `r1` < `r2`, de `debut` à `fin` (T6, la roue des heures). */
export function secteur(cx: number, cy: number, r1: number, r2: number, debut: number, fin: number): string {
    const balayage = Math.max(0, Math.min(359.999, fin - debut));
    const grand = balayage > 180 ? 1 : 0;
    const a = point(cx, cy, r2, debut);
    const b = point(cx, cy, r2, debut + balayage);
    const c = point(cx, cy, r1, debut + balayage);
    const d = point(cx, cy, r1, debut);
    return `M ${a.x} ${a.y} A ${r2} ${r2} 0 ${grand} 1 ${b.x} ${b.y} L ${c.x} ${c.y} A ${r1} ${r1} 0 ${grand} 0 ${d.x} ${d.y} Z`;
}

/**
 * **Le chemin d'un texte posé sur un cercle**, lisible à l'endroit : dans le
 * sens horaire en haut de la roue, à rebours en bas — sinon les noms du bas
 * se liraient la tête en bas.
 */
export function cheminDeTexte(cx: number, cy: number, r: number, debut: number, fin: number): { d: string; enBas: boolean } {
    const milieu = (debut + fin) / 2;
    const enBas = milieu > 90 && milieu < 270;
    if (!enBas) return { d: arc(cx, cy, r, debut, fin), enBas };
    const a = point(cx, cy, r, fin);
    const b = point(cx, cy, r, debut);
    return { d: `M ${a.x} ${a.y} A ${r} ${r} 0 ${fin - debut > 180 ? 1 : 0} 0 ${b.x} ${b.y}`, enBas };
}
