import React, { useState } from 'react';
import { Hand } from 'lucide-react';
import { useCombatStore } from '../useCombatStore';
import { DiceEngine } from '../../dice/DiceEngine';
import { lireLesDegats, type Camp, type SaisieDuTour } from '../logic/tourDePendragon';
import {
    ACTIONS_DE_SAISIE, TABLE_7_3, degatsDeRixe, desDeChute, direLaSaisie, jugerLaSaisie, seLibere, valeurVisee, type ActionDeSaisie,
} from '../logic/rixeDePendragon';

/**
 * **La saisie de Pendragon** — 02/12/2026, à la demande de David (« passe à la rixe avancée »). Sous le
 * tour de combat, quand Saisir l'emporte (choisir l'action de la table 7.3, p. 146), ou quand Se libérer
 * l'emporte (dépasser la FOR de qui tient, p. 147). Les dés de la saisie ignorent l'armure et ne blessent
 * pas ; au double, les dégâts de Rixe, et les dégâts de chute, s'appliquent **sans armure** (p. 146, 194).
 */
export const SaisieDePendragon: React.FC<{
    saisie: SaisieDuTour;
    noms: Record<Camp, string>;
    valeurs: Record<Camp, Record<string, unknown>>;
    ids: Record<Camp, string | undefined>;
}> = ({ saisie, noms, valeurs, ids }) => {
    const deLui = valeurs[saisie.auteur];
    const deLaCible = valeurs[saisie.cible];
    const auteur = noms[saisie.auteur], cible = noms[saisie.cible];
    const liberer = saisie.genre === 'liberer';
    const [action, setAction] = useState<ActionDeSaisie>('maintenir');
    const viseeDe = (a: ActionDeSaisie) => (liberer ? valeurVisee('maintenir', deLaCible) : valeurVisee(a, deLaCible));
    const [visee, setVisee] = useState<number | null>(viseeDe('maintenir'));
    // Les dés de dégâts normaux, +2D6 sur un critique (p. 146).
    const [des, setDes] = useState(Math.max(0, lireLesDegats('', deLui).des) + (saisie.critique ? 2 : 0));
    const [monte, setMonte] = useState(false);
    const [lances, setLances] = useState<number[] | null>(null);
    const [chute, setChute] = useState<number[] | null>(null);
    const [faits, setFaits] = useState<string[]>([]);
    const rixe = degatsDeRixe(deLui);
    const cibleId = ids[saisie.cible];
    const total = lances ? lances.reduce((s, d) => s + d, 0) : null;
    const sansJet = !liberer && action === 'jeter';
    const issue = sansJet ? 'reussie' : total !== null && visee !== null ? jugerLaSaisie(total, visee) : null;
    const nChute = !liberer && issue && issue !== 'rate' ? desDeChute(action, monte) : 0;

    const choisir = (a: ActionDeSaisie) => { setAction(a); setVisee(viseeDe(a)); setLances(null); setChute(null); setFaits([]); };
    const appliquer = (n: number, quoi: string) => {
        if (!cibleId || n <= 0) return;
        useCombatStore.getState().applyDamage(n, 'Dégâts', [cibleId]);
        setFaits(f => [...f, `${n} ${quoi} à ${cible} : la blessure est sur sa fiche.`]);
    };
    const champ = 'w-14 rounded border border-app-border bg-app-bg px-1 py-0.5 text-center';
    const bouton = 'flex items-center gap-1 rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent disabled:opacity-40';
    const fort = 'flex items-center gap-1.5 rounded-lg border border-accent/60 px-3 py-1 font-black uppercase tracking-wider text-accent disabled:opacity-40';
    const entier = (v: string) => Math.max(0, Math.trunc(Number(v)) || 0);

    return (
        <div data-saisie-de-pendragon={saisie.genre} className="space-y-1.5 rounded border border-app-border/40 p-2">
            <p className="font-black text-app-text">{liberer ? `${auteur} tente de se libérer de ${cible}` : `${auteur} saisit ${cible}`}{saisie.critique ? ' — critique, +2D6' : ''}</p>
            <div className="flex flex-wrap items-center gap-3">
                {!liberer && (
                    <label className="flex items-center gap-1">Action de Saisie
                        <select aria-label="Action de Saisie" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={action}
                            onChange={e => choisir(e.target.value as ActionDeSaisie)}>
                            {ACTIONS_DE_SAISIE.map(a => <option key={a} value={a}>{TABLE_7_3[a].libelle}</option>)}
                        </select>
                    </label>
                )}
                {!sansJet && (
                    <label className="flex items-center gap-1" title={liberer ? 'La FOR de qui tient (p. 147).' : `Table 7.3 : ${TABLE_7_3[action].cible} de ${cible}.`}>
                        À dépasser ({liberer ? 'FOR' : TABLE_7_3[action].cible})
                        <input aria-label="Valeur à dépasser" type="number" min={0} className={champ} value={visee ?? ''}
                            onChange={e => { setVisee(e.target.value === '' ? null : entier(e.target.value)); }} />
                    </label>
                )}
                {!sansJet && (
                    <label className="flex items-center gap-1" title="Les dés de dégâts normaux, +2D6 sur un critique ; ils ignorent l’armure et ne blessent pas (p. 146).">D6
                        <input aria-label="Dés de la saisie" type="number" min={0} className={champ} value={des}
                            onChange={e => { setDes(entier(e.target.value)); setLances(null); }} />
                    </label>
                )}
                {!liberer && (action === 'plaquer' || action === 'jeter') && (
                    <label className="flex items-center gap-1">
                        <input type="checkbox" aria-label="Cible à cheval" checked={monte} onChange={e => { setMonte(e.target.checked); setChute(null); }} />
                        {cible} était à cheval
                    </label>
                )}
                {!sansJet && (
                    <button type="button" className={bouton} data-lancer-la-saisie onClick={() => { setLances(Array.from({ length: des }, () => DiceEngine.roll(6))); setChute(null); setFaits([]); }}>
                        <Hand size={11} /> Lancer {des}D6
                    </button>
                )}
                {lances && <span className="text-app-muted">Dés : {lances.join(', ') || '—'} = {total}</span>}
            </div>
            {sansJet && <p className="text-app-muted">Jeter à terre ne se lance pas : {cible} doit avoir été soulevé au préalable (p. 146).</p>}
            {!sansJet && visee === null && <p className="text-app-muted">La fiche de {cible} ne porte pas cette valeur : saisissez-la.</p>}
            {liberer && total !== null && visee !== null && (
                <p data-issue-de-la-saisie className="text-app-text">{seLibere(total, visee)
                    ? `${auteur} se libère (${total} contre FOR ${visee}).`
                    : `${auteur} reste tenu (${total} sans dépasser FOR ${visee}) (p. 147).`}</p>
            )}
            {!liberer && issue && (sansJet || (total !== null && visee !== null)) && (
                <p data-issue-de-la-saisie className="text-app-text">{sansJet ? `${TABLE_7_3.jeter.resultat}.` : direLaSaisie(action, issue, saisie.critique, auteur, cible, rixe)}
                    {action === 'plaquer' && monte && issue !== 'rate' ? ' Un cavalier qui en plaque un autre réussit un test d’Équitation, sans quoi il subit lui aussi la chute (p. 147).' : ''}
                    {action === 'soulever' && issue !== 'rate' ? ' Depuis la selle, soulever un adversaire à pied demande des TAI cumulées du cavalier et de sa monture 1,5 fois plus grandes (p. 147).' : ''}
                </p>
            )}
            {!liberer && action === 'maintenir' && <p className="text-app-muted">Cinq fois plus grand en TAI, on maintient d’une main sans pénalité ; cinq fois plus petit, on ne maintient pas du tout (p. 147).</p>}
            <div className="flex flex-wrap items-center gap-3">
                {!liberer && issue === 'double' && (
                    cibleId ? <button type="button" className={fort} data-appliquer-rixe-de-saisie disabled={faits.some(f => f.includes('de Rixe'))}
                        onClick={() => appliquer(rixe, 'de Rixe')}><Hand size={12} /> Appliquer {rixe} de Rixe, sans armure</button>
                    : <span className="text-app-muted">{cible} n’est pas dans Combat-OS : {rixe} de Rixe, sans armure, à reporter.</span>
                )}
                {nChute > 0 && (
                    <button type="button" className={bouton} data-lancer-la-chute onClick={() => setChute(Array.from({ length: nChute }, () => DiceEngine.roll(6)))}>
                        Lancer la chute {nChute}D6
                    </button>
                )}
                {chute && (cibleId
                    ? <button type="button" className={fort} data-appliquer-la-chute disabled={faits.some(f => f.includes('de chute'))}
                        onClick={() => appliquer(chute.reduce((s, d) => s + d, 0), 'de chute')}>Appliquer {chute.reduce((s, d) => s + d, 0)} de chute, sans armure</button>
                    : <span className="text-app-muted">{chute.reduce((s, d) => s + d, 0)} de chute, sans armure, à reporter sur la fiche de {cible}.</span>)}
            </div>
            {faits.map(f => <p key={f} data-saisie-appliquee className="font-black text-etat-succes">{f}</p>)}
        </div>
    );
};
