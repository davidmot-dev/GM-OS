import React from 'react';
import { Circle, RectangleHorizontal, MoreHorizontal, Gauge, FlaskConical, PieChart } from 'lucide-react';
import { FORMES_DE_JAUGE, type FormeDeJauge } from './formesDeJauge';

/**
 * **Le choix de la forme d'une jauge — un seul sélecteur, deux emplois.**
 *
 * Il sert à la création d'une jauge et au changement d'avis sur une jauge
 * existante. Deux copies auraient fini par ne plus proposer les mêmes formes,
 * ou les mêmes dans un autre ordre : *quand une liste est écrite deux fois,
 * c'est la divergence qu'on planifie.*
 */

const APPARENCE: Record<FormeDeJauge, { icone: React.ReactNode; nom: string; dit: string }> = {
    anneau: {
        icone: <Circle size={12} />,
        nom: 'Anneau',
        dit: 'Anneau segmenté — le compte circulaire, l’idiome du jeu de rôle',
    },
    barre: {
        icone: <RectangleHorizontal size={12} />,
        nom: 'Barre',
        dit: 'Barre segmentée — la seule qui reste lisible à dix ou douze segments',
    },
    points: {
        icone: <MoreHorizontal size={12} />,
        nom: 'Points',
        dit: 'Points — le plus net à petite taille, pensé pour la tablette',
    },
    aiguille: {
        icone: <Gauge size={12} />,
        nom: 'Aiguille',
        dit: 'Cadran à aiguille — une pression qui monte, plutôt qu’un compte de coups',
    },
    reservoir: {
        icone: <FlaskConical size={12} />,
        nom: 'Réservoir',
        dit: 'Réservoir gradué — un liquide qui baisse ou monte ; jarre, colonne ou fiole selon le jeu',
    },
    secteurs: {
        icone: <PieChart size={12} />,
        nom: 'Secteurs',
        dit: 'Disque en secteurs — des parts pleines ou vides, le compte au centre',
    },
};

interface ChoixDeLaFormeProps {
    valeur: FormeDeJauge;
    onChoisir: (forme: FormeDeJauge) => void;
    /** `true` sur une carte de jauge, où la place manque : icônes seules. */
    compact?: boolean;
    /**
     * Les formes que suggère la famille du jeu (§ 331, T8) : marquées d'un
     * point, jamais choisies à la place du meneur.
     */
    suggerees?: readonly FormeDeJauge[];
    /** Le nom de la famille, pour le dire au survol. */
    nomDeLaFamille?: string;
}

export const ChoixDeLaForme: React.FC<ChoixDeLaFormeProps> = ({ valeur, onChoisir, compact = false, suggerees = [], nomDeLaFamille }) => (
    /* Hors carte, deux colonnes : quatre libellés côte à côte débordaient de la
       colonne de configuration (« Points » coupé, barre de défilement). Six
       formes depuis le 08/12 (§ 331, T7) : trois rangées de deux. */
    <div className={compact ? 'flex gap-0.5' : 'grid grid-cols-2 gap-1'} role="group" aria-label="Forme de la jauge">
        {FORMES_DE_JAUGE.map((forme) => {
            const { icone, nom, dit } = APPARENCE[forme];
            const actif = valeur === forme;
            const suggeree = suggerees.includes(forme);
            return (
                <button
                    key={forme}
                    onClick={(e) => { e.stopPropagation(); onChoisir(forme); }}
                    title={suggeree ? `${dit} — suggérée${nomDeLaFamille ? ` par l’instrument ${nomDeLaFamille}` : ''}` : dit}
                    data-suggeree={suggeree || undefined}
                    aria-pressed={actif}
                    aria-label={nom}
                    className={`relative flex items-center justify-center gap-1.5 rounded-md border transition-all ${
                        compact ? 'p-1' : 'min-w-0 px-2 py-1.5'
                    } ${actif
                        ? 'bg-accent/20 border-accent/60 text-accent'
                        : 'bg-app-bg/50 border-app-border text-app-text/40 hover:text-app-text hover:border-accent/30'}`}
                >
                    {icone}
                    {!compact && <span className="text-ui-9 font-bold uppercase tracking-wider">{nom}</span>}
                    {suggeree && <span aria-hidden="true" className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-accent" />}
                </button>
            );
        })}
    </div>
);

export default ChoixDeLaForme;
