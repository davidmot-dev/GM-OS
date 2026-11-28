/** NOC, 28/11/2026, demande de David : commencer les modules externes.
 * Livre de base français p. 58, 289–290, PDF + 2. Pas de jet pour inventer un effet absent du livre.
 * Le coût en niveaux et le nombre d'effets utilisés sont distincts (sans surveillance : 2, un effet).
 */
export const QUART = 7;
export const CYCLE = 49;
export const MOIS = 686;
export const TYPES = Object.freeze({
    port: 'Autorisation de port', acces: 'Autorisation d’accès', sortie: 'Autorisation de sortie',
    'requisition-biens': 'Réquisition de fonds ou d’objet', 'requisition-expert': 'Réquisition d’expert',
    'requisition-escorte': 'Réquisition d’escorte', mandat: 'Mandat d’investigation', signalement: 'Fiche de signalement',
});
export const EFFETS = Object.freeze({
    rang: { libelle: 'Outrepasser son Rang', cout: 2 },
    duree: { libelle: 'Cycle supplémentaire', cout: 1 },
    beneficiaire: { libelle: 'Bénéficiaire supplémentaire', cout: 1 },
    limite: { libelle: 'Limité +1', cout: 1, types: ['port'] },
    circulation: { libelle: 'Circulation non limitée à un secteur', cout: 1, types: ['acces'], unique: true },
    surveillance: { libelle: 'Circulation sans surveillance', cout: 2, types: ['acces'], unique: true },
    examens: { libelle: 'Dispense des examens de sortie', cout: 1, types: ['sortie'], unique: true },
    autorite: { libelle: 'Autorité +1', cout: 2, types: ['mandat'] },
    citoyen: { libelle: 'Citoyen supplémentaire', cout: 1, types: ['mandat'] },
    statut: { libelle: 'Domaine Statut +1 à la confrontation', cout: 1, types: ['signalement'] },
    rapide: { libelle: 'Procédure en un quart', cout: 1, types: ['signalement'], unique: true },
});
export const estObjet = v => !!v && typeof v === 'object' && !Array.isArray(v)
    && [Object.prototype, null].includes(Object.getPrototypeOf(v));
export const identifiant = v => typeof v === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(v)
    && !['prototype', '__proto__', 'constructor'].includes(v);
export const entier = (v, min, max) => Number.isSafeInteger(v) && v >= min && v <= max;
const exiger = (v, message) => { if (!v) throw new Error(message); };
const texte = (v, max) => typeof v === 'string' && v.length <= max;
export const seulement = (v, cles) => estObjet(v) && Object.keys(v).every(k => cles.includes(k));

export function validerFormulaire(f) {
    exiger(seulement(f, ['id', 'reference', 'type', 'demandeur', 'beneficiaires', 'objet', 'motif', 'noteLoi', 'parametres', 'effets']), 'Formulaire invalide.');
    exiger(identifiant(f.id) && texte(f.reference, 80) && Object.hasOwn(TYPES, f.type), 'Identité de formulaire invalide.');
    exiger(seulement(f.demandeur, ['id', 'nom', 'rang', 'bureau']) && identifiant(f.demandeur.id)
        && texte(f.demandeur.nom, 160) && entier(f.demandeur.rang, -1, 7) && entier(f.demandeur.bureau, -1, 7), 'Demandeur invalide.');
    exiger(Array.isArray(f.beneficiaires) && f.beneficiaires.length <= 30
        && f.beneficiaires.every(b => seulement(b, ['id', 'nom']) && identifiant(b.id) && texte(b.nom, 160)), 'Bénéficiaires invalides.');
    exiger(texte(f.objet, 1000) && texte(f.motif, 2000) && texte(f.noteLoi, 4000), 'Texte du dossier invalide.');
    exiger(seulement(f.parametres, ['zone', 'sortie', 'dureeSortie', 'bien', 'talent', 'cible', 'rangCible']), 'Paramètres invalides.');
    const p = f.parametres;
    exiger((p.zone === undefined || entier(p.zone, 1, 4))
        && (p.sortie === undefined || ['quarantaine', 'bloc'].includes(p.sortie))
        && (p.dureeSortie === undefined || ['cycle', 'mois', 'illimitee'].includes(p.dureeSortie))
        && (p.bien === undefined || ['objet', 'fonds'].includes(p.bien))
        && (p.talent === undefined || texte(p.talent, 160)) && (p.cible === undefined || texte(p.cible, 160))
        && (p.rangCible === undefined || entier(p.rangCible, -1, 7)), 'Valeur de paramètre invalide.');
    exiger(Array.isArray(f.effets) && f.effets.length <= Object.keys(EFFETS).length, 'Effets invalides.');
    const vus = new Set();
    for (const e of f.effets) {
        exiger(seulement(e, ['id', 'quantite']) && Object.hasOwn(EFFETS, e.id) && !vus.has(e.id)
            && entier(e.quantite, 1, 20), 'Effet invalide ou répété.');
        const regle = EFFETS[e.id];
        exiger((!regle.types || regle.types.includes(f.type)) && (!regle.unique || e.quantite === 1), 'Effet incompatible avec ce formulaire.');
        vus.add(e.id);
    }
}

