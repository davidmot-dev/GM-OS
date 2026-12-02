import React, { useState } from 'react';
import { useCombatStore } from '../useCombatStore';
import { DiceEngine } from '../../dice/DiceEngine';
import { jugerPendragon, LIBELLES_DE_PENDRAGON, type JetDePendragon, type TestDePendragon } from '../../dice/systemes/pendragon';
import { chuteControlee, direLeControle } from '../logic/montureDePendragon';

/**
 * **Les chevaux de Pendragon** — 02/12/2026, à la demande de David (« passe aux chevaux »).
 *
 * - `ChuteControleeDePendragon` : quand un cavalier tombe — coup au-delà de sa TAI, échec critique de
 *   Contrôler sa monture —, un test d'Équitation sur la table 7.4 (p. 150-151) ; les dégâts de chute
 *   s'appliquent sans armure (p. 194).
 * - `ControleDeMonture` : sous un test de Contrôler sa monture, ce qu'il permet ce tour (p. 139, 181).
 */
export const ChuteControleeDePendragon: React.FC<{
    nom: string;
    /** L'Équitation du cavalier qui tombe ; `null` si sa fiche ne la porte pas. */
    equitation: number | null;
    cibleId?: string | undefined;
    /** Ce qui déclenche la chute, quand elle n'est pas certaine (« si sa DEX échoue »). */
    condition?: string;
}> = ({ nom, equitation, cibleId, condition }) => {
    const [valeur, setValeur] = useState<number | null>(equitation);
    const [test, setTest] = useState<TestDePendragon | null>(null);
    const [chute, setChute] = useState<number[] | null>(null);
    const [fait, setFait] = useState<string | null>(null);
    const suite = test ? chuteControlee(test.issue) : null;
    const total = chute ? chute.reduce((s, d) => s + d, 0) : 0;
    const bouton = 'flex items-center gap-1 rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent disabled:opacity-40';
    const appliquer = () => {
        if (!cibleId || fait || total <= 0) return;
        useCombatStore.getState().applyDamage(total, 'Dégâts', [cibleId]);
        setFait(`${total} de chute à ${nom}, sans armure : la blessure est sur sa fiche.`);
    };
    return (
        <div data-chute-controlee className="space-y-1.5 rounded border border-app-border/40 p-2">
            <p className="font-black text-app-text">Chute contrôlée de {nom} (table 7.4){condition ? ` — ${condition}` : ''}</p>
            <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1" title="Un test simple d’Équitation au moment de tomber (p. 150).">Équitation
                    <input aria-label="Équitation du cavalier" type="number" className="w-14 rounded border border-app-border bg-app-bg px-1 py-0.5 text-center"
                        value={valeur ?? ''} onChange={e => { setValeur(e.target.value === '' ? null : Math.trunc(Number(e.target.value)) || 0); setTest(null); setChute(null); }} />
                </label>
                <button type="button" className={bouton} disabled={valeur === null} data-lancer-la-chute-controlee
                    onClick={() => { setTest(jugerPendragon(DiceEngine.roll(20), valeur!)); setChute(null); setFait(null); }}>
                    Lancer le d20
                </button>
                {test && <span className="text-app-muted">{test.de} sur {test.valeur} : {LIBELLES_DE_PENDRAGON[test.issue].toLowerCase()}</span>}
            </div>
            {suite && <p data-issue-de-la-chute className="text-app-text">{suite.texte}</p>}
            {suite && suite.des > 0 && (
                <div className="flex flex-wrap items-center gap-3">
                    <button type="button" className={bouton} data-lancer-les-des-de-chute onClick={() => { setChute(Array.from({ length: suite.des }, () => DiceEngine.roll(6))); setFait(null); }}>
                        Lancer {suite.des}D6 de chute
                    </button>
                    {chute && (cibleId
                        ? <button type="button" disabled={!!fait} onClick={appliquer} data-appliquer-la-chute-controlee
                            className="rounded-lg border border-accent/60 px-3 py-1 font-black uppercase tracking-wider text-accent disabled:opacity-40">
                            Appliquer {total} de chute, sans armure
                        </button>
                        : <span className="text-app-muted">{total} de chute, sans armure, à reporter sur la fiche de {nom}.</span>)}
                </div>
            )}
            {fait && <p data-chute-appliquee className="font-black text-etat-succes">{fait}</p>}
        </div>
    );
};

