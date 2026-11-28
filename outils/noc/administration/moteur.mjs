import { evaluerFormulaire, validerFormulaire, entier, identifiant, seulement } from './regles.mjs';

/** Autorité du Bureau NOC : le moteur tient les documents ; les fiches restent à la Loi.
 * Demande de David du 28/11/2026. Contrat des modules GM-OS v1, aucun accès disque ni horloge réelle.
 */
const copier = v => JSON.parse(JSON.stringify(v));
const exiger = (v, message = 'Commande du Bureau invalide.') => { if (!v) throw new Error(message); };
const texte = (v, max) => typeof v === 'string' && v.length <= max;
const heureValide = v => entier(v, 0, 100_000_000);
const ETATS = ['brouillon', 'demarches', 'delivre', 'revoque', 'consomme'];
const CLES_DOSSIER = ['formulaire', 'statut', 'aventureId', 'deposeA', 'pretA', 'delivreA', 'expireA', 'procedureA', 'suites'];

export function creerEtat() {
    return { version: 1, heure: 0, aventureId: 'aventure-1', aventures: [{ id: 'aventure-1', nom: 'Première aventure' }], dossiers: [], journal: [], sequence: 0 };
}

export function validerEtat(etat) {
    exiger(seulement(etat, ['version', 'heure', 'aventureId', 'aventures', 'dossiers', 'journal', 'sequence'])
        && etat.version === 1 && heureValide(etat.heure) && entier(etat.sequence, 0, 100_000_000), 'État du Bureau invalide.');
    exiger(Array.isArray(etat.aventures) && etat.aventures.length > 0 && etat.aventures.length <= 1000
        && etat.aventures.every(a => seulement(a, ['id', 'nom']) && identifiant(a.id) && texte(a.nom, 160) && a.nom.trim())
        && new Set(etat.aventures.map(a => a.id)).size === etat.aventures.length
        && etat.aventures.some(a => a.id === etat.aventureId), 'Aventures du Bureau invalides.');
    exiger(Array.isArray(etat.dossiers) && etat.dossiers.length <= 1000, 'Trop de dossiers au Bureau.');
    const ids = new Set(), references = new Set();
    for (const d of etat.dossiers) {
        exiger(seulement(d, CLES_DOSSIER) && ETATS.includes(d.statut), 'Dossier du Bureau invalide.');
        validerFormulaire(d.formulaire);
        exiger(!ids.has(d.formulaire.id), 'Identifiant de dossier répété.'); ids.add(d.formulaire.id);
        if (d.statut !== 'brouillon') {
            exiger(!references.has(d.formulaire.reference), 'Référence délivrée ou déposée répétée.'); references.add(d.formulaire.reference);
            exiger(etat.aventures.some(a => a.id === d.aventureId) && heureValide(d.deposeA) && heureValide(d.pretA)
                && d.deposeA <= etat.heure && d.pretA >= d.deposeA && !evaluerFormulaire(d.formulaire).blocages.length, 'Démarches du dossier invalides.');
        } else exiger(d.aventureId === null && d.deposeA === null && d.pretA === null, 'Brouillon déjà déposé.');
        for (const k of ['delivreA', 'expireA', 'procedureA']) exiger(d[k] === null || heureValide(d[k]), 'Date du dossier invalide.');
        if (d.delivreA !== null) {
            const r = evaluerFormulaire(d.formulaire);
            exiger(d.pretA !== null && d.delivreA >= d.pretA && d.delivreA <= etat.heure
                && d.expireA === (r.validite === null ? null : d.delivreA + r.validite)
                && d.procedureA === (r.delaiProcedure === null ? null : d.delivreA + r.delaiProcedure), 'Validité du dossier incohérente.');
        } else exiger(d.expireA === null && d.procedureA === null && !['delivre', 'consomme'].includes(d.statut), 'Document non délivré incohérent.');
        exiger(Array.isArray(d.suites) && d.suites.length <= 20 && new Set(d.suites.map(s => s.id)).size === d.suites.length
            && d.suites.every(s => seulement(s, ['id', 'libelle', 'etat', 'traitement']) && identifiant(s.id) && texte(s.libelle, 1500)
                && ['a-traiter', 'confirme-manuellement'].includes(s.etat) && texte(s.traitement, 1500)), 'Suites du dossier invalides.');
    }
    exiger(Array.isArray(etat.journal) && etat.journal.length <= 3000
        && etat.journal.every((e, i) => seulement(e, ['sequence', 'heure', 'texte']) && entier(e.sequence, 1, etat.sequence)
            && (i === 0 || e.sequence > etat.journal[i - 1].sequence) && heureValide(e.heure) && e.heure <= etat.heure && texte(e.texte, 2000)), 'Journal du Bureau invalide.');
}

