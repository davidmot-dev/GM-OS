import React, { useState } from 'react';
import { Swords } from 'lucide-react';
import { useCombatStore } from '../useCombatStore';
import { DiceEngine } from '../../dice/DiceEngine';
import { valeursDuCombattant } from '../ficheDesCombattants';
import type { JetDePendragon } from '../../dice/systemes/pendragon';
import {
    attaquesDePendragon, calculerLeCoup, desALancer, direLaChute, lireLesDegats, protectionDArmure, protectionDuBouclier, resoudreLeTour,
    type Camp, type CoupDuTour, type DegatsDePendragon,
} from '../logic/tourDePendragon';
import { calculerLaPercussion, degatsDeRixe, direLaPercussion } from '../logic/rixeDePendragon';
import { SaisieDePendragon } from './SaisieDePendragon';
import { ChuteControleeDePendragon, HarponnageDePendragon } from './MontureDePendragon';
import { coupALaMonture, degatsNormauxDuCheval, rappelDuChevalQuiTombe } from '../logic/montureDePendragon';
import { lireLeDestrier } from '../logic/destrierDePendragon';
import { lireLeCheval, montureDuJour } from '../logic/ecurieDePendragon';
import { blesserLeDestrierDu } from '../destrierDuCombattant';

/** Un entier lu sur la fiche, `null` quand le champ est vide. */
const entierLu = (v: unknown): number | null => {
    if (v === undefined || v === null || String(v).trim() === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? Math.trunc(n) : null;
};

/**
 * **Le tour de combat de Pendragon** — C2, 02/12/2026, à la demande de David (« fais C1 puis C2 puis
 * C3 »). Sous un test opposé à un adversaire : la table 7.1 dit qui frappe qui (p. 132-133) — le
 * défenseur aussi peut gagner —, puis chaque coup se lance (Dégâts en d6, +4D6 sur un critique),
 * la Chute du perdant se vérifie sur sa TAI, son armure se retire, son bouclier ou sa parade sur un
 * succès partiel (p. 134). « Appliquer » passe par `applyDamage`, donc par la porte des blessures de
 * C1 (`blessuresDePendragon.ts`) : la blessure dans sa case, majeure, Inconscience, Affaibli.
 *
 * Les deux camps sont des combattants de Combat-OS : celui qui lance (`personnageId`) et son
 * adversaire (`adversaireId`, ou choisi ici). Un camp absent du plateau garde son coup à reporter.
 */
export const TourDeCombatDePendragon: React.FC<{
    jet: JetDePendragon;
    /** Le combattant qui a lancé ; absent, on le cherche par le personnage de la fiche. */
    personnageId?: string;
    personnagePersonnageId?: string;
    nomDuPersonnage?: string;
    valeursDuPersonnage: Record<string, unknown>;
    adversaireId?: string;
}> = ({ jet, personnageId, personnagePersonnageId, nomDuPersonnage, valeursDuPersonnage, adversaireId }) => {
    const combattants = useCombatStore(s => s.combatants);
    const lanceur = combattants.find(c => c.id === personnageId)
        ?? (personnagePersonnageId ? combattants.find(c => c.sourcePlayerId === personnagePersonnageId) : undefined);
    const [choisi, setChoisi] = useState(adversaireId ?? '');
    const adverse = combattants.find(c => c.id === (adversaireId ?? choisi));
    const opp = jet.pendragon.opposition;
    if (!opp?.adverse) return null;
    const noms: Record<Camp, string> = { personnage: lanceur?.name ?? nomDuPersonnage ?? 'Le personnage', adversaire: adverse?.name ?? 'L’adversaire' };
    // Actions de combat (02/12/2026, p. 137-143) : déclarées à « Préparer », retenues par le jet.
    const tour = resoudreLeTour(jet.pendragon, opp.adverse, noms, opp.actions ?? { personnage: 'attaquer', adversaire: 'attaquer' },
        opp.lanceADeuxMains ? { personnage: true } : {});
    const valeurs: Record<Camp, Record<string, unknown>> = {
        personnage: lanceur ? { ...valeursDuCombattant(lanceur), ...valeursDuPersonnage } : valeursDuPersonnage,
        adversaire: adverse ? valeursDuCombattant(adverse) : {},
    };
    const ids: Record<Camp, string | undefined> = { personnage: lanceur?.id, adversaire: adverse?.id };
    const candidats = combattants.filter(c => c.id !== lanceur?.id && (!personnagePersonnageId || c.sourcePlayerId !== personnagePersonnageId));

    return (
        <section data-tour-de-pendragon={tour.issue} className="mt-3 space-y-2 rounded-lg border border-accent/40 p-2 text-ui-11">
            <p className="font-black uppercase tracking-widest text-app-text">Tour de combat (table 7.1)</p>
            {!adversaireId && (
                <label className="flex items-center gap-1">Adversaire
                    <select aria-label="Adversaire du tour" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={choisi}
                        onChange={e => setChoisi(e.target.value)}>
                        <option value="">— choisir dans Combat-OS —</option>
                        {candidats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </label>
            )}
            <p data-issue-du-tour className="text-app-text">{tour.texte}</p>
            {tour.suites.map(suite => <p key={suite} data-suite-du-tour className="text-app-muted">{suite}</p>)}
            {tour.coups.map(coup => (
                <CoupDePendragon key={`${coup.frappeur}-${ids.adversaire ?? ''}`} coup={coup} noms={noms} valeurs={valeurs} ids={ids}
                    cibleMontee={!!opp.montures?.[coup.cible]} />
            ))}
            {tour.harponnages.map(h => (
                <HarponnageDePendragon key={`harpon-${h.auteur}-${ids.adversaire ?? ''}`} auteur={noms[h.auteur]} cible={noms[h.cible]}
                    forDuHarponneur={entierLu(valeurs[h.auteur].attributes_strength)} cibleId={ids[h.cible]} cibleMontee={!!opp.montures?.[h.cible]} />
            ))}
            {tour.saisies.map(saisie => (
                <SaisieDePendragon key={`${saisie.genre}-${saisie.auteur}-${ids.adversaire ?? ''}`} saisie={saisie} noms={noms} valeurs={valeurs} ids={ids} />
            ))}
        </section>
    );
};

const CoupDePendragon: React.FC<{
    coup: CoupDuTour;
    noms: Record<Camp, string>;
    valeurs: Record<Camp, Record<string, unknown>>;
    ids: Record<Camp, string | undefined>;
    /** La cible était déclarée à cheval : sa chute est une Chute contrôlée (table 7.4, p. 150). */
    cibleMontee?: boolean;
}> = ({ coup, noms, valeurs, ids, cibleMontee = false }) => {
    const deLui = valeurs[coup.frappeur];
    const deLaCible = valeurs[coup.cible];
    const attaques = attaquesDePendragon(deLui);
    /*
      Charge montée (p. 140) : à la lance couchée, les dégâts de charge du destrier ; avec une autre arme,
      ses dégâts +1D6. Le premier choix proposé est la lance couchée.
    */
    const chargeDuDestrier = lireLesDegats('Charge du cheval', deLui);
    const avecLaCharge = (d: DegatsDePendragon): DegatsDePendragon => (coup.charge ? { ...d, des: d.des + 1 } : d);
    /*
      La rixe (02/12/2026, p. 145-146) : à mains nues, les dégâts de Rixe (choix -3) ; en percutant, les
      Dégâts du personnage, qui jugent la chute.
    */
    const mainsNues = lireLesDegats('Rixe', deLui);
    // Piétiner (02/12/2026, « passe aux chevaux » ; p. 141) : les dégâts normaux du cheval (choix -4).
    const sabots = degatsNormauxDuCheval(deLui);
    /*
      Planter sa lance contre une charge (02/12/2026, p. 142) : les dégâts du chargeur, pas les siens — la
      charge de sa monture (-5), ses dégâts +1D6 (-6) ou ses dégâts (-7) — et +2D6 à deux mains.
    */
    const aDeuxMains = (d: DegatsDePendragon): DegatsDePendragon => (coup.deuxMains ? { ...d, des: d.des + 2 } : d);
    const degatsPlantes: Record<number, DegatsDePendragon> = {
        [-5]: aDeuxMains(lireLesDegats('Charge du cheval', deLaCible)),
        [-6]: aDeuxMains({ ...lireLesDegats('', deLaCible), des: lireLesDegats('', deLaCible).des + 1 }),
        [-7]: aDeuxMains(lireLesDegats('', deLaCible)),
    };
    const montureDuChargeur = lireLeCheval(deLaCible, montureDuJour(deLaCible));
    const chargeurMonte = (montureDuChargeur.degatsCharge ?? 0) > 0;
    const parDefaut: DegatsDePendragon = coup.plantee ? degatsPlantes[chargeurMonte ? -5 : -6]!
        : coup.charge ? chargeDuDestrier : coup.rixe === 'mainsNues' ? mainsNues : coup.cheval ? sabots
        : coup.rixe === 'percuter' ? lireLesDegats('', deLui) : attaques[0]?.degats ?? lireLesDegats('', deLui);
    const [degats, setDegats] = useState<DegatsDePendragon>(parDefaut);
    const [armeChoisie, setArmeChoisie] = useState(coup.plantee ? (chargeurMonte ? -5 : -6)
        : coup.charge ? -2 : coup.rixe === 'mainsNues' ? -3 : coup.cheval ? -4 : coup.rixe === 'percuter' ? -1 : attaques[0] ? 0 : -1);
    // La lance plantée touche le cavalier ou sa monture ; le cheval tué, le reste passe au cavalier (p. 142).
    const [viseMonture, setViseMonture] = useState(false);
    const [armureDuCheval, setArmureDuCheval] = useState(montureDuChargeur.armure);
    // Ses points de vie restants, d'après le suivi du destrier (02/12/2026, p. 181).
    const [pvDuCheval, setPvDuCheval] = useState(() => { const e = lireLeDestrier(deLaCible); return e.pv !== null ? Math.max(0, e.pv - e.perdus) : 0; });
    const [chevalBlesse, setChevalBlesse] = useState<string | null>(null);
    // Retenir ses coups (p. 142) : le plat de la lame (moitié des dégâts), ou des dés en moins.
    const [retenue, setRetenue] = useState<'moitie' | number>('moitie');
    // La gifle : la moitié des dégâts de Rixe (p. 145).
    const [gifle, setGifle] = useState(false);
    // À mains nues, le critique fait +2D6 ; avec une dague ou une arme de rixe, +4D6 comme une attaque (p. 145).
    const desEnPlus = coup.rixe === 'mainsNues' && coup.critique && armeChoisie >= 0 ? 4 : coup.desEnPlus;
    const paradeDeLaCible = attaquesDePendragon(deLaCible)[0]?.parade ?? 0;
    const [armure, setArmure] = useState(protectionDArmure(deLaCible));
    const [bouclier, setBouclier] = useState(coup.bouclierOuParade ? (protectionDuBouclier(deLaCible.armour_shield) || paradeDeLaCible) : 0);
    const [lances, setLances] = useState<number[] | null>(null);
    const [fait, setFait] = useState<string | null>(null);
    const tai = Number(deLaCible.attributes_size);
    const taiLue = Number.isFinite(tai) && String(deLaCible.attributes_size ?? '').trim() !== '' ? tai : null;
    const percussion = lances && coup.rixe === 'percuter'
        ? calculerLaPercussion({ lances, fixe: degats.fixe, tai: taiLue, rixe: degatsDeRixe(deLui), armure, bouclier }) : null;
    const detail = lances ? calculerLeCoup({
        degats, critique: coup.critique, lances, tai: taiLue, armure, bouclier,
        moitie: (!!coup.retenu && retenue === 'moitie') || (coup.rixe === 'mainsNues' && armeChoisie === -3 && gifle),
    }) : null;
    const aLaMonture = detail && coup.plantee && viseMonture
        ? coupALaMonture({ base: detail.base, armureCheval: armureDuCheval, pvCheval: pvDuCheval, armureCavalier: armure }) : null;
    const net = percussion ? percussion.net : aLaMonture ? aLaMonture.netCavalier : detail?.net ?? 0;
    const n = Math.max(0, desALancer(degats, { desEnPlus }) - (coup.retenu && typeof retenue === 'number' ? retenue : 0));
    const cibleId = ids[coup.cible];

    const choisirLArme = (i: number) => {
        setArmeChoisie(i);
        const a = attaques[i];
        setDegats(degatsPlantes[i] ?? (i === -2 ? chargeDuDestrier : i === -3 ? mainsNues : i === -4 ? sabots : avecLaCharge(a ? a.degats : lireLesDegats('', deLui))));
        setLances(null); setFait(null);
    };
    const appliquer = () => {
        if (!detail || !cibleId || fait) return;
        if (net > 0) useCombatStore.getState().applyDamage(net, 'Dégâts', [cibleId]);
        setFait(net > 0 ? `${net} à ${noms[coup.cible]} : la blessure est sur sa fiche.` : `${noms[coup.cible]} n’a rien : la protection a tout arrêté.`);
    };
    const champ = 'w-14 rounded border border-app-border bg-app-bg px-1 py-0.5 text-center';
    const bouton = 'flex items-center gap-1 rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent disabled:opacity-40';
    const entier = (v: string) => Math.max(0, Math.trunc(Number(v)) || 0);

    return (
        <div data-coup-de-pendragon={coup.frappeur} className="space-y-1.5 rounded border border-app-border/40 p-2">
            <p className="font-black text-app-text">{noms[coup.frappeur]} frappe {noms[coup.cible]}
                {coup.rixe === 'mainsNues' ? ' à mains nues' : coup.rixe === 'percuter' ? ' en le percutant' : coup.cheval ? ' sous les sabots de son cheval'
                    : coup.plantee ? ` de sa lance plantée${coup.deuxMains ? ', à deux mains (+2D6)' : ''}` : ''}
                {desEnPlus ? ` — +${desEnPlus}D6${coup.critique ? ' (critique)' : ''}${!coup.rixe && (desEnPlus === 2 || desEnPlus === 6) ? ', à outrance' : ''}` : ''}</p>
            {coup.rixe === 'percuter' && (
                <p className="text-app-muted">Les dégâts lancés jugent la chute sur la TAI ; la blessure ne vaut que les dégâts de Rixe ({degatsDeRixe(deLui)}), armure retirée (p. 146).</p>
            )}
            <div className="flex flex-wrap items-center gap-3">
                {coup.rixe === 'mainsNues' && armeChoisie === -3 && (
                    <label className="flex items-center gap-1" title="Un coup de poing inflige les dégâts de Rixe, une gifle leur moitié (p. 145).">Coup
                        <select aria-label="Coup à mains nues" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={gifle ? 'gifle' : 'poing'}
                            onChange={e => { setGifle(e.target.value === 'gifle'); setLances(null); }}>
                            <option value="poing">Coup de poing</option>
                            <option value="gifle">Gifle (moitié)</option>
                        </select>
                    </label>
                )}
                {coup.retenu && (
                    <label className="flex items-center gap-1" title="Déclaré avec l’action : le plat de la lame (moitié des dégâts ; l’adversaire perd 1 point d’Honneur si tous les coups l’étaient) ou des dés en moins (p. 142).">Retenir
                        <select aria-label="Coup retenu" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={String(retenue)}
                            onChange={e => { setRetenue(e.target.value === 'moitie' ? 'moitie' : Number(e.target.value)); setLances(null); }}>
                            <option value="moitie">Plat de la lame (moitié)</option>
                            {[1, 2, 3, 4, 5, 6].map(k => <option key={k} value={k}>{k} dé{k > 1 ? 's' : ''} en moins</option>)}
                        </select>
                    </label>
                )}
                {coup.plantee && (
                    <label className="flex items-center gap-1" title="On lance les dégâts du chargeur ou de sa monture, pas les siens (p. 142).">Dégâts de {noms[coup.cible]}
                        <select aria-label="Dégâts du chargeur" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={armeChoisie}
                            onChange={e => choisirLArme(Number(e.target.value))}>
                            <option value={-5}>Charge de sa monture</option>
                            <option value={-6}>Ses dégâts +1D6</option>
                            <option value={-7}>Ses dégâts</option>
                        </select>
                    </label>
                )}
                {coup.plantee && (
                    <label className="flex items-center gap-1" title="La lance touche le chargeur ou sa monture (p. 142).">Vise
                        <select aria-label="Cible de la lance" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={viseMonture ? 'monture' : 'cavalier'}
                            onChange={e => { setViseMonture(e.target.value === 'monture'); setFait(null); }}>
                            <option value="cavalier">Le cavalier</option>
                            <option value="monture">Sa monture</option>
                        </select>
                    </label>
                )}
                {coup.plantee && viseMonture && (
                    <>
                        <label className="flex items-center gap-1">Armure du cheval
                            <input aria-label="Armure du cheval" type="number" min={0} className={champ} value={armureDuCheval}
                                onChange={e => setArmureDuCheval(entier(e.target.value))} />
                        </label>
                        <label className="flex items-center gap-1" title="Ses points de vie restants ; ses pertes ne sont pas suivies d’un tour à l’autre.">Points de vie du cheval
                            <input aria-label="Points de vie du cheval" type="number" min={0} className={champ} value={pvDuCheval}
                                onChange={e => setPvDuCheval(entier(e.target.value))} />
                        </label>
                    </>
                )}
                {(attaques.length > 0 || coup.charge || coup.rixe === 'mainsNues' || coup.cheval) && coup.rixe !== 'percuter' && !coup.plantee && (
                    <label className="flex items-center gap-1">Arme
                        <select aria-label={`Arme de ${noms[coup.frappeur]}`} className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={armeChoisie}
                            onChange={e => choisirLArme(Number(e.target.value))}>
                            {coup.charge && <option value={-2}>Charge du destrier (lance couchée)</option>}
                            {coup.rixe === 'mainsNues' && <option value={-3}>Mains nues (dégâts de Rixe)</option>}
                            {coup.cheval && <option value={-4}>Dégâts normaux du cheval (table 10.2)</option>}
                            {attaques.map((a, i) => <option key={a.index} value={i}>{a.arme}{a.degats.libelle ? ` (${a.degats.libelle})` : ''}{coup.charge ? ' +1D6' : ''}</option>)}
                            <option value={-1}>Dégâts du personnage</option>
                        </select>
                    </label>
                )}
                <label className="flex items-center gap-1" title="Les Dégâts du personnage en d6 ; « Rixe » : un nombre fixe (p. 33, table 8.1).">D6
                    <input aria-label="Dés de dégâts" type="number" min={0} className={champ} value={degats.des}
                        onChange={e => { setDegats(d => ({ ...d, des: entier(e.target.value) })); setLances(null); }} />
                </label>
                <label className="flex items-center gap-1">+
                    <input aria-label="Dégâts fixes" type="number" min={0} className={champ} value={degats.fixe}
                        onChange={e => { setDegats(d => ({ ...d, fixe: entier(e.target.value) })); setLances(null); }} />
                </label>
                <label className="flex items-center gap-1" title="La protection totale d’armure de la cible (p. 134).">Armure de {noms[coup.cible]}
                    <input aria-label="Armure de la cible" type="number" min={0} className={champ} value={armure}
                        onChange={e => setArmure(entier(e.target.value))} />
                </label>
                {coup.bouclierOuParade && (
                    <label className="flex items-center gap-1" title="Succès partiel : bouclier (petit 4, moyen ou grand 6) ou parade de l’arme (épée +3), jamais les deux (p. 134, 162, 176).">Bouclier ou parade
                        <input aria-label="Bouclier ou parade de la cible" type="number" min={0} className={champ} value={bouclier}
                            onChange={e => setBouclier(entier(e.target.value))} />
                    </label>
                )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={bouton} data-lancer-les-degats-pendragon
                    onClick={() => { setLances(Array.from({ length: n }, () => DiceEngine.roll(6))); setFait(null); }}>
                    <Swords size={11} /> Lancer {n}D6{degats.fixe ? ` + ${degats.fixe}` : ''}
                </button>
                {lances && <span className="text-app-muted">Dés : {lances.join(', ') || '—'}</span>}
            </div>
            {aLaMonture ? (
                <p data-calcul-pendragon className="text-app-muted">
                    {detail!.base} de base − {armureDuCheval} d’armure du cheval = {aLaMonture.netCheval} au cheval
                    {aLaMonture.tue
                        ? ` : tué (${pvDuCheval} points de vie) ; ${aLaMonture.surplus} passent à ${noms[coup.cible]} − ${armure} d’armure = `
                        : ` (${pvDuCheval} points de vie) ; rien ne passe à ${noms[coup.cible]} = `}
                    <span className="font-black text-app-text">{aLaMonture.netCavalier}</span>.
                </p>
            ) : null}
            {aLaMonture && aLaMonture.netCheval > 0 && (chevalBlesse
                ? <p data-destrier-blesse className="text-app-text">{chevalBlesse}</p>
                : cibleId && (
                    <button type="button" className={bouton} data-blesser-le-destrier-plante
                        onClick={() => { const c = useCombatStore.getState().combatants.find(x => x.id === cibleId); if (c) setChevalBlesse(blesserLeDestrierDu(c, Math.min(aLaMonture.netCheval, pvDuCheval || aLaMonture.netCheval))); }}>
                        Noter {Math.min(aLaMonture.netCheval, pvDuCheval || aLaMonture.netCheval)} au destrier de {noms[coup.cible]}
                    </button>
                ))}
            {aLaMonture ? null : percussion ? (
                <p data-calcul-pendragon className="text-app-muted">
                    {percussion.total} lancés : {direLaPercussion(percussion.chute, noms[coup.frappeur], noms[coup.cible])} Blessure : {percussion.rixe} de Rixe − {percussion.armure} d’armure{coup.bouclierOuParade ? ` − ${percussion.bouclier} de bouclier ou parade` : ''} = <span className="font-black text-app-text">{percussion.net}</span>.
                </p>
            ) : detail && (
                <p data-calcul-pendragon className="text-app-muted">
                    {detail.base} de base − {detail.armure} d’armure{coup.bouclierOuParade ? ` − ${detail.bouclier} de bouclier ou parade` : ''} = <span className="font-black text-app-text">{detail.net}</span>.
                    {detail.chute !== 'rien' ? ` ${direLaChute(detail.chute, noms[coup.cible], cibleMontee)}` : ''}
                    {cibleMontee && rappelDuChevalQuiTombe(detail.base, deLaCible) ? ` ${rappelDuChevalQuiTombe(detail.base, deLaCible)}` : ''}
                </p>
            )}
            {coup.cheval && (
                <p className="text-app-muted">Les dégâts normaux du cheval se déduisent de ses dégâts de charge par la table 10.2 (destrier 3D6) ; à corriger au besoin (p. 141, 183).</p>
            )}
            {detail && !percussion && !aLaMonture && cibleMontee && detail.chute !== 'rien' && (
                <ChuteControleeDePendragon key={lances?.join('-')} nom={noms[coup.cible]} cibleId={cibleId}
                    equitation={entierLu(deLaCible.skills_horsemanship_value)}
                    {...(detail.chute === 'test-dex' ? { condition: `si sa DEX${entierLu(deLaCible.attributes_dexterity) !== null ? ` (${entierLu(deLaCible.attributes_dexterity)})` : ''} échoue` } : {})} />
            )}
            {fait ? <p data-coup-applique className="font-black text-etat-succes">{fait}</p>
                : detail && (cibleId
                    ? <button type="button" onClick={appliquer} data-appliquer-pendragon
                        className="flex items-center gap-1.5 rounded-lg border border-accent/60 px-3 py-1 font-black uppercase tracking-wider text-accent">
                        <Swords size={12} /> Appliquer {net} à {noms[coup.cible]}
                    </button>
                    : <p className="text-app-muted">{noms[coup.cible]} n’est pas dans Combat-OS : {net} à reporter sur sa fiche.</p>)}
        </div>
    );
};
