import React, { useState } from 'react';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useCombatStore } from '../useCombatStore';
import { useCombatSpirituelStore } from '../useCombatSpirituelStore';
import { exorciser } from '../combatSpirituel';
import { lireLaPossession } from '../logic/possessionDeRuneQuest';
import type { Combatant } from '../types';
import BandeauDePossession from './BandeauDePossession';

/**
 * **La possession, sur la carte du combattant** — RuneQuest, registre § 319, T4 (05/12/2026).
 * Dessin Stitch choisi par David le 05/12 (`documentation/Planning/stitch/combat/runequest-possession-bandeau.jpg`,
 * « Les deux, titre neutre ») : sous « Blessures qui durent », le bandeau à filet mûre — qui possède,
 * ce que cela fait (p. 370-371), les PM gardés —, puis **Exorciser** contre l'exorciste choisi (C6,
 * L3), ou, pendant l'exorcisme, qui affronte l'esprit. Le titre est neutre : la fiche ne dit pas le
 * genre du personnage.
 */

const PossessionDuCombattant: React.FC<{ combatant: Combatant; valeurs: Record<string, unknown> }> = ({ combatant, valeurs }) => {
    const regle = useSessionOSStore(s => s.getActiveDriver())?.combat?.combatSpirituel;
    const combattants = useCombatStore(s => s.combatants);
    const possesseurs = useCombatSpirituelStore(s => s.possesseurs);
    const paires = useCombatSpirituelStore(s => s.paires);
    const [choix, setChoix] = useState('');
    const [message, setMessage] = useState<string | null>(null);
    const possession = regle ? lireLaPossession(valeurs) : undefined;
    if (!possession) return null;

    const parId = new Map(combattants.map(c => [c.id, c]));
    // L'esprit sorti de ce corps, s'il est encore au plateau : un seul exorcisme à la fois (C6).
    const [espritId] = Object.entries(possesseurs).find(([eid, p]) => p.hoteId === combatant.id && parId.has(eid)) ?? [];
    const paire = espritId ? Object.values(paires).find(p => p.attaquantId === espritId || p.cibleId === espritId) : undefined;
    const exorciste = paire ? parId.get(paire.attaquantId === espritId ? paire.cibleId : paire.attaquantId) : undefined;

    // L3 : tout combattant du plateau sauf l'hôte, et sauf un possesseur sorti pour un autre exorcisme.
    const candidats = combattants.filter(c => c.id !== combatant.id && !possesseurs[c.id]);
    const retenu = candidats.some(c => c.id === choix) ? choix : candidats[0]?.id ?? '';
    const exorciserLe = () => {
        const r = exorciser(combatant.id, retenu);
        setMessage(r.ok ? null : r.raison);
    };

    return (
        <div data-possession className="mx-3 my-1 space-y-1.5 text-ui-10">
            <span className="stitch-label text-app-text">Possession (p. 370)</span>
            <BandeauDePossession possession={possession} />
            {espritId ? (
                <p data-exorcisme-en-cours className="font-bold text-etat-alerte">
                    Exorcisme en cours : {exorciste ? `${exorciste.name} affronte ${parId.get(espritId)?.name}` : `${parId.get(espritId)?.name} est sorti du corps`} au combat spirituel.
                </p>
            ) : (
                <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor={`exorciste-${combatant.id}`} className="text-ui-11 text-app-text">
                        Qui affronte le possesseur ? (un chaman, ou un esprit adéquat, p. 358)
                    </label>
                    <select id={`exorciste-${combatant.id}`} value={retenu} onChange={e => setChoix(e.target.value)}
                        className="rounded-sm border border-app-border bg-app-surface px-1.5 py-0.5 text-ui-11 text-app-text">
                        {candidats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <button type="button" onClick={exorciserLe} disabled={!retenu}
                        title="Le possesseur reparaît, avec les PM qu’il a gardés, engagé au combat spirituel contre l’exorciste (p. 358, 371)."
                        className="rounded-sm bg-accent px-2 py-0.5 text-ui-11 font-bold text-app-on-accent hover:opacity-90 disabled:opacity-40">
                        Exorciser
                    </button>
                </div>
            )}
            {message && <p role="status" className="text-etat-alerte">{message}</p>}
        </div>
    );
};

export default PossessionDuCombattant;
