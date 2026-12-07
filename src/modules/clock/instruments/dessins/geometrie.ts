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
