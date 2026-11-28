import { useState } from 'react';
import type { Localisation, VueVaisseau, ZoneDePortee, UniteDeFlotte, VueDeLaFlotte } from '../../../../outils/traveller/vaisseau/moteur.mjs';
import { VAISSEAUX_DU_LIVRE } from '../../../../outils/traveller/vaisseau/moteur.mjs';
import * as C from '../../../../outils/traveller/vaisseau/combat.mjs';
import * as F from '../../../../outils/traveller/vaisseau/flottes.mjs';
import type { ArmeDeFlotte, Corrigeable, Systeme } from '../../../../outils/traveller/vaisseau/flottes.mjs';

/**
 * **Bataille entre flottes — Traveller** (TRV-M5, 28/11/2026 ; spécification
 * `documentation/Planning/2026-11-28-traveller-garde-haute.md`). Dessin Stitch « Pupitre du meneur —
 * Bataille de flottes » choisi par David le 28/11 (« A + fiche dépliée de B ») : la piste des portées, les
 * deux flottes face à face en cartes, la fiche de vaisseau de flotte dépliée sous la carte (saisie à gauche,
 * valeurs calculées corrigeables à droite), le panneau de l'étape et le moral du round. Le moteur calcule et
 * tire ; le meneur décide de ce que le livre ne chiffre pas (moral, systèmes hors ligne). Garde Haute
 * p. 100-122.
 */
type Envoyer = (id: string, charge?: unknown) => Promise<boolean>;
type Camp = 'a' | 'b';
const entier = (t: string, defaut = 0) => (t.trim() !== '' && Number.isFinite(Number(t)) ? Math.trunc(Number(t)) : defaut);
const signe = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);
const PHASES = [['manoeuvre', 'Manœuvre'], ['attaque', 'Attaque'], ['actions', 'Actions']] as const;
const SYSTEMES = Object.keys(F.ARMES_DE_FLOTTE) as Systeme[];
const MISSILES = Object.keys(F.DEGATS_DES_MISSILES);
const NOMS_DES_CORRECTIONS: [Corrigeable, string][] = [['mdOffensif', 'MD offensif'], ['mdMissiles', 'MD des missiles'], ['mdDefensif', 'MD défensif'], ['coqueAjustee', 'Coque ajustée'],
    ['blindageFlotte', 'Blindage de flotte'], ['defenseSalve', 'Défense de salve'], ['ecransMesons', 'Écrans à mésons'], ['amortisseurs', 'Amortisseurs'], ['lanceSables', 'Lance-sables']];

/** Un nombre qui part au moteur quand on quitte le champ (pas à chaque frappe). */
function Nombre({ label, valeur, envoyer, min = 0, vide = false }: { label: string; valeur: number | null; envoyer: (n: number | null) => void; min?: number; vide?: boolean }) {
    const [texte, setTexte] = useState<string | null>(null);
    const affiche = texte ?? (valeur === null ? '' : String(valeur));
    const valider = () => { if (texte === null) return; const t = texte.trim(); setTexte(null); if (t === '' && vide) envoyer(null); else if (t !== '' && entier(t, min) !== valeur) envoyer(Math.max(min, entier(t, min))); };
    return <input type="number" aria-label={label} className="trv-petit" min={min} value={affiche} placeholder={vide ? 'calcul' : ''} onChange={e => setTexte(e.target.value)} onBlur={valider} onKeyDown={e => { if (e.key === 'Enter') valider(); }} />;
}

function Jauge({ valeur, max, seuils }: { valeur: number; max: number; seuils?: boolean }) {
    return (
        <div className={`trv-jauge-barre${seuils ? ' trv-seuils' : ''}`}><span style={{ width: `${max > 0 ? Math.max(0, Math.min(100, (valeur / max) * 100)) : 0}%` }} /></div>
    );
}

/** La piste des Zones de portée entre les deux flottes (p. 113-114). */
function PisteDesPortees({ f }: { f: VueDeLaFlotte }) {
    const vers = f.accumule > 0 ? C.ZONES[C.rangDeZone(f.zone) - 1] : f.accumule < 0 ? C.ZONES[C.rangDeZone(f.zone) + 1] : null;
    return (
        <div className="trv-piste-portees" data-piste-des-portees>
            {C.ZONES.map(z => <span key={z} className={z === f.zone ? 'trv-phase-courante' : ''}>{C.NOM_DES_ZONES[z]}</span>)}
            {vers && <span className="trv-mono trv-discret">{Math.abs(f.accumule)} / {C.POUSSEE_DE_LA_ZONE[f.zone]} de Poussée vers {C.NOM_DES_ZONES[vers]}</span>}
        </div>
    );
}

