import React, { useState } from 'react';
import { Bouton, Etiquette } from '../../../../components/socle';
import { NOMS_DES_AXES, type AxeDePriere } from '../../../dice/systemes/prieresDeWarhammer';
import {
    CHOIX_DU_CRITIQUE, augmenterLeSort, energieDepensee, interrompreLaFocalisation, niDuSort, prixDuComposant,
    type ChoixDuCritique, type FocalisationEnCours, type GraviteImparfaite, type NatureDeMagie, type SortDeLaFiche,
} from '../../../dice/systemes/magieDeWarhammer';
import { direLIncantation, direLaGravite, direLesCauses, type IssueDuSort, type ReglageDuSort, type SortDuLancer } from '../../../dice/systemes/sortAuJetDeWarhammer';
import { direLeDR } from '../../../dice/systemes/jetDeWarhammer';
import { direLeProjectile } from '../../../dice/systemes/projectileDeWarhammer';
import { TABLES_IMPARFAITES } from '../../../dice/systemes/tablesDeWarhammer';
import { jugerLeTest, type OptionsDeWarhammer, type TestDeWarhammer } from '../../../dice/systemes/warhammer';
import { AmeliorationsWarhammer } from './AmeliorationsWarhammer';
import { TirageWarhammer } from './TirageWarhammer';
import { Compteur, DeDejaLance } from './WarhammerAuJet';

/**
 * **Le Sort de Warhammer au panneau** — 31/12/2026, tâche T10 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (C14 à C20, C22 à C27, C35, C36). David :
 * « A, avec le tableau des améliorations et la jauge du NI pris à B, et C sur la tablette ».
 *
 * Le lanceur choisit et focalise ; les Incantations Imparfaites et l'Interruption se règlent au poste (Q3). Pages
 * **imprimées** (PDF = imprimée + 2).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const AXES: readonly AxeDePriere[] = ['portee', 'cible', 'duree'];
/** Des garde-fous : le livre ne borne ni la pénalité, ni le niveau d'un Talent, ni le NI. */
const TENUE_MAX = 10, RESISTANCE_MAX = 10, NI_MAX = 40, CASES_MAX = 40;
const deuxChiffres = (n: number) => (n % 100 === 0 ? '00' : String(n).padStart(2, '0'));
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

type Tirer = { d100: () => number; consigner: (titre: string, texte: string) => void };

/** Les DR contre le NI (maquette B) : le NI en cases foncées, un trait, le surplus en vert. */
const JaugeDuNI: React.FC<{ dr: number; ni: number }> = ({ dr, ni }) => {
    const acquis = Math.max(0, dr);
    return (
        <div role="img" aria-label={`${direLeDR(dr)}, NI ${ni}`} data-jauge-du-ni className="flex flex-wrap items-center justify-center gap-1.5">
            {Array.from({ length: Math.min(CASES_MAX, Math.max(ni, acquis)) }, (_, i) => (
                <React.Fragment key={i}>
                    {i === ni && <span className="mx-1 h-6 w-px bg-app-text" />}
                    <span className={`h-5 w-5 rounded-sm border ${i >= ni ? 'border-etat-succes bg-etat-succes' : `border-app-text/60 ${i < acquis ? 'bg-app-text' : ''}`}`} />
                </React.Fragment>
            ))}
            <span className="ml-2 font-mono text-xs font-black">NI {ni}</span>
        </div>
    );
};

const ImparfaiteATirer: React.FC<Tirer & { gravite: GraviteImparfaite; texte: string }> = ({ gravite, texte, d100, consigner }) => (
    <TirageWarhammer titre={direLaGravite(gravite)} texte={texte} bouton="Tirer le tableau" consigner={consigner}
        tirer={() => { const de = d100(); return { table: TABLES_IMPARFAITES[gravite], de, lu: de }; }} />
);