export const ControleDeMonture: React.FC<{
    jet: JetDePendragon;
    equitation: number | null;
    /** Le combattant qui a lancé ; absent, on le cherche par le personnage de la fiche, comme le tour de combat. */
    personnageId?: string;
    personnagePersonnageId?: string;
    nomDuPersonnage?: string;
}> = ({ jet, equitation, personnageId, personnagePersonnageId, nomDuPersonnage }) => {
    const combattants = useCombatStore(s => s.combatants);
    const lanceur = combattants.find(c => c.id === personnageId)
        ?? (personnagePersonnageId ? combattants.find(c => c.sourcePlayerId === personnagePersonnageId) : undefined);
    const nom = lanceur?.name ?? nomDuPersonnage ?? 'Le cavalier';
    return (
        <section data-controle-de-monture={jet.pendragon.issue} className="mt-3 space-y-2 rounded-lg border border-accent/40 p-2 text-ui-11">
            <p className="font-black uppercase tracking-widest text-app-text">Contrôler sa monture</p>
            <p data-issue-du-controle className="text-app-text">{direLeControle(jet.pendragon.issue)}</p>
            {jet.pendragon.issue === 'echec-critique' && <ChuteControleeDePendragon nom={nom} equitation={equitation} cibleId={lanceur?.id} />}
        </section>
    );
};

/**
 * **Harponner** (p. 141) — 02/12/2026, « passe à Planter sa lance et Harponner ». Gagné, aucun dégât,
 * mais un test simple de FOR du harponneur : réussi, la cible tombe et finit le tour au sol ; à cheval,
 * 1D6 de chute en plus, sans armure — le 1D6 fixe d'Harponner, pas la table 7.4 (choix annoncé à David).
 */
export const HarponnageDePendragon: React.FC<{
    auteur: string;
    cible: string;
    forDuHarponneur: number | null;
    cibleId?: string | undefined;
    cibleMontee: boolean;
}> = ({ auteur, cible, forDuHarponneur, cibleId, cibleMontee }) => {
    const [force, setForce] = useState<number | null>(forDuHarponneur);
    const [test, setTest] = useState<TestDePendragon | null>(null);
    const [chute, setChute] = useState<number | null>(null);
    const [fait, setFait] = useState<string | null>(null);
    const tombe = test ? test.issue === 'critique' || test.issue === 'succes' : null;
    const bouton = 'flex items-center gap-1 rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent disabled:opacity-40';
    return (
        <div data-harponnage className="space-y-1.5 rounded border border-app-border/40 p-2">
            <p className="font-black text-app-text">{auteur} harponne {cible}</p>
            <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1">FOR de {auteur}
                    <input aria-label="FOR du harponneur" type="number" className="w-14 rounded border border-app-border bg-app-bg px-1 py-0.5 text-center"
                        value={force ?? ''} onChange={e => { setForce(e.target.value === '' ? null : Math.trunc(Number(e.target.value)) || 0); setTest(null); }} />
                </label>
                <button type="button" className={bouton} disabled={force === null} data-lancer-la-force
                    onClick={() => { setTest(jugerPendragon(DiceEngine.roll(20), force!, { caracteristique: true })); setChute(null); setFait(null); }}>
                    Test de FOR
                </button>
                {test && <span className="text-app-muted">{test.de} sur {test.valeur} : {LIBELLES_DE_PENDRAGON[test.issue].toLowerCase()}</span>}
            </div>
            {tombe !== null && (
                <p data-issue-du-harponnage className="text-app-text">{tombe
                    ? `${cible} tombe et finit le tour au sol${cibleMontee ? ', avec 1D6 de chute, sans armure' : ''} (p. 141).`
                    : `${cible} reste ${cibleMontee ? 'en selle' : 'debout'}.`}</p>
            )}
            {tombe && cibleMontee && (
                <div className="flex flex-wrap items-center gap-3">
                    <button type="button" className={bouton} data-lancer-la-chute-harponnee onClick={() => { setChute(DiceEngine.roll(6)); setFait(null); }}>Lancer 1D6 de chute</button>
                    {chute !== null && (cibleId
                        ? <button type="button" disabled={!!fait} data-appliquer-la-chute-harponnee
                            className="rounded-lg border border-accent/60 px-3 py-1 font-black uppercase tracking-wider text-accent disabled:opacity-40"
                            onClick={() => { useCombatStore.getState().applyDamage(chute, 'Dégâts', [cibleId]); setFait(`${chute} de chute à ${cible}, sans armure : la blessure est sur sa fiche.`); }}>
                            Appliquer {chute} de chute, sans armure
                        </button>
                        : <span className="text-app-muted">{chute} de chute, sans armure, à reporter sur la fiche de {cible}.</span>)}
                </div>
            )}
            {fait && <p className="font-black text-etat-succes">{fait}</p>}
        </div>
    );
};
