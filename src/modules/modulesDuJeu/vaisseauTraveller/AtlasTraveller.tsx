import { useState } from 'react';
import type { Monde, PropositionDeMonde, VueVaisseau } from '../../../../outils/traveller/vaisseau/moteur.mjs';
import * as A from '../../../../outils/traveller/vaisseau/mondes.mjs';
import { CODES_COMMERCIAUX, TARIF_D_AMARRAGE, CARBURANT_DE_L_ASTROPORT } from '../../../../outils/traveller/vaisseau/commerce.mjs';

/**
 * **Atlas des mondes — Traveller** (TRV-M4, 28/11/2026 ; spécification
 * `documentation/Planning/2026-11-28-traveller-atlas-des-mondes.md`). Dessin Stitch « Pupitre du meneur —
 * Atlas », version B choisie par David le 28/11 (hexagones jointifs, légende et « Corriger » repris de la
 * version A) : la carte du sous-secteur à gauche, la fiche du monde à droite. Les mondes sont ceux du
 * commerce ; le meneur garde, relance ou efface ce que le livre propose (« Proposition à valider »).
 * Livre de règles v2.2, p. 242-257.
 */
type Envoyer = (id: string, charge?: unknown) => Promise<boolean>;
type MondeDeCarte = Pick<Monde, 'hex' | 'nom' | 'astroport' | 'nt' | 'zone' | 'bases' | 'geante' | 'taille' | 'connu'>;

const S = 40, H = Math.sqrt(3) * S;
const centre = (hex: string) => { const { colonne: c, ligne: l } = A.lireHex(hex)!; return { x: S + (c - 1) * 1.5 * S, y: H / 2 + (l - 1) * H + (c % 2 === 0 ? H / 2 : 0) }; };
const sommets = (x: number, y: number) => Array.from({ length: 6 }, (_, i) => `${(x + S * Math.cos((Math.PI / 3) * i)).toFixed(1)},${(y + S * Math.sin((Math.PI / 3) * i)).toFixed(1)}`).join(' ');
const LARGEUR = S * (1.5 * (A.COLONNES - 1) + 2), HAUTEUR = H * (A.LIGNES + 0.5);
const QUALITES: Record<string, string> = { A: 'excellente', B: 'bonne', C: 'routine', D: 'mauvaise', E: 'frontière', X: 'pas d’astroport' };
const PROVENANCES: Record<Monde['provenance'], string> = { livre: 'généré selon le livre', modifie: 'généré puis modifié', meneur: 'choisi par le meneur' };
const nomLong = (m: Pick<Monde, 'profil' | 'bases' | 'geante'>) => `${m.profil}${m.bases.length ? `  ${m.bases.join(' ')}` : ''}${m.geante ? '  G' : ''}`;

