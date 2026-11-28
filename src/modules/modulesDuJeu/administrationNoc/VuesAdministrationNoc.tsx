import { useState } from 'react';
import type { CommandeDeModule, ResultatDeModule } from '../protocole';
import { TYPES, EFFETS, evaluerFormulaire, type Formulaire, type EffetDeBureau, type TypeDeFormulaire } from '../../../../outils/noc/administration/regles.mjs';
import type { DocumentJoueur, VueAdministrationMJ, VueDocumentsJoueur } from '../../../../outils/noc/administration/moteur.mjs';
import coin from '../../../../docs/systems/noc/theme/ornements/coin.svg?raw';
import separateur from '../../../../docs/systems/noc/theme/ornements/separateur.svg?raw';
import fond from '../../../../docs/systems/noc/theme/ornements/fond.svg?raw';
import '../../../../outils/noc/administration/style.css';

/** NOC-M1, David le 28/11/2026 : dessin registre/formulaire/document et rappels du thème NOC.
 * La Loi tient les demandes ; la vue joueur reçoit déjà une projection privée, jamais les notes.
 */
const STATUTS = { brouillon: 'Brouillon', demarches: 'Démarches', delivre: 'Délivré', expire: 'Expiré', revoque: 'Révoqué', consomme: 'Consommé' };
const nombre = (v: string, min = -1, max = 7) => Math.min(max, Math.max(min, Math.trunc(Number(v)) || 0));
const copie = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const creerFormulaire = (vue: VueAdministrationMJ): Formulaire => ({ id: crypto.randomUUID(), reference: `AV-${String(vue.dossiers.length + 1).padStart(4, '0')}`,
    type: 'acces', demandeur: { ...(vue.personnages[0] ?? { id: 'demandeur-libre', nom: '' }), rang: 0, bureau: 0 },
    beneficiaires: vue.personnages.slice(0, 1), objet: '', motif: '', noteLoi: '', parametres: { zone: 1 }, effets: [] });

function Ornement({ dessin, classe }: { dessin: string; classe: string }) {
    // Uniquement les trois SVG versionnés du thème NOC ; aucun contenu du dossier n'entre dans ce HTML.
    return <span aria-hidden="true" className={classe} data-noc-ornement dangerouslySetInnerHTML={{ __html: dessin }} />;
}

export function PapierAdministration({ document }: { document: DocumentJoueur }) {
    return <article className="noc-papier" aria-label={`Document ${document.reference}`}>
        {[0, 1, 2, 3].map(i => <Ornement key={i} dessin={coin} classe={`noc-coin noc-coin-${i}`} />)}
        <header className="noc-entete-papier">
            <Ornement dessin={fond} classe="noc-fond" />
            <div className="noc-ligne"><span>Référence : {document.reference || 'À préciser'}</span><strong className="noc-tampon">{STATUTS[document.statut]}</strong></div>
            <h3>{TYPES[document.type]}</h3>
            <Ornement dessin={separateur} classe="noc-separateur" />
        </header>
        <dl>
            <dt>Objet ou périmètre</dt><dd>{document.objet || 'À préciser'}</dd>
            <dt>Motif</dt><dd>{document.motif || 'À préciser'}</dd>
            <dt>Bénéficiaires autorisés</dt><dd>{document.beneficiaires.join(', ') || 'À désigner'}</dd>
            <dt>Validité</dt><dd>{document.delivreA === null ? 'Projet — aucune autorisation délivrée' : `Délivré à l’heure ${document.delivreA} ; ${document.expireA === null ? 'sans limite de durée' : `expire à l’heure ${document.expireA}`}.`}</dd>
        </dl>
        <ul>{document.droits.map((d, i) => <li key={i}>{d}</li>)}</ul>
        <p className="noc-signature">Visa de l’Administration</p>
    </article>;
}

