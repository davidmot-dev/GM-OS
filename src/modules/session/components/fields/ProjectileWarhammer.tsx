import React, { useState } from 'react';
import type { SheetSection } from '../../../../data/defaultSheetTemplates';
import { Bouton, Etiquette } from '../../../../components/socle';
import { avantageApresLOpposition, compterLeCoup, silhouetteDe, type AvantageDesCamps, type CoupDeWarhammer as Coup, type RegleDesBlessuresDeWarhammer } from '../../../combat/logic/coupsDeWarhammer';
import { pointsDeBlessure, porterUnCoupDeWarhammer } from '../../../combat/porterUnCoupDeWarhammer';
import { useCombatStore } from '../../../combat/useCombatStore';
import type { ComposanteDeJet } from '../../../dice/DescripteurDeJet';
import { inverserLeDe, libelleDeZone, localiserLeCoup, zonesDe, type SilhouetteDeWarhammer, type ZoneDeWarhammer } from '../../../dice/systemes/degatsDeWarhammer';
import { opposerWarhammer, natureDuTest, type CampDeWarhammer, type RegleDeWarhammer } from '../../../dice/systemes/jetDeWarhammer';
import type { ChoixDuCritique } from '../../../dice/systemes/magieDeWarhammer';
import { bonusDeCaracteristique } from '../../../dice/systemes/warhammer';
import type { SortDuLancer } from '../../../dice/systemes/sortAuJetDeWarhammer';
import { lireLeCritique, tableDesCritiques } from '../../../dice/systemes/tablesDeWarhammer';
import { useSessionOSStore } from '../../useSessionOSStore';
import { SANS_ADVERSAIRE, adversairesDeWarhammer, campDeLAdversaire, faceA, testsDeLAdversaire, type AdversaireDeWarhammer } from './adversairesDeWarhammer';
import { Ligne, SuiteDesPoints } from './CoupDeWarhammer';
import { ChoixDeLaSilhouette, DessinDeLaZone } from './SilhouetteWarhammer';
import { TirageWarhammer as Tirage } from './TirageWarhammer';
import { Compteur, DeDejaLance, OppositionWarhammer } from './WarhammerAuJet';

