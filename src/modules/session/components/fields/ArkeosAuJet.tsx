import React from 'react';
import {
    NIVEAUX_DE_DANGER, etatDuHeros, prendDesRisques, seuilDeRisque, bonusDArkeos,
    type ChoixDArkeos, type JetDArkeos,
} from '../../../dice/systemes/arkeos';

/**
 * **Le jet d'Arkeos Adventures** — 17/12/2026, à la demande de David (« finir le pilote »).
 * Aucun dé pour agir : le héros mise de l'Audace, ajoute ses bonus, et la somme se compare
 * au Danger (p. 37-41). Avant de lancer : la mise, le Danger et les bonus, et le seuil de
 * prise de risque (p. 40, 46). Après : la marge, les Touches, la Fortune tirée et la Baraka
 * sur une égalité (p. 47, 53, 56-62). Rien ne s'écrit sur la fiche sans un clic.
 */
const bouton = 'px-2 py-0.5 rounded-md border border-app-border/40 text-ui-10 font-bold hover:border-accent/50 disabled:opacity-30';
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const champ = 'rounded-md border border-app-border/40 bg-app-bg px-2 py-0.5 font-mono text-xs';
const entier = (texte: string) => { const x = Math.trunc(Number(texte)); return Number.isFinite(x) ? x : 0; };

export interface AudaceDuHeros { reserve: number; immobilises: number; disponible: number; reminiscience: number }

