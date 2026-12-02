import React, { useState } from 'react';
import { BedDouble, HeartPulse, Flame } from 'lucide-react';
import { DiceEngine } from '../../dice/DiceEngine';
import { useJournalStore } from '../../journal/useJournalStore';
import { useCombatStore } from '../useCombatStore';
import { ecrireLaFicheDuCombattant } from '../ficheDesCombattants';
import { jugerPendragon, LIBELLES_DE_PENDRAGON } from '../../dice/systemes/pendragon';
import { lireLaSanteDePendragon, type RegleDesBlessuresDePendragon } from '../logic/blessuresDePendragon';
import { premiersSoins, semaineDePendragon } from '../logic/soinsDePendragon';
import type { Combatant } from '../types';

/**
 * **La santé de Pendragon sur la carte de combat** — C3, 02/12/2026, à la demande de David (« fais C1
 * puis C2 puis C3 »). Trois gestes, chacun avec sa ligne au journal (`logic/soinsDePendragon.ts`) :
 *
 * - **Premiers soins** sur une blessure choisie : le test du soigneur (−10 sur soi-même), la case
 *   s'efface quel que soit le résultat — une seule tentative (p. 199) ;
 * - **Aggravation** : 1 à 3 points sans blessure (p. 192) ;
 * - **Dimanche midi** : la Chirurgie d'un Affaibli, la détérioration, la guérison naturelle (p. 194,
 *   198-199) ; Affaibli se décoche après une Chirurgie réussie, la moitié des points de vie retrouvée.
 *
 * Les points de vie bougent par `applyDamage` (la porte des blessures de C1) ; la fiche, par son
 * écrivain (`ecrireLaFicheDuCombattant`). La carte ne paraît que sur un combattant blessé ou Affaibli.
 */
const entier = (v: unknown) => Math.max(0, Math.trunc(Number(v) || 0));
const bouton = 'flex items-center gap-1 rounded border border-app-border/50 px-2 py-0.5 text-ui-10 hover:border-accent/50 hover:text-accent disabled:opacity-40';
const champ = 'w-12 rounded border border-app-border bg-app-bg px-1 py-0.5 text-center';