/** **La carte du sous-secteur** : 8 × 10 hexagones jointifs, colonnes paires décalées vers le bas (p. 256). */
export function CarteDuSousSecteur({ mondes, propositions = [], voies, routes, selection, onChoisir }: {
    mondes: MondeDeCarte[]; propositions?: PropositionDeMonde[]; voies: [string, string][]; routes: [string, string][]; selection?: string | null; onChoisir?: (hex: string) => void;
}) {
    const parHex = new Map(mondes.filter(m => m.hex).map(m => [m.hex!, m]));
    const proposes = new Map(propositions.map(p => [p.hex, p]));
    const trait = ([a, b]: [string, string], cle: string, classe: string) => { const p = centre(a), q = centre(b); return <line key={cle} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={classe} />; };
    return (
        <svg className="trv-carte-svg" viewBox={`0 0 ${LARGEUR.toFixed(0)} ${HAUTEUR.toFixed(0)}`} role="img" aria-label="Carte du sous-secteur" data-carte-du-sous-secteur>
            {/* Trois couches : les hexagones, puis les voies et les routes, puis les mondes — un trait ne couvre jamais un nom (capture du 28/11). */}
            {A.TOUS_LES_HEX.map(hex => {
                const { x, y } = centre(hex), m = parHex.get(hex), p = proposes.get(hex);
                const zone = m?.zone ?? 'verte';
                return (
                    <g key={hex} data-hex={hex} className={`trv-hex${selection === hex ? ' trv-hex-choisi' : ''}${m ? ' trv-hex-monde' : ''}${zone !== 'verte' ? ` trv-hex-${zone}` : ''}${p ? ' trv-hex-propose' : ''}`}
                        onClick={onChoisir ? () => onChoisir(hex) : undefined} role={onChoisir ? 'button' : undefined} aria-label={m ? `${hex} ${m.nom}` : `Hexagone ${hex}`}>
                        <polygon points={sommets(x, y)} />
                        <text x={x} y={y - H / 2 + 11} className="trv-hex-numero">{hex}</text>
                    </g>
                );
            })}
            <g className="trv-traits">
                {voies.map((v, i) => trait(v, `v${i}`, 'trv-voie'))}
                {routes.map((r, i) => trait(r, `r${i}`, 'trv-route'))}
            </g>
            {A.TOUS_LES_HEX.map(hex => {
                const { x, y } = centre(hex), m = parHex.get(hex), p = proposes.get(hex);
                if (!m && !p) return null;
                return (
                    <g key={`m${hex}`} className="trv-hex-contenu" data-monde-sur-la-carte={hex}>
                        {m && <>
                            {m.taille === 0 ? <circle cx={x} cy={y - 4} r={4} className="trv-hex-ceinture" /> : <circle cx={x} cy={y - 4} r={4.5} className="trv-hex-point" />}
                            {m.geante && <circle cx={x + 12} cy={y - 10} r={2.5} className="trv-hex-geante" />}
                            {m.bases.length > 0 && <text x={x - 14} y={y - 1} className="trv-hex-bases">{m.bases.join('')}</text>}
                            <text x={x} y={y + 10} className={`trv-hex-nom${m.connu ? '' : ' trv-hex-inconnu'}`}>{m.nom.length > 11 ? `${m.nom.slice(0, 10)}…` : m.nom}</text>
                            <text x={x} y={y + 21} className="trv-hex-profil">{m.astroport}-{m.nt}</text>
                        </>}
                        {!m && p && <>
                            <circle cx={x} cy={y - 4} r={4} className="trv-hex-ceinture" />
                            <text x={x} y={y + 10} className="trv-hex-profil">{p.monde.astroport}-{p.monde.nt} ?</text>
                        </>}
                    </g>
                );
            })}
        </svg>
    );
}

function LegendeDeLaCarte() {
    return <p className="trv-discret" data-legende>— voie de communication · ‐ ‐ route commerciale (p. 244) · contour ambre : zone Ambre · contour rouge : zone Rouge · ○ ceinture ou proposition · • géante gazeuse · nom en italique : inconnu des Voyageurs</p>;
}

