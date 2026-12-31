import React, { useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Bouton } from '../../../../components/socle';
import type { SheetSection } from '../../../../data/defaultSheetTemplates';
import { useCombatStore } from '../../../combat/useCombatStore';
import type { ComposanteDeJet } from '../../../dice/DescripteurDeJet';
import { malusDeLEtat, malusDesEtats, nommerLEtat, type EtatPorte } from '../../../dice/systemes/etatsDeWarhammer';
import { ATOUTS_DE_WARHAMMER, direLesEffetsSurLeTest, drDeLArme, type ArmeDuTest } from '../../../dice/systemes/atoutsDeWarhammer';
import { natureDeLaMagie } from '../../../dice/systemes/magieDeWarhammer';
import type { ArmeDeWarhammer, RegleDesBlessuresDeWarhammer, ReglageDeLArme } from '../../../combat/logic/coupsDeWarhammer';
import {
    BORNES_DU_CHOIX, direLeDR, jugerLeCamp, opposerWarhammer,
    type CalculDeWarhammer, type CampDeWarhammer, type ChoixDeWarhammer, type NatureDuTest, type RegleDeWarhammer,
} from '../../../dice/systemes/jetDeWarhammer';
import {
    DIFFICULTES_DE_WARHAMMER, DR_DES_RESULTATS, LIBELLES_DES_RESULTATS,
    type DifficulteDeWarhammer, type OptionsDeWarhammer, type ResultatDeWarhammer, type TestDeWarhammer,
} from '../../../dice/systemes/warhammer';
import { useSessionOSStore } from '../../useSessionOSStore';
import {
    ADVERSAIRE_SAISI, SANS_ADVERSAIRE, adversairesDeWarhammer, armeDeLAdversaire, avantageAuPlateau, avantageDeLAdversaire, campDeLAdversaire, faceA,
    malusDeLAdversaire, testsDeLAdversaire, type ReglageDeLAdversaire,
} from './adversairesDeWarhammer';

/**
 * **Le Test de Warhammer au panneau** — 30/12/2026, tâche T5 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`. David a choisi les maquettes A et C :
 * « je prends les difficultés en boutons avec l'opposition ».
 *
 * Le même panneau sert au poste et à la tablette ; seule l'opposition reste au meneur. Rien ne s'écrit
 * sur une fiche. Pages **imprimées** (PDF = imprimée + 2).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const champ = 'min-h-[44px] rounded-lg border border-app-border/40 bg-app-bg/60 px-3 text-xs font-bold focus:outline-none focus:border-accent/50';
const cadre = 'rounded-lg border border-app-border/40 bg-app-bg/60';
const signe = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
const lireDe = (de: number) => (de === 100 ? '00' : String(de).padStart(2, '0'));
const nombre = (n: number) => (n < 0 ? `−${-n}` : String(n));
const borner = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Un compteur − / + : des boutons, pas un champ, pour ne rien taper sur une tablette. */
export const Compteur: React.FC<{
    libelle: string; valeur: number; min: number; max: number; pas?: number; aide?: string; affiche?: string;
    changer: (valeur: number) => void;
}> = ({ libelle, valeur, min, max, pas = 1, aide, affiche, changer }) => {
    const bouton = 'flex min-h-[44px] min-w-[44px] items-center justify-center text-app-text/70 hover:text-accent disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent';
    return (
        <div role="group" aria-label={libelle} className="flex flex-col gap-1">
            <span className={etiquette}>{libelle}</span>
            <div className={`flex items-center ${cadre}`}>
                <button type="button" aria-label={`${libelle} : moins`} disabled={valeur <= min} className={bouton}
                    onClick={() => changer(borner(valeur - pas, min, max))}><Minus size={14} aria-hidden /></button>
                <output className="min-w-10 flex-1 text-center font-mono text-sm font-black">{affiche ?? valeur}</output>
                <button type="button" aria-label={`${libelle} : plus`} disabled={valeur >= max} className={bouton}
                    onClick={() => changer(borner(valeur + pas, min, max))}><Plus size={14} aria-hidden /></button>
            </div>
            {aide && <span className="text-ui-10 text-app-text/50">{aide}</span>}
        </div>
    );
};

