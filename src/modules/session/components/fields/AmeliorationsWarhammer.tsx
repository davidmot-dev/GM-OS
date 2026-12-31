import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Bouton } from '../../../../components/socle';

/**
 * **Placer ses améliorations** — 31/12/2026, tâche T7 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md`. David a pris « A, avec le tableau des
 * améliorations […] pris à B » : une ligne par grandeur, sa valeur de base, un compteur, la valeur obtenue. Le
 * compteur dit ce que des boutons cachaient : la même amélioration se prend plusieurs fois (p. 220).
 *
 * Le même tableau servira aux Sorts (lot C).
 */
export interface LigneAAmeliorer {
    cle: string;
    label: string;
    base: string;
    /** La valeur après `fois` améliorations ; `null` : cette grandeur ne s'allonge pas. */
    obtenir: (fois: number) => string | null;
}

export const AmeliorationsWarhammer: React.FC<{
    total: number;
    lignes: readonly LigneAAmeliorer[];
    joueur?: boolean;
    /** Le choix, dit au journal du meneur : « Cibles 1 → 2 ». */
    retenir: (texte: string) => void;
}> = ({ total, lignes, joueur = false, retenir }) => {
    const [prises, setPrises] = useState<Record<string, number>>({});
    const [retenu, setRetenu] = useState('');
    const placees = lignes.reduce((n, l) => n + (prises[l.cle] ?? 0), 0), restantes = total - placees;
    const changer = (cle: string, pas: number) => setPrises(p => ({ ...p, [cle]: (p[cle] ?? 0) + pas }));
    const texte = lignes.filter(l => prises[l.cle]).map(l => `${l.label} : ${l.base || '—'} → ${l.obtenir(prises[l.cle])}`).join(' · ');
    const carre = 'flex h-11 w-11 items-center justify-center rounded border border-app-border/60 hover:border-accent disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent';
    return (
        <section data-ameliorations-warhammer aria-label="Améliorations" className="flex flex-col gap-2 rounded-lg border border-app-border/40 bg-app-bg/60 p-3">
            <p className="text-ui-11 font-black uppercase tracking-widest text-app-text/70" aria-live="polite">
                {`${total} amélioration${total > 1 ? 's' : ''} ${restantes === 0 ? `placée${total > 1 ? 's' : ''}` : placees === 0 ? 'au choix' : `au choix, ${restantes} à placer`}`}
            </p>
            <table className="w-full text-left text-sm">
                <thead className="text-xs text-app-text/60">
                    {/* `sr-only` sur le `th` le sortirait du tableau, et décalerait l'en-tête d'une colonne. */}
                    <tr><th className="py-1 font-normal">De base</th><th><span className="sr-only">Nombre</span></th><th className="py-1 pl-2 font-normal">Obtenu</th></tr>
                </thead>
                <tbody>
                    {lignes.map(l => {
                        const fois = prises[l.cle] ?? 0, possible = l.obtenir(1) !== null;
                        return (
                            <tr key={l.cle} data-axe={l.cle} className={`border-t border-app-border/40 ${possible ? '' : 'text-app-text/50'}`}>
                                <td className="py-1 pr-2"><span className="block text-xs text-app-text/60">{l.label}</span>{l.base || '—'}</td>
                                <td className="p-1">
                                    {possible ? (
                                        <span className="flex items-center gap-2">
                                            <button type="button" className={carre} aria-label={`${l.label} : une de moins`} disabled={!fois} onClick={() => changer(l.cle, -1)}><Minus size={14} aria-hidden /></button>
                                            <output className="w-5 text-center font-mono font-black">{fois}</output>
                                            <button type="button" className={carre} aria-label={`${l.label} : une de plus`} disabled={restantes < 1} onClick={() => changer(l.cle, 1)}><Plus size={14} aria-hidden /></button>
                                        </span>
                                    ) : '—'}
                                </td>
                                <td data-obtenu className={`py-1 pl-2 ${fois ? 'font-black' : ''}`}>{fois ? l.obtenir(fois) : l.base || '—'}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            {texte && (
                <div className="flex flex-wrap items-center justify-end gap-3">
                    {retenu === texte ? <span role="status" className="text-xs text-app-text/70">{joueur ? 'Dit au meneur.' : 'Noté au journal.'}</span>
                        : <Bouton cibleTactile onClick={() => { retenir(texte); setRetenu(texte); }}>{joueur ? 'Dire au meneur' : 'Noter au journal'}</Bouton>}
                </div>
            )}
        </section>
    );
};
