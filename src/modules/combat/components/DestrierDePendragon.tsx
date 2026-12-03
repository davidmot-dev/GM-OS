import React, { useState } from 'react';
import { ecrireLaFicheDuCombattant } from '../ficheDesCombattants';
import { blesserLeDestrierDu } from '../destrierDuCombattant';
import { useJournalStore } from '../../journal/useJournalStore';
import { useCombatStore } from '../useCombatStore';
import { DiceEngine } from '../../dice/DiceEngine';
import { jugerPendragon, LIBELLES_DE_PENDRAGON } from '../../dice/systemes/pendragon';
import type { Combatant } from '../types';
import { chevalAZero, destrierSuivi, lireLeDestrier, semaineDuCheval } from '../logic/destrierDePendragon';
import {
    caracteristiquesDuDestrier, champsDEtat, EMPLACEMENTS, epuisement, guerisonDuCheval, LIBELLES_D_EPUISEMENT, LIBELLES_DES_EMPLACEMENTS,
    lireLeCheval, MONTURE_DU_JOUR, montureDuJour, pansage, TABLE_DES_CHEVAUX, type EmplacementDeCheval, type EtatDEpuisement,
} from '../logic/ecurieDePendragon';
import { premiersSoins } from '../logic/soinsDePendragon';

/**
 * **L'écurie de Pendragon** — 02/12/2026, à la demande de David (« commit et fait l'écurie ») ;
 * spécification `documentation/Planning/2026-12-02-ecurie-pendragon.md`, registre § 309. Elle remplace le
 * bloc « Destrier » (§ 308) sur la carte d'un combattant de Pendragon.
 *
 * Les cinq chevaux de la fiche, la **monture du jour** (que le combat monté lit), et pour le cheval choisi :
 * blesser, premiers soins (Équitation 15 ou plus, p. 187), pansage (table 10.6), épuisement (table 10.1),
 * la semaine (CON/5), remettre à zéro ; un type des tables 10.2 à 10.4 remplit sa ligne. Tout s'écrit par
 * l'écrivain de la fiche, en champs simples.
 */
const GRAVITE: Record<EtatDEpuisement, number> = { '': 0, fatigue: 1, epuise: 2, mort: 3 };
const entier = (v: unknown) => Math.max(0, Math.trunc(Number(v) || 0));