/** La fiche de vaisseau de flotte, dépliée (p. 105-112) : la saisie, et ce qui se calcule, corrigeable. */
function FicheDeLUnite({ u, f, envoyer }: { u: UniteDeFlotte; f: VueDeLaFlotte; envoyer: Envoyer }) {
    const fiche = f.fiches[u.id]!;
    const modifier = (fiche: Record<string, unknown>) => void envoyer('flotte-modifier', { unite: u.id, fiche });
    const [systeme, setSysteme] = useState<Systeme>('tourelle');
    const [arme, setArme] = useState('');
    const [nombre, setNombre] = useState('1');
    const [facteur, setFacteur] = useState('1');
    const [missile, setMissile] = useState('standard');
    const [quantite, setQuantite] = useState('12');
    const armes = Object.keys(F.ARMES_DE_FLOTTE[systeme]) as ArmeDeFlotte[];
    const armeChoisie = armes.includes(arme as ArmeDeFlotte) ? arme as ArmeDeFlotte : armes[0]!;
    const esc = u.type === 'escadron';
    const porteurs = f.unites.filter(x => x.camp === u.camp && x.type === 'vaisseau');
    return (
        <div className="trv-fiche-depliee" data-fiche-de-flotte={u.id}>
            <div>
                <h5>Saisie</h5>
                <div className="trv-grille">
                    <label>Nom <input aria-label="Nom de l’unité" defaultValue={u.nom} onBlur={e => e.target.value.trim() && e.target.value !== u.nom && modifier({ nom: e.target.value })} /></label>
                    <label>Classe <input aria-label="Classe" defaultValue={u.classe} onBlur={e => e.target.value !== u.classe && modifier({ classe: e.target.value })} /></label>
                    <label>Tonnage <Nombre label="Tonnage" valeur={u.tonnage} min={1} envoyer={n => modifier({ tonnage: n })} /></label>
                    <label>NT <Nombre label="NT" valeur={u.nt} envoyer={n => modifier({ nt: n })} /></label>
                    <label>Compétence d’équipage <Nombre label="Compétence d’équipage" valeur={u.competence} envoyer={n => modifier({ competence: n })} /></label>
                    {!esc && <label>Points de coque <Nombre label="Points de coque" valeur={u.coque} envoyer={n => modifier({ coque: n })} /></label>}
                    {esc && <label>Chasseurs <Nombre label="Chasseurs" valeur={u.chasseurs} min={1} envoyer={n => modifier({ chasseurs: n })} /></label>}
                    {esc && <label>Coque d’un chasseur <Nombre label="Coque d’un chasseur" valeur={u.coqueUnitaire} min={1} envoyer={n => modifier({ coqueUnitaire: n })} /></label>}
                    <label>Blindage <Nombre label="Blindage" valeur={u.blindage} envoyer={n => modifier({ blindage: n })} /></label>
                    <label>Poussée <Nombre label="Poussée" valeur={u.poussee} envoyer={n => modifier({ poussee: n })} /></label>
                    {!esc && <label>Saut <Nombre label="Saut" valeur={u.saut} envoyer={n => modifier({ saut: n })} /></label>}
                    {!esc && <label>Tubes de lancement <Nombre label="Tubes de lancement" valeur={u.tubes} envoyer={n => modifier({ tubes: n })} /></label>}
                    {([['controleTir', 'Contrôle de tir'], ['solution', 'Solution de lancement'], ['evitement', 'Évitement'], ['autoReparation', 'Auto-réparation'], ['guerreElectronique', 'Guerre électronique']] as const).map(([k, nom]) => (
                        <label key={k}>{nom} <Nombre label={nom} valeur={u.logiciels[k]} envoyer={n => modifier({ logiciels: { [k]: n } })} /></label>
                    ))}
                    {!esc && <>
                        {(['I', 'II', 'III'] as const).map((t, i) => <label key={t}>Batteries type {t} <Nombre label={`Batteries de défense type ${t}`} valeur={u.defenses.batteries[i]!} envoyer={n => { const b = [...u.defenses.batteries]; b[i] = n ?? 0; modifier({ defenses: { batteries: b } }); }} /></label>)}
                        {(['simple', 'double', 'triple'] as const).map(t => <label key={t}>Tourelles laser {t}s <Nombre label={`Tourelles laser ${t}s`} valeur={u.defenses.tourellesLaser[t]} envoyer={n => modifier({ defenses: { tourellesLaser: { [t]: n } } })} /></label>)}
                        {(['p', 'm', 'g'] as const).map(t => <label key={t}>Baies de répulseurs ({{ p: 'petites', m: 'moyennes', g: 'grandes' }[t]}) <Nombre label={`Répulseurs ${t}`} valeur={u.defenses.repulseurs[t]} envoyer={n => modifier({ defenses: { repulseurs: { [t]: n } } })} /></label>)}
                        <label>Opérateurs de capteurs <Nombre label="Opérateurs de capteurs" valeur={u.defenses.operateurs} envoyer={n => modifier({ defenses: { operateurs: n } })} /></label>
                        <label>Écrans à mésons <Nombre label="Nombre d’écrans à mésons" valeur={u.defenses.ecransMesons} envoyer={n => modifier({ defenses: { ecransMesons: n } })} /></label>
                        <label>Amortisseurs nucléaires <Nombre label="Nombre d’amortisseurs" valeur={u.defenses.amortisseurs} envoyer={n => modifier({ defenses: { amortisseurs: n } })} /></label>
                        <label>Lance-sables <Nombre label="Nombre de lance-sables" valeur={u.defenses.lanceSables} envoyer={n => modifier({ defenses: { lanceSables: n } })} /></label>
                    </>}
                </div>
                <div className="trv-ligne">
                    {([['antirad', 'Antirad'], ['blindageEM', 'Blindage EM'], ['reflec', 'Reflec']] as const).map(([k, nom]) => (
                        <label key={k}><input type="checkbox" checked={u.traits[k]} onChange={e => modifier({ traits: { [k]: e.target.checked } })} /> {nom}</label>
                    ))}
                    {esc && <label>Porte-vaisseaux <select aria-label="Porte-vaisseaux" value={u.porteur ?? ''} onChange={e => modifier({ porteur: e.target.value || null })}>
                        <option value="">—</option>{porteurs.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}
                    </select></label>}
                </div>
            </div>
            <div>
                <h5>Calculé (Garde Haute p. 108-112)</h5>
                <table className="trv-calcule">
                    <tbody>
                        {NOMS_DES_CORRECTIONS.map(([cle, nom]) => {
                            const valeur = cle === 'defenseSalve' ? fiche.defenseSalve.total : fiche[cle];
                            return (
                                <tr key={cle}>
                                    <td>{nom}</td><td className="trv-mono">{fmt(valeur)}{u.corrections[cle] !== undefined && u.corrections[cle] !== null ? ' (corrigé)' : ''}</td>
                                    <td><Nombre label={`Corriger ${nom}`} valeur={u.corrections[cle] ?? null} min={-100} vide envoyer={n => void envoyer('flotte-corriger', { unite: u.id, cle, valeur: n })} /></td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <p className="trv-mono trv-discret">Défense de salve : batteries {fiche.defenseSalve.pdb}, lasers {fiche.defenseSalve.lasers}, répulseurs {fiche.defenseSalve.repulseurs}, guerre électronique {fiche.defenseSalve.ge}. Seuils : {fiche.seuils.map(fmt).join(' · ')}.</p>
                <h5>Systèmes d’armes</h5>
                <table>
                    <tbody>
                        {u.armes.map(a => (
                            <tr key={a.id}>
                                <td>{F.NOM_DES_SYSTEMES[a.systeme]} — {F.NOM_DES_ARMES_DE_FLOTTE[a.arme]}{a.systeme === 'spinale' ? ` ×${a.facteur}` : ''}</td>
                                <td className="trv-mono">{a.nombre}{esc ? ' par chasseur' : ''} · {F.ARMES_DE_FLOTTE[a.systeme][a.arme]!.ion ? `ions ${F.ARMES_DE_FLOTTE[a.systeme][a.arme]!.ion}` : `${F.ARMES_DE_FLOTTE[a.systeme][a.arme]!.degats}/${fmt(F.MULTIPLICATEUR_DE_FLOTTE[a.systeme] * (a.systeme === 'spinale' ? a.facteur : 1))}`} · {C.NOM_DES_ZONES[F.porteeDeLArme(a.systeme, a.arme)]}{a.etat !== 'ok' ? ` · ${a.etat}` : ''}</td>
                                <td><button type="button" aria-label="Retirer ce système" onClick={() => void envoyer('flotte-retirer-arme', { unite: u.id, armeId: a.id })}>×</button></td>
                            </tr>
                        ))}
                        {u.missiles.map(m => (
                            <tr key={m.id}>
                                <td>{C.MUNITIONS[m.type]!.nom} ({F.NOM_DES_SYSTEMES[m.systeme].toLowerCase()})</td>
                                <td className="trv-mono">{fmt(m.quantite)} · dégâts {F.DEGATS_DES_MISSILES[m.type]}</td>
                                <td><button type="button" aria-label="Retirer ces missiles" onClick={() => void envoyer('flotte-retirer-arme', { unite: u.id, armeId: m.id })}>×</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="trv-ligne">
                    <select aria-label="Système d’armes" value={systeme} onChange={e => setSysteme(e.target.value as Systeme)}>{SYSTEMES.map(s => <option key={s} value={s}>{F.NOM_DES_SYSTEMES[s]}</option>)}</select>
                    <select aria-label="Arme de flotte" value={armeChoisie} onChange={e => setArme(e.target.value)}>{armes.map(a => <option key={a} value={a}>{F.NOM_DES_ARMES_DE_FLOTTE[a]}</option>)}</select>
                    <input type="number" aria-label="Nombre d’armes" className="trv-petit" min={1} value={nombre} onChange={e => setNombre(e.target.value)} />
                    {systeme === 'spinale' && <input type="number" aria-label="Facteur spinal" className="trv-petit" min={1} value={facteur} onChange={e => setFacteur(e.target.value)} />}
                    <button type="button" onClick={() => void envoyer('flotte-arme', { unite: u.id, systeme, arme: armeChoisie, nombre: Math.max(1, entier(nombre, 1)), ...(systeme === 'spinale' ? { facteur: Math.max(1, entier(facteur, 1)) } : {}) })}>Ajouter l’arme</button>
                </div>
                <div className="trv-ligne">
                    <select aria-label="Missiles ou torpilles" value={missile} onChange={e => setMissile(e.target.value)}>{MISSILES.map(m => <option key={m} value={m}>{C.MUNITIONS[m]!.nom} ({F.DEGATS_DES_MISSILES[m]})</option>)}</select>
                    <input type="number" aria-label="Quantité de missiles" className="trv-petit" min={1} value={quantite} onChange={e => setQuantite(e.target.value)} />
                    <button type="button" onClick={() => void envoyer('flotte-missile', { unite: u.id, type: missile, quantite: Math.max(1, entier(quantite, 1)) })}>Ajouter les missiles</button>
                </div>
            </div>
        </div>
    );
}

function CarteDUnite({ u, f, envoyer }: { u: UniteDeFlotte; f: VueDeLaFlotte; envoyer: Envoyer }) {
    const [ouverte, setOuverte] = useState(false);
    const fiche = f.fiches[u.id]!, camp = f.camps[u.camp];
    const amiral = camp.amiral === u.id;
    const esc = u.type === 'escadron';
    const critiques = Object.entries(u.etat.critiques) as [Localisation, { severite: number; repare: boolean }][];
    const r = fiche.reserves;
    return (
        <div className={`trv-carte trv-unite${fiche.elimine ? ' trv-faite' : ''}`} data-unite-de-flotte={u.id}>
            <div className="trv-ligne trv-entre">
                <h4>
                    {!esc && <button type="button" className="trv-sans-trait" aria-label={amiral ? `${u.nom}, vaisseau amiral` : `Faire de ${u.nom} le vaisseau amiral`} title="Vaisseau amiral (MD+1 au Moral)"
                        onClick={() => void envoyer('flotte-camp', { camp: u.camp, amiral: amiral ? null : u.id })}>{amiral ? '★' : '☆'}</button>}
                    {' '}{u.nom}{amiral && <span className="trv-etiquette">Amiral</span>}{u.reserve && <span className="trv-etiquette">Réserve</span>}{u.etat.parti && <span className="trv-etiquette">Parti</span>}
                </h4>
                <span className="trv-ligne">
                    <button type="button" aria-expanded={ouverte} onClick={() => setOuverte(!ouverte)}>Fiche</button>
                    <button type="button" aria-label={`Retirer ${u.nom}`} onClick={() => void envoyer('flotte-retirer', { unite: u.id })}>×</button>
                </span>
            </div>
            <div className="trv-sous-titre">{u.classe || (esc ? 'Escadron de chasseurs' : 'Vaisseau')} — {esc ? `${u.chasseurs - u.etat.perdus} / ${u.chasseurs} chasseurs` : `${fmt(u.tonnage)} t`}{esc ? ` — ${u.lance ? `en vol, Portée ${C.NOM_DES_ZONES[u.zone]}` : 'au hangar'}` : ''}</div>
            <div className="trv-ligne trv-entre trv-mono">
                <span>MD off. {fiche.mdOffensifRound} / {fiche.mdMissilesRound}</span><span>MD déf. {fiche.mdDefensifRound}</span><span>Blindage {fiche.blindageFlotte}</span><span>Compétence {fiche.competence}</span>
            </div>
            <div className="trv-jauge-tete"><span>Coque ajustée</span><span className="trv-valeur">{fmt(fiche.coqueRestante)} / {fmt(fiche.coqueAjustee)}</span></div>
            <Jauge valeur={fiche.coqueRestante} max={fiche.coqueAjustee} seuils={!esc} />
            {!esc && (
                <div className="trv-ligne trv-mono trv-discret">
                    <span className="trv-code">Déf. salve {fmt(r?.salve ?? fiche.defenseSalveRound)} / {fmt(fiche.defenseSalveRound)}</span>
                    {fiche.ecransMesons > 0 && <span className="trv-code">Mésons {fmt(r?.mesons ?? fiche.ecransMesons)}</span>}
                    {fiche.amortisseurs > 0 && <span className="trv-code">Amortisseurs {fmt(r?.amortisseurs ?? fiche.amortisseurs)}</span>}
                    {fiche.lanceSables > 0 && <span className="trv-code">Lance-sables {fmt(fiche.lanceSables)}</span>}
                </div>
            )}
            {critiques.length > 0 && <div className="trv-ligne">{critiques.map(([l, c]) => <span key={l} className={c.repare ? 'trv-code' : 'trv-code trv-alerte'}>{C.NOM_DES_LOCALISATIONS[l]} {c.severite}{c.repare ? ' (réparé)' : ''}</span>)}</div>}
            {u.etat.ions && <p className="trv-alerte">Ions : Poussée −{u.etat.ions.valeur} ou {u.etat.ions.valeur} système(s) d’armes hors ligne, au choix, jusqu’au round {u.etat.ions.fin}.</p>}
            {u.etat.expositions > 0 && <p className="trv-alerte">Radiations : {u.etat.expositions} exposition{u.etat.expositions > 1 ? 's' : ''}{u.etat.expositions >= 5 ? ' — équipage neutralisé' : ''}.</p>}
            {!fiche.ciblage && <p className="trv-alerte">Ciblage impossible (capteurs ou énergie).</p>}
            <div className="trv-ligne">
                {!esc && <button type="button" onClick={() => void envoyer('flotte-reserve', { unite: u.id })}>{u.reserve ? 'Première ligne' : 'En réserve'}</button>}
                <button type="button" onClick={() => void envoyer('flotte-quitter', { unite: u.id })}>{u.etat.parti ? 'Revient' : 'Quitte la bataille'}</button>
                {esc && !u.lance && f.phase === 'manoeuvre' && <button type="button" onClick={() => void envoyer('flotte-lancer', { unite: u.id })}>Lancer</button>}
            </div>
            {ouverte && <FicheDeLUnite u={u} f={f} envoyer={envoyer} />}
        </div>
    );
}

function AjouterUneUnite({ camp, envoyer, aUnVaisseau }: { camp: Camp; envoyer: Envoyer; aUnVaisseau: boolean }) {
    const [source, setSource] = useState('corvette-de-patrouille');
    const [type, setType] = useState<'vaisseau' | 'escadron'>('vaisseau');
    const ajouter = () => void envoyer('flotte-unite', { camp, type, ...(source === 'voyageurs' ? { voyageurs: true } : source === 'libre' ? {} : { modele: source }) });
    return (
        <div className="trv-ligne">
            <select aria-label={`Type d’unité, camp ${camp}`} value={type} onChange={e => setType(e.target.value as 'vaisseau' | 'escadron')}>
                <option value="vaisseau">Vaisseau</option><option value="escadron">Escadron de chasseurs</option>
            </select>
            <select aria-label={`Fiche de départ, camp ${camp}`} value={source} onChange={e => setSource(e.target.value)}>
                {aUnVaisseau && type === 'vaisseau' && <option value="voyageurs">Le vaisseau des Voyageurs</option>}
                <option value="libre">Fiche vierge</option>
                {VAISSEAUX_DU_LIVRE.map(m => <option key={m.id} value={m.id}>{m.nom} — {m.tonnage} t</option>)}
            </select>
            <button type="button" onClick={ajouter}>Ajouter</button>
        </div>
    );
}

function ColonneDeFlotte({ camp, f, vue, envoyer }: { camp: Camp; f: VueDeLaFlotte; vue: VueVaisseau; envoyer: Envoyer }) {
    const k = f.camps[camp];
    const unites = f.unites.filter(u => u.camp === camp);
    const ligne = unites.filter(u => u.type === 'vaisseau' && !u.reserve), escadrons = unites.filter(u => u.type === 'escadron'), reserve = unites.filter(u => u.type === 'vaisseau' && u.reserve);
    const moral = f.moralMd[camp];
    return (
        <div className="trv-colonne" data-flotte={camp}>
            <div className="trv-ligne trv-entre">
                <h3><input aria-label={`Nom de la flotte ${camp}`} className="trv-nom-du-monde" defaultValue={k.nom} onBlur={e => e.target.value.trim() && e.target.value !== k.nom && void envoyer('flotte-camp', { camp, nom: e.target.value })} /></h3>
                <span className="trv-mono">Init. {k.initiative ?? '—'} · Poussée {f.pousseeDesFlottes[camp]}{f.round ? ` (${k.pousseeRestante} restante)` : ''}{moral ? ` · Moral MD ${signe(moral.md)}` : ''}</span>
            </div>
            {k.rompt && <p className="trv-rappel">Rompt le combat : MD défensif −1, pas d’arme spinale (p. 120).</p>}
            {k.dispersion && <p className="trv-rappel">{k.dispersion.texte} (jusqu’au round {k.dispersion.fin}).</p>}
            {ligne.map(u => <CarteDUnite key={u.id} u={u} f={f} envoyer={envoyer} />)}
            <h4>Escadrons de chasseurs</h4>
            {escadrons.length ? escadrons.map(u => <CarteDUnite key={u.id} u={u} f={f} envoyer={envoyer} />) : <p className="trv-discret">Aucun.</p>}
            <details>
                <summary>Réserve ({reserve.length})</summary>
                {reserve.map(u => <CarteDUnite key={u.id} u={u} f={f} envoyer={envoyer} />)}
            </details>
            <AjouterUneUnite camp={camp} envoyer={envoyer} aUnVaisseau={!!vue.vaisseau} />
        </div>
    );
}

function Initiative({ f, envoyer }: { f: VueDeLaFlotte; envoyer: Envoyer }) {
    const [tactique, setTactique] = useState('');
    const [total, setTotal] = useState('');
    return (
        <div className="trv-carte" data-initiative-de-flotte>
            <h4>Initiative de flotte</h4>
            <p className="trv-discret">2D + Compétence + Poussée de la flotte + MD offensif, une fois par flotte (moyennes), plus l’Effet de Tactique (navale) du commandant (p. 113).</p>
            <div className="trv-ligne trv-entre">{f.camps.a.nom} : Effet de Tactique <input type="number" aria-label="Effet de Tactique (navale)" className="trv-petit" value={tactique} onChange={e => setTactique(e.target.value)} /></div>
            <div className="trv-ligne trv-entre">2D lancés à la table (sinon tirés) <input type="number" aria-label="2D de l’Initiative" className="trv-petit" value={total} onChange={e => setTotal(e.target.value)} /></div>
            <div className="trv-ligne trv-entre">{f.camps.b.nom} : Tactique (navale) du commandant
                <Nombre label="Tactique du commandant adverse" valeur={f.camps.b.commandant.tactique} vide envoyer={n => void envoyer('flotte-camp', { camp: 'b', tactique: n })} />
                Leadership <Nombre label="Leadership du commandant adverse" valeur={f.camps.b.commandant.leadership} vide envoyer={n => void envoyer('flotte-camp', { camp: 'b', leadership: n })} />
            </div>
            <button type="button" className="trv-principal" onClick={() => void envoyer('flotte-initiative', { ...(tactique.trim() ? { tactique: entier(tactique) } : {}), ...(total.trim() ? { total: entier(total) } : {}) })}>Lancer l’Initiative</button>
        </div>
    );
}

function Manoeuvre({ f, envoyer }: { f: VueDeLaFlotte; envoyer: Envoyer }) {
    const [poussee, setPoussee] = useState('1');
    const [qui, setQui] = useState('a');
    const escadrons = f.unites.filter(u => u.type === 'escadron' && u.lance && f.fiches[u.id]!.enLigne);
    const bouger = (sens: 'rapprocher' | 'eloigner') => void envoyer('flotte-manoeuvre', { poussee: Math.max(1, entier(poussee, 1)), sens, ...(qui === 'a' || qui === 'b' ? { camp: qui } : { unite: qui }) });
    return (
        <div className="trv-carte" data-manoeuvre-de-flotte>
            <h4>Manœuvre</h4>
            <p className="trv-discret">La flotte bouge d’un bloc, à la Poussée de son vaisseau le plus lent ; la Poussée se cumule d’un round à l’autre ; les escadrons lancés manœuvrent seuls (p. 113-115).</p>
            <div className="trv-ligne">
                <select aria-label="Qui manœuvre" value={qui} onChange={e => setQui(e.target.value)}>
                    <option value="a">{f.camps.a.nom}</option><option value="b">{f.camps.b.nom}</option>
                    {escadrons.map(u => <option key={u.id} value={u.id}>{u.nom} ({u.etat.pousseeRestante} de Poussée)</option>)}
                </select>
                <input type="number" aria-label="Poussée allouée" className="trv-petit" min={1} value={poussee} onChange={e => setPoussee(e.target.value)} />
                <button type="button" onClick={() => bouger('rapprocher')}>Se rapprocher</button>
                <button type="button" onClick={() => bouger('eloigner')}>S’éloigner</button>
            </div>
            <div className="trv-ligne">Terrain céleste (MD défensif) :
                {(['a', 'b'] as const).map(c => <label key={c}>{f.camps[c].nom} <Nombre label={`Terrain céleste, ${f.camps[c].nom}`} valeur={f.camps[c].terrain} envoyer={n => void envoyer('flotte-camp', { camp: c, terrain: n ?? 0 })} /></label>)}
            </div>
        </div>
    );
}

/** **Le tir** (p. 115-117) : aucun jet pour toucher, sauf la spinale ; le calcul détaillé part au journal. */
function Tir({ f, envoyer }: { f: VueDeLaFlotte; envoyer: Envoyer }) {
    const tireurs = f.unites.filter(u => f.fiches[u.id]!.enLigne && (u.armes.length || u.missiles.length));
    const [source, setSource] = useState('');
    const [arme, setArme] = useState('');
    const [cible, setCible] = useState('');
    const [nombre, setNombre] = useState('');
    const [effet, setEffet] = useState('');
    const u = tireurs.find(x => x.id === source) ?? tireurs[0];
    if (!u) return <div className="trv-carte"><p className="trv-discret">Aucune unité armée en ligne.</p></div>;
    const cibles = f.unites.filter(x => x.camp !== u.camp && f.fiches[x.id]!.enLigne);
    const c = cibles.find(x => x.id === cible) ?? cibles[0];
    const systemes = [...u.armes.filter(a => ['ok', 'md-1'].includes(a.etat)).map(a => ({ id: a.id, missile: false, libelle: `${F.NOM_DES_SYSTEMES[a.systeme]} — ${F.NOM_DES_ARMES_DE_FLOTTE[a.arme]} × ${a.nombre}` })),
        ...u.missiles.filter(m => m.quantite > 0).map(m => ({ id: m.id, missile: true, libelle: `${C.MUNITIONS[m.type]!.nom} — ${fmt(m.quantite)}` }))];
    const s = systemes.find(x => x.id === arme) ?? systemes[0];
    const a = s && !s.missile ? u.armes.find(x => x.id === s.id) : null;
    return (
        <div className="trv-carte" data-tir-de-flotte>
            <h4>Résolution du tir</h4>
            <div className="trv-ligne trv-entre">Source <select aria-label="Unité qui tire" value={u.id} onChange={e => setSource(e.target.value)}>{tireurs.map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}</select></div>
            <div className="trv-ligne trv-entre">Système <select aria-label="Système d’armes engagé" value={s?.id ?? ''} onChange={e => setArme(e.target.value)}>{systemes.map(x => <option key={x.id} value={x.id}>{x.libelle}</option>)}</select></div>
            <div className="trv-ligne trv-entre">Cible <select aria-label="Cible désignée" value={c?.id ?? ''} onChange={e => setCible(e.target.value)}>{cibles.map(x => <option key={x.id} value={x.id}>{x.nom} (MD déf. {f.fiches[x.id]!.mdDefensifRound}, blindage {f.fiches[x.id]!.blindageFlotte})</option>)}</select></div>
            <div className="trv-ligne trv-entre">{s?.missile ? 'Missiles lancés' : 'Batterie (vide = tout le système)'} <input type="number" aria-label="Nombre d’armes ou de missiles" className="trv-petit" min={1} value={nombre} onChange={e => setNombre(e.target.value)} /></div>
            {a?.systeme === 'spinale' && u.camp === 'a' && <div className="trv-ligne trv-entre">Effet du jet (spinale, sinon tiré) <input type="number" aria-label="Effet de la spinale" className="trv-petit" value={effet} onChange={e => setEffet(e.target.value)} /></div>}
            {a && c && a.systeme !== 'spinale' && !F.ARMES_DE_FLOTTE[a.systeme][a.arme]!.ion && (() => {
                const fa = F.facteurDAttaque({ mdOffensif: f.fiches[u.id]!.mdOffensifRound, mdDefensif: f.fiches[c.id]!.mdDefensifRound, zone: F.zoneEntre(f, u, c), systeme: a.systeme, tonnageCible: c.tonnage });
                const n = nombre.trim() ? entier(nombre, 1) : a.nombre * (u.type === 'escadron' ? u.chasseurs - u.etat.perdus : 1);
                const d = F.degatsStandard({ systeme: a.systeme, arme: a.arme, nombre: n, blindage: f.fiches[c.id]!.blindageFlotte, facteur: fa.facteur, reflec: c.traits.reflec });
                return <p className="trv-rappel trv-mono" data-formule-de-tir>({F.ARMES_DE_FLOTTE[a.systeme][a.arme]!.degats} − {a.arme === 'mesons' ? 0 : f.fiches[c.id]!.blindageFlotte}) × {F.MULTIPLICATEUR_DE_FLOTTE[a.systeme]} × {n} = {fmt(d.sousTotal)} ; facteur {fa.facteur} → × {F.multiplicateurDEfficacite(fa.facteur)} = {fmt(d.final)} (avant écrans et sable)</p>;
            })()}
            <button type="button" className="trv-principal" disabled={!s || !c}
                onClick={() => void envoyer(s!.missile ? 'flotte-salve' : 'flotte-tir', s!.missile
                    ? { source: u.id, missileId: s!.id, cible: c!.id, nombre: Math.max(1, entier(nombre, 1)) }
                    : { source: u.id, armeId: s!.id, cible: c!.id, ...(nombre.trim() ? { nombre: entier(nombre, 1) } : {}), ...(effet.trim() ? { effet: entier(effet) } : {}) }).then(ok => { if (ok) { setNombre(''); setEffet(''); } })}>
                {s?.missile ? 'Lancer la salve' : `Résoudre le tir${c ? ` sur ${c.nom}` : ''}`}
            </button>
        </div>
    );
}

function SalvesEnVol({ f, envoyer }: { f: VueDeLaFlotte; envoyer: Envoyer }) {
    const [defense, setDefense] = useState<Record<string, string>>({});
    const nom = (id: string) => f.unites.find(u => u.id === id)?.nom ?? '—';
    return (
        <div className="trv-carte" data-salves-de-flotte>
            <h4>Salves en vol</h4>
            {f.salves.length === 0 ? <p className="trv-discret">Aucune salve en vol.</p> : f.salves.map(s => (
                <div key={s.id} className="trv-etape">
                    <div className="trv-mono">{nom(s.source)} → {nom(s.cible)} : {fmt(s.nombre)} × {C.MUNITIONS[s.type]!.nom.toLowerCase()}, {s.arrivee <= f.round ? 'frappe ce round' : `impact au round ${s.arrivee}`}</div>
                    {f.phase === 'attaque' && s.arrivee <= f.round && (
                        <div className="trv-ligne">
                            Défense de salve dépensée <input type="number" aria-label="Défense de salve dépensée" className="trv-petit" placeholder="toute" value={defense[s.id] ?? ''} onChange={e => setDefense({ ...defense, [s.id]: e.target.value })} />
                            <button type="button" className="trv-principal" onClick={() => void envoyer('flotte-impact', { salveId: s.id, ...((defense[s.id] ?? '').trim() ? { defense: entier(defense[s.id]!) } : {}) })}>Impact</button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

function Actions({ f, envoyer }: { f: VueDeLaFlotte; envoyer: Envoyer }) {
    const reparables = f.unites.filter(u => f.fiches[u.id]!.enLigne || u.reserve).flatMap(u => (Object.entries(u.etat.critiques) as [Localisation, { severite: number; repare: boolean }][])
        .filter(([l, c]) => !c.repare && ['capteurs', 'generateur', 'propulseur-m', 'propulseur-s', 'passerelle', 'arme'].includes(l))
        .map(([l, c]) => ({ cle: `${u.id}|${l}`, u, l, libelle: `${u.nom} — ${C.NOM_DES_LOCALISATIONS[l]} ${c.severite} (${f.fiches[u.id]!.reparation} point${f.fiches[u.id]!.reparation > 1 ? 's' : ''} ce round)` })));
    const [rep, setRep] = useState('');
    const [lead, setLead] = useState('');
    const [tac, setTac] = useState('');
    const [rec, setRec] = useState({ unite: '', pc: '0', pp: '0', effet: '' });
    const r = reparables.find(x => x.cle === rep) ?? reparables[0];
    const enVol = f.unites.filter(u => u.type === 'escadron' && u.lance && u.porteur && f.fiches[u.id]!.enLigne);
    const esc = enVol.find(u => u.id === rec.unite) ?? enVol[0];
    return (
        <>
            <div className="trv-carte" data-reparation-de-flotte>
                <h4>Réparations</h4>
                <p className="trv-discret">2 × Compétence + Auto-réparation points par round ; un point par niveau de Sévérité ; le détruit attend un chantier (p. 119-120).</p>
                {!r ? <p className="trv-discret">Rien à réparer.</p> : (
                    <div className="trv-ligne">
                        <select aria-label="Système à réparer" value={r.cle} onChange={e => setRep(e.target.value)}>{reparables.map(x => <option key={x.cle} value={x.cle}>{x.libelle}</option>)}</select>
                        <button type="button" onClick={() => void envoyer('flotte-reparer', { unite: r.u.id, localisation: r.l })}>Réparer</button>
                    </div>
                )}
            </div>
            <div className="trv-carte" data-moral-du-round>
                <h4>Moral du round</h4>
                {(['a', 'b'] as const).map(c => {
                    const k = f.camps[c], m = f.moralMd[c];
                    return (
                        <div key={c} className="trv-etape">
                            <strong>{k.nom}</strong>{m && <span className="trv-mono"> : MD {signe(m.md)}{m.lignes.length ? ` (${m.lignes.map(x => `${signe(x.md)} ${x.raison}`).join(', ')})` : ''}</span>}
                            <div className="trv-ligne">
                                <button type="button" onClick={() => void envoyer('flotte-moral', { camp: c })}>Test de Moral</button>
                                {k.moral && <>
                                    <span className="trv-mono">2D ({k.moral.jet.join(' + ')}) {signe(k.moral.md)} = {k.moral.total} — Compétence au round {k.moral.round} :</span>
                                    <select aria-label={`Compétence du round, ${k.nom}`} value={k.moral.competence} onChange={e => void envoyer('flotte-moral-competence', { camp: c, competence: Number(e.target.value) })}>
                                        {[-2, -1, 0, 1, 2].map(n => <option key={n} value={n}>{signe(n)}</option>)}
                                    </select>
                                </>}
                                <button type="button" onClick={() => void envoyer('flotte-rompre', { camp: c })}>{k.rompt ? 'Reprendre le combat' : 'Rompre le combat'}</button>
                            </div>
                        </div>
                    );
                })}
                <p className="trv-discret">Le livre ne chiffre pas l’effet du Moral (p. 120) : tu fixes la Compétence de la flotte pour le round suivant.</p>
            </div>
            <div className="trv-carte" data-dispersion>
                <h4>Disperser ou rallier</h4>
                <p className="trv-discret">Leadership Moyenne (8+), puis Tactique (navale) Difficile (10+) avec le MD de la chaîne (p. 120). Effets des Voyageurs saisis ; l’adversaire est tiré.</p>
                <div className="trv-ligne">Leadership, Effet <input type="number" aria-label="Effet de Leadership" className="trv-petit" value={lead} onChange={e => setLead(e.target.value)} />
                    Tactique, Effet <input type="number" aria-label="Effet de Tactique (navale)" className="trv-petit" value={tac} onChange={e => setTac(e.target.value)} /></div>
                <div className="trv-ligne">
                    {(['disperser', 'rallier'] as const).map(mode => <button key={mode} type="button" disabled={lead.trim() === '' || tac.trim() === ''} onClick={() => void envoyer('flotte-disperser', { camp: 'a', mode, leadership: entier(lead), tactique: entier(tac) })}>{mode === 'disperser' ? 'Disperser' : 'Rallier'} ({f.camps.a.nom})</button>)}
                    <button type="button" onClick={() => void envoyer('flotte-disperser', { camp: 'b', mode: 'disperser' })}>Disperser ({f.camps.b.nom})</button>
                </div>
            </div>
            {esc && (
                <div className="trv-carte" data-recuperation>
                    <h4>Récupérer un escadron</h4>
                    <p className="trv-discret">Pilote Routine (6+), MD−1 par point de Poussée du chasseur et du porte-vaisseaux ce round ; un échec coûte 1D × leur Poussée à chacun (p. 102).</p>
                    <div className="trv-ligne">
                        <select aria-label="Escadron à récupérer" value={esc.id} onChange={e => setRec({ ...rec, unite: e.target.value })}>{enVol.map(u => <option key={u.id} value={u.id}>{u.nom}</option>)}</select>
                        Poussée chasseur <input type="number" aria-label="Poussée du chasseur" className="trv-petit" value={rec.pc} onChange={e => setRec({ ...rec, pc: e.target.value })} />
                        porteur <input type="number" aria-label="Poussée du porteur" className="trv-petit" value={rec.pp} onChange={e => setRec({ ...rec, pp: e.target.value })} />
                        {esc.camp === 'a' && <>Effet <input type="number" aria-label="Effet de Pilote" className="trv-petit" value={rec.effet} onChange={e => setRec({ ...rec, effet: e.target.value })} /></>}
                        <button type="button" onClick={() => void envoyer('flotte-recuperer', { unite: esc.id, pousseeChasseur: entier(rec.pc), pousseePorteur: entier(rec.pp), ...(rec.effet.trim() ? { effet: entier(rec.effet) } : {}) })}>Apponter</button>
                    </div>
                </div>
            )}
        </>
    );
}

function Commencer({ envoyer }: { envoyer: Envoyer }) {
    const [nomA, setNomA] = useState('Flotte des Voyageurs');
    const [nomB, setNomB] = useState('Flotte adverse');
    const [zone, setZone] = useState<ZoneDePortee>('tres-longue');
    return (
        <div className="trv-carte" data-commencer-la-bataille>
            <h4>Bataille de flottes</h4>
            <p>Pour une douzaine de vaisseaux ou plus : chaque vaisseau tient en une fiche calculée, les tirs se résolvent sans jet pour toucher, sauf la spinale (Garde Haute p. 103). La plupart des rencontres commencent à Très longue ou Lointaine (p. 113).</p>
            <div className="trv-ligne"><input aria-label="Nom de la flotte des Voyageurs" value={nomA} onChange={e => setNomA(e.target.value)} /> contre <input aria-label="Nom de la flotte adverse" value={nomB} onChange={e => setNomB(e.target.value)} /></div>
            <div className="trv-ligne">Portée de départ <select aria-label="Portée de départ de la bataille" value={zone} onChange={e => setZone(e.target.value as ZoneDePortee)}>{C.ZONES.map(z => <option key={z} value={z}>{C.NOM_DES_ZONES[z]}</option>)}</select>
                <button type="button" className="trv-principal" onClick={() => void envoyer('flotte-commencer', { nomA, nomB, zone })}>Commencer la bataille</button></div>
        </div>
    );
}

/** **L'onglet Flotte du pupitre.** Ses gestes partent par la commande unique « flotte » (champ `geste`). */
export function FlotteTraveller({ vue, envoyer: envoyerAuModule }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const envoyer: Envoyer = (id, charge) => envoyerAuModule('flotte', { ...(charge as Record<string, unknown> ?? {}), geste: id.replace(/^flotte-/, '') });
    const f = vue.flotte;
    if (!f) return <div data-flotte-traveller><Commencer envoyer={envoyer} /><Journal vue={vue} /></div>;
    const ordre = (['a', 'b'] as const).filter(c => f.camps[c].initiative !== null).sort((x, y) => f.camps[y].initiative! - f.camps[x].initiative!).map(c => `${f.camps[c].nom} (${f.camps[c].initiative})`).join(', ');
    return (
        <div data-flotte-traveller>
            <div className="trv-barre-etat trv-ligne trv-entre" data-etat-de-la-bataille>
                <span className="trv-mono">{f.phase === 'preparation' ? 'Préparation — forme les flottes, choisis les vaisseaux amiraux, puis lance l’Initiative' : `Round ${f.round} — étape ${{ manoeuvre: 'de manœuvre', attaque: 'd’attaque', actions: 'des actions' }[f.phase]} — ordre : ${ordre}`}</span>
                <span className="trv-ligne">
                    {f.phase !== 'preparation' && <button type="button" className="trv-principal" onClick={() => void envoyer('flotte-phase')}>Étape suivante</button>}
                    <button type="button" onClick={() => void envoyer('flotte-terminer')}>Fin de la bataille</button>
                </span>
            </div>
            <PisteDesPortees f={f} />
            {f.phase !== 'preparation' && <div className="trv-phases" role="list">{PHASES.map(([p, nom]) => <span key={p} role="listitem" className={f.phase === p ? 'trv-phase-courante' : ''}>{nom}</span>)}</div>}
            <div className="trv-flotte-camps">
                <ColonneDeFlotte camp="a" f={f} vue={vue} envoyer={envoyer} />
                <ColonneDeFlotte camp="b" f={f} vue={vue} envoyer={envoyer} />
            </div>
            <div className="trv-flotte-camps">
                <div className="trv-colonne">
                    {f.phase === 'preparation' && <Initiative f={f} envoyer={envoyer} />}
                    {f.phase === 'manoeuvre' && <Manoeuvre f={f} envoyer={envoyer} />}
                    {f.phase === 'attaque' && <Tir f={f} envoyer={envoyer} />}
                    {f.phase === 'actions' && <Actions f={f} envoyer={envoyer} />}
                </div>
                <div className="trv-colonne">
                    <SalvesEnVol f={f} envoyer={envoyer} />
                    <Journal vue={vue} />
                </div>
            </div>
        </div>
    );
}

function Journal({ vue }: { vue: VueVaisseau }) {
    return <div className="trv-journal" data-journal-de-flotte>{vue.journal.length === 0 ? <p>—</p> : [...vue.journal].reverse().slice(0, 14).map((l, i) => <p key={i}>{l}</p>)}</div>;
}

/** **La bataille vue de la tablette** : lecture seule, sans le vaisseau amiral adverse (p. 113). */
export function FlotteEquipage({ vue }: { vue: VueVaisseau }) {
    const f = vue.flotte;
    if (!f) return null;
    return (
        <div data-flotte-equipage>
            <div className="trv-bandeau">Bataille de flottes — {f.phase === 'preparation' ? 'préparation' : `round ${f.round}`} — Portée {C.NOM_DES_ZONES[f.zone]}</div>
            {(['a', 'b'] as const).map(c => (
                <div key={c}>
                    <h4>{f.camps[c].nom}</h4>
                    {f.unites.filter(u => u.camp === c && !u.reserve).map(u => (
                        <div key={u.id} className="trv-jauge" data-jauge={u.nom}>
                            <div className="trv-jauge-tete"><span>{f.camps[c].amiral === u.id ? '★ ' : ''}{u.nom}{f.fiches[u.id]!.elimine ? ' — hors de combat' : ''}{u.type === 'escadron' ? ` (${u.chasseurs - u.etat.perdus} chasseurs)` : ''}</span><span className="trv-valeur">{fmt(f.fiches[u.id]!.coqueRestante)} / {fmt(f.fiches[u.id]!.coqueAjustee)}</span></div>
                            <Jauge valeur={f.fiches[u.id]!.coqueRestante} max={f.fiches[u.id]!.coqueAjustee} />
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}
