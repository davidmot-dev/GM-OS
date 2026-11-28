import { copier, exiger, champs, idValide, texte, entier, identifiants, validerImage, validerPiece, GENRES, MAX_ETAT, CADRE_CLADOGRAMMES } from './regles.mjs';
const CLES_DOSSIER = ['id', 'titre', 'cote', 'classement', 'noteLoi'];
const CLES_PIECE = ['id', 'titre', 'genre', 'texte', 'legende', 'reference', 'noteLoi', 'imageId'];
const CLES_PUBLICATION = ['id', 'dossierId', 'dossierTitre', 'pieceId', 'pieceVersion', 'titre', 'genre', 'texte', 'legende', 'reference', 'imageId', 'destinataires', 'actifs', 'sequence'];
const collection = (v, max) => Array.isArray(v) && v.length <= max && v.every(x => x && idValide(x.id)) && new Set(v.map(x => x.id)).size === v.length;
function validerDossier(d) {
    exiger(champs(d, [...CLES_DOSSIER, 'archive', 'version', 'pieces']) && idValide(d.id) && texte(d.titre, 160) && texte(d.cote, 80, true)
        && texte(d.classement, 120, true) && texte(d.noteLoi, 4000, true) && typeof d.archive === 'boolean' && entier(d.version) && d.version > 0
        && collection(d.pieces, 100), 'Dossier invalide.');
    for (const p of d.pieces) validerPiece(p);
}
export function creerEtat() { return { version: 1, dossiers: [], images: [], publications: [], journal: [], sequence: 0 }; }
export function validerEtat(e) {
    exiger(champs(e, ['version', 'dossiers', 'images', 'publications', 'journal', 'sequence']) && e.version === 1 && entier(e.sequence)
        && collection(e.dossiers, 100) && collection(e.images, 256) && collection(e.publications, 2000), 'État des archives invalide.');
    for (const image of e.images) { exiger(champs(image, ['id', 'media'])); validerImage(image.media); }
    const imageConnue = id => id === null || e.images.some(i => i.id === id);
    const idsPieces = new Set();
    for (const d of e.dossiers) {
        validerDossier(d);
        for (const p of d.pieces) { exiger(!idsPieces.has(p.id) && imageConnue(p.imageId), 'Identifiant de pièce répété ou image absente.'); idsPieces.add(p.id); }
    }
    for (const p of e.publications) {
        const dossier = e.dossiers.find(d => d.id === p.dossierId), piece = dossier?.pieces.find(x => x.id === p.pieceId);
        exiger(champs(p, CLES_PUBLICATION) && dossier && piece && texte(p.dossierTitre, 160) && entier(p.pieceVersion) && p.pieceVersion > 0 && p.pieceVersion <= piece.version
            && texte(p.titre, 160) && Object.hasOwn(GENRES, p.genre) && texte(p.texte, 12000, true) && texte(p.legende, 1000, true)
            && texte(p.reference, 300, true) && imageConnue(p.imageId) && identifiants(p.destinataires) && p.destinataires.length > 0
            && identifiants(p.actifs) && p.actifs.every(id => p.destinataires.includes(id)) && (!dossier.archive || p.actifs.length === 0)
            && entier(p.sequence) && p.sequence > 0 && p.sequence <= e.sequence, 'Transmission des archives invalide.');
    }
    exiger(Array.isArray(e.journal) && e.journal.length <= 3000 && e.journal.every((j, i) => champs(j, ['sequence', 'texte'])
        && entier(j.sequence) && j.sequence > 0 && j.sequence <= e.sequence && (!i || e.journal[i - 1].sequence < j.sequence) && texte(j.texte, 2000)), 'Journal des archives invalide.');
    exiger(JSON.stringify(e).length <= MAX_ETAT, 'Préparation des archives trop volumineuse (24 Mio maximum). Les données précédentes restent conservées.');
}
export function migrerEtat(e, version) { exiger(version === 1, 'Version des archives non prise en charge.'); validerEtat(e); return copier(e); }
function noter(e, message) { exiger(e.journal.length < 3000, 'Journal plein : exporter la préparation avant de poursuivre.'); e.journal.push({ sequence: ++e.sequence, texte: message }); }
function ajouterImage(e, image) {
    exiger(champs(image, ['id', 'media']) && idValide(image.id)); validerImage(image.media);
    const memeId = e.images.find(i => i.id === image.id);
    exiger(!memeId || JSON.stringify(memeId.media) === JSON.stringify(image.media), 'Une image enregistrée ne se réécrit pas.');
    const memeSource = e.images.find(i => i.media.source === image.media.source);
    if (memeSource) return memeSource.id;
    exiger(e.images.length < 256, 'Trop d’images dans cette préparation.'); e.images.push(copier(image)); return image.id;
}
export function appliquerCommande(etat, commande, lecteur, contexte = { personnages: [] }) {
    validerEtat(etat); exiger(lecteur?.role === 'mj', 'Seule la Loi prépare et révèle les archives.');
    exiger(champs(commande, ['id', 'charge']) && commande.charge && typeof commande.charge === 'object', 'Commande des archives invalide.');
    const e = copier(etat), c = commande.charge;
    const dossier = () => { const d = e.dossiers.find(d => d.id === c.dossierId); exiger(d, 'Dossier introuvable.'); return d; };
    switch (commande.id) {
        case 'enregistrer-dossier': {
            exiger(champs(c, ['dossier', 'versionAttendue']) && champs(c.dossier, CLES_DOSSIER) && entier(c.versionAttendue));
            const ancien = e.dossiers.find(d => d.id === c.dossier.id);
            exiger((ancien?.version ?? 0) === c.versionAttendue, 'Le dossier a changé. Recharger ses valeurs avant de modifier.');
            exiger(!ancien?.archive, 'Rouvrir le dossier avant de le modifier.');
            const d = { ...copier(c.dossier), archive: false, version: c.versionAttendue + 1, pieces: ancien?.pieces ?? [] }; validerDossier(d);
            if (ancien) e.dossiers[e.dossiers.indexOf(ancien)] = d; else e.dossiers.push(d);
            noter(e, `Dossier ${d.cote || d.id} enregistré : ${d.titre}.`); break;
        }
        case 'enregistrer-piece': {
            exiger(champs(c, ['dossierId', 'piece', 'versionAttendue', 'image']) && champs(c.piece, CLES_PIECE) && entier(c.versionAttendue));
            const d = dossier(); exiger(!d.archive, 'Dossier archivé.'); const ancienne = d.pieces.find(p => p.id === c.piece.id);
            exiger((ancienne?.version ?? 0) === c.versionAttendue, 'La pièce a changé. Recharger sa version avant de modifier.');
            const imageId = c.image === null ? c.piece.imageId : ajouterImage(e, c.image);
            const p = { ...copier(c.piece), imageId, version: c.versionAttendue + 1 }; validerPiece(p);
            if (ancienne) d.pieces[d.pieces.indexOf(ancienne)] = p; else d.pieces.push(p);
            noter(e, `Pièce ${p.titre}, v${p.version}, enregistrée en privé dans ${d.cote || d.titre}.`); break;
        }
        case 'reveler': {
            exiger(champs(c, ['id', 'dossierId', 'pieceId', 'versionAttendue', 'destinataires']) && idValide(c.id)
                && identifiants(c.destinataires) && c.destinataires.length > 0 && c.destinataires.every(id => contexte.personnages.some(p => p.id === id)), 'Choisir les destinataires réels de la campagne.');
            const d = dossier(), p = d.pieces.find(p => p.id === c.pieceId); exiger(!d.archive && p, 'Pièce absente ou dossier archivé.');
            exiger(p.version === c.versionAttendue, 'La pièce a changé depuis l’aperçu. Relire la version enregistrée.');
            exiger(!e.publications.some(p => p.id === c.id), 'Cette transmission existe déjà.');
            exiger(!e.publications.some(x => x.pieceId === p.id && x.pieceVersion === p.version && c.destinataires.some(id => x.actifs.includes(id))), 'Cette version est déjà révélée à un destinataire choisi. Retirer celui-ci de la sélection.');
            exiger(p.texte.trim() || p.imageId, 'Ajouter du texte ou une image avant de révéler la pièce.');
            e.publications.push({ id: c.id, dossierId: d.id, dossierTitre: d.titre, pieceId: p.id, pieceVersion: p.version,
                titre: p.titre, genre: p.genre, texte: p.texte, legende: p.legende, reference: p.reference, imageId: p.imageId,
                destinataires: copier(c.destinataires), actifs: copier(c.destinataires), sequence: e.sequence + 1 });
            noter(e, `${p.titre}, v${p.version}, révélé à ${c.destinataires.map(id => contexte.personnages.find(p => p.id === id).nom).join(', ')}.`); break;
        }
        case 'retirer': {
            exiger(champs(c, ['id', 'destinataires']) && identifiants(c.destinataires) && c.destinataires.length > 0, 'Choisir les accès à retirer.');
            const p = e.publications.find(p => p.id === c.id); exiger(p && c.destinataires.every(id => p.actifs.includes(id)), 'Transmission absente ou accès déjà retiré.');
            p.actifs = p.actifs.filter(id => !c.destinataires.includes(id));
            noter(e, `Accès retirés à ${p.titre}, v${p.pieceVersion} : ${c.destinataires.join(', ')}. Historique conservé.`); break;
        }
        case 'archiver': {
            exiger(champs(c, ['dossierId', 'archive', 'versionAttendue']) && typeof c.archive === 'boolean'); const d = dossier();
            exiger(d.version === c.versionAttendue && d.archive !== c.archive, 'Le dossier a changé ou possède déjà ce statut.');
            d.archive = c.archive; d.version++;
            if (c.archive) for (const p of e.publications.filter(p => p.dossierId === d.id)) p.actifs = [];
            noter(e, c.archive ? `${d.titre} archivé ; tous ses accès retirés, historique conservé.` : `${d.titre} rouvert en privé ; aucun accès restauré.`); break;
        }
        default: throw new Error('Commande des archives inconnue.');
    }
    validerEtat(e); return e;
}
export function vuePour(etat, lecteur, contexte = { personnages: [] }) {
    validerEtat(etat);
    if (lecteur?.role === 'mj') return { ...copier(etat), role: 'mj', personnages: copier(contexte.personnages), cadreCladogrammes: CADRE_CLADOGRAMMES, integration: { origine: 'gmos' } };
    exiger(lecteur?.role === 'joueur' && idValide(lecteur.personnageId), 'Lecteur des archives invalide.');
    const publications = etat.publications.filter(p => p.actifs.includes(lecteur.personnageId))
        .map(p => ({ id: p.id, dossierId: p.dossierId, dossierTitre: p.dossierTitre, pieceVersion: p.pieceVersion, titre: p.titre,
            genre: p.genre, texte: p.texte, legende: p.legende, reference: p.reference, imageId: p.imageId }));
    const ids = new Set(publications.map(p => p.imageId).filter(Boolean));
    return { role: 'joueur', publications, images: etat.images.filter(i => ids.has(i.id)).map(i => ({ id: i.id,
        media: { type: 'image', source: i.media.source, nom: `Image — ${publications.find(p => p.imageId === i.id).titre}`.slice(0, 120) } })), integration: { origine: 'gmos' } };
}
export function arreterEffets(e) { validerEtat(e); return copier(e); }
