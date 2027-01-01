import React, { useState } from 'react';
import { Bouton, Etiquette } from '../../../../components/socle';
import { changerLEmpetrement } from '../../../combat/changerLEmpetrement';
import { valeursDuCombattant } from '../../../combat/ficheDesCombattants';
import { avantageApresLOpposition, silhouetteDe, type RegleDesBlessuresDeWarhammer } from '../../../combat/logic/coupsDeWarhammer';
import {
    empoigneAvec, niveauDEmpetre, peutRompreSansTest, suitesDeLEmpoignade, type SuiteDeLEmpoignade, type SuitesDeLEmpoignade,
} from '../../../combat/logic/empoignadeDeWarhammer';
import { pointsDeBlessure, porterUnCoupDeWarhammer } from '../../../combat/porterUnCoupDeWarhammer';
import type { Combatant } from '../../../combat/types';
import { useCombatStore } from '../../../combat/useCombatStore';
import { libelleDeZone } from '../../../dice/systemes/degatsDeWarhammer';
import type { CampDeWarhammer, SituationDeWarhammer } from '../../../dice/systemes/jetDeWarhammer';
import { lireLeCritique, tableDesCritiques } from '../../../dice/systemes/tablesDeWarhammer';
import type { OppositionDeWarhammer } from '../../../dice/systemes/warhammer';
import { useSessionOSStore } from '../../useSessionOSStore';
import { SuiteDesPoints } from './CoupDeWarhammer';
import { TirageWarhammer as Tirage } from './TirageWarhammer';

/**
 * **L'Empoignade de Warhammer au panneau** — 01/01/2027, tâche T13 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (C28 à C30), d'après les maquettes A et C
 * que David a prises : elle se déclare à « Préparer », se retrouve à « Composer » au tour suivant, et se règle sous le
 * résultat. Au poste seulement. **Rien ne s'écrit avant un geste** (C35). Pages **imprimées** (PDF = imprimée + 2).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const signe = (n: number) => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`;

const bouton = (allume: boolean) => 'flex min-h-[48px] rounded-lg border px-4 py-2 text-left text-sm font-bold transition-colors '
    + 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent '
    + (allume ? 'border-accent bg-accent text-app-on-accent' : 'border-app-border/40 bg-app-bg/60 hover:border-accent/60');

/** Un grand bouton à deux lignes ; `allume` absent, ce n'est pas un choix qui reste. */
export const ChoixWarhammer: React.FC<{ titre: string; detail: string; allume?: boolean; choisir: () => void }> = ({ titre, detail, allume, choisir }) => (
    <button type="button" {...(allume === undefined ? {} : { 'aria-pressed': allume })} onClick={choisir} className={`${bouton(!!allume)} flex-1 basis-48 flex-col justify-center`}>
        <span>{titre}</span><span className="text-xs font-normal opacity-80">{detail}</span>
    </button>
);

const Choix = ChoixWarhammer;

/** La déclaration, **avant** le lancer (p. 163) : à mains nues, contre quelqu'un du plateau. */
export const DeclarerLEmpoignade: React.FC<{ empoigner: boolean; arme?: string; changer: (empoigner: boolean) => void }> = ({ empoigner, arme, changer }) => (
    <div data-declarer-l-empoignade role="group" aria-label="Si l’attaque touche" className="flex w-full flex-col gap-1">
        <span className={etiquette}>Si l’attaque touche</span>
        <div className="flex flex-wrap gap-2">
            <Choix titre="Blesser" detail={!arme || arme === 'Mains nues' ? 'Dégâts à mains nues' : `Dégâts : ${arme}`} allume={!empoigner} choisir={() => changer(false)} />
            <Choix titre="Empoigner" detail="À mains nues : aucun Dégât, la cible est Empêtrée" allume={empoigner} choisir={() => changer(true)} />
        </div>
    </div>
);