export function migrerEtat(donnees, version) {
    exiger(version === 1, 'Version de données du Bureau non prise en charge.');
    validerEtat(donnees); return copier(donnees);
}

export function demandesDe(etat, demandeurId) {
    return etat.dossiers.filter(d => d.aventureId === etat.aventureId && d.deposeA !== null && d.formulaire.demandeur.id === demandeurId).length;
}

export function statutDuDossier(dossier, heure) {
    if (dossier.statut !== 'delivre') return dossier.statut;
    return dossier.expireA !== null && heure >= dossier.expireA ? 'expire' : 'delivre';
}

export function appliquerCommande(etat, commande, lecteur, contexte = { personnages: [] }) {
    validerEtat(etat);
    exiger(lecteur?.role === 'mj', 'Seule la Loi commande le Bureau.');
    exiger(seulement(commande, ['id', 'charge']) && typeof commande.id === 'string' && seulement(commande.charge, Object.keys(commande.charge ?? {})));
    const suite = copier(etat), c = commande.charge;
    const noter = message => {
        exiger(suite.journal.length < 3000, 'Journal plein : exportez les données avant de poursuivre.');
        suite.sequence += 1; suite.journal.push({ sequence: suite.sequence, heure: suite.heure, texte: message });
    };
    const trouver = () => {
        exiger(identifiant(c.id)); const d = suite.dossiers.find(x => x.formulaire.id === c.id);
        exiger(d, 'Dossier introuvable.'); return d;
    };
    const ajouterSuite = (d, id, libelle) => d.suites.push({ id, libelle, etat: 'a-traiter', traitement: '' });
    switch (commande.id) {
        case 'brouillon': {
            exiger(seulement(c, ['formulaire'])); validerFormulaire(c.formulaire);
            const precedent = suite.dossiers.find(d => d.formulaire.id === c.formulaire.id);
            exiger(!precedent || precedent.statut === 'brouillon', 'Un document déposé ne se réécrit pas.');
            if (precedent) precedent.formulaire = copier(c.formulaire);
            else {
                exiger(suite.dossiers.length < 1000, 'Registre plein : aucun dossier effacé.');
                suite.dossiers.push({ formulaire: copier(c.formulaire), statut: 'brouillon', aventureId: null, deposeA: null,
                    pretA: null, delivreA: null, expireA: null, procedureA: null, suites: [] });
            }
            noter(`Brouillon ${c.formulaire.reference || c.formulaire.id} enregistré.`);
            break;
        }
        case 'deposer': {
            exiger(seulement(c, ['id', 'confirmerQuota']));
            const d = trouver(), f = d.formulaire, r = evaluerFormulaire(f);
            exiger(d.statut === 'brouillon', 'Ce dossier a déjà été déposé.');
            exiger(!r.blocages.length, r.blocages.join(' '));
            exiger(!suite.dossiers.some(x => x !== d && x.statut !== 'brouillon' && x.formulaire.reference === f.reference), 'Cette référence est déjà déposée.');
            if (contexte.personnages.length) exiger(f.beneficiaires.every(b => contexte.personnages.some(p => p.id === b.id)), 'Bénéficiaire absent du contexte de campagne.');
            const depasse = demandesDe(suite, f.demandeur.id) + 1 > r.quota;
            exiger(!depasse || c.confirmerQuota === true, 'Quota dépassé : confirmer la séquelle de Traque à appliquer par la Loi.');
            d.statut = 'demarches'; d.aventureId = suite.aventureId; d.deposeA = suite.heure; d.pretA = suite.heure + r.delai;
            if (depasse) ajouterSuite(d, 'quota', 'Dépassement du quota : une séquelle de Traque au demandeur, à appliquer par la Loi.');
            noter(`${f.reference} déposé ; démarches jusqu’à l’heure ${d.pretA}${depasse ? ' ; séquelle de Traque à appliquer manuellement' : ''}.`);
            break;
        }
        case 'delivrer': {
            exiger(seulement(c, ['id'])); const d = trouver(), r = evaluerFormulaire(d.formulaire);
            exiger(d.statut === 'demarches' && suite.heure >= d.pretA, 'Les démarches ne sont pas terminées.');
            d.statut = 'delivre'; d.delivreA = suite.heure;
            d.expireA = r.validite === null ? null : suite.heure + r.validite;
            d.procedureA = r.delaiProcedure === null ? null : suite.heure + r.delaiProcedure;
            r.suites.forEach((s, i) => ajouterSuite(d, `regle-${i + 1}`, s));
            noter(`${d.formulaire.reference} délivré à ${d.formulaire.beneficiaires.map(b => b.nom).join(', ')}.`);
            break;
        }
        case 'revoquer': case 'consommer': {
            exiger(seulement(c, ['id'])); const d = trouver();
            exiger(commande.id === 'revoquer' ? ['demarches', 'delivre'].includes(d.statut)
                : d.statut === 'delivre' && d.formulaire.type.startsWith('requisition-'), 'Transition du dossier interdite.');
            d.statut = commande.id === 'revoquer' ? 'revoque' : 'consomme';
            noter(`${d.formulaire.reference} ${d.statut === 'revoque' ? 'révoqué' : 'consommé'} ; historique conservé.`);
            break;
        }
        case 'avancer':
            exiger(seulement(c, ['heure']) && heureValide(c.heure) && c.heure > suite.heure, 'L’heure fictionnelle doit avancer.');
            suite.heure = c.heure; noter(`Heure fictionnelle du Bureau : ${suite.heure}.`); break;
        case 'aventure':
            exiger(seulement(c, ['id', 'nom', 'confirmer']) && c.confirmer === true && identifiant(c.id) && texte(c.nom, 160) && c.nom.trim(), 'Confirmer et nommer la nouvelle aventure.');
            exiger(suite.aventures.length < 1000 && !suite.aventures.some(a => a.id === c.id), 'Cette aventure existe déjà.');
            suite.aventures.push({ id: c.id, nom: c.nom }); suite.aventureId = c.id;
            noter(`Nouvelle aventure : ${c.nom}. Les anciens documents sont conservés.`); break;
        case 'confirmer-suite': {
            exiger(seulement(c, ['id', 'suiteId', 'traitement']) && texte(c.traitement, 1500) && c.traitement.trim(), 'Décrire le traitement manuel.');
            const d = trouver(), suivi = d.suites.find(s => s.id === c.suiteId);
            exiger(suivi?.etat === 'a-traiter', 'Cette suite est absente ou déjà traitée.');
            suivi.etat = 'confirme-manuellement'; suivi.traitement = c.traitement;
            noter(`${d.formulaire.reference} : traitement manuel confirmé par la Loi — ${c.traitement}`); break;
        }
        default: throw new Error('Commande du Bureau inconnue.');
    }
    validerEtat(suite); return suite;
}

