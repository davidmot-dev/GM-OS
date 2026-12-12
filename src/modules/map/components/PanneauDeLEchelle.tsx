import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Minus, Plus, Ruler } from 'lucide-react';
import { useMapStore } from '../useMapStore';
import { useMapUIStore } from '../useMapUIStore';
import { Etiquette, Panneau } from '../../../components/socle';
import { useFermetureParEchap } from '../../../hooks/useFermetureParEchap';
import { valeurEstSupposee, type EchelleDeCarte, type UniteDeCarte } from '../echelle/echelle';
import { echelleALaMain } from '../echelle/registreDesEchelles';
import { echelleCalee, echelleCorrigee, type ChangementDEchelle } from '../echelle/correctionDeLEchelle';
import { usePropositionDEchelle } from '../hooks/usePropositionDEchelle';

/*
  **Le panneau « Échelle de la carte »** — chantier « L'échelle des cartes et les portées des
  pilotes », T12 (C3, C5, C6), d'après le dessin Stitch retenu par David le 12/12
  (`documentation/Planning/2026-12-12-echelle-des-cartes/stitch-1-map-os.jpg`).

  - **Une proposition attend « Accepter »** (C5) : rien n'est rangé, la grille ne bouge pas.
    « Plus tard » l'écarte sans rien ranger : elle reviendra au prochain chargement.
    « Sans échelle » est toujours offert, et se range comme une décision.
  - **Corriger** ouvre les champs, au pixel près (C6). Une correction **est** l'accord du
    meneur : elle s'applique au fil de la frappe, pour que la grille se pose sous ses yeux.
  - **Caler par un trait** (C3) : un trait tiré sur la carte, sa longueur réelle tapée ici.
*/

const UNITES: readonly UniteDeCarte[] = ['m', 'km', 'pieds', 'yards'];

const titre = 'text-xs text-app-muted uppercase tracking-wider font-bold';
const champ = 'h-8 w-full rounded border border-app-border bg-app-bg px-2 font-mono text-ui-11 text-app-text focus:border-accent focus:outline-none';
const etiquette = 'text-ui-10 text-app-muted';
const boutonSecondaire = 'h-9 rounded-lg border border-app-border bg-app-bg px-2 text-ui-10 font-bold uppercase tracking-wide text-app-text hover:bg-app-surface disabled:opacity-40';

/** Un nombre tapé à la française (« 1,5 ») ou non ; `null` quand le champ est vide ou illisible. */
function lireLeNombre(texte: string): number | null {
    const net = texte.trim().replace(',', '.');
    if (net === '') return null;
    const n = Number(net);
    return Number.isFinite(n) ? n : null;
}

type Champ = 'taille' | 'x' | 'y' | 'valeur';