/** D'où vient la valeur nue : « Agilité 30 + 4 Augmentations = 34 ». */
export const ScoreWarhammer: React.FC<{ calcul?: CalculDeWarhammer }> = ({ calcul }) => {
    if (!calcul) return null;
    const { caracteristique: carac, augmentations } = calcul;
    const fort = 'font-mono font-black text-app-text';
    return (
        <p data-score-warhammer className="text-xs text-app-text/60">
            {!carac ? <span className={fort}>{calcul.score}</span>
                : <>{carac.label} <span className={fort}>{carac.valeur}</span>
                    {augmentations !== undefined && <> + <span className={fort}>{augmentations}</span> Augmentation{augmentations > 1 ? 's' : ''} = <span className={fort}>{calcul.score}</span></>}</>}
        </p>
    );
};

/**
 * Les États du personnage (C22). Un malus qui vaut pour tous les Tests est coché ; un malus limité (vue,
 * ouïe, déplacement) attend qu'on dise que ce Test en est un. Seul le pire compte.
 */
const EtatsWarhammer: React.FC<{
    etats: readonly EtatPorte[]; reglages: Readonly<Record<string, boolean>>; regler: (r: Record<string, boolean>) => void;
}> = ({ etats, reglages, regler }) => {
    const avecMalus = etats.filter(e => e.malus);
    if (!avecMalus.length) return null;
    const { points, etat } = malusDesEtats(etats, reglages);
    return (
        <fieldset data-etats-warhammer className="flex flex-col gap-1">
            <legend className={etiquette}>États</legend>
            <div className="flex flex-wrap gap-x-4">
                {avecMalus.map(e => (
                    <label key={e.nom} className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-bold">
                        <input type="checkbox" className="h-5 w-5 accent-accent" checked={reglages[e.nom] ?? !e.malus!.quand}
                            onChange={x => regler({ ...reglages, [e.nom]: x.target.checked })} />
                        <span>{e.icone} {nommerLEtat(e)} <span className="font-mono">{signe(malusDeLEtat(e))}</span>{e.malus!.quand ? ` (${e.malus!.quand})` : ''}</span>
                    </label>
                ))}
            </div>
            {avecMalus.length > 1 && (
                <span className="text-ui-10 text-app-text/50">{etat ? `Seul le pire compte : ${etat}, ${signe(points)} (p. 167).` : 'Aucun ne pèse sur ce Test.'}</span>
            )}
        </fieldset>
    );
};

/**
 * L'arme d'un Test de combat (T8), choisie **avant** de lancer : Précise, Pointue, Imprécise et Défensive
 * changent le Test lui-même. Rien ne s'affiche quand la fiche ne porte aucun Atout.
 */
export const ChoixDeLArme: React.FC<{
    libelle: string;
    armes: readonly ArmeDeWarhammer[];
    arme?: ArmeDuTest;
    regler: (reglage: ReglageDeLArme) => void;
}> = ({ libelle, armes, arme, regler }) => {
    const deLaFiche = armes.find(a => a.nom === arme?.nom);
    if (!armes.some(a => a.nom !== 'Mains nues' && (a.atouts.length || a.autres.length))) return null;
    const effets = direLesEffetsSurLeTest(arme);
    const aDesAtouts = !!deLaFiche && (deLaFiche.autres.length > 0
        || deLaFiche.atouts.some(cle => !ATOUTS_DE_WARHAMMER.find(a => a.cle === cle)?.defaut));
    return (
        <div data-arme-warhammer className="flex flex-col gap-1">
            <label className="flex flex-col gap-1"><span className={etiquette}>{libelle}</span>
                <select className={champ} value={arme?.nom ?? ''} onChange={e => regler({ nom: e.target.value })}>
                    <option value="">— aucune de ses armes —</option>
                    {armes.map((a, i) => <option key={i} value={a.nom}>{a.nom}</option>)}
                </select>
            </label>
            {aDesAtouts && (
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-bold">
                    <input type="checkbox" className="h-5 w-5 accent-accent" checked={!!arme?.sansMaitrise}
                        onChange={e => regler({ nom: arme!.nom, sansMaitrise: e.target.checked })} />
                    Aucune Augmentation dans le Groupe de l’arme : Atouts perdus (p. 296)
                </label>
            )}
            {effets.length > 0 && <span data-effets-de-l-arme className="text-xs text-app-text/70">{effets.join(' · ')}</span>}
        </div>
    );
};