/** Au poste : le Test de Calme d'un sorcier perturbé (C24, p. 237). L'énergie ne se perd que sur le geste du meneur. */
const InterruptionAuPoste: React.FC<Tirer & {
    enCours: FocalisationEnCours | null;
    /** Son Calme Difficile, − 20 et États compris ; `null` : la fiche ne le donne pas. */
    calme: number | null;
    options?: OptionsDeWarhammer;
    perdre: () => void;
}> = ({ enCours, calme, options, perdre, d100, consigner }) => {
    const [ouverte, setOuverte] = useState(false);
    const [saisie, setSaisie] = useState('');
    const [test, setTest] = useState<TestDeWarhammer | null>(null);
    /** Le total au moment du geste : la fiche, elle, est déjà vide. */
    const [perdus, setPerdus] = useState<number | null>(null);
    if (!ouverte) {
        return enCours && enCours.dr > 0 ? <Bouton cibleTactile onClick={() => { setOuverte(true); setTest(null); setPerdus(null); }}>Interrompu…</Bouton> : null;
    }
    const lancer = () => {
        const lu = saisie.trim() === '' ? NaN : Number(saisie), deja = Number.isInteger(lu) && lu >= 0 && lu <= 100;
        const nouveau = jugerLeTest(deja ? lu || 100 : d100(), calme ?? 0, options);
        setSaisie(''); setTest(nouveau);
        consigner('Focalisation interrompue', `Calme Difficile, ${nouveau.reussi ? 'réussi' : 'raté'}, ${direLeDR(nouveau.dr)} — ${deuxChiffres(nouveau.de)} contre ${nouveau.valeur}`);
    };
    const rate = calme === null || (!!test && interrompreLaFocalisation(enCours?.dr ?? 0, test).imparfaite !== null);
    return (
        <section aria-label="Focalisation interrompue" className="flex w-full flex-col gap-3 rounded-lg border border-app-border/60 p-3">
            <p className="text-sm">{calme === null ? 'La fiche ne donne pas le Calme : le faire tester, Difficile (− 20), et régler ici un échec.'
                : `Test de Calme Difficile, ${calme} à ne pas dépasser. Raté, une Incantation Imparfaite Mineure et tous les DR sont perdus (p. 237).`}</p>
            {calme !== null && perdus === null && <DeDejaLance valeur={saisie} changer={setSaisie} />}
            {test && <p role="status" className={`text-sm font-black ${test.reussi ? 'text-etat-succes' : 'text-etat-danger'}`}>
                {deuxChiffres(test.de)} contre {test.valeur}, {direLeDR(test.dr)} : {test.reussi ? `l’énergie tient, ${enCours?.dr ?? 0} DR gardés` : 'la concentration se brise'}.
            </p>}
            {rate && <ImparfaiteATirer gravite="mineure" texte="Le sorcier a été interrompu." d100={d100} consigner={consigner} />}
            {perdus !== null && <p className="text-sm">Énergie perdue : {perdus} → 0.</p>}
            <div className="flex flex-wrap justify-end gap-3">
                <Bouton cibleTactile onClick={() => setOuverte(false)}>Refermer</Bouton>
                {calme !== null && perdus === null && <Bouton variante={test ? 'neutre' : 'accent'} cibleTactile onClick={lancer}>{test ? 'Tester à nouveau' : 'Tester le Calme'}</Bouton>}
                {rate && perdus === null && enCours && (
                    <Bouton variante="danger" cibleTactile onClick={() => {
                        setPerdus(enCours.dr); perdre();
                        consigner('Focalisation', `${enCours.sort} : ${enCours.dr} → 0 — interrompue`);
                    }}>Perdre l’énergie ({enCours.dr} → 0)</Bouton>
                )}
            </div>
        </section>
    );
};

/** Un Round de Focalisation déjà fait, pour la liste de la maquette C. */
export interface RoundDeFocalisation { de: number; valeur: number; dr: number; total: number }