export function vuePour(etat, lecteur, contexte = { personnages: [] }) {
    validerEtat(etat);
    if (lecteur?.role === 'mj') return { role: 'mj', ...copier(etat), personnages: copier(contexte.personnages),
        dossiers: etat.dossiers.map(d => ({ ...copier(d), statutAffiche: statutDuDossier(d, etat.heure),
            calcul: evaluerFormulaire(d.formulaire), demandes: demandesDe(etat, d.formulaire.demandeur.id) })) };
    exiger(lecteur?.role === 'joueur' && identifiant(lecteur.personnageId), 'Lecteur du Bureau invalide.');
    // Liste blanche : aucune note de la Loi, suite, demandeur/score privé, journal ou quota ne traverse.
    return { role: 'joueur', heure: etat.heure, dossiers: etat.dossiers
        .filter(d => d.delivreA !== null && d.formulaire.beneficiaires.some(b => b.id === lecteur.personnageId))
        .map(d => ({ id: d.formulaire.id, reference: d.formulaire.reference, type: d.formulaire.type,
            statut: statutDuDossier(d, etat.heure), objet: d.formulaire.objet, motif: d.formulaire.motif,
            beneficiaires: d.formulaire.beneficiaires.map(b => b.nom), delivreA: d.delivreA,
            expireA: d.expireA, droits: evaluerFormulaire(d.formulaire).droits })) };
}

export function arreterEffets(etat) { validerEtat(etat); return copier(etat); }
