import { useState } from 'react';
import type { Classe, Monde, TypeDeFournisseur, VueVaisseau } from '../../../../outils/traveller/vaisseau/moteur.mjs';

/**
 * **Commerce et exploitation — Traveller** (TRV-M2, 28/11/2026 ; spécification
 * `documentation/Planning/2026-11-28-traveller-commerce-et-exploitation.md`). Dessin Stitch « Pupitre
 * du meneur — Commerce » choisi par David le 28/11 (« Oui, style TRV-M1 ») : trois colonnes — escale
 * et caisse ; passagers, fret et courrier ; commerce spéculatif. Le meneur saisit l'Effet des tests des
 * Voyageurs et leur niveau de compétence ; le moteur tire le reste et tient la caisse (« Débit
 * automatique »). Livre de règles v2.2, p. 234-241.
 */
type Envoyer = (id: string, charge?: unknown) => Promise<boolean>;
type Commerce = VueVaisseau['commerce'];

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);
const entier = (t: string, defaut = 0) => (t.trim() !== '' && Number.isFinite(Number(t)) ? Math.trunc(Number(t)) : defaut);
const signe = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
const montant = (n: number) => `${n < 0 ? '−' : '+'} ${fmt(Math.abs(n))} Cr`;
const CLASSES: [Classe, string][] = [['superieure', 'Supérieure'], ['intermediaire', 'Intermédiaire'], ['eco', 'Éco'], ['inferieure', 'Inférieure']];
const NOM_ZONE = { verte: 'Verte', ambre: 'Ambre', rouge: 'Rouge' } as const;
const TYPES: [TypeDeFournisseur, string][] = [['courtier', 'Courtier'], ['marche-noir', 'Marché noir'], ['en-ligne', 'En ligne']];
const TAILLES = { majeur: 'Majeur', mineur: 'Mineur', accessoire: 'Accessoire' } as const;
type Lot = Commerce['offres']['lots'][number];
const ORDRE_DES_TAILLES = { majeur: 0, mineur: 1, accessoire: 2 } as const;
/** Les lots proposés, regroupés par taille et tonnage, du plus gros au plus petit. */
function groupesDeLots(lots: Lot[]) {
    const groupes = new Map<string, { cle: string; taille: Lot['taille']; tonnes: number; ids: string[] }>();
    for (const l of lots) {
        const cle = `${l.taille}-${l.tonnes}`;
        const g = groupes.get(cle) ?? { cle, taille: l.taille, tonnes: l.tonnes, ids: [] };
        g.ids.push(l.id); groupes.set(cle, g);
    }
    return [...groupes.values()].sort((a, b) => ORDRE_DES_TAILLES[a.taille] - ORDRE_DES_TAILLES[b.taille] || b.tonnes - a.tonnes);
}

/** La barre d'état de l'onglet : caisse, soute, cabines et cryocapsules libres. */
export function BarreDuCommerce({ vue }: { vue: VueVaisseau }) {
    const k = vue.commerce, place = k.derive.place;
    return (
        <p className="trv-barre-etat trv-mono" data-barre-du-commerce>
            {vue.vaisseau ? <strong>{vue.vaisseau.nom}</strong> : 'Aucun vaisseau'} — Caisse du bord : {fmt(k.caisse)} Cr
            {place && <> — Soute {place.soute} / {vue.vaisseau!.cargaison} t — Cabines libres {place.cabinesLibres} — Cryocapsules libres {place.cryoLibres}</>}
        </p>
    );
}

function Codes({ monde, codes }: { monde: Monde; codes: Record<string, string> }) {
    return <span className="trv-codes">{monde.codes.length ? monde.codes.map(c => <span key={c} className="trv-code" title={codes[c]}>{c}</span>) : <span className="trv-discret">aucun code</span>}</span>;
}

