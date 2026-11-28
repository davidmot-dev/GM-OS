import { apercuDepense, champs, copier, effetPour, entier, empreinteReflet, exiger, idValide, niveauExceptionnel, texte, validerReflet } from './regles.mjs';
const collection = (v, max) => Array.isArray(v) && v.length <= max && v.every(x => x && idValide(x.id)) && new Set(v.map(x => x.id)).size === v.length;
const modeValide = m => m === 'permanent' || typeof m === 'string' && m.startsWith('destin:') && idValide(m.slice(7));
const effetValide = e => { exiger(champs(e, ['id', 'distinction']) && texte(e.distinction, 160)); effetPour(e.id); };
// La Loi décrit la distinction d’effet (ex. outil/Talent ou Atout). L’égalité textuelle
// bloque un doublon explicite ; elle ne prétend pas arbitrer l’équivalence du récit.
const cleEffet = e => `${e.id}:${['objet', 'agrement'].includes(e.id) ? e.distinction.normalize('NFKC').trim().toLocaleLowerCase('fr') : ''}`;
const validerJalon = j => exiger(champs(j, ['id', 'version', 'titre', 'texte', 'noteLoi']) && idValide(j.id) && entier(j.version, 1)
    && texte(j.titre, 160) && texte(j.texte, 12000, true) && texte(j.noteLoi, 4000, true), 'Jalon invalide.');
