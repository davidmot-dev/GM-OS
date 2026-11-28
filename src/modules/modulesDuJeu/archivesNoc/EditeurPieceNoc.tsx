import { useEffect, useRef, useState } from 'react';
import type { ImageArchives, PieceArchives } from '../../../../outils/noc/archives/moteur.mjs';
import { GENRES, MAX_IMAGE, validerImage } from '../../../../outils/noc/archives/regles.mjs';
export type SaisiePiece = Omit<PieceArchives, 'version'>;
function nouvellePiece(): SaisiePiece { return { id: crypto.randomUUID(), titre: '', genre: 'document', texte: '', legende: '', reference: '', noteLoi: '', imageId: null }; }

export function EditeurPieceNoc({ piece, images, occupe, enregistrer, annuler }: { piece?: PieceArchives; images: ImageArchives[]; occupe: boolean;
    enregistrer: (piece: SaisiePiece, version: number, image: ImageArchives | null) => Promise<boolean>; annuler: () => void }) {
    const [saisie, saisir] = useState<SaisiePiece>(() => piece ? { id: piece.id, titre: piece.titre, genre: piece.genre, texte: piece.texte,
        legende: piece.legende, reference: piece.reference, noteLoi: piece.noteLoi, imageId: piece.imageId } : nouvellePiece());
    const [version] = useState(piece?.version ?? 0), [image, joindre] = useState<ImageArchives | null>(null), [lecture, lire] = useState(false), [erreur, signaler] = useState('');
    const activite = useRef({ numero: 0, vivant: true, lecteur: null as FileReader | null }), fichier = useRef<HTMLInputElement>(null);
    useEffect(() => { const a = activite.current; a.vivant = true; return () => { a.vivant = false; a.numero++; if (a.lecteur?.readyState === 1) a.lecteur.abort(); }; }, []);
    const changer = (p: Partial<SaisiePiece>) => saisir(s => ({ ...s, ...p }));
    return <form className="noc-panneau" aria-label="Édition privée de la pièce" onSubmit={e => { e.preventDefault(); if (!lecture) void enregistrer(saisie, version, image); }}>
        <h3>Préparer la pièce</h3><p>La saisie reste privée. Enregistrer ne modifie pas les versions déjà transmises.</p>
        {piece && piece.version !== version && <p role="status" className="noc-erreur">Une autre version a été enregistrée. Recharger la pièce avant de remplacer cette saisie.</p>}
        {erreur && <p role="alert" className="noc-erreur">{erreur}</p>}
        <fieldset disabled={occupe}>
            <label>Titre de la pièce<input value={saisie.titre} maxLength={160} required onChange={e => changer({ titre: e.target.value })} /></label>
            <div className="noc-deux"><label>Type de pièce<select aria-label="Type de pièce" value={saisie.genre} onChange={e => changer({ genre: e.target.value as PieceArchives['genre'] })}>{Object.entries(GENRES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                <label>Référence de la pièce<input value={saisie.reference} maxLength={300} onChange={e => changer({ reference: e.target.value })} /></label></div>
            <label>Texte destiné aux joueurs<textarea aria-label="Texte destiné aux joueurs" value={saisie.texte} maxLength={12000} rows={9} onChange={e => changer({ texte: e.target.value })} /></label>
            <label>Image jointe · PNG, JPEG ou WebP · 4 Mo maximum<input ref={fichier} aria-label="Image de la pièce" type="file" accept="image/png,image/jpeg,image/webp" onChange={async e => {
                const choix = e.target.files?.[0], a = activite.current, numero = ++a.numero; if (a.lecteur?.readyState === 1) a.lecteur.abort(); signaler(''); if (!choix) { lire(false); return; }
                lire(true);
                try {
                    if (choix.size > MAX_IMAGE) throw new Error('Image supérieure à 4 Mo.');
                    if (!['image/png', 'image/jpeg', 'image/webp'].includes(choix.type)) throw new Error('Choisir un PNG, JPEG ou WebP.');
                    const source = await new Promise<string>((resolve, reject) => { const r = new FileReader(); a.lecteur = r; r.onload = () => resolve(String(r.result)); r.onerror = () => reject(new Error('Lecture de l’image impossible.')); r.onabort = () => reject(new Error('Lecture annulée.')); r.readAsDataURL(choix); });
                    const media = { type: 'image' as const, nom: choix.name, source }; validerImage(media);
                    if (a.vivant && numero === a.numero) { const i = { id: crypto.randomUUID(), media }; joindre(i); changer({ imageId: i.id }); }
                } catch (err) { if (a.vivant && numero === a.numero) { signaler(err instanceof Error ? err.message : String(err)); if (fichier.current) fichier.current.value = ''; } }
                finally { if (a.vivant && numero === a.numero) { lire(false); a.lecteur = null; } }
            }} /></label>
            {(image || saisie.imageId) && <div className="noc-note"><p>Image de la saisie : {image?.media.nom ?? images.find(i => i.id === saisie.imageId)?.media.nom}</p>
                <button type="button" onClick={() => { const a = activite.current; a.numero++; if (a.lecteur?.readyState === 1) a.lecteur.abort(); a.lecteur = null; joindre(null); changer({ imageId: null }); lire(false); if (fichier.current) fichier.current.value = ''; }}>Retirer l’image de la saisie</button></div>}
            {lecture && <p role="status">Lecture de l’image…</p>}
            <label>Légende publique<textarea aria-label="Légende publique" value={saisie.legende} maxLength={1000} rows={2} onChange={e => changer({ legende: e.target.value })} /></label>
            <label>Note de la Loi — pièce privée<textarea aria-label="Note de la Loi — pièce privée" value={saisie.noteLoi} maxLength={4000} rows={4} onChange={e => changer({ noteLoi: e.target.value })} /></label>
            <div className="noc-actions"><button className="noc-principal" type="submit" disabled={lecture || !saisie.titre.trim()}>Enregistrer la pièce en privé</button>
                <button type="button" onClick={annuler}>Annuler la saisie</button></div>
        </fieldset>
    </form>;
}