/** Noter un monde : un nom et son profil ; ou rechoisir un monde déjà noté. */
function NoterUnMonde({ k, libelle, envoyer, commande, parsecs }: { k: Commerce; libelle: string; envoyer: Envoyer; commande: 'escale' | 'destination'; parsecs?: string }) {
    const [nom, setNom] = useState('');
    const [profil, setProfil] = useState('');
    const [connu, setConnu] = useState('');
    const extra = commande === 'destination' ? { parsecs: Math.min(6, Math.max(1, entier(parsecs ?? '1', 1))) } : {};
    const autres = k.mondes.filter(m => m.id !== k.mondeActuel);
    return (
        <>
            <div className="trv-ligne">
                <input aria-label={`Nom du monde (${libelle})`} placeholder="Nom" value={nom} onChange={e => setNom(e.target.value)} />
                <input aria-label={`Profil (${libelle})`} placeholder="Profil UWP" className="trv-mono" size={10} value={profil} onChange={e => setProfil(e.target.value)} />
                <button type="button" disabled={!nom.trim() || !profil.trim()}
                    onClick={() => void envoyer(commande, { monde: { nom: nom.trim(), profil: profil.trim() }, ...extra }).then(ok => { if (ok) { setNom(''); setProfil(''); } })}>Noter</button>
            </div>
            {(commande === 'escale' ? k.mondes : autres).length > 0 && (
                <div className="trv-ligne">
                    <select aria-label={`Monde déjà noté (${libelle})`} value={connu} onChange={e => setConnu(e.target.value)}>
                        <option value="">Monde déjà noté…</option>
                        {(commande === 'escale' ? k.mondes : autres).map(m => <option key={m.id} value={m.id}>{m.nom} ({m.profil})</option>)}
                    </select>
                    <button type="button" disabled={!connu} onClick={() => void envoyer(commande, { mondeId: connu, ...extra })}>Choisir</button>
                </div>
            )}
        </>
    );
}

function CarteDuMonde({ monde, k, envoyer, titre, data }: { monde: Monde; k: Commerce; envoyer: Envoyer; titre: string; data: string }) {
    return (
        <div className="trv-carte" {...{ [data]: '' }}>
            <div className="trv-ligne trv-entre"><h4>{titre}</h4><Codes monde={monde} codes={k.derive.codes} /></div>
            <div className="trv-ligne trv-entre"><strong className="trv-nom-du-monde">{monde.nom}</strong><span className="trv-mono">{monde.profil}</span></div>
            <div className="trv-ligne" role="radiogroup" aria-label={`Zone de ${monde.nom}`}>
                Zone :
                {(['verte', 'ambre', 'rouge'] as const).map(z => (
                    <button key={z} type="button" className={monde.zone === z ? 'trv-choisi' : ''} aria-pressed={monde.zone === z}
                        onClick={() => monde.zone !== z && void envoyer('corriger-monde', { mondeId: monde.id, zone: z })}>{NOM_ZONE[z]}</button>
                ))}
            </div>
            <p className="trv-mono trv-decode">Astroport {monde.astroport} · Population {monde.population} · NT {monde.nt} · Loi {monde.loi}</p>
        </div>
    );
}

