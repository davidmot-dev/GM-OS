import React, { useState } from 'react';
import { ecrireLaFicheDuCombattant } from '../ficheDesCombattants';
import { blesserLeDestrierDu } from '../destrierDuCombattant';
import type { Combatant } from '../types';
import { destrierSuivi, DESTRIER_A_ZERO, lireLeDestrier } from '../logic/destrierDePendragon';

/**
 * **Le destrier blessé** — 02/12/2026, à la demande de David (« les points de vie du destrier ») ;
 * p. 181. Le bloc de la carte d'un combattant de Pendragon, et l'écrivain que le tir et la lance plantée
 * appellent (`blesserLeDestrierDu`, dans `destrierDuCombattant.ts`) quand ils touchent le cheval.
 */

export const DestrierDePendragon: React.FC<{ combattant: Combatant; valeurs: Record<string, unknown> }> = ({ combattant, valeurs }) => {
    const [points, setPoints] = useState(1);
    const [dernier, setDernier] = useState<string | null>(null);
    if (!destrierSuivi(valeurs)) return null;
    const e = lireLeDestrier(valeurs);
    const restants = e.pv !== null ? e.pv - e.perdus : null;
    const bouton = 'rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent disabled:opacity-40';
    return (
        <div data-destrier-pendragon className="space-y-1 rounded border border-app-border/40 p-2 text-ui-11">
            <p className="font-black text-app-text">Destrier{restants !== null ? ` — ${restants} / ${e.pv} points de vie` : ''}{e.calme ? ' · calmé' : ''}</p>
            {e.perdus > 0 && (
                <p data-destrier-perdus className="text-app-muted">{e.perdus} perdus pendant ce combat : Contrôler sa monture se lance à −{e.perdus} (p. 181).</p>
            )}
            <div className="flex flex-wrap items-center gap-2">
                <input aria-label="Points perdus par le destrier" type="number" min={1} value={points}
                    className="w-14 rounded border border-app-border bg-app-bg px-1 py-0.5 text-center"
                    onChange={e2 => setPoints(Math.max(0, Math.trunc(Number(e2.target.value)) || 0))} />
                <button type="button" className={bouton} disabled={points <= 0} data-blesser-le-destrier
                    title="Les points qui passent son armure naturelle (« Destrier — Armure »)."
                    onClick={() => setDernier(blesserLeDestrierDu(combattant, points))}>Blesser le destrier</button>
                <button type="button" className={bouton} data-destrier-a-zero disabled={e.perdus === 0 && !e.calme}
                    title="Le cheval soigné, ou le combat fini : les points perdus reviennent à zéro."
                    onClick={() => { ecrireLaFicheDuCombattant(combattant, DESTRIER_A_ZERO); setDernier(null); }}>Remettre à zéro</button>
            </div>
            {dernier && <p data-destrier-dernier className="text-app-text">{dernier}</p>}
        </div>
    );
};