/**
 * **Les Dégâts d'un Sort, jusqu'à « Porter le coup »** — 31/12/2026, tâche T11 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (C21), dans l'habillage du coup de David.
 *
 * Au poste du meneur seulement. **Rien ne s'écrit avant son geste** (C35). Pages **imprimées** (PDF = imprimée + 2).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const champ = 'min-h-[44px] rounded-lg border border-app-border/40 bg-app-bg/60 px-3 text-xs font-bold focus:outline-none focus:border-accent/50';
const deuxChiffres = (n: number) => (n % 100 === 0 ? '00' : String(n).padStart(2, '0'));
const signe = (n: number) => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`;

interface Contact { premier: CampDeWarhammer & { de: number }; second: CampDeWarhammer; deDuSecond: number | null }
interface Lanceur { nom: string; valeurs: Record<string, unknown>; id?: string; combattant?: string }

/** Le Corps à corps (Bagarre) opposé d'un Sort de contact, après l'Incantation (p. 236). */
const ToucherLaCible: React.FC<{
    lanceur: AdversaireDeWarhammer;
    cible: AdversaireDeWarhammer;
    regle: RegleDeWarhammer;
    composantes: readonly ComposanteDeJet[];
    sections: SheetSection[];
    d100: () => number;
    lancer: (contact: Contact) => void;
    /** Joué à la table : le dé du contact s'il est connu, pour la zone. */
    dejaTouche: (de: number | null) => void;
}> = ({ lanceur, cible, regle, composantes, sections, d100, lancer, dejaTouche }) => {
    const siens = testsDeLAdversaire(regle, composantes, sections, lanceur.valeurs), defenses = testsDeLAdversaire(regle, composantes, sections, cible.valeurs);
    // Sans ligne « Bagarre », la Compétence de Base se teste sur la seule Capacité de Combat (p. 118).
    const [attaque, setAttaque] = useState(() => (siens.find(t => natureDuTest(regle, t.id, lanceur.valeurs) === 'corps-a-corps' && /bagarre/i.test(t.label))
        ?? siens.find(t => t.id === regle.codes?.CC))?.id ?? '');
    const [defense, setDefense] = useState(() => faceA(regle, composantes, sections, cible).champ);
    const [saisie, setSaisie] = useState('');
    const lu = saisie.trim() === '' ? NaN : Number(saisie), deSaisi = Number.isInteger(lu) && lu >= 0 && lu <= 100 ? lu || 100 : null;
    const camp = (qui: AdversaireDeWarhammer, test: string) => (test ? campDeLAdversaire(regle, { ...SANS_ADVERSAIRE, cle: qui.cle, champ: test }, qui, sections) : null);
    const premier = camp(lanceur, attaque), second = camp(cible, defense);
    const choix = (libelle: string, tests: typeof siens, valeur: string, changer: (v: string) => void, prevu: CampDeWarhammer | null) => (
        <label className="flex flex-1 basis-52 flex-col gap-1"><span className={etiquette}>{libelle}</span>
            <select className={champ} value={valeur} onChange={e => changer(e.target.value)}>
                {!valeur && <option value="">— choisir —</option>}
                {tests.map(t => <option key={t.id} value={t.id}>{t.label} ({t.score})</option>)}
            </select>
            {prevu && <span className="text-xs text-app-text/60">à ne pas dépasser : <span className="font-mono">{prevu.valeur}</span></span>}
        </label>
    );
    return (
        <div data-contact-du-sort className="flex flex-col gap-3">
            <p className="text-sm">Sort de contact : {lanceur.nom} doit toucher {cible.nom}. Corps à corps (Bagarre), opposé à un Corps à corps ou à une Esquive (p. 236).</p>
            <div className="flex flex-wrap gap-4">
                {choix(`Test de ${lanceur.nom}`, siens, attaque, setAttaque, premier)}
                {choix(`Défense de ${cible.nom}`, defenses, defense, setDefense, second)}
            </div>
            <DeDejaLance valeur={saisie} changer={setSaisie} />
            <div className="flex flex-wrap justify-end gap-3">
                <Bouton cibleTactile onClick={() => dejaTouche(deSaisi)}>Déjà touché</Bouton>
                {/* Le dé d'un personnage de joueur attend David (Q4). */}
                <Bouton variante="accent" cibleTactile disabled={!premier || !second}
                    onClick={() => lancer({ premier: { ...premier!, de: deSaisi ?? d100() }, second: second!, deDuSecond: cible.pj ? null : d100() })}>Toucher la cible</Bouton>
            </div>
        </div>
    );
};

/** Ce que le geste de David a fait, gardé tel quel : le plateau, lui, a bougé. */
interface Applique { avant: AvantageDesCamps; pvAvant?: number; coup?: Coup }