function EscaleEtCaisse({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const k = vue.commerce, d = k.derive;
    const [parsecs, setParsecs] = useState(String(k.destination?.parsecs ?? 1));
    const [somme, setSomme] = useState('');
    const [libelle, setLibelle] = useState('');
    return (
        <>
            {d.actuel ? <CarteDuMonde monde={d.actuel} k={k} envoyer={envoyer} titre="Monde actuel" data="data-monde-actuel" /> : <p className="trv-discret">Aucune escale notée.</p>}
            <NoterUnMonde k={k} libelle="escale" envoyer={envoyer} commande="escale" />
            {d.actuel && (
                <>
                    {d.destination ? (
                        <div className="trv-carte" data-destination>
                            <div className="trv-ligne trv-entre"><h4>Destination</h4><Codes monde={d.destination} codes={k.derive.codes} /></div>
                            <div className="trv-ligne trv-entre"><strong className="trv-nom-du-monde">{d.destination.nom}</strong><span className="trv-mono">{d.destination.profil}</span></div>
                            <div className="trv-ligne trv-entre"><span>Parsecs {d.destination.parsecs}</span><span className="trv-mono">Zone {NOM_ZONE[d.destination.zone]}</span></div>
                        </div>
                    ) : <p className="trv-discret">Aucune destination.</p>}
                    <label className="trv-ligne">Parsecs <input type="number" aria-label="Parsecs jusqu’à la destination" min={1} max={6} value={parsecs} onChange={e => setParsecs(e.target.value)} /></label>
                    <NoterUnMonde k={k} libelle="destination" envoyer={envoyer} commande="destination" parsecs={parsecs} />
                    <div className="trv-carte trv-ligne trv-entre" data-amarrage>
                        <span>Amarrage, semaine {k.semainesAmarrage + 1} : <span className="trv-mono">{d.amarrage!.tarif ? `1D × ${fmt(d.amarrage!.tarif)} Cr` : 'gratuit'}</span>
                            <span className="trv-discret"> — carburant {d.amarrage!.carburant} (p. 253)</span></span>
                        <button type="button" onClick={() => void envoyer('amarrage')}>Semaine d’amarrage</button>
                    </div>
                </>
            )}
            <div className="trv-carte" data-caisse>
                <h4>Caisse du bord</h4>
                <div className={`trv-caisse trv-mono${k.caisse < 0 ? ' trv-alerte' : ''}`}>{fmt(k.caisse)} Cr</div>
                <div data-mouvements>
                    {[...k.mouvements].reverse().slice(0, 8).map((m, i) => (
                        <div key={i} className="trv-mouvement"><span className={`trv-mono ${m.montant < 0 ? 'trv-debit' : 'trv-credit'}`}>{montant(m.montant)}</span><span>{m.libelle}</span></div>
                    ))}
                </div>
                <div className="trv-ligne">
                    <input type="number" aria-label="Montant du mouvement" placeholder="± Cr" value={somme} onChange={e => setSomme(e.target.value)} />
                    <input aria-label="Libellé du mouvement" placeholder="Libellé" value={libelle} onChange={e => setLibelle(e.target.value)} />
                    <button type="button" disabled={!entier(somme) || !libelle.trim()}
                        onClick={() => void envoyer('mouvement', { montant: entier(somme), libelle: libelle.trim() }).then(ok => { if (ok) { setSomme(''); setLibelle(''); } })}>Mouvement manuel</button>
                </div>
            </div>
        </>
    );
}

function PassagersFretCourrier({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const k = vue.commerce, d = k.derive, o = k.offres;
    const [effet, setEffet] = useState('');
    const [intendant, setIntendant] = useState('0');
    const [aBord, setABord] = useState<Record<Classe, string>>({ superieure: '0', intermediaire: '0', eco: '0', inferieure: '0' });
    const [arme, setArme] = useState(false);
    const [grade, setGrade] = useState('0');
    const [soc, setSoc] = useState('0');
    const [retard, setRetard] = useState(false);
    const nomDe = (id: string | null) => k.mondes.find(m => m.id === id)?.nom ?? '—';
    if (!d.actuel || !d.destination) return <p className="trv-discret">Notez l’escale et la destination : les passagers, le fret et le courrier en dépendent (p. 235-237).</p>;
    return (
        <>
            <div className="trv-carte">
                <div className="trv-ligne trv-entre">Effet du test (Mondanités, Courtier ou Sens de la rue, 8+) <input type="number" aria-label="Effet du test de commerce" value={effet} onChange={e => setEffet(e.target.value)} /></div>
                <div className="trv-ligne trv-entre">Intendant le plus élevé à bord <input type="number" aria-label="Intendant le plus élevé" min={0} value={intendant} onChange={e => setIntendant(e.target.value)} /></div>
                <div className="trv-ligne">
                    <button type="button" className="trv-principal" disabled={effet.trim() === ''} onClick={() => void envoyer('chercher-passagers', { effet: entier(effet), intendant: Math.max(0, entier(intendant)) })}>Chercher des passagers</button>
                    <button type="button" className="trv-principal" disabled={effet.trim() === ''} onClick={() => void envoyer('chercher-fret', { effet: entier(effet) })}>Chercher du fret</button>
                </div>
            </div>
            <h4>Passagers</h4>
            <table data-offre-passagers>
                <thead><tr><th>Classe</th><th>MD</th><th>Disponibles</th><th className="trv-valeur">Prix</th><th>À bord</th></tr></thead>
                <tbody>
                    {CLASSES.map(([cl, nom]) => (
                        <tr key={cl}>
                            <td>{nom}</td>
                            <td className="trv-mono" title={o.passagers ? undefined : 'Sans l’Effet ni l’Intendant'}>{o.passagers ? signe(o.passagers[cl].md) : <span className="trv-discret">{signe(d.avant!.passagers[cl].md)}*</span>}</td>
                            <td className="trv-mono">{o.passagers ? o.passagers[cl].nombre : '—'}</td>
                            <td className="trv-valeur">{fmt(d.avant!.tarifs[cl])} Cr</td>
                            <td><input type="number" aria-label={`Passagers ${nom.toLowerCase()} à embarquer`} min={0} value={aBord[cl]} onChange={e => setABord({ ...aBord, [cl]: e.target.value })} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="trv-ligne trv-entre">
                <span className="trv-discret">{o.passagers ? '' : '* MD des mondes et de la distance, avant l’Effet et l’Intendant.'}</span>
                <button type="button" disabled={!o.passagers} onClick={() => void envoyer('embarquer', Object.fromEntries(CLASSES.map(([cl]) => [cl, Math.max(0, entier(aBord[cl]))])))
                    .then(ok => ok && setABord({ superieure: '0', intermediaire: '0', eco: '0', inferieure: '0' }))}>Embarquer</button>
            </div>
            <h4>Fret <span className="trv-discret">— {fmt(d.avant!.tarifs.cargaison)} Cr la tonne, payé à la livraison</span></h4>
            <div className="trv-carte" data-lots>
                {o.lots.length === 0 ? <p className="trv-discret">{o.mdFret === null ? `MD des mondes et de la distance : ${signe(d.avant!.fret.md)}.` : 'Aucun lot.'}</p> : (
                    // Un bon MD fait sortir des dizaines de lots (capture du 28/11) : les lots de même taille et de même
                    // tonnage se regroupent, « Accepter » en prend un ; la liste défile au-delà de quelques lignes.
                    <div className="trv-defile">
                        {groupesDeLots(o.lots).map(g => (
                            <div key={g.cle} className="trv-ligne trv-entre">
                                <span><strong>{TAILLES[g.taille]}</strong> <span className="trv-mono">{g.tonnes} t{g.ids.length > 1 ? ` × ${g.ids.length}` : ''}</span></span>
                                <button type="button" onClick={() => void envoyer('accepter-lot', { lotId: g.ids[0] })}>Accepter</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <h4>Courrier</h4>
            <div className="trv-carte" data-courrier>
                <div className="trv-ligne">
                    <label><input type="checkbox" checked={arme} onChange={e => setArme(e.target.checked)} /> Vaisseau armé</label>
                    <label>Grade <input type="number" aria-label="Grade dans la Marine ou les Éclaireurs" min={0} value={grade} onChange={e => setGrade(e.target.value)} /></label>
                    <label>MD SOC <input type="number" aria-label="Meilleur MD SOC" value={soc} onChange={e => setSoc(e.target.value)} /></label>
                    <button type="button" disabled={o.mdFret === null} onClick={() => void envoyer('chercher-courrier', { arme, grade: Math.max(0, entier(grade)), mdSoc: entier(soc) })}>Chercher du courrier</button>
                </div>
                {o.courrier !== null && (o.courrier > 0 ? (
                    <div className="trv-ligne trv-entre">
                        <span>Courrier : <span className="trv-mono">{o.courrier} conteneur{o.courrier > 1 ? 's' : ''}, {5 * o.courrier} t, {fmt(25_000 * o.courrier)} Cr</span> à la livraison</span>
                        <button type="button" onClick={() => void envoyer('prendre-courrier')}>Prendre les {o.courrier}</button>
                    </div>
                ) : <p className="trv-discret">Pas de courrier pour cette destination.</p>)}
            </div>
            <h4>À bord</h4>
            <div className="trv-carte" data-a-bord>
                {k.aBord.passagers.length + k.aBord.lots.length + k.aBord.courrier.length === 0 ? <p className="trv-discret">Ni passager, ni fret, ni courrier.</p> : (
                    <>
                        {k.aBord.passagers.map(p => <div key={p.id}>{p.nombre} × {CLASSES.find(c => c[0] === p.classe)![1].toLowerCase()} → {nomDe(p.destination)}</div>)}
                        {k.aBord.lots.map(l => <div key={l.id}>Fret {l.tonnes} t → {nomDe(l.destination)} <span className="trv-mono">({fmt(l.tonnes * l.prixParTonne)} Cr)</span></div>)}
                        {k.aBord.courrier.map(c => <div key={c.id}>Courrier, {c.conteneurs} conteneur{c.conteneurs > 1 ? 's' : ''} → {nomDe(c.destination)}</div>)}
                        {[...k.aBord.passagers, ...k.aBord.lots, ...k.aBord.courrier].some(x => x.destination === k.mondeActuel) && (
                            <div className="trv-ligne">
                                <label><input type="checkbox" checked={retard} onChange={e => setRetard(e.target.checked)} /> En retard</label>
                                <button type="button" className="trv-principal" onClick={() => void envoyer('livrer', { retard }).then(ok => ok && setRetard(false))}>Livrer à {d.actuel.nom}</button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </>
    );
}

function Speculatif({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const k = vue.commerce, d = k.derive, f = k.offres.fournisseur, a = k.offres.acheteur;
    const [type, setType] = useState<TypeDeFournisseur>('courtier');
    const [effet, setEffet] = useState('');
    const [courtier, setCourtier] = useState('0');
    const [local, setLocal] = useState(false);
    const [quantites, setQuantites] = useState<Record<string, string>>({});
    const nom = (d66: number) => d.marchandises.find(m => m.d66 === d66)?.nom ?? String(d66);
    const prix = (d66: number) => d.marchandises.find(m => m.d66 === d66)?.prix ?? 0;
    if (!d.actuel) return <p className="trv-discret">Notez l’escale : le fournisseur dépend du monde (p. 237-238).</p>;
    const charge = () => ({ type, effet: entier(effet), courtier: entier(courtier), ...(local ? { courtierLocal: true } : {}) });
    return (
        <>
            <div className="trv-carte">
                <div className="trv-ligne" role="radiogroup" aria-label="Où chercher">
                    {TYPES.map(([t, n]) => <label key={t}><input type="radio" name="type-de-fournisseur" checked={type === t} onChange={() => setType(t)} /> {n}</label>)}
                </div>
                <div className="trv-ligne trv-entre">Effet <input type="number" aria-label="Effet de la recherche" value={effet} onChange={e => setEffet(e.target.value)} /></div>
                <div className="trv-ligne trv-entre">Courtier du Voyageur <input type="number" aria-label="Courtier du Voyageur" value={courtier} onChange={e => setCourtier(e.target.value)} /></div>
                <label className="trv-ligne"><input type="checkbox" checked={local} onChange={e => setLocal(e.target.checked)} /> Courtier local ({type === 'marche-noir' ? 20 : 10} %)</label>
                <p className="trv-discret">MD du test : {signe(d.fournisseur!.md)}{d.fournisseur!.lignes.length ? ` (${d.fournisseur!.lignes.map(l => l.raison).join(', ')})` : ''} — {type === 'en-ligne' ? 'Administration, 1D heures' : type === 'marche-noir' ? 'Sens de la rue, 1D jours' : 'Courtier, 1D jours'} (p. 237-238).</p>
                <div className="trv-ligne">
                    <button type="button" className="trv-principal" disabled={effet.trim() === ''} onClick={() => void envoyer('chercher-fournisseur', charge())}>Trouver un fournisseur</button>
                    <button type="button" disabled={effet.trim() === '' || k.aBord.marchandises.length === 0} onClick={() => void envoyer('chercher-acheteur', charge())}>Trouver un acheteur</button>
                </div>
            </div>
            <h4>Marchandises disponibles</h4>
            {f?.traitre && <p className="trv-alerte">L’intermédiaire a fait un 2 naturel : informateur, agent ou traître (p. 238).</p>}
            <div className="trv-defile trv-defile-haut">
            <table data-fournisseur>
                <thead><tr><th>D66</th><th>Marchandise</th><th>Tonnes</th><th>Achat</th><th className="trv-valeur">Cr / t</th><th /></tr></thead>
                <tbody>
                    {!f || f.marchandises.length === 0 ? <tr><td colSpan={6} className="trv-discret">{f ? 'Ce fournisseur n’a rien à vendre.' : 'Aucun fournisseur.'}</td></tr> : f.marchandises.map(m => (
                        <tr key={m.d66}>
                            <td className="trv-mono">{m.d66}</td><td>{nom(m.d66)}</td><td className="trv-mono">{m.tonnes} t</td><td className="trv-mono">{m.pourcent} %</td>
                            <td className="trv-valeur">{fmt(Math.round(prix(m.d66) * m.pourcent / 100))}</td>
                            <td className="trv-ligne">
                                <input type="number" aria-label={`Tonnes de ${nom(m.d66)} à acheter`} min={1} max={m.tonnes} value={quantites[`a${m.d66}`] ?? String(m.tonnes)} onChange={e => setQuantites({ ...quantites, [`a${m.d66}`]: e.target.value })} />
                                <button type="button" onClick={() => void envoyer('acheter', { d66: m.d66, tonnes: entier(quantites[`a${m.d66}`] ?? String(m.tonnes)) })}>Acheter</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            </div>
            {f?.exotiques ? <p className="trv-discret">Et {f.exotiques} « Exotiques » : à l’Arbitre (p. 241).</p> : null}
            <h4>En soute</h4>
            {a?.traitre && <p className="trv-alerte">L’intermédiaire de l’acheteur a fait un 2 naturel : informateur, agent ou traître (p. 238).</p>}
            <table data-en-soute>
                <thead><tr><th>Marchandise</th><th>Quantité</th><th className="trv-valeur">Payé / t</th><th>Vente</th><th /></tr></thead>
                <tbody>
                    {k.aBord.marchandises.length === 0 ? <tr><td colSpan={5} className="trv-discret">Aucune marchandise.</td></tr> : k.aBord.marchandises.map(m => {
                        const offre = a?.prix.find(p => p.id === m.id);
                        return (
                            <tr key={m.id}>
                                <td>{nom(m.d66)}</td><td className="trv-mono">{m.tonnes} t</td><td className="trv-valeur">{fmt(m.prixParTonne)} Cr</td>
                                <td className="trv-mono">{offre ? `${offre.pourcent} % — ${fmt(Math.round(prix(m.d66) * offre.pourcent / 100))} Cr/t` : '—'}</td>
                                <td className="trv-ligne">
                                    {offre && <>
                                        <input type="number" aria-label={`Tonnes de ${nom(m.d66)} à vendre`} min={1} max={m.tonnes} value={quantites[m.id] ?? String(m.tonnes)} onChange={e => setQuantites({ ...quantites, [m.id]: e.target.value })} />
                                        <button type="button" className="trv-principal" onClick={() => void envoyer('vendre', { marchandiseId: m.id, tonnes: entier(quantites[m.id] ?? String(m.tonnes)) })}>Vendre ici</button>
                                    </>}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </>
    );
}

/** **L'onglet Commerce du pupitre.** */
export function CommerceTraveller({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    return (
        <div data-commerce-traveller>
            <BarreDuCommerce vue={vue} />
            <div className="trv-colonnes">
                <div className="trv-colonne"><h3>Escale et caisse</h3><EscaleEtCaisse vue={vue} envoyer={envoyer} /></div>
                <div className="trv-colonne"><h3>Passagers, fret et courrier</h3><PassagersFretCourrier vue={vue} envoyer={envoyer} /></div>
                <div className="trv-colonne"><h3>Commerce spéculatif</h3><Speculatif vue={vue} envoyer={envoyer} /></div>
            </div>
        </div>
    );
}

/** **Le commerce vu de la tablette** : la caisse, la soute, ce qui est à bord — lecture seule. */
export function CommerceEquipage({ vue }: { vue: VueVaisseau }) {
    const k = vue.commerce, d = k.derive, v = vue.vaisseau!;
    const nomDe = (id: string | null) => k.mondes.find(m => m.id === id)?.nom ?? '—';
    const nom = (d66: number) => d.marchandises.find(m => m.d66 === d66)?.nom ?? String(d66);
    return (
        <div data-commerce-equipage>
            <h3>Commerce</h3>
            <div className="trv-carte">
                <div className="trv-ligne trv-entre"><span>Caisse du bord</span><span className={`trv-caisse trv-mono${k.caisse < 0 ? ' trv-alerte' : ''}`} data-caisse-equipage>{fmt(k.caisse)} Cr</span></div>
                {d.actuel && <div className="trv-discret">Escale : {d.actuel.nom} ({d.actuel.profil}){d.destination ? ` — destination ${d.destination.nom}, ${d.destination.parsecs} parsec${d.destination.parsecs > 1 ? 's' : ''}` : ''}</div>}
            </div>
            {d.place && <div className="trv-jauge" data-jauge="Soute">
                <div className="trv-jauge-tete"><span>Soute</span><span className="trv-valeur">{d.place.soute} / {v.cargaison} t</span></div>
                <div className="trv-jauge-barre trv-ambre"><span style={{ width: `${v.cargaison > 0 ? Math.min(100, (d.place.soute / v.cargaison) * 100) : 0}%` }} /></div>
            </div>}
            <table>
                <tbody>
                    {k.aBord.passagers.map(p => <tr key={p.id}><td>{p.nombre} passager{p.nombre > 1 ? 's' : ''} ({CLASSES.find(c => c[0] === p.classe)![1].toLowerCase()})</td><td>→ {nomDe(p.destination)}</td></tr>)}
                    {k.aBord.lots.map(l => <tr key={l.id}><td>Fret, {l.tonnes} t</td><td>→ {nomDe(l.destination)}</td></tr>)}
                    {k.aBord.courrier.map(c => <tr key={c.id}><td>Courrier, {c.conteneurs * 5} t</td><td>→ {nomDe(c.destination)}</td></tr>)}
                    {k.aBord.marchandises.map(m => <tr key={m.id}><td>{nom(m.d66)}, {m.tonnes} t</td><td className="trv-mono">{fmt(m.prixParTonne)} Cr/t</td></tr>)}
                    {k.aBord.passagers.length + k.aBord.lots.length + k.aBord.courrier.length + k.aBord.marchandises.length === 0 && <tr><td className="trv-discret">Soute et cabines vides.</td></tr>}
                </tbody>
            </table>
        </div>
    );
}