export function VueDocumentsAdministration({ vue }: { vue: VueDocumentsJoueur }) {
    const [id, choisir] = useState<string | null>(null);
    const document = vue.dossiers.find(d => d.id === id) ?? vue.dossiers[0];
    return <section className="noc-administration" data-noc-joueur>
        <h2>Mes documents</h2>
        <p className="noc-discret">Heure fictionnelle {vue.heure}. Seuls les documents adressés à votre personnage sont présentés.</p>
        {!document ? <p>Aucun document délivré à votre personnage.</p> : <>
            <nav className="noc-actions" aria-label="Documents reçus">{vue.dossiers.map(d => <button key={d.id} type="button" aria-pressed={d.id === document.id}
                onClick={() => choisir(d.id)}>{d.reference} — {TYPES[d.type]} · {STATUTS[d.statut]}</button>)}</nav>
            <PapierAdministration document={document} />
        </>}
    </section>;
}

export function PupitreAdministrationNoc({ vue, envoyerCommande }: {
    vue: VueAdministrationMJ; envoyerCommande: (commande: CommandeDeModule) => Promise<ResultatDeModule>;
}) {
    const [selection, choisir] = useState<string | null>(vue.dossiers[0]?.formulaire.id ?? null);
    const [formulaire, modifier] = useState<Formulaire>(() => copie(vue.dossiers[0]?.formulaire ?? creerFormulaire(vue)));
    const [recherche, chercher] = useState(''), [filtre, filtrer] = useState('tous');
    const [occupe, occuper] = useState(false), [message, signaler] = useState('');
    const [quotaConfirme, confirmerQuota] = useState(false), [nomAventure, nommerAventure] = useState('');
    const [heure, reglerHeure] = useState(vue.heure), [traitements, decrireTraitement] = useState<Record<string, string>>({});
    const dossier = vue.dossiers.find(d => d.formulaire.id === selection);
    const verrouille = !!dossier && dossier.statut !== 'brouillon';
    const r = evaluerFormulaire(formulaire);
    const demandes = vue.dossiers.filter(d => d.aventureId === vue.aventureId && d.deposeA !== null && d.formulaire.demandeur.id === formulaire.demandeur.id).length;
    const depasseQuota = demandes + 1 > r.quota;
    const changer = (maj: Partial<Formulaire>) => modifier(f => ({ ...f, ...maj }));
    const parametre = (maj: Formulaire['parametres']) => modifier(f => ({ ...f, parametres: { ...f.parametres, ...maj } }));
    async function executer(id: string, charge: unknown) {
        occuper(true); signaler('');
        try {
            const resultat = await envoyerCommande({ id, charge });
            if (!resultat.ok) signaler(resultat.erreur);
            return resultat.ok;
        } catch { signaler('La commande n’a pas été enregistrée. Vérifiez la connexion au poste de la Loi.'); return false; }
        finally { occuper(false); }
    }
    const ouvrir = (id: string) => {
        const d = vue.dossiers.find(x => x.formulaire.id === id);
        if (d) { choisir(id); modifier(copie(d.formulaire)); confirmerQuota(false); signaler(''); }
    };
    const effetsDisponibles = (Object.entries(EFFETS) as [EffetDeBureau, typeof EFFETS[EffetDeBureau]][])
        .filter(([, e]) => !e.types || e.types.includes(formulaire.type));
    const effet = (id: EffetDeBureau, quantite: number) => changer({ effets: [
        ...formulaire.effets.filter(e => e.id !== id), ...(quantite > 0 ? [{ id, quantite }] : []),
    ] });
    const sauvegarder = async () => {
        if (await executer('brouillon', { formulaire })) { choisir(formulaire.id); return true; }
        return false;
    };
    const document: DocumentJoueur = { id: formulaire.id, reference: formulaire.reference, type: formulaire.type,
        statut: dossier?.statutAffiche ?? 'brouillon', objet: formulaire.objet, motif: formulaire.motif,
        beneficiaires: formulaire.beneficiaires.map(b => b.nom), delivreA: dossier?.delivreA ?? null,
        expireA: dossier?.expireA ?? null, droits: r.droits };

    return <section className="noc-administration" data-noc-mj>
        <h2>Bureau de l’Administration</h2>
        {message && <p role="alert" className="noc-erreur">{message}</p>}
        <div className="noc-colonnes">
            <aside className="noc-panneau"><h3>Registre des demandes</h3>
                <label>Rechercher<input value={recherche} onChange={e => chercher(e.target.value)} /></label>
                <label>Statut<select value={filtre} onChange={e => filtrer(e.target.value)}><option value="tous">Tous</option>
                    {Object.entries(STATUTS).map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}</select></label>
                <button type="button" disabled={occupe} onClick={() => { choisir(null); modifier(creerFormulaire(vue)); confirmerQuota(false); signaler(''); }}>Nouveau formulaire</button>
                <div className="noc-registre">{vue.dossiers.filter(d => (filtre === 'tous' || d.statutAffiche === filtre)
                    && `${d.formulaire.reference} ${d.formulaire.demandeur.nom} ${d.formulaire.objet}`.toLocaleLowerCase('fr').includes(recherche.toLocaleLowerCase('fr')))
                    .map(d => <button key={d.formulaire.id} type="button" aria-pressed={d.formulaire.id === selection} onClick={() => ouvrir(d.formulaire.id)}>
                        <strong>{d.formulaire.reference} · {STATUTS[d.statutAffiche]}</strong><span>{d.formulaire.demandeur.nom}</span><span>{TYPES[d.formulaire.type]}</span>
                    </button>)}</div>
                <details><summary>Temps et aventure</summary>
                    <p>Heure fictionnelle : <strong>{vue.heure}</strong>. Quart 7 h · cycle 49 h · mois 686 h.</p>
                    <label>Nouvelle heure<input type="number" min={vue.heure + 1} max={100000000} value={heure} onChange={e => reglerHeure(nombre(e.target.value, 0, 100000000))} /></label>
                    <button type="button" disabled={occupe || heure <= vue.heure} onClick={() => void executer('avancer', { heure })}>Avancer le temps</button>
                    <p>Aventure : {vue.aventures.find(a => a.id === vue.aventureId)?.nom}</p>
                    <label>Nom de la prochaine aventure<input maxLength={160} value={nomAventure} onChange={e => nommerAventure(e.target.value)} /></label>
                    <p className="noc-discret">Commencer l’aventure remet les compteurs du Bureau à zéro et conserve les anciens documents. Pour recharger les réserves de NOC, utilisez aussi « Nouveau scénario » au bandeau.</p>
                    <button type="button" disabled={occupe || !nomAventure.trim()} onClick={() => void executer('aventure', { id: crypto.randomUUID(), nom: nomAventure, confirmer: true })}>Commencer cette aventure</button>
                </details>
                <details><summary>Journal du Bureau</summary><ol>{vue.journal.slice(-30).map(e => <li key={e.sequence}>Heure {e.heure} — {e.texte}</li>)}</ol></details>
            </aside>

            <div className="noc-panneau"><h3>{TYPES[formulaire.type]}</h3>
                <fieldset disabled={occupe || verrouille}>
                    <label>Type de formulaire<select value={formulaire.type} onChange={e => changer({ type: e.target.value as TypeDeFormulaire, effets: [], parametres: e.target.value === 'signalement' ? { rangCible: 0 } : {} })}>
                        {Object.entries(TYPES).map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}</select></label>
                    <label>Référence<input maxLength={80} value={formulaire.reference} onChange={e => changer({ reference: e.target.value })} /></label>
                    <label>Demandeur<select value={formulaire.demandeur.id} onChange={e => {
                        const p = vue.personnages.find(p => p.id === e.target.value);
                        if (p) changer({ demandeur: { ...formulaire.demandeur, ...p } });
                    }}>{!vue.personnages.some(p => p.id === formulaire.demandeur.id) && <option value={formulaire.demandeur.id}>{formulaire.demandeur.nom || 'À désigner'}</option>}
                        {vue.personnages.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}</select></label>
                    <div className="noc-deux"><label>Rang<input type="number" min={-1} max={7} value={formulaire.demandeur.rang}
                        onChange={e => changer({ demandeur: { ...formulaire.demandeur, rang: nombre(e.target.value) } })} /></label>
                        <label>Bureau<input type="number" min={-1} max={7} value={formulaire.demandeur.bureau}
                            onChange={e => changer({ demandeur: { ...formulaire.demandeur, bureau: nombre(e.target.value) } })} /></label></div>
                    <p className="noc-discret">Valeurs saisies pour ce dossier ; vérifier la fiche du demandeur.</p>
                    <label>Objet, secteur ou sujet<input maxLength={1000} value={formulaire.objet} onChange={e => changer({ objet: e.target.value })} /></label>
                    <label>Motif<textarea maxLength={2000} value={formulaire.motif} onChange={e => changer({ motif: e.target.value })} /></label>
                    {formulaire.type === 'acces' && <label>Zone d’accès<select value={formulaire.parametres.zone ?? 1} onChange={e => parametre({ zone: Number(e.target.value) })}>
                        <option value={1}>Bureaux interdits au public — Rang 1</option><option value={2}>Données confidentielles — Rang 2</option><option value={3}>Quarantaine ou militaire — Rang 3</option><option value={4}>Données secrètes — Rang 4</option></select></label>}
                    {formulaire.type === 'sortie' && <><label>Lieu de sortie<select value={formulaire.parametres.sortie ?? 'quarantaine'} onChange={e => parametre({ sortie: e.target.value as 'quarantaine' | 'bloc' })}>
                        <option value="quarantaine">Quarantaine — Rang 3</option><option value="bloc">Bloc — Rang 4</option></select></label>
                        <label>Durée de sortie<select value={formulaire.parametres.dureeSortie ?? 'cycle'} onChange={e => parametre({ dureeSortie: e.target.value as 'cycle' | 'mois' | 'illimitee' })}>
                            <option value="cycle">Un cycle</option><option value="mois">Un mois — Rang requis +1</option><option value="illimitee">Illimitée — Rang requis +2</option></select></label></>}
                    {formulaire.type === 'requisition-biens' && <label>Bien requis<select value={formulaire.parametres.bien ?? 'objet'} onChange={e => parametre({ bien: e.target.value as 'objet' | 'fonds' })}>
                        <option value="objet">Objet</option><option value="fonds">Fonds empruntés</option></select></label>}
                    {formulaire.type === 'requisition-expert' && <label>Talent de l’expert<input maxLength={160} value={formulaire.parametres.talent ?? ''} onChange={e => parametre({ talent: e.target.value })} /></label>}
                    {formulaire.type === 'signalement' && <><label>Citoyen signalé<input maxLength={160} value={formulaire.parametres.cible ?? ''} onChange={e => parametre({ cible: e.target.value })} /></label>
                        <label>Rang du citoyen<input type="number" min={-1} max={7} value={formulaire.parametres.rangCible ?? 0} onChange={e => parametre({ rangCible: nombre(e.target.value) })} /></label></>}
                    <h4>Bénéficiaires autorisés</h4>
                    {!vue.personnages.length && <p>Aucun personnage proposé par le contexte ; ouvrir la campagne et sa séance.</p>}
                    {vue.personnages.map(p => <label key={p.id} className="noc-case"><input type="checkbox" checked={formulaire.beneficiaires.some(b => b.id === p.id)} onChange={e => changer({ beneficiaires: e.target.checked
                        ? [...formulaire.beneficiaires, p].slice(0, 30) : formulaire.beneficiaires.filter(b => b.id !== p.id) })} />{p.nom}</label>)}
                    <details open><summary>Effets de Bureau</summary>{effetsDisponibles.map(([id, regle]) => <label className="noc-effet" key={id}>
                        <span>{regle.libelle} <small>({regle.cout} niveau{regle.cout > 1 ? 'x' : ''} par effet)</small></span>
                        <input aria-label={regle.libelle} type="number" min={0} max={regle.unique ? 1 : 7} value={formulaire.effets.find(e => e.id === id)?.quantite ?? 0}
                            onChange={e => effet(id, nombre(e.target.value, 0, regle.unique ? 1 : 7))} /></label>)}</details>
                </fieldset>
                <dl className="noc-calcul"><div><dt>Bureau</dt><dd>{r.cout} / {r.budget}</dd></div><div><dt>Démarches</dt><dd>{r.demarches} h{r.examens > 0 && ` + ${r.examens} h d’examens`}</dd></div>
                    <div><dt>Validité</dt><dd>{r.validite === null ? 'Illimitée' : `${r.validite} h`}</dd></div><div><dt>Quota de l’aventure</dt><dd>{demandes} / {r.quota}</dd></div></dl>
                {!verrouille && r.blocages.length > 0 && <ul className="noc-erreur">{r.blocages.map((b, i) => <li key={i}>{b}</li>)}</ul>}
                {!verrouille && depasseQuota && <label className="noc-case noc-erreur"><input type="checkbox" checked={quotaConfirme} onChange={e => confirmerQuota(e.target.checked)} />
                    Confirmer le dépassement : une séquelle de Traque à appliquer par la Loi.</label>}
                {dossier?.statut === 'demarches' && <p>Démarches terminées à l’heure {dossier.pretA}. Heure actuelle : {vue.heure}.</p>}
                <div className="noc-actions">
                    {!verrouille && <><button type="button" disabled={occupe} onClick={() => void sauvegarder()}>Enregistrer le brouillon</button>
                        <button type="button" className="noc-principal" disabled={occupe || r.blocages.length > 0 || (depasseQuota && !quotaConfirme)} onClick={async () => {
                            if (await sauvegarder()) await executer('deposer', { id: formulaire.id, confirmerQuota: quotaConfirme });
                        }}>Commencer les démarches</button></>}
                    {dossier?.statut === 'demarches' && <button type="button" className="noc-principal" disabled={occupe || vue.heure < (dossier.pretA ?? Infinity)} onClick={() => void executer('delivrer', { id: dossier.formulaire.id })}>Délivrer le formulaire</button>}
                    {dossier && ['demarches', 'delivre'].includes(dossier.statut) && <button type="button" disabled={occupe} onClick={() => void executer('revoquer', { id: dossier.formulaire.id })}>Révoquer ce document</button>}
                    {dossier?.statut === 'delivre' && formulaire.type.startsWith('requisition-') && <button type="button" disabled={occupe} onClick={() => void executer('consommer', { id: formulaire.id })}>Marquer la réquisition consommée</button>}
                </div>
                {verrouille && <p className="noc-discret">Dossier déposé : contenu figé. Pour une correction, créer un nouveau formulaire.</p>}
            </div>

            <div className="noc-panneau"><h3>Aperçu du document</h3><PapierAdministration document={document} />
                <div className="noc-note"><h4>Note de la Loi — privée</h4><p className="noc-discret">Jamais transmise aux joueurs.</p>
                    <textarea aria-label="Note de la Loi" disabled={occupe || verrouille} maxLength={4000} value={formulaire.noteLoi} onChange={e => changer({ noteLoi: e.target.value })} />
                </div>
                {dossier?.suites.map(s => <div className="noc-note" key={s.id}><h4>Suite à traiter par la Loi</h4><p>{s.libelle}</p>
                    {s.etat === 'confirme-manuellement' ? <p>Traitement manuel confirmé : {s.traitement}</p> : <>
                        <label>Traitement de {s.id}<textarea value={traitements[s.id] ?? ''} maxLength={1500} onChange={e => decrireTraitement(t => ({ ...t, [s.id]: e.target.value }))} /></label>
                        <button type="button" disabled={occupe || !traitements[s.id]?.trim()} onClick={() => void executer('confirmer-suite', { id: formulaire.id, suiteId: s.id, traitement: traitements[s.id] })}>Confirmer le traitement manuel</button>
                    </>}</div>)}
                {dossier?.procedureA !== null && dossier?.procedureA !== undefined && <p>Procédure à résoudre à l’heure {dossier.procedureA}{vue.heure >= dossier.procedureA ? ' — échéance atteinte.' : '.'}</p>}
            </div>
        </div>
    </section>;
}