export const PreparationWarhammer: React.FC<{
    choix: ChoixDeWarhammer;
    setChoix: (maj: (c: ChoixDeWarhammer) => ChoixDeWarhammer) => void;
    /** Absent tant qu'aucun Test n'est choisi, ou qu'il ne peut pas se lancer. */
    calcul?: CalculDeWarhammer;
    /** L'Avantage que le plateau lui donne pour ce Test ; 0 hors du combat. */
    avantageDuPlateau?: number;
    etats?: { portes: readonly EtatPorte[]; reglages: Readonly<Record<string, boolean>>; regler: (r: Record<string, boolean>) => void };
    /** Le choix de l'arme, pour un Test de combat. */
    children?: React.ReactNode;
}> = ({ choix, setChoix, calcul, avantageDuPlateau = 0, etats, children }) => {
    const basculer = (cle: DifficulteDeWarhammer) => setChoix(c => ({
        ...c,
        // Intermédiaire n'ajoute rien : c'est l'absence de difficulté, et le bouton qui efface les autres.
        difficultes: cle === 'intermediaire' ? []
            : c.difficultes.includes(cle) ? c.difficultes.filter(x => x !== cle) : [...c.difficultes, cle],
    }));
    const retenue = (cle: DifficulteDeWarhammer) =>
        cle === 'intermediaire' ? choix.difficultes.every(x => x === 'intermediaire') : choix.difficultes.includes(cle);
    return (
        <div data-preparation-warhammer className="flex w-full flex-col gap-3">
            <div role="group" aria-label="Difficulté" className="flex flex-col gap-1">
                <span className={etiquette}>Difficulté</span>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-2">
                    {DIFFICULTES_DE_WARHAMMER.map(d => (
                        <button key={d.cle} type="button" aria-pressed={retenue(d.cle)} onClick={() => basculer(d.cle)}
                            className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg border px-1 text-ui-11 font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                                retenue(d.cle) ? 'border-accent bg-accent text-app-on-accent' : 'border-app-border/40 bg-app-bg/60 hover:border-accent/60'}`}>
                            <span>{d.label}</span>
                            <span className="font-mono font-black">{signe(d.modificateur)}</span>
                        </button>
                    ))}
                </div>
                <span className="text-ui-10 text-app-text/50">Deux difficultés choisies se combinent, entre −30 et +60 (p. 162).</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Compteur libelle="Avantage" valeur={choix.avantage} min={0} max={BORNES_DU_CHOIX.avantage}
                    aide={avantageDuPlateau ? `+10 par point · ${avantageDuPlateau} au combat` : '+10 par point'}
                    changer={avantage => setChoix(c => ({ ...c, avantage }))} />
                <Compteur libelle="Soutien" valeur={choix.aides} min={0} max={BORNES_DU_CHOIX.aides} aide="+10 par personnage qui aide"
                    changer={aides => setChoix(c => ({ ...c, aides }))} />
                <Compteur libelle="Autre" valeur={choix.exceptionnel} min={-BORNES_DU_CHOIX.exceptionnel} max={BORNES_DU_CHOIX.exceptionnel} pas={10}
                    affiche={choix.exceptionnel ? signe(choix.exceptionnel) : '0'} aide="Situation exceptionnelle, au meneur"
                    changer={exceptionnel => setChoix(c => ({ ...c, exceptionnel }))} />
            </div>
            {children}
            {etats && <EtatsWarhammer etats={etats.portes} reglages={etats.reglages} regler={etats.regler} />}
            {calcul && (
                <div data-valeur-warhammer className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg border-2 border-accent/60 px-4 py-2">
                    {calcul.explication && <span className="font-mono text-sm text-app-text/70">{calcul.explication} =</span>}
                    <span className="font-mono text-4xl font-black leading-none text-accent">{nombre(calcul.valeur)}</span>
                    <span className="ml-auto text-xs italic text-app-text/60">à ne pas dépasser</span>
                </div>
            )}
        </div>
    );
};

/**
 * Le dé que le joueur a déjà lancé, sur sa tablette ou à la table : le meneur oppose et porte le coup
 * d'ici sans le relancer. Vide, GM-OS lance.
 */
export const DeDejaLance: React.FC<{
    valeur: string; changer: (v: string) => void;
    /** Les DR qu'il a déjà payés d'un point de Chance ; absent quand le pilote n'a pas de réserves. */
    chance?: { dr: number; changer: (dr: number) => void };
}> = ({ valeur, changer, chance }) => (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-app-border/40 pt-3 text-xs">
        <label className="flex flex-wrap items-center gap-3">
            <span className={etiquette}>Dé déjà lancé</span>
            <input type="number" min={0} max={100} placeholder="01-00" value={valeur} className={`w-24 font-mono ${champ}`} onChange={e => changer(e.target.value)} />
            <span className="text-app-text/50">Sur sa tablette ou à la table. Vide : GM-OS lance.</span>
        </label>
        {chance && valeur.trim() !== '' && (
            <Compteur libelle="DR de Chance" valeur={chance.dr} min={0} max={DR_DE_CHANCE_MAX} affiche={signe(chance.dr)}
                aide="Déjà payés sur sa tablette" changer={chance.changer} />
        )}
    </div>
);

/** Un garde-fou pour la saisie : le livre ne borne pas les DR achetés d'un même Test. */
const DR_DE_CHANCE_MAX = 9;
/** Ce que le DR doit à la Chance, à la tenue et à l'arme. */
const OrigineDuDR: React.FC<{ bonusDR?: number; tenue?: number; arme?: ArmeDuTest; reussi: boolean }> = ({ bonusDR, tenue, arme, reussi }) => {
    const parLArme = drDeLArme(arme, reussi);
    return (
        <>
            {bonusDR ? <span data-dr-de-chance className="text-xs text-app-text/60">dont +{bonusDR} par la Chance</span> : null}
            {tenue ? <span data-dr-de-la-tenue className="text-xs text-app-text/60">dont {signe(tenue)} par l’armure et la tenue</span> : null}
            {parLArme ? <span data-dr-de-l-arme className="text-xs text-app-text/60">dont {signe(parLArme)} par l’arme, {arme!.nom}</span> : null}
        </>
    );
};

/** L'adversaire d'un Test opposé, choisi **avant** de lancer. Au poste seulement. */
export const AdversaireWarhammer: React.FC<{
    regle: RegleDeWarhammer;
    composantes: readonly ComposanteDeJet[];
    sections: SheetSection[];
    lanceur?: string;
    /** Ce que porte le Test du lanceur : au contact, l'adversaire choisi se défend d'office. */
    nature: NatureDuTest | null;
    reglage: ReglageDeLAdversaire;
    setReglage: (r: ReglageDeLAdversaire) => void;
    /** Où sa fiche range ses armes. */
    regleDuCoup?: RegleDesBlessuresDeWarhammer;
    /** Une Incantation : l'adversaire en est la cible, et ne s'y oppose que par un Contre-sort (p. 237). */
    incantation?: boolean;
}> = ({ regle, composantes, sections, lanceur, nature, reglage, setReglage, regleDuCoup, incantation = false }) => {
    const players = useSessionOSStore(s => s.players);
    const entities = useSessionOSStore(s => s.entities);
    const campagne = useSessionOSStore(s => s.activeCampaignId);
    const plateau = useCombatStore(s => s.combatants);
    // Les quatre valeurs suivies disent quand relire : la liste se lit dans les magasins eux-mêmes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const tous = useMemo(() => adversairesDeWarhammer(lanceur), [players, entities, campagne, plateau, lanceur]);
    const adversaire = tous.find(a => a.cle === reglage.cle);
    const tests = (adversaire ? testsDeLAdversaire(regle, composantes, sections, adversaire.valeurs) : [])
        .filter(t => !incantation || natureDeLaMagie(regle, t.id, adversaire!.valeurs, t.label) === 'incantation');
    const sonArme = armeDeLAdversaire(regle, reglage, adversaire, regleDuCoup, nature);
    const camp = campDeLAdversaire(regle, reglage, adversaire, sections, sonArme.arme);
    const avantage = avantageDeLAdversaire(regle, reglage, adversaire);
    const etats = adversaire?.etats ?? [];
    const malus = malusDeLAdversaire(reglage, etats);
    const choisir = (cle: string) => {
        // Un autre adversaire repart de zéro : garder la difficulté du précédent fausserait son Test.
        const nouveau = tous.find(a => a.cle === cle);
        setReglage(nouveau && nature === 'corps-a-corps' ? faceA(regle, composantes, sections, nouveau) : { ...SANS_ADVERSAIRE, cle });
    };
    const options = (liste: typeof tous) => liste.map(a => <option key={a.cle} value={a.cle}>{a.nom}</option>);
    const enCombat = tous.filter(a => a.enCombat), autres = tous.filter(a => !a.enCombat);
    return (
        <div data-adversaire-warhammer className="flex w-full flex-col gap-2 border-t border-app-border/40 pt-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1"><span className={etiquette}>{incantation ? 'Cible, ou auteur du Contre-sort' : nature === 'projectiles' ? 'Cible du tir' : 'Test opposé à'}</span>
                    <select value={reglage.cle} className={champ}
                        onChange={e => choisir(e.target.value)}>
                        <option value="">— personne —</option>
                        {enCombat.length > 0 && <optgroup label="En combat">{options(enCombat)}</optgroup>}
                        {autres.length > 0 && <optgroup label="De la campagne">{options(autres)}</optgroup>}
                        <option value={ADVERSAIRE_SAISI}>Un autre (saisir sa valeur)</option>
                    </select>
                </label>
                {reglage.cle && tests.length > 0 && (
                    <label className="flex flex-col gap-1"><span className={etiquette}>Son Test</span>
                        <select value={reglage.champ} onChange={e => setReglage({ ...reglage, champ: e.target.value, dOffice: false, arme: undefined })} className={champ}>
                            <option value="">{incantation ? '— pas de Contre-sort —' : nature ? '— ne se défend pas —' : '— choisir —'}</option>
                            {tests.map(t => <option key={t.id} value={t.id}>{t.label} ({t.score})</option>)}
                        </select>
                    </label>
                )}
                {reglage.cle && tests.length === 0 && (
                    <label className="flex flex-col gap-1"><span className={etiquette}>{incantation ? 'Sa Langue (Magick), s’il contre le Sort' : 'Sa valeur, sans modificateur'}</span>
                        <input type="number" min={0} max={200} value={reglage.saisie} className={`${champ} font-mono`}
                            onChange={e => setReglage({ ...reglage, saisie: e.target.value })} />
                    </label>
                )}
            </div>
            {reglage.cle && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="flex flex-col gap-1"><span className={etiquette}>Sa difficulté</span>
                        <select value={reglage.difficultes[0] ?? 'intermediaire'} className={champ}
                            onChange={e => setReglage({ ...reglage, difficultes: e.target.value === 'intermediaire' ? [] : [e.target.value as DifficulteDeWarhammer] })}>
                            {DIFFICULTES_DE_WARHAMMER.map(d => <option key={d.cle} value={d.cle}>{d.label} ({signe(d.modificateur)})</option>)}
                        </select>
                    </label>
                    <Compteur libelle="Son Avantage" valeur={avantage} min={0} max={BORNES_DU_CHOIX.avantage}
                        changer={valeur => setReglage({ ...reglage, avantage: { valeur, plateau: avantageAuPlateau(regle, reglage, adversaire) } })} />
                    <Compteur libelle="Autre, pour lui" valeur={reglage.exceptionnel} min={-BORNES_DU_CHOIX.exceptionnel} max={BORNES_DU_CHOIX.exceptionnel} pas={10}
                        affiche={reglage.exceptionnel ? signe(reglage.exceptionnel) : '0'} changer={exceptionnel => setReglage({ ...reglage, exceptionnel })} />
                </div>
            )}
            {reglage.champ && <ChoixDeLArme libelle="Son arme" {...sonArme} regler={arme => setReglage({ ...reglage, arme })} />}
            {etats.length > 0 && (
                <ul data-etats-adverses className="text-xs text-app-text/70">
                    {malus.etat && <li>{malus.etat} : {signe(malus.points)}, compté dans sa valeur.</li>}
                    {etats.filter(e => e.contreLui).map(e => <li key={e.nom}>{e.icone} {nommerLEtat(e)} — contre lui : {e.contreLui}.</li>)}
                </ul>
            )}
            {reglage.cle && (
                <span data-valeur-adverse className="text-xs text-app-text/60">
                    {camp ? <>{camp.nom} : <span className="font-mono font-black text-app-text">{nombre(camp.valeur)}</span> à ne pas dépasser.</>
                        : incantation ? 'Sans Contre-sort, le Sort se juge seul.'
                        : nature === 'projectiles' ? 'Un tir est un Test simple : la cible ne se défend pas, sauf si tu lui choisis un Test.'
                        : nature ? 'Sans Test, elle ne se défend pas : l’attaque se juge seule.'
                        : 'Choisir son Test ou saisir sa valeur : sans elle, le jet part sans opposition.'}
                </span>
            )}
        </div>
    );
};

const couleur = (test: TestDeWarhammer) => (test.reussi ? 'text-etat-succes' : 'text-etat-danger');

/** Le résultat d'un Test simple : le dé, le DR en grand, la ligne du livre (critères C4 et C24). */
export const ResultatWarhammer: React.FC<{
    de: number; valeur: number; bonusDR?: number; tenue?: number; arme?: ArmeDuTest; options?: OptionsDeWarhammer; children?: React.ReactNode;
}> = ({ de, valeur, bonusDR, tenue, arme, options, children }) => {
    const test = jugerLeCamp({ de, valeur, bonusDR, tenue, arme }, options);
    return (
        <div data-resultat-warhammer className="flex flex-wrap items-center justify-around gap-x-6 gap-y-4">
            <div className="flex flex-col items-center gap-1">
                <span className={`flex h-20 w-20 items-center justify-center font-mono text-4xl font-black ${cadre}`}>{lireDe(test.de)}</span>
                <span className="font-mono text-xs text-app-text/60">contre {nombre(valeur)}</span>
            </div>
            <div className={`flex flex-col items-center text-center ${couleur(test)}`}>
                <span className="whitespace-nowrap font-mono text-5xl font-black leading-none">{direLeDR(test.dr)}</span>
                <span className="mt-2 text-lg font-black">{LIBELLES_DES_RESULTATS[test.resultat]}</span>
                <OrigineDuDR bonusDR={bonusDR} tenue={tenue} arme={arme} reussi={test.reussi} />
                {test.automatique && (
                    <span className="text-xs text-app-text/60">
                        {test.automatique === 'succes' ? 'De 01 à 05, un Test réussit toujours.' : 'De 96 à 00, un Test échoue toujours.'}
                    </span>
                )}
            </div>
            <ul aria-label="Tableau des Résultats" className="min-w-56 border-l border-app-border/40 pl-3 text-xs">
                {(Object.keys(LIBELLES_DES_RESULTATS) as ResultatDeWarhammer[]).map(cle => {
                    const ici = cle === test.resultat;
                    return (
                        <li key={cle} aria-current={ici || undefined}
                            className={`flex justify-between gap-4 rounded px-2 py-1 ${ici
                                ? `font-black ${test.reussi ? 'bg-etat-succes/20 text-etat-succes' : 'bg-etat-danger/20 text-etat-danger'}` : 'text-app-text/50'}`}>
                            <span>{LIBELLES_DES_RESULTATS[cle]}</span><span className="font-mono">{DR_DES_RESULTATS[cle]}</span>
                        </li>
                    );
                })}
            </ul>
            {children}
        </div>
    );
};

const Camp: React.FC<{ camp: CampDeWarhammer; de: number | null; options?: OptionsDeWarhammer; children?: React.ReactNode }> = ({ camp, de, options, children }) => {
    const test = de === null ? null : jugerLeCamp({ ...camp, de }, options);
    return (
        <div data-camp-warhammer className={`flex flex-1 basis-56 flex-col items-center gap-2 p-4 ${cadre}`}>
            <span className="text-center text-sm font-bold">{camp.nom}{camp.test ? ` — ${camp.test}` : ''}</span>
            <div className="flex items-center gap-3">
                <span className={`flex h-14 w-14 items-center justify-center font-mono text-2xl font-black ${cadre}`}>{test ? lireDe(test.de) : '?'}</span>
                <span className="font-mono text-xs text-app-text/60">contre {nombre(camp.valeur)}</span>
            </div>
            {test && <span className={`font-mono text-3xl font-black leading-none ${couleur(test)}`}>{direLeDR(test.dr)}</span>}
            {test && <span className={`text-sm font-bold ${couleur(test)}`}>{LIBELLES_DES_RESULTATS[test.resultat]}</span>}
            {test && <OrigineDuDR bonusDR={camp.bonusDR} tenue={camp.tenue} arme={camp.arme} reussi={test.reussi} />}
            {children}
        </div>
    );
};

/**
 * **Le Test opposé**, les deux camps face à face (maquette C). Le dé d'un adversaire est déjà lancé ;
 * celui d'un personnage de joueur attend David, qui le lance ou saisit celui de la table (Q4).
 */
export const OppositionWarhammer: React.FC<{
    premier: CampDeWarhammer & { de: number };
    second: CampDeWarhammer;
    deDuSecond: number | null;
    options?: OptionsDeWarhammer;
    d100: () => number;
    /** Le dé du second change : le panneau le garde et consigne la nouvelle issue. */
    poserLeDe: (de: number, bonusDR?: number) => void;
    /** Ce que chaque camp peut encore acheter d'un point de Chance (T7). */
    chance?: { premier: React.ReactNode; second: React.ReactNode };
    /** L'égalité parfaite : les deux camps relancent. */
    relancerLesDeux: () => void;
    /** Le coup est porté : relancer changerait l'issue d'un coup déjà écrit. */
    fige?: boolean;
}> = ({ premier, second, deDuSecond, options, d100, poserLeDe, chance, relancerLesDeux, fige = false }) => {
    const [saisie, setSaisie] = useState<string | null>(null);
    const [drSaisi, setDrSaisi] = useState(0);
    const lu = Number(saisie);
    const valide = !!saisie?.trim() && Number.isInteger(lu) && lu >= 0 && lu <= 100;
    const issue = deDuSecond === null ? null : opposerWarhammer(premier, { ...second, de: deDuSecond }, options);
    // Vert quand le lanceur l'emporte, rouge quand il perd : la même lecture que son Test.
    const ton = !issue || issue.vainqueur === null ? 'border-app-border text-app-text'
        : issue.vainqueur === 'premier' ? 'border-etat-succes/60 text-etat-succes' : 'border-etat-danger/60 text-etat-danger';
    return (
        <div data-opposition-warhammer className="flex w-full flex-col gap-3">
            <div className="flex flex-wrap items-stretch gap-3">
                <Camp camp={premier} de={premier.de} options={options}>{!fige && chance?.premier}</Camp>
                <span className="self-center text-xs italic text-app-text/60">contre</span>
                <Camp camp={second} de={deDuSecond} options={options}>
                    {!fige && chance?.second}
                    {!fige && <div className="mt-auto flex flex-wrap justify-center gap-2">
                        <Bouton cibleTactile onClick={() => { setSaisie(null); poserLeDe(d100()); }}>
                            {deDuSecond === null ? 'Lancer sa défense' : 'Relancer sa défense'}
                        </Bouton>
                        {saisie === null
                            ? <Bouton cibleTactile onClick={() => { setSaisie(''); setDrSaisi(second.bonusDR ?? 0); }}>Saisir le dé</Bouton>
                            : (
                                <form className="flex flex-wrap items-end justify-center gap-2" onSubmit={e => { e.preventDefault(); if (valide) { poserLeDe(lu === 0 ? 100 : lu, chance ? drSaisi : undefined); setSaisie(null); } }}>
                                    <input aria-label={`Dé de ${second.nom}`} type="number" min={0} max={100} autoFocus placeholder="01-00" value={saisie}
                                        className={`w-24 font-mono ${champ}`} onChange={e => setSaisie(e.target.value)} />
                                    {chance && <Compteur libelle="Ses DR de Chance" valeur={drSaisi} min={0} max={DR_DE_CHANCE_MAX} affiche={signe(drSaisi)} changer={setDrSaisi} />}
                                    <Bouton type="submit" variante="accent" cibleTactile disabled={!valide}>Poser</Bouton>
                                </form>
                            )}
                    </div>}
                </Camp>
            </div>
            <div data-issue-warhammer role="status" className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border-2 px-4 py-3 ${ton}`}>
                <div>
                    <div className="text-lg font-black">{issue ? issue.titre : `En attente du dé de ${second.nom}`}</div>
                    {issue && <div className="text-xs text-app-text/60">{issue.precision}</div>}
                </div>
                {issue?.vainqueur && <span className="whitespace-nowrap font-mono text-3xl font-black leading-none">DR final {issue.dr}</span>}
                {issue && !issue.vainqueur && !fige && <Bouton cibleTactile onClick={relancerLesDeux}>Relancer les deux</Bouton>}
            </div>
        </div>
    );
};

