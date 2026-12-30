import React, { useState } from 'react';
import { Bouton } from '../../../components/socle';
import { finDuRoundDeWarhammer, type FinDuRound } from '../logic/coupsDeWarhammer';
import { useCombatStore } from '../useCombatStore';

/**
 * **La fin du Round de Warhammer** — 30/12/2026, tâche T6 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md` (C17). Qui n'a gagné aucun Avantage
 * dans le Round, ou le finit en infériorité numérique, en perd un (p. 164). GM-OS sait le premier et
 * coche ; l'infériorité, c'est David qui la voit. Rien ne bouge avant « Appliquer ».
 */
const Reglement: React.FC<{ fin: FinDuRound }> = ({ fin }) => {
    const clore = useCombatStore(s => s.cloreLeRoundDeWarhammer);
    const [regles, setRegles] = useState<Record<string, boolean>>({});
    const perd = (a: FinDuRound['avantages'][number]) => regles[a.id] ?? a.perd;
    return (
        <section data-fin-du-round aria-label={`Fin du Round ${fin.round}`} className="mb-6 flex flex-col gap-3 rounded-xl border border-accent/40 bg-app-surface/40 p-4 text-sm">
            <h3 className="text-ui-11 font-black uppercase tracking-widest text-accent">Fin du Round {fin.round}</h3>
            {fin.avantages.length > 0 && (
                <div className="flex flex-col">
                    <p className="text-ui-11 text-app-text/60">Perd 1 Avantage qui n’en a pas gagné, ou finit en infériorité numérique (p. 164).</p>
                    {fin.avantages.map(a => (
                        <label key={a.id} className="flex min-h-[44px] cursor-pointer items-center gap-2">
                            <input type="checkbox" className="h-5 w-5 shrink-0 accent-accent" checked={perd(a)} onChange={e => setRegles({ ...regles, [a.id]: e.target.checked })} />
                            <span className="flex-1">{a.nom}{a.perd ? '' : <span className="text-ui-11 text-app-text/50"> · en a gagné</span>}</span>
                            <span className="font-mono font-black">{a.avantage}{perd(a) ? ` → ${a.avantage - 1}` : ''}</span>
                        </label>
                    ))}
                </div>
            )}
            {fin.rappels.length > 0 && (
                <ul className="flex flex-col gap-1 text-ui-11">
                    {fin.rappels.map(r => <li key={`${r.id}-${r.etat}`}><strong>{r.nom}, {r.etat}</strong> : {r.texte}.</li>)}
                </ul>
            )}
            <div className="flex flex-wrap justify-end gap-2">
                {fin.avantages.length > 0 && <Bouton cibleTactile onClick={() => clore(fin.round, [])}>Ignorer</Bouton>}
                <Bouton variante="accent" cibleTactile onClick={() => clore(fin.round, fin.avantages.filter(perd).map(a => a.id))}>
                    {fin.avantages.length > 0 ? 'Appliquer' : 'Vu'}
                </Bouton>
            </div>
        </section>
    );
};

export const FinDuRoundDeWarhammer: React.FC = () => {
    const combattants = useCombatStore(s => s.combatants);
    const round = useCombatStore(s => s.round);
    const fin = finDuRoundDeWarhammer(combattants, round);
    // La clé : les cases d'un Round ne passent pas au suivant.
    return fin ? <Reglement key={fin.round} fin={fin} /> : null;
};
