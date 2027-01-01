import React, { useState } from 'react';
import { Bouton, Etiquette } from '../../../../components/socle';
import {
    armeDuTest, armesDuTest, avantageApresLOpposition, compterLeCoup, silhouetteDe,
    type AvantageDesCamps, type CoupDeWarhammer as Coup, type IssueDuCoup, type RegleDesBlessuresDeWarhammer,
} from '../../../combat/logic/coupsDeWarhammer';
import { valeursDuCombattant } from '../../../combat/ficheDesCombattants';
import { changerLEmpetrement } from '../../../combat/changerLEmpetrement';
import { niveauDEmpetre } from '../../../combat/logic/empoignadeDeWarhammer';
import { pointsDeBlessure, porterUnCoupDeWarhammer } from '../../../combat/porterUnCoupDeWarhammer';
import { useCombatStore } from '../../../combat/useCombatStore';
import { ATOUTS_DE_WARHAMMER, atoutsEnVigueur, type ArmeDuTest } from '../../../dice/systemes/atoutsDeWarhammer';
import {
    critiqueOuMaladresse, inverserLeDe, libelleDeZone, localiserLeCoup, localiserLeCoupCritique, zonesDe, type SilhouetteDeWarhammer, type SuiteDeLaPerte, type ZoneDeWarhammer,
} from '../../../dice/systemes/degatsDeWarhammer';
import { TABLE_DES_OUPS, incidentDeTir, lireLeCritique, tableDesCritiques } from '../../../dice/systemes/tablesDeWarhammer';
import { useSessionOSStore } from '../../useSessionOSStore';
import { ChoixDeLaSilhouette, DessinDeLaZone } from './SilhouetteWarhammer';
import { TirageWarhammer as Tirage } from './TirageWarhammer';
import { Compteur } from './WarhammerAuJet';

/**
 * **« Porter le coup » de Warhammer** — 30/12/2026, tâche T6 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`, d'après la maquette C de David : la
 * zone, le calcul ligne à ligne, ce que deviennent les Points de Blessure et l'Avantage.
 *
 * Au poste du meneur seulement. **Rien ne s'écrit avant son geste** (C14) ; les tables se lisent, David
 * applique leurs effets. Pages **imprimées** (PDF = imprimée + 2).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const champ = 'min-h-[44px] rounded-lg border border-app-border/40 bg-app-bg/60 px-3 text-xs font-bold focus:outline-none focus:border-accent/50';
const AUTRE = 'autre';
const deuxChiffres = (n: number) => (n % 100 === 0 ? '00' : String(n).padStart(2, '0'));
const signe = (n: number) => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`;

export const Ligne: React.FC<{ libelle: string; valeur: string; forte?: boolean }> = ({ libelle, valeur, forte }) => (
    <div className={`flex items-baseline justify-between gap-4 border-t border-app-border/40 py-2 ${forte ? 'font-black' : ''}`}>
        <span>{libelle}</span><span className="font-mono">{valeur}</span>
    </div>
);

/** Les Points de Blessure, avant et après : ce qui part est hachuré. */
export const SuiteDesPoints: React.FC<{ nom: string; avant: number; suite: SuiteDeLaPerte; max?: number }> = ({ nom, avant, suite, max = 0 }) => {
    const part = (n: number) => `${(100 * n) / Math.max(1, avant, max)}%`;
    return (
        <div data-suite-warhammer className="flex flex-col gap-1 text-sm">
            <span>{nom} : <span className="font-mono font-black">{avant} → {suite.restants}</span> Points de Blessure
                {suite.aTerre && <strong className="text-etat-danger"> — À Terre</strong>}</span>
            <div aria-hidden className="flex h-4 overflow-hidden rounded border border-app-border">
                <div className="bg-etat-succes" style={{ width: part(suite.restants) }} />
                <div className="text-etat-danger" style={{
                    width: part(avant - suite.restants),
                    backgroundImage: 'repeating-linear-gradient(135deg, currentColor 0 4px, transparent 4px 8px)',
                }} />
            </div>
        </div>
    );
};

/** Ce que le geste de David a fait, gardé tel quel : le plateau, lui, a bougé. */
interface Applique { avant: AvantageDesCamps; pvAvant?: number; coup?: Coup; empetre?: number }

