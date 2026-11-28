import test from 'node:test';
import assert from 'node:assert/strict';
import { ATOUTS, EXEMPLES, effetFaveur, payerFaveur } from './regles.mjs';
import { creerEtat, appliquerCommande, terminerEcriture, vuePour, migrerEtat, validerEtat } from './moteur.mjs';
const mj = { role: 'mj' }, contexte = { personnages: [{ id: 'ilya', nom: 'Ilya' }, { id: 'mara', nom: 'Mara' }] };
export const reflet = () => ({ campagneId: 'cabale-test', nom: 'L’Aiguille', menace: 2,
    atouts: Object.fromEntries(Object.keys(ATOUTS).map(k => [k, k === 'assets.status.network' ? 3 : 2])),
    contacts: [0, 1, 2].map(i => ({ i, nom: `Contact ${i}`, points: 2, perdu: false })) });
const commande = (e, id, charge) => appliquerCommande(e, { id, charge }, mj, contexte);
const lie = () => commande(creerEtat(), 'reflet', reflet());
let sequence = 0;
const preparer = (e, id, charge) => commande(e, id, { transactionId: `test-${++sequence}`, ...charge });
const source = (i = 0, patch = {}) => ({ ...EXEMPLES[i], controle: true, visible: true, noteLoi: '', ...patch });
function confirmer(e) {
    const r = structuredClone(e.reflet), w = e.ecriture;
    Object.assign(r.atouts, Object.fromEntries(Object.entries(w.patch).filter(([k]) => k.startsWith('assets.'))));
    for (const c of r.contacts) { if (w.patch[`network.contacts.${c.i}.favours`] !== undefined) c.points = w.patch[`network.contacts.${c.i}.favours`]; if (c.i === w.perdu) c.perdu = true; }
    return commande(terminerEcriture(e, `groupe:${r.campagneId}`, w.id, true, false, ''), 'reflet', r);
}
test('huit factions et catalogue limité sourcé ; Marqué et Exclusion ne se confondent pas', () => {
    assert.equal(creerEtat().factions.length, 8); assert.equal(EXEMPLES.length, 4);
    assert.equal(EXEMPLES[0].exclusion, ''); assert.equal(EXEMPLES[3].marque, 'strigoi'); assert.equal(EXEMPLES[3].exclusion, 'dragomir');
});
test('attacher ajoute seulement le gain ; répéter une modification identique ne le double pas', () => {
    let e = preparer(lie(), 'source', { source: source(), dejaInclus: false });
    assert.equal(e.ecriture.patch['assets.erudition.library'], 3); assert.equal(e.sources.length, 0);
    e = confirmer(e); e = preparer(e, 'source', { source: source(), dejaInclus: false }); assert.deepEqual(e.ecriture.patch, {});
});
test('gain déjà compris sans ajout, puis perte retire exactement son apport', () => {
    let e = preparer(lie(), 'source', { source: source(), dejaInclus: true }); assert.deepEqual(e.ecriture.patch, {});
    e = confirmer(e); e = preparer(e, 'source', { source: source(0, { controle: false }), dejaInclus: false });
    assert.equal(e.ecriture.patch['assets.erudition.library'], 1);
});
test('Marqué utilise 1 + Menace ; pas de Traque avant acquittement ; commande pendant intention refusée', () => {
    let e = confirmer(preparer(lie(), 'source', { source: source(1), dejaInclus: true }));
    e = preparer(e, 'utiliser', { id: 'cube' }); assert.equal(e.ecriture.apres.factions.find(f => f.id === 'administration').cabale.traque, 3);
    assert.equal(e.factions.find(f => f.id === 'administration').cabale.traque, 0);
    assert.throws(() => preparer(e, 'utiliser', { id: 'cube' }), /attente/);
    e = confirmer(e); assert.equal(e.factions.find(f => f.id === 'administration').cabale.traque, 3);
});
test('Exclusion à 5 retire cette Source, préserve le reste, réouvre sous 5', () => {
    let e = confirmer(preparer(lie(), 'source', { source: source(3), dejaInclus: true }));
    e = preparer(e, 'piste', { faction: 'dragomir', membre: '', traque: 5, sequelles: 0 });
    assert.equal(e.ecriture.patch['assets.social.false_identities'], 1); e = confirmer(e);
    assert.throws(() => preparer(e, 'utiliser', { id: 'imprimerie' }), /exclue/);
    e = preparer(e, 'piste', { faction: 'dragomir', membre: '', traque: 4, sequelles: 0 }); assert.equal(e.ecriture.patch['assets.social.false_identities'], 2);
});
test('Marqué sans Exclusion ne ferme pas arbitrairement l’école Doga', () => {
    let e = confirmer(preparer(lie(), 'source', { source: source(), dejaInclus: true }));
    e = confirmer(preparer(e, 'piste', { faction: 'dragomir', membre: '', traque: 7, sequelles: 0 }));
    assert.doesNotThrow(() => preparer(e, 'utiliser', { id: 'doga' }));
});
test('deux Sources du même Atout se comptent séparément', () => {
    let e = confirmer(preparer(lie(), 'source', { source: source(3), dejaInclus: true }));
    e = confirmer(preparer(e, 'source', { source: source(3, { id: 'autre', exclusion: '' }), dejaInclus: false }));
    e = preparer(e, 'piste', { faction: 'dragomir', membre: '', traque: 5, sequelles: 0 });
    assert.equal(e.ecriture.patch['assets.social.false_identities'], 2);
});
test('petite Faveur garde le plancher permanent ; grande réduit seulement les Séquelles', () => {
    assert.deepEqual(effetFaveur({ traque: 4, sequelles: 3 }, false), { traque: 3, sequelles: 3 });
    assert.deepEqual(effetFaveur({ traque: 4, sequelles: 3 }, true), { traque: 4, sequelles: 2 });
});
test('grande Faveur cumulée, Contact perdu choisi parmi les payeurs effectifs', () => {
    let e = lie();
    for (const i of [0, 1]) e = commande(e, 'affecter', { i, faction: 'goran' });
    e = confirmer(preparer(e, 'piste', { faction: 'goran', membre: '', traque: 4, sequelles: 2 }));
    e = confirmer(preparer(e, 'piste', { faction: 'goran', membre: 'ilya', traque: 3, sequelles: 1 }));
    e = preparer(e, 'faveur', { contacts: [0, 1], grande: true, perdu: 1 });
    assert.deepEqual(e.ecriture.patch, { 'network.contacts.0.favours': 0, 'network.contacts.1.favours': 0 });
    assert.equal(e.ecriture.perdu, 1); const f = e.ecriture.apres.factions.find(f => f.id === 'goran');
    assert.deepEqual(f.cabale, { traque: 4, sequelles: 1 }); assert.equal(f.membres[0].sequelles, 0);
});
test('petite Faveur s’applique aussi aux membres', () => {
    let e = commande(lie(), 'affecter', { i: 0, faction: 'goran' });
    for (const membre of ['', 'ilya', 'mara']) e = confirmer(preparer(e, 'piste', { faction: 'goran', membre, traque: 4, sequelles: 1 }));
    e = preparer(e, 'faveur', { contacts: [0], grande: false, perdu: null });
    const f = e.ecriture.apres.factions.find(f => f.id === 'goran'); assert.equal(f.cabale.traque, 2); assert.ok(f.membres.every(m => m.traque === 2));
});
test('refuse perte d’un non contributeur, mélange de factions, doublons, points insuffisants, perdu et Traque 5+', () => {
    const r = reflet(), f = creerEtat().factions, a = [0, 1, 2].map(i => ({ i, faction: i === 2 ? 'borgo' : 'goran' }));
    for (const [indices, grande, perdu] of [[[0, 1, 2], true, 2], [[0, 2], true, 0], [[0, 0], true, 0], [[0], true, 0]])
        assert.throws(() => payerFaveur(r.contacts, a, f, indices, grande, perdu));
    r.contacts[0].perdu = true; assert.throws(() => payerFaveur(r.contacts, a, f, [0, 1], true, 1));
    r.contacts[0].perdu = false; f[0].cabale.traque = 5; assert.throws(() => payerFaveur(r.contacts, a, f, [0], false, null), /indisponibles/);
});
test('annulation n’applique aucun changement ; acquittement mauvais groupe refusé', () => {
    const e = preparer(lie(), 'source', { source: source(), dejaInclus: false });
    assert.throws(() => terminerEcriture(e, 'ilya', e.ecriture.id, true, false, ''));
    const fini = terminerEcriture(e, 'groupe:cabale-test', e.ecriture.id, false, false, ''); assert.equal(fini.sources.length, 0); assert.equal(fini.ecriture, null);
});
test('joueurs sans commandes, projection sans secrets ni autres membres ni intention ni Contacts', () => {
    let e = confirmer(preparer(lie(), 'source', { source: source(0, { noteLoi: 'SECRET', visible: false }), dejaInclus: true }));
    e.factions[0].noteLoi = 'SECRET'; e.factions[0].membres = [{ id: 'ilya', traque: 3, sequelles: 1 }, { id: 'mara', traque: 8, sequelles: 2 }];
    const v = vuePour(e, { role: 'joueur', personnageId: 'ilya' }); const json = JSON.stringify(v);
    assert.equal(v.sources.length, 0); for (const prive of ['SECRET', 'mara', 'contacts', 'ecriture', 'reflet', 'noteLoi']) assert.ok(!json.includes(prive));
    assert.equal(v.factions[0].personnelle.traque, 3); assert.throws(() => appliquerCommande(e, { id: 'reflet', charge: reflet() }, { role: 'joueur' }));
});
test('migration conserve l’intention, refuse clés inconnues, pistes incohérentes et mauvaise version', () => {
    const e = preparer(lie(), 'source', { source: source(), dejaInclus: false }); assert.deepEqual(migrerEtat(e, 1), e);
    assert.throws(() => migrerEtat(e, 2)); assert.throws(() => validerEtat({ ...e, fraude: 1 }));
    e.ecriture.patch['identity.name'] = 1; assert.throws(() => validerEtat(e));
});
