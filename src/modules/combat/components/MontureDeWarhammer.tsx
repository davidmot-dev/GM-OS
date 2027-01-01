import React, { useState } from 'react';
import type { Combatant } from '../types';
import { useCombatStore } from '../useCombatStore';

/**
 * **« À cheval » sur la carte de combat** — Warhammer, 01/01/2027, tâche T14 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (C31, C32). La Force de la monture ne sert
 * qu'en Charge : vide, rien d'autre ne manque.
 */
export const MontureDeWarhammer: React.FC<{ combattant: Combatant }> = ({ combattant }) => {
    const mettreEnSelle = useCombatStore(s => s.mettreEnSelle);
    const monture = combattant.warhammer?.monture;
    const [saisie, setSaisie] = useState<string | null>(null);
    const poser = () => {
        if (saisie === null) return;
        const force = Number(saisie);
        mettreEnSelle(combattant.id, saisie.trim() !== '' && Number.isInteger(force) && force > 0 && force <= 200 ? { force } : {});
        setSaisie(null);
    };
    return (
        <span data-monture-de-warhammer className="flex basis-full flex-wrap items-center gap-3">
            <button type="button" aria-pressed={!!monture} onClick={() => { setSaisie(null); mettreEnSelle(combattant.id, monture ? null : {}); }}
                className={`flex min-h-[44px] items-center rounded-lg border px-4 text-ui-11 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                    monture ? 'border-accent bg-accent text-app-on-accent' : 'border-app-border/50 text-app-text/70 hover:border-accent/50'}`}>
                À cheval
            </button>
            {monture && (
                <label className="flex items-center gap-2 text-ui-11 text-app-text/70">
                    Force de la monture
                    <input type="number" min={1} max={200} value={saisie ?? monture.force ?? ''} onChange={e => setSaisie(e.target.value)}
                        onBlur={poser} onKeyDown={e => { if (e.key === 'Enter') poser(); }}
                        className="min-h-[44px] w-20 rounded-lg border border-app-border/50 bg-app-bg/60 px-3 font-mono text-sm font-bold text-app-text focus:border-accent/50 focus:outline-none" />
                </label>
            )}
        </span>
    );
};
