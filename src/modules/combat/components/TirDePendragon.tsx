import React, { useState } from 'react';
import { Crosshair } from 'lucide-react';
import { useCombatStore } from '../useCombatStore';
import { DiceEngine } from '../../dice/DiceEngine';
import { valeursDuCombattant } from '../ficheDesCombattants';
import { jugerPendragon, LIBELLES_DE_PENDRAGON, type JetDePendragon, type TestDePendragon } from '../../dice/systemes/pendragon';
import { attaquesDePendragon, direLaChute, lireLesDegats, protectionDArmure, type DegatsDePendragon } from '../logic/tourDePendragon';
import { localiserLeProjectile } from '../logic/destrierDePendragon';
import { lireLeCheval, montureDuJour } from '../logic/ecurieDePendragon';
import { blesserLeDestrierDu } from '../destrierDuCombattant';
import type { Combatant } from '../types';

/**
 * **Le tir à distance de Pendragon** — 02/12/2026, à la demande de David (« passe aux actions à
 * distance »). Livre du joueur p. 151-153 (PDF = imprimée + 4).
 *
 * - Un tir réussi inflige les dégâts de l'arme, +4D6 sur un critique ; **ni bouclier ni parade** ne
 *   protègent, seule l'armure (p. 152).
 * - Une cible montée : 1D6, de 1 à 4 le cheval, sur 5 ou 6 le cavalier (p. 152) ; le cheval perd ses
 *   points à travers son armure naturelle, et le bloc « Destrier » les suit (p. 181).
 * - Une volée : deux tirs à la moitié de la compétence ; le second se lance ici (p. 151).
 */
