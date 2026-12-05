import React, { useState } from 'react';
import type { SheetSection } from '../../../../data/defaultSheetTemplates';
import { DiceEngine } from '../../../dice/DiceEngine';
import type { RegleDeRuneQuest } from '../../../dice/systemes/runequest';
import {
    appliquerLExperience, decocher, ecrireLEtat, effacerLesCoches, lireLEtat, modificateurDExperience, testDExperience,
} from '../../../dice/systemes/progressionDeRuneQuest';
import {
    cocherEntreLesAventures, cocherLeTestDePou, commencer, coutDeLEntrainement, entrainementDeCaracteristique, etapeDeLActivite,
    finDeLaRecherche, finDeLEntrainement, marquerLAbsence, paiement, refusDeLActivite, saisonSuivante, testDeGainDeCaracteristique,
    testDePouALancer, COCHES_ENTRE_LES_AVENTURES, COUT_D_UNE_CARACTERISTIQUE, LIBELLES_DES_ACTIVITES, LIBELLES_DES_CATEGORIES, MAXIMUM_HUMAIN,
    type ActiviteDeLaSaison, type CaracteristiqueEntrainable, type CategorieDEntrainement, type ChoixDuGain, type DemandeDActivite,
} from '../../../dice/systemes/saisonDeRuneQuest';
import {
    aptitudesDeLaFiche, libelleDuChamp, sectionDuChamp, BOUTON_PRINCIPAL_RQ, BOUTON_RQ, CHAMP_RQ, ETIQUETTE_RQ,
} from './runequestALaFiche';

/**
 * **La saison, sur la fiche** — RuneQuest, registre § 320, lot 1, T4 (05/12/2026). Dessin Stitch
 * choisi par David le 05/12 (`documentation/Planning/stitch/runequest-saison/saison-A-tout-dans-la-carte.jpg`,
 * « A, tout dans la carte ») : l'activité de la saison, toutes les coches de la saison (de
 * l'aventure, entre les aventures, le gain de POU), puis un seul « Lancer la fin de saison » ;
 * chaque gain se confirme. La règle est dans `saisonDeRuneQuest.ts` (p. 415-418).
 *
 * L'état vit sur la fiche (`_gmos_runequest`), avec les coches que pose aussi le jet ; la carte
 * « Magie et progression » garde la liste des coches et « Cocher », pas la fin de saison (D4).
 */

type Genre = 'rien' | ActiviteDeLaSaison['genre'];
const GENRES: Genre[] = ['rien', 'entrainement', 'recherche', 'caracteristique', 'pou-temple'];
const CARACTERISTIQUES: CaracteristiqueEntrainable[] = ['for', 'con', 'dex', 'cha'];
const CATEGORIES = Object.keys(LIBELLES_DES_CATEGORIES) as CategorieDEntrainement[];
const POU = '__pou';
const ACTIVITE = '__activite';

/** Une ligne du tableau de fin de saison ; ce qu'elle écrit se calcule à « Confirmer », sur la fiche du moment. */
interface Ligne {
    cle: string;
    sorte: 'coche' | 'pou' | 'activite' | 'avance';
    libelle: string;
    jet: string;
    contre: string;
    issue: 'reussi' | 'rate' | 'sans-test' | 'avance';
    aptitude?: { champ: string; gain: number };
    caracteristique?: { champ: string; delta: number };
    detail?: string;
    statut?: 'confirme' | 'ignore';
    ecrit?: string;
}

const nombre = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const signe = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