function validerProjet(p) {
    exiger(champs(p, ['id', 'version', 'genre', 'titre', 'description', 'noteLoi', 'effet', 'intermede', 'mode', 'etat', 'fonctions'])
        && idValide(p.id) && entier(p.version, 1) && ['merveille', 'prodige'].includes(p.genre) && texte(p.titre, 160)
        && texte(p.description, 12000, true) && texte(p.noteLoi, 4000, true) && texte(p.intermede, 300)
        && modeValide(p.mode) && ['brouillon', 'reserve', 'realise'].includes(p.etat)
        && Array.isArray(p.fonctions) && p.fonctions.length <= 4, 'Projet invalide.');
    effetValide(p.effet); exiger(effetPour(p.effet.id).genre === p.genre);
    for (const f of p.fonctions) { exiger(champs(f, ['id', 'distinction', 'realisee']) && typeof f.realisee === 'boolean'); effetValide({ id: f.id, distinction: f.distinction }); exiger(p.genre === 'prodige' && effetPour(f.id).genre === 'prodige'); }
    exiger(new Set([p.effet, ...p.fonctions].map(cleEffet)).size === 1 + p.fonctions.length, 'Fonction déjà présente.');
}
export function creerEtat() { return { version: 1, heros: [], operations: [], reflet: null, ecriture: null, sequence: 0, journal: [] }; }
export function validerEtat(e) {
    exiger(champs(e, ['version', 'heros', 'operations', 'reflet', 'ecriture', 'sequence', 'journal']) && e.version === 1
        && entier(e.sequence) && collection(e.heros, 100) && collection(e.operations, 2000), 'État d’Éveil invalide.');
    for (const h of e.heros) {
        exiger(champs(h, ['id', 'version', 'illumination', 'noteLoi', 'jalons', 'attestations', 'projets', 'publications']) && entier(h.version, 1)
            && texte(h.illumination, 1000, true) && texte(h.noteLoi, 4000, true) && collection(h.jalons, 100)
            && collection(h.attestations, 200) && collection(h.projets, 200) && collection(h.publications, 1000), 'Dossier du Héros invalide.');
        h.jalons.forEach(validerJalon); h.projets.forEach(validerProjet);
        for (const a of h.attestations) exiger(champs(a, ['id', 'talent', 'niveau', 'reference']) && ['artisanat', 'ingenierie'].includes(a.talent)
            && niveauExceptionnel(a.niveau) && texte(a.reference, 1000), 'Attestation de Destin invalide.');
        for (const p of h.publications) exiger(champs(p, ['id', 'genre', 'sourceId', 'sourceVersion', 'titre', 'texte', 'reference', 'active', 'sequence'])
            && ['jalon', 'projet'].includes(p.genre) && idValide(p.sourceId) && entier(p.sourceVersion, 1)
            && (p.genre === 'jalon' ? h.jalons : h.projets).some(s => s.id === p.sourceId && s.version >= p.sourceVersion)
            && texte(p.titre, 160) && texte(p.texte, 16000, true) && texte(p.reference, 300)
            && typeof p.active === 'boolean' && entier(p.sequence, 1, e.sequence), 'Révélation invalide.');
    }
    for (const o of e.operations) {
        const h = e.heros.find(h => h.id === o.personnageId), p = h?.projets.find(p => p.id === o.projetId);
        exiger(champs(o, ['id', 'personnageId', 'projetId', 'genre', 'effet', 'mode', 'intermede', 'sequence']) && p
            && ['creation', 'fonction'].includes(o.genre) && modeValide(o.mode) && texte(o.intermede, 300)
            && entier(o.sequence, 1, e.sequence), 'Historique de dépense invalide.'); effetValide(o.effet);
        exiger(o.mode === 'permanent' || h.attestations.some(a => a.id === o.mode.slice(7)), 'Attestation historique absente.');
    }
    for (const h of e.heros) {
        const ops = e.operations.filter(o => o.personnageId === h.id);
        exiger(new Set(ops.filter(o => o.mode !== 'permanent').map(o => o.mode)).size === ops.filter(o => o.mode !== 'permanent').length, 'Attestation déjà dépensée.');
        for (const p of h.projets) {
            const creations = ops.filter(o => o.projetId === p.id && o.genre === 'creation');
            exiger(p.etat === 'brouillon' ? creations.length === 0 && p.fonctions.length === 0 : creations.length === 1, 'Financement du projet incohérent.');
            if (p.etat !== 'brouillon') exiger(cleEffet(creations[0].effet) === cleEffet(p.effet) && creations[0].mode === p.mode);
            exiger(ops.filter(o => o.projetId === p.id && o.genre === 'fonction').length === p.fonctions.length, 'Fonctions non financées.');
        }
    }
    if (e.reflet !== null) { validerReflet(e.reflet); exiger(e.heros.some(h => h.id === e.reflet.personnageId)); }
    if (e.ecriture !== null) {
        const w = e.ecriture;
        exiger(champs(w, ['id', 'personnageId', 'campagneId', 'projetId', 'projetVersion', 'genre', 'effet', 'mode', 'intermede', 'empreinte', 'interrompue'])
            && idValide(w.id) && idValide(w.personnageId) && idValide(w.projetId) && idValide(w.campagneId) && entier(w.projetVersion, 1)
            && ['creation', 'fonction'].includes(w.genre) && modeValide(w.mode) && texte(w.intermede, 300) && typeof w.interrompue === 'boolean'
            && e.reflet?.personnageId === w.personnageId && e.reflet.campagneId === w.campagneId
            && w.empreinte === empreinteReflet(e.reflet) && !e.operations.some(o => o.id === w.id), 'Intention de dépense invalide.');
        const h = e.heros.find(h => h.id === w.personnageId), p = h?.projets.find(p => p.id === w.projetId);
        exiger(p && p.version === w.projetVersion); verifierDepense(e, h, p, w.effet, w.mode, w.genre);
    }
    exiger(Array.isArray(e.journal) && e.journal.length <= 5000 && e.journal.every((j, i) => champs(j, ['sequence', 'texte'])
        && entier(j.sequence, 1, e.sequence) && (!i || e.journal[i - 1].sequence < j.sequence) && texte(j.texte, 2000)), 'Journal invalide.');
    exiger(JSON.stringify(e).length <= 8 * 1024 * 1024, 'Préparation trop volumineuse ; état précédent conservé.');
}
function verifierDepense(e, h, p, effet, mode, genre) {
    exiger(h.illumination.trim(), 'Attester une illumination antérieure ayant rapporté de la Progression.');
    exiger(e.reflet?.personnageId === h.id, 'Relire la fiche de ce Héros au poste MJ.'); apercuDepense(e.reflet);
    effetValide(effet);
    exiger(effetPour(effet.id).genre === p.genre && (genre === 'creation' ? p.etat === 'brouillon' && cleEffet(effet) === cleEffet(p.effet)
        : p.genre === 'prodige' && p.etat === 'realise'), 'Projet non disponible pour cette dépense.');
    exiger(modeValide(mode)); const talent = p.genre === 'merveille' ? 'artisanat' : 'ingenierie';
    if (mode === 'permanent') exiger(niveauExceptionnel(e.reflet[talent]), 'Talent permanent de niveau 6 ou 7 requis.');
    else {
        const a = h.attestations.find(a => a.id === mode.slice(7));
        exiger(a?.talent === talent && niveauExceptionnel(a.niveau) && !e.operations.some(o => o.personnageId === h.id && o.mode === mode), 'Attestation absente, inadaptée ou déjà utilisée.');
    }
    exiger(!e.operations.some(o => o.personnageId === h.id && cleEffet(o.effet) === cleEffet(effet)), 'Effet déjà créé par ce Héros ; arbitrer la distinction avec la Loi.');
}
const noter = (e, t) => { e.sequence++; e.journal.push({ sequence: e.sequence, texte: t }); };
export function migrerEtat(e, version) { exiger(version === 1, 'Version d’Éveil non prise en charge.'); return arreterEffets(e); }
export function appliquerCommande(etat, commande, lecteur, contexte = { personnages: [] }) {
    validerEtat(etat); exiger(lecteur?.role === 'mj', 'La Loi seule commande ce module.');
    exiger(champs(commande, ['id', 'charge']) && texte(commande.id, 80));
    const e = copier(etat), c = commande.charge;
    exiger(!e.ecriture, 'Confirmer ou annuler la dépense en attente au poste MJ.');
    if (commande.id === 'reflet') { validerReflet(c); exiger(e.heros.some(h => h.id === c.personnageId)); e.reflet = copier(c); validerEtat(e); return e; }
    const id = c?.personnageId;
    exiger(idValide(id) && contexte.personnages.some(p => p.id === id), 'Héros absent de cette campagne.');
    let h = e.heros.find(h => h.id === id);
    if (commande.id === 'heros') {
        exiger(champs(c, ['personnageId', 'illumination', 'noteLoi', 'versionAttendue']) && c.versionAttendue === (h?.version ?? 0)
            && texte(c.illumination, 1000, true) && texte(c.noteLoi, 4000, true), 'Le dossier a changé ; relire avant de l’enregistrer.');
        exiger(!h?.illumination.trim() || c.illumination.trim(), 'Conserver l’attestation de l’illumination passée.');
        if (!h) { h = { id, version: 0, illumination: '', noteLoi: '', jalons: [], attestations: [], projets: [], publications: [] }; e.heros.push(h); }
        h.illumination = c.illumination; h.noteLoi = c.noteLoi;
    } else {
        exiger(h, 'Créer le dossier du Héros.');
        switch (commande.id) {
            case 'jalon': {
                exiger(champs(c, ['personnageId', 'jalon', 'versionAttendue'])); const j = c.jalon, ancien = h.jalons.find(jj => jj.id === j?.id);
                exiger(c.versionAttendue === (ancien?.version ?? 0), 'Le jalon a changé ; relire avant de l’enregistrer.');
                exiger(champs(j, ['id', 'titre', 'texte', 'noteLoi'])); const nouveau = { ...j, version: (ancien?.version ?? 0) + 1 }; validerJalon(nouveau);
                if (ancien) h.jalons[h.jalons.indexOf(ancien)] = copier(nouveau); else h.jalons.push(copier(nouveau)); break;
            }
            case 'attestation':
                exiger(champs(c, ['personnageId', 'attestation']) && !h.attestations.some(a => a.id === c.attestation?.id), 'Attestation immuable ou identifiant déjà utilisé.');
                h.attestations.push(copier(c.attestation)); break;
            case 'projet': {
                exiger(champs(c, ['personnageId', 'projet', 'versionAttendue'])); const p = c.projet, ancien = h.projets.find(x => x.id === p?.id);
                exiger(c.versionAttendue === (ancien?.version ?? 0), 'Le projet a changé ; relire avant de l’enregistrer.');
                exiger(!ancien || ancien.etat === 'brouillon', 'Conserver la création financée et son historique.');
                exiger(champs(p, ['id', 'genre', 'titre', 'description', 'noteLoi', 'effet', 'intermede', 'mode']));
                const nouveau = { ...p, version: (ancien?.version ?? 0) + 1, etat: 'brouillon', fonctions: [] }; validerProjet(nouveau);
                if (ancien) h.projets[h.projets.indexOf(ancien)] = copier(nouveau); else h.projets.push(copier(nouveau)); break;
            }
            case 'preparer-depense': {
                exiger(champs(c, ['personnageId', 'transactionId', 'projetId', 'projetVersion', 'fonction', 'mode', 'intermede']) && idValide(c.transactionId)
                    && !e.operations.some(o => o.id === c.transactionId), 'Confirmation déjà utilisée ou invalide.');
                const p = h.projets.find(p => p.id === c.projetId); exiger(p && p.version === c.projetVersion, 'Le projet a changé.');
                const genre = c.fonction === null ? 'creation' : 'fonction', effet = c.fonction ?? p.effet;
                exiger(texte(c.intermede, 300) && (genre !== 'creation' || c.mode === p.mode)); verifierDepense(e, h, p, effet, c.mode, genre);
                e.ecriture = { id: c.transactionId, personnageId: id, campagneId: e.reflet.campagneId, projetId: p.id, projetVersion: p.version,
                    genre, effet: copier(effet), mode: c.mode, intermede: c.intermede, empreinte: empreinteReflet(e.reflet), interrompue: false };
                validerEtat(e); return e;
            }
            case 'realiser': {
                exiger(champs(c, ['personnageId', 'projetId', 'projetVersion', 'intermede']) && texte(c.intermede, 300));
                const p = h.projets.find(p => p.id === c.projetId);
                exiger(p && (p.etat === 'reserve' || p.etat === 'realise' && p.fonctions.some(f => !f.realisee)) && p.version === c.projetVersion, 'Un projet financé et courant est requis.');
                p.etat = 'realise'; p.fonctions.forEach(f => { f.realisee = true; }); p.version++; noter(e, `Intermède joué : ${c.intermede} ; ${p.titre} réalisé.`); break;
            }
            case 'reveler': {
                exiger(champs(c, ['personnageId', 'id', 'genre', 'sourceId', 'sourceVersion']) && idValide(c.id)
                    && !h.publications.some(p => p.id === c.id) && ['jalon', 'projet'].includes(c.genre), 'Révélation invalide.');
                const s = (c.genre === 'jalon' ? h.jalons : h.projets).find(p => p.id === c.sourceId);
                exiger(s && s.version === c.sourceVersion && (c.genre !== 'projet' || s.etat === 'realise'), 'Version absente ou création non réalisée.');
                const contenu = c.genre === 'jalon' ? s.texte : [s.description, ...[s.effet, ...s.fonctions.filter(f => f.realisee)].map(f => `${effetPour(f.id).nom} : ${f.distinction}. ${effetPour(f.id).effet}`)].join('\n\n');
                noter(e, 'Copie transmise au Héros.'); h.publications.push({ id: c.id, genre: c.genre, sourceId: s.id, sourceVersion: s.version,
                    titre: s.titre, texte: contenu, reference: c.genre === 'jalon' ? 'Révélation de la Loi' : 'Livre de base · p. 206–207', active: true, sequence: e.sequence }); break;
            }
            case 'retirer': {
                exiger(champs(c, ['personnageId', 'id'])); const p = h.publications.find(p => p.id === c.id);
                exiger(p, 'Copie inconnue.'); p.active = false; break;
            }
            default: throw new Error('Commande d’Éveil inconnue.');
        }
    }
    h.version++; noter(e, `Dossier ${id} : ${commande.id}.`); validerEtat(e); return e;
}
export function terminerEcriture(etat, personnageId, transactionId, appliquee, sortieForcee, detail) {
    validerEtat(etat); const e = copier(etat), w = e.ecriture;
    exiger(w && w.id === transactionId && w.personnageId === personnageId && typeof appliquee === 'boolean' && sortieForcee === false && texte(detail, 300), 'Acquittement d’Éveil invalide.');
    const h = e.heros.find(h => h.id === personnageId), p = h.projets.find(p => p.id === w.projetId);
    if (appliquee) {
        if (w.genre === 'creation') p.etat = 'reserve'; else p.fonctions.push({ ...copier(w.effet), realisee: false });
        p.version++; h.version++; noter(e, `Dépense confirmée, 2 Progression : ${p.titre}.`);
        e.operations.push({ id: w.id, personnageId, projetId: p.id, genre: w.genre, effet: copier(w.effet), mode: w.mode, intermede: w.intermede, sequence: e.sequence });
    } else noter(e, `Dépense annulée sans reçu : ${p.titre}.`);
    e.ecriture = null; e.reflet = null; validerEtat(e); return e;
}
export function arreterEffets(etat) { validerEtat(etat); const e = copier(etat); if (e.ecriture) e.ecriture.interrompue = true; return e; }
export function vuePour(etat, lecteur, contexte = { personnages: [] }) {
    validerEtat(etat);
    if (lecteur?.role === 'mj') return { ...copier(etat), role: 'mj', personnages: copier(contexte.personnages) };
    exiger(lecteur?.role === 'joueur' && idValide(lecteur.personnageId), 'Lecteur d’Éveil invalide.');
    const h = etat.heros.find(h => h.id === lecteur.personnageId);
    return { role: 'joueur', documents: (h?.publications ?? []).filter(p => p.active).map(p => ({ id: p.id, genre: p.genre,
        titre: p.titre, texte: p.texte, reference: p.reference, version: p.sourceVersion })) };
}
