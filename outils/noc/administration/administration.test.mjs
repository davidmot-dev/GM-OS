import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CYCLE, MOIS, evaluerFormulaire } from './regles.mjs';
import { creerEtat, validerEtat, migrerEtat, appliquerCommande, vuePour, demandesDe, arreterEffets } from './moteur.mjs';
import manifeste from './manifeste.json' with { type: 'json' };
import { validerLeManifeste } from '../../modules-du-jeu/contrat.mjs';

const loi = { role: 'mj' };
const contexte = { personnages: [{ id: 'ilya', nom: 'Ilya Vorn' }, { id: 'mara', nom: 'Mara Kest' }, { id: 'kaspar', nom: 'Kaspar Sell' }] };
const f = (maj = {}) => ({ id: 'av-42', reference: 'AV-0042', type: 'acces',
    demandeur: { id: 'ilya', nom: 'Ilya Vorn', rang: 2, bureau: 3 },
    beneficiaires: contexte.personnages, objet: 'Archives confidentielles', motif: 'Vérifier les registres',
    noteLoi: 'SECRET-ARCHIVISTE', parametres: { zone: 2 },
    effets: [{ id: 'surveillance', quantite: 1 }, { id: 'beneficiaire', quantite: 1 }], ...maj });
const cmd = (etat, id, charge) => appliquerCommande(etat, { id, charge }, loi, contexte);
const preparer = formulaire => cmd(creerEtat(), 'brouillon', { formulaire });
const delivrer = formulaire => {
    let e = cmd(preparer(formulaire), 'deposer', { id: formulaire.id, confirmerQuota: true });
    e = cmd(e, 'avancer', { heure: e.dossiers[0].pretA });
    return cmd(e, 'delivrer', { id: formulaire.id });
};

