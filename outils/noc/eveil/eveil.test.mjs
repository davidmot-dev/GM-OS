import test from 'node:test';
import assert from 'node:assert/strict';
import { creerEtat, appliquerCommande, terminerEcriture, vuePour, arreterEffets, migrerEtat, validerEtat } from './moteur.mjs';
import { TALENTS, EFFETS, apercuDepense, empreinteReflet } from './regles.mjs';
const mj = { role: 'mj' }, ctx = { personnages: [{ id: 'ilya', nom: 'Ilya' }, { id: 'nina', nom: 'Nina' }] };
const cmd = (e, id, donnees) => {
    const h = e.heros.find(h => h.id === (donnees.personnageId ?? 'ilya'));
    const version = id === 'heros' ? h?.version : id === 'jalon' ? h?.jalons.find(j => j.id === donnees.jalon?.id)?.version : h?.projets.find(p => p.id === donnees.projet?.id)?.version;
    return appliquerCommande(e, { id, charge: { personnageId: 'ilya', ...(['heros', 'jalon', 'projet'].includes(id) ? { versionAttendue: version ?? 0 } : {}), ...donnees } }, mj, ctx);
};
const projet = (id = 'clef', effet = 'sceau', genre = 'merveille', mode = 'permanent') => ({ id, genre, titre: id, description: 'Texte public', noteLoi: 'SECRET-PROJET',
    effet: { id: effet, distinction: 'Effet confirmé par la Loi' }, intermede: 'Après le scénario', mode });
function preparer({ progression = 4, artisanat = 6, ingenierie = 6, illumination = 'Illumination passée, point déjà dépensé', p = projet() } = {}) {
    let e = cmd(creerEtat(), 'heros', { illumination, noteLoi: 'SECRET-DOSSIER' });
    e = cmd(e, 'projet', { projet: p });
    return appliquerCommande(e, { id: 'reflet', charge: { campagneId: 'campagne', personnageId: 'ilya', progression, artisanat, ingenierie } }, mj, ctx);
}
const payer = (e, transactionId = 'tx1', autres = {}) => cmd(e, 'preparer-depense', { transactionId, projetId: 'clef', projetVersion: e.heros[0].projets[0].version,
    fonction: null, mode: e.heros[0].projets[0].mode, intermede: 'Après le scénario', ...autres });
