import React, { useState } from 'react';
import { Dices, Sun } from 'lucide-react';
import { useCombatStore } from '../useCombatStore';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useCombatSpirituelStore, pairesAuPlateau, peutSeResoudre, vulnerablesAuPlateau, type PaireSpirituelle } from '../useCombatSpirituelStore';
import {
    apprendreUnSort, danseSpirituelle, faireParaitreUnEsprit, lireLaCote, resoudreLaPaire, sortsDeLEsprit,
    type CompteRendu, type CoteLue,
    cloreLeCombatSpirituel, defaireLaPaire, laisserInconscient, posseder,
} from '../combatSpirituel';
import { competenceSuggeree, type RegleDuCombatSpirituel } from '../logic/espritDeRuneQuest';
import { valeursDuCombattant } from '../ficheDesCombattants';
import { valeurDuChamp } from '../logic/SanteDuCombattant';
import { LIBELLES_DES_STATUTS, ajouterUnSort, lireLesSorts, type StatutChamanique } from '../../dice/systemes/combatSpirituelDeRuneQuest';
import type { EspritVaincu } from '../useCombatSpirituelStore';
import { DiceEngine } from '../../dice/DiceEngine';
import { Etiquette, Jauge, Separateur } from '../../../components/socle';
import type { Combatant } from '../types';
import type { EspritDuLivre } from '../../../types/drivers';
import {
    DIT_DU_DEDUIT, groupesDeVariantes, profilDeLEsprit, saisieALaMoyenne, tirerLEsprit, type ChoixDesVariantes,
} from '../logic/espritsDuLivre';
import type { SaisieDEsprit } from '../logic/espritDeRuneQuest';

/**
 * **Le combat spirituel de RuneQuest** — 04/12/2026, registre § 315, T6
 * (`combat.combatSpirituel`, pilote 2.4.0). Dessiné dans Stitch, version colorée choisie par
 * David (`stitch/runequest-combat-spirituel/vignette-stitch-coloree.png`).
 *
 * Les couleurs sont celles **du thème actif**, chacune avec un sens, jamais en dur : le
 * bandeau prend le cadre du thème (`--app-frame-*`, vert-de-gris et bronze pour RuneQuest),
 * l'esprit et les PM l'état « info » (lapis), l'incarné et le gagnant « succès » (jade),
 * l'annonce et le round déjà joué « alerte » (ocre), le 0 PM « danger » (mûre), les actions
 * l'accent (cinabre).
 *
 * Le panneau ne fait qu'afficher et appeler : la résolution, l'écriture des PM et des PV, le
 * journal passent par `combatSpirituel.ts`.
 */
const champ = 'min-w-0 w-full rounded-sm border border-app-border bg-app-bg px-1.5 py-0.5 text-ui-11 text-app-text';
const chiffres = 'font-mono tabular-nums';
const STATUTS = Object.keys(LIBELLES_DES_STATUTS) as StatutChamanique[];

const entier = (v: string): number | undefined => {
    if (v.trim() === '') return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? Math.trunc(n) : undefined;
};

/** Le D100 saisi : « 00 » (ou 0) vaut 100 ; vide, GM-OS le lancera. */
const lireLeD100 = (v: string): number | undefined => {
    const n = entier(v);
    return n === 0 ? 100 : n;
};

/** 3D6, 3D6+6 : l'esprit ordinaire de la p. 365. */
const troisD6 = () => DiceEngine.roll(6) + DiceEngine.roll(6) + DiceEngine.roll(6);

// ---- Faire paraître un esprit --------------------------------------------------------------