export const PreparationArkeos: React.FC<{
    choix: ChoixDArkeos;
    setChoix: (maj: (c: ChoixDArkeos) => ChoixDArkeos) => void;
    /** Le bonus d'Archétype du Trait retenu (0 à 2, p. 7). */
    trait: number;
    audace: AudaceDuHeros;
    /**
     * Les points de la jauge d'Intrigue des héros, quand le pilote la nomme et qu'une campagne la tient
     * (18/12/2026) : le Souvenir y prendra son point au moment de miser. `undefined` : rien ne se retire.
     */
    intrigue?: number;
}> = ({ choix, setChoix, trait, audace, intrigue }) => {
    const seuil = seuilDeRisque(audace.disponible, choix.seuilEnPlus);
    const risque = prendDesRisques(choix.mise, audace.disponible, choix, audace.reminiscience);
    const bonus = bonusDArkeos(trait, choix);
    const total = choix.mise + bonus;
    const niveau = [...NIVEAUX_DE_DANGER].reverse().find(n => choix.danger >= n.valeur)?.label;
    return (
        <div data-preparation-arkeos className="flex flex-col gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1" title="De 1 à 12 points d'Audace, sans dépasser l'Audace disponible (p. 40).">
                    <span className={etiquette}>Mise d’Audace</span>
                    <input aria-label="Mise d'Audace" type="number" min={1} max={Math.max(1, audace.disponible)} value={choix.mise} className={`w-14 ${champ}`}
                        onChange={e => setChoix(c => ({ ...c, mise: Math.max(0, Math.min(12, entier(e.target.value))) }))} />
                </label>
                <label className="flex items-center gap-1" title="Difficulté (4 à 12) plus Complications (2 à 8) : de 4 à 24 (p. 37).">
                    <span className={etiquette}>Danger</span>
                    <input aria-label="Danger" type="number" min={0} max={30} value={choix.danger} className={`w-14 ${champ}`}
                        onChange={e => setChoix(c => ({ ...c, danger: Math.max(0, entier(e.target.value)) }))} />
                    <select aria-label="Niveau de Danger" value="" className={champ}
                        onChange={e => e.target.value && setChoix(c => ({ ...c, danger: entier(e.target.value) }))}>
                        <option value="">{niveau ?? '—'}</option>
                        {NIVEAUX_DE_DANGER.map(n => <option key={n.valeur} value={n.valeur}>{n.label} ({n.valeur})</option>)}
                    </select>
                </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1" title="Un Atout qui s'applique : +2 (p. 41).">
                    <input type="checkbox" checked={choix.atout} onChange={e => setChoix(c => ({ ...c, atout: e.target.checked }))} />
                    Atout (+2)
                </label>
                <label className="flex items-center gap-1" title="Le bonus de la Ressource utilisée (p. 42).">
                    Ressource
                    <input aria-label="Bonus de Ressource" type="number" min={0} value={choix.ressource} className={`w-12 ${champ}`}
                        onChange={e => setChoix(c => ({ ...c, ressource: Math.max(0, entier(e.target.value)) }))} />
                </label>
                <label className="flex items-center gap-1" title="La Ressource fétiche : +1 (p. 43).">
                    <input type="checkbox" checked={choix.fetiche} onChange={e => setChoix(c => ({ ...c, fetiche: e.target.checked }))} />
                    Fétiche (+1)
                </label>
                <label className="flex items-center gap-1" title="Un Vécu qui s'applique : de 1 à 3 (p. 44).">
                    Vécu
                    <input aria-label="Vécu" type="number" min={0} max={3} value={choix.vecu} className={`w-12 ${champ}`}
                        onChange={e => setChoix(c => ({ ...c, vecu: Math.max(0, Math.min(3, entier(e.target.value))) }))} />
                </label>
                <label className="flex items-center gap-1" data-souvenir-arkeos
                    title={intrigue === undefined ? "Un Souvenir utile : +2, contre 1 point d'Intrigue à retirer de la jauge (p. 50)."
                        : "Un Souvenir utile : +2 ; le point d'Intrigue se retire de la jauge des héros en misant (p. 50)."}>
                    <input type="checkbox" checked={choix.souvenir} disabled={!choix.souvenir && intrigue === 0}
                        onChange={e => setChoix(c => ({ ...c, souvenir: e.target.checked }))} />
                    Souvenir (+2)
                    {intrigue !== undefined && <span className={intrigue === 0 ? 'text-etat-alerte' : 'text-app-text/60'}>
                        {intrigue === 0 ? ' — jauge d’Intrigue vide' : ` — 1 point d’Intrigue sur ${intrigue}`}
                    </span>}
                </label>
                <label className="flex items-center gap-1" title="Coups de pouce des alliés (2 chacun) ou tout autre bonus que le Meneur accorde.">
                    Autre
                    <input aria-label="Autre bonus" type="number" value={choix.autre} className={`w-12 ${champ}`}
                        onChange={e => setChoix(c => ({ ...c, autre: entier(e.target.value) }))} />
                </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1" title="Certaines Ressources augmentent le seuil de prise de risque d'un point (p. 42).">
                    Seuil de risque +
                    <input aria-label="Seuil de risque en plus" type="number" min={0} value={choix.seuilEnPlus} className={`w-12 ${champ}`}
                        onChange={e => setChoix(c => ({ ...c, seuilEnPlus: Math.max(0, entier(e.target.value)) }))} />
                </label>
                <label className="flex items-center gap-1" title="Une technologie antédiluvienne : tant que la Réminiscience ne dépasse pas 6, miser plus qu'elle fait prendre des risques (p. 52).">
                    <input type="checkbox" checked={choix.antediluvien} onChange={e => setChoix(c => ({ ...c, antediluvien: e.target.checked }))} />
                    Technologie antédiluvienne
                </label>
                <label className="flex items-center gap-1" title="En combat, l'écart de catégorie d'Amplitude en faveur du héros (positif) ou de l'adversaire (négatif), p. 56-59.">
                    Écart d’Amplitude
                    <input aria-label="Écart d'Amplitude" type="number" value={choix.ecartDAmplitude} className={`w-12 ${champ}`}
                        onChange={e => setChoix(c => ({ ...c, ecartDAmplitude: entier(e.target.value) }))} />
                </label>
            </div>
            <span data-composition-arkeos className="text-app-text/60">
                Mise {choix.mise} {bonus < 0 ? '−' : '+'} {Math.abs(bonus)} (Archétype {trait}) = {total} contre Danger {choix.danger}.
                {' '}Audace {audace.disponible} disponible{audace.immobilises ? ` (${audace.immobilises} immobilisée${audace.immobilises > 1 ? 's' : ''})` : ''},
                {' '}risque au-delà de {seuil}{choix.antediluvien && audace.reminiscience <= 6 ? ` ou de la Réminiscience (${audace.reminiscience})` : ''}.
                {choix.mise > audace.disponible && <strong className="text-etat-danger"> La mise dépasse l’Audace disponible.</strong>}
            </span>
            <span data-risque-arkeos className={risque ? 'font-bold text-etat-alerte' : 'text-app-text/60'}>
                {risque ? 'Prise de risque : la Fortune sera tirée (d6 puis d10, p. 46-47).' : 'Sans risque : aucun dé.'}
            </span>
        </div>
    );
};