function FicheDuMonde({ m, vue, envoyer }: { m: Monde; vue: VueVaisseau; envoyer: Envoyer }) {
    const k = vue.commerce;
    const actuel = k.mondes.find(x => x.id === k.mondeActuel);
    const parsecs = actuel?.hex && m.hex && actuel.id !== m.id ? A.distance(actuel.hex, m.hex) : null;
    const [notes, setNotes] = useState<string | null>(null);
    const [corriger, setCorriger] = useState(false);
    const [voie, setVoie] = useState('');
    const autres = k.mondes.filter(x => x.hex && x.id !== m.id);
    const lignes: [string, string][] = [
        ['Astroport', `${m.astroport} — ${QUALITES[m.astroport]}, carburant ${CARBURANT_DE_L_ASTROPORT[m.astroport]}${TARIF_D_AMARRAGE[m.astroport] ? `, amarrage 1D × ${new Intl.NumberFormat('fr-FR').format(TARIF_D_AMARRAGE[m.astroport]!)} Cr` : ''}`],
        ['Dimension', `${m.taille} — ${A.DIMENSIONS[m.taille] ?? ''}`], ['Atmosphère', `${m.atmosphere} — ${A.ATMOSPHERES[m.atmosphere] ?? ''}`],
        ['Température', m.temperature ? A.NOM_DES_TEMPERATURES[m.temperature]! : '—'], ['Hydrographie', `${m.hydro} — ${A.HYDROGRAPHIES[m.hydro] ?? ''}`],
        ['Population', `${m.population} — ${A.POPULATIONS[m.population] ?? ''}`], ['Gouvernement', `${m.gouvernement} — ${A.GOUVERNEMENTS[m.gouvernement] ?? ''}`],
        ['Loi', `${m.loi} — ${A.nomDeLaLoi(m.loi)}`], ['NT', `${m.nt}${m.population > 0 && m.nt < A.ntMinimal(m.atmosphere) ? ` — sous le minimum vital (${A.ntMinimal(m.atmosphere)}, p. 255)` : ''}`],
    ];
    return (
        <div className="trv-carte" data-fiche-du-monde={m.id}>
            <div className="trv-ligne">
                <h3 className="trv-sans-trait">{m.nom}{m.hex && !m.nom.endsWith(m.hex) ? ` — ${m.hex}` : ''}</h3>
                <span className="trv-codes">{m.codes.map(c => <span key={c} className="trv-code" title={CODES_COMMERCIAUX[c]}>{c}</span>)}</span>
                <span className="trv-etiquette" data-provenance>{PROVENANCES[m.provenance]}</span>
            </div>
            <p className="trv-mono trv-profil-long">{nomLong(m)}{m.zone !== 'verte' ? `  ${m.zone === 'ambre' ? 'A' : 'R'}` : ''}</p>
            <table>
                <thead><tr><th>Caractéristique</th><th>Valeur et description</th></tr></thead>
                <tbody>{lignes.map(([l, val]) => <tr key={l}><td className="trv-mono">{l}</td><td>{val}</td></tr>)}</tbody>
            </table>
            {m.bases.length > 0 && <p>Bases : {m.bases.map(b => A.BASES[b as keyof typeof A.BASES]).join(', ')}</p>}
            {m.factions.length > 0 && <><h4>Factions</h4>{m.factions.map((f, i) => <div key={i}>{A.GOUVERNEMENTS[f.gouvernement]} — {f.puissance}</div>)}</>}
            {m.culture !== null && <p><strong>Culture :</strong> {m.culture} {A.CULTURES[m.culture]}</p>}
            <label className="trv-ligne"><input type="checkbox" checked={m.connu} onChange={e => void envoyer('corriger-monde', { mondeId: m.id, connu: e.target.checked })} /> Connu des Voyageurs</label>
            <h4>Notes</h4>
            <textarea aria-label={`Notes sur ${m.nom}`} className="trv-notes" placeholder={`Notes du meneur sur ${m.nom}…`} value={notes ?? m.notes}
                onChange={e => setNotes(e.target.value)} onBlur={() => { if (notes !== null && notes !== m.notes) void envoyer('corriger-monde', { mondeId: m.id, notes }); setNotes(null); }} />
            <div className="trv-ligne">
                <button type="button" className="trv-principal" onClick={() => void envoyer('escale', { mondeId: m.id })} disabled={k.mondeActuel === m.id}>Escale ici</button>
                {parsecs !== null && <button type="button" disabled={parsecs < 1 || parsecs > 6} onClick={() => void envoyer('destination', { mondeId: m.id })}>Destination ({parsecs} parsec{parsecs > 1 ? 's' : ''})</button>}
                <button type="button" aria-expanded={corriger} onClick={() => setCorriger(!corriger)}>Corriger</button>
                <button type="button" onClick={() => void envoyer('retirer-monde', { mondeId: m.id })}>Effacer</button>
            </div>
            {corriger && <CorrigerLeMonde m={m} envoyer={envoyer} fermer={() => setCorriger(false)} />}
            {m.hex && autres.length > 0 && (
                <div className="trv-ligne">
                    <select aria-label="Voie de communication vers" value={voie} onChange={e => setVoie(e.target.value)}>
                        <option value="">Voie de communication vers…</option>
                        {autres.map(x => <option key={x.id} value={x.hex!}>{x.nom} ({x.hex})</option>)}
                    </select>
                    <button type="button" disabled={!voie} onClick={() => void envoyer('voie', { a: m.hex, b: voie })}>Tracer ou effacer</button>
                </div>
            )}
        </div>
    );
}

function CorrigerLeMonde({ m, envoyer, fermer }: { m: Monde; envoyer: Envoyer; fermer: () => void }) {
    const [nom, setNom] = useState(m.nom);
    const [profil, setProfil] = useState(m.profil);
    const [zone, setZone] = useState(m.zone);
    const [bases, setBases] = useState(m.bases);
    const [geante, setGeante] = useState(m.geante);
    const [hex, setHex] = useState(m.hex ?? '');
    const enregistrer = async () => {
        const ok = await envoyer('noter-monde', { monde: { nom: m.nom, profil, zone, bases, geante, hex: hex.trim() || null } });
        if (ok && nom.trim() && nom.trim() !== m.nom) await envoyer('corriger-monde', { mondeId: m.id, nom: nom.trim() });
        if (ok) fermer();
    };
    return (
        <div className="trv-etape" data-corriger-le-monde>
            <div className="trv-ligne">Nom <input aria-label="Nom du monde corrigé" value={nom} onChange={e => setNom(e.target.value)} />
                Profil <input aria-label="Profil corrigé" className="trv-mono" size={10} value={profil} onChange={e => setProfil(e.target.value)} />
                Hexagone <input aria-label="Hexagone corrigé" className="trv-mono" size={5} placeholder="0104" value={hex} onChange={e => setHex(e.target.value)} /></div>
            <ChoixDuMonde zone={zone} setZone={setZone} bases={bases} setBases={setBases} geante={geante} setGeante={setGeante} />
            <button type="button" className="trv-principal" onClick={() => void enregistrer()}>Enregistrer</button>
        </div>
    );
}

