import { useRef, useState } from 'react';
import type { CommandeDeModule, ResultatDeModule } from '../protocole';
import type { Source, VueSourcesMJ, VueSourcesJoueur, Piste } from '../../../../outils/noc/sources/moteur.mjs';
import { ATOUTS, EXEMPLES, disponible } from '../../../../outils/noc/sources/regles.mjs';
import coin from '../../../../docs/systems/noc/theme/ornements/coin.svg?raw';
import separateur from '../../../../docs/systems/noc/theme/ornements/separateur.svg?raw';
import fond from '../../../../docs/systems/noc/theme/ornements/fond.svg?raw';
import '../../../../outils/noc/administration/style.css';
import '../../../../outils/noc/sources/style.css';

const nombre = (v: string) => Math.max(0, Math.min(100_000, Math.trunc(Number(v)) || 0));
const piste = (p: Piste) => `Traque ${p.traque} · Séquelles ${p.sequelles}`;
const nouvelle = (): Source => ({ id: crypto.randomUUID(), nom: '', atout: Object.keys(ATOUTS)[0], gain: 1, controle: true,
    marque: '', exclusion: '', conditions: '', reference: 'Source libre — décision de la Loi', noteLoi: '', visible: true });
function Ornement({ dessin, classe }: { dessin: string; classe: string }) {
    return <span aria-hidden="true" data-noc-ornement className={classe} dangerouslySetInnerHTML={{ __html: dessin }} />;
}
function Entete({ nom }: { nom: string }) {
    return <header className="noc-entete-sources"><Ornement dessin={fond} classe="noc-fond" /><p className="noc-discret">NOC · La Cabale</p>
        <h2>Sources et factions de la Cabale</h2><p>{nom}</p><Ornement dessin={separateur} classe="noc-separateur" /></header>;
}
export function VueJoueurSourcesNoc({ vue }: { vue: VueSourcesJoueur }) {
    return <section className="noc-administration noc-sources" data-noc-sources-joueur><Entete nom={vue.nom} />
        <div className="noc-colonnes-joueur"><div className="noc-panneau"><h3>Sources partagées</h3>
            {!vue.sources.length && <p>Aucune Source partagée par la Loi.</p>}
            {vue.sources.map(s => <article className="noc-source" key={s.id}><h4>{s.nom}</h4><p>{ATOUTS[s.atout]} +{s.gain}</p>
                <p>{!s.controle ? 'Contrôle perdu' : s.accessible ? 'Accessible' : 'Exclue'}</p><p>{s.conditions}</p><small>{s.reference}</small></article>)}
        </div><div className="noc-papier"><Ornement dessin={coin} classe="noc-coin noc-coin-0" /><Ornement dessin={coin} classe="noc-coin noc-coin-2" />
            <h3>Relations de faction</h3>{vue.factions.map(f => <article className="noc-source" key={f.id}><h4>{f.nom}</h4><p>Cabale : {piste(f.cabale)}</p>
                <p>Mon Héros : {piste(f.personnelle)}</p></article>)}<p>Ces pistes par faction sont distinctes de la Traque globale de votre fiche.</p>
        </div></div></section>;
}
type Props = { vue: VueSourcesMJ; envoyerCommande: (c: CommandeDeModule) => Promise<ResultatDeModule>;
    surLePoste?: boolean; confirmer: (annuler: boolean) => Promise<void> };