export const ProjectileWarhammer: React.FC<{
    sort: SortDuLancer & { choix?: ChoixDuCritique };
    /** Le dé de Langue (Magick), et le DR du Sort : après le Contre-sort et la Résistance à la Magie. */
    de: number;
    dr: number;
    lanceur: Lanceur;
    /** La cible choisie avant de lancer. */
    cible?: string;
    regle: RegleDeWarhammer;
    composantes: readonly ComposanteDeJet[];
    sections: SheetSection[];
    d100: () => number;
    consigner: (titre: string, texte: string) => void;
    /** Des Dégâts sont portés : le Test ne se relance plus. */
    surApplication: () => void;
}> = ({ sort, de, dr, lanceur, cible: cibleDuTest, regle, composantes, sections, d100, consigner, surApplication }) => {
    const { projectile, bonusFM, contact: deContact } = sort;
    // Les fiches et le plateau bougent sous le bloc : `adversairesDeWarhammer` les lit à l'instant.
    const plateau = useCombatStore(s => s.combatants);
    useSessionOSStore(s => s.players); useSessionOSStore(s => s.entities);
    const regleDuCoup: RegleDesBlessuresDeWarhammer | undefined = useSessionOSStore(s => s.getActiveDriver()?.combat?.blessuresWarhammer);
    const cibles = adversairesDeWarhammer(lanceur.id);

    const [ouvert, setOuvert] = useState(projectile !== null);
    const [cle, setCle] = useState(cibleDuTest ?? '');
    const [saisie, setSaisie] = useState(projectile?.degats === null || !projectile ? '' : String(projectile.degats));
    const [silhouetteChoisie, setSilhouetteChoisie] = useState<SilhouetteDeWarhammer | null>(null);
    const [zoneChoisie, setZoneChoisie] = useState<ZoneDeWarhammer | null>(null);
    const [paIgnores, setPaIgnores] = useState<number | null>(null);
    const [sansEndurance, setSansEndurance] = useState(!!projectile?.ignoreEndurance);
    const [contact, setContact] = useState<Contact | null>(null);
    /** Touchée à la table, hors de GM-OS ; `de` donne la zone quand David l'a saisi. */
    const [touchee, setTouchee] = useState<{ de: number | null } | null>(null);
    const [applique, setApplique] = useState<Applique | null>(null);
    const [avantageGagne, setAvantageGagne] = useState(false);

    if (!ouvert) {
        return (
            <div className="flex flex-wrap items-center justify-end gap-3">
                {deContact && <p className="flex-1 text-xs text-app-text/70">Sort de contact : si la cible ne se laisse pas toucher, Corps à corps (Bagarre) opposé (p. 236).</p>}
                <Bouton cibleTactile onClick={() => setOuvert(true)}>Ce Sort inflige des Dégâts…</Bouton>
            </div>
        );
    }

    const visee = cibles.find(a => a.cle === cle), cible = visee?.combattant ? plateau.find(c => c.id === visee.combattant) : undefined;
    const porteur = lanceur.combattant ? plateau.find(c => c.id === lanceur.combattant) : undefined;
    const lanceurAuContact: AdversaireDeWarhammer = {
        cle: 'lanceur', nom: lanceur.nom, pj: false, enCombat: !!porteur, avantage: 0, etats: [],
        ...(porteur ? adversairesDeWarhammer().find(a => a.combattant === porteur.id) : {}), valeurs: lanceur.valeurs,
    };

    const opposition = contact && contact.deDuSecond !== null ? opposerWarhammer(contact.premier, { ...contact.second, de: contact.deDuSecond }, regle.options) : null;
    const manquee = opposition?.vainqueur === 'second';
    const touche = !deContact || !!touchee || opposition?.vainqueur === 'premier';
    // La zone vient du Test qui a touché : l'Incantation, ou le Corps à corps (Bagarre) d'un Sort de contact.
    const deDeZone = !deContact ? de : touchee ? touchee.de : contact?.premier.de ?? null;
    const silhouette = silhouetteChoisie ?? silhouetteDe(regleDuCoup, visee?.valeurs ?? {}).silhouette;
    const nomDeZone = (z: ZoneDeWarhammer) => libelleDeZone(z, silhouette);
    const zone = zoneChoisie ?? (deDeZone === null ? null : localiserLeCoup(deDeZone, silhouette));

    const degatsDuSort = saisie.trim() !== '' && Number.isInteger(Number(saisie)) ? Number(saisie) : null;
    const champDeLArmure = zone ? regleDuCoup?.armures?.[zone] : undefined;
    const armureLue = champDeLArmure && visee ? Math.max(0, Math.trunc(Number(visee.valeurs[champDeLArmure])) || 0) : 0;
    const ignores = Math.min(armureLue, paIgnores ?? (projectile?.ignoreArmure ? armureLue : 0));
    const pvAvant = applique ? applique.pvAvant : cible ? pointsDeBlessure(cible) : undefined;
    const coup = applique ? applique.coup : touche && visee && zone && regleDuCoup && degatsDuSort !== null
        ? compterLeCoup({ regle: regleDuCoup, degatsDArme: degatsDuSort + bonusFM, dr, zone, valeursDeLaCible: visee.valeurs,
            ignore: { armure: ignores, endurance: sansEndurance }, ...(pvAvant === undefined ? {} : { pointsDeBlessure: pvAvant }) }) : undefined;

    const avant = applique?.avant ?? { premier: porteur?.warhammer?.avantage ?? 0, second: cible?.warhammer?.avantage ?? 0 };
    // Blesser sans Test opposé, ou en gagner un, vaut 1 Avantage (p. 164) : un seul par Sort, quel que soit le nombre de cibles.
    const apres = manquee ? avantageApresLOpposition(avant, 'second', 'corps-a-corps') : { premier: avant.premier + (avantageGagne ? 0 : 1), second: 0 };
    const mouvements = [
        ...(porteur && avant.premier !== apres.premier ? [`${lanceur.nom} ${avant.premier} → ${apres.premier}`] : []),
        ...(cible && avant.second !== apres.second ? [`${cible.name} ${avant.second} → ${apres.second}`] : []),
    ];
    const peutPorter = !!cible && !!coup && pvAvant !== undefined;
    const total = degatsDuSort === null ? null : degatsDuSort + bonusFM + dr;

    const appliquer = () => {
        if (peutPorter && zone) {
            porterUnCoupDeWarhammer({
                cible: cible.id, perte: coup.perte, zone: nomDeZone(zone),
                calcul: `${sort.nom} ${degatsDuSort} + ${bonusFM} de Force Mentale ${signe(dr).replace(' ', ' DR ')} = ${coup.degats}, moins ${coup.bonusDEndurance} d’Endurance et ${coup.armure} d’armure`,
            });
        }
        // Le coup d'abord : la perte met l'Avantage de la cible à 0 d'elle-même ; puis le gain du lanceur.
        const { reglerLAvantage } = useCombatStore.getState();
        if (porteur) reglerLAvantage(porteur.id, apres.premier);
        if (cible) reglerLAvantage(cible.id, apres.second);
        setApplique({ avant, ...(pvAvant === undefined ? {} : { pvAvant }), ...(peutPorter ? { coup } : {}) });
        surApplication();
    };
    const viser = (nouvelle: string) => {
        setCle(nouvelle); setZoneChoisie(null); setSilhouetteChoisie(null); setPaIgnores(null); setContact(null); setTouchee(null);
    };
    const uneAutre = () => { if (!manquee) setAvantageGagne(true); setApplique(null); viser(''); };

    const tirerUnCritique = (chute?: { depassement: number; bonusDEndurance: number }) => () => {
        const tire = d100();
        return { table: tableDesCritiques(zone!), de: tire, lu: lireLeCritique(tire, chute), precision: nomDeZone(zone!) };
    };
    // Le − 20 d'une chute se mesure à l'Endurance de la cible, même quand le Sort l'ignore pour les Dégâts (p. 172).
    const enduranceDeLaCible = regleDuCoup && visee ? bonusDeCaracteristique(Number(visee.valeurs[regleDuCoup.endurance]) || 0) : 0;
    const enduranceInconnue = !!regleDuCoup && !!visee && !sansEndurance && String(visee.valeurs[regleDuCoup.endurance] ?? '').trim() === '';

    return (
        <section data-projectile-warhammer aria-label="Dégâts du Sort" className="flex w-full flex-col gap-4 border-t border-app-border/40 pt-4">
            <div className="flex flex-wrap items-end gap-4">
                <label className="flex flex-1 basis-52 flex-col gap-1"><span className={etiquette}>Cible du Sort</span>
                    <select className={champ} disabled={!!applique} value={visee ? cle : ''} onChange={e => viser(e.target.value)}>
                        <option value="">— choisir —</option>
                        {cibles.map(a => <option key={a.cle} value={a.cle}>{a.nom}{a.enCombat ? '' : ' (hors du plateau)'}</option>)}
                    </select>
                </label>
                <label className="flex flex-col gap-1"><span className={etiquette}>Dégâts du Sort</span>
                    <input type="number" className={`${champ} w-28 font-mono`} disabled={!!applique} value={saisie} onChange={e => setSaisie(e.target.value)} />
                </label>
            </div>
            {sort.effets && <p className="text-xs text-app-text/70">{sort.effets}</p>}
            {!visee && total !== null && <p className="text-sm">{total} Dégâts avant l’Endurance et l’armure. Choisir la cible pour les compter.</p>}
            {!regleDuCoup && <p className="text-sm text-app-text/70">Le pilote ne dit pas où lire l’Endurance et l’armure : le coup se compte à la main.</p>}

            {visee && deContact && !contact && !touchee && (
                <ToucherLaCible key={cle} lanceur={lanceurAuContact} cible={visee} regle={regle} composantes={composantes} sections={sections} d100={d100}
                    lancer={c => {
                        setContact(c);
                        if (c.deDuSecond !== null) consigner('Test opposé', opposerWarhammer(c.premier, { ...c.second, de: c.deDuSecond }, regle.options).texte);
                    }} dejaTouche={d => setTouchee({ de: d })} />
            )}
            {contact && (<>
                <OppositionWarhammer premier={contact.premier} second={contact.second} deDuSecond={contact.deDuSecond} options={regle.options} d100={d100} fige={!!applique}
                    poserLeDe={d => {
                        setContact({ ...contact, deDuSecond: d });
                        consigner('Test opposé', opposerWarhammer(contact.premier, { ...contact.second, de: d }, regle.options).texte);
                    }}
                    relancerLesDeux={() => {
                        const premier = { ...contact.premier, de: d100() }, d = d100();
                        setContact({ ...contact, premier, deDuSecond: d });
                        consigner('Test opposé', opposerWarhammer(premier, { ...contact.second, de: d }, regle.options).texte);
                    }} />
                <p className="text-xs text-app-text/60">Un double au contact fait un Critique ou une Maladresse, comme en mêlée (p. 159-160) : à régler à la main.</p>
            </>)}
            {manquee && <p className="text-sm font-black">{visee?.nom} n’est pas touché : le Sort n’inflige aucun Dégât.</p>}

            {visee && touche && regleDuCoup && (
                <>
                    <div className="flex flex-wrap items-start gap-5">
                        <DessinDeLaZone zone={zone} silhouette={silhouette} />
                        <div className="flex flex-1 basis-56 flex-col gap-2">
                            <span data-zone-warhammer className="text-xl font-black">{zone ? nomDeZone(zone) : 'Zone à choisir'}</span>
                            {(zoneChoisie || deDeZone !== null) && <span className="font-mono text-xs text-app-text/60">
                                {zoneChoisie ? 'zone choisie' : `${deuxChiffres(deDeZone!)} se lit ${deuxChiffres(inverserLeDe(deDeZone!))}`}
                            </span>}
                            <select aria-label="Changer la zone" className={champ} disabled={!!applique} value={zone ?? ''} onChange={e => setZoneChoisie(e.target.value as ZoneDeWarhammer)}>
                                {!zone && <option value="">— choisir —</option>}
                                {zonesDe(silhouette).map(z => <option key={z.cle} value={z.cle}>{z.label}</option>)}
                            </select>
                            {!visee.pj && <ChoixDeLaSilhouette regle={regleDuCoup} valeurs={visee.valeurs} silhouette={silhouette} fige={!!applique}
                                changer={s => { setSilhouetteChoisie(s); setZoneChoisie(null); }} />}
                            {armureLue > 0 && !applique && <Compteur libelle="PA ignorés" valeur={ignores} min={0} max={armureLue}
                                aide={`Sur ${armureLue} PA : selon le Sort et son Domaine`} changer={setPaIgnores} />}
                            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-bold">
                                <input type="checkbox" className="h-5 w-5 accent-accent" disabled={!!applique} checked={sansEndurance} onChange={e => setSansEndurance(e.target.checked)} />
                                Ignore le Bonus d’Endurance
                            </label>
                        </div>
                    </div>
                    {degatsDuSort === null && <p className="text-sm">La fiche ne donne pas les Dégâts en nombre : les saisir, sans le DR ni le Bonus de Force Mentale.</p>}
                    {coup && zone && (
                        <div data-calcul-warhammer className="text-sm">
                            <Ligne libelle={sort.nom} valeur={String(degatsDuSort)} />
                            <Ligne libelle={`Bonus de Force Mentale de ${lanceur.nom}`} valeur={signe(bonusFM)} />
                            <Ligne libelle="DR du Sort" valeur={signe(dr)} />
                            <Ligne forte libelle="Dégâts" valeur={String(coup.degats)} />
                            <Ligne libelle={`Bonus d’Endurance de ${visee.nom}${sansEndurance ? ' (ignoré)' : ''}`} valeur={coup.bonusDEndurance ? signe(-coup.bonusDEndurance) : '0'} />
                            <Ligne libelle={`Armure, ${nomDeZone(zone).toLowerCase()}${coup.armureDeLaFiche === undefined ? '' : ` (${coup.armureDeLaFiche} PA, dont ${coup.armureDeLaFiche - coup.armure} sans effet)`}`}
                                valeur={coup.armure ? signe(-coup.armure) : '0'} />
                            <div className="flex items-baseline justify-between gap-4 border-t border-app-border/40 pt-3 text-base font-black text-etat-danger">
                                <span>Points de Blessure perdus</span><span className="font-mono text-xl">{coup.perte}</span>
                            </div>
                            {coup.degats - coup.bonusDEndurance - coup.armure < 1 && <span className="text-xs text-app-text/60">Un coup qui touche en retire au moins 1 (p. 159).</span>}
                            {enduranceInconnue && <p className="text-xs text-etat-alerte">Pas d’Endurance lisible sur la fiche de {visee.nom} : son Bonus est compté 0.</p>}
                        </div>
                    )}
                    {coup?.suite && pvAvant !== undefined && <SuiteDesPoints nom={visee.nom} avant={pvAvant} suite={coup.suite} max={cible?.hpMax} />}
                    {!cible && coup && <p className="text-xs text-app-text/60">{visee.nom} n’est pas sur le plateau : retirer ces points à la main.</p>}
                    {cible && pvAvant === undefined && <p className="text-xs text-app-text/60">Les Points de Blessure de {visee.nom} ne se lisent pas : les retirer à la main.</p>}
                </>
            )}

            {visee && (touche || manquee) && mouvements.length > 0 && (
                <p data-avantage-warhammer className="flex flex-wrap items-center gap-2 text-sm"><Etiquette ton="accent">Avantage</Etiquette><span className="font-mono">{mouvements.join(' · ')}</span></p>
            )}
            {applique ? (
                <div className="flex flex-wrap items-center justify-end gap-3">
                    <p role="status" className="text-sm font-bold text-etat-succes">{applique.coup ? 'Le coup est porté.' : 'L’Avantage est réglé.'}</p>
                    <Bouton cibleTactile onClick={uneAutre}>Toucher une autre cible</Bouton>
                </div>
            ) : visee && (touche || manquee) && (
                <div className="flex flex-wrap justify-end gap-3">
                    {touche && cible && regleDuCoup && pvAvant !== undefined
                        ? <Bouton variante="danger" cibleTactile disabled={!coup} onClick={appliquer}>Porter le coup</Bouton>
                        : mouvements.length > 0 && <Bouton variante="accent" cibleTactile onClick={appliquer}>Appliquer l’Avantage</Bouton>}
                </div>
            )}

            {sort.choix === 'blessure-critique' && visee && touche && zone && (
                <Tirage key={`critique-${cle}`} titre="Incantation Critique" bouton="Tirer la Blessure critique" consigner={consigner} tirer={tirerUnCritique()}
                    texte={`${visee.nom} reçoit aussi une Blessure critique, ${nomDeZone(zone).toLowerCase()} (p. 234).`} />
            )}
            {applique?.coup?.suite?.blessureCritique && visee && (
                <Tirage key={`chute-${cle}`} titre="Blessure critique" bouton="Tirer la Blessure critique" consigner={consigner}
                    tirer={tirerUnCritique({ depassement: applique.coup.suite.depassement, bonusDEndurance: enduranceDeLaCible })}
                    texte={`${visee.nom} passe sous 0 de ${applique.coup.suite.depassement}${applique.coup.suite.depassement < enduranceDeLaCible ? ' : − 20 au dé' : ''} (p. 172).`} />
            )}
        </section>
    );
};
