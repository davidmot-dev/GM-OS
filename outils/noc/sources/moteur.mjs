import { ATOUTS, FACTIONS, copier, exiger, entier, identifiant, texte, seulement, validerPiste, disponible, contributions, effetFaveur, payerFaveur } from './regles.mjs';

const CLES_SOURCE = ['id', 'nom', 'atout', 'gain', 'controle', 'marque', 'exclusion', 'conditions', 'reference', 'noteLoi', 'visible'];
const CLES_COEUR = ['factions', 'sources', 'affectations'];
function validerCoeur(e) {
    exiger(Array.isArray(e.factions) && e.factions.length <= 100 && new Set(e.factions.map(f => f.id)).size === e.factions.length, 'Factions invalides.');
    for (const f of e.factions) {
        exiger(seulement(f, ['id', 'nom', 'visible', 'noteLoi', 'cabale', 'membres']) && identifiant(f.id) && texte(f.nom, 160) && f.nom.trim()
            && typeof f.visible === 'boolean' && texte(f.noteLoi, 4000) && Array.isArray(f.membres) && f.membres.length <= 100
            && new Set(f.membres.map(p => p.id)).size === f.membres.length, 'Faction invalide.');
        validerPiste(f.cabale);
        for (const m of f.membres) { exiger(seulement(m, ['id', 'traque', 'sequelles']) && identifiant(m.id), 'Membre invalide.'); validerPiste({ traque: m.traque, sequelles: m.sequelles }); }
    }
    const faction = id => id === '' || e.factions.some(f => f.id === id);
    exiger(Array.isArray(e.sources) && e.sources.length <= 500 && new Set(e.sources.map(s => s.id)).size === e.sources.length, 'Sources invalides.');
    for (const s of e.sources) exiger(seulement(s, CLES_SOURCE) && identifiant(s.id) && texte(s.nom, 160) && s.nom.trim() && Object.hasOwn(ATOUTS, s.atout)
        && entier(s.gain, 1, 4) && typeof s.controle === 'boolean' && faction(s.marque) && faction(s.exclusion)
        && texte(s.conditions, 4000) && texte(s.reference, 300) && texte(s.noteLoi, 4000) && typeof s.visible === 'boolean', 'Source invalide.');
    exiger(Array.isArray(e.affectations) && e.affectations.length <= 100 && new Set(e.affectations.map(a => a.i)).size === e.affectations.length
        && e.affectations.every(a => seulement(a, ['i', 'faction']) && entier(a.i, 0, 99) && a.faction && faction(a.faction)), 'Affectations invalides.');
}
export function validerReflet(r) {
    exiger(seulement(r, ['campagneId', 'nom', 'menace', 'atouts', 'contacts']) && identifiant(r.campagneId) && texte(r.nom, 200) && entier(r.menace)
        && seulement(r.atouts, Object.keys(ATOUTS)) && Object.keys(r.atouts).length === Object.keys(ATOUTS).length
        && Object.values(r.atouts).every(n => entier(n, -1, 100_000)), 'Reflet de Cabale invalide.');
    exiger(Array.isArray(r.contacts) && r.contacts.length <= 100 && new Set(r.contacts.map(c => c.i)).size === r.contacts.length
        && r.contacts.every(c => seulement(c, ['i', 'nom', 'points', 'perdu']) && entier(c.i, 0, 99) && texte(c.nom, 200) && entier(c.points, 0, 2) && typeof c.perdu === 'boolean'), 'Contacts de Cabale invalides.');
}
// Ordre explicite : indépendant de l'ordre des propriétés d'un message ou d'une archive.
export function empreinteReflet(r) {
    validerReflet(r); return JSON.stringify([r.campagneId, r.nom, r.menace, Object.keys(ATOUTS).map(k => [k, r.atouts[k]]),
        [...r.contacts].sort((a, b) => a.i - b.i).map(c => [c.i, c.nom, c.points, c.perdu])]);
}
export function creerEtat() {
    return { version: 1, factions: FACTIONS.map(([id, nom]) => ({ id, nom, visible: true, noteLoi: '', cabale: { traque: 0, sequelles: 0 }, membres: [] })),
        sources: [], affectations: [], reflet: null, ecriture: null, sequence: 0, journal: [] };
}
export function validerEtat(e) {
    exiger(seulement(e, ['version', ...CLES_COEUR, 'reflet', 'ecriture', 'sequence', 'journal']) && e.version === 1 && entier(e.sequence), 'État des Sources invalide.');
    validerCoeur(e); if (e.reflet !== null) validerReflet(e.reflet);
    exiger(Array.isArray(e.journal) && e.journal.length <= 3000 && e.journal.every((j, i) => seulement(j, ['sequence', 'texte']) && entier(j.sequence, 1, e.sequence)
        && (!i || e.journal[i - 1].sequence < j.sequence) && texte(j.texte, 2000)), 'Journal des Sources invalide.');
    if (e.ecriture !== null) {
        const w = e.ecriture;
        exiger(seulement(w, ['id', 'campagneId', 'empreinte', 'patch', 'perdu', 'remplace', 'apres', 'libelle']) && identifiant(w.id) && identifiant(w.campagneId)
            && texte(w.empreinte, 50000) && w.empreinte === empreinteReflet(e.reflet) && w.campagneId === e.reflet.campagneId
            && texte(w.libelle, 2000) && seulement(w.apres, CLES_COEUR)
            && (w.perdu === null || entier(w.perdu, 0, 99)) && (w.remplace === null || entier(w.remplace, 0, 99))
            && seulement(w.patch, Object.keys(w.patch ?? {})) && Object.keys(w.patch).length <= 128, 'Intention de raccord invalide.');
        validerCoeur(w.apres);
        for (const [k, v] of Object.entries(w.patch)) exiger((Object.hasOwn(ATOUTS, k) && entier(v, -1))
            || (/^network\.contacts\.(?:[0-9]|[1-9][0-9])\.favours$/.test(k) && entier(v, 0, 2)), 'Champ de raccord interdit.');
    }
}
export function migrerEtat(e, version) { exiger(version === 1, 'Version des Sources non prise en charge.'); validerEtat(e); return copier(e); }
const coeur = e => Object.fromEntries(CLES_COEUR.map(k => [k, copier(e[k])]));
function noter(e, message) { exiger(e.journal.length < 3000, 'Journal plein : exporter avant de poursuivre.'); e.journal.push({ sequence: ++e.sequence, texte: message }); }