export const CoupDeWarhammer: React.FC<{
    issue: IssueDuCoup;
    d100: () => number;
    consigner: (titre: string, texte: string) => void;
    /** Le coup est porté : la défense ne se relance plus. */
    surApplication: () => void;
    /** David corrige l'arme de l'attaquant : le Test se rejuge, le même dé en main (T8). */
    changerLArme: (arme: ArmeDuTest | undefined) => void;
    /** L'Empoignade a été déclarée avant le jet (T13, p. 163) : gagnée, elle remplace les Dégâts. */
    empoignade?: boolean;
    /** Une Charge à cheval (T14) : `attaquant.valeurs` porte déjà la Force de la monture. */
    chargeMontee?: boolean;
}> = ({ issue, d100, consigner, surApplication, changerLArme, empoignade = false, chargeMontee = false }) => {
    const { attaquant, defenseur, vainqueur, dr } = issue;
    const plateau = useCombatStore(s => s.combatants);
    const regle: RegleDesBlessuresDeWarhammer | undefined = useSessionOSStore(s => s.getActiveDriver()?.combat?.blessuresWarhammer);
    // La fiche d'un PJ ou d'un PNJ vit dans la séance : la suivre, une armure se corrige pendant le coup.
    useSessionOSStore(s => s.players); useSessionOSStore(s => s.entities);
    const surPlateau = (id?: string) => (id ? plateau.find(c => c.id === id) : undefined);
    const porteur = surPlateau(attaquant.combattant), cible = surPlateau(defenseur.combattant);

    const armeDAttaque = attaquant.test?.arme;
    const atouts = atoutsEnVigueur(armeDAttaque);
    const doubleDAttaque = critiqueOuMaladresse(attaquant.jugement, { empaleuse: atouts.has('empaleuse') });
    // Seuls le Corps à corps et les Projectiles font un Critique : une Esquive en double n'en fait pas (p. 159, errata).
    const doubleDeDefense = defenseur.jugement ? critiqueOuMaladresse(defenseur.jugement, {
        sansCritique: !defenseur.nature, empaleuse: atoutsEnVigueur(defenseur.test?.arme).has('empaleuse'),
    }) : null;

    // Un Coup Critique relance un d100 pour la zone, et elle remplace celle du coup, armure comprise (p. 174).
    const [deTire, setDeTire] = useState<number | null>(null);
    // Une arme Empaleuse choisie après coup peut faire naître le Critique : son dé se tire alors, une fois.
    if (doubleDAttaque === 'critique' && deTire === null) setDeTire(d100());
    const deDeZone = doubleDAttaque === 'critique' ? deTire : null;
    // La cible peut être un loup ou un serpent (p. 310) : sa fiche le dit, David le corrige.
    const valeursDeLaCible = cible ? valeursDuCombattant(cible) : defenseur.valeurs;
    const [silhouetteChoisie, setSilhouetteChoisie] = useState<SilhouetteDeWarhammer | null>(null);
    const silhouette = silhouetteChoisie ?? silhouetteDe(regle, valeursDeLaCible).silhouette;
    const nomDeZone = (z: ZoneDeWarhammer) => libelleDeZone(z, silhouette);
    const [zoneChoisie, setZoneChoisie] = useState<ZoneDeWarhammer | null>(null);
    const de = attaquant.jugement.de;
    const zone = zoneChoisie ?? (deDeZone === null ? localiserLeCoup(de, silhouette) : localiserLeCoupCritique(deDeZone, silhouette));

    const tir = attaquant.nature === 'projectiles';
    const armes = armesDuTest(regle, attaquant.valeurs, attaquant.nature);
    // L'arme du Test (T8). Sans elle, David la choisit ici ; sans aucune sur la fiche, il saisit les Dégâts.
    const [arme, setArme] = useState(() => {
        const i = armes.findIndex(a => a.nom === armeDAttaque?.nom);
        return i >= 0 ? String(i) : armes.length ? '' : AUTRE;
    });
    const [corrigee, setCorrigee] = useState(false);
    const [charge, setCharge] = useState(chargeMontee);
    const [sansMetal, setSansMetal] = useState(0);
    const [saisie, setSaisie] = useState('');
    const choisie = arme === '' || arme === AUTRE ? undefined : armes[Number(arme)];
    const lue = choisie?.degats ?? null;
    const choisirLArme = (valeur: string) => {
        setArme(valeur);
        setCorrigee(true);
        const nouvelle = valeur === '' || valeur === AUTRE ? undefined : armes[Number(valeur)];
        changerLArme(nouvelle && armeDuTest([nouvelle], attaquant.nature, { nom: nouvelle.nom, sansMaitrise: !!armeDAttaque?.sansMaitrise }));
    };
    const aDesAtouts = !!armeDAttaque?.atouts.some(cle => !ATOUTS_DE_WARHAMMER.find(a => a.cle === cle)?.defaut);
    const aSaisir = arme !== '' && !lue;
    const valeurSaisie = saisie.trim() !== '' && Number.isInteger(Number(saisie)) ? Number(saisie) : null;
    const degatsDArme = lue ? lue.total : aSaisir ? valeurSaisie : null;

    const [applique, setApplique] = useState<Applique | null>(null);
    const [ignore, setIgnore] = useState(false);

    const touche = vainqueur === 'attaquant';
    const pvAvant = applique ? applique.pvAvant : cible ? pointsDeBlessure(cible) : undefined;
    const empoigne = empoignade && touche && !!porteur && !!cible;
    const empetre = applique?.empetre ?? niveauDEmpetre(cible?.statuses);
    const coup = applique ? applique.coup : touche && !empoigne && regle && degatsDArme !== null
        ? compterLeCoup({ regle, degatsDArme, dr, zone, valeursDeLaCible, arme: armeDAttaque, de, charge, sansMetal, ...(pvAvant === undefined ? {} : { pointsDeBlessure: pvAvant }) }) : undefined;

    const avant = applique?.avant ?? { premier: porteur?.warhammer?.avantage ?? 0, second: cible?.warhammer?.avantage ?? 0 };
    const apres = avantageApresLOpposition(avant, vainqueur === null ? null : touche ? 'premier' : 'second', attaquant.nature);
    const mouvements = [
        ...(porteur && avant.premier !== apres.premier ? [`${attaquant.nom} ${avant.premier} → ${apres.premier}`] : []),
        ...(cible && avant.second !== apres.second ? [`${defenseur.nom} ${avant.second} → ${apres.second}`] : []),
    ];
    const horsPlateau = [...(porteur ? [] : [attaquant.nom]), ...(cible ? [] : [defenseur.nom])];

    const nomDeLArme = choisie?.nom ?? 'Dégâts saisis';
    const peutPorter = touche && !!cible && !!coup && pvAvant !== undefined;
    const appliquer = () => {
        if (peutPorter) {
            porterUnCoupDeWarhammer({
                cible: cible.id, perte: coup.perte, zone: nomDeZone(zone),
                calcul: `${nomDeLArme} ${degatsDArme} ${coup.uniteALaPlaceDuDR === undefined ? signe(dr).replace(' ', ' DR ') : `+ ${coup.uniteALaPlaceDuDR} (Dévastatrice)`}`
                    + `${coup.percutante ? ` + ${coup.percutante} (Percutante)` : ''} = ${coup.degats}, moins ${coup.bonusDEndurance} d’Endurance et ${coup.armure} d’armure`,
            });
        }
        if (empoigne) {
            useCombatStore.getState().empoigner(porteur.id, cible.id);
            changerLEmpetrement(cible.id, empetre + 1);
            consigner('Empoignade', `${attaquant.nom} et ${defenseur.nom} sont Empoignés. ${defenseur.nom} : Empêtré ${empetre} → ${empetre + 1}.`);
        }
        // Le coup d'abord : la perte met l'Avantage de la cible à 0 d'elle-même ; puis le gain de l'attaquant.
        const { reglerLAvantage } = useCombatStore.getState();
        if (porteur) reglerLAvantage(porteur.id, apres.premier);
        if (cible) reglerLAvantage(cible.id, apres.second);
        setApplique({ avant, ...(pvAvant === undefined ? {} : { pvAvant }), ...(peutPorter ? { coup } : {}), ...(empoigne ? { empetre } : {}) });
        surApplication();
    };

    const incident = tir ? incidentDeTir(attaquant.jugement) : null;
    // Les PA de la zone, avant ce que l'arme en fait.
    const armureLue = coup ? coup.armureDeLaFiche ?? coup.armure : 0;
    const enduranceInconnue = !!regle && String(valeursDeLaCible[regle.endurance] ?? '').trim() === '';
    /** `nom` : la zone, dans la silhouette de celui qui reçoit la Blessure. */
    const tirerUnCritique = (surZone: ZoneDeWarhammer, nom: string, chute?: { depassement: number; bonusDEndurance: number }) => () => {
        const tire = d100();
        return { table: tableDesCritiques(surZone), de: tire, lu: lireLeCritique(tire, chute), precision: nom };
    };

    const choixDeLArme = (<>
        <label className="flex flex-col gap-1"><span className={etiquette}>Arme</span>
            <select className={champ} disabled={!!applique} value={arme} onChange={e => choisirLArme(e.target.value)}>
                {arme === '' && <option value="">— choisir —</option>}
                {armes.map((a, i) => <option key={i} value={i}>{a.nom}{a.degats ? ` (${a.degats.total})` : ''}</option>)}
                <option value={AUTRE}>Autre : saisir les Dégâts</option>
            </select>
        </label>
        {aDesAtouts && (
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-bold">
                <input type="checkbox" className="h-5 w-5 accent-accent" disabled={!!applique} checked={!!armeDAttaque?.sansMaitrise}
                    onChange={e => { setCorrigee(true); changerLArme({ ...armeDAttaque!, sansMaitrise: e.target.checked }); }} />
                Atouts de l’arme perdus : aucune Augmentation dans son Groupe (p. 296)
            </label>
        )}
    </>);

    return (
        <section data-coup-warhammer aria-label="Porter le coup" className="flex w-full flex-col gap-4 border-t border-app-border/40 pt-4">
            {(mouvements.length > 0 || horsPlateau.length > 0) && vainqueur && (
                <p data-avantage-warhammer className="flex flex-wrap items-center gap-2 text-sm">
                    <Etiquette ton="accent">Avantage</Etiquette>
                    {mouvements.length > 0 && <span className="font-mono">{mouvements.join(' · ')}</span>}
                    {horsPlateau.length > 0 && <span className="text-xs text-app-text/60">{horsPlateau.join(' et ')} hors du plateau : rien ne s’y suit.</span>}
                </p>
            )}

            {vainqueur === null && !defenseur.jugement && <p className="text-sm text-app-text/70">Attaque manquée : aucun coup à porter.</p>}
            {/* L'arme corrigée peut faire perdre l'attaque : elle doit rester corrigeable. */}
            {!touche && corrigee && !applique && choixDeLArme}
            {empoigne && (
                <div data-empoignade-gagnee className="flex flex-col gap-2 border-l-4 border-accent pl-4 text-sm">
                    <span><Etiquette ton="accent">Empoignade</Etiquette></span>
                    <span>Aucun Dégât.</span>
                    <span>{attaquant.nom} et {defenseur.nom} sont Empoignés.</span>
                    <span>{defenseur.nom} : Empêtré <span className="font-mono">{empetre} → {empetre + 1}</span></span>
                </div>
            )}
            {touche && !regle && (
                <p className="text-sm text-app-text/70">Le pilote ne dit pas où lire l’Endurance et l’armure : le coup se compte à la main.</p>
            )}

            {touche && regle && !empoigne && (
                <>
                    <div className="flex flex-wrap items-start gap-5">
                        <DessinDeLaZone zone={zone} silhouette={silhouette} />
                        <div className="flex flex-1 basis-56 flex-col gap-2">
                            <span data-zone-warhammer className="text-xl font-black">{nomDeZone(zone)}</span>
                            <span className="font-mono text-xs text-app-text/60">
                                {zoneChoisie ? 'zone choisie' : deDeZone === null ? `${deuxChiffres(de)} se lit ${deuxChiffres(inverserLeDe(de))}`
                                    : `Coup Critique : nouveau dé, ${deuxChiffres(deDeZone)}`}
                            </span>
                            <select aria-label="Changer la zone" className={champ} disabled={!!applique} value={zone}
                                onChange={e => setZoneChoisie(e.target.value as ZoneDeWarhammer)}>
                                {zonesDe(silhouette).map(z => <option key={z.cle} value={z.cle}>{z.label}</option>)}
                            </select>
                            {!cible?.isPlayer && <ChoixDeLaSilhouette regle={regle} valeurs={valeursDeLaCible} silhouette={silhouette} fige={!!applique}
                                changer={s => { setSilhouetteChoisie(s); setZoneChoisie(null); }} />}
                            {choixDeLArme}
                            {atouts.has('epuisante') && (atouts.has('percutante') || atouts.has('devastatrice')) && (
                                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-bold">
                                    <input type="checkbox" className="h-5 w-5 accent-accent" disabled={!!applique} checked={charge} onChange={e => setCharge(e.target.checked)} />
                                    {attaquant.nom} a Chargé ce Tour (Épuisante, p. 299)
                                </label>
                            )}
                            {atouts.has('perforante') && armureLue > 0 && !applique && (
                                <Compteur libelle="PA sans métal" valeur={Math.min(sansMetal, armureLue)} min={0} max={armureLue}
                                    aide="Cuir et autres : Perforante les ignore (p. 298)" changer={setSansMetal} />
                            )}
                            {aSaisir && (
                                <label className="flex flex-col gap-1"><span className={etiquette}>Dégâts, Bonus de Force compris</span>
                                    <input type="number" className={`${champ} font-mono`} disabled={!!applique} value={saisie} onChange={e => setSaisie(e.target.value)} />
                                </label>
                            )}
                        </div>
                    </div>

                    {coup && (
                        <div data-calcul-warhammer className="text-sm">
                            <Ligne libelle={`${nomDeLArme}${lue?.detail ? ` (${chargeMontee ? lue.detail.replace('Bonus de Force', 'Bonus de Force de la monture') : lue.detail})` : ''}`} valeur={String(degatsDArme)} />
                            {coup.uniteALaPlaceDuDR === undefined ? <Ligne libelle={defenseur.jugement ? 'DR final' : 'DR'} valeur={signe(dr)} />
                                : <Ligne libelle={`Dévastatrice : l’unité du dé, plus haute que le DR ${dr}`} valeur={signe(coup.uniteALaPlaceDuDR)} />}
                            {!!coup.percutante && <Ligne libelle="Percutante : l’unité du dé" valeur={signe(coup.percutante)} />}
                            <Ligne forte libelle="Dégâts" valeur={String(coup.degats)} />
                            <Ligne libelle={`Bonus d’Endurance de ${defenseur.nom}`} valeur={signe(-coup.bonusDEndurance)} />
                            <Ligne libelle={`Armure, ${nomDeZone(zone).toLowerCase()}${coup.armureDeLaFiche === undefined ? '' : ` (${coup.armureDeLaFiche} PA, ${[
                                ...(atouts.has('perforante') ? ['Perforante'] : []), ...(atouts.has('inoffensive') ? ['Inoffensive'] : [])].join(', ')})`}`} valeur={coup.armure ? signe(-coup.armure) : '0'} />
                            <div className="flex items-baseline justify-between gap-4 border-t border-app-border/40 pt-3 text-base font-black text-etat-danger">
                                <span>Points de Blessure perdus</span><span className="font-mono text-xl">{coup.perte}</span>
                            </div>
                            {coup.degats - coup.bonusDEndurance - coup.armure < 1 && (
                                <span className="text-xs text-app-text/60">{atouts.has('inoffensive')
                                    ? 'Une arme Inoffensive peut ne rien retirer (p. 299).' : 'Un coup qui touche en retire au moins 1 (p. 159).'}</span>
                            )}
                            {!!choisie?.autres.length && <p data-atouts-a-la-main className="text-xs text-app-text/60">À appliquer à la main : {choisie.autres.join(', ')} (p. 297-299).</p>}
                            {chargeMontee && <p data-taille-a-la-main className="text-xs text-app-text/60">À appliquer à la main : la Taille de la monture, qui rend l’arme Dévastatrice, ou plus, contre une cible plus petite (p. 163, 342).</p>}
                            {enduranceInconnue && <p className="text-xs text-etat-alerte">Pas d’Endurance lisible sur la fiche de {defenseur.nom} : son Bonus est compté 0.</p>}
                        </div>
                    )}

                    {coup?.suite && pvAvant !== undefined && (
                        <SuiteDesPoints nom={defenseur.nom} avant={pvAvant} suite={coup.suite} max={cible?.hpMax} />
                    )}
                    {!cible && coup && <p className="text-xs text-app-text/60">{defenseur.nom} n’est pas sur le plateau : retirer ces points à la main.</p>}
                    {cible && pvAvant === undefined && <p className="text-xs text-app-text/60">Les Points de Blessure de {defenseur.nom} ne se lisent pas : les retirer à la main.</p>}
                </>
            )}

            {applique ? <p role="status" className="text-right text-sm font-bold text-etat-succes">{applique.empetre !== undefined ? 'L’Empoignade est posée.' : applique.coup ? (applique.coup.perte ? 'Le coup est porté.' : 'Le coup ne blesse pas.') : 'L’Avantage est réglé.'}</p>
                : ignore ? (
                    <div className="flex items-center justify-end gap-3 text-sm text-app-text/70">
                        Rien n’est appliqué.<Bouton cibleTactile onClick={() => setIgnore(false)}>{empoigne ? 'Revenir à l’Empoignade' : 'Revenir au coup'}</Bouton>
                    </div>
                ) : (peutPorter || mouvements.length > 0) && (
                    <div className="flex flex-wrap justify-end gap-3">
                        <Bouton cibleTactile onClick={() => setIgnore(true)}>Ne rien appliquer</Bouton>
                        {/* Un coup touché dont l'arme manque ne se réduit pas à son Avantage : David choisit l'arme d'abord. */}
                        {empoigne ? <Bouton variante="accent" cibleTactile onClick={appliquer}>Empoigner</Bouton> : touche && cible && regle && pvAvant !== undefined
                            ? <Bouton variante="danger" cibleTactile disabled={!coup} onClick={appliquer}>Porter le coup</Bouton>
                            : <Bouton variante="accent" cibleTactile onClick={appliquer}>Appliquer l’Avantage</Bouton>}
                    </div>
                )}

            {doubleDAttaque === 'critique' && (
                <Tirage titre="Coup Critique" bouton="Tirer la Blessure critique" consigner={consigner} tirer={tirerUnCritique(zone, nomDeZone(zone))}
                    texte={`${deuxChiffres(de)} réussi : ${defenseur.nom} reçoit une Blessure critique, ${nomDeZone(zone).toLowerCase()}${touche ? '' : ', même s’il l’emporte'}.`}>
                    {tir && atouts.has('empaleuse') && (
                        <p className="text-xs text-app-text/70">Empaleuse : la munition reste logée, et empêche de guérir 1 Blessure tant qu’elle n’est pas retirée (p. 298).</p>
                    )}
                </Tirage>
            )}
            {applique?.coup?.suite?.blessureCritique && (
                <Tirage titre="Blessure critique" bouton="Tirer la Blessure critique" consigner={consigner}
                    tirer={tirerUnCritique(zone, nomDeZone(zone), { depassement: applique.coup.suite.depassement, bonusDEndurance: applique.coup.bonusDEndurance })}
                    texte={`${defenseur.nom} passe sous 0 de ${applique.coup.suite.depassement}${applique.coup.suite.depassement < applique.coup.bonusDEndurance ? ' : − 20 au dé' : ''} (p. 172).`} />
            )}
            {doubleDeDefense === 'critique' && (
                <Tirage titre="Critique en défense" bouton="Tirer la Blessure critique" consigner={consigner}
                    tirer={() => {
                        const sienne = silhouetteDe(regle, attaquant.valeurs).silhouette, zoneRendue = localiserLeCoupCritique(d100(), sienne);
                        return tirerUnCritique(zoneRendue, libelleDeZone(zoneRendue, sienne))();
                    }}
                    texte={`${deuxChiffres(defenseur.jugement!.de)} réussi : ${attaquant.nom} reçoit une Blessure critique.`} />
            )}
            {[{ qui: attaquant, double: doubleDAttaque }, { qui: defenseur, double: doubleDeDefense }].map(({ qui, double }, i) => double === 'maladresse' && (
                <Tirage key={i} titre="Maladresse" bouton="Tirer un Oups !" consigner={consigner}
                    tirer={() => { const tire = d100(); return { table: TABLE_DES_OUPS, de: tire, lu: tire }; }}
                    texte={`${deuxChiffres(qui.jugement!.de)} raté : Oups ! pour ${qui.nom} (p. 160).`}>
                    {i === 0 && incident && (
                        <p className="text-xs text-app-text/70">
                            Avec une arme à poudre noire, mécanique ou explosive : Incident de tir. L’arme est détruite, et {qui.nom} subit ses Dégâts au bras principal, DR {incident.dr} (p. 160).
                        </p>
                    )}
                </Tirage>
            ))}
        </section>
    );
};
