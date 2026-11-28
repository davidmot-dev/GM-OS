import { useState } from 'react';
import type { Adversaire, Localisation, Monture, TypeDArme, TypeDeMonture, VueVaisseau, ZoneDePortee } from '../../../../outils/traveller/vaisseau/moteur.mjs';
import { VAISSEAUX_DU_LIVRE } from '../../../../outils/traveller/vaisseau/moteur.mjs';
import * as C from '../../../../outils/traveller/vaisseau/combat.mjs';

/**
 * **Combat spatial et abordages — Traveller** (TRV-M3, 28/11/2026 ; spécification
 * `documentation/Planning/2026-11-28-traveller-combat-spatial.md`). Dessin Stitch « Pupitre du meneur —
 * Combat » choisi par David le 28/11 (« Oui, deux corrections ») : trois colonnes — les vaisseaux ; le
 * round (phases, attaques, salves) ; les actions et l'abordage. Le meneur saisit l'Effet des Voyageurs ;
 * le moteur tire les adversaires, les dégâts, les critiques (« Voyageurs : Effet saisi ; adversaires :
 * tirés »). Livre de règles v2.2, p. 160-170.
 *
 * TRV-M5 (28/11/2026, « Armes + flottes + escadrons ») : montures et armes de *Garde Haute* (baies,
 * spinales, batteries, écrans) dans les menus existants, munitions à charger, réactions des batteries,
 * répulseurs et écrans, escadrons de chasseurs adverses (Garde Haute p. 26-41, 100-101).
 */
type Envoyer = (id: string, charge?: unknown) => Promise<boolean>;
type Navire = { id: string; nom: string; n: { armes: Monture[]; critiques: Partial<Record<Localisation, { severite: number; reparee: boolean; rounds: number }>>; coque: number; coqueMax: number; blindage: number; poussee: number; pousseeMax: number; energie: number; tonnage: number; nt: number } };

const entier = (t: string, defaut = 0) => (t.trim() !== '' && Number.isFinite(Number(t)) ? Math.trunc(Number(t)) : defaut);
const signe = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
const PHASES = [['manoeuvre', 'Manœuvre'], ['attaque', 'Attaque'], ['actions', 'Actions']] as const;
const ARMES = Object.entries(C.ARMES) as [TypeDArme, (typeof C.ARMES)[TypeDArme]][];
const MONTURES = Object.entries(C.MONTURES) as [TypeDeMonture, (typeof C.MONTURES)[TypeDeMonture]][];
const LOCALISATIONS = Object.entries(C.NOM_DES_LOCALISATIONS) as [Localisation, string][];
const nomArme = (a: TypeDArme) => C.ARMES[a]?.nom ?? a;

const tire = (a: TypeDArme) => !!C.ARMES[a]?.portee && !C.ARMES[a]!.repulseur;
const nomMunition = (m: Monture) => (m.munition ? C.MUNITIONS[m.munition]?.nom.toLowerCase() ?? '' : '');
/** Les armes qui tirent d'une monture, par type : « 3 × Laser à faisceau (tourelle triple) ». */
function tirsPossibles(armes: Monture[]) {
    return armes.flatMap(m => [...new Set(m.armes)].filter(tire).map(a => {
        const n = m.armes.filter((x, i) => x === a && ['ok', 'md-1'].includes(m.etats[i]!)).length;
        return { cle: `${m.id}|${a}`, montureId: m.id, arme: a, n, m,
            libelle: `${n > 1 ? `${n} × ` : ''}${nomArme(a)}${m.monture === 'spinale' ? ` ×${m.facteur}` : ''} (${C.MONTURES[m.monture].nom.toLowerCase()})${C.ARMES[a]!.missile ? ` — ${m.munitions} × ${nomMunition(m)}` : ''}` };
    })).filter(x => x.n > 0);
}
/** Les montures d'un camp qui réagissent : batteries de défense, répulseurs (Garde Haute p. 34, 40). */
const reactions = (armes: Monture[], quoi: 'batterie' | 'repulseur') =>
    armes.filter(m => m.armes.some((a, i) => (quoi === 'batterie' ? C.ARMES[a]?.famille === 'batterie' : !!C.ARMES[a]?.repulseur) && ['ok', 'md-1'].includes(m.etats[i]!)));
const nbEcrans = (armes: Monture[], type: 'mesons' | 'nucleaire') => armes.filter(m => m.armes.some((a, i) => C.ARMES[a]?.ecran === type && ['ok', 'md-1'].includes(m.etats[i]!))).length;

function Jauge({ valeur, max }: { valeur: number; max: number }) {
    return <div className="trv-jauge-barre"><span style={{ width: `${max > 0 ? Math.max(0, Math.min(100, (valeur / max) * 100)) : 0}%` }} /></div>;
}

