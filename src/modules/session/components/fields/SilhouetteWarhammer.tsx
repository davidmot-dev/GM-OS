import React from 'react';
import { silhouetteDe, type RegleDesBlessuresDeWarhammer } from '../../../combat/logic/coupsDeWarhammer';
import {
    SILHOUETTES_DE_WARHAMMER, libelleDeZone, type SilhouetteDeWarhammer, type ZoneDeWarhammer,
} from '../../../dice/systemes/degatsDeWarhammer';

/**
 * **La silhouette de la cible, et la zone touchée** — 31/12/2026, tâche T12 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (C33). Commune au coup d'une arme et aux
 * Dégâts d'un Sort. Pages **imprimées** (PDF = imprimée + 2).
 */
type Formes = Partial<Record<ZoneDeWarhammer, React.ReactElement<React.SVGProps<SVGElement>>>>;

/** Toutes se dessinent face à nous : leur côté droit est à gauche de l'image. */
const DESSINS: Record<SilhouetteDeWarhammer, { boite: string; taille: string; formes: Formes }> = {
    humanoide: { boite: '0 0 72 138', taille: 'h-36 w-20', formes: {
        tete: <circle cx="36" cy="14" r="12" />,
        brasDroit: <rect x="5" y="28" width="14" height="46" rx="1" />,
        corps: <rect x="22" y="28" width="28" height="48" rx="1" />,
        brasGauche: <rect x="53" y="28" width="14" height="46" rx="1" />,
        jambeDroite: <rect x="22" y="79" width="13" height="56" rx="1" />,
        jambeGauche: <rect x="37" y="79" width="13" height="56" rx="1" />,
    } },
    // De face, le corps en retrait : les pattes avant encadrent la tête, les pattes arrière dépassent.
    quadrupede: { boite: '0 0 112 120', taille: 'h-32 w-28', formes: {
        corps: <rect x="28" y="22" width="56" height="44" rx="10" />,
        tete: <circle cx="56" cy="84" r="16" />,
        jambeDroite: <rect x="8" y="34" width="14" height="52" rx="3" />,
        jambeGauche: <rect x="90" y="34" width="14" height="52" rx="3" />,
        brasDroit: <rect x="24" y="70" width="13" height="46" rx="3" />,
        brasGauche: <rect x="75" y="70" width="13" height="46" rx="3" />,
    } },
    oiseau: { boite: '0 0 140 110', taille: 'h-28 w-36', formes: {
        tete: <circle cx="70" cy="15" r="12" />,
        corps: <ellipse cx="70" cy="54" rx="16" ry="24" />,
        brasDroit: <path d="M50 38 L4 24 L16 62 L51 64 Z" />,
        brasGauche: <path d="M90 38 L136 24 L124 62 L89 64 Z" />,
        jambeDroite: <rect x="57" y="81" width="9" height="26" rx="2" />,
        jambeGauche: <rect x="74" y="81" width="9" height="26" rx="2" />,
    } },
    serpent: { boite: '0 0 120 100', taille: 'h-28 w-32', formes: {
        corps: <path d="M36 14 H92 A20 20 0 0 1 92 54 H34 A6 6 0 0 0 34 66 H108 V80 H34 A20 20 0 0 1 34 40 H92 A6 6 0 0 0 92 28 H36 Z" />,
        tete: <ellipse cx="22" cy="21" rx="14" ry="10" />,
    } },
    araignee: { boite: '0 0 140 110', taille: 'h-28 w-36', formes: {
        jambeDroite: <path d="M56 46 L24 40 L8 60 M56 52 L20 58 L10 84 M56 40 L28 22 L10 28 M58 34 L42 10 L26 6 M84 46 L116 40 L132 60 M84 52 L120 58 L130 84 M84 40 L112 22 L130 28 M82 34 L98 10 L114 6" />,
        corps: <ellipse cx="70" cy="76" rx="22" ry="27" />,
        tete: <circle cx="70" cy="38" r="13" />,
    } },
};

export const DessinDeLaZone: React.FC<{ zone: ZoneDeWarhammer | null; silhouette: SilhouetteDeWarhammer }> = ({ zone, silhouette }) => {
    const { boite, taille, formes } = DESSINS[silhouette];
    return (
        <svg viewBox={boite} className={`${taille} shrink-0`} role="img" aria-label={`Zone touchée : ${zone ? libelleDeZone(zone, silhouette) : 'à choisir'}`}>
            {(Object.keys(formes) as ZoneDeWarhammer[]).map(cle => {
                const touchee = cle === zone, enTraits = silhouette === 'araignee' && cle === 'jambeDroite';
                return React.cloneElement(formes[cle]!, {
                    key: cle, strokeWidth: enTraits ? (touchee ? 5 : 3) : 1.5, stroke: 'currentColor', fill: touchee && !enTraits ? 'currentColor' : 'none',
                    className: touchee ? 'text-etat-danger' : 'text-app-text/40',
                });
            })}
        </svg>
    );
};

/** Pour ce coup seulement : la fiche de la créature, elle, la garde. */
export const ChoixDeLaSilhouette: React.FC<{
    regle: RegleDesBlessuresDeWarhammer;
    valeurs: Record<string, unknown>;
    silhouette: SilhouetteDeWarhammer;
    changer: (silhouette: SilhouetteDeWarhammer) => void;
    fige: boolean;
}> = ({ regle, valeurs, silhouette, changer, fige }) => {
    const { inconnue } = silhouetteDe(regle, valeurs);
    return (
        <label className="flex flex-col gap-1">
            <span className="font-black uppercase tracking-widest text-ui-9 text-app-text/60">Silhouette</span>
            <select disabled={fige} value={silhouette} onChange={e => changer(e.target.value as SilhouetteDeWarhammer)}
                className="min-h-[44px] rounded-lg border border-app-border/40 bg-app-bg/60 px-3 text-xs font-bold focus:outline-none focus:border-accent/50">
                {(Object.keys(SILHOUETTES_DE_WARHAMMER) as SilhouetteDeWarhammer[]).map(cle => <option key={cle} value={cle}>{SILHOUETTES_DE_WARHAMMER[cle].label}</option>)}
            </select>
            {inconnue && <span className="text-xs text-etat-alerte">La fiche dit « {inconnue} », que GM-OS ne connaît pas : lue comme un humanoïde.</span>}
            {silhouette === 'araignee' && <span className="text-xs text-app-text/60">Les PA des pattes se lisent à la jambe droite.</span>}
        </label>
    );
};