function ChoixDuMonde({ zone, setZone, bases, setBases, geante, setGeante }: {
    zone: Monde['zone']; setZone: (z: Monde['zone']) => void; bases: string[]; setBases: (b: string[]) => void; geante: boolean; setGeante: (g: boolean) => void;
}) {
    return (
        <>
            <div className="trv-ligne">Zone
                <select aria-label="Zone du monde" value={zone} onChange={e => setZone(e.target.value as Monde['zone'])}><option value="verte">verte</option><option value="ambre">Ambre</option><option value="rouge">Rouge</option></select>
                <label><input type="checkbox" checked={geante} onChange={e => setGeante(e.target.checked)} /> Géante gazeuse</label>
            </div>
            <div className="trv-ligne">Bases {Object.entries(A.BASES).map(([b, nom]) => (
                <label key={b} title={nom}><input type="checkbox" aria-label={`Base ${nom}`} checked={bases.includes(b)} onChange={e => setBases(e.target.checked ? [...bases, b] : bases.filter(x => x !== b))} /> {b}</label>
            ))}</div>
        </>
    );
}

function HexagoneVide({ hex, envoyer }: { hex: string; envoyer: Envoyer }) {
    const [nom, setNom] = useState('');
    const [profil, setProfil] = useState('');
    const [zone, setZone] = useState<Monde['zone']>('verte');
    const [bases, setBases] = useState<string[]>([]);
    const [geante, setGeante] = useState(false);
    return (
        <div className="trv-carte" data-hexagone-vide={hex}>
            <h3 className="trv-sans-trait">Hexagone {hex}</h3>
            <button type="button" className="trv-principal" onClick={() => void envoyer('generer-monde', { hex })}>Générer un monde ici</button>
            <h4>Ou noter un monde de la campagne</h4>
            <div className="trv-ligne">
                <input aria-label="Nom du nouveau monde" placeholder="Nom" value={nom} onChange={e => setNom(e.target.value)} />
                <input aria-label="Profil du nouveau monde" placeholder="Profil UWP" className="trv-mono" size={10} value={profil} onChange={e => setProfil(e.target.value)} />
            </div>
            <ChoixDuMonde zone={zone} setZone={setZone} bases={bases} setBases={setBases} geante={geante} setGeante={setGeante} />
            <button type="button" disabled={!nom.trim() || !profil.trim()} onClick={() => void envoyer('noter-monde', { monde: { nom: nom.trim(), profil: profil.trim(), hex, zone, bases, geante } })}>Noter le monde</button>
        </div>
    );
}

function Proposition({ p, envoyer }: { p: PropositionDeMonde; envoyer: Envoyer }) {
    const [nom, setNom] = useState('');
    return (
        <div className="trv-carte" data-proposition={p.hex}>
            <h4>Proposition — {p.hex}</h4>
            <p>Généré selon le livre : <strong className="trv-mono">{nomLong(p.monde)} {p.monde.codes.join(' ')}</strong></p>
            <p className="trv-discret">{p.jets.join(' · ')}</p>
            {p.ambre && <p className="trv-alerte">À examiner pour une zone Ambre (p. 256).</p>}
            {p.ntSousLeMinimum && <p className="trv-alerte">NT sous le minimum vital de son atmosphère (p. 255).</p>}
            <div className="trv-ligne">
                <input aria-label="Nom du monde proposé" placeholder={`Monde ${p.hex}`} value={nom} onChange={e => setNom(e.target.value)} />
                <button type="button" className="trv-principal" onClick={() => void envoyer('garder-proposition', { hex: p.hex, ...(nom.trim() ? { nom: nom.trim() } : {}) })}>Garder</button>
                <button type="button" onClick={() => void envoyer('generer-monde', { hex: p.hex })}>Relancer</button>
                <button type="button" onClick={() => void envoyer('effacer-proposition', { hex: p.hex })}>Effacer</button>
            </div>
        </div>
    );
}

