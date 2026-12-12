import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMediaUrl } from '../../hooks/useMediaUrl';
import { useFermetureParEchap } from '../../hooks/useFermetureParEchap';
import type { TacticalConfig } from '../../types/drivers';
import type { EchelleDeCarte } from '../../modules/map/echelle/echelle';
import {
    AUCUN_TOUCHER, mesureDeLaTablette, pointSurLImage, toucherSuivant, type TouchersDeLaRegle,
} from '../../modules/map/echelle/regleDeLaTablette';

/**
 * **La vue de mesure de la tablette** — chantier « L'échelle des cartes et les portées des
 * pilotes », T19 (C21), d'après `stitch-3-tablette.jpg`.
 *
 * L'image de la carte en grand ; le joueur touche deux points, la règle se trace et dit
 * « 34 m — Moyenne (−2) » dans le jeu de son personnage ; un troisième toucher recommence.
 * La règle reste sur cette tablette : elle n'est envoyée à personne.
 *
 * ⛔ Contexte non sûr : un simple `click` et `getBoundingClientRect`, rien d'autre.
 */
export interface HubRegleDeLAtlasProps {
    image: string;
    titre: string;
    echelle: EchelleDeCarte;
    tactical: TacticalConfig | undefined;
    onFermer: () => void;
}

export const HubRegleDeLAtlas: React.FC<HubRegleDeLAtlasProps> = ({ image, titre, echelle, tactical, onFermer }) => {
    const { t, i18n } = useTranslation('modules');
    const adresse = useMediaUrl(image);
    const [reelle, setReelle] = useState({ largeur: 0, hauteur: 0 });
    const [touchers, setTouchers] = useState<TouchersDeLaRegle>(AUCUN_TOUCHER);

    // Échap range la règle et revient à la lecture, sans fermer la carte.
    useFermetureParEchap(true, onFermer, 'Règle de la tablette');

    const mesure = mesureDeLaTablette(touchers, echelle, tactical, t, i18n.language);
    const enPourcents = (p: { x: number; y: number }) => ({
        left: `${(p.x / (reelle.largeur || 1)) * 100}%`,
        top: `${(p.y / (reelle.hauteur || 1)) * 100}%`,
    });

    return (
        <div className="flex flex-col items-center gap-2" data-regle-de-la-tablette>
            <div className="relative inline-block max-w-full">
                <img
                    src={adresse || undefined}
                    alt={titre}
                    draggable={false}
                    onLoad={e => setReelle({ largeur: e.currentTarget.naturalWidth, hauteur: e.currentTarget.naturalHeight })}
                    onClick={e => {
                        const point = pointSurLImage(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect(), reelle);
                        if (point) setTouchers(avant => toucherSuivant(avant, point));
                    }}
                    className="block h-auto max-h-[70dvh] w-auto max-w-full cursor-crosshair select-none"
                />
                {reelle.largeur > 0 && touchers.a && (
                    <svg
                        className="pointer-events-none absolute inset-0 size-full overflow-visible"
                        viewBox={`0 0 ${reelle.largeur} ${reelle.hauteur}`}
                        preserveAspectRatio="none"
                    >
                        {touchers.b && (
                            <line
                                x1={touchers.a.x} y1={touchers.a.y} x2={touchers.b.x} y2={touchers.b.y}
                                className="stroke-accent" strokeWidth={3} strokeDasharray="10 6"
                                vectorEffect="non-scaling-stroke"
                            />
                        )}
                    </svg>
                )}
                {reelle.largeur > 0 && [touchers.a, touchers.b].map((p, i) => p && (
                    <span
                        key={i}
                        data-point-de-la-regle
                        className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-app-bg bg-accent"
                        style={enPourcents(p)}
                    />
                ))}
                {mesure && touchers.a && touchers.b && (
                    <div
                        data-libelle-de-la-regle
                        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border border-accent bg-app-bg/90 px-2 py-1 font-mono text-[16px] text-accent"
                        style={enPourcents({ x: (touchers.a.x + touchers.b.x) / 2, y: (touchers.a.y + touchers.b.y) / 2 })}
                    >
                        {mesure.texte}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HubRegleDeLAtlas;