const FaireParaitre: React.FC<{ incarnes: Combatant[]; avecSorts: boolean; livre?: readonly EspritDuLivre[] }> = ({ incarnes, avecSorts, livre = [] }) => {
    const [ouvert, setOuvert] = useState(false);
    // § 325, pilote 2.7.0 : l'esprit du Bestiaire choisi, ses variantes, le dernier tirage.
    const [espritId, setEspritId] = useState('');
    const [choix, setChoix] = useState<ChoixDesVariantes>({});
    const [tirage, setTirage] = useState<string | null>(null);
    const [nom, setNom] = useState('');
    const [pou, setPou] = useState('');
    const [cha, setCha] = useState('');
    const [competence, setCompetence] = useState('');
    const [sorts, setSorts] = useState('');
    const [contre, setContre] = useState('');
    const [message, setMessage] = useState<string | null>(null);
    const pouLu = entier(pou);
    const suggestion = pouLu !== undefined ? competenceSuggeree(pouLu) : undefined;

    const paraitre = () => {
        const r = faireParaitreUnEsprit(
            { nom, pou: pouLu ?? NaN, cha: entier(cha) ?? NaN, competence: entier(competence) ?? suggestion ?? NaN, ...(avecSorts ? { sorts } : {}) },
            contre || undefined,
        );
        if (!r.ok) { setMessage(r.raison); return; }
        setMessage(r.raison ?? null);
        setNom(''); setPou(''); setCha(''); setCompetence(''); setSorts(''); setContre('');
        setEspritId(''); setChoix({}); setTirage(null);
        if (!r.raison) setOuvert(false);
    };
    const ordinaire = () => { setPou(String(troisD6() + 6)); setCha(String(troisD6())); };

    // ---- Les esprits du livre (§ 325) : la moyenne au choix, « Tirer les dés » ensuite ----
    const esprit = livre.find(e => e.id === espritId);
    const profil = esprit ? profilDeLEsprit(esprit, choix) : undefined;
    const remplir = (x: Partial<SaisieDEsprit>, e: EspritDuLivre, c: ChoixDesVariantes) => {
        setNom(x.nom ?? '');
        setPou(x.pou !== undefined ? String(x.pou) : '');
        setCha(x.cha !== undefined ? String(x.cha) : '');
        // « POU × 5 » : le champ reste vide, la suggestion suit le POU (comme à la main).
        setCompetence(profilDeLEsprit(e, c).competence === 'pou×5' || x.competence === undefined ? '' : String(x.competence));
        setSorts(x.sorts ?? '');
    };
    const choisirLEsprit = (id: string) => {
        setEspritId(id); setChoix({}); setTirage(null); setMessage(null);
        const e = livre.find(x => x.id === id);
        if (e) remplir(saisieALaMoyenne(profilDeLEsprit(e, {})), e, {});
    };
    const choisirLaVariante = (groupe: string, nomDeLaVariante: string) => {
        if (!esprit) return;
        const { [groupe]: _ancienne, ...reste } = choix;
        const suivant = nomDeLaVariante ? { ...reste, [groupe]: nomDeLaVariante } : reste;
        setChoix(suivant); setTirage(null);
        remplir(saisieALaMoyenne(profilDeLEsprit(esprit, suivant)), esprit, suivant);
    };
    const tirer = () => {
        if (!esprit) return;
        const t = tirerLEsprit(esprit, choix, faces => DiceEngine.roll(faces));
        setChoix(t.choix);
        remplir(t.saisie, esprit, t.choix);
        setTirage(t.detail);
    };

    return (
        <div className="space-y-2">
            <button type="button" aria-expanded={ouvert} onClick={() => setOuvert(o => !o)}
                className="w-full rounded-sm border border-accent px-2 py-1 text-ui-11 font-bold text-accent hover:bg-accent/10">
                Faire paraître un esprit
            </button>
            {ouvert && (
                <div className="space-y-1.5 rounded-sm border border-app-border bg-app-surface-2 p-2">
                    {livre.length > 0 && (
                        <div className="space-y-1.5 border-b border-app-border pb-1.5">
                            <label className="block text-ui-10 font-bold text-app-muted">Esprit du livre
                                <select aria-label="Esprit du livre" value={espritId} onChange={e => choisirLEsprit(e.target.value)} className={champ}>
                                    <option value="">— saisi à la main —</option>
                                    {livre.map(e => <option key={e.id} value={e.id}>{e.nom} (p. {e.page})</option>)}
                                </select>
                            </label>
                            {esprit && groupesDeVariantes(esprit).map(g => (
                                <label key={g.groupe} className="block text-ui-10 font-bold text-app-muted">{g.groupe}
                                    <select aria-label={`${g.groupe} de l’esprit`} value={choix[g.groupe] ?? ''}
                                        onChange={e => choisirLaVariante(g.groupe, e.target.value)} className={champ}>
                                        <option value="">{g.auHasard ? '— au hasard (D100) —' : '— choisir —'}</option>
                                        {g.variantes.map(v => <option key={v.nom} value={v.nom}>{v.nom}</option>)}
                                    </select>
                                </label>
                            ))}
                            {profil && (
                                <div data-aptitudes-de-l-esprit className="space-y-0.5 text-ui-10 text-app-muted">
                                    <p><span className="font-bold">Bestiaire de Glorantha, p. {profil.page}</span>
                                        {profil.int ? <> · INT {profil.int.formule} ({profil.int.moyenne})</> : null}
                                        {profil.pou ? <> · POU {profil.pou.formule}</> : null}
                                        {profil.cha ? <> · CHA {profil.cha.formule}</> : null}</p>
                                    {profil.aptitudes.map(a => <p key={a}>{a}</p>)}
                                    {profil.deduit.map(d => <p key={d} className="text-etat-alerte">{DIT_DU_DEDUIT[d]}</p>)}
                                </div>
                            )}
                            {esprit && (
                                <button type="button" onClick={tirer}
                                    title="Lance les formules du livre pour le POU et le CHA ; une ligne « au hasard » se tire d’abord au D100 (p. 165)."
                                    className="flex items-center gap-1 text-ui-10 font-bold text-accent hover:underline">
                                    <Dices size={11} /> Tirer les dés
                                </button>
                            )}
                            {tirage && <p role="status" data-tirage-de-l-esprit className="text-ui-10 text-app-muted tabular-nums">{tirage}</p>}
                        </div>
                    )}
                    <label className="block text-ui-10 font-bold text-app-muted">Nom
                        <input aria-label="Nom de l’esprit" value={nom} onChange={e => setNom(e.target.value)} placeholder="Esprit" className={champ} />
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                        <label className="block text-ui-10 font-bold text-app-muted">POU
                            <input aria-label="POU de l’esprit" type="number" min={1} value={pou} onChange={e => setPou(e.target.value)} className={`${champ} ${chiffres}`} />
                        </label>
                        <label className="block text-ui-10 font-bold text-app-muted">CHA
                            <input aria-label="CHA de l’esprit" type="number" min={1} value={cha} onChange={e => setCha(e.target.value)} className={`${champ} ${chiffres}`} />
                        </label>
                    </div>
                    <button type="button" onClick={ordinaire} title="POU 3D6+6, CHA 3D6 : les esprits habituellement prêts à l’affrontement (p. 365)."
                        className="flex items-center gap-1 text-ui-10 font-bold text-app-muted hover:text-accent">
                        <Dices size={11} /> Esprit ordinaire (p. 365)
                    </button>
                    <label className="block text-ui-10 font-bold text-app-muted">Combat spirituel %
                        <input aria-label="Combat spirituel de l’esprit" type="number" min={0} value={competence} onChange={e => setCompetence(e.target.value)}
                            placeholder={suggestion !== undefined ? `${suggestion} = POU×5` : 'POU×5'}
                            title="Le livre donne la compétence par espèce (Bestiaire) ; POU×5 est la suggestion des éditions précédentes (p. 366)."
                            className={`${champ} ${chiffres}`} />
                    </label>
                    {/* § 316, pilote 2.5.0 : les sorts restent sur la fiche de plateau de l'esprit, pour son vainqueur. */}
                    {avecSorts && (
                        <label className="block text-ui-10 font-bold text-app-muted">Sorts (magie spirituelle)
                            <textarea aria-label="Sorts de l’esprit" rows={2} value={sorts} onChange={e => setSorts(e.target.value)}
                                placeholder="Soins 2, Démoralisation" className={`${champ} resize-y`} />
                            <span className="block font-normal">séparés par des virgules ; son vainqueur en apprendra un (p. 368)</span>
                        </label>
                    )}
                    <label className="block text-ui-10 font-bold text-app-muted">Contre
                        <select aria-label="Engager l’esprit contre" value={contre} onChange={e => setContre(e.target.value)} className={champ}>
                            <option value="">— personne pour l’instant —</option>
                            {incarnes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </label>
                    {message && <p role="status" className="text-ui-10 text-etat-alerte">{message}</p>}
                    <button type="button" onClick={paraitre}
                        className="w-full rounded-sm bg-accent px-2 py-1 text-ui-11 font-bold text-app-on-accent hover:opacity-90">
                        Paraître
                    </button>
                </div>
            )}
        </div>
    );
};

// ---- Engager ------------------------------------------------------------------------------

const Engager: React.FC<{ esprits: Combatant[]; autres: Combatant[]; round: number }> = ({ esprits, autres, round }) => {
    const [esprit, setEsprit] = useState('');
    const [cible, setCible] = useState('');
    const [message, setMessage] = useState<string | null>(null);
    const e = esprit || esprits[0]?.id || '';
    const candidats = autres.filter(c => c.id !== e);
    const c = cible && candidats.some(x => x.id === cible) ? cible : candidats[0]?.id ?? '';
    if (esprits.length === 0 || candidats.length === 0) return null;
    const engager = () => {
        const r = useCombatSpirituelStore.getState().engager(e, c, round);
        setMessage(r.ok ? null : r.raison);
    };
    return (
        <div className="space-y-1">
            {/* Empilées : côte à côte, à ~215 px, chaque liste coupait le nom (« Ombre du tum… »). */}
            <div className="space-y-0.5">
                <select aria-label="Esprit qui engage" value={e} onChange={ev => setEsprit(ev.target.value)} className={champ}>
                    {esprits.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
                <p aria-hidden className="text-center text-ui-10 text-app-muted">contre</p>
                <select aria-label="Cible de l’esprit" value={c} onChange={ev => setCible(ev.target.value)} className={champ}>
                    {candidats.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
            </div>
            <button type="button" onClick={engager} title="Seul un être désincarné engage le combat spirituel (p. 366)."
                className="w-full rounded-sm border border-accent/60 px-2 py-0.5 text-ui-10 font-bold text-accent hover:bg-accent/10">
                Engager
            </button>
            {message && <p role="status" className="text-ui-10 text-etat-alerte">{message}</p>}
        </div>
    );
};

// ---- Une colonne de la paire ----------------------------------------------------------------

const Colonne: React.FC<{ cote: CoteLue }> = ({ cote }) => {
    const { definirStatut, definirArmure } = useCombatSpirituelStore();
    const c = cote.combattant;
    const max = cote.pmMax ?? cote.pm;
    return (
        <div data-cote={c.desincarne ? 'esprit' : 'incarne'}
            className={`min-w-0 space-y-1 border-l-2 bg-app-bg/40 py-1 pl-1.5 pr-1 text-ui-10 ${c.desincarne ? 'border-etat-info' : 'border-etat-succes'}`}>
            <Etiquette ton={c.desincarne ? 'info' : 'succes'} className="!px-1 !text-ui-10">{c.desincarne ? 'Esprit' : 'Incarné'}</Etiquette>
            {/* À ~215 px (la colonne de Combat-OS), un nom coupé ne se lit plus : il passe à la ligne. */}
            <p className="break-words font-bold leading-tight text-app-text">{c.name}</p>
            <p className="flex justify-between text-app-muted">CS
                <span className={`${chiffres} font-bold ${cote.enMoitie ? 'text-etat-alerte' : 'text-app-text'}`}
                    title={cote.enMoitie ? `Réduite de moitié (échec critique 76-79, p. 370) : ${cote.competence} % sur la fiche.` : undefined}>
                    {cote.chances} %
                </span>
            </p>
            <p className="flex justify-between text-app-muted">PM
                <span data-pm className={`${chiffres} font-bold text-etat-info`}>{cote.pm ?? '—'}{max !== undefined ? `/${max}` : ''}</span>
            </p>
            {cote.pm !== undefined && max ? <Jauge valeur={cote.pm / max} ton="info" libelle={`Points de magie de ${c.name}`} className="!h-1.5" /> : null}
            <p className="flex justify-between text-app-muted">Dégâts
                <span className={`${chiffres} font-bold text-app-text`} title={cote.formule?.detail}>{cote.formule?.texte ?? '—'}</span>
            </p>
            <label className="flex items-center justify-between gap-1 text-app-muted">Arm. spir.
                <input aria-label={`Armure spirituelle de ${c.name}`} type="number" min={0} value={cote.armure}
                    onChange={e => definirArmure(c.id, Number(e.target.value))}
                    title="Retirée des dégâts ; une critique la traverse (p. 369)."
                    className={`w-10 rounded-sm border border-app-border bg-app-bg px-1 text-right text-ui-10 ${chiffres}`} />
            </label>
            {cote.corporel && (
                <select aria-label={`Statut de ${c.name}`} value={cote.statut} onChange={e => definirStatut(c.id, e.target.value as StatutChamanique)}
                    title="+1 assistant chaman, +3 chaman, aux dégâts (p. 368)." className={champ}>
                    {STATUTS.map(s => <option key={s} value={s}>{s === 'aucun' ? 'aucun' : LIBELLES_DES_STATUTS[s]}</option>)}
                </select>
            )}
        </div>
    );
};

// ---- Une paire engagée ----------------------------------------------------------------------

const LigneDIssue: React.FC<{ rendu: CompteRendu }> = ({ rendu }) => (
    <div data-issue className={`space-y-0.5 border-l-2 px-2 py-1 text-ui-10 ${rendu.gagnant ? 'border-etat-succes bg-etat-succes/10' : 'border-app-border bg-app-surface-2'}`}>
        <p className="font-bold text-app-text">{rendu.issue}</p>
        {rendu.lignes.map((l, i) => <p key={i} className="text-app-muted">{l}</p>)}
    </div>
);

const Paire: React.FC<{ paire: PaireSpirituelle; a: CoteLue; b: CoteLue; round: number; rendu?: CompteRendu; onRendu: (r: CompteRendu) => void }> =
    ({ paire, a, b, round, rendu, onRendu }) => {
        const [des, setDes] = useState<{ a: string; b: string }>({ a: '', b: '' });
        const resolue = !peutSeResoudre(paire, round);
        const resoudre = () => {
            const r = resoudreLaPaire(paire.id, { a: lireLeD100(des.a), b: lireLeD100(des.b) });
            if (r) { onRendu(r); setDes({ a: '', b: '' }); }
        };
        const danser = () => { const r = danseSpirituelle(paire.id, 'b'); if (r) onRendu(r); };
        const annonce = paire.desengagement === 'b';
        // Une fonction, pas un composant : déclaré ici, il serait remonté à chaque frappe et le champ perdrait la main.
        const d100 = (camp: 'a' | 'b', nom: string) => (
            <label className="block min-w-0 text-ui-10 font-bold text-app-muted">D100 {nom}
                <span className="flex gap-1">
                    <input aria-label={`D100 de ${nom}`} type="number" min={1} max={100} value={des[camp]} disabled={resolue}
                        onChange={e => setDes(d => ({ ...d, [camp]: e.target.value }))} placeholder="lancé"
                        title="Le dé du joueur, s’il lance le sien ; vide, GM-OS le lance."
                        className={`${champ} ${chiffres} text-center`} />
                    <button type="button" disabled={resolue} onClick={() => setDes(d => ({ ...d, [camp]: String(DiceEngine.roll(100)) }))}
                        aria-label={`Lancer le D100 de ${nom}`}
                        className="rounded-sm border border-app-border px-1 text-app-text hover:border-accent disabled:opacity-40">
                        <Dices size={11} />
                    </button>
                </span>
            </label>
        );
        return (
            <section aria-label={`Paire ${a.combattant.name} ⟷ ${b.combattant.name}`}
                className={`space-y-2 rounded-sm border border-app-border bg-app-surface p-2 ${resolue ? 'opacity-80' : ''}`}>
                <Separateur className="!py-0.5" />
                {/* Le titre prend toute la largeur et passe à la ligne ; l'étiquette tient sur la sienne (colonne de ~215 px). */}
                <div className="space-y-0.5">
                    <h4 className="break-words font-display text-ui-11 font-bold uppercase leading-tight tracking-wider text-accent">
                        {a.combattant.name} ⟷ {b.combattant.name}
                    </h4>
                    {resolue && <Etiquette ton="alerte" data-deja-resolue className="!px-1 !text-ui-10 whitespace-nowrap normal-case">résolu ce round</Etiquette>}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                    <Colonne cote={a} />
                    <Colonne cote={b} />
                </div>
                {!resolue && (
                    <>
                        <div className="grid grid-cols-2 gap-1.5">
                            {d100('a', a.combattant.name)}
                            {d100('b', b.combattant.name)}
                        </div>
                        <button type="button" onClick={resoudre}
                            title="Une opposition de Combat spirituel, au RA 12 de chaque round (p. 368)."
                            className="w-full rounded-sm bg-accent px-2 py-1 text-ui-11 font-bold text-app-on-accent hover:opacity-90">
                            Résoudre au RA 12
                        </button>
                    </>
                )}
                {rendu && <LigneDIssue rendu={rendu} />}
                {[a, b].filter(x => x.pm === 0).map(x => (
                    <p key={x.combattant.id} data-zero-pm className="rounded-sm bg-etat-danger px-2 py-1 text-ui-10 font-bold text-app-on-accent">
                        {x.combattant.name} : 0 PM — {x.corporel ? 'inconscient, ou vulnérable à la possession (p. 369)' : 'à la merci de son vainqueur (p. 368)'}
                    </p>
                ))}
                {resolue && <p className="text-ui-10 text-app-muted">Prochaine opposition au round suivant.</p>}
                <label className="flex items-center gap-1.5 text-ui-10 font-bold text-etat-alerte">
                    <input type="checkbox" checked={annonce} disabled={resolue}
                        onChange={e => useCombatSpirituelStore.getState().annoncerLeDesengagement(paire.id, e.target.checked ? 'b' : undefined)}
                        aria-label={`Désengagement annoncé par ${b.combattant.name}`} className="accent-[var(--etat-alerte)]" />
                    Désengagement annoncé ({b.combattant.name})
                </label>
                <div className="flex flex-wrap justify-between gap-x-2 border-t border-app-border/50 pt-1 text-ui-10">
                    <button type="button" onClick={danser}
                        title={`Un test réussi de Danse spirituelle de ${b.combattant.name} : il se désengage, sans opposition ce round (p. 370).`}
                        className="text-accent underline decoration-dotted hover:opacity-80">
                        Danse spirituelle ({b.combattant.name})
                    </button>
                    <button type="button" onClick={() => defaireLaPaire(paire.id)}
                        className="text-app-muted underline decoration-dotted hover:text-app-text">
                        Fermer la paire
                    </button>
                </div>
            </section>
        );
    };

// ---- Le butin : un sort de l'esprit vaincu (§ 316, p. 368) ---------------------------------------

/**
 * Une carte du butin. Dessin choisi par David le 05/12 (`stitch/runequest-butin/vignette-stitch.png`) :
 * un choix par sort (boutons radio, c'est un choix unique), l'élève parmi les incarnés, proposé
 * par défaut au vainqueur (D3), la Magie spirituelle de l'élève et sa limite **rappelées**
 * (C10 : la fiche range ses sorts en texte libre, GM-OS ne compte pas). Une carte pillée se grise.
 */
const CarteDuButin: React.FC<{ esprit: Combatant; vaincu: EspritVaincu; regle: RegleDuCombatSpirituel; incarnes: Combatant[] }> =
    ({ esprit, vaincu, regle, incarnes }) => {
        const sorts = sortsDeLEsprit(esprit, regle);
        const vainqueur = incarnes.find(c => c.id === vaincu.par);
        const [sort, setSort] = useState('');
        const [eleve, setEleve] = useState('');
        const [message, setMessage] = useState<string | null>(null);
        const s = sort && sorts.includes(sort) ? sort : sorts[0] ?? '';
        const e = eleve && incarnes.some(c => c.id === eleve) ? eleve : vainqueur?.id ?? incarnes[0]?.id ?? '';
        const lEleve = incarnes.find(c => c.id === e);

        if (vaincu.appris) {
            const qui = incarnes.find(c => c.id === vaincu.par)?.name;
            return (
                <section aria-label={`Butin de ${esprit.name}`} data-butin-pille
                    className="space-y-1 rounded-sm border border-app-border bg-app-surface-2 p-2 text-ui-10 opacity-75">
                    <p className="break-words font-bold leading-tight text-app-muted">{esprit.name}</p>
                    <Etiquette ton="succes" className="!px-1 !text-ui-10 normal-case">{vaincu.appris} appris{qui ? ` par ${qui}` : ''}</Etiquette>
                    <p className="text-app-muted">Un seul sort par esprit vaincu (p. 368).</p>
                </section>
            );
        }

        const valeurs = lEleve ? valeursDuCombattant(lEleve) : {};
        const connus = regle.sorts ? lireLesSorts(valeurs[regle.sorts]) : [];
        const limite = regle.limite ? valeurDuChamp(valeurs, regle.limite) : undefined;
        const deja = s && regle.sorts ? ajouterUnSort(valeurs[regle.sorts], s).dejaConnu : undefined;
        const apprendre = () => {
            const r = apprendreUnSort(esprit.id, e, s);
            setMessage(r.ok ? null : r.raison);
        };

        return (
            <section aria-label={`Butin de ${esprit.name}`} data-butin className="space-y-1.5 rounded-sm border border-app-border bg-app-surface p-2 text-ui-10">
                <div className="space-y-0.5">
                    <p className="break-words font-bold leading-tight text-app-text">{esprit.name}</p>
                    {/* Mûre pleine, comme le bandeau 0 PM des paires (le ton « danger » d'Etiquette n'est qu'une teinte). */}
                    <span className="inline-block rounded-sm bg-etat-danger px-1 text-ui-10 font-bold text-app-on-accent">0 PM · vaincu</span>
                </div>
                <p data-vainqueur className="text-app-muted">{vainqueur ? `Vaincu par ${vainqueur.name}` : 'Vainqueur inconnu : choisir l’élève.'}</p>
                {sorts.length === 0 ? (
                    <p className="text-app-muted">Aucun sort saisi à son apparition : rien à apprendre.</p>
                ) : (
                    <>
                        <fieldset className="space-y-0.5">
                            <legend className="sr-only">Sort à apprendre de {esprit.name}</legend>
                            {sorts.map(x => (
                                <label key={x} className="flex items-start gap-1.5 text-ui-11 text-app-text">
                                    <input type="radio" name={`butin-${esprit.id}`} value={x} checked={x === s} onChange={() => setSort(x)}
                                        className="mt-0.5 accent-[var(--accent)]" />
                                    <span className="break-words">{x}</span>
                                </label>
                            ))}
                        </fieldset>
                        <label className="block font-bold text-app-muted">Élève
                            <select aria-label={`Élève de ${esprit.name}`} value={e} onChange={ev => setEleve(ev.target.value)} className={champ}>
                                {incarnes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </label>
                        {lEleve && (
                            <p data-rappel-limite className="text-app-muted">
                                Magie spirituelle de {lEleve.name} : {connus.length ? connus.join(', ') : 'aucune'}
                                {limite !== undefined ? ` · limite (CHA) ${limite} — à vérifier.` : '.'}
                            </p>
                        )}
                        {deja && lEleve && <p data-deja-connu className="text-etat-alerte">{lEleve.name} connaît déjà {deja} : les deux lignes resteront.</p>}
                        {message && <p role="status" className="text-etat-alerte">{message}</p>}
                        <button type="button" onClick={apprendre} disabled={!s || !e}
                            title="« Un aventurier ayant vaincu un esprit peut s’emparer de l’un des sorts de magie spirituelle de celui-ci » (p. 368)."
                            className="w-full rounded-sm bg-accent px-2 py-1 text-ui-11 font-bold text-app-on-accent hover:opacity-90 disabled:opacity-40">
                            Apprendre le sort
                        </button>
                    </>
                )}
            </section>
        );
    };

// ---- Vulnérable à la possession (§ 319, p. 368, 370) --------------------------------------------

/**
 * Un incarné tombé à 0 PM face à un esprit (L1). Dessin Stitch choisi par David le 05/12
 * (`documentation/Planning/stitch/combat/runequest-possession-panneau.jpg`) : le meneur choisit
 * (Q1) — Possession dominante, Possession secrète, ou Inconscient (L5). Rien n'est posé sans clic.
 * La phrase reste neutre : la fiche ne dit pas le genre du personnage.
 */
const CarteDuVulnerable: React.FC<{ incarne: Combatant; esprit: Combatant }> = ({ incarne, esprit }) => {
    const [message, setMessage] = useState<string | null>(null);
    const agir = (r: { ok: true } | { ok: false; raison: string }) => setMessage(r.ok ? null : r.raison);
    return (
        <section aria-label={`${incarne.name}, vulnérable à la possession`} data-vulnerable={incarne.id}
            className="space-y-1.5 rounded-sm border border-app-border bg-app-surface p-2 text-ui-10">
            <div className="flex items-center justify-between gap-2 border-b border-app-border pb-1">
                <p className="break-words font-bold leading-tight text-app-text">{incarne.name}</p>
                <span className="shrink-0 rounded-sm bg-etat-danger px-1 text-ui-10 font-bold text-app-on-accent">0 PM</span>
            </div>
            <p className="text-app-muted">
                0 PM face à {esprit.name} (p. 368, 370) : l’esprit peut prendre possession de ce corps ; sinon, perte de connaissance jusqu’à 1 PM.
            </p>
            <button type="button" onClick={() => agir(posseder(incarne.id, 'dominante'))}
                className="w-full rounded-sm bg-accent px-2 py-1 text-ui-11 font-bold text-app-on-accent hover:opacity-90">
                Possession dominante
            </button>
            <button type="button" onClick={() => agir(posseder(incarne.id, 'secrete'))}
                className="w-full rounded-sm border border-accent bg-app-surface px-2 py-1 text-ui-11 font-bold text-accent hover:bg-app-surface-2">
                Possession secrète
            </button>
            <button type="button" onClick={() => agir(laisserInconscient(incarne.id))}
                className="w-full rounded-sm border border-app-border bg-app-surface px-2 py-1 text-ui-11 font-bold text-app-text hover:bg-app-surface-2">
                <span aria-hidden>💤 </span>Inconscient
            </button>
            {message && <p role="status" className="text-etat-alerte">{message}</p>}
            <p className="italic text-app-muted">
                Dominante : chances de base seulement, ni guérison ni PM. Secrète : partage le corps sans l’influencer.
            </p>
        </section>
    );
};

// ---- Le panneau -------------------------------------------------------------------------------

interface Fermee { id: string; titre: string; rendu: CompteRendu }

const PanneauDuCombatSpirituel: React.FC = () => {
    const regle = useSessionOSStore(s => s.getActiveDriver())?.combat?.combatSpirituel;
    // Les fiches des PJ et des PNJ vivent dans la session : relire quand elles changent.
    useSessionOSStore(s => s.players);
    useSessionOSStore(s => s.entities);
    const combattants = useCombatStore(s => s.combatants);
    const round = useCombatStore(s => s.round);
    const paires = useCombatSpirituelStore(s => s.paires);
    useCombatSpirituelStore(s => s.statuts);
    useCombatSpirituelStore(s => s.armures);
    useCombatSpirituelStore(s => s.moities);
    const vaincus = useCombatSpirituelStore(s => s.vaincus);
    const vulnerables = useCombatSpirituelStore(s => s.vulnerables);
    const [rendus, setRendus] = useState<Record<string, CompteRendu>>({});
    const [fermees, setFermees] = useState<Fermee[]>([]);
    if (!regle) return null;

    const parId = new Map(combattants.map(c => [c.id, c]));
    const engagees = pairesAuPlateau(paires, parId.keys());
    const esprits = combattants.filter(c => c.desincarne);
    const incarnes = combattants.filter(c => !c.desincarne);
    // Le butin (§ 316) : les esprits du plateau notés vaincus — par une paire ou par une frappe.
    // Lu dans le magasin, pas aux PM : « Clore » le vide, et un sort enseigné ne se reprend pas.
    const butin = regle.sorts ? esprits.filter(c => vaincus[c.id]) : [];
    // § 319 : les incarnés tombés à 0 PM face à un esprit encore au plateau.
    const aChoisir = vulnerablesAuPlateau(vulnerables, parId.keys());

    const noterLeRendu = (p: PaireSpirituelle, titre: string) => (r: CompteRendu) => {
        if (r.fermee) {
            setFermees(f => [...f, { id: p.id, titre, rendu: r }]);
            setRendus(({ [p.id]: _, ...reste }) => reste);
        } else setRendus(x => ({ ...x, [p.id]: r }));
    };

    return (
        <section aria-label="Combat spirituel" data-combat-spirituel className="overflow-hidden rounded-sm border border-app-border bg-app-surface shadow-sm">
            <header className="flex items-center justify-between bg-[var(--app-frame-bg)] px-3 py-2">
                <div>
                    <p className="text-ui-10 font-bold uppercase tracking-[0.14em] text-[var(--app-frame-accent)]">Combat-OS · RA 12 · p. 368</p>
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--app-frame-text)]">Combat spirituel</h3>
                </div>
                <Sun aria-hidden size={20} className="text-[var(--app-frame-accent)]" />
            </header>
            <div className="space-y-3 p-2">
                <FaireParaitre incarnes={incarnes} avecSorts={!!regle.sorts} livre={regle.esprits} />
                <Engager esprits={esprits} autres={combattants} round={round} />

                {engagees.map(p => {
                    const a = parId.get(p.attaquantId)!, b = parId.get(p.cibleId)!;
                    const titre = `${a.name} ⟷ ${b.name}`;
                    return (
                        <Paire key={p.id} paire={p} round={round} rendu={rendus[p.id]} onRendu={noterLeRendu(p, titre)}
                            a={lireLaCote(a, regle, round)} b={lireLaCote(b, regle, round)} />
                    );
                })}

                {fermees.map(f => (
                    <section key={f.id} aria-label={`Paire défaite ${f.titre}`} className="space-y-1 rounded-sm border border-app-border bg-app-surface-2 p-2 opacity-90">
                        <h4 className="break-words font-display text-ui-11 font-bold uppercase leading-tight tracking-wider text-app-muted">{f.titre}</h4>
                        <LigneDIssue rendu={f.rendu} />
                        {f.rendu.zero.map((z, i) => (
                            <p key={i} data-zero-pm className="rounded-sm bg-etat-danger px-2 py-1 text-ui-10 font-bold text-app-on-accent">{z}</p>
                        ))}
                        <button type="button" onClick={() => setFermees(x => x.filter(y => y !== f))}
                            className="text-ui-10 text-app-muted underline decoration-dotted hover:text-app-text">Compris</button>
                    </section>
                ))}

                {engagees.length === 0 && esprits.length === 0 && (
                    <p className="text-ui-10 text-app-muted">Aucun esprit au plateau. Seul un être désincarné engage le combat spirituel (p. 366).</p>
                )}

                {butin.length > 0 && (
                    <section aria-label="Butin — esprits vaincus" data-section-butin className="space-y-2">
                        <Separateur className="!py-0.5" />
                        <h4 className="font-display text-ui-11 font-bold uppercase tracking-wider text-accent">Butin — esprits vaincus</h4>
                        {butin.map(c => <CarteDuButin key={c.id} esprit={c} vaincu={vaincus[c.id]} regle={regle} incarnes={incarnes} />)}
                    </section>
                )}

                {aChoisir.length > 0 && (
                    <section aria-label="Vulnérable à la possession" data-section-vulnerables className="space-y-2">
                        <Separateur className="!py-0.5" />
                        <h4 className="font-display text-ui-11 font-bold uppercase tracking-wider text-accent">Vulnérable à la possession</h4>
                        {aChoisir.map(v => <CarteDuVulnerable key={v.incarneId} incarne={parId.get(v.incarneId)!} esprit={parId.get(v.espritId)!} />)}
                    </section>
                )}

                {(engagees.length > 0 || fermees.length > 0 || butin.length > 0 || aChoisir.length > 0) && (
                    <button type="button" onClick={() => { cloreLeCombatSpirituel(); setRendus({}); setFermees([]); }}
                        title="Défait toutes les paires ; les PM perdus restent sur les fiches."
                        className="w-full rounded-sm border border-[var(--app-frame-bg)] px-2 py-1 text-ui-11 font-bold text-app-text hover:bg-app-surface-2">
                        Clore le combat spirituel
                    </button>
                )}
            </div>
        </section>
    );
};

export default PanneauDuCombatSpirituel;