export const SuitesArkeos: React.FC<{
    jet: JetDArkeos;
    /** L'Audace sur la fiche ; `undefined` : le pilote ne nomme pas le champ, ou rien ne s'écrit. */
    audace?: number;
    encaisser: () => void;
    baraka: (gagnee: boolean) => void;
    /** Les Touches sont-elles déjà encaissées ? */
    encaissees: boolean;
}> = ({ jet, audace, encaisser, baraka, encaissees }) => {
    const a = jet.arkeos;
    const f = a.fortune;
    const apres = audace === undefined ? undefined : Math.max(0, audace - a.touches);
    return (
        <div data-suites-arkeos className="flex w-full flex-col gap-2 text-xs">
            {f && (
                <p data-fortune-arkeos>
                    <span className="font-bold">Fortune (d6 {f.d6}, d10 {f.d10}) : {f.chance === 'bonne' ? 'Bonne' : f.chance === 'mauvaise' ? 'Mauvaise' : 'Neutre'}</span>
                    {f.effet ? <> — <span className="font-bold">{f.effet.nom}</span> : {f.effet.texte}</> : ' : rien ne change (p. 47).'}
                </p>
            )}
            {a.bilan === 'mauvaise-fortune' && a.marge >= 0 && (
                <p className="text-app-text/60">La mise dépassait le Danger : l’action rate, et le Meneur peut juger qu’elle ne coûte rien (p. 77).</p>
            )}
            {a.bilan === 'egalite' && !a.baraka && (
                <div className="flex flex-wrap items-center gap-2" data-baraka-arkeos>
                    <span className="text-app-text/60">Égalité : statu quo, ou la Baraka à pile ou face — gagnée, le Danger tombe à zéro ; perdue, l’Audace (p. 53).</span>
                    <button type="button" className={bouton} onClick={() => baraka(true)}>Baraka gagnée</button>
                    <button type="button" className={bouton} onClick={() => baraka(false)}>Baraka perdue</button>
                </div>
            )}
            {a.touches > 0 && !a.subies && (
                <p data-touches-arkeos>{a.touches} Touche{a.touches > 1 ? 's' : ''} infligée{a.touches > 1 ? 's' : ''} au Danger (p. 56).</p>
            )}
            {a.egratigne && <p className="text-app-text/60">L’Amplitude absorbe la marge : touché, à peine égratigné (p. 58).</p>}
            {a.subies && (
                <div className="flex flex-wrap items-center gap-2" data-touches-arkeos>
                    <span>
                        {a.touches} Touche{a.touches > 1 ? 's' : ''} subie{a.touches > 1 ? 's' : ''}
                        {a.blessureGrave ? ' — blessure grave : plus de la moitié de l’Audace, il faudra des soins (p. 62)' : ''}.
                    </span>
                    {audace !== undefined && (
                        <button type="button" className={bouton} disabled={encaissees} onClick={encaisser}
                            title="Retirer les Touches de l'Audace de la fiche (p. 61).">
                            {encaissees ? 'Touches encaissées' : `Encaisser : Audace ${audace} → ${apres} (${etatDuHeros(apres!)})`}
                        </button>
                    )}
                </div>
            )}
            {a.baraka === 'audace' && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">Le héros est hors-jeu — ou meurt si la situation était mortelle, même la carte Cliffhanger ne le sauve pas (p. 53).</span>
                    {audace !== undefined && (
                        <button type="button" className={bouton} disabled={encaissees || audace === 0} onClick={encaisser}>
                            {encaissees || audace === 0 ? 'Audace à zéro' : `Audace ${audace} → 0`}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};
