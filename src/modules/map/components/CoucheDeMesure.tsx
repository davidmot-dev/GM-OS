import React from 'react';
import type { MesureProjetee } from '../echelle/mesureProjetee';

/**
 * **Le dessin de la règle et des cercles** — chantier « L'échelle des cartes et les portées
 * des pilotes », T14, T15 et T18 (C10, C15, C22).
 *
 * Un seul dessin pour le meneur (`MapCanvas`) et pour la table (`PlayerMapCanvas`, au Player
 * Hub et à la projection) : la table voit exactement ce que le meneur voit. Les traits et les
 * textes gardent la même taille à l'écran quel que soit le zoom (`zoom`).
 */
export interface CoucheDeMesureProps {
    mesure: MesureProjetee;
    zoom: number;
    largeur: number;
    hauteur: number;
}

export const CoucheDeMesure: React.FC<CoucheDeMesureProps> = ({ mesure, zoom, largeur, hauteur }) => {
    const z = zoom > 0 ? zoom : 1;
    const { regle, cercles } = mesure;
    return (
        <>
            {cercles && cercles.cercles.length > 0 && (
                <svg
                    data-cercles-de-portee
                    className="absolute inset-0 z-[45] pointer-events-none overflow-visible"
                    width={largeur}
                    height={hauteur}
                >
                    {cercles.cercles.map((cercle, i) => {
                        const avant = i === 0 ? 0 : cercles.cercles[i - 1].rayonEnPixels;
                        return (
                            <g key={cercle.category} data-cercle={cercle.category}>
                                <circle
                                    cx={cercles.centre.x} cy={cercles.centre.y} r={cercle.rayonEnPixels}
                                    className="stroke-accent fill-accent"
                                    fillOpacity={0.03} strokeOpacity={0.7} strokeWidth={1.5 / z}
                                />
                                <text
                                    x={cercles.centre.x} y={cercles.centre.y - (avant + cercle.rayonEnPixels) / 2}
                                    textAnchor="middle" dominantBaseline="middle"
                                    className="fill-accent font-mono" fontSize={12 / z}
                                >
                                    {cercle.label}
                                </text>
                            </g>
                        );
                    })}
                    {cercles.auDela && (
                        <text
                            x={cercles.centre.x}
                            y={cercles.centre.y - cercles.cercles[cercles.cercles.length - 1].rayonEnPixels - 14 / z}
                            textAnchor="middle" dominantBaseline="middle"
                            className="fill-accent font-mono" fontSize={12 / z}
                        >
                            {cercles.auDela}
                        </text>
                    )}
                </svg>
            )}

            {/* La règle : « 34 m — Moyenne (−2) » au milieu du trait. */}
            {regle && (
                <>
                    <svg
                        data-regle-de-mesure
                        className="absolute inset-0 z-50 pointer-events-none overflow-visible"
                        width={largeur}
                        height={hauteur}
                    >
                        <line
                            x1={regle.a.x} y1={regle.a.y} x2={regle.b.x} y2={regle.b.y}
                            className="stroke-accent"
                            strokeWidth={3 / z}
                            strokeDasharray={`${10 / z} ${6 / z}`}
                        />
                        <circle cx={regle.a.x} cy={regle.a.y} r={5 / z} className="fill-accent" />
                        <circle cx={regle.b.x} cy={regle.b.y} r={5 / z} className="fill-accent" />
                    </svg>
                    <div
                        data-libelle-de-la-regle
                        className="absolute z-50 pointer-events-none whitespace-nowrap rounded border border-accent bg-app-bg/90 px-2 py-0.5 font-mono text-ui-12 text-accent shadow-glow-accent"
                        style={{
                            left: (regle.a.x + regle.b.x) / 2,
                            top: (regle.a.y + regle.b.y) / 2,
                            transform: `translate(-50%, -50%) scale(${1 / z})`,
                        }}
                    >
                        {regle.texte}
                    </div>
                </>
            )}
        </>
    );
};

export default CoucheDeMesure;