export function appliquerCommande(etat, commande, lecteur, contexte = { personnages: [] }) {
    validerEtat(etat); exiger(lecteur?.role === 'mj', 'Seule la Loi commande les Sources.');
    exiger(seulement(commande, ['id', 'charge']) && seulement(commande.charge, Object.keys(commande.charge ?? {})), 'Commande invalide.');
    const e = copier(etat), c = commande.charge;
    exiger(!e.ecriture, 'Confirmer ou annuler le raccord en attente au poste MJ.');
    if (commande.id === 'reflet') {
        validerReflet(c); e.reflet = copier(c); validerEtat(e); return e;
    }
    if (commande.id === 'faction') {
        exiger(seulement(c, ['id', 'nom', 'visible', 'noteLoi']) && identifiant(c.id), 'Faction invalide.');
        const ancienne = e.factions.find(f => f.id === c.id);
        const f = { ...c, cabale: ancienne?.cabale ?? { traque: 0, sequelles: 0 }, membres: ancienne?.membres ?? [] };
        if (ancienne) e.factions[e.factions.indexOf(ancienne)] = f; else e.factions.push(f);
        noter(e, `Faction : ${c.nom}.`); validerEtat(e); return e;
    }
    if (commande.id === 'retirer-faction') {
        exiger(seulement(c, ['id']) && e.factions.some(f => f.id === c.id), 'Faction introuvable.');
        exiger(!e.sources.some(s => s.marque === c.id || s.exclusion === c.id) && !e.affectations.some(a => a.faction === c.id), 'Détacher d’abord les Sources et Contacts de cette faction.');
        const f = e.factions.find(f => f.id === c.id);
        exiger(!f.cabale.traque && !f.cabale.sequelles && !f.membres.some(p => p.traque || p.sequelles), 'Conserver la faction tant que ses pistes ne sont pas vides.');
        e.factions = e.factions.filter(f => f.id !== c.id); noter(e, `Faction retirée : ${f.nom}.`); validerEtat(e); return e;
    }
    if (commande.id === 'affecter') {
        exiger(seulement(c, ['i', 'faction']) && e.reflet?.contacts.some(p => p.i === c.i && !p.perdu)
            && (c.faction === '' || e.factions.some(f => f.id === c.faction)), 'Contact ou faction absent.');
        e.affectations = e.affectations.filter(a => a.i !== c.i); if (c.faction) e.affectations.push(copier(c));
        noter(e, `Affectation du Contact ${c.i + 1} modifiée.`); validerEtat(e); return e;
    }
    exiger(e.reflet, 'Relier la fiche de Cabale au poste MJ avant cette opération.');
    exiger(identifiant(c.transactionId), 'Identifiant de confirmation requis.');
    const apres = coeur(e), avant = contributions(e.sources, e.factions); let patch = {}, perdu = null, remplace = null, libelle = '';
    switch (commande.id) {
        case 'source': {
            exiger(seulement(c, ['transactionId', 'source', 'dejaInclus']) && typeof c.dejaInclus === 'boolean', 'Choisir le mode de rattachement.');
            const ancienne = apres.sources.find(s => s.id === c.source?.id);
            exiger(!c.dejaInclus || !ancienne, 'Gain déjà compris : réservé au premier rattachement.');
            if (ancienne) apres.sources[apres.sources.indexOf(ancienne)] = copier(c.source); else apres.sources.push(copier(c.source));
            validerCoeur(apres);
            if (c.dejaInclus) {
                exiger(disponible(c.source, apres.factions), 'Un gain déjà compris doit correspondre à une Source contrôlée et accessible.');
                avant[c.source.atout] = (avant[c.source.atout] ?? 0) + c.source.gain;
            }
            libelle = `${ancienne ? 'Modification' : 'Rattachement'} : ${c.source.nom}${c.dejaInclus ? ' ; gain déjà compris' : ''}.`; break;
        }
        case 'utiliser': {
            exiger(seulement(c, ['transactionId', 'id'])); const s = apres.sources.find(s => s.id === c.id);
            exiger(s && disponible(s, apres.factions), 'Source absente, non contrôlée ou exclue.');
            const gain = s.marque ? 1 + e.reflet.menace : 0;
            if (s.marque) apres.factions.find(f => f.id === s.marque).cabale.traque += gain;
            libelle = `${s.nom} utilisée ; ${s.marque ? `Marqué : +${gain} Traque (${s.marque}), Menace ${e.reflet.menace}` : 'sans Marqué'}. ${s.conditions}`; break;
        }
        case 'piste': {
            exiger(seulement(c, ['transactionId', 'faction', 'membre', 'traque', 'sequelles']));
            const f = apres.factions.find(f => f.id === c.faction); exiger(f, 'Faction absente.');
            const p = { traque: c.traque, sequelles: c.sequelles }; validerPiste(p);
            if (c.membre === '') f.cabale = p;
            else {
                exiger(contexte.personnages.some(x => x.id === c.membre), 'Membre absent de la campagne.');
                const i = f.membres.findIndex(x => x.id === c.membre), m = { id: c.membre, ...p };
                if (i === -1) f.membres.push(m); else f.membres[i] = m;
            }
            libelle = `${f.nom} : ${c.membre || 'Cabale'}, Traque ${c.traque}, Séquelles ${c.sequelles}.`; break;
        }
        case 'faveur': {
            exiger(seulement(c, ['transactionId', 'contacts', 'grande', 'perdu']) && typeof c.grande === 'boolean');
            const paiement = payerFaveur(e.reflet.contacts, e.affectations, apres.factions, c.contacts, c.grande, c.perdu);
            patch = paiement.patch; perdu = paiement.perdu;
            const f = apres.factions.find(f => f.id === paiement.faction); f.cabale = effetFaveur(f.cabale, c.grande);
            f.membres = f.membres.map(m => ({ id: m.id, ...effetFaveur({ traque: m.traque, sequelles: m.sequelles }, c.grande) }));
            libelle = `${c.grande ? 'Grande' : 'Petite'} Faveur (${f.nom}) : ${c.grande ? '−1 Séquelle' : '−2 Traque'} pour la Cabale et tous ses membres${perdu === null ? '' : ` ; Contact ${perdu + 1} perdu`}.`; break;
        }
        case 'remplacer-contact': {
            exiger(seulement(c, ['transactionId', 'i']) && e.reflet.contacts.some(x => x.i === c.i && x.perdu), 'Contact non perdu.');
            remplace = c.i; patch[`network.contacts.${c.i}.favours`] = 2;
            apres.affectations = apres.affectations.filter(a => a.i !== c.i);
            libelle = `Contact ${c.i + 1} remplacé par décision de la Loi ; nom à modifier sur la fiche, faction à réaffecter.`; break;
        }
        default: throw new Error('Commande des Sources inconnue.');
    }
    validerCoeur(apres);
    const total = contributions(apres.sources, apres.factions);
    for (const k of Object.keys(ATOUTS)) {
        const delta = (total[k] ?? 0) - (avant[k] ?? 0);
        if (delta) { const valeur = e.reflet.atouts[k] + delta; exiger(entier(valeur, -1), 'Le retrait dépasse le niveau inscrit : corriger la fiche ou le rattachement avant de poursuivre.'); patch[k] = valeur; }
    }
    e.ecriture = { id: c.transactionId, campagneId: e.reflet.campagneId, empreinte: empreinteReflet(e.reflet), patch, perdu, remplace, apres, libelle };
    validerEtat(e); return e;
}
export function terminerEcriture(etat, personnageId, transactionId, appliquee, sortieForcee, detail) {
    validerEtat(etat); const e = copier(etat), w = e.ecriture;
    exiger(w && w.id === transactionId && personnageId === `groupe:${w.campagneId}` && typeof appliquee === 'boolean' && sortieForcee === false && texte(detail, 300), 'Acquittement des Sources invalide.');
    if (appliquee) Object.assign(e, w.apres);
    noter(e, appliquee ? w.libelle : `Opération annulée sans débit : ${w.libelle}`);
    e.ecriture = null; e.reflet = null; validerEtat(e); return e;
}
export function vuePour(etat, lecteur, contexte = { personnages: [] }) {
    validerEtat(etat);
    if (lecteur?.role === 'mj') return { ...copier(etat), role: 'mj', personnages: copier(contexte.personnages) };
    exiger(lecteur?.role === 'joueur' && identifiant(lecteur.personnageId), 'Lecteur des Sources invalide.');
    return { role: 'joueur', nom: etat.reflet?.nom ?? 'Cabale',
        factions: etat.factions.filter(f => f.visible).map(f => ({ id: f.id, nom: f.nom, cabale: copier(f.cabale),
            personnelle: copier(f.membres.find(p => p.id === lecteur.personnageId) ?? { id: lecteur.personnageId, traque: 0, sequelles: 0 }) })),
        sources: etat.sources.filter(s => s.visible).map(s => ({ id: s.id, nom: s.nom, atout: s.atout, gain: s.gain, controle: s.controle,
            accessible: disponible(s, etat.factions), conditions: s.conditions, reference: s.reference })) };
}
export function arreterEffets(etat) { validerEtat(etat); return copier(etat); }
