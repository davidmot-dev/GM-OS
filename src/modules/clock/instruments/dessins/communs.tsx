import React from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * **Ce que les dessins de T5 partagent** (chantier § 331).
 *
 * Les couleurs viennent **des jetons du thème actif** (`--app-accent`,
 * `--app-surface`, `--etat-danger`…), jamais d'une palette propre à la famille
 * (David, 07/12/2026 : « Ok » — les couleurs du thème, des familles de forme).
 * Pas de `color-mix` : le Chromium des Fire HD 8 ne le connaît pas (§ 1 bis du
 * 15/11) ; une transparence se fait par `opacity` ou `fill-opacity`.
 */

/**
 * **L'alarme se voit sans la couleur** (C11, planches d'alarme choisies par
 * David le 07/12) : une icône ⚠ et un contour en tirets, en plus du rouge.
 */
export const CadreDAlarme: React.FC<{ alarme: boolean; className?: string; children: React.ReactNode }> = ({ alarme, className = '', children }) => (
    <div
        data-alarme={alarme ? 'oui' : undefined}
        className={`relative ${alarme ? 'outline-dashed outline-2 outline-offset-4 outline-etat-danger' : ''} ${className}`}
    >
        {alarme && (
            /* Sur le coin du contour, détachée du dessin : dedans, la barre du coude la cachait (capture du 07/12). */
            <AlertTriangle aria-label="Alarme" role="img" size={30} className="absolute -right-4 -top-4 z-10 rounded-full bg-app-bg p-1 text-etat-danger" />
        )}
        {children}
    </div>
);

/*
  **Des chiffres à segments**, pour la famille Terminal : sept barres par
  chiffre, les éteintes laissées en filigrane comme sur un afficheur réel.
  Dessinés en SVG plutôt qu'avec une police « 7 segments », qu'il faudrait
  installer et charger hors ligne (C13).
*/
const SEGMENTS: Record<string, [number, number, number, number]> = {
    a: [10, 2, 30, 8], b: [40, 10, 8, 32], c: [40, 48, 8, 32], d: [10, 80, 30, 8],
    e: [2, 48, 8, 32], f: [2, 10, 8, 32], g: [10, 41, 30, 8],
};
const ALLUMES: Record<string, string> = {
    '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
    '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
};
const LARGEUR_CHIFFRE = 50;
const LARGEUR_DEUX_POINTS = 20;
const ECART = 8;

export const ChiffresSegmentes: React.FC<{ texte: string; className?: string }> = ({ texte, className = '' }) => {
    let x = 0;
    const formes: React.ReactNode[] = [];
    [...texte].forEach((car, i) => {
        if (car === ':') {
            formes.push(<g key={i} transform={`translate(${x} 0)`}><circle cx={10} cy={28} r={5} /><circle cx={10} cy={62} r={5} /></g>);
            x += LARGEUR_DEUX_POINTS + ECART;
            return;
        }
        const allumes = ALLUMES[car] ?? '';
        formes.push(
            <g key={i} transform={`translate(${x} 0)`}>
                {Object.entries(SEGMENTS).map(([nom, [sx, sy, l, h]]) => (
                    <rect key={nom} x={sx} y={sy} width={l} height={h} rx={3} fillOpacity={allumes.includes(nom) ? 1 : 0.08} />
                ))}
            </g>,
        );
        x += LARGEUR_CHIFFRE + ECART;
    });
    return (
        <span className={`inline-flex ${className}`}>
            <span className="sr-only">{texte}</span>
            <svg aria-hidden="true" viewBox={`0 0 ${Math.max(1, x - ECART)} 90`} className="h-full w-auto" fill="currentColor">{formes}</svg>
        </span>
    );
};