/** Ce que le plateau ajoute au Test, proposé allumé ; David l'éteint s'il en juge autrement. */
export const SituationWarhammer: React.FC<{
    situations: readonly (SituationDeWarhammer & { cle: string; allumee: boolean })[];
    /** Celui dont le Test en profite, quand ce n'est pas celui qui lance. */
    pour?: string;
    basculer: (cle: string) => void;
}> = ({ situations, pour, basculer }) => (situations.length === 0 ? null : (
    <div data-situation-warhammer role="group" aria-label="Situation" className="flex w-full flex-col gap-1">
        <span className={etiquette}>Situation{pour ? `, pour ${pour}` : ''}</span>
        {situations.map(s => (
            <button key={s.cle} type="button" aria-pressed={s.allumee} onClick={() => basculer(s.cle)} className={`${bouton(s.allumee)} w-full items-center justify-between gap-4`}>
                <span>{s.libelle}</span><span className="font-mono">{signe(s.points)}</span>
            </button>
        ))}
    </div>
));

/** « 35 + 10 = 45 » : la Force, et ce que l'Avantage et l'État Empêtré en font. */
const direLaForce = ({ score, valeur }: CampDeWarhammer) => (score === valeur ? String(score) : `${score} ${signe(valeur - score)} = ${valeur}`);

/** Au tour d'un Empoigné : rompre, si son Avantage est supérieur, ou Force contre Force (p. 163). */
export const EmpoignadeEnCours: React.FC<{
    combattant: Combatant;
    /** Les deux camps du Test de Force ; absents quand la fiche ne le permet pas. */
    camps?: { sien: CampDeWarhammer; autre: CampDeWarhammer } | null;
    /** Le Test de Force est composé. */
    choisie: boolean;
    forceContreForce: () => void;
    consigner: (titre: string, texte: string) => void;
}> = ({ combattant, camps, choisie, forceContreForce, consigner }) => {
    const autre = useCombatStore(s => empoigneAvec(s.combatants, combattant.id));
    const [rompue, setRompue] = useState('');
    if (!autre) return rompue ? <p role="status" className="mt-3 text-sm">{rompue}</p> : null;
    const sien = combattant.warhammer?.avantage ?? 0, leSien = autre.warhammer?.avantage ?? 0;
    const empetres = [combattant, autre].flatMap(c => (niveauDEmpetre(c.statuses) ? [`${c.name} : Empêtré ${niveauDEmpetre(c.statuses)}`] : []));
    const rompre = () => {
        const texte = `${combattant.name} rompt l’Empoignade avec ${autre.name} : plus d’Avantage, aucun Test. Pour son Mouvement, il ne compte pas comme Engagé (p. 163).`;
        useCombatStore.getState().finirLEmpoignade(combattant.id);
        setRompue(texte);
        consigner('Empoignade', texte);
    };
    return (
        <section data-empoignade-en-cours aria-label="Empoignade" className="mt-3 flex flex-col gap-3 border-l-4 border-accent pl-4">
            <span className="text-sm font-black">Empoigné avec {autre.name}</span>
            <span className="text-xs text-app-text/70">{[`Avantage ${sien} contre ${leSien}`, ...empetres].join(' · ')}</span>
            <div className="flex flex-wrap gap-2">
                {peutRompreSansTest(sien, leSien) && <Choix titre="Rompre l’Empoignade" detail="Plus d’Avantage : aucun Test" choisir={rompre} />}
                {camps && <Choix titre="Force contre Force" detail={`${direLaForce(camps.sien)}, contre ${direLaForce(camps.autre)}`} allume={choisie} choisir={forceContreForce} />}
            </div>
            {!camps && <span className="text-xs text-app-text/60">La Force ne se lit pas sur les deux fiches : opposer les deux Tests à la main.</span>}
        </section>
    );
};

/** Ce que le geste de David a fait, gardé tel quel : le plateau, lui, a bougé. */
interface Fait { texte: string; coup?: SuitesDeLEmpoignade['blesser']; pvAvant?: number }