export const PanneauDeLEchelle: React.FC = () => {
    const { t, i18n } = useTranslation(['modules', 'common']);
    usePropositionDEchelle();

    const mapUrl = useMapStore(s => s.mapUrl);
    const gridSize = useMapStore(s => s.gridSize);
    const echelle = useMapStore(s => s.echelle);
    const propositionEnAttente = useMapStore(s => s.propositionDEchelle);
    const proposerUneEchelle = useMapStore(s => s.proposerUneEchelle);
    const accepterLEchelle = useMapStore(s => s.accepterLEchelle);
    const carteSansEchelle = useMapStore(s => s.carteSansEchelle);
    const calageEnCours = useMapUIStore(s => s.calageEnCours);
    const traitDeCalage = useMapUIStore(s => s.traitDeCalage);
    const setCalageEnCours = useMapUIStore(s => s.setCalageEnCours);

    const proposition = propositionEnAttente && propositionEnAttente.mapUrl === mapUrl ? propositionEnAttente.echelle : null;
    /** Ce que montrent et corrigent les champs : la proposition, sinon l'échelle rangée. */
    const base: EchelleDeCarte = proposition ?? echelle ?? echelleALaMain(gridSize, null);

    const [correctionOuverte, setCorrectionOuverte] = useState(false);
    const [champActif, setChampActif] = useState<Champ | null>(null);
    const [brouillon, setBrouillon] = useState<Record<Champ, string>>({ taille: '', x: '', y: '', valeur: '' });
    const [longueurDuTrait, setLongueurDuTrait] = useState('');
    const [uniteDuTrait, setUniteDuTrait] = useState<UniteDeCarte>('m');

    const nombre = (v: number) => v.toLocaleString(i18n.language, { maximumFractionDigits: 3 });
    const nomDeLUnite = (u: string) => t(`map.sidebar.echelle.unites.${u}`);

    // Les champs suivent l'échelle, sauf celui qu'on est en train de taper.
    useEffect(() => {
        const depuisLaBase: Record<Champ, string> = {
            taille: String(Math.round(base.caseEnPixels * 100) / 100),
            x: String(base.decalage.x),
            y: String(base.decalage.y),
            valeur: base.valeurDUneCase === null ? '' : nombre(base.valeurDUneCase),
        };
        setBrouillon(avant => {
            const suivant = { ...depuisLaBase };
            if (champActif) suivant[champActif] = avant[champActif];
            return suivant;
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [base.caseEnPixels, base.decalage.x, base.decalage.y, base.valeurDUneCase, champActif]);

    // Une autre carte : on referme ce qui était ouvert pour la précédente.
    useEffect(() => {
        setCorrectionOuverte(false);
        setCalageEnCours(false);
    }, [mapUrl, setCalageEnCours]);

    useFermetureParEchap(calageEnCours, () => setCalageEnCours(false), 'Calage de l’échelle');

    if (!mapUrl) return null;

    const appliquer = (changement: ChangementDEchelle) => {
        const corrigee = echelleCorrigee(base, changement);
        if (corrigee) accepterLEchelle(corrigee);
    };

    const taper = (quel: Champ, texte: string) => {
        setBrouillon(b => ({ ...b, [quel]: texte }));
        const n = lireLeNombre(texte);
        if (quel === 'valeur') {
            if (texte.trim() === '') appliquer({ valeurDUneCase: null });
            else if (n !== null) appliquer({ valeurDUneCase: n });
            return;
        }
        if (n === null) return;
        if (quel === 'taille') appliquer({ caseEnPixels: n });
        else appliquer({ decalage: quel === 'x' ? { x: n } : { y: n } });
    };

    const longueurDuTraitEnPixels = traitDeCalage
        ? Math.hypot(traitDeCalage.b.x - traitDeCalage.a.x, traitDeCalage.b.y - traitDeCalage.a.y)
        : 0;
    const longueurReelle = lireLeNombre(longueurDuTrait);
    const caler = () => {
        if (longueurReelle === null) return;
        const calee = echelleCalee(base, { longueurEnPixels: longueurDuTraitEnPixels, longueurReelle, unite: uniteDuTrait });
        if (!calee) return;
        accepterLEchelle(calee);
        setCalageEnCours(false);
        setLongueurDuTrait('');
    };

    const montree = proposition ?? echelle;
    const px = (v: number) => nombre(Math.round(v * 100) / 100);
    const ligneDeTaille = (e: EchelleDeCarte) => {
        if (e.provenance.taille === 'grille-reperee') {
            return t('map.sidebar.echelle.taille.grille_reperee', { px: px(e.caseEnPixels), x: px(e.decalage.x), y: px(e.decalage.y) });
        }
        return t('map.sidebar.echelle.taille.autre', { px: px(e.caseEnPixels) });
    };
    const ligneDeValeur = (e: EchelleDeCarte) => {
        if (e.valeurDUneCase === null) return t('map.sidebar.echelle.valeur_inconnue');
        const valeur = t('map.sidebar.echelle.valeur', { valeur: nombre(e.valeurDUneCase), unite: nomDeLUnite(e.unite) });
        return e.provenance.valeur === 'genre' ? t('map.sidebar.echelle.par_le_genre', { valeur }) : valeur;
    };
    const sources = (e: EchelleDeCarte) => {
        const taille = t(`map.sidebar.echelle.provenance_taille.${e.provenance.taille}`);
        const valeur = t(`map.sidebar.echelle.provenance_valeur.${e.provenance.valeur}`);
        return t('map.sidebar.echelle.source', { sources: `${taille} · ${valeur}` });
    };
    const dejaSansEchelle = !proposition && echelle !== null && echelle.valeurDUneCase === null && echelle.acceptee;

    return (
        <Panneau niveau={1} className="shrink-0 p-3 flex flex-col gap-3" data-panneau-echelle>
            <h3 className={`${titre} flex items-center gap-2 px-1`}>
                <Ruler size={14} className="text-accent" /> {t('map.sidebar.echelle.titre')}
            </h3>

            {montree ? (
                <div className="flex flex-col gap-1.5 rounded border border-app-border bg-app-bg/40 p-3 font-mono text-ui-11 text-app-text" data-echelle-montree={proposition ? 'proposition' : 'rangee'}>
                    {proposition && (
                        <span className="text-ui-10 font-bold uppercase tracking-wide text-accent">{t('map.sidebar.echelle.proposition')}</span>
                    )}
                    <span>{ligneDeTaille(montree)}</span>
                    <span className="flex items-start justify-between gap-2">
                        <span>{ligneDeValeur(montree)}</span>
                        {valeurEstSupposee(montree) && <Etiquette ton="alerte">{t('map.sidebar.echelle.suppose')}</Etiquette>}
                    </span>
                </div>
            ) : (
                <p className="px-1 text-ui-11 text-app-muted">{t('map.sidebar.echelle.aucune', { px: px(gridSize) })}</p>
            )}
            {montree && <p className="px-1 text-ui-10 text-app-muted">{sources(montree)}</p>}

            <div className={`grid gap-2 ${proposition ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {proposition && (
                    <button
                        type="button"
                        onClick={() => accepterLEchelle(proposition)}
                        className="h-9 rounded-lg border border-accent bg-accent px-2 text-ui-10 font-bold uppercase tracking-wide text-app-on-accent hover:opacity-90"
                    >
                        {t('map.sidebar.echelle.accepter')}
                    </button>
                )}
                <button type="button" onClick={() => setCorrectionOuverte(o => !o)} aria-expanded={correctionOuverte} className={boutonSecondaire}>
                    {t('map.sidebar.echelle.corriger')}
                </button>
                <button type="button" onClick={carteSansEchelle} disabled={dejaSansEchelle} className={boutonSecondaire}>
                    {t('map.sidebar.echelle.sans_echelle')}
                </button>
            </div>
            {proposition && (
                <button
                    type="button"
                    onClick={() => proposerUneEchelle(mapUrl, null)}
                    title={t('map.sidebar.echelle.plus_tard_aide')}
                    className="self-end text-ui-10 text-app-muted underline-offset-2 hover:text-app-text hover:underline"
                >
                    {t('map.sidebar.echelle.plus_tard')}
                </button>
            )}

            {correctionOuverte && (
                <div className="flex flex-col gap-3 border-t border-app-border pt-3" data-correction-de-l-echelle>
                    {/* Pas de <label> autour : il nommerait le bouton « − », premier contrôle qu'il contient. */}
                    <div className="flex flex-col gap-1">
                        <span className={etiquette}>{t('map.sidebar.echelle.taille_de_case')}</span>
                        <span className="flex items-center gap-1">
                            <button
                                type="button"
                                aria-label={t('map.sidebar.echelle.un_pixel_de_moins')}
                                title={t('map.sidebar.echelle.un_pixel_de_moins')}
                                disabled={base.caseEnPixels <= 1}
                                onClick={() => appliquer({ caseEnPixels: Math.max(1, base.caseEnPixels - 1) })}
                                className={`${boutonSecondaire} flex w-9 items-center justify-center`}
                            >
                                <Minus size={14} />
                            </button>
                            <input
                                type="text"
                                inputMode="decimal"
                                aria-label={t('map.sidebar.echelle.taille_de_case')}
                                value={brouillon.taille}
                                onFocus={() => setChampActif('taille')}
                                onBlur={() => setChampActif(null)}
                                onChange={e => taper('taille', e.target.value)}
                                className={`${champ} text-center`}
                            />
                            <button
                                type="button"
                                aria-label={t('map.sidebar.echelle.un_pixel_de_plus')}
                                title={t('map.sidebar.echelle.un_pixel_de_plus')}
                                onClick={() => appliquer({ caseEnPixels: base.caseEnPixels + 1 })}
                                className={`${boutonSecondaire} flex w-9 items-center justify-center`}
                            >
                                <Plus size={14} />
                            </button>
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {(['x', 'y'] as const).map(axe => (
                            <label key={axe} className="flex flex-col gap-1">
                                <span className={etiquette}>{t(`map.sidebar.echelle.decalage_${axe}`)}</span>
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    aria-label={t(`map.sidebar.echelle.decalage_${axe}`)}
                                    value={brouillon[axe]}
                                    onFocus={() => setChampActif(axe)}
                                    onBlur={() => setChampActif(null)}
                                    onChange={e => taper(axe, e.target.value)}
                                    className={champ}
                                />
                            </label>
                        ))}
                    </div>
                    <div className="flex flex-col gap-1">
                        <span className={etiquette}>{t('map.sidebar.echelle.une_case')}</span>
                        <span className="grid grid-cols-[1fr_6rem] gap-2">
                            <input
                                type="text"
                                inputMode="decimal"
                                aria-label={t('map.sidebar.echelle.valeur_d_une_case')}
                                placeholder={t('map.sidebar.echelle.inconnue')}
                                value={brouillon.valeur}
                                onFocus={() => setChampActif('valeur')}
                                onBlur={() => setChampActif(null)}
                                onChange={e => taper('valeur', e.target.value)}
                                className={champ}
                            />
                            <select
                                aria-label={t('map.sidebar.echelle.unite')}
                                value={base.unite}
                                onChange={e => appliquer({ unite: e.target.value as UniteDeCarte })}
                                className={champ}
                            >
                                {UNITES.map(u => <option key={u} value={u}>{nomDeLUnite(u)}</option>)}
                            </select>
                        </span>
                    </div>
                </div>
            )}

            {calageEnCours ? (
                <div className="flex flex-col gap-2 rounded border border-accent/40 bg-accent/5 p-3" data-calage-de-l-echelle>
                    <p className="text-ui-11 text-app-text">{t('map.sidebar.echelle.calage_consigne')}</p>
                    {traitDeCalage && longueurDuTraitEnPixels > 0 && (
                        <>
                            <span className="font-mono text-ui-10 text-app-muted">{t('map.sidebar.echelle.calage_trait', { px: px(longueurDuTraitEnPixels) })}</span>
                            <span className={etiquette}>{t('map.sidebar.echelle.calage_longueur')}</span>
                            <span className="grid grid-cols-[1fr_6rem] gap-2">
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    aria-label={t('map.sidebar.echelle.calage_longueur')}
                                    value={longueurDuTrait}
                                    onChange={e => setLongueurDuTrait(e.target.value)}
                                    className={champ}
                                />
                                <select
                                    aria-label={t('map.sidebar.echelle.calage_unite')}
                                    value={uniteDuTrait}
                                    onChange={e => setUniteDuTrait(e.target.value as UniteDeCarte)}
                                    className={champ}
                                >
                                    {UNITES.map(u => <option key={u} value={u}>{nomDeLUnite(u)}</option>)}
                                </select>
                            </span>
                        </>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={caler}
                            disabled={!(longueurDuTraitEnPixels > 0) || longueurReelle === null || !(longueurReelle > 0)}
                            className="h-9 rounded-lg border border-accent bg-accent px-2 text-ui-10 font-bold uppercase tracking-wide text-app-on-accent disabled:opacity-40"
                        >
                            {t('map.sidebar.echelle.calage_valider')}
                        </button>
                        <button type="button" onClick={() => setCalageEnCours(false)} className={boutonSecondaire}>
                            {t('map.sidebar.echelle.calage_annuler')}
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setCalageEnCours(true)}
                    className={`${boutonSecondaire} flex items-center justify-center gap-2`}
                >
                    <Ruler size={14} className="text-accent" /> {t('map.sidebar.echelle.caler')}
                </button>
            )}
        </Panneau>
    );
};

export default PanneauDeLEchelle;
