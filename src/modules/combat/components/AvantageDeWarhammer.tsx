import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { BORNES_DU_CHOIX } from '../../dice/systemes/jetDeWarhammer';
import { etatsPortes, malusDeLEtat, malusDesEtats, nommerLEtat } from '../../dice/systemes/etatsDeWarhammer';
import type { Combatant } from '../types';
import { useCombatStore } from '../useCombatStore';

/**
 * **L'Avantage et les États sur la carte de combat** — Warhammer, 30/12/2026, tâche T6 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md` (C18, C22). Le compteur se corrige à
 * tout moment ; le coup porté et la perte d'un Point de Blessure le déplacent d'eux-mêmes (p. 164).
 */
const bouton = 'flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-app-border/50 text-app-text/70 hover:border-accent/50 hover:text-accent disabled:opacity-30';

export const AvantageDeWarhammer: React.FC<{ combattant: Combatant }> = ({ combattant }) => {
    const round = useCombatStore(s => s.round);
    const regler = useCombatStore(s => s.reglerLAvantage);
    const avantage = combattant.warhammer?.avantage ?? 0;
    const etats = etatsPortes(combattant.statuses).filter(e => e.malus);
    const pire = malusDesEtats(etats);
    return (
        <div data-avantage-de-warhammer role="group" aria-label={`Avantage de ${combattant.name}`} className="mx-3 my-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-ui-10 font-black uppercase tracking-widest text-app-text/60">Avantage</span>
            <button type="button" className={bouton} aria-label="Avantage : moins" disabled={avantage <= 0} onClick={() => regler(combattant.id, avantage - 1)}><Minus size={14} aria-hidden /></button>
            <output className="min-w-6 text-center font-mono text-lg font-black">{avantage}</output>
            <button type="button" className={bouton} aria-label="Avantage : plus" disabled={avantage >= BORNES_DU_CHOIX.avantage} onClick={() => regler(combattant.id, avantage + 1)}><Plus size={14} aria-hidden /></button>
            {avantage > 0 && (
                <span className="text-ui-11 text-app-text/60">
                    + {10 * avantage} en combat et en psychologie{combattant.warhammer?.gagneAuRound === round ? ' · gagné ce Round' : ''}
                </span>
            )}
            {etats.length > 0 && (
                <span data-malus-des-etats className="basis-full text-ui-11 text-app-text/70">
                    {etats.map(e => `${nommerLEtat(e)} − ${-malusDeLEtat(e)}${e.malus!.quand ? ` (${e.malus!.quand})` : ''}`).join(' · ')}
                    {etats.length > 1 && pire.etat ? ` — seul le pire compte : ${pire.etat}` : ''}
                </span>
            )}
        </div>
    );
};