/** Le Test de Force est opposé : son gagnant choisit une suite, son perdant donne l'Avantage à l'autre (C29). */
export const SuitesDeLaForce: React.FC<{
    /** Celui qui a lancé, et celui qui le tient, par leur identifiant du plateau. */
    lanceur: string;
    autre: string;
    issue: OppositionDeWarhammer;
    de: number;
    regle: RegleDesBlessuresDeWarhammer;
    d100: () => number;
    consigner: (titre: string, texte: string) => void;
    /** Le Test ne bouge plus : ses suites sont écrites. */
    surApplication: () => void;
}> = ({ lanceur, autre, issue, de, regle, d100, consigner, surApplication }) => {
    const plateau = useCombatStore(s => s.combatants);
    useSessionOSStore(s => s.players); useSessionOSStore(s => s.entities);
    const [suite, setSuite] = useState<SuiteDeLEmpoignade>('blesser');
    const [fait, setFait] = useState<Fait | null>(null);
    const lui = plateau.find(c => c.id === lanceur), cible = plateau.find(c => c.id === autre);
    if (!lui || !cible || !issue.vainqueur) return null;

    const gagne = issue.vainqueur === 'premier';
    const silhouette = silhouetteDe(regle, valeursDuCombattant(cible)).silhouette;
    const avant = { premier: lui.warhammer?.avantage ?? 0, second: cible.warhammer?.avantage ?? 0 };
    const apres = avantageApresLOpposition(avant, issue.vainqueur, 'corps-a-corps');
    const mouvements = [
        ...(avant.premier === apres.premier ? [] : [`${lui.name} ${avant.premier} → ${apres.premier}`]),
        ...(avant.second === apres.second ? [] : [`${cible.name} ${avant.second} → ${apres.second}`]),
    ].join(' · ');
    const pv = pointsDeBlessure(cible);
    const { blesser, empetrer, defaire } = suitesDeLEmpoignade({
        regle, de, dr: issue.dr,
        vainqueur: { valeurs: valeursDuCombattant(lui), empetre: niveauDEmpetre(lui.statuses) },
        cible: { valeurs: valeursDuCombattant(cible), empetre: niveauDEmpetre(cible.statuses), ...(pv === undefined ? {} : { pointsDeBlessure: pv }) },
    });
    const zone = libelleDeZone(blesser.zone, silhouette).toLowerCase();
    const { coup } = blesser;
    const calcul = `Bonus de Force ${blesser.bonusDeForce} + DR ${issue.dr} = ${coup.degats} Dégâts`;
    const moinsLEndurance = `${coup.degats} − ${coup.bonusDEndurance} d’Endurance = ${coup.degats - coup.bonusDEndurance}${coup.degats - coup.bonusDEndurance < 1 ? ', 1 au moins (p. 159)' : ''}`;

    const appliquer = () => {
        const { reglerLAvantage } = useCombatStore.getState();
        let texte = `${cible.name} gagne 1 Avantage.`;
        if (gagne && suite === 'blesser') {
            porterUnCoupDeWarhammer({ cible: cible.id, perte: coup.perte, zone: libelleDeZone(blesser.zone, silhouette), calcul: `Empoignade : ${calcul}, moins ${coup.bonusDEndurance} d’Endurance, armure ignorée` });
            texte = `${lui.name} fait mal à ${cible.name} : ${coup.perte} Point${coup.perte > 1 ? 's' : ''} de Blessure, ${zone}, sans armure.`;
        } else if (gagne) {
            const [qui, etat] = suite === 'empetrer' ? [cible, empetrer] : [lui, defaire];
            changerLEmpetrement(qui.id, etat.apres);
            texte = `${qui.name} : Empêtré ${etat.avant} → ${etat.apres}.${suite === 'defaire' && !etat.apres ? ' L’Empoignade dure : « Fin de l’Empoignade », sur le plateau, si tu la juges finie.' : ''}`;
        }
        // Les suites d'abord : une Blessure ou un État mettent l'Avantage à 0 d'eux-mêmes.
        reglerLAvantage(lui.id, apres.premier);
        reglerLAvantage(cible.id, apres.second);
        setFait({ texte, ...(gagne && suite === 'blesser' ? { coup: blesser, ...(pv === undefined ? {} : { pvAvant: pv }) } : {}) });
        consigner('Empoignade', texte);
        surApplication();
    };

    if (fait) {
        const { coup: porte, pvAvant } = fait, perte = porte?.coup.suite;
        return (
            <section data-suites-de-la-force aria-label="Empoignade" className="flex w-full flex-col gap-3 border-t border-app-border/40 pt-4">
                {perte && pvAvant !== undefined && <SuiteDesPoints nom={cible.name} avant={pvAvant} suite={perte} max={cible.hpMax} />}
                <p role="status" className="text-sm font-bold text-etat-succes">{fait.texte}</p>
                {porte && perte?.blessureCritique && (
                    <Tirage titre="Blessure critique" bouton="Tirer la Blessure critique" consigner={consigner}
                        tirer={() => {
                            const tire = d100();
                            return { table: tableDesCritiques(porte.zone), de: tire, precision: libelleDeZone(porte.zone, silhouette),
                                lu: lireLeCritique(tire, { depassement: perte.depassement, bonusDEndurance: porte.coup.bonusDEndurance }) };
                        }}
                        texte={`${cible.name} passe sous 0 de ${perte.depassement}${perte.depassement < porte.coup.bonusDEndurance ? ' : − 20 au dé' : ''} (p. 172).`} />
                )}
            </section>
        );
    }

    const proposees: { cle: SuiteDeLEmpoignade; titre: string; detail: string; eteinte?: boolean }[] = [
        { cle: 'blesser', titre: 'Faire mal', detail: `${calcul}, ${zone} (${String(blesser.zoneLue % 100).padStart(2, '0')}), sans armure` },
        { cle: 'empetrer', titre: 'Empêtrer davantage', detail: `${cible.name} : Empêtré ${empetrer.avant} → ${empetrer.apres}` },
        { cle: 'defaire', titre: 'Se défaire', eteinte: defaire.avant === 0,
            detail: defaire.avant ? `${lui.name} : Empêtré ${defaire.avant} → ${defaire.apres}, un de plus par DR` : `${lui.name} : aucun État Empêtré` },
    ];
    return (
        <section data-suites-de-la-force aria-label="Empoignade" className="flex w-full flex-col gap-3 border-t border-app-border/40 pt-4">
            {gagne ? (
                <fieldset className="flex flex-col gap-2">
                    <legend className={`mb-2 ${etiquette}`}>{lui.name} choisit</legend>
                    {proposees.map(p => (
                        <label key={p.cle} className={`flex min-h-[48px] items-center gap-3 rounded-lg border px-4 py-2 ${p.eteinte ? 'border-app-border/30 opacity-50'
                            : `cursor-pointer ${suite === p.cle ? 'border-accent' : 'border-app-border/40'}`}`}>
                            <input type="radio" name="suite-de-l-empoignade" className="h-5 w-5 accent-accent" checked={suite === p.cle} disabled={p.eteinte} onChange={() => setSuite(p.cle)} />
                            <span className="flex flex-col"><strong className="text-sm">{p.titre}</strong><span className="text-xs text-app-text/70">{p.detail}</span></span>
                        </label>
                    ))}
                </fieldset>
            ) : <p className="text-sm">{lui.name} se débat sans rien obtenir (p. 163).</p>}
            {gagne && suite === 'blesser' && (<>
                <p className="text-sm font-bold text-etat-danger">{moinsLEndurance}</p>
                {coup.suite && pv !== undefined ? <SuiteDesPoints nom={cible.name} avant={pv} suite={coup.suite} max={cible.hpMax} />
                    : <p className="text-xs text-app-text/60">Les Points de Blessure de {cible.name} ne se lisent pas : en retirer {coup.perte} à la main.</p>}
            </>)}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span data-avantage-warhammer className="flex flex-wrap items-center gap-2 text-sm">{mouvements && <><Etiquette ton="accent">Avantage</Etiquette><span className="font-mono">{mouvements}</span></>}</span>
                <Bouton variante={gagne && suite === 'blesser' ? 'danger' : 'accent'} cibleTactile onClick={appliquer}>{gagne ? 'Appliquer' : 'Appliquer l’Avantage'}</Bouton>
            </div>
        </section>
    );
};
