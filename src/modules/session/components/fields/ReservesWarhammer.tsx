import React, { useState } from 'react';
import { Bouton } from '../../../../components/socle';
import {
    CLES_DES_RESERVES, DEPENSES_DE_WARHAMMER, NOMS_DES_RESERVES, depenserUneReserve, estPermanente, plafondsDesReserves,
    pointsDesReserves, regagnerLaDetermination, type CleDeReserve, type ReservesDeWarhammer,
} from '../../../dice/systemes/reservesDeWarhammer';

/**
 * **Les réserves de Warhammer au panneau** — 30/12/2026, tâche T7 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md` (C19 et C21).
 *
 * Le joueur dépense depuis sa tablette, David depuis le poste ; chaque dépense écrit la fiche et se dit
 * au journal. Aucun effet ne s'applique seul. Pages **imprimées** (PDF = imprimée + 2).
 */

/** Sous un Test : ce que la Chance peut encore y faire (p. 170). */
export const ChanceWarhammer: React.FC<{
    points: number;
    /** Le Test est raté, et n'a pas encore été relancé. */
    relancer?: () => void;
    ajouterUnDR: () => void;
}> = ({ points, relancer, ajouterUnDR }) => points < 1 ? null : (
    <div data-chance-warhammer className="mt-auto flex w-full flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-app-text/70">Chance : <span className="font-mono font-black text-app-text">{points}</span></span>
        {relancer && <Bouton cibleTactile onClick={relancer}>Relancer (1 Chance)</Bouton>}
        <Bouton cibleTactile onClick={ajouterUnDR}>+1 DR (1 Chance)</Bouton>
    </div>
);

export const ReservesWarhammer: React.FC<{
    reserves: ReservesDeWarhammer;
    valeurs: Record<string, unknown>;
    ecrire: (maj: Record<string, unknown>) => void;
    consigner: (titre: string, texte: string) => void;
    /** Sur la tablette : la Motivation reste au meneur, qui juge (p. 172). */
    joueur?: boolean;
}> = ({ reserves, valeurs, ecrire, consigner, joueur = false }) => {
    const [aConfirmer, setAConfirmer] = useState<string | null>(null);
    const [dit, setDit] = useState<string | null>(null);
    const points = pointsDesReserves(reserves, valeurs);
    const plafonds = plafondsDesReserves(reserves, valeurs);

    const appliquer = (maj: Record<string, number>, titre: string, effet: string) => {
        const apres = pointsDesReserves(reserves, { ...valeurs, ...maj });
        const bouge = CLES_DES_RESERVES.filter(c => apres[c] !== points[c]).map(c => `${NOMS_DES_RESERVES[c]} ${points[c]} → ${apres[c]}`).join(', ');
        ecrire(maj);
        setDit(`${titre} : ${bouge}.`);
        consigner(titre, `${bouge} — ${effet}`);
    };
    const depenser = (cle: CleDeReserve, nom: string, effet: string) => {
        setAConfirmer(null);
        const maj = depenserUneReserve(reserves, cle, valeurs);
        if (maj) appliquer(maj, nom, effet);
    };
    const regain = joueur ? null : regagnerLaDetermination(reserves, valeurs);

    return (
        <section data-reserves-warhammer className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {CLES_DES_RESERVES.map(cle => (
                    <div key={cle} role="group" aria-label={NOMS_DES_RESERVES[cle]} className="flex flex-col gap-2 rounded-lg border border-app-border/40 bg-app-bg/60 p-3">
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="text-sm font-black">{NOMS_DES_RESERVES[cle]}</span>
                            <span data-points className="font-mono text-2xl font-black leading-none">
                                {points[cle]}{(cle === 'chance' || cle === 'determination') && <span className="text-sm text-app-text/60"> / {plafonds[cle]}</span>}
                            </span>
                        </div>
                        {cle === 'chance' && <p className="text-xs text-app-text/60">La relance et le +1 DR se prennent sous le résultat d’un Test.</p>}
                        {estPermanente(cle) && <p className="text-xs text-app-text/60">Un point dépensé est perdu pour de bon.</p>}
                        {DEPENSES_DE_WARHAMMER.filter(d => d.reserve === cle).map(d => (
                            <div key={d.nom} className="flex flex-col items-start gap-1">
                                {aConfirmer === d.nom ? (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-bold">Perdre 1 point de {NOMS_DES_RESERVES[cle]} ?</span>
                                        <Bouton variante="danger" cibleTactile onClick={() => depenser(cle, d.nom, d.effet)}>Le perdre</Bouton>
                                        <Bouton cibleTactile onClick={() => setAConfirmer(null)}>Annuler</Bouton>
                                    </div>
                                ) : (
                                    <Bouton cibleTactile disabled={points[cle] < 1}
                                        onClick={() => (estPermanente(cle) ? setAConfirmer(d.nom) : depenser(cle, d.nom, d.effet))}>{d.nom}</Bouton>
                                )}
                                <span className="text-xs text-app-text/70">{d.effet}</span>
                            </div>
                        ))}
                        {cle === 'determination' && !joueur && (
                            <div className="flex flex-col items-start gap-1 border-t border-app-border/40 pt-2">
                                <Bouton cibleTactile disabled={!regain}
                                    onClick={() => regain && appliquer(regain, 'Motivation suivie', 'il a agi selon sa Motivation')}>Motivation suivie : +1</Bouton>
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {dit && <p role="status" className="text-sm font-bold">{dit}</p>}
        </section>
    );
};