export const TirDePendragon: React.FC<{
    jet: JetDePendragon;
    personnageId?: string;
    personnagePersonnageId?: string;
    nomDuPersonnage?: string;
    valeursDuPersonnage: Record<string, unknown>;
}> = ({ jet, personnageId, personnagePersonnageId, nomDuPersonnage, valeursDuPersonnage }) => {
    const combattants = useCombatStore(s => s.combatants);
    const lanceur = combattants.find(c => c.id === personnageId)
        ?? (personnagePersonnageId ? combattants.find(c => c.sourcePlayerId === personnagePersonnageId) : undefined);
    const [choisi, setChoisi] = useState('');
    const [second, setSecond] = useState<TestDePendragon | null>(null);
    const cible = combattants.find(c => c.id === choisi);
    const candidats = combattants.filter(c => c.id !== lanceur?.id && (!personnagePersonnageId || c.sourcePlayerId !== personnagePersonnageId));
    const valeurs = lanceur ? { ...valeursDuCombattant(lanceur), ...valeursDuPersonnage } : valeursDuPersonnage;
    const volee = !!jet.pendragon.tir?.volee;
    const tirs: TestDePendragon[] = [jet.pendragon, ...(second ? [second] : [])];
    const bouton = 'flex items-center gap-1 rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent disabled:opacity-40';
    return (
        <section data-tir-de-pendragon className="mt-3 space-y-2 rounded-lg border border-accent/40 p-2 text-ui-11">
            <p className="font-black uppercase tracking-widest text-app-text">{volee ? 'Volée (deux tirs)' : 'Tir à distance'} — {lanceur?.name ?? nomDuPersonnage ?? 'le tireur'}</p>
            <label className="flex items-center gap-1">Cible
                <select aria-label="Cible du tir" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={choisi} onChange={e => setChoisi(e.target.value)}>
                    <option value="">— choisir dans Combat-OS —</option>
                    {candidats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </label>
            {volee && !second && (
                <button type="button" className={bouton} data-second-tir onClick={() => setSecond(jugerPendragon(DiceEngine.roll(20), jet.pendragon.valeur))}>
                    <Crosshair size={11} /> Second tir de la volée ({jet.pendragon.valeur})
                </button>
            )}
            {tirs.map((t, i) => (
                <div key={i} data-tir={i + 1} className="space-y-1.5 rounded border border-app-border/40 p-2">
                    <p className="text-app-text">{volee ? `Tir ${i + 1} : ` : ''}{t.de} sur {t.valeur} — {LIBELLES_DE_PENDRAGON[t.issue].toLowerCase()}
                        {t.issue === 'echec' || t.issue === 'echec-critique' ? ' : manqué.' : ''}</p>
                    {(t.issue === 'critique' || t.issue === 'succes') && (
                        <ImpactDuTir key={`${i}-${choisi}`} critique={t.issue === 'critique'} valeursDuTireur={valeurs}
                            cible={cible} nomDeLaCible={cible?.name ?? 'la cible'} />
                    )}
                </div>
            ))}
        </section>
    );
};

const ImpactDuTir: React.FC<{
    critique: boolean;
    valeursDuTireur: Record<string, unknown>;
    cible: Combatant | undefined;
    nomDeLaCible: string;
}> = ({ critique, valeursDuTireur, cible, nomDeLaCible }) => {
    const attaques = attaquesDePendragon(valeursDuTireur);
    // L'arme de jet de la fiche d'abord : celle dont les dégâts ont un « Maximum » (table des armes de jet, p. 166).
    const parDefaut = Math.max(0, attaques.findIndex(a => /maximum/i.test(a.degats.libelle)));
    const [arme, setArme] = useState(attaques.length ? parDefaut : -1);
    const [degats, setDegats] = useState<DegatsDePendragon>(attaques[parDefaut]?.degats ?? lireLesDegats('', valeursDuTireur));
    const deLaCible = cible ? valeursDuCombattant(cible) : {};
    const [montee, setMontee] = useState(false);
    const [touche, setTouche] = useState<{ d6: number; ou: 'cheval' | 'cavalier' } | null>(null);
    const [lances, setLances] = useState<number[] | null>(null);
    const [fait, setFait] = useState<string | null>(null);
    const auCheval = montee && touche?.ou === 'cheval';
    const armure = auCheval ? lireLeCheval(deLaCible, montureDuJour(deLaCible)).armure : protectionDArmure(deLaCible);
    const n = Math.max(0, degats.des) + (critique ? 4 : 0);
    const base = lances ? lances.reduce((s, d) => s + d, 0) + degats.fixe : null;
    const net = base !== null ? Math.max(0, base - armure) : null;
    const tai = Number(deLaCible.attributes_size);
    const chute = base !== null && !auCheval && tai > 0 ? (base > 2 * tai ? 'a-terre' : base > tai ? 'test-dex' : 'rien') : 'rien';
    const pret = !montee || touche !== null;
    const bouton = 'flex items-center gap-1 rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent disabled:opacity-40';
    const appliquer = () => {
        if (!cible || net === null || fait) return;
        if (auCheval) { setFait(blesserLeDestrierDu(cible, net)); return; }
        if (net > 0) useCombatStore.getState().applyDamage(net, 'Dégâts', [cible.id]);
        setFait(net > 0 ? `${net} à ${nomDeLaCible} : la blessure est sur sa fiche.` : `${nomDeLaCible} n’a rien : l’armure a tout arrêté.`);
    };
    return (
        <div data-impact-du-tir className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
                {attaques.length > 0 && (
                    <label className="flex items-center gap-1">Arme
                        <select aria-label="Arme du tir" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={arme}
                            onChange={e => { const i = Number(e.target.value); setArme(i); setDegats(attaques[i]?.degats ?? lireLesDegats('', valeursDuTireur)); setLances(null); setFait(null); }}>
                            {attaques.map((a, i) => <option key={a.index} value={i}>{a.arme}{a.degats.libelle ? ` (${a.degats.libelle})` : ''}</option>)}
                            <option value={-1}>Dégâts du personnage</option>
                        </select>
                    </label>
                )}
                <label className="flex items-center gap-1">D6
                    <input aria-label="Dés du tir" type="number" min={0} className="w-14 rounded border border-app-border bg-app-bg px-1 py-0.5 text-center" value={degats.des}
                        onChange={e => { setDegats(d => ({ ...d, des: Math.max(0, Math.trunc(Number(e.target.value)) || 0) })); setLances(null); }} />
                </label>
                <label className="flex items-center gap-1" title="Une cible montée : 1D6, de 1 à 4 le cheval, sur 5 ou 6 le cavalier (p. 152).">
                    <input type="checkbox" aria-label="Cible montée" checked={montee} onChange={e => { setMontee(e.target.checked); setTouche(null); setLances(null); setFait(null); }} />
                    {nomDeLaCible} à cheval
                </label>
                {montee && (
                    <button type="button" className={bouton} data-localiser-le-tir onClick={() => { const d6 = DiceEngine.roll(6); setTouche({ d6, ou: localiserLeProjectile(d6) }); setLances(null); setFait(null); }}>
                        Qui est touché ? (1D6)
                    </button>
                )}
                {touche && <span data-localisation-du-tir className="text-app-muted">{touche.d6} : {touche.ou === 'cheval' ? 'le cheval' : 'le cavalier'}</span>}
                <button type="button" className={bouton} disabled={!pret} data-lancer-les-degats-du-tir
                    onClick={() => { setLances(Array.from({ length: n }, () => DiceEngine.roll(6))); setFait(null); }}>
                    <Crosshair size={11} /> Lancer {n}D6{degats.fixe ? ` + ${degats.fixe}` : ''}{critique ? ' (critique +4D6)' : ''}
                </button>
            </div>
            {base !== null && (
                <p data-calcul-du-tir className="text-app-muted">
                    {base} − {armure} d’armure{auCheval ? ' du cheval (naturelle et portée, table 10.7)' : ' (ni bouclier ni parade contre un tir, p. 152)'} = <span className="font-black text-app-text">{net}</span>.
                    {chute !== 'rien' ? ` ${direLaChute(chute, nomDeLaCible, montee)}` : ''}
                </p>
            )}
            {fait ? <p data-tir-applique className="font-black text-etat-succes">{fait}</p>
                : net !== null && (cible
                    ? <button type="button" onClick={appliquer} data-appliquer-le-tir
                        className="flex items-center gap-1.5 rounded-lg border border-accent/60 px-3 py-1 font-black uppercase tracking-wider text-accent">
                        <Crosshair size={12} /> {auCheval ? `Appliquer ${net} au destrier de ${nomDeLaCible}` : `Appliquer ${net} à ${nomDeLaCible}`}
                    </button>
                    : <p className="text-app-muted">Choisissez la cible dans Combat-OS : {net} à reporter{auCheval ? ' sur son destrier' : ''}.</p>)}
        </div>
    );
};

/** **Se mouvoir en zigzag** (p. 143) : ce que le test de Mouvement fait au tireur et au déplacement. */
export const ZigzagDePendragon: React.FC<{ jet: JetDePendragon }> = ({ jet }) => {
    const textes: Record<TestDePendragon['issue'], string> = {
        critique: 'Le tireur prend −10 à sa compétence ; tout le Mouvement est permis ce tour.',
        succes: 'Le tireur prend −5 à sa compétence ; jusqu’à la moitié du Mouvement ce tour.',
        echec: 'Aucun malus pour le tireur ; jusqu’à la moitié du Mouvement ce tour.',
        'echec-critique': 'Aucun malus pour le tireur, et le personnage trébuche : il perd tout son Mouvement ce tour.',
    };
    return (
        <section data-zigzag-de-pendragon={jet.pendragon.issue} className="mt-3 space-y-1 rounded-lg border border-accent/40 p-2 text-ui-11">
            <p className="font-black uppercase tracking-widest text-app-text">Se mouvoir en zigzag</p>
            <p className="text-app-text">{textes[jet.pendragon.issue]} Au pas seulement ; contre les projectiles seulement (p. 143).</p>
        </section>
    );
};