export const DestrierDePendragon: React.FC<{ combattant: Combatant; valeurs: Record<string, unknown> }> = ({ combattant, valeurs }) => {
    const monture = montureDuJour(valeurs);
    const [choisi, setChoisi] = useState<EmplacementDeCheval>(monture);
    const [points, setPoints] = useState(1);
    const [soigneur, setSoigneur] = useState(entier(valeurs.skills_first_aid_value) || 10);
    const [dernier, setDernier] = useState<string | null>(null);
    if (!destrierSuivi(valeurs)) return null;
    const chevaux = EMPLACEMENTS.map(e => ({ cheval: lireLeCheval(valeurs, e), etat: lireLeDestrier(valeurs, e) }))
        .filter(x => x.cheval.present || x.etat.perdus > 0);
    const courant = lireLeCheval(valeurs, choisi);
    const etat = lireLeDestrier(valeurs, choisi);
    const champs = champsDEtat(choisi);
    const equitation = entier(valeurs.skills_horsemanship_value);
    /*
      Toujours le combattant du magasin, pas celui reçu : deux gestes à la suite (épuisement puis pansage)
      écrivaient chacun sur l'ancienne fiche, et le second effaçait le premier (essai du 02/12).
    */
    const actuel = () => useCombatStore.getState().combatants.find(c => c.id === combattant.id) ?? combattant;
    const ecrire = (maj: Record<string, string | number | boolean>, texte: string) => {
        ecrireLaFicheDuCombattant(actuel(), maj);
        useJournalStore.getState().addEvent({ type: 'COMBAT', title: `${combattant.name} — ${courant.libelle}`, content: texte, sceneId: useCombatStore.getState().sceneId ?? undefined });
        setDernier(texte);
    };
    const test = (valeur: number, caracteristique = false) => jugerPendragon(DiceEngine.roll(20), valeur, { caracteristique });
    const dire = (t: ReturnType<typeof test>) => `${t.de} sur ${t.valeur}, ${LIBELLES_DE_PENDRAGON[t.issue].toLowerCase()}`;

    const soigner = () => {
        const t = test(soigneur);
        const r = premiersSoins(t, guerisonDuCheval(etat.con), etat.perdus, () => DiceEngine.roll(3));
        ecrire({ [champs.perdus]: Math.max(0, etat.perdus - r.rendus + r.perte) }, `Premiers soins du cheval (${dire(t)}) : ${r.texte.replace(/ ?: Affaibli/, '')}`);
    };
    const panser = () => {
        const t = test(equitation);
        const r = pansage(t.issue);
        ecrire({ [champs.pansage]: Math.min(etat.pansage, r.malus) }, `Pansage (${dire(t)}) : ${r.texte}`);
    };
    const epuiser = () => {
        const t = test(etat.con ?? 0, true);
        const r = epuisement(t.issue);
        const pire = GRAVITE[r.etat] > GRAVITE[(etat.etat || '') as EtatDEpuisement] ? r.etat : etat.etat;
        ecrire({ [champs.etat]: pire }, `Épuisement, test de CON (${dire(t)}) : ${r.texte}`);
    };
    const semaine = () => { const r = semaineDuCheval(etat); ecrire(r.maj, r.texte); };
    const bouton = 'rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent disabled:opacity-40';
    const champ = 'w-14 rounded border border-app-border bg-app-bg px-1 py-0.5 text-center';

    return (
        <div data-ecurie-pendragon className="space-y-1.5 rounded border border-app-border/40 p-2 text-ui-11">
            <p className="font-black text-app-text">Écurie</p>
            <ul className="space-y-0.5">
                {chevaux.map(({ cheval, etat: e }) => (
                    <li key={cheval.emplacement} data-cheval={cheval.emplacement} className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1" title="La monture du jour : celle que le combat monté lit (Contrôler, Piétiner, charge, chute, tir, lance plantée).">
                            <input type="radio" name={`monture-${combattant.id}`} aria-label={`Monture du jour : ${cheval.libelle}`} checked={monture === cheval.emplacement}
                                onChange={() => { ecrireLaFicheDuCombattant(actuel(), { [MONTURE_DU_JOUR]: cheval.emplacement }); setChoisi(cheval.emplacement); }} />
                            <span className="font-black">{cheval.libelle}</span>
                        </label>
                        <span className="text-app-muted">
                            {LIBELLES_DES_EMPLACEMENTS[cheval.emplacement]}{cheval.type ? ` · ${cheval.type.nom}` : cheval.emplacement !== 'war' ? ' · type inconnu des tables' : ''}
                            {cheval.entraine ? ' · entraîné au combat' : ' · non entraîné'}
                            {cheval.pv !== null ? ` · ${cheval.pv - e.perdus} / ${cheval.pv} PV` : ''}
                            {e.etat ? ` · ${LIBELLES_D_EPUISEMENT[e.etat as Exclude<EtatDEpuisement, ''>] ?? e.etat}` : ''}
                            {e.pansage ? ` · pansage ${e.pansage}` : ''}{e.calme ? ' · calmé' : ''}
                            {cheval.harnois ? ` · ${cheval.harnois.nom}, armure ${cheval.armure}` : ''}
                        </span>
                        {cheval.harnoisTropLourd && <span data-harnois-trop-lourd className="text-etat-alerte" title={cheval.harnoisTropLourd}>⚠ FOR {cheval.harnois?.forMinimum}</span>}
                        {cheval.douteux && <span data-cheval-douteux className="text-etat-alerte" title={cheval.douteux}>⚠ FOR 10</span>}
                    </li>
                ))}
            </ul>
            <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1">Cheval
                    <select aria-label="Cheval de l’écurie" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={choisi}
                        onChange={e => { setChoisi(e.target.value as EmplacementDeCheval); setDernier(null); }}>
                        {EMPLACEMENTS.map(e => <option key={e} value={e}>{lireLeCheval(valeurs, e).libelle}</option>)}
                    </select>
                </label>
                <label className="flex items-center gap-1" title={choisi === 'war' ? 'Remplit les caractéristiques du destrier sur la fiche (tables 10.2 à 10.4).' : 'Écrit le type et le mouvement sur sa ligne ; le reste se déduit du type.'}>Type
                    <select aria-label="Type du cheval" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value=""
                        onChange={e => {
                            const t = TABLE_DES_CHEVAUX.find(l => l.nom === e.target.value);
                            if (!t) return;
                            ecrire(choisi === 'war' ? caracteristiquesDuDestrier(t) : { [`horses_${choisi}_type`]: t.nom, [`horses_${choisi}_movement`]: t.mouvement },
                                `${LIBELLES_DES_EMPLACEMENTS[choisi]} : ${t.nom} (table ${t.table}).`);
                        }}>
                        <option value="">— tables 10.2 à 10.4 —</option>
                        {TABLE_DES_CHEVAUX.map(l => <option key={l.nom} value={l.nom}>{l.nom} ({l.table})</option>)}
                    </select>
                </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <input aria-label="Points perdus par le cheval choisi" type="number" min={1} value={points} className={champ}
                    onChange={e => setPoints(entier(e.target.value))} />
                <button type="button" className={bouton} disabled={points <= 0} data-blesser-le-destrier
                    title="Les points qui passent son armure naturelle."
                    onClick={() => setDernier(blesserLeDestrierDu(combattant, points, choisi))}>Blesser</button>
                <label className="flex items-center gap-1" title={`Premiers soins du soigneur ; il faut une Équitation de 15 ou plus (p. 187)${equitation < 15 ? ` — ${combattant.name} n’a que ${equitation}` : ''}.`}>Soins
                    <input aria-label="Premiers soins du soigneur" type="number" min={0} value={soigneur} className={champ} onChange={e => setSoigneur(entier(e.target.value))} />
                </label>
                <button type="button" className={bouton} disabled={etat.perdus === 0} data-soigner-le-cheval onClick={soigner}>Premiers soins</button>
                <button type="button" className={bouton} data-panser-le-cheval title={`Un test d’Équitation (${equitation}) : table 10.6 (p. 187).`} onClick={panser}>Pansage</button>
                <button type="button" className={bouton} disabled={etat.pansage === 0} data-marechal-ferrant
                    onClick={() => ecrire({ [champs.pansage]: 0 }, 'Le maréchal-ferrant s’en occupe : plus de malus de pansage.')}>Maréchal-ferrant</button>
                <button type="button" className={bouton} disabled={etat.con === null} data-epuisement title="Un test de CON du cheval après un effort excessif (table 10.1, p. 182)." onClick={epuiser}>Épuisement</button>
                <button type="button" className={bouton} disabled={etat.perdus === 0 && etat.etat !== 'fatigue'} data-semaine-du-cheval onClick={semaine}>Semaine</button>
                <button type="button" className={bouton} data-destrier-a-zero disabled={etat.perdus === 0 && !etat.calme}
                    title="Le cheval soigné, ou le combat fini : ses points perdus reviennent à zéro."
                    onClick={() => ecrire(chevalAZero(choisi), `${courant.libelle} : remis à zéro.`)}>Remettre à zéro</button>
            </div>
            {etat.perdus > 0 && choisi === monture && (
                <p data-destrier-perdus className="text-app-muted">{etat.perdus} perdus pendant ce combat : Contrôler sa monture se lance à −{etat.perdus} (p. 181).</p>
            )}
            {dernier && <p data-destrier-dernier className="text-app-text">{dernier}</p>}
        </div>
    );
};