/** **L'onglet Atlas du pupitre.** */
export function AtlasTraveller({ vue, envoyer }: { vue: VueVaisseau; envoyer: Envoyer }) {
    const a = vue.atlas, mondes = vue.commerce.mondes;
    const [selection, setSelection] = useState<string | null>(null);
    const [nom, setNom] = useState('');
    // La sélection : un hexagone de la carte, ou « id:… » pour un monde hors de la carte.
    const choisi = selection ? mondes.find(m => (selection.startsWith('id:') ? m.id === selection.slice(3) : m.hex === selection)) : null;
    const propose = selection ? a.proposition.find(p => p.hex === selection) : null;
    const horsCarte = mondes.filter(m => !m.hex);
    return (
        <div data-atlas-traveller>
            <p className="trv-barre-etat trv-mono" data-etat-de-l-atlas>
                Sous-secteur : {a.nom} — densité {A.DENSITES[a.densite].nom.toLowerCase()} — {mondes.filter(m => m.hex).length} mondes, {mondes.filter(m => m.hex && m.connu).length} connus des Voyageurs
                {a.proposition.length ? ` — ${a.proposition.length} proposé${a.proposition.length > 1 ? 's' : ''}` : ''}
            </p>
            <div className="trv-atlas">
                <div className="trv-colonne">
                    <h3>La carte</h3>
                    <div className="trv-ligne">
                        <button type="button" className="trv-principal" onClick={() => void envoyer('generer-sous-secteur')}>Générer le sous-secteur</button>
                        <input aria-label="Nom du sous-secteur" placeholder={a.nom} value={nom} onChange={e => setNom(e.target.value)} />
                        <button type="button" disabled={!nom.trim()} onClick={() => void envoyer('atlas', { nom: nom.trim() }).then(ok => ok && setNom(''))}>Nommer</button>
                        <select aria-label="Densité" value={a.densite} onChange={e => void envoyer('atlas', { densite: e.target.value })}>
                            {Object.entries(A.DENSITES).map(([d, x]) => <option key={d} value={d}>Densité : {x.nom.toLowerCase()}</option>)}
                        </select>
                    </div>
                    {a.proposition.length > 1 && (
                        <div className="trv-ligne trv-rappel">{a.proposition.length} mondes proposés selon le livre.
                            <button type="button" className="trv-principal" onClick={() => void envoyer('garder-proposition')}>Tout garder</button>
                            <button type="button" onClick={() => void envoyer('effacer-proposition')}>Tout effacer</button>
                        </div>
                    )}
                    <CarteDuSousSecteur mondes={mondes} propositions={a.proposition} voies={a.voies} routes={a.routes} selection={selection} onChoisir={setSelection} />
                    <LegendeDeLaCarte />
                    {horsCarte.length > 0 && (
                        <div className="trv-ligne">
                            <select aria-label="Monde hors de la carte" value={selection?.startsWith('id:') ? selection : ''} onChange={e => setSelection(e.target.value || null)}>
                                <option value="">Hors de la carte ({horsCarte.length})…</option>
                                {horsCarte.map(m => <option key={m.id} value={`id:${m.id}`}>{m.nom}</option>)}
                            </select>
                            <span className="trv-discret">« Corriger » lui donne son hexagone.</span>
                        </div>
                    )}
                </div>
                <div className="trv-colonne">
                    <h3>Le monde</h3>
                    {!selection && <p className="trv-discret">Choisis un hexagone sur la carte.</p>}
                    {choisi && <FicheDuMonde key={choisi.id} m={choisi} vue={vue} envoyer={envoyer} />}
                    {selection && !choisi && !selection.startsWith('id:') && (propose ? <Proposition key={propose.hex + propose.monde.profil} p={propose} envoyer={envoyer} /> : <HexagoneVide key={selection} hex={selection} envoyer={envoyer} />)}
                </div>
            </div>
        </div>
    );
}

/** **L'atlas de la tablette** : la carte et la table des mondes connus. */
export function AtlasEquipage({ vue }: { vue: VueVaisseau }) {
    const mondes = vue.commerce.mondes.filter(m => m.hex && m.connu);
    if (!mondes.length) return null;
    return (
        <div data-atlas-equipage>
            <h3>{vue.atlas.nom}</h3>
            <CarteDuSousSecteur mondes={mondes} voies={vue.atlas.voies} routes={vue.atlas.routes} />
            <table>
                <thead><tr><th>Monde</th><th>Hex</th><th>Profil</th><th>Codes</th></tr></thead>
                <tbody>{mondes.map(m => <tr key={m.id}><td>{m.nom}</td><td className="trv-mono">{m.hex}</td><td className="trv-mono">{nomLong(m)}{m.zone !== 'verte' ? `  ${m.zone === 'ambre' ? 'A' : 'R'}` : ''}</td><td>{m.codes.join(' ')}</td></tr>)}</tbody>
            </table>
        </div>
    );
}