test('manifeste conforme, corpus NOC et seules commandes de la Loi', () => {
    assert.deepEqual(validerLeManifeste(manifeste), []);
    assert.deepEqual(manifeste.corpusCompatibles, ['noc']);
    assert.ok(manifeste.commandes.every(c => c.roles.join(',') === 'mj'));
});
test('p. 58/289 : deux effets coûtent trois niveaux et sept heures, un cycle de 49 h', () => {
    const r = evaluerFormulaire(f());
    assert.equal(r.cout, 3); assert.equal(r.effetsUtilises, 2); assert.equal(r.demarches, 7);
    assert.equal(r.validite, 49); assert.equal(r.capaciteBeneficiaires, 3); assert.deepEqual(r.blocages, []);
    assert.equal(MOIS, CYCLE * 14);
});
test('effets génériques : Rang manquant, cycles et bénéficiaires se paient distinctement', () => {
    const r = evaluerFormulaire(f({ demandeur: { id: 'ilya', nom: 'Ilya', rang: 1, bureau: 5 }, effets: [
        { id: 'rang', quantite: 1 }, { id: 'duree', quantite: 2 }, { id: 'beneficiaire', quantite: 1 }], parametres: { zone: 2 } }));
    assert.equal(r.cout, 5); assert.equal(r.rangDisponible, 2); assert.equal(r.validite, 147); assert.equal(r.demarches, 11);
    assert.deepEqual(r.blocages, []);
});
test('budget insuffisant, Rang requis et bénéficiaires répétés bloquent le dépôt', () => {
    for (const formulaire of [f({ demandeur: { id: 'ilya', nom: 'Ilya', rang: 1, bureau: 2 } }),
        f({ beneficiaires: [contexte.personnages[0], contexte.personnages[0]] })]) {
        const avant = preparer(formulaire);
        assert.throws(() => cmd(avant, 'deposer', { id: formulaire.id }), /budget|Rang|plusieurs fois/);
        assert.equal(avant.dossiers[0].statut, 'brouillon');
    }
});
test('p. 289 : port et sortie appliquent leurs effets spécifiques et les examens', () => {
    const port = evaluerFormulaire(f({ type: 'port', effets: [{ id: 'limite', quantite: 2 }, { id: 'beneficiaire', quantite: 1 }], parametres: {} }));
    assert.match(port.droits[0], /Limité 4/);
    const base = f({ type: 'sortie', demandeur: { id: 'ilya', nom: 'Ilya', rang: 4, bureau: 3 },
        beneficiaires: [contexte.personnages[0]], effets: [], parametres: { sortie: 'bloc', dureeSortie: 'cycle' } });
    const sortie = evaluerFormulaire(base);
    assert.equal(sortie.examens, 49); assert.equal(sortie.delai, 52); assert.equal(sortie.rangRequis, 4);
    const mois = evaluerFormulaire({ ...base, effets: [{ id: 'rang', quantite: 1 }, { id: 'examens', quantite: 1 }], parametres: { sortie: 'bloc', dureeSortie: 'mois' } });
    assert.equal(mois.rangRequis, 5); assert.equal(mois.validite, 686); assert.equal(mois.examens, 0); assert.equal(mois.delai, 7);
    const libre = evaluerFormulaire({ ...base, demandeur: { ...base.demandeur, rang: 6 }, parametres: { sortie: 'bloc', dureeSortie: 'illimitee' } });
    assert.equal(libre.validite, null); assert.equal(libre.rangRequis, 6);
});
test('p. 290 : réquisitions, autorité et signalement donnent les suites sans écrire une fiche', () => {
    const variantes = [
        ['requisition-biens', { bien: 'fonds' }, /valeur 3/],
        ['requisition-expert', { talent: 'Soins' }, /Soins 3/],
        ['requisition-escorte', {}, /2 Gardes Noirs/],
        ['mandat', {}, /Autorité 3/],
        ['signalement', { cible: 'Le Receveur', rangCible: 1 }, /Signalement/],
    ];
    for (const [type, parametres, attendu] of variantes) {
        const formulaire = f({ type, parametres, beneficiaires: [contexte.personnages[0]],
            effets: type === 'mandat' ? [{ id: 'autorite', quantite: 1 }] : type === 'signalement' ? [{ id: 'rapide', quantite: 1 }] : [] });
        const r = evaluerFormulaire(formulaire);
        assert.deepEqual(r.blocages, []); assert.match(r.droits[0], attendu);
        if (type === 'mandat') assert.match(r.droits[1], /au plus 1/);
        if (type === 'signalement') { assert.equal(r.delaiProcedure, 7); assert.match(r.suites[0], /passive.*−1/); }
        assert.equal(Object.hasOwn(delivrer(formulaire), 'sheetData'), false);
    }
});
test('p. 290 : signaler un citoyen de Rang égal est refusé', () => {
    const r = evaluerFormulaire(f({ type: 'signalement', parametres: { cible: 'Pair', rangCible: 2 }, effets: [] }));
    assert.ok(r.blocages.some(b => b.includes('Rang inférieur')));
});
test('aucune délivrance avant la fin ; heure fictionnelle et expiration à la limite exacte', () => {
    let e = cmd(preparer(f()), 'deposer', { id: 'av-42' });
    assert.throws(() => cmd(e, 'delivrer', { id: 'av-42' }), /pas terminées/);
    e = cmd(e, 'avancer', { heure: 7 }); e = cmd(e, 'delivrer', { id: 'av-42' });
    assert.equal(e.dossiers[0].delivreA, 7); assert.equal(e.dossiers[0].expireA, 56);
    e = cmd(e, 'avancer', { heure: 55 }); assert.equal(vuePour(e, { role: 'joueur', personnageId: 'ilya' }).dossiers[0].statut, 'delivre');
    e = cmd(e, 'avancer', { heure: 56 }); assert.equal(vuePour(e, { role: 'joueur', personnageId: 'ilya' }).dossiers[0].statut, 'expire');
    assert.throws(() => cmd(e, 'avancer', { heure: 0 }), /doit avancer/);
});
test('quota par aventure et demandeur : brouillons gratuits, troisième dépôt confirmé une fois', () => {
    let e = creerEtat();
    for (let i = 1; i <= 3; i++) {
        const form = f({ id: `doc-${i}`, reference: `REF-${i}` });
        e = cmd(e, 'brouillon', { formulaire: form });
        assert.equal(demandesDe(e, 'ilya'), i - 1);
        if (i === 3) assert.throws(() => cmd(e, 'deposer', { id: form.id }), /Quota dépassé/);
        e = cmd(e, 'deposer', { id: form.id, confirmerQuota: true });
        assert.throws(() => cmd(e, 'deposer', { id: form.id, confirmerQuota: true }), /déjà été déposé/);
        assert.equal(demandesDe(e, 'ilya'), i);
    }
    assert.equal(e.dossiers[2].suites.length, 1);
    e = cmd(e, 'revoquer', { id: 'doc-3' }); assert.equal(demandesDe(e, 'ilya'), 3);
    e = cmd(e, 'aventure', { id: 'aventure-2', nom: 'Le prochain cycle', confirmer: true });
    assert.equal(demandesDe(e, 'ilya'), 0); assert.equal(e.dossiers.length, 3);
    assert.throws(() => cmd(e, 'aventure', { id: 'aventure-1', nom: 'Retour', confirmer: true }), /existe déjà/);
});
test('aucun secret ni dossier étranger dans le JSON joueur, même après migration', () => {
    let e = preparer(f());
    assert.deepEqual(vuePour(e, { role: 'joueur', personnageId: 'ilya' }).dossiers, []);
    e = delivrer(f({ beneficiaires: [contexte.personnages[0]] }));
    e = cmd(e, 'brouillon', { formulaire: f({ id: 'prive', reference: 'SECRET-REFERENCE' }) });
    const vue = vuePour(migrerEtat(JSON.parse(JSON.stringify(e)), 1), { role: 'joueur', personnageId: 'ilya' });
    assert.equal(vue.dossiers.length, 1);
    const json = JSON.stringify(vue);
    for (const secret of ['SECRET-ARCHIVISTE', 'SECRET-REFERENCE', 'noteLoi', 'journal', 'suites', 'demandeur', 'bureau']) assert.ok(!json.includes(secret), secret);
    assert.deepEqual(vuePour(e, { role: 'joueur', personnageId: 'mara' }).dossiers, []);
});
test('toutes les commandes sont refusées à un joueur et les données entrantes ne sont pas mutées', () => {
    const e = preparer(f()), avant = JSON.stringify(e);
    for (const id of manifeste.commandes.map(c => c.id)) assert.throws(() => appliquerCommande(e, { id, charge: {} }, { role: 'joueur', personnageId: 'ilya' }), /Seule la Loi/);
    cmd(e, 'deposer', { id: 'av-42' }); assert.equal(JSON.stringify(e), avant);
    assert.notEqual(arreterEffets(e), e); assert.deepEqual(arreterEffets(e), e);
});
test('document déposé immuable ; révocation ne détruit ni document ni suivi', () => {
    let e = delivrer(f());
    assert.throws(() => cmd(e, 'brouillon', { formulaire: f({ objet: 'Autre zone' }) }), /ne se réécrit pas/);
    e = cmd(e, 'revoquer', { id: 'av-42' });
    assert.equal(vuePour(e, { role: 'joueur', personnageId: 'ilya' }).dossiers[0].statut, 'revoque');
    assert.equal(e.dossiers[0].formulaire.objet, 'Archives confidentielles');
});
test('réquisition consommée et conséquence confirmée restent distinctes d’une écriture mécanique', () => {
    let e = delivrer(f({ type: 'requisition-biens', parametres: { bien: 'fonds' }, effets: [], beneficiaires: [contexte.personnages[0]] }));
    e = cmd(e, 'consommer', { id: 'av-42' });
    e = cmd(e, 'confirmer-suite', { id: 'av-42', suiteId: 'regle-1', traitement: 'Restitution vérifiée, aucun point à écrire.' });
    assert.equal(e.dossiers[0].suites[0].etat, 'confirme-manuellement');
    assert.throws(() => cmd(e, 'confirmer-suite', { id: 'av-42', suiteId: 'regle-1', traitement: 'Doublon' }), /déjà traitée/);
});
test('données corrompues, effets hors type, version future et bénéficiaire hors contexte refusés', () => {
    assert.throws(() => migrerEtat(creerEtat(), 2), /Version/);
    assert.throws(() => validerEtat({ ...creerEtat(), heure: NaN }), /invalide/);
    assert.throws(() => evaluerFormulaire(f({ effets: [{ id: 'rapide', quantite: 1 }] })), /incompatible/);
    assert.throws(() => evaluerFormulaire(f({ effets: [{ id: 'duree', quantite: Infinity }] })), /Effet invalide/);
    const formulaire = f({ beneficiaires: [{ id: 'autre-campagne', nom: 'Intrus' }] });
    assert.throws(() => cmd(preparer(formulaire), 'deposer', { id: 'av-42' }), /absent du contexte/);
    const e = delivrer(f()); e.dossiers[0].expireA += 1; assert.throws(() => validerEtat(e), /incohérente/);
});