export function evaluerFormulaire(f) {
    validerFormulaire(f);
    const n = id => f.effets.find(e => e.id === id)?.quantite ?? 0;
    const blocages = [], droits = [], suites = [];
    const p = f.parametres, rang = f.demandeur.rang;
    const budget = Math.max(0, f.demandeur.bureau);
    const cout = f.effets.reduce((s, e) => s + EFFETS[e.id].cout * e.quantite, 0);
    const effetsUtilises = f.effets.reduce((s, e) => s + e.quantite, 0);
    let rangRequis = 0;
    let validite = CYCLE * (1 + n('duree'));
    let examens = 0;
    const capaciteBeneficiaires = 2 + n('beneficiaire');
    if (!f.reference.trim() || !f.demandeur.nom.trim()) blocages.push('Préciser la référence et le demandeur.');
    if (!f.motif.trim()) blocages.push('Préciser le motif.');
    if (!f.beneficiaires.length || f.beneficiaires.some(b => !b.nom.trim())) blocages.push('Désigner au moins un bénéficiaire nommé.');
    if (new Set(f.beneficiaires.map(b => b.id)).size !== f.beneficiaires.length) blocages.push('Un bénéficiaire est désigné plusieurs fois.');
    if (f.beneficiaires.length > capaciteBeneficiaires) blocages.push('Le nombre de bénéficiaires dépasse la capacité du formulaire.');
    if (cout > budget) blocages.push('Les effets dépassent le budget de Bureau.');
    switch (f.type) {
        case 'port':
            if (!f.objet.trim()) blocages.push('Désigner l’objet autorisé.');
            droits.push(`Port de ${f.objet || 'l’objet désigné'} : Limité ${rang + n('limite')}.`);
            break;
        case 'acces':
            rangRequis = p.zone ?? 1;
            if (!f.objet.trim()) blocages.push('Préciser la zone d’accès.');
            droits.push(`Accès à ${f.objet || 'la zone désignée'}.`, n('circulation') ? 'Circulation non limitée à un secteur.' : 'Circulation limitée aux secteurs désignés.',
                n('surveillance') ? 'Circulation sans surveillance.' : 'Sous la supervision de trois membres du personnel ou gardes.');
            break;
        case 'sortie':
            rangRequis = (p.sortie === 'bloc' ? 4 : 3) + (p.dureeSortie === 'mois' ? 1 : p.dureeSortie === 'illimitee' ? 2 : 0);
            examens = n('examens') ? 0 : CYCLE;
            validite = p.dureeSortie === 'illimitee' ? null : p.dureeSortie === 'mois' ? MOIS + CYCLE * n('duree') : validite;
            if (validite === null && n('duree')) blocages.push('Une sortie sans limite ne reçoit pas de cycles supplémentaires.');
            droits.push(`Sortie ${p.sortie === 'bloc' ? 'du Bloc' : 'de quarantaine'}.`, examens ? 'Examens sanitaires : un cycle avant sortie.' : 'Dispense des examens sanitaires.');
            break;
        case 'requisition-biens':
            if (!f.objet.trim()) blocages.push('Préciser l’objet ou le capital requis.');
            droits.push(p.bien === 'fonds' ? `Capital emprunté : valeur ${rang + 1}.` : `Objet : valeur maximale ${rang}.`);
            suites.push('À l’échéance, la Loi vérifie la restitution ; une séquelle de Traque par tranche de deux niveaux de valeur perdue (p. 290).');
            break;
        case 'requisition-expert':
            if (!p.talent?.trim()) blocages.push('Nommer le Talent de l’expert.');
            droits.push(`Expert : ${p.talent || 'Talent à préciser'} ${rang + 1}.`);
            suites.push('Comportement suspect constaté par l’expert : la Loi attribue au moins une séquelle de Traque à chaque bénéficiaire (p. 290).');
            break;
        case 'requisition-escorte':
            if (rang < 1) blocages.push('Le Rang ne fournit aucun Garde Noir.');
            droits.push(`${Math.max(0, rang)} Garde${rang > 1 ? 's' : ''} Noir${rang > 1 ? 's' : ''}.`);
            suites.push('Les Gardes réagissent aux comportements suspects ; conséquences à la Loi, au moins une séquelle de Traque par bénéficiaire (p. 290).');
            break;
        case 'mandat': {
            if (!f.objet.trim()) blocages.push('Préciser le sujet et le secteur de l’investigation.');
            const autorite = rang + n('autorite'), citoyens = 1 + n('citoyen');
            droits.push(`Autorité ${autorite} ; ${citoyens} citoyen${citoyens > 1 ? 's' : ''} autorisé${citoyens > 1 ? 's' : ''}.`,
                `Interroger : Rang inférieur à ${autorite}. Fouiller : Rang au plus ${autorite - 2}.`);
            break;
        }
        case 'signalement':
            if (!p.cible?.trim() || p.rangCible === undefined) blocages.push('Préciser la cible et son Rang.');
            if (p.rangCible !== undefined && p.rangCible >= rang) blocages.push('La cible doit avoir un Rang inférieur à celui du demandeur.');
            droits.push(`Signalement de ${p.cible || 'la cible désignée'} ; procédure non anonyme.`, `Confrontation de Rangs : Domaine Statut +${n('statut')}.`);
            suites.push('Façade passive du demandeur −1 pour le reste de l’aventure ; application manuelle par la Loi.',
                'À l’échéance : confrontation des Rangs, puis nuisances selon la marge (p. 290).');
            break;
        default: throw new Error('Type de document inconnu.');
    }
    const rangDisponible = rang + n('rang');
    if (rangDisponible < rangRequis) blocages.push(`Rang requis ${rangRequis}, Rang disponible ${rangDisponible}.`);
    return { budget, cout, effetsUtilises, rangRequis, rangDisponible, capaciteBeneficiaires,
        demarches: 3 + 2 * effetsUtilises, examens, delai: 3 + 2 * effetsUtilises + examens,
        validite, delaiProcedure: f.type === 'signalement' ? n('rapide') ? QUART : CYCLE : null,
        quota: Math.max(0, rang), droits, suites, blocages };
}