export const ChoixDuSort: React.FC<{
    sort: SortDuLancer;
    inscrits: readonly SortDeLaFiche[];
    enCours: FocalisationEnCours | null;
    regler: (r: ReglageDuSort) => void;
    /** Passe d'un Test à l'autre ; absent, la fiche n'a pas l'autre Compétence. */
    allerA: Partial<Record<NatureDeMagie, () => void>>;
    /** La zone la mieux protégée, en PA. */
    armure: number;
    rounds?: readonly RoundDeFocalisation[];
    /** Vide la Focalisation de la fiche ; absent, rien ne peut s'y écrire. */
    vider?: () => void;
    consigner: Tirer['consigner'];
    joueur?: boolean;
    /** Au poste : ce que la tablette ne tire pas (Q3). */
    poste?: Pick<Tirer, 'd100'> & { calme: number | null; options?: OptionsDeWarhammer };
}> = ({ sort, inscrits, enCours, regler, allerA, armure, rounds = [], vider, consigner, joueur = false, poste }) => {
    const [imparfaites, setImparfaites] = useState(false);
    const { ni, avant, nature, grimoire, pret } = sort;
    const aFocaliser = niDuSort(ni, { grimoire }), encore = Math.max(0, aFocaliser - avant);
    const faits = [`NI ${ni}`, ...AXES.filter(a => sort[a]).map(a => `${a === 'cible' ? 'Cible' : NOMS_DES_AXES[a]} ${sort[a]}`), sort.effets].filter(Boolean).join(' · ');
    const ailleurs = enCours && enCours.dr > 0 && avant === 0 ? enCours : null;
    const gestes = ([
        ['incantation', pret ? 'Lancer le Sort focalisé, NI 0' : `Lancer maintenant, NI ${aFocaliser}`],
        ['focalisation', `Focaliser ${avant ? 'encore' : 'd’abord'}, ${avant} / ${aFocaliser}`],
    ] as const).filter(([cle]) => cle === nature || (allerA[cle] && (cle === 'incantation' || ni > 0)));
    const caseACocher = (libelle: string, cle: 'composant' | 'grimoire' | 'influence') => (
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-bold">
            <input type="checkbox" className="h-5 w-5 accent-accent" checked={sort[cle]} onChange={e => regler({ [cle]: e.target.checked })} />{libelle}
        </label>
    );
    return (
        <div data-choix-du-sort className="flex flex-col gap-3 border-t border-app-border/40 pt-3">
            <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
                <label className="flex flex-1 basis-52 flex-col gap-1"><span className={etiquette}>Sort</span>
                    <select value={sort.champ} onChange={e => regler({ champ: e.target.value })}
                        className="min-h-[44px] rounded-lg border border-app-border/40 bg-app-bg/60 px-3 text-xs font-bold focus:outline-none focus:border-accent/50">
                        {inscrits.map(s => <option key={s.champ} value={s.champ}>{s.nom}</option>)}
                        <option value="">— un autre, hors de la fiche —</option>
                    </select>
                </label>
                {!sort.champ && <Compteur libelle="NI du Sort" valeur={ni} min={0} max={NI_MAX} changer={n => regler({ ni: n })} />}
            </div>
            <p data-faits-du-sort className="text-sm">{faits}</p>
            {sort.champ && ni === 0 && <p className="text-xs text-app-text/70">Sans NI sur la fiche, le Sort se lit comme un Sort mineur, NI 0.</p>}
            <div role="group" aria-label="Lancer ou focaliser" className="flex flex-wrap gap-2">
                {gestes.map(([cle, label]) => (
                    <button key={cle} type="button" aria-pressed={nature === cle} onClick={() => allerA[cle]?.()}
                        className={`min-h-[44px] flex-1 basis-48 rounded-lg border px-3 text-xs font-bold ${focus} ${
                            nature === cle ? 'border-accent bg-accent text-app-on-accent' : 'border-app-border/40 bg-app-bg/60 hover:border-accent/60'}`}>{label}</button>
                ))}
            </div>
            {ailleurs && <p className="text-xs text-etat-danger">
                Focalisation en cours pour {ailleurs.sort}, {ailleurs.dr} DR : focaliser {sort.nom} la remplace.
            </p>}
            {(nature === 'focalisation' || avant > 0) && (
                <section data-focalisation aria-label="Focalisation" className="flex flex-col gap-3 rounded-lg border border-app-border/40 bg-app-bg/60 p-3">
                    <p className="flex flex-wrap items-baseline gap-3">
                        <span data-total className="font-mono text-4xl font-black leading-none">{avant} / {aFocaliser}</span>
                        <span className="text-sm">{pret ? `Prêt : ${sort.nom} se lance au prochain Round, à NI 0.` : ni === 0 ? 'Donner le NI du Sort pour savoir ce qu’il reste à focaliser.' : `Encore ${encore} DR avant de pouvoir lancer le Sort.`}</span>
                    </p>
                    <JaugeDuNI dr={avant} ni={aFocaliser} />
                    {rounds.length > 0 && (
                        <ol data-rounds className="flex flex-col gap-1 text-xs text-app-text/70">
                            {rounds.map((r, i) => <li key={i}>Round {i + 1} : <span className="font-mono">{deuxChiffres(r.de)}</span> contre {r.valeur}, {direLeDR(r.dr)}, total {r.total}</li>)}
                        </ol>
                    )}
                    {nature === 'focalisation' && <p className="text-xs text-app-text/70">Un double raté, ou un raté finissant par 0, fait une Incantation Imparfaite Majeure. L’Avantage ne compte pas (p. 236-237).</p>}
                    {joueur && avant > 0 && <p className="text-xs text-app-text/70">Interrompu ? Le meneur vous demandera un Test de Calme.</p>}
                    {avant > 0 && vider && <div className="flex justify-end"><Bouton cibleTactile onClick={() => {
                        vider();
                        consigner('Focalisation', `${sort.nom} : ${avant} → 0 — abandonnée`);
                    }}>Abandonner</Bouton></div>}
                </section>
            )}
            <div className="flex flex-wrap gap-x-6">
                {nature === 'incantation' && caseACocher(`Composant (${pluriel(prixDuComposant(ni), 'pistole')})`, 'composant')}
                {caseACocher('Depuis le grimoire (NI × 2)', 'grimoire')}
                {caseACocher('Influence corruptrice proche', 'influence')}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Compteur libelle="Pénalité de DR" valeur={0 - sort.tenue} min={0} max={TENUE_MAX} affiche={sort.tenue ? `−${-sort.tenue}` : '0'}
                    aide={`Armure ${armure} PA · 1 de plus sans la tenue du Domaine (p. 237)`} changer={tenue => regler({ tenue })} />
                {nature === 'incantation' && poste && <Compteur libelle="Résistance à la Magie" valeur={sort.resistance} min={0} max={RESISTANCE_MAX}
                    aide="Le niveau de la cible : − 2 DR chacun (p. 144)" changer={resistance => regler({ resistance })} />}
            </div>
            {poste && (
                <div className="flex flex-wrap justify-end gap-3">
                    <Bouton cibleTactile aria-expanded={imparfaites} onClick={() => setImparfaites(o => !o)}>{imparfaites ? 'Refermer les tableaux' : 'Incantation Imparfaite…'}</Bouton>
                    {vider && <InterruptionAuPoste enCours={enCours} calme={poste.calme} options={poste.options} d100={poste.d100} consigner={consigner} perdre={vider} />}
                </div>
            )}
            {poste && imparfaites && (['mineure', 'majeure'] as const).map(g => (
                <ImparfaiteATirer key={g} gravite={g} texte="Pour un Sort lancé sur la tablette du joueur." d100={poste.d100} consigner={consigner} />
            ))}
        </div>
    );
};

