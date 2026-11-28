import test from 'node:test';
import assert from 'node:assert/strict';
import { validerImage, MAX_IMAGE } from './regles.mjs';
import { creerEtat, appliquerCommande, vuePour, migrerEtat, arreterEffets, validerEtat } from './moteur.mjs';
const mj = { role: 'mj' }, contexte = { personnages: [{ id: 'ilya', nom: 'Ilya' }, { id: 'mara', nom: 'Mara' }] };
const image = { id: 'image-1', media: { type: 'image', nom: 'SECRET-NOM-SOURCE.png', source: 'data:image/png;base64,aW1hZ2U=' } };
const dossier = { id: 'citadelle', titre: 'Citadelle — registre 14', cote: 'CT-14', classement: 'Dossiers de transfert', noteLoi: 'SECRET-DOSSIER' };
const piece = { id: 'avis', titre: 'Avis de transfert', genre: 'document', texte: 'Transfert au prochain quart.', legende: 'Copie remise par la Loi', reference: 'CT-14/07', noteLoi: 'SECRET-PIECE', imageId: null };
const cmd = (e, id, charge) => appliquerCommande(e, { id, charge }, mj, contexte);
const joueur = (e, id = 'ilya') => vuePour(e, { role: 'joueur', personnageId: id });
function prepare() {
    let e = cmd(creerEtat(), 'enregistrer-dossier', { dossier, versionAttendue: 0 });
    return cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece, versionAttendue: 0, image });
}
const reveler = (e, id = 'r-1', destinataires = ['ilya'], versionAttendue = 1) => cmd(e, 'reveler', { id, dossierId: dossier.id, pieceId: piece.id, versionAttendue, destinataires });
test('création privée : aucun dossier, titre, note ou média ne traverse avant révélation', () => {
    const e = prepare(), j = joueur(e); assert.equal(j.publications.length, 0); assert.equal(j.images.length, 0);
    for (const secret of ['Citadelle', 'SECRET', 'Avis de transfert', 'data:']) assert.ok(!JSON.stringify(j).includes(secret));
    assert.equal(e.dossiers[0].pieces[0].version, 1); assert.equal(e.images.length, 1);
});
test('révélation ciblée en liste blanche, sans notes ni nom privé du fichier ni autres destinataires', () => {
    const e = reveler(prepare()), j = joueur(e); assert.equal(j.publications.length, 1); assert.equal(j.images.length, 1);
    const s = JSON.stringify(j); for (const prive of ['SECRET', 'noteLoi', 'destinataires', 'actifs', 'journal', 'mara']) assert.ok(!s.includes(prive));
    assert.equal(j.images[0].media.nom, 'Image — Avis de transfert'); assert.equal(joueur(e, 'mara').publications.length, 0);
});
test('une correction et une image nouvelles restent privées jusqu’à leur propre révélation', () => {
    let e = reveler(prepare());
    e = cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece: { ...piece, titre: 'Titre corrigé privé', texte: 'SECRET-CORRECTION', imageId: null }, versionAttendue: 1,
        image: { id: 'image-2', media: { type: 'image', nom: 'nouvelle.png', source: 'data:image/png;base64,bm91dmVsbGU=' } } });
    const avant = joueur(e); assert.equal(avant.publications[0].texte, piece.texte); assert.equal(avant.publications[0].titre, piece.titre);
    assert.equal(avant.images[0].media.source, image.media.source); assert.ok(!JSON.stringify(avant).includes('SECRET-CORRECTION'));
    e = reveler(e, 'r-2', ['mara'], 2); assert.equal(joueur(e, 'mara').publications[0].texte, 'SECRET-CORRECTION');
    assert.equal(joueur(e).publications[0].texte, piece.texte);
});
test('deux versions transmises restent distinctes, leur retrait est ciblé', () => {
    let e = reveler(prepare(), 'r-1', ['ilya', 'mara']);
    e = cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece: { ...piece, texte: 'Version 2', imageId: 'image-1' }, versionAttendue: 1, image: null });
    e = reveler(e, 'r-2', ['ilya'], 2); assert.deepEqual(joueur(e).publications.map(p => p.pieceVersion), [1, 2]);
    e = cmd(e, 'retirer', { id: 'r-1', destinataires: ['ilya'] });
    assert.deepEqual(joueur(e).publications.map(p => p.pieceVersion), [2]); assert.deepEqual(joueur(e, 'mara').publications.map(p => p.pieceVersion), [1]);
    assert.equal(e.publications.length, 2); assert.deepEqual(e.publications[0].destinataires, ['ilya', 'mara']);
});
test('images normalisées : plusieurs révélations et un nom de fichier différent ne recopient pas les octets', () => {
    let e = reveler(prepare()); e = reveler(e, 'r-2', ['mara']);
    e = cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece: { ...piece, id: 'autre', imageId: null }, versionAttendue: 0, image: { id: 'image-alias', media: { ...image.media, nom: 'autre.png' } } });
    assert.equal(e.images.length, 1); assert.equal(e.dossiers[0].pieces[1].imageId, 'image-1');
    assert.ok(e.publications.every(p => !Object.hasOwn(p, 'media')));
});
test('une image déjà enregistrée est immuable, même après retrait de sa publication', () => {
    const e = reveler(prepare());
    assert.throws(() => cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece, versionAttendue: 1,
        image: { id: 'image-1', media: { ...image.media, source: 'data:image/png;base64,bm91dmVsbGU=' } } }), /réécrit/);
    assert.equal(e.images[0].media.source, image.media.source);
});
test('refus d’un aperçu et d’une saisie obsolètes, aucun écrasement', () => {
    const e = prepare(), avant = structuredClone(e);
    assert.throws(() => reveler(e, 'r-1', ['ilya'], 0), /changé/);
    assert.throws(() => cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece, versionAttendue: 0, image: null }), /changé/);
    assert.throws(() => cmd(e, 'enregistrer-dossier', { dossier, versionAttendue: 0 }), /changé/); assert.deepEqual(e, avant);
});
test('refus des destinataires vides, doublonnés, forgés, et des transmissions répétées', () => {
    const e = prepare(); for (const destinataires of [[], ['ilya', 'ilya'], ['hors-campagne']]) assert.throws(() => reveler(e, 'r-1', destinataires));
    const r = reveler(e); assert.throws(() => reveler(r, 'r-1', ['mara']), /existe/); assert.throws(() => reveler(r, 'r-2'), /déjà révélée/);
});
test('une pièce vide ne se révèle pas, une pièce avec image sans texte peut se révéler', () => {
    let e = cmd(creerEtat(), 'enregistrer-dossier', { dossier, versionAttendue: 0 });
    e = cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece: { ...piece, texte: '' }, versionAttendue: 0, image: null });
    assert.throws(() => reveler(e), /texte ou une image/);
    e = cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece: { ...piece, texte: '', genre: 'cladogramme' }, versionAttendue: 1, image });
    assert.doesNotThrow(() => reveler(e, 'r-2', ['ilya'], 2));
});
test('archiver retire tout, conserve l’historique ; rouvrir ne restaure aucun accès', () => {
    let e = reveler(prepare(), 'r-1', ['ilya', 'mara']);
    e = cmd(e, 'archiver', { dossierId: dossier.id, archive: true, versionAttendue: 1 });
    assert.equal(joueur(e).publications.length, 0); assert.equal(joueur(e).images.length, 0); assert.equal(e.publications.length, 1);
    assert.throws(() => reveler(e, 'r-2'), /archivé/);
    e = cmd(e, 'archiver', { dossierId: dossier.id, archive: false, versionAttendue: 2 }); assert.equal(joueur(e).publications.length, 0);
    assert.equal(e.dossiers[0].pieces.length, 1); assert.equal(e.images.length, 1);
});
test('les PJ n’écrivent pas ; une commande inconnue ne change rien', () => {
    const e = prepare(); assert.throws(() => appliquerCommande(e, { id: 'archiver', charge: {} }, { role: 'joueur', personnageId: 'ilya' }), /Seule la Loi/);
    assert.throws(() => cmd(e, 'dechiffrer', {}), /inconnue/); assert.equal(e.sequence, 2);
});
test('migration et arrêt conservent images, versions et historique, mauvaise version refusée', () => {
    const e = reveler(prepare()); assert.deepEqual(migrerEtat(e, 1), e); assert.deepEqual(arreterEffets(e), e);
    assert.throws(() => migrerEtat(e, 2)); assert.throws(() => validerEtat({ ...e, effetPsychologique: 3 }));
});
test('base64 canonique et limites d’image ; ni SVG/HTML/URL, ni chemin, ni média audio', () => {
    assert.doesNotThrow(() => validerImage(image.media));
    for (const source of ['https://exemple.test/image.png', 'C:/secret.png', 'data:image/svg+xml;base64,YQ==', 'data:text/html;base64,YQ==', 'data:image/png;base64,YR==', 'data:image/png;base64,YQ='])
        assert.throws(() => validerImage({ ...image.media, source }));
    assert.throws(() => validerImage({ ...image.media, type: 'audio' }));
    const source = 'data:image/png;base64,' + Buffer.alloc(MAX_IMAGE + 1).toString('base64'); assert.throws(() => validerImage({ ...image.media, source }), /4 Mo/);
});
test('les images non autorisées et leurs noms sont absents de la projection', () => {
    let e = prepare(); e = cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece: { ...piece, id: 'secret', titre: 'SECRET-AUTRE-PIECE' }, versionAttendue: 0,
        image: { id: 'autre-image', media: { type: 'image', nom: 'AUTRE-SECRET.png', source: 'data:image/png;base64,c2VjcmV0' } } });
    e = reveler(e); const j = JSON.stringify(joueur(e)); assert.ok(!j.includes('AUTRE')); assert.ok(!j.includes('c2VjcmV0')); assert.equal(joueur(e).images.length, 1);
});
test('la limite totale refuse l’ajout sans modifier les images ou pièces précédentes', () => {
    let e = prepare();
    for (let n = 1; n <= 4; n++) e = cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece: { ...piece, id: `grande-${n}` }, versionAttendue: 0,
        image: { id: `grande-image-${n}`, media: { type: 'image', nom: `grande-${n}.png`, source: 'data:image/png;base64,' + Buffer.alloc(MAX_IMAGE, n).toString('base64') } } });
    const sequence = e.sequence;
    assert.throws(() => cmd(e, 'enregistrer-piece', { dossierId: dossier.id, piece: { ...piece, id: 'exces' }, versionAttendue: 0,
        image: { id: 'image-exces', media: { type: 'image', nom: 'exces.png', source: 'data:image/png;base64,' + Buffer.alloc(MAX_IMAGE, 5).toString('base64') } } }), /24 Mio/);
    assert.equal(e.images.length, 5); assert.equal(e.dossiers[0].pieces.length, 5); assert.equal(e.sequence, sequence);
});
