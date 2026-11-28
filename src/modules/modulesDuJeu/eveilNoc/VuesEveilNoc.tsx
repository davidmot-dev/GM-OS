import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { CommandeDeModule, ResultatDeModule } from '../protocole';
import type { Heros, Jalon, Projet, VueEveilMJ, VueEveilJoueur } from '../../../../outils/noc/eveil/moteur.mjs';
import { EFFETS, TALENTS, type Reflet } from '../../../../outils/noc/eveil/regles.mjs';
import { lireRefletNatifEveil, terminerRaccordNatifEveil } from './raccordNatifEveilNoc';
import coin from '../../../../docs/systems/noc/theme/ornements/coin.svg?raw';
import separateur from '../../../../docs/systems/noc/theme/ornements/separateur.svg?raw';
import fond from '../../../../docs/systems/noc/theme/ornements/fond.svg?raw';
import '../../../../outils/noc/administration/style.css';
import '../../../../outils/noc/eveil/style.css';
type Envoyer = (c: CommandeDeModule) => Promise<ResultatDeModule>;
type Faire = (id: string, charge: unknown) => Promise<boolean>;
type Payer = (annuler?: boolean, demande?: { campagneId: string; id: string }) => Promise<void>;
type SaisieProjet = Omit<Projet, 'version' | 'etat' | 'fonctions'>;
const ONGLETS = [['parcours', 'Parcours d’Éveil'], ['talents', 'Talents 6–7'], ['creations', 'Merveilles et Prodiges']] as const;
function Papier({ titre, reference, children }: { titre: string; reference: string; children: ReactNode }) {
    return <article className="noc-papier noc-eveil-papier">{[0, 1, 2, 3].map(n => <span key={n} aria-hidden="true" data-noc-ornement className={`noc-coin noc-coin-${n}`} dangerouslySetInnerHTML={{ __html: coin }} />)}
        <header className="noc-entete-papier"><span aria-hidden="true" data-noc-ornement className="noc-fond" dangerouslySetInnerHTML={{ __html: fond }} /><p>{reference}</p><h3>{titre}</h3>
            <span aria-hidden="true" data-noc-ornement className="noc-separateur" dangerouslySetInnerHTML={{ __html: separateur }} /></header>{children}</article>;
}
export function VueJoueurEveilNoc({ vue }: { vue: VueEveilJoueur }) {
    const [id, choisir] = useState(''); const doc = vue.documents.find(d => d.id === id) ?? vue.documents.at(-1);
    return <section className="noc-administration noc-eveil" data-noc-eveil-joueur><h2>Mes révélations et créations</h2>
        {vue.documents.length > 0 && <label>Documents reçus<select value={doc?.id ?? ''} onChange={e => choisir(e.target.value)}>{vue.documents.map(d => <option key={d.id} value={d.id}>{d.titre} · v{d.version}</option>)}</select></label>}
        {doc ? <Papier titre={doc.titre} reference={`${doc.reference} · v${doc.version}`}><p className="noc-eveil-texte">{doc.texte}</p></Papier> : <p role="status">Aucune révélation ni création n’est actuellement transmise à votre Héros.</p>}
    </section>;
}
function Dossier({ h, faire, occupe }: { h?: Heros; faire: Faire; occupe: boolean }) {
    const [versionAttendue, actualiserVersion] = useState(h?.version ?? 0);
    const [illumination, saisir] = useState(h?.illumination ?? ''), [note, noter] = useState(h?.noteLoi ?? '');
    return <form onSubmit={e => { e.preventDefault(); void (async () => { if (await faire('heros', { illumination, noteLoi: note, versionAttendue })) actualiserVersion(v => v + 1); })(); }}><fieldset disabled={occupe}>
        <h3>Parcours du Héros</h3><p>Appel, obsession, ciel, déchirement et chemin : des repères libres, sans jauge ni progression imposée.</p>
        <label>Illumination antérieure attestée par la Loi<textarea aria-label="Illumination antérieure attestée par la Loi" maxLength={1000} value={illumination} onChange={e => saisir(e.target.value)} /></label>
        <p>Consigner l’événement ayant rapporté au moins un point de Progression. Ce point peut avoir été dépensé ; l’Éveil conscient n’est pas requis.</p>
        <label>Notes de la Loi — dossier privé<textarea aria-label="Notes de la Loi — dossier privé" maxLength={4000} value={note} onChange={e => noter(e.target.value)} /></label>
        <button type="submit">Enregistrer le dossier privé</button></fieldset></form>;
}
function EditeurJalon({ j, faire, occupe }: { j?: Jalon; faire: Faire; occupe: boolean }) {
    const [versionAttendue] = useState(j?.version ?? 0);
    const [id] = useState(j?.id ?? crypto.randomUUID()), [titre, titrer] = useState(j?.titre ?? ''), [texte, saisir] = useState(j?.texte ?? ''), [note, noter] = useState(j?.noteLoi ?? '');
    return <form onSubmit={e => { e.preventDefault(); void faire('jalon', { jalon: { id, titre, texte, noteLoi: note }, versionAttendue }); }}><fieldset disabled={occupe}>
        <h3>{j ? 'Modifier le jalon' : 'Nouveau jalon privé'}</h3>
        <label>Titre du jalon<input required value={titre} maxLength={160} onChange={e => titrer(e.target.value)} /></label>
        <label>Révélation à préparer<textarea aria-label="Révélation à préparer" value={texte} maxLength={12000} onChange={e => saisir(e.target.value)} /></label>
        <label>Note de la Loi — jalon privé<textarea aria-label="Note de la Loi — jalon privé" value={note} maxLength={4000} onChange={e => noter(e.target.value)} /></label>
        <button type="submit">Enregistrer le jalon en privé</button></fieldset></form>;
}
function Modes({ h, value, onChange }: { h: Heros; value: string; onChange: (v: string) => void }) {
    return <label>Condition d’accès<select value={value} onChange={e => onChange(e.target.value)}><option value="permanent">Talent permanent 6–7</option>
        {h.attestations.map(a => <option key={a.id} value={`destin:${a.id}`}>Destin · {a.talent} {a.niveau} · {a.reference}</option>)}</select></label>;
}
function Attester({ faire, occupe }: { faire: Faire; occupe: boolean }) {
    const [talent, choisir] = useState('artisanat'), [niveau, noter] = useState(6), [reference, saisir] = useState('');
    return <form onSubmit={e => { e.preventDefault(); void faire('attestation', { attestation: { id: crypto.randomUUID(), talent, niveau, reference } }); }}><fieldset disabled={occupe}>
        <h4>Attester un résultat de Destin</h4><p>Une attestation ouvre une seule création ou fonction. La Loi vérifie le jet.</p>
        <label>Talent du jet<select value={talent} onChange={e => choisir(e.target.value)}><option value="artisanat">Artisanat</option><option value="ingenierie">Ingénierie</option></select></label>
        <label>Niveau obtenu<select value={niveau} onChange={e => noter(Number(e.target.value))}><option>6</option><option>7</option></select></label>
        <label>Référence du jet<input required value={reference} maxLength={1000} onChange={e => saisir(e.target.value)} /></label><button type="submit">Conserver l’attestation</button>
    </fieldset></form>;
}
function EditeurProjet({ p, h, faire, occupe }: { p?: Projet; h: Heros; faire: Faire; occupe: boolean }) {
    const [versionAttendue] = useState(p?.version ?? 0);
    const [s, saisir] = useState<SaisieProjet>(() => p ? { id: p.id, genre: p.genre, titre: p.titre, description: p.description, noteLoi: p.noteLoi, effet: p.effet, intermede: p.intermede, mode: p.mode }
        : { id: crypto.randomUUID(), genre: 'merveille', titre: '', description: '', noteLoi: '', effet: { id: 'sceau', distinction: '' }, intermede: '', mode: 'permanent' });
    const effet = EFFETS.find(e => e.id === s.effet.id)!;
    return <form onSubmit={e => { e.preventDefault(); void faire('projet', { projet: s, versionAttendue }); }}><fieldset disabled={occupe}>
        <Papier titre={p ? 'Modifier le projet' : 'Nouveau projet'} reference={`Livre de base · p. ${effet.page}`}>
            <label>Titre de la création<input required maxLength={160} value={s.titre} onChange={e => saisir({ ...s, titre: e.target.value })} /></label>
            <label>Type de création<select value={s.genre} onChange={e => { const genre = e.target.value as SaisieProjet['genre']; saisir({ ...s, genre, effet: { id: genre === 'merveille' ? 'sceau' : 'levitation', distinction: '' } }); }}><option value="merveille">Merveille · Artisanat</option><option value="prodige">Prodige · Ingénierie</option></select></label>
            <label>Effet de la création<select value={s.effet.id} onChange={e => saisir({ ...s, effet: { ...s.effet, id: e.target.value } })}>{EFFETS.filter(e => e.genre === s.genre).map(e => <option key={e.id} value={e.id}>{e.nom}</option>)}</select></label>
            <p>{effet.effet}</p><label>Effet précis et distinction validés par la Loi<input required maxLength={160} value={s.effet.distinction} onChange={e => saisir({ ...s, effet: { ...s.effet, distinction: e.target.value } })} /></label>
            <p>Pour un Objet légendaire ou Agrément, nommer le Talent ou l’Atout concerné ; vérifier qu’aucun autre objet du Héros ne produit le même effet.</p>
            <label>Description publique<textarea aria-label="Description publique" value={s.description} maxLength={12000} onChange={e => saisir({ ...s, description: e.target.value })} /></label>
            <label>Intermède prévu<input required maxLength={300} value={s.intermede} onChange={e => saisir({ ...s, intermede: e.target.value })} /></label>
            <Modes h={h} value={s.mode} onChange={mode => saisir({ ...s, mode })} /><p>Coût : 2 Progression. La dépense réserve le projet ; la réalisation se confirme pendant l’intermède.</p>
        </Papier><label>Notes de la Loi — projet privé<textarea aria-label="Notes de la Loi — projet privé" value={s.noteLoi} maxLength={4000} onChange={e => saisir({ ...s, noteLoi: e.target.value })} /></label>
        <button type="submit">Enregistrer le projet en privé</button></fieldset></form>;
}
function Atelier({ h, vue, faire, occupe, surLePoste, lireReflet, payer }: { h: Heros; vue: VueEveilMJ; faire: Faire; occupe: boolean; surLePoste: boolean; lireReflet: (id: string) => Reflet; payer: Payer }) {
    const [id, choisir] = useState(h.projets[0]?.id ?? ''), [edition, editer] = useState(false), [nouveau, creer] = useState(false), [generation, renouveler] = useState(0);
    const [fonction, choisirFonction] = useState('temps'), [distinction, decrire] = useState(''), [mode, choisirMode] = useState('permanent'), [intermede, dater] = useState('');
    const p = h.projets.find(p => p.id === id) ?? h.projets[0], r = vue.reflet?.personnageId === h.id ? vue.reflet : null;
    const [erreur, signaler] = useState('');
    const relire = async () => { signaler(''); try { await faire('reflet', lireReflet(h.id)); } catch (e) { signaler(String((e as Error).message)); } };
    const preparer = async (ajout = false) => {
        if (!p || !r) return; const transactionId = crypto.randomUUID();
        const ok = await faire('preparer-depense', { transactionId, projetId: p.id, projetVersion: p.version, fonction: ajout ? { id: fonction, distinction } : null,
            mode: ajout ? mode : p.mode, intermede: ajout ? intermede : p.intermede });
        if (ok) await payer(false, { campagneId: r.campagneId, id: transactionId });
    };
    return <><div className="noc-actions"><label>Projets du Héros<select value={p?.id ?? ''} disabled={occupe} onChange={e => { choisir(e.target.value); editer(false); creer(false); }}>{h.projets.map(p => <option key={p.id} value={p.id}>{p.titre} · {p.etat === 'brouillon' ? 'brouillon privé' : p.etat === 'reserve' ? 'financé, à réaliser' : 'réalisé'}</option>)}</select></label>
        <button type="button" disabled={occupe} onClick={() => { creer(true); editer(true); renouveler(n => n + 1); }}>Nouveau projet</button></div>
        <div className="noc-eveil-colonnes"><div>{edition || !p ? <EditeurProjet key={`${nouveau ? generation : p?.id}-${nouveau ? '' : p?.version}`} p={nouveau ? undefined : p} h={h} occupe={occupe} faire={async (id, c) => { const ok = await faire(id, c); if (ok) { choisir((c as { projet: { id: string } }).projet.id); editer(false); creer(false); } return ok; }} />
            : <><Papier titre={p.titre} reference="Livre de base · p. 206–207"><p><strong>{p.etat === 'brouillon' ? 'Brouillon privé' : p.etat === 'reserve' ? 'Financé — à réaliser au prochain intermède' : 'Création réalisée'}</strong></p>
                <p className="noc-eveil-texte">{p.description}</p>{[p.effet, ...p.fonctions].map(f => <p key={f.id}>{EFFETS.find(e => e.id === f.id)?.nom} : {f.distinction}{'realisee' in f && !f.realisee ? ' — fonction financée, à réaliser' : ''}</p>)}<p>Intermède prévu : {p.intermede}</p></Papier>
                <aside className="noc-panneau"><h4>Notes de la Loi — projet privé</h4><p className="noc-eveil-texte">{p.noteLoi || 'Aucune note.'}</p></aside></>}
        </div><aside className="noc-panneau"><h3>Vérifier et confirmer</h3><p>{h.illumination ? 'Illumination antérieure attestée.' : 'Illumination antérieure à attester.'}</p>
            {!surLePoste && <p>La lecture et la dépense de Progression se font sur le poste MJ.</p>}
            <button type="button" disabled={occupe || !surLePoste} onClick={() => { void relire(); }}>Relire la fiche du Héros</button>
            {r && <><p>Artisanat permanent : {r.artisanat} · Ingénierie : {r.ingenierie}</p><p>Progression : <strong>{r.progression} → {r.progression - 2 >= 0 ? r.progression - 2 : 'insuffisante'}</strong> (coût 2)</p></>}
            {erreur && <p role="alert">{erreur}</p>}
            {p?.etat === 'brouillon' && <><button type="button" disabled={occupe} onClick={() => { creer(false); editer(true); }}>Modifier le brouillon</button><button type="button" className="noc-principal" disabled={occupe || !surLePoste || !r || r.progression < 2 || !h.illumination || edition} onClick={() => { void preparer(); }}>Confirmer la dépense de 2 Progression</button></>}
            {p && (p.etat === 'reserve' || p.fonctions.some(f => !f.realisee)) && <button type="button" disabled={occupe} onClick={() => { void faire('realiser', { projetId: p.id, projetVersion: p.version, intermede: intermede || p.intermede }); }}>Marquer réalisé à l’intermède</button>}
            {p?.etat === 'realise' && <button type="button" disabled={occupe} onClick={() => { void faire('reveler', { id: crypto.randomUUID(), genre: 'projet', sourceId: p.id, sourceVersion: p.version }); }}>Transmettre la création au Héros</button>}
            {p?.etat === 'realise' && p.genre === 'prodige' && <fieldset disabled={occupe}><h4>Ajouter une fonction</h4><label>Nouvelle fonction<select value={fonction} onChange={e => choisirFonction(e.target.value)}>{EFFETS.filter(e => e.genre === 'prodige').map(e => <option key={e.id} value={e.id}>{e.nom}</option>)}</select></label>
                <label>Précisions de la fonction<input value={distinction} maxLength={160} onChange={e => decrire(e.target.value)} /></label><label>Intermède de la fonction<input value={intermede} maxLength={300} onChange={e => dater(e.target.value)} /></label><Modes h={h} value={mode} onChange={choisirMode} />
                <button type="button" disabled={!surLePoste || !r || !distinction.trim() || !intermede.trim()} onClick={() => { void preparer(true); }}>Financer la fonction · 2 Progression</button></fieldset>}
            <Attester faire={faire} occupe={occupe} />
        </aside></div></>;
}
export function PupitreEveilNoc({ vue, envoyerCommande, surLePoste = true, lireReflet = lireRefletNatifEveil, terminer = terminerRaccordNatifEveil }: {
    vue: VueEveilMJ; envoyerCommande: Envoyer; surLePoste?: boolean; lireReflet?: (id: string) => Reflet; terminer?: (campagneId: string, transactionId: string, annuler?: boolean) => Promise<void>;
}) {
    const [choisi, choisir] = useState(''), [registre, ouvrir] = useState(false), [onglet, ouvrirOnglet] = useState('parcours'), [occupe, occuper] = useState(false), [erreur, signaler] = useState(''), [jalonId, choisirJalon] = useState(''), [recherche, chercher] = useState(''), [relecture, relire] = useState(0);
    const verrou = useRef(false), vivant = useRef(true); useEffect(() => { vivant.current = true; return () => { vivant.current = false; }; }, []);
    const prefixe = useId();
    const personnage = vue.personnages.find(p => p.id === choisi) ?? vue.personnages[0], h = vue.heros.find(h => h.id === personnage?.id), w = vue.ecriture;
    const faire: Faire = async (id, charge) => {
        if (verrou.current || !personnage) return false;
        verrou.current = true; occuper(true); signaler('');
        try { const r = await envoyerCommande({ id, charge: id === 'reflet' ? charge : { personnageId: personnage.id, ...(charge as object) } }); if (!r.ok) throw new Error(r.erreur); return true; }
        catch (e) { if (vivant.current) signaler((e as Error).message); return false; }
        finally { verrou.current = false; if (vivant.current) occuper(false); }
    };
    const payer: Payer = async (annuler = false, demande) => {
        if (verrou.current || !surLePoste) return; verrou.current = true; occuper(true); signaler('');
        try {
            // Le natif relit lui-même l’intention ; aucun état de props périmé n’est utilisé.
            const attente = demande ?? w;
            if (!attente) throw new Error('Reprendre la confirmation après réception de la préparation.');
            await terminer(attente.campagneId, attente.id, annuler);
        } catch (e) { if (vivant.current) signaler((e as Error).message); }
        finally { verrou.current = false; if (vivant.current) occuper(false); }
    };
    const bloque = occupe || !!w;
    return <section className="noc-administration noc-eveil" data-noc-eveil-mj><h2>Éveil et Transcendance</h2><p>Livre de base · p. 200–209</p>
        <div className="noc-actions"><button type="button" disabled={occupe} aria-expanded={registre} onClick={() => ouvrir(!registre)}>Registre des Héros</button>
            <label>Héros<select value={personnage?.id ?? ''} disabled={bloque} onChange={e => { choisir(e.target.value); choisirJalon(''); }}>{vue.personnages.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}</select></label></div>
        {registre && <nav className="noc-actions" aria-label="Registre des Héros">{vue.personnages.map(p => <button type="button" key={p.id} disabled={bloque} aria-pressed={p.id === personnage?.id} onClick={() => choisir(p.id)}>{p.nom}</button>)}</nav>}
        <div className="noc-actions" role="tablist" aria-label="Éveil et Transcendance">{ONGLETS.map(([id, nom], i) => <button type="button" role="tab" id={`${prefixe}-${id}`} aria-controls={`${prefixe}-panneau`} aria-selected={onglet === id} tabIndex={onglet === id ? 0 : -1} key={id} onClick={() => ouvrirOnglet(id)} onKeyDown={e => {
            const n = e.key === 'ArrowRight' ? (i + 1) % ONGLETS.length : e.key === 'ArrowLeft' ? (i + ONGLETS.length - 1) % ONGLETS.length : e.key === 'Home' ? 0 : e.key === 'End' ? ONGLETS.length - 1 : -1;
            if (n < 0) return; e.preventDefault(); ouvrirOnglet(ONGLETS[n][0]); (e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role=tab]')[n])?.focus();
        }}>{nom}</button>)}</div>
        {erreur && <p role="alert">{erreur}</p>}
        {w && <aside className="noc-panneau" role="status"><h3>Confirmation en attente</h3><p>{w.interrompue ? 'Dépense interrompue : reprendre un reçu déjà écrit ou annuler sans nouveau débit.' : 'Progression à confirmer dans la sauvegarde.'}</p>
            <button type="button" disabled={occupe || !surLePoste} onClick={() => { void payer(); }}>Reprendre la confirmation</button><button type="button" disabled={occupe || !surLePoste} onClick={() => { void payer(true); }}>Annuler si aucun reçu</button></aside>}
        {!personnage ? <p role="status">Ajouter un Héros à cette campagne.</p> : <div role="tabpanel" id={`${prefixe}-panneau`} aria-labelledby={`${prefixe}-${onglet}`}>
            {onglet === 'parcours' && <div className="noc-eveil-colonnes"><div className="noc-panneau"><Dossier key={`${personnage.id}-${relecture}`} h={h} faire={faire} occupe={bloque} />
                <button type="button" disabled={bloque} onClick={() => relire(n => n + 1)}>Recharger le dossier enregistré</button>
                {h && <><div className="noc-actions"><label>Jalon à modifier<select value={jalonId} onChange={e => choisirJalon(e.target.value)}><option value="">Nouveau jalon</option>{h.jalons.map(j => <option key={j.id} value={j.id}>{j.titre}</option>)}</select></label></div>
                    <EditeurJalon key={`${h.id}-${jalonId}-${h.jalons.find(j => j.id === jalonId)?.version ?? 0}`} j={h.jalons.find(j => j.id === jalonId)} faire={faire} occupe={bloque} /></>}
            </div><aside className="noc-panneau"><h3>Révéler au Héros</h3><p>Enregistrer un texte ne le transmet pas. Chaque transmission conserve une copie figée.</p>{h?.jalons.map(j => <p key={j.id}>{j.titre} · v{j.version} <button type="button" disabled={bloque} onClick={() => { void faire('reveler', { id: crypto.randomUUID(), genre: 'jalon', sourceId: j.id, sourceVersion: j.version }); }}>Transmettre « {j.titre} »</button></p>)}</aside></div>}
            {onglet === 'talents' && <div className="noc-panneau"><h3>Les 28 Talents à niveau 6–7</h3><p>Au moins un point de Progression gagné par illumination au cours de la vie. Les conséquences se résolvent dans les outils existants, sous l’arbitrage de la Loi.</p><label>Rechercher un Talent<input value={recherche} onChange={e => chercher(e.target.value)} /></label>
                {TALENTS.filter(t => `${t.nom} ${t.domaine}`.toLocaleLowerCase('fr').includes(recherche.toLocaleLowerCase('fr'))).map(t => <article key={t.id}><h4>{t.nom} · {t.domaine}</h4><p>{t.effet}</p><p>Livre de base · p. {t.page}</p></article>)}</div>}
            {onglet === 'creations' && (h ? <Atelier key={h.id} h={h} vue={vue} faire={faire} occupe={bloque} surLePoste={surLePoste} lireReflet={lireReflet} payer={payer} /> : <p>Enregistrer d’abord le dossier privé du Héros dans Parcours d’Éveil.</p>)}
            {h && <details className="noc-panneau"><summary>Copies transmises ({h.publications.length}) et historique privé</summary>{h.publications.map(p => <p key={p.id}>{p.titre} · v{p.sourceVersion} · {p.active ? 'transmis' : 'retiré'} {p.active && <button type="button" disabled={bloque} onClick={() => { void faire('retirer', { id: p.id }); }}>Retirer « {p.titre} »</button>}</p>)}<ol>{vue.journal.map(j => <li key={j.sequence}>{j.texte}</li>)}</ol></details>}
        </div>}
    </section>;
}