export function PupitreSourcesNoc({ vue, envoyerCommande, surLePoste = true, confirmer }: Props) {
    const [erreur, signaler] = useState(''), [occupe, occuper] = useState(false), verrou = useRef(false);
    const formulaireSource = useRef<HTMLDetailsElement>(null), formulairePiste = useRef<HTMLDetailsElement>(null);
    const [edition, editer] = useState<Source>(nouvelle), [inclus, dejaInclus] = useState(false), [choisie, choisir] = useState('');
    const [faction, choisirFaction] = useState(vue.factions[0]?.id ?? ''), [membre, choisirMembre] = useState(''), [traque, fixerTraque] = useState(0), [sequelles, fixerSequelles] = useState(0);
    const [contacts, retenir] = useState<number[]>([]), [perdu, perdre] = useState('');
    const [f, ecrireFaction] = useState<{ id: string; nom: string; visible: boolean; noteLoi: string }>({ id: crypto.randomUUID(), nom: '', visible: true, noteLoi: '' });
    const executer = async (action: () => Promise<unknown>) => {
        if (verrou.current) return; verrou.current = true; occuper(true); signaler('');
        try { await action(); } catch (e) { signaler(e instanceof Error ? e.message : String(e)); }
        finally { verrou.current = false; occuper(false); }
    };
    const envoyer = async (id: string, charge: unknown) => { const r = await envoyerCommande({ id, charge }); if (!r.ok) throw new Error(r.erreur); };
    const preparer = (id: string, charge: Record<string, unknown>) => void executer(() => envoyer(id, { transactionId: crypto.randomUUID(), ...charge }));
    const source = vue.sources.find(s => s.id === choisie) ?? vue.sources[0], w = vue.ecriture;
    const interdit = occupe || !!w, sansFiche = !vue.reflet;
    const factionNom = (id: string) => vue.factions.find(f => f.id === id)?.nom ?? 'Aucune';
    const options = <><option value="">Aucune</option>{vue.factions.map(f => <option value={f.id} key={f.id}>{f.nom}</option>)}</>;
    const changerSource = (p: Partial<Source>) => editer(s => ({ ...s, ...p }));
    return <section className="noc-administration noc-sources" data-noc-sources-mj aria-busy={occupe}><Entete nom={vue.reflet?.nom ?? 'Cabale à relier au poste MJ'} />
        {erreur && <p role="alert" className="noc-erreur">{erreur}</p>}
        {sansFiche && !w && <p role="status">Créer ou ouvrir la fiche de Cabale NOC au poste MJ pour relier ses Atouts et Contacts.</p>}
        {!surLePoste && <p role="status">Préparation possible ici ; la confirmation des changements de fiche se fait au poste MJ.</p>}
        <div className="noc-colonnes noc-colonnes-sources"><div className="noc-panneau"><h3>01 · Sources</h3>
            <p className="noc-discret">Déclarez ici l’utilisation d’une Source. Le jet d’un Atout ne désigne pas automatiquement sa Source.</p>
            <div className="noc-registre">{vue.sources.map(s => <button type="button" key={s.id} aria-pressed={s.id === source?.id} onClick={() => choisir(s.id)}>
                <strong>{s.nom}</strong><span>{ATOUTS[s.atout]} +{s.gain}</span><span>{!s.controle ? 'Contrôle perdu' : disponible(s, vue.factions) ? 'Accessible' : 'Exclue'}</span>
            </button>)}</div>
            {source && <article className="noc-source"><h4>{source.nom}</h4><p>Marqué : {factionNom(source.marque)} · Exclusion : {factionNom(source.exclusion)}</p>
                <p>{source.conditions}</p><small>{source.reference}</small>
                <p>{source.marque ? `Utilisation : +${1 + (vue.reflet?.menace ?? 0)} Traque ${factionNom(source.marque)} (1 + Menace).` : 'Sans Marqué.'}</p>
                <button type="button" className="noc-principal" disabled={interdit || sansFiche || !disponible(source, vue.factions)} onClick={() => preparer('utiliser', { id: source.id })}>Utiliser cette Source</button>
                <button type="button" disabled={interdit} onClick={() => { editer({ ...source }); dejaInclus(false); if (formulaireSource.current) formulaireSource.current.open = true; }}>Modifier cette Source</button>
            </article>}
            <details ref={formulaireSource}><summary>Rattacher ou modifier une Source</summary><fieldset disabled={interdit || sansFiche}>
                <label>Exemple sourcé<select value="" onChange={e => { const s = EXEMPLES.find(s => s.id === e.target.value); if (s) { editer({ ...s, id: crypto.randomUUID(), controle: true, visible: true, noteLoi: '' }); dejaInclus(false); } }}>
                    <option value="">Choisir un exemple</option>{EXEMPLES.map(s => <option key={s.id} value={s.id}>{s.nom} — {s.reference}</option>)}</select></label>
                <button type="button" onClick={() => { editer(nouvelle()); dejaInclus(false); }}>Nouvelle Source libre</button>
                <label>Nom de la Source<input maxLength={160} value={edition.nom} onChange={e => changerSource({ nom: e.target.value })} /></label>
                <label>Atout fourni<select value={edition.atout} onChange={e => changerSource({ atout: e.target.value })}>{Object.entries(ATOUTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                <label>Gain de la Source<input type="number" min={1} max={4} value={edition.gain} onChange={e => changerSource({ gain: Math.max(1, Math.min(4, nombre(e.target.value))) })} /></label>
                <label>Faction de Marqué<select value={edition.marque} onChange={e => changerSource({ marque: e.target.value })}>{options}</select></label>
                <label>Faction d’Exclusion<select value={edition.exclusion} onChange={e => changerSource({ exclusion: e.target.value })}>{options}</select></label>
                <label>Conditions et Revers<textarea maxLength={4000} value={edition.conditions} onChange={e => changerSource({ conditions: e.target.value })} /></label>
                <label>Référence de la Source<input maxLength={300} value={edition.reference} onChange={e => changerSource({ reference: e.target.value })} /></label>
                <label>Note de la Loi — Source privée<textarea maxLength={4000} value={edition.noteLoi} onChange={e => changerSource({ noteLoi: e.target.value })} /></label>
                <label className="noc-case"><input type="checkbox" checked={edition.controle} onChange={e => changerSource({ controle: e.target.checked })} />Source contrôlée</label>
                <label className="noc-case"><input type="checkbox" checked={edition.visible} onChange={e => changerSource({ visible: e.target.checked })} />Partager cette Source aux joueurs</label>
                {!vue.sources.some(s => s.id === edition.id) && <label className="noc-case"><input type="checkbox" checked={inclus} onChange={e => dejaInclus(e.target.checked)} />Gain déjà compris dans la fiche</label>}
                <button type="button" disabled={!edition.nom.trim()} onClick={() => preparer('source', { source: edition, dejaInclus: inclus })}>Préparer le rattachement</button>
            </fieldset></details>
        </div><div className="noc-panneau"><h3>02 · Factions et Traque</h3><p>Menace actuelle : <strong>{vue.reflet?.menace ?? 'à relire au poste'}</strong></p>
            <p className="noc-discret">Exclusion à 5 : seuls les apports des Sources concernées sont retirés. Séquelles et conséquences de seuil : décision de la Loi.</p>
            {vue.factions.map(x => <article key={x.id} className={`noc-faction ${x.cabale.traque >= 5 ? 'noc-exclue' : ''}`}><h4>{x.nom}{!x.visible && ' · privée'}</h4>
                <p>{piste(x.cabale)}{x.cabale.traque >= 5 && ' · Contacts indisponibles'}</p>
                <button type="button" disabled={interdit} onClick={() => { choisirFaction(x.id); choisirMembre(''); fixerTraque(x.cabale.traque); fixerSequelles(x.cabale.sequelles); if (formulairePiste.current) formulairePiste.current.open = true; }}>Ajuster {x.nom}</button>
            </article>)}
            <details ref={formulairePiste}><summary>Ajuster une piste de faction</summary><fieldset disabled={interdit || sansFiche}>
                <label>Faction à ajuster<select value={faction} onChange={e => choisirFaction(e.target.value)}>{vue.factions.map(x => <option value={x.id} key={x.id}>{x.nom}</option>)}</select></label>
                <label>Bénéficiaire de la piste<select value={membre} onChange={e => choisirMembre(e.target.value)}><option value="">Cabale</option>{vue.personnages.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}</select></label>
                <p>Actuel : {piste((membre ? vue.factions.find(x => x.id === faction)?.membres.find(p => p.id === membre) : vue.factions.find(x => x.id === faction)?.cabale) ?? { traque: 0, sequelles: 0 })}</p>
                <label>Traque de faction<input type="number" min={0} value={traque} onChange={e => fixerTraque(nombre(e.target.value))} /></label>
                <label>Séquelles de faction<input type="number" min={0} max={traque} value={sequelles} onChange={e => fixerSequelles(nombre(e.target.value))} /></label>
                <button type="button" onClick={() => preparer('piste', { faction, membre, traque, sequelles })}>Préparer la piste</button>
            </fieldset></details>
            <details><summary>Adapter les factions</summary><fieldset disabled={interdit}>
                <label>Faction à modifier<select value={f.id} onChange={e => { const x = vue.factions.find(x => x.id === e.target.value); ecrireFaction(x ? { id: x.id, nom: x.nom, visible: x.visible, noteLoi: x.noteLoi } : { id: crypto.randomUUID(), nom: '', visible: true, noteLoi: '' }); }}>
                    <option value={vue.factions.some(x => x.id === f.id) ? '' : f.id}>Nouvelle faction</option>{vue.factions.map(x => <option value={x.id} key={x.id}>{x.nom}</option>)}</select></label>
                <label>Nom de la faction<input value={f.nom} maxLength={160} onChange={e => ecrireFaction({ ...f, nom: e.target.value })} /></label>
                <label>Note de la Loi — faction privée<textarea value={f.noteLoi} maxLength={4000} onChange={e => ecrireFaction({ ...f, noteLoi: e.target.value })} /></label>
                <label className="noc-case"><input type="checkbox" checked={f.visible} onChange={e => ecrireFaction({ ...f, visible: e.target.checked })} />Partager cette faction</label>
                <button type="button" disabled={!f.nom.trim()} onClick={() => void executer(() => envoyer('faction', f))}>Enregistrer la faction</button>
                <button type="button" disabled={!vue.factions.some(x => x.id === f.id)} onClick={() => void executer(() => envoyer('retirer-faction', { id: f.id }))}>Retirer la faction vide</button>
            </fieldset></details>
        </div><div className="noc-panneau"><h3>03 · Cabale et Contacts</h3>
            <p className="noc-discret">Atouts et Faveurs lus sur la fiche de Cabale. Aucun gain n’est ajouté lors d’une simple utilisation.</p>
            <details><summary>Atouts inscrits sur la fiche</summary><dl className="noc-calcul">{Object.entries(vue.reflet?.atouts ?? {}).map(([k, v]) => <div key={k}><dt>{ATOUTS[k]}</dt><dd>{v}</dd></div>)}</dl></details>
            <fieldset disabled={interdit || sansFiche}>{vue.reflet?.contacts.map(c => <article className="noc-source" key={c.i}>
                <label className="noc-case"><input type="checkbox" disabled={c.perdu || c.points === 0} checked={!c.perdu && contacts.includes(c.i)} onChange={e => retenir(e.target.checked ? [...contacts, c.i] : contacts.filter(i => i !== c.i))} />{c.nom} · {c.perdu ? 'perdu' : `${c.points}/2 Faveurs`}</label>
                {!c.perdu ? <label>Faction de {c.nom}<select value={vue.affectations.find(a => a.i === c.i)?.faction ?? ''} onChange={e => void executer(() => envoyer('affecter', { i: c.i, faction: e.target.value }))}>{options}</select></label>
                    : <button type="button" onClick={() => preparer('remplacer-contact', { i: c.i })}>Préparer le remplacement de {c.nom}</button>}
            </article>)}
                {!vue.reflet?.contacts.length && <p>Renseigner l’Atout Réseau sur la fiche pour disposer de Contacts.</p>}
                <label>Contact perdu pour la grande Faveur<select aria-label="Contact perdu pour la grande Faveur" value={perdu} onChange={e => perdre(e.target.value)}><option value="">Choisir un contributeur</option>{vue.reflet?.contacts.filter(c => contacts.includes(c.i) && !c.perdu).map(c => <option key={c.i} value={c.i}>{c.nom}</option>)}</select></label>
                <div className="noc-actions"><button type="button" disabled={!contacts.length} onClick={() => preparer('faveur', { contacts, grande: false, perdu: null })}>Petite Faveur · 1 point</button>
                    <button type="button" disabled={contacts.length < 2 || perdu === ''} onClick={() => preparer('faveur', { contacts, grande: true, perdu: Number(perdu) })}>Grande Faveur · 3 points</button></div>
                <p className="noc-discret">Même faction uniquement. Petite : −2 Traque, plancher permanent conservé. Grande : −1 Séquelle et perte du Contact choisi. Effet sur la Cabale et tous ses membres ; la Traque courante ne baisse pas en plus.</p>
            </fieldset>
            {w && <article className="noc-papier noc-apercu" aria-label="Aperçu des changements"><h3>Aperçu des changements</h3><p>{w.libelle}</p>
                {Object.entries(w.patch).map(([k, v]) => <p key={k}>{ATOUTS[k] ?? `Faveurs du Contact ${Number(k.split('.')[2]) + 1}`} : {vue.reflet?.atouts[k] ?? vue.reflet?.contacts.find(c => c.i === Number(k.split('.')[2]))?.points} → <strong>{v}</strong></p>)}
                {w.apres.factions.filter(x => JSON.stringify(x.cabale) !== JSON.stringify(vue.factions.find(f => f.id === x.id)?.cabale)
                    || JSON.stringify(x.membres) !== JSON.stringify(vue.factions.find(f => f.id === x.id)?.membres)).map(x => <p key={x.id}>{x.nom} : {piste(x.cabale)}{x.membres.length > 0 && ` ; ${x.membres.map(p => `${vue.personnages.find(j => j.id === p.id)?.nom ?? p.id} : ${piste(p)}`).join(' ; ')}`}</p>)}
                {!Object.keys(w.patch).length && <p>Aucun changement numérique sur la fiche ; la décision et son reçu seront conservés.</p>}
                <div className="noc-actions"><button type="button" className="noc-principal" disabled={occupe || !surLePoste} onClick={() => void executer(() => confirmer(false))}>Confirmer au poste MJ</button>
                    <button type="button" disabled={occupe || !surLePoste} onClick={() => void executer(() => confirmer(true))}>Annuler si aucun débit</button></div>
                <p>Après une interruption, reprendre ici. Un reçu déjà écrit termine l’opération sans nouveau débit, même lors d’une demande d’annulation.</p>
            </article>}
            {source?.noteLoi && <div className="noc-note"><h4>Note de la Loi — privée</h4><p>{source.noteLoi}</p></div>}
            <details><summary>Journal privé de la Loi</summary><ol>{vue.journal.map(j => <li key={j.sequence}>{j.texte}</li>)}</ol></details>
        </div></div>
    </section>;
}