export const SaisonRuneQuest: React.FC<{
    regle: RegleDeRuneQuest;
    sections: SheetSection[];
    valeurs: Record<string, unknown>;
    appliquer: (maj: Record<string, unknown>) => void;
    consigner: (ligne: string) => void;
    de?: (faces: number) => number;
}> = ({ regle, sections, valeurs, appliquer, consigner, de = f => DiceEngine.roll(f) }) => {
    const progression = regle.progression;
    const etat = lireLEtat(valeurs);
    const [genre, setGenre] = useState<Genre>('rien');
    const [champ, setChamp] = useState('');
    const [categorie, setCategorie] = useState<CategorieDEntrainement>('commune');
    const [culte, setCulte] = useState(false);
    const [car, setCar] = useState<CaracteristiqueEntrainable>('dex');
    const [voie, setVoie] = useState<'entrainement' | 'etude'>('etude');
    const [coutSaisi, setCoutSaisi] = useState<string | null>(null);
    const [aCocher, setACocher] = useState('');
    const [choix, setChoix] = useState<Record<string, ChoixDuGain>>({});
    const [lignes, setLignes] = useState<Ligne[]>([]);
    const [message, setMessage] = useState<string | null>(null);
    const [dernier, setDernier] = useState<{ ligne: string; avant: Record<string, unknown> } | null>(null);
    if (!progression) return null;

    const nomDe = (c: string) => libelleDuChamp(sections, valeurs, c);
    const champDe = (c: CaracteristiqueEntrainable | 'pou') => regle.derives?.caracteristiques[c] ?? (c === 'pou' ? regle.magie?.pou : undefined) ?? c;
    const richesse = regle.saison?.richesse;
    const lunars = richesse ? nombre(valeurs[richesse]) : undefined;
    const choixDe = (cle: string): ChoixDuGain => choix[cle] ?? 'de';

    const geste = (maj: Record<string, unknown>, ligne: string) => {
        if (!Object.keys(maj).length) return;
        const avant = Object.fromEntries(Object.keys(maj).map(k => [k, valeurs[k]]));
        appliquer(maj);
        consigner(ligne);
        setDernier({ ligne, avant });
    };
    const ecrireLEtatSeul = (suivant: ReturnType<typeof lireLEtat>, ligne?: string) => {
        appliquer(ecrireLEtat(suivant));
        if (ligne) consigner(ligne);
    };

    // ——— L'activité de la saison ———
    const aptitudes = aptitudesDeLaFiche(progression, sections, valeurs).filter(a => a.genre !== 'passion');
    const aptitude = aptitudes.find(a => a.champ === champ) ?? aptitudes[0];
    const valeurDe = (c: CaracteristiqueEntrainable | 'pou') => nombre(valeurs[champDe(c)]);
    const coutPropose = genre === 'entrainement' ? (aptitude ? coutDeLEntrainement(aptitude.valeur, categorie, culte) ?? 0 : 0)
        : genre === 'pou-temple' || (genre === 'caracteristique' && voie === 'entrainement') ? COUT_D_UNE_CARACTERISTIQUE : 0;
    const cout = coutSaisi === null ? coutPropose : Math.max(0, Math.trunc(Number(coutSaisi)) || 0);
    const choisirGenre = (g: Genre) => { setGenre(g); setCoutSaisi(null); setMessage(null); };

    const commencerLActivite = () => {
        let demande: DemandeDActivite;
        let activite: ActiviteDeLaSaison;
        if (genre === 'entrainement' || genre === 'recherche') {
            if (!aptitude) return;
            demande = { genre, champ: aptitude.champ, libelle: aptitude.libelle, score: aptitude.valeur, aptitude: aptitude.genre };
            activite = genre === 'entrainement' ? { genre, champ: aptitude.champ, cout } : { genre, champ: aptitude.champ };
        } else if (genre === 'caracteristique') {
            demande = { genre, car, libelle: car.toUpperCase() };
            activite = { genre, car, champ: champDe(car), voie, saison: 1, cout };
        } else if (genre === 'pou-temple') {
            demande = { genre };
            activite = { genre, cout };
        } else return;
        const refus = refusDeLActivite(etat, demande);
        if (refus) { setMessage(refus); return; }
        const quoi = descriptionDe(activite);
        let maj: Record<string, unknown> = ecrireLEtat(commencer(etat, activite));
        let paye = '';
        if (cout > 0 && richesse) {
            const p = paiement(lunars ?? 0, cout);
            if ('refus' in p) { setMessage(p.refus); return; }
            maj = { ...maj, [richesse]: p.reste };
            paye = ` ; ${cout} L payés (${lunars} → ${p.reste} L)`;
        } else if (cout > 0) {
            paye = ` ; ${cout} L à retirer à la main (le pilote ne nomme pas les lunars : pilote 2.6.0)`;
        }
        setMessage(null);
        setCoutSaisi(null);
        geste(maj, `Saison — ${quoi} commence${paye} (p. 416-418).`);
    };
    const descriptionDe = (a: ActiviteDeLaSaison) => {
        switch (a.genre) {
            case 'entrainement': return `entraînement — ${nomDe(a.champ)}`;
            case 'recherche': return `recherche — ${nomDe(a.champ)}`;
            case 'caracteristique': return `${a.car.toUpperCase()} par ${a.voie === 'etude' ? 'l’étude' : 'l’entraînement'} — saison ${a.saison} / 2`;
            case 'pou-temple': return 'POU au temple';
        }
    };

    // ——— Les coches de la saison ———
    const entre = etat.entreLesAventures ?? [];
    const coches = etat.coches.map(c => {
        const mod = modificateurDExperience(progression, valeurs, c, sectionDuChamp(sections, c));
        return { champ: c, libelle: nomDe(c), score: nombre(valeurs[c]), mod: mod.valeur, categorie: mod.champ, entre: entre.includes(c) };
    });
    const cocherEntre = () => {
        if (!aCocher) return;
        const r = cocherEntreLesAventures(etat, aCocher, nomDe(aCocher));
        if ('refus' in r) { setMessage(r.refus); return; }
        setMessage(null);
        ecrireLEtatSeul(r.etat, `Saison — coche entre les aventures : ${nomDe(aCocher)} (p. 416).`);
        setACocher('');
    };
    const pou = valeurDe('pou');
    const chancesDePou = Math.max(0, (MAXIMUM_HUMAIN - pou) * 5);
    const pouALancer = testDePouALancer(etat);
    const activiteALancer = etat.activite && etat.activite.genre !== 'pou-temple';
    const aLancer = coches.length + (pouALancer ? 1 : 0) + (activiteALancer ? 1 : 0);

    // ——— La fin de saison ———
    const lancer = () => {
        if (lignes.length > 0) return; // un seul lancer par saison (C11)
        const nouvelles: Ligne[] = coches.map(c => {
            const t = testDExperience(c.champ, c.score, c.mod, de(100), choixDe(c.champ) === 'fixe' ? '3' : '1d6', de(6));
            return {
                cle: c.champ, sorte: 'coche', libelle: c.libelle,
                jet: c.mod ? `${t.d100} ${c.mod > 0 ? '+' : '−'} ${Math.abs(c.mod)} = ${t.total}` : String(t.d100),
                contre: `${c.score} %`, issue: t.reussi ? 'reussi' : 'rate',
                aptitude: t.reussi ? { champ: c.champ, gain: t.gain } : undefined,
            };
        });
        if (pouALancer) {
            const r = testDeGainDeCaracteristique(champDe('pou'), pou, de(100), choixDe(POU), de(3));
            nouvelles.push({
                cle: POU, sorte: 'pou', libelle: 'POU', jet: String(r.d100), contre: `${r.chances} %`, issue: r.reussi ? 'reussi' : 'rate',
                caracteristique: r.reussi ? { champ: r.champ, delta: r.apres - r.avant } : undefined, detail: r.detail,
            });
        }
        const a = etat.activite;
        if (a && a.genre !== 'pou-temple') {
            if (etapeDeLActivite(a) === 'avancer') {
                nouvelles.push({ cle: ACTIVITE, sorte: 'avance', libelle: descriptionDe(a), jet: 'saison 1 / 2 : rien à lancer', contre: '—', issue: 'avance' });
            } else if (a.genre === 'entrainement') {
                const g = finDeLEntrainement(a.champ, choixDe(ACTIVITE), de(6));
                nouvelles.push({ cle: ACTIVITE, sorte: 'activite', libelle: `Entraînement — ${nomDe(a.champ)}`, jet: g.detail.replace(/ \(p\. \d+\)$/, ''), contre: '—', issue: 'sans-test', aptitude: { champ: a.champ, gain: g.gain } });
            } else if (a.genre === 'recherche') {
                const mod = modificateurDExperience(progression, valeurs, a.champ, sectionDuChamp(sections, a.champ)).valeur;
                const t = finDeLaRecherche(a.champ, nombre(valeurs[a.champ]), mod, de(100), choixDe(ACTIVITE), de(6));
                nouvelles.push({
                    cle: ACTIVITE, sorte: 'activite', libelle: `Recherche — ${nomDe(a.champ)}`,
                    jet: mod ? `${t.d100} ${mod > 0 ? '+' : '−'} ${Math.abs(mod)} = ${t.total}` : String(t.d100),
                    contre: `${t.score} %`, issue: t.reussi ? 'reussi' : 'rate', aptitude: t.reussi ? { champ: a.champ, gain: t.gain } : undefined, detail: t.detail,
                });
            } else {
                const valeur = nombre(valeurs[a.champ]);
                const r = a.voie === 'etude'
                    ? testDeGainDeCaracteristique(a.champ, valeur, de(100), choixDe(ACTIVITE), de(3))
                    : entrainementDeCaracteristique(a.champ, valeur, de(3));
                nouvelles.push({
                    cle: ACTIVITE, sorte: 'activite', libelle: `${a.car.toUpperCase()} — ${a.voie === 'etude' ? 'étude' : 'entraînement'}`,
                    jet: r.d100 === undefined ? r.detail : String(r.d100), contre: r.chances === undefined ? '—' : `${r.chances} %`,
                    issue: r.chances === undefined ? 'sans-test' : r.reussi ? 'reussi' : 'rate',
                    caracteristique: r.reussi ? { champ: a.champ, delta: r.apres - r.avant } : undefined, detail: r.detail,
                });
            }
        }
        setLignes(nouvelles);
    };

    const gainDe = (l: Ligne): string => {
        if (l.aptitude) return appliquerLExperience(progression, valeurs, l.aptitude).ligne;
        if (l.caracteristique) {
            const cur = nombre(valeurs[l.caracteristique.champ]);
            return `${signe(l.caracteristique.delta)} → ${Math.min(MAXIMUM_HUMAIN, cur + l.caracteristique.delta)}`;
        }
        return '—';
    };
    const confirmer = (i: number) => {
        const l = lignes[i];
        let maj: Record<string, unknown> = {};
        let ecrit = '';
        if (l.aptitude) { const r = appliquerLExperience(progression, valeurs, l.aptitude); maj = r.maj; ecrit = r.ligne; }
        if (l.caracteristique) {
            const cur = nombre(valeurs[l.caracteristique.champ]);
            const apres = Math.min(MAXIMUM_HUMAIN, cur + l.caracteristique.delta);
            if (apres !== cur) maj = { [l.caracteristique.champ]: apres };
            ecrit = `${cur} → ${apres}`;
        }
        const suivant = l.sorte === 'coche' ? decocher(etat, l.cle)
            : l.sorte === 'pou' ? { ...cocherLeTestDePou(etat, false), activite: etat.activite?.genre === 'pou-temple' ? undefined : etat.activite }
            : { ...etat, activite: undefined };
        const pages = l.sorte === 'coche' ? 'p. 415' : l.sorte === 'pou' ? 'p. 418' : 'p. 416-418';
        const suite = l.caracteristique ? ' — voir « Attributs calculés »' : '';
        geste({ ...maj, ...ecrireLEtat(suivant) }, `Saison — ${l.libelle} : ${l.jet}${l.contre !== '—' ? ` contre ${l.contre}` : ''} ; ${ecrit || 'rien ne change'} (${pages})${suite}.`);
        setLignes(ls => ls.map((x, j) => (j === i ? { ...x, statut: 'confirme', ecrit } : x)));
    };
    const ignorer = (i: number) => setLignes(ls => ls.map((x, j) => (j === i ? { ...x, statut: 'ignore' } : x)));
    const passerALaSaisonSuivante = () => {
        const suivant = saisonSuivante(effacerLesCoches(etat));
        const avance = etat.activite && etapeDeLActivite(etat.activite) === 'avancer' && suivant.activite ? ` ; ${descriptionDe(suivant.activite)}` : '';
        geste(ecrireLEtat(suivant), `Saison suivante : coches effacées (p. 415)${avance}.`);
        setLignes([]);
        setMessage(null);
    };

    const radioDuGain = (cle: string, libelleDe: string, fixe: string) => (
        <span className="flex items-center gap-2" title="À annoncer avant le lancer (p. 415-418).">
            <label className="flex items-center gap-1"><input type="radio" name={`saison-${cle}`} checked={choixDe(cle) === 'de'} onChange={() => setChoix(c => ({ ...c, [cle]: 'de' }))} />{libelleDe}</label>
            <label className="flex items-center gap-1"><input type="radio" name={`saison-${cle}`} checked={choixDe(cle) === 'fixe'} onChange={() => setChoix(c => ({ ...c, [cle]: 'fixe' }))} />{fixe}</label>
        </span>
    );
    const gainDeLActivite = (a: ActiviteDeLaSaison): [string, string] | null =>
        a.genre === 'entrainement' ? ['1D6−1', '+2 %'] : a.genre === 'recherche' ? ['1D6−2', '+1 %']
            : a.genre === 'caracteristique' && a.voie === 'etude' ? ['1D3−1', '+1'] : null;

    return (
        <div data-saison-runequest className="flex flex-col gap-4 text-xs">
            <section className="flex flex-col gap-2" data-activite-de-la-saison>
                <span className={ETIQUETTE_RQ}>Activité de la saison (p. 416-418)</span>
                {etat.activite ? (
                    <div data-activite-en-cours={etat.activite.genre} className="flex flex-wrap items-center justify-between gap-2 border-l-4 border-accent bg-accent/10 px-2 py-1">
                        <span>En cours : {descriptionDe(etat.activite)}{'cout' in etat.activite && etat.activite.cout > 0 ? `, ${etat.activite.cout} L payés` : ''}</span>
                        <span className="flex items-center gap-2">
                            {gainDeLActivite(etat.activite) && radioDuGain(ACTIVITE, ...gainDeLActivite(etat.activite)!)}
                            <button type="button" className={BOUTON_RQ} title="Le coût payé n’est pas rendu ; « Annuler » le dernier geste le rend."
                                onClick={() => ecrireLEtatSeul({ ...etat, activite: undefined }, `Saison — ${descriptionDe(etat.activite!)} abandonnée.`)}>Abandonner</button>
                        </span>
                    </div>
                ) : (
                    <>
                        <div className="flex flex-wrap" role="group" aria-label="Activité de la saison">
                            {GENRES.map(g => (
                                <button key={g} type="button" aria-pressed={genre === g} onClick={() => choisirGenre(g)}
                                    className={`border border-app-border/40 px-2 py-0.5 text-ui-10 first:rounded-l-md last:rounded-r-md ${genre === g ? 'bg-accent text-app-on-accent font-bold' : 'hover:border-accent/50'}`}>
                                    {g === 'rien' ? 'Rien' : LIBELLES_DES_ACTIVITES[g]}
                                </button>
                            ))}
                        </div>
                        {(genre === 'entrainement' || genre === 'recherche') && (
                            <div className="flex flex-wrap items-center gap-2">
                                <label className="flex items-center gap-1">Aptitude
                                    <select aria-label="Aptitude de la saison" className={CHAMP_RQ} value={aptitude?.champ ?? ''} onChange={e => { setChamp(e.target.value); setCoutSaisi(null); }}>
                                        {aptitudes.map(a => <option key={a.champ} value={a.champ}>{a.libelle} ({a.valeur} %)</option>)}
                                    </select>
                                </label>
                                {genre === 'entrainement' && <>
                                    <label className="flex items-center gap-1">Catégorie
                                        <select aria-label="Catégorie de l’entraînement" className={CHAMP_RQ} value={categorie} onChange={e => { setCategorie(e.target.value as CategorieDEntrainement); setCoutSaisi(null); }}>
                                            {CATEGORIES.map(c => <option key={c} value={c}>{LIBELLES_DES_CATEGORIES[c]}</option>)}
                                        </select>
                                    </label>
                                    <label className="flex items-center gap-1"><input type="checkbox" checked={culte} onChange={e => { setCulte(e.target.checked); setCoutSaisi(null); }} />Compétence de culte (moitié prix)</label>
                                </>}
                            </div>
                        )}
                        {genre === 'caracteristique' && (
                            <div className="flex flex-wrap items-center gap-2">
                                <select aria-label="Caractéristique de la saison" className={CHAMP_RQ} value={car} onChange={e => setCar(e.target.value as CaracteristiqueEntrainable)}>
                                    {CARACTERISTIQUES.map(c => <option key={c} value={c}>{c.toUpperCase()} ({valeurDe(c)})</option>)}
                                </select>
                                <label className="flex items-center gap-1"><input type="radio" name="voie-saison" checked={voie === 'entrainement'} onChange={() => { setVoie('entrainement'); setCoutSaisi(null); }} />Entraînement (1D3−1, {COUT_D_UNE_CARACTERISTIQUE} L)</label>
                                <label className="flex items-center gap-1"><input type="radio" name="voie-saison" checked={voie === 'etude'} onChange={() => { setVoie('etude'); setCoutSaisi(null); }} />
                                    Étude (test ({MAXIMUM_HUMAIN} − {valeurDe(car)}) × 5 = {Math.max(0, (MAXIMUM_HUMAIN - valeurDe(car)) * 5)} %)</label>
                                <span className="w-full italic text-app-text/60">Deux saisons de travail ; INT et TAI par la magie seule{car === 'dex' ? ' ; DEX au plus DEX de départ × 1,5' : ''} (p. 418).</span>
                            </div>
                        )}
                        {genre === 'pou-temple' && (
                            <span className="italic text-app-text/60">Un jour et une nuit par semaine au temple ; le test de gain de POU se lance à la fin de la saison (p. 418).</span>
                        )}
                        {genre !== 'rien' && (
                            <div className="flex flex-wrap items-center gap-2">
                                {genre !== 'recherche' && !(genre === 'caracteristique' && voie === 'etude') && (
                                    <label className="flex items-center gap-1">Coût
                                        <input aria-label="Coût de l’activité" type="number" min={0} className={`w-16 ${CHAMP_RQ}`} value={coutSaisi ?? String(coutPropose)} onChange={e => setCoutSaisi(e.target.value)} />L
                                    </label>
                                )}
                                <button type="button" className={BOUTON_PRINCIPAL_RQ} onClick={commencerLActivite}>Commencer</button>
                                {genre === 'entrainement' && <span className="italic text-app-text/60">Table p. 417 : {coutPropose} L pour une saison ; 0 pour un service.</span>}
                            </div>
                        )}
                        <span className="text-app-text/60" data-lunars>
                            {lunars === undefined ? 'Le pilote ne nomme pas les lunars de la fiche (pilote 2.6.0) : le coût se retire à la main.' : `Lunars sur la fiche : ${lunars} L`}
                        </span>
                    </>
                )}
                {message && <p role="status" className="font-bold text-etat-alerte">{message}</p>}
            </section>

            <section className="flex flex-col gap-2 border-t border-app-border/30 pt-2" data-coches-de-la-saison>
                <span className={ETIQUETTE_RQ}>Coches de la saison (p. 415-418)</span>
                {coches.length === 0 && !etat.testDePou && <span className="text-app-text/60">Aucune coche.</span>}
                {coches.map(c => (
                    <div key={c.champ} className="flex items-center justify-between gap-2 rounded-md border border-app-border/40 px-2 py-1" data-coche-saison={c.champ}>
                        <span>
                            <span className="font-black text-accent">✓</span> {c.libelle} {c.score} %{c.categorie ? ` · ${libelleDuChamp(sections, valeurs, c.categorie)} ${c.mod > 0 ? '+' : ''}${c.mod} %` : ''}
                            {c.entre && <span className="ml-2 rounded-full border border-app-border/60 px-1.5 text-ui-9 text-app-text/70">entre les aventures</span>}
                        </span>
                        <span className="flex items-center gap-2">
                            {radioDuGain(c.champ, '+1D6 %', '+3 %')}
                            <button type="button" aria-label={`Retirer la coche de ${c.libelle}`} className={BOUTON_RQ} onClick={() => ecrireLEtatSeul(decocher(etat, c.champ))}>×</button>
                        </span>
                    </div>
                ))}
                {pouALancer && (
                    <div className="flex items-center justify-between gap-2 rounded-md border border-app-border/40 px-2 py-1" data-coche-saison="pou">
                        <span><span className="font-black text-accent">✓</span> Test de gain de POU — POU {pou} : {chancesDePou} %{etat.activite?.genre === 'pou-temple' ? ' (au temple)' : ''}</span>
                        {radioDuGain(POU, '1D3−1', '+1')}
                    </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                    <select aria-label="Compétence entre les aventures" className={CHAMP_RQ} value={aCocher} onChange={e => setACocher(e.target.value)} disabled={!!etat.absentDemiSaison}>
                        <option value="">Cocher entre les aventures…</option>
                        {aptitudes.filter(a => a.genre === 'competence' && !etat.coches.includes(a.champ)).map(a => <option key={a.champ} value={a.champ}>{a.libelle} ({a.valeur} %)</option>)}
                    </select>
                    <button type="button" className={BOUTON_RQ} disabled={!aCocher} onClick={cocherEntre}>Cocher</button>
                    <span className="font-mono" data-compteur-entre>{entre.length} / {COCHES_ENTRE_LES_AVENTURES}</span>
                </div>
                <label className="flex items-center gap-1">
                    <input type="checkbox" checked={!!etat.absentDemiSaison}
                        onChange={e => ecrireLEtatSeul(marquerLAbsence(etat, e.target.checked), e.target.checked ? 'Saison — absent plus d’une demi-saison : aucune coche entre les aventures (p. 416).' : undefined)} />
                    Absent plus d’une demi-saison (aucune coche entre les aventures)
                </label>
                <label className="flex items-center gap-1">
                    <input type="checkbox" checked={!!etat.testDePou}
                        onChange={e => ecrireLEtatSeul(cocherLeTestDePou(etat, e.target.checked), e.target.checked ? 'Saison — test de gain de POU gagné (p. 418).' : undefined)} />
                    Test de gain de POU gagné cette saison
                </label>
            </section>

            <section className="flex flex-col gap-2 border-t border-app-border/30 pt-2" data-fin-de-saison>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={ETIQUETTE_RQ}>Fin de saison</span>
                    {/* Un seul lancer par saison (C11, David le 06/12) : grisé tant que ses lignes sont là, jusqu'à « Saison suivante ». */}
                    <button type="button" className={BOUTON_PRINCIPAL_RQ}
                        disabled={lignes.length > 0 || (!aLancer && !(etat.activite && etapeDeLActivite(etat.activite) === 'avancer'))}
                        title={lignes.length > 0 ? 'Déjà lancée pour cette saison : « Saison suivante » la rouvre.' : undefined}
                        onClick={lancer}>
                        Lancer la fin de saison ({aLancer})
                    </button>
                </div>
                {lignes.length > 0 && (
                    <table className="w-full border-collapse">
                        <thead><tr className={ETIQUETTE_RQ}>
                            <th className="text-left font-black">Ligne</th><th className="font-black">Jet</th><th className="font-black">Contre</th>
                            <th className="font-black">Issue</th><th className="text-left font-black">Gain</th><th />
                        </tr></thead>
                        <tbody>
                            {lignes.map((l, i) => (
                                <tr key={l.cle} className="border-t border-app-border/20" data-ligne-saison={l.cle} title={l.detail}>
                                    <td className="py-1 font-bold">{l.libelle}</td>
                                    <td className="py-1 text-center font-mono">{l.jet}</td>
                                    <td className="py-1 text-center font-mono">{l.contre}</td>
                                    <td className={`py-1 text-center text-ui-9 font-black uppercase tracking-widest ${l.issue === 'reussi' ? 'text-etat-succes' : 'text-app-text/50'}`}>
                                        {l.issue === 'reussi' ? 'réussi' : l.issue === 'rate' ? 'raté' : l.issue === 'sans-test' ? 'sans test' : 'à suivre'}
                                    </td>
                                    <td className="py-1 font-mono">{l.statut === 'confirme' ? (l.ecrit || '—') : l.aptitude || l.caracteristique ? gainDe(l) : '—'}</td>
                                    <td className="py-1 text-right">
                                        {(l.aptitude || l.caracteristique) && !l.statut && <span className="flex justify-end gap-1">
                                            <button type="button" className={BOUTON_RQ} onClick={() => confirmer(i)}>Confirmer</button>
                                            <button type="button" className={BOUTON_RQ} onClick={() => ignorer(i)}>Ignorer</button>
                                        </span>}
                                        {l.statut && <span className="italic text-app-text/60">{l.statut === 'confirme' ? 'écrit' : 'ignoré'}</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <button type="button" className={BOUTON_RQ} onClick={passerALaSaisonSuivante}
                        title="Efface les coches ; une caractéristique passe à sa seconde saison, toute autre activité se clôt.">Saison suivante</button>
                    <span className="italic text-app-text/60">Rien ne s’écrit sur la fiche sans « Confirmer ». Après un changement de POU, voir « Attributs calculés ».</span>
                </div>
                {dernier && (
                    <span className="italic text-app-text/60" data-dernier-geste>
                        Dernier geste : {dernier.ligne}{' '}
                        <button type="button" className="underline text-accent" onClick={() => { appliquer(dernier.avant); consigner(`Annulé : ${dernier.ligne}`); setDernier(null); }}>Annuler</button>
                    </span>
                )}
            </section>
        </div>
    );
};