const ack = (e, appliquee = true) => terminerEcriture(e, 'ilya', e.ecriture.id, appliquee, false, 'Reçu relu dans la sauvegarde.');
const realiser = e => cmd(e, 'realiser', { projetId: 'clef', projetVersion: e.heros[0].projets[0].version, intermede: 'Intermède joué' });
test('catalogue : 28 Talents en 7 Domaines et neuf créations sourcées', () => {
    assert.equal(TALENTS.length, 28); assert.equal(new Set(TALENTS.map(t => t.id)).size, 28);
    assert.equal(new Set(TALENTS.map(t => t.domaine)).size, 7); assert.ok(TALENTS.every(t => t.page >= 206 && t.page <= 209));
    assert.equal(EFFETS.filter(e => e.genre === 'merveille').length, 4); assert.equal(EFFETS.filter(e => e.genre === 'prodige').length, 5);
    assert.match(TALENTS.find(t => t.id === 'soins').effet, /1 Espoir/); assert.match(EFFETS.find(t => t.id === 'levitation').effet, /moins de 100/);
});
test('coût fixe 2, aucune réserve implicite ni coercition de chaîne/booleen', () => {
    const r = preparer().reflet; assert.deepEqual(apercuDepense(r), { avant: 4, apres: 2, cout: 2 });
    for (const n of [undefined, null, '', '4', true, -1, 1.5, Infinity]) assert.throws(() => apercuDepense({ ...r, progression: n }));
    assert.throws(() => apercuDepense({ ...r, progression: 1 }), /insuffisante/);
});
test('illumination historique obligatoire mais solde non assimilé à cet historique', () => {
    assert.throws(() => payer(preparer({ illumination: '' })), /illumination/);
    assert.ok(payer(preparer()).ecriture); assert.throws(() => payer(preparer({ progression: 1 })), /insuffisante/);
});
test('une illumination passée ne peut être effacée', () => {
    assert.throws(() => cmd(preparer(), 'heros', { illumination: '', noteLoi: '' }), /Conserver/);
});
test('niveau permanent 6 ou 7, pas 5 ; ne dépend pas d’un état Éveillé inventé', () => {
    assert.throws(() => payer(preparer({ artisanat: 5 })), /niveau 6 ou 7/);
    assert.ok(payer(preparer({ artisanat: 7 })).ecriture);
    assert.ok(!Object.hasOwn(preparer().heros[0], 'eveille'));
});
test('attestation de Destin immuable, Talent adapté et une opération seulement', () => {
    let e = preparer({ artisanat: 1, p: projet('clef', 'sceau', 'merveille', 'destin:jet1') });
    assert.throws(() => payer(e), /Attestation/);
    e = cmd(e, 'attestation', { attestation: { id: 'jet1', talent: 'artisanat', niveau: 6, reference: 'Jet de la scène 3' } });
    assert.throws(() => cmd(e, 'attestation', { attestation: { id: 'jet1', talent: 'artisanat', niveau: 7, reference: 'Réécrit' } }), /immuable/);
    e = ack(payer(e)); e = cmd(e, 'projet', { projet: projet('oeuvre', 'oeuvre', 'merveille', 'destin:jet1') });
    e = appliquerCommande(e, { id: 'reflet', charge: { campagneId: 'campagne', personnageId: 'ilya', progression: 2, artisanat: 1, ingenierie: 1 } }, mj, ctx);
    assert.throws(() => payer(e, 'tx2', { projetId: 'oeuvre', projetVersion: 1, mode: 'destin:jet1' }), /déjà utilisée/);
});
test('une attestation d’Ingénierie ne finance pas une Merveille', () => {
    let e = preparer({ p: projet('clef', 'sceau', 'merveille', 'destin:jet1') });
    e = cmd(e, 'attestation', { attestation: { id: 'jet1', talent: 'ingenierie', niveau: 6, reference: 'Un jet' } });
    assert.throws(() => payer(e), /inadaptée/);
});
test('intention, paiement et réalisation séparés ; pas de mutation du paramètre', () => {
    const avant = preparer(), copie = structuredClone(avant); let e = payer(avant);
    assert.deepEqual(avant, copie); assert.equal(e.heros[0].projets[0].etat, 'brouillon');
    assert.throws(() => realiser(e), /en attente/); e = ack(e);
    assert.equal(e.heros[0].projets[0].etat, 'reserve'); assert.equal(e.operations.length, 1);
    assert.throws(() => cmd(e, 'reveler', { id: 'pub', genre: 'projet', sourceId: 'clef', sourceVersion: 2 }), /non réalisée/);
    e = realiser(e); assert.equal(e.heros[0].projets[0].etat, 'realise'); assert.equal(e.operations.length, 1);
});
test('annuler sans reçu garde le brouillon et aucune dépense', () => {
    const e = ack(payer(preparer()), false); assert.equal(e.operations.length, 0); assert.equal(e.ecriture, null); assert.equal(e.heros[0].projets[0].etat, 'brouillon');
});
test('tous couper conserve l’intention interrompue et autorise l’acquittement d’un reçu existant', () => {
    const e = arreterEffets(payer(preparer())); assert.equal(e.ecriture.interrompue, true);
    assert.equal(ack(e).operations.length, 1); assert.equal(ack(e, false).operations.length, 0);
});
test('mauvais acquittement et identifiant déjà payé refusés', () => {
    const e = payer(preparer()); assert.throws(() => terminerEcriture(e, 'nina', 'tx1', true, false, 'reçu'), /invalide/);
    const termine = ack(e); assert.throws(() => terminerEcriture(termine, 'ilya', 'tx1', true, false, 'reçu'));
    assert.throws(() => payer(termine), /déjà utilisée/);
});
test('projet changé, données surnuméraires et édition d’une création payée refusés', () => {
    const e = preparer(); assert.throws(() => payer(e, 'tx', { projetVersion: 99 }), /changé/);
    assert.throws(() => cmd(e, 'projet', { projet: { ...projet(), cout: 0 } }));
    assert.throws(() => cmd(ack(payer(e)), 'projet', { projet: projet() }), /historique/);
});
test('doublon d’un effet fixe refusé même sous un autre nom', () => {
    let e = ack(payer(preparer())); e = cmd(e, 'projet', { projet: { ...projet('copie'), effet: { id: 'sceau', distinction: 'Autre nom' } } });
    e = appliquerCommande(e, { id: 'reflet', charge: { campagneId: 'campagne', personnageId: 'ilya', progression: 8, artisanat: 6, ingenierie: 6 } }, mj, ctx);
    assert.throws(() => payer(e, 'tx2', { projetId: 'copie', projetVersion: 1 }), /déjà créé/);
});
test('ajouter une fonction : même condition, coût 2 et réalisation distincte', () => {
    let e = realiser(ack(payer(preparer({ p: projet('clef', 'levitation', 'prodige') }))));
    const recharger = (n = 6) => { e = appliquerCommande(e, { id: 'reflet', charge: { campagneId: 'campagne', personnageId: 'ilya', progression: 2, artisanat: 6, ingenierie: n } }, mj, ctx); };
    const opts = { fonction: { id: 'temps', distinction: 'Temps local' } }; recharger(5); assert.throws(() => payer(e, 'tx2', opts), /niveau 6 ou 7/);
    recharger(); e = ack(payer(e, 'tx2', opts)); assert.equal(e.heros[0].projets[0].fonctions[0].realisee, false);
    e = cmd(e, 'reveler', { id: 'pub1', genre: 'projet', sourceId: 'clef', sourceVersion: e.heros[0].projets[0].version });
    assert.ok(!vuePour(e, { role: 'joueur', personnageId: 'ilya' }).documents[0].texte.includes('Temps local'));
    e = realiser(e); assert.equal(e.heros[0].projets[0].fonctions[0].realisee, true);
    assert.equal(e.operations.length, 2);
});
test('révélation figée, privée par défaut, sans notes ni autres Héros', () => {
    let e = cmd(preparer(), 'jalon', { jalon: { id: 'cri', titre: 'Le Cri', texte: 'Ancienne révélation', noteLoi: 'SECRET-JALON' } });
    e = cmd(e, 'heros', { personnageId: 'nina', illumination: '', noteLoi: 'SECRET-NINA' });
    assert.deepEqual(vuePour(e, { role: 'joueur', personnageId: 'ilya' }).documents, []);
    e = cmd(e, 'reveler', { id: 'pub', genre: 'jalon', sourceId: 'cri', sourceVersion: 1 });
    e = cmd(e, 'jalon', { jalon: { id: 'cri', titre: 'Titre corrigé en privé', texte: 'SECRET-CORRECTION', noteLoi: '' } });
    const v = vuePour(e, { role: 'joueur', personnageId: 'ilya' }); assert.equal(v.documents[0].texte, 'Ancienne révélation');
    assert.ok(!JSON.stringify(v).includes('SECRET')); assert.ok(!JSON.stringify(v).includes('nina')); assert.equal(v.documents[0].titre, 'Le Cri');
    assert.deepEqual(vuePour(e, { role: 'joueur', personnageId: 'nina' }).documents, []);
    e = cmd(e, 'retirer', { id: 'pub' }); assert.equal(vuePour(e, { role: 'joueur', personnageId: 'ilya' }).documents.length, 0);
    assert.equal(e.heros[0].publications.length, 1);
});
test('joueur, faux Héros et lecteur absent refusés', () => {
    assert.throws(() => appliquerCommande(creerEtat(), { id: 'heros', charge: {} }, { role: 'joueur', personnageId: 'ilya' }, ctx), /Loi seule/);
    assert.throws(() => cmd(creerEtat(), 'heros', { personnageId: 'intrus', illumination: '', noteLoi: '' }), /absent/);
    assert.throws(() => vuePour(creerEtat(), { role: 'joueur' }), /Lecteur/);
});
test('relecture stricte et aller-retour JSON conservent le travail sans migration destructive', () => {
    const e = payer(preparer()); assert.deepEqual(migrerEtat(JSON.parse(JSON.stringify(e)), 1), arreterEffets(e));
    assert.throws(() => migrerEtat(e, 2), /Version/); assert.throws(() => validerEtat({ ...e, inconnu: true }));
    const corrompu = structuredClone(e); corrompu.ecriture.empreinte += 'x'; assert.throws(() => validerEtat(corrompu), /Intention/);
    assert.equal(e.ecriture.empreinte, empreinteReflet(e.reflet));
});
