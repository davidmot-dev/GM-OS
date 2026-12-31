import React, { useState } from 'react';
import { Bouton } from '../../../../components/socle';
import {
    NOMS_DES_AXES, ameliorationsDePriere, augmenterLaPriere, colereDesDieux, lireLaColere, pecheApresLaColere,
    type AxeDePriere, type NatureDePriere, type PriereDeLaFiche,
} from '../../../dice/systemes/prieresDeWarhammer';
import { TABLE_DE_LA_COLERE } from '../../../dice/systemes/tablesDeWarhammer';
import type { TestDeWarhammer } from '../../../dice/systemes/warhammer';
import { AmeliorationsWarhammer } from './AmeliorationsWarhammer';
import { TirageWarhammer } from './TirageWarhammer';
import { Compteur } from './WarhammerAuJet';

/**
 * **La prière de Warhammer au panneau** — 31/12/2026, tâche T7 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (C10 à C13, C35, C36). David a choisi
 * « A, avec le tableau des améliorations […] pris à B, et C sur la tablette » : la prière entre dans les étapes
 * du panneau, à côté du Test, puis sous son résultat.
 *
 * Le joueur prie et place ses améliorations ; la Colère se tire au poste. Pages **imprimées** (PDF = imprimée + 2).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
/** Un garde-fou : le livre ne borne pas le Péché. */
const PECHE_MAX = 20;
const AXES: readonly AxeDePriere[] = ['portee', 'cible', 'duree'];
const NATURES: readonly { cle: NatureDePriere; label: string }[] = [{ cle: 'benediction', label: 'Bénédiction' }, { cle: 'miracle', label: 'Miracle' }];

/** Ce que le joueur ou le meneur a choisi. `champ` vide : une prière que la fiche ne porte pas. */
export interface ReglageDeLaPriere { champ?: string; nature?: NatureDePriere }
/** La prière d'un Test, et les Points de Péché qu'il affronte. */
export type PriereDuLancer = PriereDeLaFiche & { peche: number };

const direLeRisque = (peche: number) => (peche === 0 ? 'Sans Péché, seule une Maladresse appelle la Colère des dieux.'
    : peche > 9 ? 'Colère des dieux à chaque prière.' : `Colère des dieux si le dé des unités fait ${peche === 1 ? '1' : peche === 2 ? '1 ou 2' : `1 à ${peche}`}.`);

/** La Colère, tirée au poste ; le Péché ne baisse que sur le geste du meneur (C12, C35). */
const ColereAuPoste: React.FC<{
    texte: string;
    /** Celui que la prière affrontait : le tableau se lit dessus. */
    peche: number;
    pecheActuel: number;
    subie?: boolean;
    d100: () => number;
    consigner: (titre: string, texte: string) => void;
    retirerUnPeche?: (apres: number) => void;
}> = ({ texte, peche, pecheActuel, subie, d100, consigner, retirerUnPeche }) => {
    const [tiree, setTiree] = useState(false);
    return (
        <div data-colere>
            <TirageWarhammer titre="Colère des dieux" texte={texte} bouton="Tirer la Colère" consigner={consigner} fige={subie}
                tirer={() => {
                    const de = d100();
                    setTiree(true);
                    return { table: TABLE_DE_LA_COLERE, de, lu: lireLaColere(de, peche), precision: `Points de Péché ${peche}` };
                }}>
                {(tiree || subie) && (subie
                    ? <p role="status" className="text-sm">Colère subie : il reste {pecheActuel} Point{pecheActuel > 1 ? 's' : ''} de Péché.</p>
                    : pecheActuel > 0 && retirerUnPeche && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="font-mono text-sm">Points de Péché {pecheActuel} − 1 = {pecheApresLaColere(pecheActuel)}</span>
                            <Bouton variante="accent" cibleTactile onClick={() => {
                                const apres = pecheApresLaColere(pecheActuel);
                                retirerUnPeche(apres);
                                consigner('Points de Péché', `${pecheActuel} → ${apres} — Colère des dieux`);
                            }}>Appliqué, retirer 1 Péché</Bouton>
                        </div>
                    ))}
            </TirageWarhammer>
        </div>
    );
};