/** Les armes montées : chaque place d'une monture se choisit ; on ajoute ou retire une monture. */
function Armement({ qui, n, envoyer }: { qui: string; n: Navire['n']; envoyer: Envoyer }) {
    const [monture, setMonture] = useState<TypeDeMonture>('tourelle-simple');
    const [arme, setArme] = useState('');
    const [facteur, setFacteur] = useState('1');
    const permises = ARMES.filter(([a]) => C.armePermise(monture, a));
    const choisie = permises.some(([a]) => a === arme) ? arme : permises[0]?.[0] ?? '';
    const unique = C.MONTURES[monture].places === 1 && !C.MONTURES[monture].tourelle;
    const pris = n.armes.reduce((s, m) => s + C.pointsDeLaMonture(m), 0);
    return (
        <>
            <table data-armement={qui}>
                <thead><tr><th>Monture</th><th>Armes</th><th>Réserve</th><th /></tr></thead>
                <tbody>
                    {n.armes.length === 0 ? <tr><td colSpan={4} className="trv-discret">Aucune arme montée.</td></tr> : n.armes.map(m => (
                        <tr key={m.id}>
                            <td>{C.MONTURES[m.monture].nom}</td>
                            <td>
                                {Array.from({ length: C.MONTURES[m.monture].places }, (_, place) => (
                                    <div key={place} className="trv-ligne">
                                        <select aria-label={`${C.MONTURES[m.monture].nom}, place ${place + 1}`} value={m.armes[place] ?? ''}
                                            onChange={e => void envoyer('armer', { vaisseau: qui, montureId: m.id, place: Math.min(place, m.armes.length), arme: e.target.value || null })}>
                                            <option value="">— vide —</option>
                                            {ARMES.filter(([a]) => C.armePermise(m.monture, a)).map(([a, d]) => <option key={a} value={a}>{d.nom}</option>)}
                                        </select>
                                        {m.etats[place] && m.etats[place] !== 'ok' && <span className="trv-alerte">{{ 'md-1': 'MD−1', desactivee: 'désactivée', detruite: 'détruite' }[m.etats[place]!]}</span>}
                                    </div>
                                ))}
                            </td>
                            <td className="trv-mono">
                                {m.munition && (
                                    <select aria-label={`Munition, ${C.MONTURES[m.monture].nom.toLowerCase()}`} value={m.munition}
                                        onChange={e => void envoyer('charger', { vaisseau: qui, montureId: m.id, munition: e.target.value })}>
                                        {C.munitionsPossibles(m.armes.find(a => C.ARMES[a]?.missile)!).map(x => <option key={x} value={x}>{C.MUNITIONS[x]!.nom} (NT {C.MUNITIONS[x]!.nt})</option>)}
                                    </select>
                                )}
                                {m.munition ? ` ${m.munitions}` : ''}{m.armes.includes('lance-sable') ? ` ${m.sable} sable` : ''}
                                {m.monture === 'spinale' && <> facteur <input type="number" aria-label="Facteur de la spinale" className="trv-petit" min={1} value={m.facteur}
                                    onChange={e => void envoyer('charger', { vaisseau: qui, montureId: m.id, munition: null, facteur: Math.max(1, entier(e.target.value, 1)) })} /></>}
                            </td>
                            <td><button type="button" aria-label={`Retirer la ${C.MONTURES[m.monture].nom.toLowerCase()}`} onClick={() => void envoyer('retirer-monture', { vaisseau: qui, montureId: m.id })}>×</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="trv-ligne">
                <select aria-label="Monture à ajouter" value={monture} onChange={e => setMonture(e.target.value as TypeDeMonture)}>
                    {MONTURES.map(([k, d]) => <option key={k} value={k}>{d.nom}</option>)}
                </select>
                {unique && (
                    <select aria-label="Arme de la monture" value={choisie} onChange={e => setArme(e.target.value)}>
                        {permises.map(([a, d]) => <option key={a} value={a}>{d.nom} (NT {d.nt})</option>)}
                    </select>
                )}
                {monture === 'spinale' && <input type="number" aria-label="Facteur" className="trv-petit" min={1} value={facteur} onChange={e => setFacteur(e.target.value)} />}
                <button type="button" onClick={() => void envoyer('monture', { vaisseau: qui, monture, ...(unique && choisie ? { arme: choisie } : {}), ...(monture === 'spinale' ? { facteur: Math.max(1, entier(facteur, 1)) } : {}) })}>Ajouter</button>
                <span className="trv-discret" data-points-d-emport>Points d’emport : {pris} / {C.pointsDEmport(n.tonnage)} (un par 100 t, Garde Haute p. 26)</span>
            </div>
        </>
    );
}

function Critiques({ n }: { n: Navire['n'] }) {
    const liste = Object.entries(n.critiques) as [Localisation, { severite: number; reparee: boolean }][];
    return <p className="trv-discret">Coups critiques : {liste.length ? liste.map(([l, c]) => `${C.NOM_DES_LOCALISATIONS[l]} ${c.severite}${c.reparee ? ' (réparé)' : ''}`).join(', ') : 'aucun'}</p>;
}

function CarteDesVoyageurs({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const v = vue.vaisseau!, k = vue.combat;
    return (
        <div className="trv-carte" data-vaisseau-combat="voyageurs">
            <h4>{v.nom} — {v.modele ? VAISSEAUX_DU_LIVRE.find(m => m.id === v.modele)?.nom : 'vaisseau libre'}, {v.tonnage} t</h4>
            <div className="trv-jauge-tete"><span>Coque</span><span className="trv-valeur">{v.coque} / {v.coqueMax}</span></div>
            <Jauge valeur={v.coque} max={v.coqueMax} />
            <div className="trv-ligne trv-entre trv-mono"><span>Blindage : {v.blindage}</span><span>Énergie : {v.energie}</span><span>NT {v.nt}</span></div>
            <div className="trv-mono">Poussée : {v.poussee} / {v.pousseeMax}{k ? ` (${k.voyageurs.pousseeRestante} restante${k.voyageurs.pousseeRestante > 1 ? 's' : ''} ce round)` : ''}</div>
            {v.propulseurSHorsService && <p className="trv-alerte">Propulseur-S hors service.</p>}
            <Critiques n={v} />
            <Armement qui="voyageurs" n={v} envoyer={envoyer} />
        </div>
    );
}

function CarteDAdversaire({ a, vue, envoyer }: { a: Adversaire; vue: VueVaisseau; envoyer: Envoyer }) {
    const k = vue.combat!;
    const [poussee, setPoussee] = useState('1');
    const seuil = C.POUSSEE_DE_LA_ZONE[a.zone];
    const vers = a.accumule > 0 ? C.ZONES[C.rangDeZone(a.zone) - 1] : a.accumule < 0 ? C.ZONES[C.rangDeZone(a.zone) + 1] : null;
    const bouger = (vaisseau: string, sens: 'rapprocher' | 'eloigner') => void envoyer('manoeuvre', { vaisseau, sens, poussee: Math.max(1, entier(poussee, 1)), ...(vaisseau === 'voyageurs' ? { adversaire: a.id } : {}) });
    return (
        <div className={`trv-carte${a.detruit ? ' trv-faite' : ''}`} data-vaisseau-combat={a.id}>
            <div className="trv-ligne trv-entre">
                <h4>{a.nom} — {a.modele ? VAISSEAUX_DU_LIVRE.find(m => m.id === a.modele)?.nom : 'vaisseau libre'}, {a.tonnage} t{a.detruit ? ' — détruit' : ''}</h4>
                <button type="button" aria-label={`Retirer ${a.nom}`} onClick={() => void envoyer('retirer-adversaire', { id: a.id })}>×</button>
            </div>
            <div className="trv-ligne">
                {(['pilote', 'artilleur', 'tactique', 'electronique', 'ingenieur'] as const).map(c => (
                    <label key={c} className="trv-mono">{{ pilote: 'Pilote', artilleur: 'Artilleur', tactique: 'Tactique', electronique: 'Électronique', ingenieur: 'Ingénieur' }[c]}{' '}
                        <input type="number" aria-label={`${c} de ${a.nom}`} className="trv-petit" value={a.equipage[c] ?? ''} placeholder="—"
                            onChange={e => void envoyer('modifier-adversaire', { id: a.id, equipage: { [c]: e.target.value === '' ? null : entier(e.target.value) } })} />
                    </label>
                ))}
            </div>
            <div className="trv-jauge-tete"><span>Coque</span><span className="trv-valeur">{a.coque} / {a.coqueMax}</span></div>
            <Jauge valeur={a.coque} max={a.coqueMax} />
            {a.escadron && <div className="trv-mono" data-escadron>Escadron : {a.escadron.chasseurs - a.escadron.perdus} / {a.escadron.chasseurs} chasseurs ; un tombe toutes les {a.escadron.coqueUnitaire} de coque et à chaque critique (Garde Haute p. 100)</div>}
            {a.ions && <div className="trv-alerte">Ions : Énergie −{a.ions.energie} jusqu’à la fin du round {a.ions.fin}</div>}
            <div className="trv-ligne trv-entre trv-mono"><span>Blindage : {a.blindage}</span><span>Poussée : {a.poussee}{k.round ? ` (${a.pousseeRestante} restante)` : ''}</span><span>NT {a.nt}</span></div>
            <div className="trv-ligne">
                Zone de portée : <strong className="trv-mono">{C.NOM_DES_ZONES[a.zone]}</strong>
                {k.phase === 'preparation' && (
                    <select aria-label={`Portée de ${a.nom}`} value={a.zone} onChange={e => void envoyer('modifier-adversaire', { id: a.id, zone: e.target.value as ZoneDePortee })}>
                        {C.ZONES.map(z => <option key={z} value={z}>{C.NOM_DES_ZONES[z]}</option>)}
                    </select>
                )}
            </div>
            {vers && <div className="trv-mono trv-discret">Poussée de mouvement : {Math.abs(a.accumule)} / {seuil} vers {C.NOM_DES_ZONES[vers]}</div>}
            {k.phase === 'manoeuvre' && !a.detruit && (
                <div className="trv-ligne">
                    <input type="number" aria-label={`Poussée allouée face à ${a.nom}`} className="trv-petit" min={1} value={poussee} onChange={e => setPoussee(e.target.value)} />
                    <button type="button" onClick={() => bouger('voyageurs', 'rapprocher')}>Se rapprocher</button>
                    <button type="button" onClick={() => bouger('voyageurs', 'eloigner')}>S’éloigner</button>
                    <span className="trv-discret">ou lui :</span>
                    <button type="button" onClick={() => bouger(a.id, 'rapprocher')}>Il approche</button>
                    <button type="button" onClick={() => bouger(a.id, 'eloigner')}>Il fuit</button>
                </div>
            )}
            {C.enCombatRapproche(a.zone) && <p className="trv-rappel">Portée {C.NOM_DES_ZONES[a.zone]} : le combat rapproché (rounds de 6 s, Pilote opposé, p. 168) se règle à la main.</p>}
            <Critiques n={a} />
            {/* Un vaisseau armé du livre a jusqu'à huit tourelles (capture du 28/11) : son armement se replie. */}
            <details>
                <summary>Armement ({a.armes.length} monture{a.armes.length > 1 ? 's' : ''})</summary>
                <Armement qui={a.id} n={a} envoyer={envoyer} />
            </details>
        </div>
    );
}

function AjouterUnAdversaire({ envoyer }: { envoyer: Envoyer }) {
    const [modele, setModele] = useState('corvette-de-patrouille');
    const [nom, setNom] = useState('');
    const [zone, setZone] = useState<ZoneDePortee>('longue');
    const [chasseurs, setChasseurs] = useState('');
    return (
        <div className="trv-carte trv-ligne">
            <select aria-label="Adversaire du livre" value={modele} onChange={e => setModele(e.target.value)}>
                {VAISSEAUX_DU_LIVRE.map(m => <option key={m.id} value={m.id}>{m.nom} — {m.tonnage} t</option>)}
            </select>
            <input aria-label="Nom de l’adversaire" placeholder="Nom" value={nom} onChange={e => setNom(e.target.value)} />
            <select aria-label="Portée de départ" value={zone} onChange={e => setZone(e.target.value as ZoneDePortee)}>
                {C.ZONES.map(z => <option key={z} value={z}>{C.NOM_DES_ZONES[z]}</option>)}
            </select>
            <input type="number" aria-label="Chasseurs de l’escadron" className="trv-petit" min={2} max={12} placeholder="escadron" value={chasseurs} onChange={e => setChasseurs(e.target.value)} />
            <button type="button" onClick={() => void envoyer('adversaire', { modele, zone, ...(nom.trim() ? { nom: nom.trim() } : {}), ...(chasseurs.trim() ? { escadron: { chasseurs: entier(chasseurs) } } : {}) }).then(ok => { if (ok) { setNom(''); setChasseurs(''); } })}>Ajouter un adversaire</button>
        </div>
    );
}

function Preparation({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const [total, setTotal] = useState('');
    const [tactique, setTactique] = useState('');
    const [pilote, setPilote] = useState(String(vue.combat!.voyageurs.pilote));
    const [surpris, setSurpris] = useState(false);
    return (
        <div className="trv-carte" data-initiative>
            <h4>Initiative</h4>
            <p className="trv-discret">2D + Pilote + Poussée, plus l’Effet de Tactique (navale) du commandant (p. 161). Le pilote lance 2D + Pilote ; saisis le total.</p>
            <div className="trv-ligne trv-entre">Total 2D + Pilote <input type="number" aria-label="Total de 2D + Pilote" value={total} onChange={e => setTotal(e.target.value)} /></div>
            <div className="trv-ligne trv-entre">Effet de Tactique <input type="number" aria-label="Effet de Tactique" value={tactique} onChange={e => setTactique(e.target.value)} /></div>
            <div className="trv-ligne trv-entre">Pilote (pour l’évitement) <input type="number" aria-label="Niveau de Pilote" value={pilote} onChange={e => setPilote(e.target.value)} /></div>
            <label className="trv-ligne"><input type="checkbox" checked={surpris} onChange={e => setSurpris(e.target.checked)} /> Les Voyageurs sont surpris</label>
            <button type="button" className="trv-principal" disabled={total.trim() === ''}
                onClick={() => void envoyer('initiative', { total: entier(total), pilote: entier(pilote, 1), surpris, ...(tactique.trim() ? { tactique: entier(tactique) } : {}) })}>Lancer l’Initiative</button>
        </div>
    );
}

function AttaqueDesVoyageurs({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const v = vue.vaisseau!, k = vue.combat!;
    const tirs = tirsPossibles(v.armes);
    const cibles = k.adversaires.filter(a => !a.detruit);
    const [tir, setTir] = useState('');
    const [cible, setCible] = useState('');
    const [effet, setEffet] = useState('');
    const [vise, setVise] = useState<Localisation | ''>('');
    const t = tirs.find(x => x.cle === tir) ?? tirs[0];
    const a = cibles.find(x => x.id === cible) ?? cibles[0];
    if (!t || !a) return <div className="trv-carte"><p className="trv-discret">{t ? 'Aucune cible.' : 'Aucune arme montée sur le vaisseau des Voyageurs.'}</p></div>;
    const md = C.mdDAttaque({ zone: a.zone, arme: t.arme, tonnageCible: a.tonnage, tirCible: !!vise, verrouillage: k.voyageurs.verrouille.includes(a.id), tonnageTireur: v.tonnage });
    const missile = !!C.ARMES[t.arme]!.missile;
    const mu = missile && t.m.munition ? C.MUNITIONS[t.m.munition]! : null, vol = C.roundsDeVol(a.zone, mu?.poussee ?? 10), salve = (C.ARMES[t.arme]!.salve ?? 1) * t.n;
    return (
        <div className="trv-carte" data-attaque-voyageurs>
            <h4>Attaque : {v.nom}</h4>
            <div className="trv-ligne trv-entre">Arme <select aria-label="Arme des Voyageurs" value={t.cle} onChange={e => setTir(e.target.value)}>{tirs.map(x => <option key={x.cle} value={x.cle}>{x.libelle}</option>)}</select></div>
            <div className="trv-ligne trv-entre">Cible <select aria-label="Cible des Voyageurs" value={a.id} onChange={e => setCible(e.target.value)}>{cibles.map(x => <option key={x.id} value={x.id}>{x.nom} ({C.NOM_DES_ZONES[x.zone]})</option>)}</select></div>
            {!C.aPortee(t.arme, a.zone) ? <p className="trv-alerte">Hors de portée à {C.NOM_DES_ZONES[a.zone]} (p. 163).</p> : C.ARMES[t.arme]!.famille === 'spinale' && a.tonnage < 2000 ? <p className="trv-alerte">Une arme spinale ne vise pas un vaisseau de moins de 2 000 t (Garde Haute p. 34).</p> : missile ? (
                <>
                    <p className="trv-rappel trv-mono">Salve de {salve} × {mu?.nom.toLowerCase()} (Poussée {mu?.poussee}) ; impact {vol ? `dans ${vol} round${vol > 1 ? 's' : ''}` : 'ce round'} (p. 167 ; Garde Haute p. 37).</p>
                    <button type="button" className="trv-principal" onClick={() => void envoyer('attaque', { source: 'voyageurs', montureId: t.montureId, arme: t.arme, cible: a.id })}>Lancer la salve</button>
                </>
            ) : (
                <>
                    {C.rangDeZone(a.zone) <= C.rangDeZone('courte') && (
                        <div className="trv-ligne trv-entre">Tir ciblé (MD−2)
                            <select aria-label="Tir ciblé" value={vise} onChange={e => setVise(e.target.value as Localisation | '')}>
                                <option value="">non</option>{LOCALISATIONS.map(([l, nom]) => <option key={l} value={l}>{nom}</option>)}
                            </select>
                        </div>
                    )}
                    <p className="trv-rappel trv-mono" data-md-attaque>Artilleur + DEX ; {md.lignes.length ? md.lignes.map(l => `${l.raison} ${signe(l.md)}`).join(', ') : 'aucun MD'} = MD {signe(md.md)}{a.pousseeRestante > 0 && (a.equipage.pilote ?? 0) ? ` ; évitement de la cible −${a.equipage.pilote} (déduit ici)` : ''}</p>
                    <div className="trv-ligne">Effet obtenu <input type="number" aria-label="Effet de l’attaque" value={effet} onChange={e => setEffet(e.target.value)} />
                        <button type="button" className="trv-principal" disabled={effet.trim() === ''}
                            onClick={() => void envoyer('attaque', { source: 'voyageurs', montureId: t.montureId, arme: t.arme, cible: a.id, effet: entier(effet), ...(vise ? { tirCible: vise } : {}) }).then(ok => ok && setEffet(''))}>Valider</button>
                    </div>
                </>
            )}
        </div>
    );
}

function AttaqueDUnAdversaire({ a, vue, envoyer }: { a: Adversaire; vue: VueVaisseau; envoyer: Envoyer }) {
    const v = vue.vaisseau!, k = vue.combat!;
    const tirs = tirsPossibles(a.armes).filter(x => C.aPortee(x.arme, a.zone));
    const [tir, setTir] = useState('');
    const [evitement, setEvitement] = useState(false);
    const [sable, setSable] = useState('');
    const [ecran, setEcran] = useState('');
    const t = tirs.find(x => x.cle === tir) ?? tirs[0];
    const aDuSable = v.armes.some(m => m.sable > 0);
    const typeDEcran = t ? (C.ecranApplicable('mesons', { arme: t.arme }) ? 'mesons' : C.ecranApplicable('nucleaire', { arme: t.arme }) ? 'nucleaire' : null) : null;
    const ecrans = typeDEcran ? nbEcrans(v.armes, typeDEcran) : 0;
    return (
        <div className="trv-carte" data-attaque-adversaire={a.id}>
            <h4>Attaque : {a.nom}</h4>
            {!t ? <p className="trv-discret">Aucune arme à portée ({C.NOM_DES_ZONES[a.zone]}).</p> : (
                <>
                    <select aria-label={`Arme de ${a.nom}`} value={t.cle} onChange={e => setTir(e.target.value)}>{tirs.map(x => <option key={x.cle} value={x.cle}>{x.libelle}</option>)}</select>
                    {!C.ARMES[t.arme]!.missile && (
                        <div className="trv-ligne">
                            <label><input type="checkbox" checked={evitement} disabled={k.voyageurs.pousseeRestante < 1} onChange={e => setEvitement(e.target.checked)} /> Évitement (Pilote {k.voyageurs.pilote})</label>
                            {aDuSable && C.ARMES[t.arme]!.sablable && <label>Sable, Effet <input type="number" aria-label="Effet du sable" className="trv-petit" value={sable} onChange={e => setSable(e.target.value)} placeholder="—" /></label>}
                            {ecrans > 0 && <label>{typeDEcran === 'mesons' ? 'Écrans à mésons' : 'Amortisseurs'} ({ecrans}), Effet <input type="number" aria-label="Effet de l’écran" className="trv-petit" value={ecran} onChange={e => setEcran(e.target.value)} placeholder="—" /></label>}
                        </div>
                    )}
                    <button type="button" className="trv-principal"
                        onClick={() => void envoyer('attaque', { source: a.id, montureId: t.montureId, arme: t.arme, ...(evitement ? { evitement: true } : {}), ...(sable.trim() ? { sable: entier(sable) } : {}), ...(ecran.trim() ? { ecran: entier(ecran) } : {}) }).then(ok => { if (ok) { setEvitement(false); setSable(''); setEcran(''); } })}>Tirer</button>
                </>
            )}
        </div>
    );
}

function Salves({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const k = vue.combat!;
    const [effets, setEffets] = useState<Record<string, string>>({});
    const [evitement, setEvitement] = useState(false);
    const nom = (id: string) => (id === 'voyageurs' ? vue.vaisseau!.nom : k.adversaires.find(a => a.id === id)?.nom ?? '—');
    return (
        <div className="trv-carte" data-salves>
            <h4>Salves de missiles</h4>
            {k.salves.length === 0 ? <p className="trv-discret">Aucune salve en vol.</p> : k.salves.map(s => {
                const versNous = s.cible === 'voyageurs', frappe = s.arrivee <= k.round, mu = C.MUNITIONS[s.munition]!;
                const contre = (type: string, montureId?: string) => void envoyer('contre-mesure', { salveId: s.id, type, ...(montureId ? { montureId } : {}), ...(versNous && type !== 'batterie' ? { effet: entier(effets[`${s.id}${type}`] ?? '') } : {}) });
                const defenseur = versNous ? vue.vaisseau!.armes : k.adversaires.find(a => a.id === s.cible)?.armes ?? [];
                const amortisseurs = mu.nucleaire && versNous ? nbEcrans(defenseur, 'nucleaire') : 0;
                return (
                    <div key={s.id} className="trv-etape">
                        <div className="trv-mono">{nom(s.source)} → {nom(s.cible)} : {s.missiles} × {mu.nom.toLowerCase()}, {frappe ? 'frappe ce round' : `impact au round ${s.arrivee}`}{mu.mdDefense ? ` ; défense à bout portant ${mu.mdDefense}` : ''}{mu.torpille ? ' ; torpilles : la défense ne compte que la moitié de son Effet' : ''}</div>
                        {k.phase === 'actions' && (
                            <div className="trv-ligne">
                                {versNous && <input type="number" aria-label="Effet de la guerre électronique" className="trv-petit" value={effets[`${s.id}guerre-electronique`] ?? ''} onChange={e => setEffets({ ...effets, [`${s.id}guerre-electronique`]: e.target.value })} />}
                                <button type="button" onClick={() => contre('guerre-electronique')}>Guerre électronique</button>
                            </div>
                        )}
                        {k.phase === 'attaque' && frappe && (
                            <div className="trv-ligne">
                                {versNous && <input type="number" aria-label="Effet de la défense à bout portant" className="trv-petit" value={effets[`${s.id}bout-portant`] ?? ''} onChange={e => setEffets({ ...effets, [`${s.id}bout-portant`]: e.target.value })} />}
                                <button type="button" onClick={() => contre('bout-portant')}>Défense à bout portant</button>
                                {reactions(defenseur, 'batterie').map(m => <button key={m.id} type="button" onClick={() => contre('batterie', m.id)}>{C.ARMES[m.armes[0]!]!.nom}</button>)}
                                {reactions(defenseur, 'repulseur').map(m => <button key={m.id} type="button" onClick={() => contre('repulseur', m.id)}>Répulseur ({C.MONTURES[m.monture].nom.toLowerCase()})</button>)}
                                {amortisseurs > 0 && <input type="number" aria-label="Effet des amortisseurs" className="trv-petit" placeholder="amort." value={effets[`${s.id}ecran`] ?? ''} onChange={e => setEffets({ ...effets, [`${s.id}ecran`]: e.target.value })} />}
                                {versNous && <label><input type="checkbox" checked={evitement} disabled={k.voyageurs.pousseeRestante < 1} onChange={e => setEvitement(e.target.checked)} /> Évitement</label>}
                                <button type="button" className="trv-principal" onClick={() => void envoyer('impact', { salveId: s.id, ...(versNous && evitement ? { evitement: true } : {}), ...(amortisseurs && (effets[`${s.id}ecran`] ?? '').trim() ? { ecran: entier(effets[`${s.id}ecran`]!) } : {}) }).then(ok => ok && setEvitement(false))}>Impact</button>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function Actions({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const v = vue.vaisseau!, k = vue.combat!;
    const navires: Navire[] = [{ id: 'voyageurs', nom: v.nom, n: v }, ...k.adversaires.filter(a => !a.detruit).map(a => ({ id: a.id, nom: a.nom, n: a }))];
    const critiques = navires.flatMap(x => (Object.entries(x.n.critiques) as [Localisation, { severite: number; reparee: boolean; rounds: number }][])
        .filter(([l, c]) => !c.reparee && l !== 'coque').map(([l, c]) => ({ cle: `${x.id}|${l}`, qui: x.id, l, c, libelle: `${x.nom} — ${C.NOM_DES_LOCALISATIONS[l]}, Sévérité ${c.severite}` })));
    const [choix, setChoix] = useState('');
    const [effet, setEffet] = useState('');
    const [effetSurcharge, setEffetSurcharge] = useState('');
    const [effetChef, setEffetChef] = useState('');
    const cr = critiques.find(x => x.cle === choix) ?? critiques[0];
    const aRecharger = navires.flatMap(x => x.n.armes.filter(m => (m.munition && m.munitions < C.stockDeLaMonture(m.armes)) || (m.armes.includes('lance-sable') && m.sable < C.SABLE_PAR_TOURELLE)).map(m => ({ qui: x.id, m, libelle: `${x.nom} — ${C.MONTURES[m.monture].nom.toLowerCase()}` })));
    return (
        <>
            <div className="trv-carte" data-reparation>
                <h4>Réparation rapide</h4>
                {!cr ? <p className="trv-discret">Aucun coup critique à réparer.</p> : (
                    <>
                        <select aria-label="Coup critique à réparer" value={cr.cle} onChange={e => setChoix(e.target.value)}>{critiques.map(x => <option key={x.cle} value={x.cle}>{x.libelle}</option>)}</select>
                        <p className="trv-mono trv-discret">Ingénieur Moyenne (8+), MD {signe(cr.c.rounds - cr.c.severite)} (Sévérité, +1 par round déjà passé, p. 166)</p>
                        <div className="trv-ligne">
                            {cr.qui === 'voyageurs' && <>Effet <input type="number" aria-label="Effet de la réparation" className="trv-petit" value={effet} onChange={e => setEffet(e.target.value)} /></>}
                            <button type="button" disabled={k.phase !== 'actions' || (cr.qui === 'voyageurs' && effet.trim() === '')}
                                onClick={() => void envoyer('reparation', { vaisseau: cr.qui, localisation: cr.l, ...(cr.qui === 'voyageurs' ? { effet: entier(effet) } : {}) }).then(ok => ok && setEffet(''))}>Réparer</button>
                        </div>
                    </>
                )}
            </div>
            <div className="trv-carte" data-surcharge>
                <h4>Surcharge</h4>
                <div className="trv-ligne">Effet <input type="number" aria-label="Effet de la surcharge" className="trv-petit" value={effetSurcharge} onChange={e => setEffetSurcharge(e.target.value)} />
                    <button type="button" disabled={k.phase !== 'actions' || effetSurcharge.trim() === ''} onClick={() => void envoyer('surcharge', { type: 'propulseur', effet: entier(effetSurcharge) }).then(ok => ok && setEffetSurcharge(''))}>Propulseur-M (10+, MD−{2 * k.voyageurs.surcharges.propulseur})</button>
                    <button type="button" disabled={k.phase !== 'actions' || effetSurcharge.trim() === ''} onClick={() => void envoyer('surcharge', { type: 'generateur', effet: entier(effetSurcharge) }).then(ok => ok && setEffetSurcharge(''))}>Générateur (10+, MD−{2 * k.voyageurs.surcharges.generateur})</button>
                </div>
                <div className="trv-ligne">Leadership, Effet <input type="number" aria-label="Effet de Leadership" className="trv-petit" value={effetChef} onChange={e => setEffetChef(e.target.value)} />
                    <button type="button" disabled={k.phase !== 'actions' || effetChef.trim() === ''} onClick={() => void envoyer('leadership', { effet: entier(effetChef) }).then(ok => ok && setEffetChef(''))}>Améliorer l’Initiative</button>
                </div>
                {aRecharger.length > 0 && (
                    <div className="trv-ligne">{aRecharger.map(x => <button key={x.m.id} type="button" disabled={k.phase !== 'actions'} onClick={() => void envoyer('recharger', { vaisseau: x.qui, montureId: x.m.id })}>Recharger : {x.libelle}</button>)}</div>
                )}
            </div>
        </>
    );
}

const AVANTAGES = Object.entries(C.MD_D_ABORDAGE) as [keyof typeof C.MD_D_ABORDAGE, { md: number; nom: string }][];
function Abordage({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const v = vue.vaisseau!, k = vue.combat!;
    const adjacents = k.adversaires.filter(a => !a.detruit && a.zone === 'adjacente');
    const [adv, setAdv] = useState('');
    const [nousAttaquons, setNousAttaquons] = useState(true);
    const [mdA, setMdA] = useState<string[]>([]);
    const [mdD, setMdD] = useState<string[]>([]);
    const a = adjacents.find(x => x.id === adv) ?? adjacents[0];
    const cases = (liste: string[], set: (x: string[]) => void, camp: string, defenseur: boolean) => AVANTAGES.filter(([cle]) => defenseur || cle !== 'sansMarines').map(([cle, d]) => (
        <label key={cle} className="trv-ligne"><input type="checkbox" aria-label={`${d.nom} (${camp})`} checked={liste.includes(cle)} onChange={e => set(e.target.checked ? [...liste, cle] : liste.filter(x => x !== cle))} /> {d.nom} {signe(d.md)}</label>
    ));
    return (
        <div className="trv-carte" data-abordage>
            <h4>Abordage</h4>
            {!a ? <p className="trv-discret"><em>Possible à Portée Adjacente seulement (p. 170).</em></p> : (
                <>
                    <div className="trv-ligne">
                        <select aria-label="Vaisseau abordé" value={a.id} onChange={e => setAdv(e.target.value)}>{adjacents.map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}</select>
                        <label><input type="radio" name="sens-abordage" checked={nousAttaquons} onChange={() => setNousAttaquons(true)} /> {v.nom} aborde</label>
                        <label><input type="radio" name="sens-abordage" checked={!nousAttaquons} onChange={() => setNousAttaquons(false)} /> {a.nom} aborde</label>
                    </div>
                    {k.abordage && <p className="trv-rappel">Abordage en cours : reprise au round {k.abordage.prochain}{k.abordage.bonusAttaquant ? ', MD+2 à l’attaquant' : ''}{k.abordage.bonusDefenseur ? ', MD+2 au défenseur' : ''}.</p>}
                    <div className="trv-deux-camps">
                        <div><strong>Attaquant</strong>{cases(mdA, setMdA, 'attaquant', false)}</div>
                        <div><strong>Défenseur</strong>{cases(mdD, setMdD, 'défenseur', true)}</div>
                    </div>
                    <button type="button" disabled={k.phase !== 'actions'} onClick={() => void envoyer('abordage', { attaquant: nousAttaquons ? 'voyageurs' : a.id, defenseur: nousAttaquons ? a.id : 'voyageurs', mdAttaquant: mdA, mdDefenseur: mdD })}>Résoudre l’abordage</button>
                </>
            )}
        </div>
    );
}

/** **L'onglet Combat du pupitre.** */
export function CombatSpatialTraveller({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const v = vue.vaisseau, k = vue.combat;
    const [pilote, setPilote] = useState('1');
    if (!v) return <p className="trv-discret">Choisis d’abord le vaisseau des Voyageurs (onglet « Le vaisseau »).</p>;
    if (!k) {
        return (
            <div data-combat-traveller>
                <div className="trv-colonnes">
                    <div className="trv-colonne">
                        <h3>Le vaisseau</h3>
                        <CarteDesVoyageurs vue={vue} envoyer={envoyer} />
                        {Object.keys(v.critiques).length > 0 && <button type="button" onClick={() => void envoyer('effacer-critiques')}>Coups critiques réparés au chantier</button>}
                    </div>
                    <div className="trv-colonne">
                        <h3>Le combat</h3>
                        <p>Rounds de six minutes : manœuvre, attaque, actions (p. 160). Monte d’abord les armes du vaisseau, puis commence.</p>
                        <div className="trv-ligne">Pilote des Voyageurs <input type="number" aria-label="Pilote des Voyageurs" className="trv-petit" value={pilote} onChange={e => setPilote(e.target.value)} />
                            <button type="button" className="trv-principal" onClick={() => void envoyer('combat-commencer', { pilote: entier(pilote, 1) })}>Commencer le combat</button>
                        </div>
                    </div>
                    <div className="trv-colonne"><h3>Journal</h3><Journal vue={vue} /></div>
                </div>
            </div>
        );
    }
    const ordre = vue.ordre.filter(o => o.initiative !== null).map(o => `${o.nom} (${o.initiative})`).join(', ');
    return (
        <div data-combat-traveller>
            <p className="trv-barre-etat trv-mono" data-etat-du-combat>
                {k.phase === 'preparation' ? 'Préparation — ajoute les adversaires, puis lance l’Initiative' : `Round ${k.round} — Phase ${{ manoeuvre: 'de manœuvre', attaque: 'd’attaque', actions: 'd’actions' }[k.phase]} — Ordre : ${ordre}`}
            </p>
            <div className="trv-colonnes">
                <div className="trv-colonne">
                    <h3>Les vaisseaux</h3>
                    <CarteDesVoyageurs vue={vue} envoyer={envoyer} />
                    {k.adversaires.map(a => <CarteDAdversaire key={a.id} a={a} vue={vue} envoyer={envoyer} />)}
                    <AjouterUnAdversaire envoyer={envoyer} />
                </div>
                <div className="trv-colonne">
                    <h3>Le round</h3>
                    {k.phase === 'preparation' ? <Preparation vue={vue} envoyer={envoyer} /> : (
                        <>
                            <div className="trv-carte">
                                <div className="trv-phases" role="list">{PHASES.map(([p, nom]) => <span key={p} role="listitem" className={k.phase === p ? 'trv-phase-courante' : ''}>{nom}</span>)}</div>
                                <button type="button" className="trv-principal trv-large" onClick={() => void envoyer('phase-suivante')}>Phase suivante</button>
                            </div>
                            {k.phase === 'attaque' && <AttaqueDesVoyageurs vue={vue} envoyer={envoyer} />}
                            {k.phase === 'attaque' && k.adversaires.filter(a => !a.detruit).map(a => <AttaqueDUnAdversaire key={a.id} a={a} vue={vue} envoyer={envoyer} />)}
                            {k.phase === 'manoeuvre' && <p className="trv-rappel">Manœuvre : chaque vaisseau répartit sa Poussée entre le mouvement (sur sa carte) et l’évitement, gardé pour la phase d’attaque (p. 161-162).</p>}
                            <Salves vue={vue} envoyer={envoyer} />
                        </>
                    )}
                </div>
                <div className="trv-colonne">
                    <h3>Actions et abordage</h3>
                    {k.phase !== 'preparation' && <Actions vue={vue} envoyer={envoyer} />}
                    {k.phase !== 'preparation' && <Abordage vue={vue} envoyer={envoyer} />}
                    <Journal vue={vue} />
                    <div className="trv-ligne"><button type="button" onClick={() => void envoyer('combat-terminer')}>Terminer le combat</button></div>
                </div>
            </div>
        </div>
    );
}

function Journal({ vue }: { vue: VueVaisseau }) {
    return <div className="trv-journal" data-journal-du-combat>{vue.journal.length === 0 ? <p>—</p> : [...vue.journal].reverse().slice(0, 12).map((l, i) => <p key={i}>{l}</p>)}</div>;
}

/** **Le combat vu de la tablette** : lecture seule. */
export function CombatEquipage({ vue }: { vue: VueVaisseau }) {
    const k = vue.combat, v = vue.vaisseau!;
    if (!k) return null;
    const nom = (id: string) => (id === 'voyageurs' ? v.nom : k.adversaires.find(a => a.id === id)?.nom ?? '—');
    return (
        <div data-combat-equipage>
            <div className="trv-bandeau">Combat — {k.phase === 'preparation' ? 'préparation' : `round ${k.round}, phase ${{ manoeuvre: 'de manœuvre', attaque: 'd’attaque', actions: 'd’actions' }[k.phase]}`}</div>
            {k.adversaires.map(a => (
                <div key={a.id} className="trv-jauge" data-jauge={a.nom}>
                    <div className="trv-jauge-tete"><span>{a.nom}{a.detruit ? ' — détruit' : ''} · {C.NOM_DES_ZONES[a.zone]}</span><span className="trv-valeur">{a.coque} / {a.coqueMax}</span></div>
                    <Jauge valeur={a.coque} max={a.coqueMax} />
                </div>
            ))}
            <Critiques n={v} />
            {k.salves.filter(s => s.cible === 'voyageurs').map(s => <p key={s.id} className="trv-alerte">Salve de {nom(s.source)} : {s.missiles} × {C.MUNITIONS[s.munition]?.nom.toLowerCase()}, {s.arrivee <= k.round ? 'impact ce round' : `impact au round ${s.arrivee}`}.</p>)}
        </div>
    );
}
