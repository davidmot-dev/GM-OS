import { useEffect, useRef, useState } from 'react';
import type { CommandeDeModule, ResultatDeModule } from '../protocole';
import type { DossierArchives, ImageArchives, IntegrationArchives, PublicationJoueur, VueArchivesMJ, VueArchivesJoueur } from '../../../../outils/noc/archives/moteur.mjs';
import { GENRES } from '../../../../outils/noc/archives/regles.mjs';
import { EditeurPieceNoc } from './EditeurPieceNoc';
import { ImagePriveeNoc } from './ImagePriveeNoc';
import coin from '../../../../docs/systems/noc/theme/ornements/coin.svg?raw';
import separateur from '../../../../docs/systems/noc/theme/ornements/separateur.svg?raw';
import fond from '../../../../docs/systems/noc/theme/ornements/fond.svg?raw';
import '../../../../outils/noc/administration/style.css';
import '../../../../outils/noc/archives/style.css';
function Ornement({ dessin, classe }: { dessin: string; classe: string }) {
    return <span data-noc-ornement aria-hidden="true" className={classe} dangerouslySetInnerHTML={{ __html: dessin }} />;
}
export function PapierArchiveNoc({ document, images, integration }: { document: PublicationJoueur; images: ImageArchives[]; integration: IntegrationArchives }) {
    const image = images.find(i => i.id === document.imageId);
    return <article className="noc-papier noc-archive-papier" aria-label={`Document ${document.titre} — v${document.pieceVersion}`}>
        {[0, 1, 2, 3].map(n => <Ornement key={n} dessin={coin} classe={`noc-coin noc-coin-${n}`} />)}
        <header className="noc-entete-papier"><Ornement dessin={fond} classe="noc-fond" /><p>{document.dossierTitre}</p>
            <p className="noc-archive-reference">{document.reference || GENRES[document.genre]} · v{document.pieceVersion}</p><h3>{document.titre}</h3>
            <Ornement dessin={separateur} classe="noc-separateur" /></header>
        {document.texte && <p className="noc-archive-texte">{document.texte}</p>}
        {image && <ImagePriveeNoc key={image.id} media={{ ...image.media, nom: `Image — ${document.titre}`.slice(0, 120) }} ressources={integration.ressources} />}
        {document.legende && <p className="noc-archive-legende">{document.legende}</p>}
    </article>;
}
export function VueJoueurArchivesNoc({ vue }: { vue: VueArchivesJoueur }) {
    const [choisie, choisir] = useState(''), [registre, ouvrir] = useState(false);
    const document = vue.publications.find(p => p.id === choisie) ?? vue.publications.at(-1);
    return <section className="noc-administration noc-archives" data-noc-archives-joueur><h2>Mes archives</h2>
        <p>Pièces révélées à votre Héros par la Loi.</p>
        <button type="button" aria-expanded={registre} onClick={() => ouvrir(!registre)}>{registre ? 'Fermer les documents reçus' : `Documents reçus (${vue.publications.length})`}</button>
        {registre && <nav className="noc-registre" aria-label="Documents reçus">{[...vue.publications].reverse().map(p => <button type="button" key={p.id} aria-pressed={p.id === document?.id} onClick={() => choisir(p.id)}>{p.titre} · v{p.pieceVersion}</button>)}</nav>}
        {document ? <PapierArchiveNoc document={document} images={vue.images} integration={vue.integration} /> : <p role="status">Aucune pièce n’est actuellement révélée à votre Héros.</p>}
    </section>;
}
type SaisieDossier = Pick<DossierArchives, 'id' | 'titre' | 'cote' | 'classement' | 'noteLoi'>;
function EditeurDossier({ dossier, occupe, enregistrer, annuler }: { dossier?: DossierArchives; occupe: boolean; enregistrer: (d: SaisieDossier, version: number) => Promise<boolean>; annuler: () => void }) {
    const [d, saisir] = useState<SaisieDossier>(() => dossier ? { id: dossier.id, titre: dossier.titre, cote: dossier.cote, classement: dossier.classement, noteLoi: dossier.noteLoi }
        : { id: crypto.randomUUID(), titre: '', cote: '', classement: '', noteLoi: '' });
    const [version] = useState(dossier?.version ?? 0);
    return <form className="noc-panneau" aria-label="Édition privée du dossier" onSubmit={e => { e.preventDefault(); void enregistrer(d, version); }}>
        <h3>Préparer le dossier</h3><fieldset disabled={occupe}>{([['titre', 'Titre du dossier', 160], ['cote', 'Cote du dossier', 80], ['classement', 'Classement privé', 120]] as const).map(([cle, libelle, max]) =>
            <label key={cle}>{libelle}<input value={d[cle]} maxLength={max} required={cle === 'titre'} onChange={e => saisir({ ...d, [cle]: e.target.value })} /></label>)}
            <label>Note de la Loi — dossier privé<textarea value={d.noteLoi} maxLength={4000} onChange={e => saisir({ ...d, noteLoi: e.target.value })} /></label>
            <div className="noc-actions"><button type="submit" className="noc-principal" disabled={!d.titre.trim()}>Enregistrer le dossier en privé</button><button type="button" onClick={annuler}>Annuler la saisie</button></div>
        </fieldset></form>;
}
export function PupitreArchivesNoc({ vue, envoyerCommande }: { vue: VueArchivesMJ; envoyerCommande: (c: CommandeDeModule) => Promise<ResultatDeModule> }) {
    const [dossierId, choisirDossier] = useState(''), [pieceId, choisirPiece] = useState(''), [registre, ouvrirRegistre] = useState(false), [recherche, rechercher] = useState(''), [archives, montrerArchives] = useState(false);
    const [mode, editer] = useState<'document' | 'piece' | 'dossier'>('document'), [nouveau, creer] = useState(false), [generation, renouveler] = useState(0), [publicationVue, voirPublication] = useState('');
    const [destinataires, retenir] = useState<string[]>([]), [occupe, occuper] = useState(false), [erreur, signaler] = useState('');
    const verrou = useRef(false), vivant = useRef(true);
    useEffect(() => { vivant.current = true; return () => { vivant.current = false; }; }, []);
    const dossier = vue.dossiers.find(d => d.id === dossierId) ?? vue.dossiers.find(d => !d.archive) ?? vue.dossiers[0];
    const piece = dossier?.pieces.find(p => p.id === pieceId) ?? dossier?.pieces[0];
    const publication = vue.publications.find(p => p.id === publicationVue && p.dossierId === dossier?.id);
    const document: PublicationJoueur | null = publication ?? (piece && dossier ? { id: piece.id, dossierId: dossier.id, dossierTitre: dossier.titre,
        pieceVersion: piece.version, titre: piece.titre, genre: piece.genre, texte: piece.texte, legende: piece.legende, reference: piece.reference, imageId: piece.imageId } : null);
    const deja = (id: string) => vue.publications.some(p => p.pieceId === piece?.id && p.pieceVersion === piece.version && p.actifs.includes(id));
    const retenus = destinataires.filter(id => vue.personnages.some(p => p.id === id) && !deja(id));
    const envoyer = async (id: string, charge: unknown) => {
        if (verrou.current) return false; verrou.current = true; occuper(true); signaler('');
        try { const r = await envoyerCommande({ id, charge }); if (!r.ok) throw new Error(r.erreur); return vivant.current; }
        catch (e) { if (vivant.current) signaler(e instanceof Error ? e.message : String(e)); return false; }
        finally { verrou.current = false; if (vivant.current) occuper(false); }
    };
    const selectionner = (d: DossierArchives, id = d.pieces[0]?.id ?? '') => { choisirDossier(d.id); choisirPiece(id); editer('document'); creer(false); voirPublication(''); retenir([]); };
    const dossiers = vue.dossiers.filter(d => (archives || !d.archive) && `${d.titre} ${d.cote} ${d.classement} ${d.pieces.map(p => `${p.titre} ${p.reference}`).join(' ')}`.toLocaleLowerCase('fr').includes(recherche.toLocaleLowerCase('fr')));
    return <section className="noc-administration noc-archives" data-noc-archives-mj aria-busy={occupe}>
        <header><p className="noc-discret">NOC · La Loi — préparation et révélations</p><h2>Archives et cladogrammes</h2></header>
        <div className="noc-actions noc-archive-outils"><button type="button" aria-expanded={registre} onClick={() => ouvrirRegistre(!registre)}>{registre ? 'Fermer le registre' : 'Ouvrir le registre'} ({vue.dossiers.length})</button>
            <button type="button" disabled={occupe} onClick={() => { editer('dossier'); creer(true); renouveler(n => n + 1); voirPublication(''); }}>Nouveau dossier</button>
            <button type="button" disabled={occupe || !dossier || dossier.archive} onClick={() => { editer('piece'); creer(true); renouveler(n => n + 1); voirPublication(''); }}>Nouvelle pièce</button></div>
        {erreur && <p role="alert" className="noc-erreur">{erreur}</p>}
        <div className={`noc-archive-travail ${registre ? 'noc-archive-registre-ouvert' : ''}`}>
            {registre && <aside className="noc-panneau noc-archive-registre"><h3>Registre</h3><label>Rechercher un dossier ou une pièce<input value={recherche} onChange={e => rechercher(e.target.value)} /></label>
                <label className="noc-case"><input type="checkbox" checked={archives} onChange={e => montrerArchives(e.target.checked)} />Inclure les dossiers archivés</label>
                {dossiers.map(d => <div className="noc-archive-dossier" key={d.id}><button type="button" disabled={occupe} aria-pressed={d.id === dossier?.id} onClick={() => selectionner(d)}>{d.cote && `${d.cote} · `}{d.titre}{d.archive && ' · archivé'}</button>
                    <div className="noc-registre">{d.pieces.map(p => <button type="button" disabled={occupe} key={p.id} aria-pressed={p.id === piece?.id && d.id === dossier?.id} onClick={() => selectionner(d, p.id)}>{p.titre} · v{p.version}<small>{GENRES[p.genre]}</small></button>)}</div></div>)}
                {!dossiers.length && <p>Aucun dossier pour ce filtre.</p>}</aside>}
            <main className="noc-archive-document">
                {mode === 'dossier' ? <EditeurDossier key={`dossier-${nouveau ? 'nouveau' : dossier?.id}-${generation}`} dossier={nouveau ? undefined : dossier} occupe={occupe} annuler={() => editer('document')}
                    enregistrer={async (d, version) => { const ok = await envoyer('enregistrer-dossier', { dossier: d, versionAttendue: version }); if (ok) { choisirDossier(d.id); choisirPiece(''); retenir([]); editer('document'); creer(false); } return ok; }} />
                    : mode === 'piece' && dossier ? <EditeurPieceNoc key={`piece-${nouveau ? 'nouveau' : piece?.id}-${generation}`} piece={nouveau ? undefined : piece} images={vue.images} occupe={occupe} annuler={() => editer('document')}
                        enregistrer={async (p, version, image) => { const ok = await envoyer('enregistrer-piece', { dossierId: dossier.id, piece: p, versionAttendue: version, image }); if (ok) { choisirPiece(p.id); editer('document'); creer(false); voirPublication(''); } return ok; }} />
                        : document ? <><p className="noc-discret">{publication ? `Version transmise · v${publication.pieceVersion}` : `Aperçu joueur de la pièce enregistrée · v${document.pieceVersion}`}</p><PapierArchiveNoc document={document} images={vue.images} integration={vue.integration} /></>
                            : <div className="noc-panneau"><h3>{dossier ? dossier.titre : 'Préparer les archives'}</h3><p>{dossier ? 'Ce dossier ne contient pas encore de pièce. Utilisez Nouvelle pièce.' : 'Créez un dossier privé, puis ajoutez ses pièces avant de choisir leurs destinataires.'}</p></div>}
            </main>
            <aside className="noc-panneau noc-archive-commandes"><h3>{dossier?.titre ?? 'La Loi'}</h3>
                {dossier?.archive && <p role="status">Dossier archivé, aucune transmission active. Rouvrir ne restaure aucun accès.</p>}
                <div className="noc-actions"><button type="button" disabled={occupe || !piece || dossier?.archive} onClick={() => { editer('piece'); creer(false); voirPublication(''); renouveler(n => n + 1); }}>{mode === 'piece' ? 'Recharger la pièce enregistrée' : 'Modifier la pièce'}</button>
                    <button type="button" disabled={occupe || !dossier || dossier.archive} onClick={() => { editer('dossier'); creer(false); renouveler(n => n + 1); }}>Modifier le dossier</button>
                    <button type="button" disabled={occupe || !piece} onClick={() => { editer('document'); voirPublication(''); }}>Voir la version enregistrée</button></div>
                {mode !== 'document' && <p>La saisie reste privée. Enregistrez puis relisez le document avant de révéler cette version.</p>}
                <fieldset disabled={occupe || mode !== 'document' || !!publication || !piece || dossier?.archive}><legend>Destinataires de cette version</legend>
                    {vue.personnages.map(p => <label className="noc-case" key={p.id}><input type="checkbox" disabled={deja(p.id)} checked={retenus.includes(p.id)} onChange={e => retenir(e.target.checked ? [...destinataires, p.id] : destinataires.filter(id => id !== p.id))} />{p.nom}{deja(p.id) && ' · version déjà révélée'}</label>)}
                    {!vue.personnages.length && <p>Aucun personnage dans la campagne.</p>}
                    <button type="button" className="noc-principal" disabled={!retenus.length || !piece || !piece.texte.trim() && !piece.imageId} onClick={async () => {
                        if (piece && dossier && await envoyer('reveler', { id: crypto.randomUUID(), dossierId: dossier.id, pieceId: piece.id, versionAttendue: piece.version, destinataires: retenus })) retenir([]);
                    }}>Révéler la version enregistrée{piece ? ` v${piece.version}` : ''}{retenus.length ? ` à ${retenus.map(id => vue.personnages.find(p => p.id === id)?.nom).join(', ')}` : ''}</button>
                </fieldset>
                <details><summary>Transmissions du dossier</summary>{vue.publications.filter(p => p.dossierId === dossier?.id).map(p => <div className="noc-note" key={p.id}><p>{p.titre} · v{p.pieceVersion}</p>
                    <button type="button" disabled={occupe} onClick={() => { editer('document'); voirPublication(p.id); }}>Voir cette transmission · {p.id.slice(0, 8)}</button>
                    {p.destinataires.map(id => <div key={id}><p>{vue.personnages.find(p => p.id === id)?.nom ?? 'Ancien personnage'} · {p.actifs.includes(id) ? 'accès actif' : 'accès retiré'}</p>
                        {p.actifs.includes(id) && <button type="button" disabled={occupe} onClick={() => void envoyer('retirer', { id: p.id, destinataires: [id] })}>Retirer à {vue.personnages.find(p => p.id === id)?.nom ?? id} — {p.titre} v{p.pieceVersion}</button>}</div>)}</div>)}</details>
                {piece?.noteLoi && <div className="noc-note"><h4>Note de la Loi — privée</h4><p className="noc-archive-texte">{piece.noteLoi}</p></div>}
                {dossier?.noteLoi && <details><summary>Note privée du dossier</summary><p className="noc-archive-texte">{dossier.noteLoi}</p></details>}
                {dossier && <div className="noc-note"><p>Archiver retire tous les accès de ce dossier et conserve les pièces et leur historique.</p>
                    <button type="button" disabled={occupe} onClick={() => void envoyer('archiver', { dossierId: dossier.id, versionAttendue: dossier.version, archive: !dossier.archive })}>{dossier.archive ? 'Rouvrir le dossier en privé' : 'Archiver et retirer les accès'}</button></div>}
                <details><summary>Cladogrammes : cadre de jeu</summary><p>{vue.cadreCladogrammes}</p></details>
                <details><summary>Journal privé de la Loi</summary><ol>{vue.journal.map(j => <li key={j.sequence}>{j.texte}</li>)}</ol></details>
            </aside>
        </div>
    </section>;
}
