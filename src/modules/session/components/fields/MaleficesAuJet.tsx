import React from 'react';
import {
    EFFET_DE_LA_DEFENSE, issueDeLaDefense, LIBELLES_DE_LA_DEFENSE, LIBELLES_DE_MALEFICES, modificateurDefensif, relancePossible,
    type Affrontement, type IssueDeLaDefense, type JetDeMalefices, type LamesDuJet, type ModeDAffrontement,
} from '../../../dice/systemes/malefices';

/**
 * **Le jet de Maléfices** — 2026-12-09, demande de David (« tout d'un coup »).
 * Avant de lancer : le modificateur de biographie (−3 à +3, en plus de celui des
 * circonstances que règle déjà le panneau) et les deux lames qui changent le 1
 * et le 20, lues sur la fiche et que le meneur peut corriger — la Chance cesse
 * d'agir quand elle a sauvé le personnage d'un grand danger (p. 136, 224).
 * Après : la réussite particulière dite, et la relance par un point de Destin.
 *
 * **L'affrontement** (M8, 09/12, « fais M5-M6-M7-M8 ») : l'attaque au contact se jette
 * sous la moyenne des Aptitudes physiques et de l'Habileté ; la défense de la cible,
 * jetée avant, se reporte sur l'attaque (−3, −6, +3) ; la défense se corrige selon
 * l'Habileté de l'attaquant et n'a pas de réussite particulière (p. 225-227).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const bouton = 'px-2 py-0.5 rounded-md border border-app-border/40 text-ui-10 font-bold hover:border-accent/50 disabled:opacity-30';

export const PreparationMalefices: React.FC<{
    biographie: number;
    setBiographie: (n: number) => void;
    bornes: { min: number; max: number };
    lames: LamesDuJet;
    setLames: (lames: LamesDuJet) => void;
    /** Le seuil ajusté du jet : biographie, Constitution et affrontement compris. */
    seuil: number;
    /**
     * Ce que la Constitution retire aux Aptitudes physiques (p. 230, pilote 2.1.0) ;
     * 0 sur un autre jet.
     */
    baisse?: number;
    affrontement: Affrontement;
    setAffrontement: (a: Affrontement) => void;
    /** La moyenne des Aptitudes physiques et de l'Habileté ; absente si le pilote ne nomme pas les deux champs. */
    contact?: number;
}> = ({ biographie, setBiographie, bornes, lames, setLames, seuil, baisse = 0, affrontement, setAffrontement, contact }) => (
    <div data-preparation-malefices className="flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-2"
            title="Passé, histoire personnelle, profession : de +3 au mieux à −3 au pire (p. 222)">
            <span className={etiquette}>Biographie</span>
            <input type="range" aria-label="Modificateur de biographie" min={bornes.min} max={bornes.max} value={biographie}
                onChange={e => setBiographie(Number(e.target.value))} className="w-24 accent-accent" />
            <span className="font-mono font-black text-accent w-8 text-right">
                {biographie > 0 ? `+${biographie}` : biographie < 0 ? `−${-biographie}` : '0'}
            </span>
        </label>
        <label className="flex items-center gap-2" title="Un affrontement : attaque au contact, à distance, ou défense (p. 225-227)">
            <span className={etiquette}>Affrontement</span>
            <select aria-label="Affrontement" value={affrontement.mode} className="bg-app-surface border border-app-border/40 rounded px-1 py-0.5"
                onChange={e => setAffrontement({ ...affrontement, mode: e.target.value as ModeDAffrontement })}>
                <option value="aucun">Action simple</option>
                <option value="contact" disabled={contact === undefined}>Attaque au contact{contact !== undefined ? ` (${contact})` : ''}</option>
                <option value="distance">Attaque à distance</option>
                <option value="defense">Défense (parer, esquiver)</option>
            </select>
        </label>
        {(affrontement.mode === 'contact' || affrontement.mode === 'distance') && (
            <label className="flex items-center gap-2" title="La cible se défend avant l'attaque : son résultat se reporte ici (p. 226)">
                <span className={etiquette}>Défense de la cible</span>
                <select aria-label="Défense de la cible" value={affrontement.defenseAdverse} className="bg-app-surface border border-app-border/40 rounded px-1 py-0.5"
                    onChange={e => setAffrontement({ ...affrontement, defenseAdverse: e.target.value as IssueDeLaDefense })}>
                    {(Object.keys(LIBELLES_DE_LA_DEFENSE) as IssueDeLaDefense[]).map(d => <option key={d} value={d}>{LIBELLES_DE_LA_DEFENSE[d]}</option>)}
                </select>
            </label>
        )}
        {affrontement.mode === 'defense' && (
            <label className="flex items-center gap-2" title="L'Habileté de l'attaquant corrige la défense : +3 à 5 et moins, −3 à 15 et plus (p. 226)">
                <span className={etiquette}>Habileté de l'attaquant</span>
                <input type="number" aria-label="Habileté de l'attaquant" min={0} max={25} value={affrontement.habileteAdverse}
                    onChange={e => setAffrontement({ ...affrontement, habileteAdverse: Number(e.target.value) || 0 })}
                    className="w-14 bg-app-surface border border-app-border/40 rounded px-1 py-0.5 font-mono" />
                <span className="font-mono text-accent">{(m => (m > 0 ? `+${m}` : m < 0 ? `−${-m}` : '0'))(modificateurDefensif(affrontement.habileteAdverse))}</span>
            </label>
        )}
        {baisse > 0 && (
            <span className="font-mono text-app-text/70" data-baisse-malefices
                title="Sous une Constitution de 9, les Aptitudes physiques baissent de 1 à 8 (p. 230)">
                Constitution −{baisse}
            </span>
        )}
        <span className="font-mono text-app-text/70" data-seuil-malefices>Seuil ajusté {seuil}</span>
        <label className="flex items-center gap-1" title="La Chance change un 20 en échec normal, jusqu'à ce qu'elle sauve le personnage d'un grand danger (p. 136, 224)">
            <input type="checkbox" checked={lames.chance} onChange={e => setLames({ ...lames, chance: e.target.checked })} />
            Lame de la Chance
        </label>
        <label className="flex items-center gap-1" title="La Mort change un 1 en réussite particulière (p. 224)">
            <input type="checkbox" checked={lames.mort} onChange={e => setLames({ ...lames, mort: e.target.checked })} />
            Lame de la Mort
        </label>
        {lames.chance && lames.mort && <span className="text-app-text/60">Les deux lames s'annulent.</span>}
    </div>
);

export const SuitesMalefices: React.FC<{
    jet: JetDeMalefices;
    /** Les points de Destin de la fiche ; absent quand le panneau ne peut pas écrire. */
    destin?: number;
    relancer?: () => void;
}> = ({ jet, destin, relancer }) => {
    const t = jet.malefices;
    return (
        <div data-suites-malefices className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-bold text-app-text">{LIBELLES_DE_MALEFICES[t.issue]}</span>
            <span className="text-app-text/70">
                {t.de} sur {t.seuil}
                {t.seuilParticulier !== null ? ` · particulière à ${t.seuilParticulier} ou moins` : ' · pas de réussite particulière sous un seuil de 6'}
                {t.changePar === 'chance' ? ' · la Chance a changé le 20 en échec normal' : ''}
                {t.changePar === 'mort' ? ' · la Mort a changé le 1 en réussite particulière' : ''}
                {t.relance ? ' · relancé (point de Destin)' : ''}
                {t.affrontement === 'defense' ? ' · défense : pas de réussite particulière' : ''}
            </span>
            {t.affrontement === 'defense' && (
                <span className="font-bold text-accent" data-defense-malefices>
                    {(d => d === 'aucune' ? 'Rien à reporter sur l’attaque' : `À reporter sur l’attaque : ${EFFET_DE_LA_DEFENSE[d] > 0 ? '+' : '−'}${Math.abs(EFFET_DE_LA_DEFENSE[d])}`)(issueDeLaDefense(t.issue))}
                </span>
            )}
            {relancer && destin !== undefined && (
                <button type="button" className={bouton} disabled={!relancePossible(t, destin)} onClick={relancer}
                    title={t.relance ? 'Un même jet ne se relance qu’une fois (p. 224)' : destin < 1 ? 'Plus de point de Destin' : 'Dépense 1 point de Destin (p. 224)'}>
                    Relancer — 1 point de Destin ({destin})
                </button>
            )}
        </div>
    );
};