export const ChoixDeLaPriere: React.FC<{
    priere: PriereDuLancer;
    inscrites: readonly PriereDeLaFiche[];
    regler: (r: ReglageDeLaPriere) => void;
    /** Au poste seulement (C13) ; absent, le Péché se lit. */
    changerLePeche?: (n: number) => void;
    /**
     * Au poste : la Colère d'une prière dite sur la tablette. David (31/12/2026) : « Oui, un bouton », plutôt que
     * de ressaisir le dé du joueur et d'écrire deux fois son Test au journal.
     */
    colere?: Pick<React.ComponentProps<typeof ColereAuPoste>, 'd100' | 'consigner'> & { retirerUnPeche: (apres: number) => void };
}> = ({ priere, inscrites, regler, changerLePeche, colere }) => {
    const [ouverte, setOuverte] = useState<{ subie: boolean } | null>(null);
    const faits = AXES.filter(a => priere[a]).map(a => `${a === 'cible' ? 'Cible' : NOMS_DES_AXES[a]} ${priere[a]}`);
    return (
        <div data-choix-de-la-priere className="flex flex-col gap-3 border-t border-app-border/40 pt-3">
            <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
                <label className="flex flex-1 basis-52 flex-col gap-1"><span className={etiquette}>Prière</span>
                    <select value={priere.champ} onChange={e => regler({ champ: e.target.value })}
                        className="min-h-[44px] rounded-lg border border-app-border/40 bg-app-bg/60 px-3 text-xs font-bold focus:outline-none focus:border-accent/50">
                        {inscrites.map(p => <option key={p.champ} value={p.champ}>{p.nom}</option>)}
                        <option value="">— une autre, hors de la fiche —</option>
                    </select>
                </label>
                <div role="group" aria-label="Bénédiction ou Miracle" className="flex flex-col gap-1">
                    <span className={etiquette}>Nature</span>
                    <div className="flex gap-2">
                        {NATURES.map(n => (
                            <button key={n.cle} type="button" aria-pressed={priere.nature === n.cle} onClick={() => regler({ champ: priere.champ, nature: n.cle })}
                                className={`min-h-[44px] rounded-lg border px-3 text-xs font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                                    priere.nature === n.cle ? 'border-accent bg-accent text-app-on-accent' : 'border-app-border/40 bg-app-bg/60 hover:border-accent/60'}`}>{n.label}</button>
                        ))}
                    </div>
                </div>
                {changerLePeche && <Compteur libelle="Péché" valeur={priere.peche} min={0} max={PECHE_MAX} aide="1 à 3 par faute (p. 217)" changer={changerLePeche} />}
            </div>
            {(faits.length > 0 || priere.effets) && <p className="text-sm">{[...faits, priere.effets].filter(Boolean).join(' · ')}</p>}
            <p data-risque className="text-xs text-app-text/70">{changerLePeche ? '' : `Points de Péché : ${priere.peche}. `}{direLeRisque(priere.peche)}</p>
            {colere && (
                <div className="flex justify-end">
                    <Bouton cibleTactile aria-expanded={!!ouverte} onClick={() => setOuverte(o => (o ? null : { subie: false }))}>
                        {ouverte ? 'Refermer' : 'Colère des dieux…'}
                    </Bouton>
                </div>
            )}
            {colere && ouverte && (
                <ColereAuPoste texte="Pour une prière dite sur la tablette du joueur." peche={priere.peche} pecheActuel={priere.peche} subie={ouverte.subie}
                    d100={colere.d100} consigner={colere.consigner}
                    retirerUnPeche={apres => { colere.retirerUnPeche(apres); setOuverte({ subie: true }); }} />
            )}
        </div>
    );
};

export const SuitesDeLaPriere: React.FC<{
    priere: PriereDuLancer & { subie?: boolean };
    test: TestDeWarhammer;
    /** Sur la fiche, maintenant : c'est lui qui baisse. La Colère, elle, se lit sur celui du lancer. */
    pecheActuel: number;
    d100: () => number;
    consigner: (titre: string, texte: string) => void;
    retirerUnPeche?: (apres: number) => void;
    joueur?: boolean;
}> = ({ priere, test, pecheActuel, d100, consigner, retirerUnPeche, joueur = false }) => {
    const { peche, nature } = priere, nom = priere.nom || 'Prière';
    const total = ameliorationsDePriere(test), cause = colereDesDieux(test, peche);
    const lignes = AXES.map(a => ({
        cle: a, label: NOMS_DES_AXES[a], base: priere[a] ?? '', obtenir: (fois: number) => augmenterLaPriere(nature, a, priere[a], fois),
    }));
    const raison = cause === 'maladresse' ? 'Maladresse : un double raté.'
        : `Le ${test.de % 10 || 10} des unités ne dépasse pas ${joueur ? 'vos' : 'les'} ${peche} Point${peche > 1 ? 's' : ''} de Péché.`;
    return (
        <div data-suites-de-la-priere className="flex flex-col gap-3 border-t border-app-border/40 pt-3">
            <p className={`text-center text-sm font-black ${test.reussi ? 'text-etat-succes' : 'text-etat-danger'}`}>
                {nom} : {test.reussi ? (joueur ? 'votre prière est exaucée' : 'la prière est exaucée') : 'le dieu refuse'}
            </p>
            {total > 0 && <AmeliorationsWarhammer total={total} lignes={lignes} joueur={joueur} retenir={texte => consigner(`${nom} · améliorations`, texte)} />}
            {total > 0 && nature === 'miracle' && <p className="text-xs text-app-text/70">Certains Miracles offrent leur propre bénéfice par +2 DR : voir sa description (p. 222).</p>}
            {cause && joueur && (
                <div data-colere className="flex flex-col gap-1 rounded-lg border border-etat-danger/60 bg-app-bg/60 p-3">
                    <span className="text-ui-11 font-black uppercase tracking-widest text-etat-danger">Colère des dieux</span>
                    <p className="text-sm">{raison} Le meneur tire le tableau.</p>
                </div>
            )}
            {cause && !joueur && (
                <ColereAuPoste texte={cause === 'maladresse' && peche ? `${raison} Péché ${peche}.` : raison} peche={peche} pecheActuel={pecheActuel}
                    subie={priere.subie} d100={d100} consigner={consigner} retirerUnPeche={retirerUnPeche} />
            )}
        </div>
    );
};