export const SanteDePendragon: React.FC<{
    combattant: Combatant;
    regle: RegleDesBlessuresDePendragon;
    valeurs: Record<string, unknown>;
}> = ({ combattant, regle, valeurs }) => {
    const blessures = regle.cases.map((c, i) => ({ champ: c, rang: i + 1, valeur: entier(valeurs[c]) })).filter(b => b.valeur > 0);
    const sante = lireLaSanteDePendragon(regle, valeurs);
    const affaibli = valeurs[regle.affaibli] === true || valeurs[regle.affaibli] === 'true';
    const guerison = regle.guerison ? entier(valeurs[regle.guerison]) : entier(Number(valeurs[regle.constitution ?? '']) / 5);
    const [blessureChoisie, setBlessureChoisie] = useState('');
    const [soigneur, setSoigneur] = useState(entier(valeurs.skills_first_aid_value) || 10);
    const [surSoi, setSurSoi] = useState(false);
    const [aggravation, setAggravation] = useState(1);
    const [chirurgie, setChirurgie] = useState(entier(valeurs.skills_surgery_value) || 10);
    const [dernier, setDernier] = useState<string | null>(null);

    const blesse = blessures.length > 0 || affaibli || (sante.pv !== undefined && sante.total !== undefined && sante.pv < sante.total);
    if (!blesse) return null;
    const nom = combattant.name;
    const noter = (titre: string, texte: string) => {
        useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${nom} — ${titre}`, content: texte, sceneId: useCombatStore.getState().sceneId ?? undefined });
        setDernier(texte);
    };
    const ecrire = (maj: Record<string, string | number | boolean>) => ecrireLaFicheDuCombattant(combattant, maj);
    const appliquer = (montant: number, type: string) => useCombatStore.getState().applyDamage(montant, type, [combattant.id]);
    const cible = blessures.find(b => b.champ === blessureChoisie) ?? blessures[0];

    const soigner = () => {
        if (!cible) return;
        const test = jugerPendragon(DiceEngine.roll(20), soigneur - (surSoi ? 10 : 0));
        const r = premiersSoins(test, guerison, cible.valeur, () => DiceEngine.roll(3));
        // Une seule tentative par blessure : sa case s'efface quel que soit le résultat (p. 199).
        ecrire({ [cible.champ]: '', ...(r.affaibli ? { [regle.affaibli]: true } : {}) });
        if (r.rendus > 0) appliquer(-r.rendus, 'Soin');
        if (r.perte > 0) appliquer(r.perte, 'Sans blessure');
        noter('Premiers soins', `Blessure ${cible.rang} (${cible.valeur}) : ${LIBELLES_DE_PENDRAGON[test.issue]} — ${test.de} sur ${test.valeur}${surSoi ? ' (sur soi-même, −10)' : ''}. ${r.texte}`);
        setBlessureChoisie('');
    };
    const aggraver = () => {
        appliquer(aggravation, 'Aggravation');
        setDernier(`Aggravation : ${aggravation} point${aggravation > 1 ? 's' : ''} sans blessure (p. 192).`);
    };
    const semaine = () => {
        const test = affaibli && chirurgie > 0 ? jugerPendragon(DiceEngine.roll(20), chirurgie) : null;
        const r = semaineDePendragon({ affaibli, chirurgie: test, guerison, pv: sante.pv ?? 0, total: sante.total ?? sante.pv ?? 0, d6: () => DiceEngine.roll(6) });
        if (r.deterioration > 0) appliquer(r.deterioration, 'Détérioration');
        if (r.gain > 0) appliquer(-r.gain, 'Soin');
        if (r.gueri) ecrire({ [regle.affaibli]: false });
        noter('la semaine', `${test ? `Chirurgie : ${LIBELLES_DE_PENDRAGON[test.issue]} — ${test.de} sur ${test.valeur}. ` : ''}${r.texte}`);
    };

    return (
        <div data-sante-de-pendragon={combattant.id} className="mx-3 my-2 space-y-1.5 rounded-lg border border-app-border/40 p-2 text-ui-10">
            <p className="font-black uppercase tracking-widest text-app-text">
                Santé — {sante.pv ?? '?'} / {sante.total ?? '?'} PV{affaibli ? ' · Affaibli' : ' · Bonne Santé'}
            </p>
            {blessures.length > 0 && (
                <p data-blessures-de-pendragon className="text-app-muted">Blessures : {blessures.map(b => `${b.rang} : ${b.valeur}`).join(' · ')}</p>
            )}
            {blessures.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    <select aria-label="Blessure à soigner" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={cible?.champ ?? ''}
                        onChange={e => setBlessureChoisie(e.target.value)}>
                        {blessures.map(b => <option key={b.champ} value={b.champ}>Blessure {b.rang} ({b.valeur})</option>)}
                    </select>
                    <label className="flex items-center gap-1" title="La valeur de Premiers soins de celui qui soigne (p. 199).">Premiers soins
                        <input aria-label="Premiers soins du soigneur" type="number" min={0} className={champ} value={soigneur} onChange={e => setSoigneur(entier(e.target.value))} />
                    </label>
                    <label className="flex items-center gap-1"><input type="checkbox" aria-label="Sur soi-même" checked={surSoi} onChange={e => setSurSoi(e.target.checked)} /> sur soi-même (−10)</label>
                    <button type="button" className={bouton} onClick={soigner} data-premiers-soins><HeartPulse size={11} /> Soigner</button>
                </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
                <select aria-label="Points d’aggravation" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={aggravation}
                    onChange={e => setAggravation(Number(e.target.value))}>
                    {[1, 2, 3].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                <button type="button" className={bouton} onClick={aggraver} data-aggravation
                    title="Activité alors qu’il est blessé ou Affaibli : 1 point, jusqu’à 3 pour une activité violente, sans blessure (p. 192-193)."><Flame size={11} /> Aggravation</button>
                {affaibli && (
                    <label className="flex items-center gap-1" title="La valeur de Chirurgie de celui qui soigne ; 0 : pas de Chirurgie cette semaine (p. 198-199).">Chirurgie
                        <input aria-label="Chirurgie du soigneur" type="number" min={0} className={champ} value={chirurgie} onChange={e => setChirurgie(entier(e.target.value))} />
                    </label>
                )}
                <button type="button" className={bouton} onClick={semaine} data-dimanche-midi
                    title="Une semaine de repos : la Chirurgie d’un Affaibli, la détérioration, puis la guérison naturelle (p. 194, 198-199)."><BedDouble size={11} /> Dimanche midi</button>
            </div>
            {dernier && <p data-dernier-soin className="text-app-muted">{dernier}</p>}
        </div>
    );
};