export const SuitesDuSort: React.FC<Tirer & {
    sort: SortDuLancer & { choix?: ChoixDuCritique; depensee?: boolean; coupPorte?: boolean };
    test: TestDeWarhammer;
    /** `null` : le dé du Contre-sort manque encore. */
    issue: IssueDuSort | null;
    choisir: (choix: ChoixDuCritique) => void;
    /** Vide la Focalisation de la fiche ; absent, rien ne peut s'y écrire. */
    depenser?: () => void;
    joueur?: boolean;
}> = ({ sort, test, issue, choisir, depenser, joueur = false, d100, consigner }) => {
    if (!issue) return <p data-suites-du-sort className="border-t border-app-border/40 pt-3 text-center text-sm font-black">{sort.nom} : en attente du Contre-sort.</p>;
    const { incantation, focalisation, imparfaite, critique } = issue;
    const reussi = incantation ? incantation.lance : test.reussi;
    const lignes = AXES.map(a => ({ cle: a, label: NOMS_DES_AXES[a], base: sort[a] ?? '', obtenir: (fois: number) => augmenterLeSort(a, sort[a], fois) }));
    const absorbee = imparfaite && !imparfaite.gravite;
    const causes = imparfaite ? direLesCauses(imparfaite.causes) : '';
    const texte = imparfaite ? `${causes.charAt(0).toUpperCase()}${causes.slice(1)}.${imparfaite.gravite !== imparfaite.sansComposant ? ' Le composant l’a ramenée à une Mineure.' : ''}` : '';
    return (
        <div data-suites-du-sort className="flex flex-col gap-3 border-t border-app-border/40 pt-3">
            <p className={`text-center text-sm font-black ${reussi ? 'text-etat-succes' : 'text-etat-danger'}`}>
                {sort.nom} — {incantation ? direLIncantation(sort, incantation)
                    : focalisation!.pret ? 'prêt, à lancer au prochain Round à NI 0' : `encore ${sort.niVise - focalisation!.total} DR à focaliser`}
            </p>
            {focalisation && <p data-total-focalise className="text-center font-mono text-2xl font-black">{sort.avant} → {focalisation.total} / {sort.niVise}</p>}
            {incantation && !incantation.dissipe && incantation.dr !== test.dr && (
                <p className="text-center text-xs text-app-text/70">{direLeDR(incantation.dr)} après {[...(sort.resistance ? ['la Résistance à la Magie'] : []), ...(incantation.dr !== test.dr - 2 * sort.resistance ? ['le Contre-sort'] : [])].join(' et ')}.</p>
            )}
            {incantation && !incantation.dissipe && <JaugeDuNI dr={incantation.dr} ni={sort.niVise} />}
            {critique && incantation && (
                <div role="group" aria-label="Incantation Critique" className="flex flex-col gap-2 rounded-lg border border-app-border/60 p-3">
                    <span className="flex flex-wrap items-center gap-3"><Etiquette ton="succes">Incantation Critique</Etiquette><span className="text-xs">Un effet au choix (p. 234).</span></span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {CHOIX_DU_CRITIQUE.map(c => (
                            <button key={c.cle} type="button" aria-pressed={sort.choix === c.cle} disabled={sort.depensee || sort.coupPorte} onClick={() => choisir(c.cle)}
                                className={`flex min-h-[44px] flex-col gap-1 rounded-lg border p-2 text-left text-xs disabled:opacity-60 ${focus} ${
                                    sort.choix === c.cle ? 'border-accent bg-accent text-app-on-accent' : 'border-app-border/40 bg-app-bg/60 hover:border-accent/60'}`}>
                                <span className="font-black">{c.cle === 'blessure-critique' ? 'Blessure critique' : c.label}</span><span>{c.aide}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {joueur && incantation?.lance && typeof sort.projectile?.degats === 'number' && (
                <p data-projectile-du-joueur className="text-center text-sm">
                    {direLeProjectile({ ...sort, degats: sort.projectile.degats, dr: incantation.dr, de: test.de })}, avant l’Endurance et l’armure de la cible. Le meneur les applique.
                </p>
            )}
            {!!incantation?.ameliorations && <AmeliorationsWarhammer total={incantation.ameliorations} lignes={lignes} joueur={joueur} retenir={t => consigner(`${sort.nom} · améliorations`, t)} />}
            {imparfaite?.gravite && (joueur ? (
                <div data-imparfaite className="flex flex-col gap-1 rounded-lg border border-etat-danger/60 bg-app-bg/60 p-3">
                    <span className="text-ui-11 font-black uppercase tracking-widest text-etat-danger">{direLaGravite(imparfaite.gravite)}</span>
                    <p className="text-sm">{texte} Le meneur tire le tableau.</p>
                </div>
            ) : <div data-imparfaite><ImparfaiteATirer gravite={imparfaite.gravite} texte={texte} d100={d100} consigner={consigner} /></div>)}
            {sort.composant && <p className="text-xs text-app-text/70">
                Composant consumé, {pluriel(prixDuComposant(sort.ni), 'pistole')}{absorbee ? ` : il a absorbé l’Incantation Imparfaite Mineure (${causes})` : ''}.
            </p>}
            {incantation && sort.focalise && energieDepensee(test, incantation) && (sort.depensee
                ? <p role="status" className="text-sm">Énergie focalisée dépensée.</p>
                : depenser && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="font-mono text-sm">Focalisation {sort.avant} → 0</span>
                        <Bouton variante="accent" cibleTactile onClick={depenser}>{test.reussi ? 'Dépenser l’énergie' : 'Perdre l’énergie'}</Bouton>
                    </div>
                ))}
        </div>
    );
};
