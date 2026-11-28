/**
 * **Vaisseau et sauts — Traveller** (TRV-M1) — 27/11/2026, Claude Code, à la demande de David
 * (« commence TRV-M1 » ; décisions du 27/11 : « Saut + carburant + maintenance », « Module du
 * jeu », « Effet saisi », « Calcule et note »). Spécification
 * `documentation/Planning/2026-11-27-traveller-vaisseau-et-sauts.md`. Livre de règles v2.2,
 * chapitre « Opérations des vaisseaux spatiaux », pages imprimées (PDF = imprimée + 1).
 *
 * Ce que la table partage : le vaisseau de l'équipage (un des 21 vaisseaux communs, p. 186-220,
 * ou le sien), ses postes, son carburant ; la préparation et le déroulé d'un saut (p. 153-154) ;
 * le ravitaillement (p. 152-153) ; la période de maintenance et ses coûts (p. 149-150).
 *
 * Les deux tests du saut se lancent au panneau de jet ou sur la tablette du joueur : le meneur
 * saisit l'Effet obtenu, le module en tire la suite (chaîne de tâches, p. 63). Les dés propres au
 * module (durée du saut, saut dysfonctionnel, Maintenance défaillante) se lancent au poste du
 * meneur ; un essai peut les fixer (`charge.des`).
 *
 * **Commerce et exploitation** (TRV-M2, 28/11/2026, décisions de David : « Même module », « Débit
 * automatique ») : la caisse du bord, les mondes, l'escale et l'amarrage, les passagers, le fret, le
 * courrier et le commerce spéculatif vivent dans ce même état (version 2), pour qu'une dépense ne soit
 * débitée qu'une fois. Les tables sont dans `commerce.mjs`.
 */
import { VAISSEAUX } from './vaisseaux.mjs';
import * as K from './commerce.mjs';
import * as C from './combat.mjs';
import * as A from './mondes.mjs';
import * as F from './flottes.mjs';

const copier = v => JSON.parse(JSON.stringify(v));
const exiger = (condition, message = 'Données du vaisseau invalides.') => { if (!condition) throw new Error(message); };
const objet = v => v !== null && typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const entier = (v, min, max) => Number.isSafeInteger(v) && v >= min && v <= max;
const reel = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const texte = (v, max = 80) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const ident = v => typeof v === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(v);
const d6 = () => 1 + Math.floor(Math.random() * 6);
const arrondi = n => Math.round(n * 10) / 10;

function forme(valeur, requis, facultatifs = []) {
  exiger(objet(valeur) && requis.every(c => Object.hasOwn(valeur, c)) && Object.keys(valeur).every(c => requis.includes(c) || facultatifs.includes(c)));
}

// ——— Les tables du livre ———

/** Les 21 vaisseaux communs (p. 186-220), relevés dans `vaisseaux.json`. */
export const VAISSEAUX_DU_LIVRE = VAISSEAUX;

/** Salaires par période de maintenance (p. 150). Un poste hors de cette liste n'a pas de salaire du livre. */
export const SALAIRES = { Pilote: 6000, Astrogateur: 5000, Ingénieur: 4000, Médecin: 3000, Intendant: 2000, Artilleur: 1000, Marine: 1000 };
export const ROLES = ['Pilote', 'Astrogateur', 'Ingénieur', 'Intendant', 'Médecin', 'Artilleur', 'Marine', 'Capitaine', 'Autre'];

/** Le MD que l'Astrogation donne à l'Ingénieur (table des Chaînes de tâches, p. 63). */
export function mdDeLaChaine(effet) {
  if (effet <= -6) return -3;
  if (effet <= -2) return -2;
  if (effet === -1) return -1;
  if (effet === 0) return 1;
  if (effet <= 5) return 2;
  return 3;
}

/** Table de la Maintenance défaillante (p. 150), sur 2D. */
export function maintenanceDefaillante(total) {
  if (total <= 4) return 'carburant';
  if (total <= 7) return 'propulseur';
  if (total <= 9) return 'armes';
  return 'generateur';
}

// ——— Validation ———

function validerPoste(p) {
  forme(p, ['id', 'role', 'nom', 'salarie'], ['personnageId']);
  exiger(ident(p.id) && ROLES.includes(p.role) && texte(p.nom) && typeof p.salarie === 'boolean'
    && (p.personnageId === undefined || texte(p.personnageId, 120)));
}
const CHAMPS_V1_DU_VAISSEAU = ['nom', 'modele', 'type', 'tonnage', 'coque', 'coqueMax', 'blindage', 'saut', 'poussee', 'pousseeMax', 'energie', 'energieMax',
  'carburant', 'carburantNonRaffine', 'carburantMax', 'cabines', 'cryocapsules', 'cryoOccupees', 'passagers', 'cargaison',
  'achatMCr', 'maintenanceCr', 'pretCr', 'propulseurSHorsService', 'postes'];
/** Les armes montées (TRV-M3) : une monture de la table p. 163-164 et ses armes, leur état, ses missiles et son sable. */
function validerMontures(armes, version = 5) {
  exiger(Array.isArray(armes) && armes.length <= 60);
  for (const m of armes) {
    // Une migration depuis la version 2 pose déjà des montures neuves (munition, facteur) : tolérées avant la version 5.
    forme(m, version >= 5 ? ['id', 'monture', 'armes', 'etats', 'munitions', 'sable', 'munition', 'facteur'] : ['id', 'monture', 'armes', 'etats', 'munitions', 'sable'], version >= 5 ? [] : ['munition', 'facteur']);
    const def = C.MONTURES[m.monture];
    exiger(ident(m.id) && def && Array.isArray(m.armes) && m.armes.length <= def.places && m.armes.every(a => (version >= 5 ? C.armePermise(m.monture, a) : Object.hasOwn(C.ARMES, a)))
      && Array.isArray(m.etats) && m.etats.length === m.armes.length && m.etats.every(e => ['ok', 'md-1', 'desactivee', 'detruite'].includes(e))
      && entier(m.munitions, 0, 1440) && entier(m.sable, 0, C.SABLE_PAR_TOURELLE));
    if (version >= 5) exiger((m.munition === null || Object.hasOwn(C.MUNITIONS, m.munition)) && entier(m.facteur, 1, 40));
  }
  exiger(new Set(armes.map(m => m.id)).size === armes.length);
}
function validerCritiques(k) {
  exiger(objet(k) && Object.keys(k).every(l => Object.hasOwn(C.NOM_DES_LOCALISATIONS, l)));
  for (const c of Object.values(k)) {
    forme(c, ['severite', 'reparee', 'rounds', 'retablir']);
    exiger(entier(c.severite, 1, 6) && typeof c.reparee === 'boolean' && entier(c.rounds, 0, 100));
    forme(c.retablir, ['poussee', 'energie', 'propulseurS', 'armes']);
    exiger(entier(c.retablir.poussee, 0, 20) && entier(c.retablir.energie, 0, 1_000_000) && typeof c.retablir.propulseurS === 'boolean'
      && Array.isArray(c.retablir.armes) && c.retablir.armes.length <= 60);
  }
}
function validerVaisseau(v, version = 5) {
  forme(v, version >= 3 ? [...CHAMPS_V1_DU_VAISSEAU, 'nt', 'armes', 'critiques'] : CHAMPS_V1_DU_VAISSEAU);
  if (version >= 3) { exiger(entier(v.nt, 0, 33)); validerMontures(v.armes, version); validerCritiques(v.critiques); }
  exiger(texte(v.nom) && (v.modele === null || ident(v.modele)) && (v.type === null || texte(v.type, 8))
    && entier(v.tonnage, 1, 1_000_000) && entier(v.coqueMax, 1, 1_000_000) && entier(v.coque, 0, v.coqueMax) && entier(v.blindage, 0, 100)
    && entier(v.saut, 0, 9) && entier(v.pousseeMax, 0, 20) && entier(v.poussee, 0, v.pousseeMax)
    && entier(v.energieMax, 0, 1_000_000) && entier(v.energie, 0, v.energieMax)
    && reel(v.carburantMax, 0, 1_000_000) && reel(v.carburant, 0, v.carburantMax) && reel(v.carburantNonRaffine, 0, v.carburant)
    && entier(v.cabines, 0, 10_000) && entier(v.cryocapsules, 0, 10_000) && entier(v.cryoOccupees, 0, v.cryocapsules) && entier(v.passagers, 0, 10_000)
    && reel(v.cargaison, 0, 1_000_000) && reel(v.achatMCr, 0, 1_000_000) && entier(v.maintenanceCr, 0, 1e9) && entier(v.pretCr, 0, 1e10)
    && typeof v.propulseurSHorsService === 'boolean' && Array.isArray(v.postes) && v.postes.length <= 64);
  v.postes.forEach(validerPoste);
  exiger(new Set(v.postes.map(p => p.id)).size === v.postes.length);
}
function validerSaut(s) {
  forme(s, ['parsecs', 'nonRaffine', 'dansLes100', 'obscuration', 'etape', 'essais'], ['mdChaine', 'effetAstrogation', 'effetIngenieur', 'heures', 'issue']);
  exiger(entier(s.parsecs, 1, 9) && ['nonRaffine', 'dansLes100', 'obscuration'].every(c => typeof s[c] === 'boolean')
    && ['astrogation', 'ingenieur', 'en-saut'].includes(s.etape) && entier(s.essais, 0, 99)
    && (s.mdChaine === undefined || entier(s.mdChaine, -3, 3)) && (s.heures === undefined || entier(s.heures, 1, 10_000))
    && (s.issue === undefined || texte(s.issue, 300)));
}
function validerPeriode(p) {
  forme(p, ['numero', 'statut', 'couts', 'total'], ['incident']);
  exiger(entier(p.numero, 1, 100_000) && ['payee', 'omise'].includes(p.statut) && entier(p.total, 0, 1e11) && (p.incident === undefined || texte(p.incident, 300)));
  forme(p.couts, ['pret', 'supportDeVie', 'carburant', 'maintenance', 'salaires']);
  exiger(Object.values(p.couts).every(c => entier(c, 0, 1e11)));
}
const CLES_V1 = ['version', 'system', 'revision', 'vaisseau', 'saut', 'periodes', 'maintenanceOmise', 'carburantAchete', 'journal'];
function validerSocle(etat, version) {
  forme(etat, version === 1 ? CLES_V1 : version === 2 ? [...CLES_V1, 'commerce'] : version === 3 ? [...CLES_V1, 'commerce', 'combat'] : version === 4 ? [...CLES_V1, 'commerce', 'combat', 'atlas'] : [...CLES_V1, 'commerce', 'combat', 'atlas', 'flotte']);
  exiger(etat.version === version && etat.system === 'traveller' && entier(etat.revision, 0, Number.MAX_SAFE_INTEGER)
    && entier(etat.maintenanceOmise, 0, 1000) && entier(etat.carburantAchete, 0, 1e11));
  if (etat.vaisseau !== null) validerVaisseau(etat.vaisseau, version);
  if (etat.saut !== null) { exiger(etat.vaisseau !== null); validerSaut(etat.saut); }
  exiger(Array.isArray(etat.periodes) && etat.periodes.length <= 120); etat.periodes.forEach(validerPeriode);
  exiger(Array.isArray(etat.journal) && etat.journal.length <= 200 && etat.journal.every(l => typeof l === 'string' && l.length <= 400));
}
export function validerEtat(etat) {
  validerSocle(etat, 5);
  validerCommerce(etat.commerce, 4);
  if (etat.combat !== null) { exiger(etat.vaisseau !== null); validerCombat(etat.combat); }
  validerAtlas(etat.atlas, etat.commerce.mondes);
  if (etat.flotte !== null) F.validerFlotte(etat.flotte);
}

export function creerCommerce() {
  return { caisse: 0, mouvements: [], mondes: [], mondeActuel: null, destination: null, semainesAmarrage: 0, tentatives: 0,
    offres: offresVides(), aBord: { passagers: [], lots: [], courrier: [], marchandises: [] } };
}
const offresVides = () => ({ passagers: null, lots: [], mdFret: null, courrier: null, fournisseur: null, acheteur: null });
export function creerEtat() {
  return { version: 5, system: 'traveller', revision: 0, vaisseau: null, saut: null, periodes: [], maintenanceOmise: 0, carburantAchete: 0, journal: [],
    commerce: creerCommerce(), combat: null, atlas: creerAtlas(), flotte: null };
}
export const creerAtlas = () => ({ nom: 'Sous-secteur', densite: 'normale', voies: [], proposition: [] });
/** Ce que l'atlas (TRV-M4) ajoute à un monde ; un monde noté au commerce est « choisi par le meneur » et connu. */
const ATLAS_DU_MONDE = () => ({ hex: null, bases: [], geante: false, temperature: null, factions: [], culture: null, provenance: 'meneur', connu: true, notes: '' });
/**
 * Version 1 (TRV-M1, 27/11) → 2 (TRV-M2, 28/11) : la caisse part de zéro. 2 → 3 (TRV-M3, 28/11) : le vaisseau
 * reçoit son NT et les armes de son modèle du livre (aucune pour un vaisseau libre), aucun critique, aucun combat.
 * 3 → 4 (TRV-M4, 28/11) : chaque monde du commerce entre dans l'atlas, sans hexagone, « choisi par le meneur », connu.
 * 4 → 5 (TRV-M5, 28/11) : chaque monture reçoit sa munition (standard) et son facteur (1) ; le combat, ses réactions et
 * ses escadrons ; aucune bataille de flottes.
 */
export function migrerEtat(donnees, versionDonnees) {
  if (versionDonnees === 1) {
    validerSocle(donnees, 1);
    return migrerEtat({ ...copier(donnees), version: 2, commerce: creerCommerce() }, 2);
  }
  if (versionDonnees === 2) {
    validerSocle(donnees, 2); validerCommerce(donnees.commerce);
    const e = { ...copier(donnees), version: 3, combat: null };
    if (e.vaisseau) {
      const m = VAISSEAUX_DU_LIVRE.find(x => x.id === e.vaisseau.modele);
      e.vaisseau = { ...e.vaisseau, nt: m?.nt ?? 12, armes: m ? monturesDuLivre(m) : [], critiques: {} };
    }
    return migrerEtat(e, 3);
  }
  if (versionDonnees === 3) {
    validerSocle(donnees, 3); validerCommerce(donnees.commerce, 3);
    const e = { ...copier(donnees), version: 4, atlas: creerAtlas() };
    e.commerce.mondes = e.commerce.mondes.map(m => ({ ...m, ...ATLAS_DU_MONDE() }));
    return migrerEtat(e, 4);
  }
  if (versionDonnees === 4) {
    validerSocle(donnees, 4); validerCommerce(donnees.commerce, 4); validerAtlas(donnees.atlas, donnees.commerce.mondes);
    if (donnees.vaisseau) validerMontures(donnees.vaisseau.armes, 4);
    const e = { ...copier(donnees), version: 5, flotte: null };
    const montures = n => { n.armes = n.armes.map(m => ({ ...m, munition: m.armes.some(a => C.ARMES[a]?.missile) ? C.munitionParDefaut(m.armes.find(a => C.ARMES[a]?.missile)) : null, facteur: 1 })); };
    if (e.vaisseau) montures(e.vaisseau);
    if (e.combat) {
      Object.assign(e.combat.voyageurs, COTE_V5());
      for (const a of e.combat.adversaires) { montures(a); Object.assign(a, COTE_V5(), { escadron: null }); }
      e.combat.salves = e.combat.salves.map(x => ({ ...x, munition: 'standard', lancement: e.combat.round, famille: 'tourelle' }));
    }
    validerEtat(e);
    return e;
  }
  if (versionDonnees !== 5) throw new Error('Version du module Vaisseau non prise en charge.');
  validerEtat(donnees);
  return copier(donnees);
}

// ——— Validation du commerce (TRV-M2) ———

const CHAMPS_DU_MONDE = ['astroport', 'taille', 'atmosphere', 'hydro', 'population', 'gouvernement', 'loi', 'nt'];
const CHAMPS_ATLAS_DU_MONDE = ['hex', 'bases', 'geante', 'temperature', 'factions', 'culture', 'provenance', 'connu', 'notes'];
function validerMonde(m, version = 4) {
  forme(m, version >= 4 ? ['id', 'nom', 'profil', 'zone', ...CHAMPS_DU_MONDE, 'codes', ...CHAMPS_ATLAS_DU_MONDE] : ['id', 'nom', 'profil', 'zone', ...CHAMPS_DU_MONDE, 'codes']);
  if (version >= 4) {
    exiger((m.hex === null || A.hexValide(m.hex)) && Array.isArray(m.bases) && m.bases.every(b => Object.hasOwn(A.BASES, b)) && new Set(m.bases).size === m.bases.length
      && typeof m.geante === 'boolean' && (m.temperature === null || Object.hasOwn(A.NOM_DES_TEMPERATURES, m.temperature))
      && Array.isArray(m.factions) && m.factions.length <= 6 && (m.culture === null || Object.hasOwn(A.CULTURES, m.culture))
      && ['livre', 'modifie', 'meneur'].includes(m.provenance) && typeof m.connu === 'boolean' && typeof m.notes === 'string' && m.notes.length <= 1000, 'Monde invalide.');
    m.factions.forEach(f => { forme(f, ['gouvernement', 'puissance']); exiger(entier(f.gouvernement, 0, 15) && A.FACTIONS.some(x => x.nom === f.puissance)); });
  }
  exiger(ident(m.id) && texte(m.nom, 60) && typeof m.profil === 'string' && m.profil.length <= 12 && K.ZONES.includes(m.zone)
    && K.CLASSES_D_ASTROPORT.includes(m.astroport) && CHAMPS_DU_MONDE.slice(1).every(c => entier(m[c], 0, 33))
    && Array.isArray(m.codes) && m.codes.every(c => Object.hasOwn(K.CODES_COMMERCIAUX, c)) && new Set(m.codes).size === m.codes.length);
}
const entierSigne = v => entier(v, -1e12, 1e12);
function validerCommerce(k, version = 4) {
  forme(k, ['caisse', 'mouvements', 'mondes', 'mondeActuel', 'destination', 'semainesAmarrage', 'tentatives', 'offres', 'aBord']);
  exiger(entierSigne(k.caisse) && Array.isArray(k.mouvements) && k.mouvements.length <= 200 && entier(k.semainesAmarrage, 0, 10_000) && entier(k.tentatives, 0, 1000));
  k.mouvements.forEach(m => { forme(m, ['montant', 'libelle']); exiger(entierSigne(m.montant) && texte(m.libelle, 160)); });
  exiger(Array.isArray(k.mondes) && k.mondes.length <= 100); k.mondes.forEach(m => validerMonde(m, version));
  exiger(new Set(k.mondes.map(m => m.id)).size === k.mondes.length);
  if (version >= 4) { const hex = k.mondes.map(m => m.hex).filter(Boolean); exiger(new Set(hex).size === hex.length, 'Un seul monde par hexagone.'); }
  const connu = id => k.mondes.some(m => m.id === id);
  exiger(k.mondeActuel === null || connu(k.mondeActuel));
  if (k.destination !== null) { forme(k.destination, ['mondeId', 'parsecs']); exiger(connu(k.destination.mondeId) && entier(k.destination.parsecs, 1, 6)); }
  const o = k.offres;
  forme(o, ['passagers', 'lots', 'mdFret', 'courrier', 'fournisseur', 'acheteur']);
  if (o.passagers !== null) {
    forme(o.passagers, K.CLASSES);
    K.CLASSES.forEach(c => { forme(o.passagers[c], ['md', 'jet', 'nombre']); exiger(entier(o.passagers[c].md, -99, 99) && entier(o.passagers[c].nombre, 0, 60) && Array.isArray(o.passagers[c].jet) && o.passagers[c].jet.length <= 12); });
  }
  exiger(Array.isArray(o.lots) && o.lots.length <= 200 && (o.mdFret === null || entier(o.mdFret, -99, 99)) && (o.courrier === null || entier(o.courrier, 0, 6)));
  o.lots.forEach(l => { forme(l, ['id', 'taille', 'tonnes']); exiger(ident(l.id) && Object.hasOwn(K.TAILLES_DE_LOTS, l.taille) && entier(l.tonnes, 1, 60)); });
  for (const [cle, liste] of [['fournisseur', 'marchandises'], ['acheteur', 'prix']]) {
    const f = o[cle]; if (f === null) continue;
    forme(f, ['type', 'courtier', 'commission', 'traitre', liste], ['exotiques']);
    exiger(Object.hasOwn(K.TYPES_DE_FOURNISSEUR, f.type) && entier(f.courtier, -10, 20) && [0, 10, 20].includes(f.commission) && typeof f.traitre === 'boolean'
      && (f.exotiques === undefined || entier(f.exotiques, 0, 30)) && Array.isArray(f[liste]) && f[liste].length <= 80);
    if (cle === 'fournisseur') f.marchandises.forEach(m => { forme(m, ['d66', 'tonnes', 'pourcent']); exiger(K.marchandise(m.d66) && entier(m.tonnes, 0, 10_000) && entier(m.pourcent, 10, 400)); });
    else f.prix.forEach(m => { forme(m, ['id', 'pourcent']); exiger(ident(m.id) && entier(m.pourcent, 10, 400)); });
  }
  const b = k.aBord;
  forme(b, ['passagers', 'lots', 'courrier', 'marchandises']);
  exiger(['passagers', 'lots', 'courrier', 'marchandises'].every(c => Array.isArray(b[c]) && b[c].length <= 100));
  const dest = d => d === null || connu(d);
  b.passagers.forEach(p => { forme(p, ['id', 'classe', 'nombre', 'prix', 'destination']); exiger(ident(p.id) && K.CLASSES.includes(p.classe) && entier(p.nombre, 1, 1000) && entier(p.prix, 0, 1e9) && dest(p.destination)); });
  b.lots.forEach(l => { forme(l, ['id', 'tonnes', 'prixParTonne', 'destination']); exiger(ident(l.id) && entier(l.tonnes, 1, 10_000) && entier(l.prixParTonne, 0, 1e7) && dest(l.destination)); });
  b.courrier.forEach(c => { forme(c, ['id', 'conteneurs', 'destination']); exiger(ident(c.id) && entier(c.conteneurs, 1, 6) && dest(c.destination)); });
  b.marchandises.forEach(m => { forme(m, ['id', 'd66', 'tonnes', 'prixParTonne', 'origine']); exiger(ident(m.id) && K.marchandise(m.d66) && entier(m.tonnes, 1, 100_000) && entier(m.prixParTonne, 0, 1e9) && dest(m.origine)); });
}
/** Rien ne sonne ni ne clignote : il n'y a pas d'effet à arrêter. */
export function arreterEffets(etat) { validerEtat(etat); return copier(etat); }

// ——— Les règles ———

/** Un vaisseau du livre, prêt pour la table : réservoir plein, coque intacte, prêt sur 40 ans (p. 145). */
export function vaisseauDuLivre(id, nom) {
  const m = VAISSEAUX_DU_LIVRE.find(v => v.id === id);
  exiger(m, 'Ce vaisseau n’est pas dans le livre.');
  return {
    nom: (nom ?? '').trim() || m.nom, modele: m.id, type: m.type, tonnage: m.tonnage, coque: m.coque, coqueMax: m.coque, blindage: m.blindage,
    saut: m.saut, poussee: m.poussee, pousseeMax: m.poussee, energie: m.energie, energieMax: m.energie,
    carburant: m.carburant, carburantNonRaffine: 0, carburantMax: m.carburant, cabines: m.cabines, cryocapsules: m.cryocapsules, cryoOccupees: 0,
    passagers: 0, cargaison: m.cargaison ?? 0, achatMCr: m.achatMCr, maintenanceCr: m.maintenanceCr, pretCr: pretParPeriode(m.achatMCr),
    propulseurSHorsService: false, postes: [], nt: m.nt, armes: monturesDuLivre(m), critiques: {},
  };
}
/** Le prêt : le prix d'achat ÷ 240, à chaque période de maintenance (p. 145). */
export const pretParPeriode = achatMCr => Math.round(achatMCr * 1_000_000 / 240);

/** Le carburant d'un saut : 10 % du tonnage par parsec ; moins d'un parsec compte pour 1 (p. 153). */
export const carburantDuSaut = (tonnage, parsecs) => arrondi(tonnage * 0.1 * Math.max(1, parsecs));

/** L'Énergie du saut (p. 148-149) : systèmes de base 20 % du tonnage (10 % sous l'obscuration-S), Propulseur-S 10 % × Saut. */
export function energieDuSaut(v, obscuration = false) {
  const base = Math.ceil(v.tonnage * (obscuration ? 0.1 : 0.2));
  const propulseurS = Math.ceil(v.tonnage * 0.1 * v.saut);
  return { base, propulseurS, total: base + propulseurS };
}

/** **Ce qui empêche un saut**, dans l'ordre où le meneur le découvre ; `null` s'il peut partir. */
export function refusDuSaut(v, parsecs) {
  if (v.tonnage < 100) return `Un petit vaisseau (${v.tonnage} t) ne peut pas sauter (p. 145).`;
  if (v.saut < 1) return 'Ce vaisseau n’a pas de Propulseur-S.';
  if (v.propulseurSHorsService) return 'Le Propulseur-S est hors service : il faut d’abord le réparer (p. 155).';
  if (parsecs > v.saut) return `Saut ${parsecs} : le Propulseur-S ne va pas au-delà de ${v.saut} parsec${v.saut > 1 ? 's' : ''}.`;
  const besoin = carburantDuSaut(v.tonnage, parsecs);
  if (v.carburant < besoin) return `Il faut ${besoin} t de carburant ; le réservoir en a ${v.carburant} (p. 153).`;
  if (energieDuSaut(v, true).total > v.energie) return `Le générateur ne fournit que ${v.energie} d’Énergie ; même sous l’obscuration-S, le saut en demande ${energieDuSaut(v, true).total} (p. 153).`;
  return null;
}

/** Les MD de l'Ingénieur (Propulseur-S) au moment du saut (p. 153). */
export function mdDeLIngenieur({ mdChaine = 0, maintenanceOmise = 0, nonRaffine = false, dansLes100 = false }) {
  const lignes = [];
  if (mdChaine) lignes.push({ md: mdChaine, raison: 'chaîne de tâches (Astrogation)' });
  if (maintenanceOmise) lignes.push({ md: -maintenanceOmise, raison: `Propulseur-S sans maintenance (${maintenanceOmise} période${maintenanceOmise > 1 ? 's' : ''})` });
  if (nonRaffine) lignes.push({ md: -2, raison: 'carburant non raffiné' });
  if (dansLes100) lignes.push({ md: -4, raison: 'dans la limite des 100 diamètres' });
  return { md: lignes.reduce((t, l) => t + l.md, 0), lignes };
}

/** **Le saut dysfonctionnel** (p. 153-154), selon l'Effet raté de l'Ingénieur. */
export function sautDysfonctionnel(effet, des) {
  if (effet === -1) return `arrivée ${des[0]} jour${des[0] > 1 ? 's' : ''} plus tard que prévu (et, si l’Arbitre le veut, ${des[1]} jour${des[1] > 1 ? 's' : ''} de plus ressentis à bord)`;
  if (effet === -2) return `arrivée à ${des[0] * 100} diamètres du monde visé`;
  return `saut gravement dysfonctionnel : au choix de l’Arbitre — un Arbitre miséricordieux fait arriver le vaisseau à ${des[0] * des[1]} parsecs, dans une direction aléatoire`;
}

/** **Les coûts d'une période de maintenance** (p. 149-150). */
export function coutsDeLaPeriode(v, carburantAchete) {
  const aBord = v.postes.length + v.passagers;
  const couts = {
    pret: v.pretCr,
    supportDeVie: 1000 * v.cabines + 1000 * aBord + 100 * v.cryoOccupees,
    carburant: carburantAchete,
    maintenance: v.maintenanceCr,
    salaires: v.postes.filter(p => p.salarie).reduce((t, p) => t + (SALAIRES[p.role] ?? 0), 0),
  };
  return { couts, total: Object.values(couts).reduce((t, c) => t + c, 0), aBord };
}

// ——— Commerce : la place à bord (TRV-M2) ———

/**
 * **Ce qu'occupent les passagers et les marchandises** (p. 154, 234) : une cabine par poste
 * d'équipage ; une cabine par passager supérieur ou intermédiaire ; deux passagers éco par cabine,
 * sinon 2 t d'espace chacun ; une cryocapsule par passager inférieur. En soute : le fret, 5 t par
 * conteneur de courrier, les marchandises, 1 t de bagages par passager supérieur et 100 kg par
 * intermédiaire.
 */
export function placeABord(v, aBord) {
  const n = c => aBord.passagers.filter(p => p.classe === c).reduce((t, p) => t + p.nombre, 0);
  const sup = n('superieure'), int = n('intermediaire'), eco = n('eco'), inf = n('inferieure');
  const cabinesDesPassagers = Math.max(0, v.cabines - v.postes.length);
  const reste = Math.max(0, cabinesDesPassagers - sup - int);
  const ecoEnCabine = Math.min(eco, 2 * reste), ecoEnSoute = eco - ecoEnCabine;
  const cabinesLibres = cabinesDesPassagers - sup - int - Math.ceil(ecoEnCabine / 2);
  const soute = arrondi(aBord.lots.reduce((t, l) => t + l.tonnes, 0) + 5 * aBord.courrier.reduce((t, c) => t + c.conteneurs, 0)
    + aBord.marchandises.reduce((t, m) => t + m.tonnes, 0) + sup + 0.1 * int + 2 * ecoEnSoute);
  return { superieure: sup, intermediaire: int, eco, inferieure: inf, cabinesLibres, ecoEnSoute, soute, souteLibre: arrondi(v.cargaison - soute),
    cryoLibres: v.cryocapsules - v.cryoOccupees, intendantRequis: Math.ceil(sup / 10) + Math.ceil(int / 100) };
}

// ——— Les commandes du meneur ———

const noter = (etat, ligne) => { etat.journal.push(ligne.slice(0, 400)); if (etat.journal.length > 200) etat.journal.splice(0, etat.journal.length - 200); };
const fmt = n => new Intl.NumberFormat('fr-FR').format(n);
let suivant = 0;
const nouvelId = (prefixe = 'poste') => `${prefixe}-${Date.now().toString(36)}-${(suivant++).toString(36)}`;
const cr = n => `${n < 0 ? '−' : '+'}${fmt(Math.abs(n))} Cr`;
const slug = nom => nom.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'monde';
const mondeDe = (k, id) => k.mondes.find(m => m.id === id);
/** Un mouvement de caisse (décision de David du 28/11 : « Débit automatique ») ; un solde négatif s'affiche, il n'est pas refusé. */
function mouvement(s, montant, libelle) {
  const k = s.commerce;
  k.caisse += montant; k.mouvements.push({ montant, libelle: libelle.slice(0, 160) });
  if (k.mouvements.length > 200) k.mouvements.splice(0, k.mouvements.length - 200);
}
/**
 * Noter un monde depuis son profil (décision du 28/11 : « Profil UWP décodé ») ; chaque valeur reste corrigeable.
 * Un monde déjà dans l'atlas (TRV-M4) garde son hexagone, ses bases et ses notes.
 */
function noterLeMonde(k, entree, atlas = {}) {
  forme(entree, ['nom', 'profil'], ['zone', 'hex', 'bases', 'geante', 'connu', 'notes']);
  exiger(texte(entree.nom, 60), 'Nom du monde invalide.');
  const lu = K.lireLeProfil(entree.profil);
  exiger(lu, `Profil illisible : « ${String(entree.profil).slice(0, 20)} » (par exemple A788899-C, p. 244).`);
  const i = k.mondes.findIndex(m => m.id === slug(entree.nom));
  const avant = i >= 0 ? k.mondes[i] : { ...ATLAS_DU_MONDE(), ...atlas };
  const monde = { ...avant, id: slug(entree.nom), nom: entree.nom.trim(), profil: K.profilDe(lu), zone: entree.zone ?? avant.zone ?? 'verte', ...lu };
  for (const ch of ['hex', 'bases', 'geante', 'connu', 'notes']) if (Object.hasOwn(entree, ch)) monde[ch] = copier(entree[ch]);
  if (i >= 0 && avant.provenance === 'livre') monde.provenance = 'modifie';
  exiger(!monde.hex || !k.mondes.some(m => m.hex === monde.hex && m.id !== monde.id), `L’hexagone ${monde.hex} a déjà un monde.`);
  validerMonde(monde);
  if (i >= 0) k.mondes[i] = monde; else { exiger(k.mondes.length < 100, 'Cent mondes au plus.'); k.mondes.push(monde); }
  return monde;
}
function mondeDeLaCharge(k, c) {
  if (c.monde) return noterLeMonde(k, c.monde);
  const m = mondeDe(k, c.mondeId); exiger(m, 'Monde inconnu.'); return m;
}
const nomDesCodes = m => m.codes.join(' ') || 'aucun code';
function desDeLaCharge(c) {
  const fixes = Array.isArray(c.des) ? c.des.filter(d => entier(d, 1, 6)) : [];
  return () => fixes.length ? fixes.shift() : d6();
}
const CHAMPS_MODIFIABLES = ['nom', 'coque', 'blindage', 'poussee', 'energie', 'carburant', 'carburantNonRaffine', 'carburantMax', 'cabines', 'cryocapsules',
  'cryoOccupees', 'passagers', 'cargaison', 'maintenanceCr', 'pretCr', 'propulseurSHorsService', 'coqueMax', 'pousseeMax', 'energieMax', 'tonnage', 'saut', 'achatMCr', 'nt'];

export function appliquerCommande(etat, commande, lecteur) {
  validerEtat(etat);
  exiger(lecteur?.role === 'mj', 'Commande réservée au meneur.');
  forme(commande, ['id', 'charge']);
  const c = commande.charge ?? {};
  const s = copier(etat);
  const de = desDeLaCharge(c);
  const v = s.vaisseau;
  // TRV-M5 : les gestes de la bataille de flottes passent par une seule commande, « flotte », et son
  // champ `geste` (le contrat des modules borne un manifeste à 64 commandes).
  const flotte = () => {
    if (commande.id !== 'flotte') return false;
    const { geste, ...reste } = c;
    exiger(typeof geste === 'string' && /^[a-z-]{1,40}$/.test(geste), 'Geste de la flotte invalide.');
    return F.commandeDeFlotte(s, `flotte-${geste}`, reste, de, { noter, nouvelId });
  };
  switch (commande.id) {
    case 'choisir-vaisseau': {
      forme(c, [], ['modele', 'vaisseau', 'nom', 'des']);
      const nouveau = c.modele ? vaisseauDuLivre(c.modele, c.nom) : { ...creerVaisseauLibre(), ...(c.vaisseau ?? {}), postes: [] };
      if (v) nouveau.postes = v.postes;
      exiger(!s.combat, 'Terminez d’abord le combat.');
      validerVaisseau(nouveau);
      s.vaisseau = nouveau; s.saut = null;
      noter(s, `Vaisseau : ${nouveau.nom}${nouveau.modele ? ` (${VAISSEAUX_DU_LIVRE.find(m => m.id === nouveau.modele).nom}, p. ${VAISSEAUX_DU_LIVRE.find(m => m.id === nouveau.modele).page})` : ''}, ${nouveau.tonnage} t, Saut ${nouveau.saut}.`);
      break;
    }
    case 'modifier-vaisseau': {
      exiger(v, 'Aucun vaisseau.'); forme(c, [], [...CHAMPS_MODIFIABLES, 'des']);
      const maj = { ...v };
      for (const k of CHAMPS_MODIFIABLES) if (Object.hasOwn(c, k)) maj[k] = c[k];
      if (maj.carburant > maj.carburantMax) maj.carburant = maj.carburantMax;
      if (maj.carburantNonRaffine > maj.carburant) maj.carburantNonRaffine = maj.carburant;
      validerVaisseau(maj); s.vaisseau = maj;
      break;
    }
    case 'poste': {
      exiger(v, 'Aucun vaisseau.'); forme(c, ['poste'], ['des']);
      const entree = { salarie: false, ...c.poste, id: c.poste?.id ?? nouvelId() };
      validerPoste(entree);
      const i = v.postes.findIndex(p => p.id === entree.id);
      if (i >= 0) v.postes[i] = entree; else { exiger(v.postes.length < 64, 'Soixante-quatre postes au plus.'); v.postes.push(entree); }
      break;
    }
    case 'supprimer-poste': exiger(v, 'Aucun vaisseau.'); forme(c, ['posteId']); v.postes = v.postes.filter(p => p.id !== c.posteId); break;
    case 'preparer-saut': {
      exiger(v, 'Aucun vaisseau.'); forme(c, ['parsecs'], ['dansLes100', 'des']);
      exiger(entier(c.parsecs, 1, 9), 'De 1 à 9 parsecs.');
      const refus = refusDuSaut(v, c.parsecs);
      exiger(!refus, refus ?? '');
      s.saut = { parsecs: c.parsecs, nonRaffine: v.carburantNonRaffine > 0, dansLes100: !!c.dansLes100,
        obscuration: energieDuSaut(v).total > v.energie, etape: 'astrogation', essais: 0 };
      noter(s, `Saut ${c.parsecs} préparé : ${carburantDuSaut(v.tonnage, c.parsecs)} t de carburant ; Astrogation Facile (4+), MD −${c.parsecs} (p. 153)${s.saut.obscuration ? ' ; obscuration-S nécessaire' : ''}.`);
      break;
    }
    case 'effet-astrogation': {
      exiger(s.saut?.etape === 'astrogation', 'Pas d’Astrogation en attente.'); forme(c, ['effet'], ['des']);
      exiger(entier(c.effet, -20, 20), 'Effet de −20 à +20.');
      s.saut.essais += 1; s.saut.effetAstrogation = c.effet;
      if (c.effet < 0) { noter(s, `Astrogation ratée (Effet ${c.effet}) : le saut est à replanifier (p. 153).`); break; }
      s.saut.mdChaine = mdDeLaChaine(c.effet); s.saut.etape = 'ingenieur';
      noter(s, `Astrogation réussie (Effet ${c.effet}) : MD ${s.saut.mdChaine >= 0 ? '+' : ''}${s.saut.mdChaine} à l’Ingénieur (chaîne de tâches, p. 63).`);
      break;
    }
    case 'effet-ingenieur': {
      exiger(s.saut?.etape === 'ingenieur', 'Pas de test d’Ingénieur en attente.'); forme(c, ['effet'], ['des']);
      exiger(entier(c.effet, -20, 20), 'Effet de −20 à +20.');
      const besoin = carburantDuSaut(v.tonnage, s.saut.parsecs);
      const nonRaffineBrule = Math.min(v.carburantNonRaffine, besoin);
      v.carburant = arrondi(v.carburant - besoin); v.carburantNonRaffine = arrondi(v.carburantNonRaffine - nonRaffineBrule);
      const desDuree = Array.from({ length: 6 }, de);
      s.saut.heures = 148 + desDuree.reduce((t, x) => t + x, 0);
      s.saut.effetIngenieur = c.effet; s.saut.etape = 'en-saut';
      if (c.effet >= 0) {
        s.saut.issue = `Saut réussi : ${s.saut.heures} heures dans l’Espace-S (148 + 6D : ${desDuree.join(' + ')}, p. 153).`;
      } else {
        s.saut.issue = `Saut dysfonctionnel (Effet ${c.effet}) : ${sautDysfonctionnel(c.effet, [de(), de()])} (p. 153-154).`;
      }
      noter(s, `${s.saut.issue} Carburant : −${besoin} t, reste ${v.carburant} t.`);
      break;
    }
    case 'arrivee': exiger(s.saut?.etape === 'en-saut', 'Aucun saut en cours.'); forme(c, [], ['des']); noter(s, `${v.nom} sort de l’Espace-S.`); s.saut = null; break;
    case 'annuler-saut': forme(c, [], ['des']); if (s.saut) noter(s, 'Saut annulé.'); s.saut = null; break;
    case 'ravitailler': {
      exiger(v, 'Aucun vaisseau.'); forme(c, ['tonnes', 'source'], ['des']);
      exiger(reel(c.tonnes, 0.1, 1_000_000) && ['astroport-raffine', 'astroport-non-raffine', 'ecopage'].includes(c.source), 'Ravitaillement invalide.');
      const tonnes = arrondi(Math.min(c.tonnes, v.carburantMax - v.carburant));
      exiger(tonnes > 0, 'Le réservoir est plein.');
      const nonRaffine = c.source !== 'astroport-raffine';
      const cout = c.source === 'astroport-raffine' ? 500 * tonnes : c.source === 'astroport-non-raffine' ? 100 * tonnes : 0;
      v.carburant = arrondi(v.carburant + tonnes); if (nonRaffine) v.carburantNonRaffine = arrondi(v.carburantNonRaffine + tonnes);
      s.carburantAchete += Math.round(cout);
      noter(s, `Ravitaillement : +${tonnes} t ${nonRaffine ? 'non raffiné' : 'raffiné'}${c.source === 'ecopage' ? ' (écopage, Pilote Difficile 10+, 1D heures, p. 153)' : ` à ${fmt(Math.round(cout))} Cr`} ; réservoir ${v.carburant}/${v.carburantMax} t.`);
      break;
    }
    case 'periode': {
      exiger(v, 'Aucun vaisseau.'); forme(c, ['statut'], ['des']);
      exiger(['payee', 'omise'].includes(c.statut), 'Payée ou omise.');
      const { couts, total } = coutsDeLaPeriode(v, s.carburantAchete);
      const periode = { numero: (s.periodes.at(-1)?.numero ?? 0) + 1, statut: c.statut, couts, total };
      // Maintenance négligée : à chaque période suivante, 2D + périodes omises ; 8+, Maintenance défaillante (p. 150).
      if (s.maintenanceOmise > 0) {
        const jet = [de(), de()]; const t = jet[0] + jet[1] + s.maintenanceOmise;
        if (t >= 8) periode.incident = appliquerLaDefaillance(v, [de(), de()], de);
        else periode.incident = `Maintenance négligée : 2D (${jet.join(' + ')}) + ${s.maintenanceOmise} = ${t}, pas de défaillance (p. 150).`;
      }
      s.maintenanceOmise = c.statut === 'payee' ? 0 : s.maintenanceOmise + 1;
      s.carburantAchete = 0;
      // TRV-M2 (« Débit automatique ») : le carburant acheté est dans la période (p. 150), débité ici une seule
      // fois ; « Omise » débite tout sauf la maintenance, la seule que le livre dise omise. Un nouveau mois commence.
      mouvement(s, -(c.statut === 'payee' ? total : total - couts.maintenance),
        `Période de maintenance ${periode.numero} ${c.statut === 'payee' ? 'payée' : 'omise (sans la maintenance)'}`);
      s.commerce.tentatives = 0;
      s.periodes.push(periode); if (s.periodes.length > 120) s.periodes.shift();
      noter(s, `Période de maintenance ${periode.numero} ${c.statut === 'payee' ? 'payée' : 'omise'} : ${fmt(total)} Cr.${periode.incident ? ` ${periode.incident}` : ''}`);
      break;
    }
    case 'reinitialiser': forme(c, [], ['des']); return { ...creerEtat(), revision: s.revision + 1 };
    default: if (!commandeDeCommerce(s, commande.id, c, de) && !commandeDeCombat(s, commande.id, c, de) && !commandeDeLAtlas(s, commande.id, c, de) && !flotte()) throw new Error('Commande inconnue.');
  }
  s.revision += 1;
  validerEtat(s);
  return s;
}

// ——— Les commandes du commerce (TRV-M2) ———

const CHAMPS_CORRIGEABLES_DU_MONDE = ['zone', ...CHAMPS_DU_MONDE, 'codes', 'hex', 'bases', 'geante', 'connu', 'notes', 'nom'];
/** Changer ces champs-là d'un monde généré en fait un monde « généré puis modifié » ; la case « connu » et les notes, non. */
const CHAMPS_DU_PROFIL = ['zone', ...CHAMPS_DU_MONDE, 'codes', 'hex', 'bases', 'geante', 'nom'];

/** Les gestes du commerce ; `false` si la commande n'en est pas un. Le vaisseau et la caisse sont ceux du même état. */
function commandeDeCommerce(s, id, c, de) {
  const k = s.commerce, v = s.vaisseau;
  const actuel = () => { const m = mondeDe(k, k.mondeActuel); exiger(m, 'Notez d’abord le monde de l’escale.'); return m; };
  const destination = () => { exiger(k.destination, 'Notez d’abord la destination.'); return { ...mondeDe(k, k.destination.mondeId), parsecs: k.destination.parsecs }; };
  const vaisseau = () => { exiger(v, 'Aucun vaisseau.'); return v; };
  const effetValide = e => exiger(entier(e, -20, 20), 'Effet de −20 à +20.');
  switch (id) {
    case 'escale': {
      forme(c, [], ['monde', 'mondeId', 'des']);
      const m = mondeDeLaCharge(k, c);
      k.mondeActuel = m.id; k.semainesAmarrage = 0; k.tentatives = 0; k.offres = offresVides();
      if (k.destination?.mondeId === m.id) k.destination = null;
      noter(s, `Escale : ${m.nom} (${m.profil}, ${nomDesCodes(m)}${m.zone !== 'verte' ? `, zone ${m.zone === 'ambre' ? 'Ambre' : 'Rouge'}` : ''}) ; astroport ${m.astroport}, carburant ${K.CARBURANT_DE_L_ASTROPORT[m.astroport]} (p. 253).`);
      return true;
    }
    case 'destination': {
      forme(c, [], ['parsecs', 'monde', 'mondeId', 'des']);
      const m = mondeDeLaCharge(k, c);
      exiger(m.id !== k.mondeActuel, 'La destination est le monde de l’escale.');
      // TRV-M4 : deux mondes placés sur la carte donnent eux-mêmes la distance.
      const surLaCarte = c.parsecs === undefined && m.hex && mondeDe(k, k.mondeActuel)?.hex ? A.distance(mondeDe(k, k.mondeActuel).hex, m.hex) : null;
      const parsecs = c.parsecs ?? surLaCarte;
      exiger(parsecs !== null && parsecs !== undefined, 'Indiquez la distance en parsecs, ou placez les deux mondes sur la carte.');
      exiger(entier(parsecs, 1, 6), `De 1 à 6 parsecs (table Passage et Cargaison, p. 235)${surLaCarte ? ` : ${m.nom} est à ${surLaCarte} parsecs` : ''}.`);
      c = { ...c, parsecs };
      k.destination = { mondeId: m.id, parsecs };
      k.offres = { ...k.offres, passagers: null, lots: [], mdFret: null, courrier: null };
      noter(s, `Destination : ${m.nom} (${m.profil}), ${c.parsecs} parsec${c.parsecs > 1 ? 's' : ''}.`);
      return true;
    }
    case 'corriger-monde': {
      forme(c, ['mondeId'], [...CHAMPS_CORRIGEABLES_DU_MONDE, 'des']);
      const m = mondeDe(k, c.mondeId); exiger(m, 'Monde inconnu.');
      const maj = { ...copier(m) };
      for (const ch of CHAMPS_CORRIGEABLES_DU_MONDE) if (Object.hasOwn(c, ch)) maj[ch] = copier(c[ch]);
      if (!Object.hasOwn(c, 'codes') && CHAMPS_DU_MONDE.some(ch => Object.hasOwn(c, ch))) maj.codes = K.codesDuMonde(maj);
      maj.profil = K.profilDe(maj);
      if (maj.provenance === 'livre' && CHAMPS_DU_PROFIL.some(ch => Object.hasOwn(c, ch) && JSON.stringify(c[ch]) !== JSON.stringify(m[ch]))) maj.provenance = 'modifie';
      exiger(!maj.hex || !k.mondes.some(x => x.hex === maj.hex && x.id !== maj.id), `L’hexagone ${maj.hex} a déjà un monde.`);
      validerMonde(maj); k.mondes[k.mondes.indexOf(m)] = maj;
      noter(s, `${maj.nom} corrigé : ${maj.profil}, ${nomDesCodes(maj)}.`);
      return true;
    }
    case 'amarrage': {
      forme(c, [], ['des']);
      const m = actuel(), d = de(), cout = K.amarrage(m.astroport, d);
      k.semainesAmarrage += 1;
      if (cout) mouvement(s, -cout, `Amarrage, ${m.nom}, semaine ${k.semainesAmarrage}`);
      noter(s, `Amarrage à ${m.nom}, semaine ${k.semainesAmarrage} : ${cout ? `1D (${d}) × ${fmt(K.TARIF_D_AMARRAGE[m.astroport])} = ${fmt(cout)} Cr` : 'gratuit'} (astroport ${m.astroport}, p. 253).`);
      return true;
    }
    case 'chercher-passagers': {
      forme(c, ['effet', 'intendant'], ['des']); effetValide(c.effet);
      exiger(entier(c.intendant, 0, 15), 'Intendant de 0 à 15.');
      const depart = actuel(), dest = destination();
      const passagers = {};
      for (const classe of K.CLASSES) {
        const { md } = K.mdDesPassagers({ effet: c.effet, intendant: c.intendant, classe, depart, destination: dest, parsecs: dest.parsecs });
        const jet = [de(), de()];
        const nD = K.desDePassagers(jet[0] + jet[1] + md);
        passagers[classe] = { md, jet, nombre: Array.from({ length: nD }, de).reduce((t, x) => t + x, 0) };
      }
      k.offres.passagers = passagers;
      noter(s, `Passagers pour ${dest.nom} (Effet ${c.effet}, Intendant ${c.intendant}, p. 235) : ${K.CLASSES.map(cl => `${K.NOM_DES_CLASSES[cl]} ${passagers[cl].nombre}`).join(', ')}.`);
      return true;
    }
    case 'embarquer': {
      forme(c, [], [...K.CLASSES, 'des']);
      vaisseau(); const dest = destination();
      exiger(k.offres.passagers, 'Cherchez d’abord des passagers.');
      const n = Object.fromEntries(K.CLASSES.map(cl => [cl, c[cl] ?? 0]));
      exiger(K.CLASSES.every(cl => entier(n[cl], 0, k.offres.passagers[cl].nombre)), 'Pas autant de passagers disponibles.');
      exiger(K.CLASSES.some(cl => n[cl] > 0), 'Aucun passager à embarquer.');
      const tarif = K.tarifs(dest.parsecs);
      const ajouts = K.CLASSES.filter(cl => n[cl] > 0).map(cl => ({ id: nouvelId('passagers'), classe: cl, nombre: n[cl], prix: n[cl] * tarif[cl], destination: dest.id }));
      const apres = placeABord(v, { ...k.aBord, passagers: [...k.aBord.passagers, ...ajouts] });
      exiger(apres.cabinesLibres >= 0, 'Plus assez de cabines (une par passager supérieur ou intermédiaire, une pour deux en éco).');
      exiger(apres.souteLibre >= 0, 'Plus assez de place en soute (bagages, passagers éco hors cabine).');
      exiger(n.inferieure <= v.cryocapsules - v.cryoOccupees, 'Plus assez de cryocapsules libres.');
      k.aBord.passagers.push(...ajouts);
      for (const cl of K.CLASSES) k.offres.passagers[cl].nombre -= n[cl];
      v.passagers += n.superieure + n.intermediaire + n.eco; v.cryoOccupees += n.inferieure;
      const total = ajouts.reduce((t, a) => t + a.prix, 0);
      mouvement(s, total, `Passages vers ${dest.nom} : ${ajouts.map(a => `${a.nombre} en classe ${K.NOM_DES_CLASSES[a.classe].toLowerCase()}`).join(', ')}`);
      noter(s, `Embarqués pour ${dest.nom} : ${ajouts.map(a => `${a.nombre} en classe ${K.NOM_DES_CLASSES[a.classe].toLowerCase()}`).join(', ')} — ${fmt(total)} Cr encaissés (p. 235).${apres.intendantRequis ? ` Service : Intendant ${apres.intendantRequis} au moins à bord (p. 154).` : ''}`);
      return true;
    }
    case 'chercher-fret': {
      forme(c, ['effet'], ['des']); effetValide(c.effet);
      const depart = actuel(), dest = destination();
      const { md } = K.mdDuFret({ effet: c.effet, depart, destination: dest, parsecs: dest.parsecs });
      const lots = [];
      for (const [taille, t] of Object.entries(K.TAILLES_DE_LOTS)) {
        const nD = K.desDeLots(de() + de() + md + t.md);
        const nombre = Array.from({ length: nD }, de).reduce((a, x) => a + x, 0);
        for (let i = 0; i < nombre && lots.length < 200; i++) lots.push({ id: nouvelId('lot'), taille, tonnes: t.tonnes(de()) });
      }
      k.offres.lots = lots; k.offres.mdFret = md; k.offres.courrier = null;
      noter(s, `Fret pour ${dest.nom} (Effet ${c.effet}, MD ${md >= 0 ? '+' : '−'}${Math.abs(md)}, p. 236) : ${lots.length} lot${lots.length > 1 ? 's' : ''}, ${fmt(K.tarifs(dest.parsecs).cargaison)} Cr la tonne.`);
      return true;
    }
    case 'accepter-lot': {
      forme(c, ['lotId'], ['des']); vaisseau(); const dest = destination();
      const lot = k.offres.lots.find(l => l.id === c.lotId); exiger(lot, 'Ce lot n’est plus proposé.');
      exiger(placeABord(v, k.aBord).souteLibre >= lot.tonnes, `Pas assez de place en soute pour ${lot.tonnes} t (un lot ne se divise pas, p. 237).`);
      k.aBord.lots.push({ id: lot.id, tonnes: lot.tonnes, prixParTonne: K.tarifs(dest.parsecs).cargaison, destination: dest.id });
      k.offres.lots = k.offres.lots.filter(l => l !== lot);
      noter(s, `Fret accepté : lot ${K.TAILLES_DE_LOTS[lot.taille].nom.toLowerCase()} de ${lot.tonnes} t pour ${dest.nom}, payé à la livraison.`);
      return true;
    }
    case 'chercher-courrier': {
      forme(c, [], ['arme', 'grade', 'mdSoc', 'des']);
      const m = actuel(), dest = destination();
      exiger(k.offres.mdFret !== null, 'Cherchez d’abord du fret : le courrier lit le MD du trafic de cargaison (p. 237).');
      exiger((c.grade ?? 0) === 0 || entier(c.grade, 0, 10), 'Grade de 0 à 10.'); exiger(c.mdSoc === undefined || entier(c.mdSoc, -3, 3), 'MD SOC de −3 à +3.');
      const { md } = K.mdDuCourrier({ mdFret: k.offres.mdFret, arme: !!c.arme, ntDuMonde: m.nt, grade: c.grade ?? 0, mdSoc: c.mdSoc ?? 0 });
      const jet = [de(), de()], total = jet[0] + jet[1] + md;
      k.offres.courrier = total >= 12 ? de() : 0;
      noter(s, `Courrier pour ${dest.nom} : 2D (${jet.join(' + ')}) ${md >= 0 ? '+' : '−'} ${Math.abs(md)} = ${total} ; ${k.offres.courrier ? `${k.offres.courrier} conteneur${k.offres.courrier > 1 ? 's' : ''} de 5 t, ${fmt(k.offres.courrier * 25_000)} Cr à la livraison` : 'pas de courrier (12+, p. 237)'}.`);
      return true;
    }
    case 'prendre-courrier': {
      forme(c, [], ['des']); vaisseau(); const dest = destination();
      exiger(k.offres.courrier, 'Aucun courrier proposé.');
      const n = k.offres.courrier;
      exiger(placeABord(v, k.aBord).souteLibre >= 5 * n, `Il faut ${5 * n} t en soute : tous les conteneurs ou aucun (p. 237).`);
      k.aBord.courrier.push({ id: nouvelId('courrier'), conteneurs: n, destination: dest.id }); k.offres.courrier = 0;
      noter(s, `Courrier pris : ${n} conteneur${n > 1 ? 's' : ''} pour ${dest.nom}.`);
      return true;
    }
    case 'livrer': {
      forme(c, [], ['retard', 'des']); vaisseau();
      const m = actuel(), ici = x => x.destination === m.id;
      const b = k.aBord;
      exiger([b.passagers, b.lots, b.courrier].some(l => l.some(ici)), `Rien n’est à livrer à ${m.nom}.`);
      const lignes = [];
      for (const p of b.passagers.filter(ici)) {
        if (p.classe === 'inferieure') { v.cryoOccupees = Math.max(0, v.cryoOccupees - p.nombre); lignes.push(`${p.nombre} passager${p.nombre > 1 ? 's' : ''} inférieur${p.nombre > 1 ? 's' : ''} à réanimer — Médecine Routine (6+), 1D × 10 min, INT ; MD END du passager, +1 au NT 12+, −2 non-humain (p. 154)`); }
        else { v.passagers = Math.max(0, v.passagers - p.nombre); lignes.push(`${p.nombre} passager${p.nombre > 1 ? 's' : ''} en classe ${K.NOM_DES_CLASSES[p.classe].toLowerCase()} débarqué${p.nombre > 1 ? 's' : ''}`); }
      }
      for (const l of b.lots.filter(ici)) {
        let montant = l.tonnes * l.prixParTonne, note = '';
        if (c.retard) { const r = K.reductionDeRetard(de()); montant = Math.round(montant * (100 - r) / 100); note = ` (en retard : −${r} %, p. 237)`; }
        mouvement(s, montant, `Fret livré à ${m.nom}, ${l.tonnes} t${note}`);
        lignes.push(`fret de ${l.tonnes} t livré, ${fmt(montant)} Cr${note}`);
      }
      for (const co of b.courrier.filter(ici)) {
        mouvement(s, co.conteneurs * K.CONTENEUR_DE_COURRIER.prix, `Courrier livré à ${m.nom}, ${co.conteneurs} conteneur${co.conteneurs > 1 ? 's' : ''}`);
        lignes.push(`courrier livré, ${fmt(co.conteneurs * K.CONTENEUR_DE_COURRIER.prix)} Cr`);
      }
      b.passagers = b.passagers.filter(x => !ici(x)); b.lots = b.lots.filter(x => !ici(x)); b.courrier = b.courrier.filter(x => !ici(x));
      noter(s, `Livraison à ${m.nom} : ${lignes.join(' ; ')}.`);
      return true;
    }
    case 'chercher-fournisseur':
    case 'chercher-acheteur': {
      forme(c, ['type', 'effet', 'courtier'], ['courtierLocal', 'des']); effetValide(c.effet);
      exiger(Object.hasOwn(K.TYPES_DE_FOURNISSEUR, c.type), 'Courtier, marché noir ou en ligne.');
      exiger(entier(c.courtier, -3, 15), 'Courtier de −3 à 15.');
      const m = actuel(), noir = c.type === 'marche-noir', achat = id === 'chercher-fournisseur', qui = achat ? 'fournisseur' : 'acheteur';
      exiger(c.type !== 'en-ligne' || m.nt >= 8, 'La recherche en ligne demande un monde de NT 8 ou plus (p. 237).');
      const aVendre = achat ? [] : k.aBord.marchandises.filter(x => K.marchandise(x.d66).illegal === noir);
      exiger(achat || aVendre.length, noir ? 'Aucune marchandise illégale à bord.' : 'Aucune marchandise légale à bord (les illégales se vendent au marché noir).');
      const md = K.mdDuFournisseur(m.astroport, k.tentatives).md;
      k.tentatives += 1;
      if (c.effet < 0) {
        k.offres[qui] = null;
        noter(s, `Pas de ${qui} à ${m.nom} (${K.TYPES_DE_FOURNISSEUR[c.type].nom}, Effet ${c.effet} ; MD du test ${md >= 0 ? '+' : '−'}${Math.abs(md)}, p. 237-238).`);
        return true;
      }
      let courtier = c.courtier, commission = 0, traitre = false, local = '';
      if (c.courtierLocal) {
        const cl = K.courtierLocal([de(), de()], noir);
        courtier = cl.niveau + cl.md; commission = cl.commission; traitre = cl.traitre;
        local = ` ; courtier local ${noir ? 'Sens de la rue' : 'Courtier'} ${cl.niveau}, MD+2, ${cl.commission} % du produit brut${traitre ? ' — ⚠ un 2 naturel : informateur, agent ou traître (p. 238)' : ''}`;
      }
      if (achat) {
        const { lots, exotiques } = K.marchandisesDuFournisseur(m, c.type, () => de() * 10 + de(), de);
        const tonnes = new Map();
        for (const d66 of lots) tonnes.set(d66, (tonnes.get(d66) ?? 0) + K.tonnesDisponibles(K.marchandise(d66), m.population, Array.from({ length: K.marchandise(d66).tonnes.des }, de)));
        const marchandises = [...tonnes].filter(([, t]) => t > 0).sort((a, b) => a[0] - b[0])
          .map(([d66, t]) => ({ d66, tonnes: t, pourcent: K.prixDeTransaction({ sens: 'achat', m: K.marchandise(d66), monde: m, courtier, des: [de(), de(), de()] }).pourcent }));
        k.offres.fournisseur = { type: c.type, courtier, commission, traitre, marchandises, ...(exotiques ? { exotiques } : {}) };
        noter(s, `Fournisseur trouvé à ${m.nom} (${K.TYPES_DE_FOURNISSEUR[c.type].nom}, Effet ${c.effet}${local}) : ${marchandises.map(x => `${K.marchandise(x.d66).nom} ${x.tonnes} t à ${x.pourcent} %`).join(', ') || 'rien à vendre'}${exotiques ? ` ; ${exotiques} « Exotiques » à imaginer (p. 241)` : ''}.`);
      } else {
        const prix = aVendre.map(x => ({ id: x.id, pourcent: K.prixDeTransaction({ sens: 'vente', m: K.marchandise(x.d66), monde: m, courtier, des: [de(), de(), de()] }).pourcent }));
        k.offres.acheteur = { type: c.type, courtier, commission, traitre, prix };
        noter(s, `Acheteur trouvé à ${m.nom} (${K.TYPES_DE_FOURNISSEUR[c.type].nom}, Effet ${c.effet}${local}) : ${prix.map(p => { const x = aVendre.find(y => y.id === p.id); return `${K.marchandise(x.d66).nom} à ${p.pourcent} %`; }).join(', ')}.`);
      }
      return true;
    }
    case 'acheter': {
      forme(c, ['d66', 'tonnes'], ['des']); vaisseau(); const m = actuel();
      const f = k.offres.fournisseur; exiger(f, 'Trouvez d’abord un fournisseur.');
      const offre = f.marchandises.find(x => x.d66 === c.d66); exiger(offre, 'Ce fournisseur ne la propose pas.');
      exiger(entier(c.tonnes, 1, offre.tonnes), `De 1 à ${offre.tonnes} t.`);
      exiger(placeABord(v, k.aBord).souteLibre >= c.tonnes, 'Pas assez de place en soute.');
      const mm = K.marchandise(c.d66), prixParTonne = Math.round(mm.prix * offre.pourcent / 100);
      const brut = c.tonnes * prixParTonne, commission = Math.round(brut * f.commission / 100);
      mouvement(s, -(brut + commission), `Achat : ${mm.nom}, ${c.tonnes} t${commission ? ` (dont courtier ${fmt(commission)} Cr)` : ''}`);
      offre.tonnes -= c.tonnes; f.marchandises = f.marchandises.filter(x => x.tonnes > 0);
      k.aBord.marchandises.push({ id: nouvelId('marchandise'), d66: c.d66, tonnes: c.tonnes, prixParTonne, origine: m.id });
      noter(s, `Achat à ${m.nom} : ${mm.nom}, ${c.tonnes} t à ${offre.pourcent} % (${fmt(prixParTonne)} Cr la tonne) — ${fmt(brut + commission)} Cr${commission ? `, courtier compris` : ''} (p. 239).`);
      return true;
    }
    case 'vendre': {
      forme(c, ['marchandiseId', 'tonnes'], ['des']); const m = actuel();
      const a = k.offres.acheteur; exiger(a, 'Trouvez d’abord un acheteur.');
      const p = a.prix.find(x => x.id === c.marchandiseId), lot = k.aBord.marchandises.find(x => x.id === c.marchandiseId);
      exiger(p && lot, 'Cet acheteur ne la prend pas.');
      exiger(entier(c.tonnes, 1, lot.tonnes), `De 1 à ${lot.tonnes} t.`);
      const mm = K.marchandise(lot.d66), prixParTonne = Math.round(mm.prix * p.pourcent / 100);
      const brut = c.tonnes * prixParTonne, commission = Math.round(brut * a.commission / 100), gain = brut - commission - c.tonnes * lot.prixParTonne;
      mouvement(s, brut - commission, `Vente : ${mm.nom}, ${c.tonnes} t${commission ? ` (courtier ${fmt(commission)} Cr déduit)` : ''}`);
      lot.tonnes -= c.tonnes;
      if (!lot.tonnes) { k.aBord.marchandises = k.aBord.marchandises.filter(x => x !== lot); a.prix = a.prix.filter(x => x !== p); }
      noter(s, `Vente à ${m.nom} : ${mm.nom}, ${c.tonnes} t à ${p.pourcent} % (${fmt(prixParTonne)} Cr la tonne) — ${fmt(brut - commission)} Cr, ${gain >= 0 ? 'bénéfice' : 'perte'} ${fmt(Math.abs(gain))} Cr (p. 239).`);
      return true;
    }
    case 'mouvement': {
      forme(c, ['montant', 'libelle'], ['des']);
      exiger(entierSigne(c.montant) && c.montant !== 0, 'Montant invalide.'); exiger(texte(c.libelle, 160), 'Libellé invalide.');
      mouvement(s, c.montant, c.libelle.trim());
      noter(s, `Caisse : ${cr(c.montant)}, ${c.libelle.trim()}.`);
      return true;
    }
    default: return false;
  }
}

// ——— Le combat spatial (TRV-M3) ———

/** Les montures d'un vaisseau du livre, prêtes au combat : tourelles pleines de missiles et de sable. */
export function monturesDuLivre(m) {
  return (m.armes ?? []).map((x, i) => nouvelleMonture(x.monture, x.armes, `monture-${i + 1}`));
}
function nouvelleMonture(monture, armes = [], id = nouvelId('monture'), facteur = 1) {
  const missile = armes.find(a => C.ARMES[a]?.missile);
  return { id, monture, armes: [...armes], etats: armes.map(() => 'ok'),
    munitions: C.stockDeLaMonture(armes), sable: armes.includes('lance-sable') ? C.SABLE_PAR_TOURELLE : 0,
    munition: missile ? C.munitionParDefaut(missile) : null, facteur };
}
/** Ce que TRV-M5 ajoute à chaque camp : ions en cours, réactions du round, dernière guerre électronique (torpille anti-radiation). */
const COTE_V5 = () => ({ ions: null, reactions: { round: 0, utilisees: [] }, derniereGE: -1 });
const EQUIPAGE_DES_ADVERSAIRES = ['pilote', 'artilleur', 'tactique', 'electronique', 'ingenieur'];
const CHAMPS_DE_L_ADVERSAIRE = ['id', 'nom', 'modele', 'nt', 'tonnage', 'coque', 'coqueMax', 'blindage', 'saut', 'poussee', 'pousseeMax', 'energie', 'energieMax',
  'carburant', 'carburantMax', 'cargaison', 'propulseurSHorsService', 'armes', 'critiques', 'equipage', 'zone', 'accumule', 'initiative', 'pousseeRestante',
  'surpris', 'detruit', 'degats', 'bonus', 'escadron', 'ions', 'reactions', 'derniereGE'];
function validerCote(c, adversaire) {
  if (adversaire) forme(c, CHAMPS_DE_L_ADVERSAIRE);
  else forme(c, ['initiative', 'pousseeRestante', 'surpris', 'degats', 'bonus', 'pilote', 'pousseeBonus', 'bonusRound', 'surcharges', 'verrouille', 'ions', 'reactions', 'derniereGE']);
  if (c.ions !== null) { forme(c.ions, ['energie', 'fin']); exiger(entier(c.ions.energie, 0, 1_000_000) && entier(c.ions.fin, 0, 10_100)); }
  forme(c.reactions, ['round', 'utilisees']);
  exiger(entier(c.reactions.round, 0, 10_100) && Array.isArray(c.reactions.utilisees) && c.reactions.utilisees.length <= 70 && c.reactions.utilisees.every(ident) && entier(c.derniereGE, -1, 10_100));
  exiger((c.initiative === null || entier(c.initiative, -50, 100)) && entier(c.pousseeRestante, 0, 30) && typeof c.surpris === 'boolean'
    && entier(c.degats, 0, 10_000_000) && entier(c.bonus, -30, 30));
  if (adversaire) {
    exiger(ident(c.id) && texte(c.nom, 60) && (c.modele === null || ident(c.modele)) && entier(c.nt, 0, 33) && entier(c.tonnage, 1, 1_000_000)
      && entier(c.coqueMax, 1, 1_000_000) && entier(c.coque, 0, c.coqueMax) && entier(c.blindage, 0, 100) && entier(c.saut, 0, 9)
      && entier(c.pousseeMax, 0, 20) && entier(c.poussee, 0, c.pousseeMax) && entier(c.energieMax, 0, 1_000_000) && entier(c.energie, 0, c.energieMax)
      && reel(c.carburantMax, 0, 1_000_000) && reel(c.carburant, 0, c.carburantMax) && reel(c.cargaison, 0, 1_000_000) && typeof c.propulseurSHorsService === 'boolean'
      && C.ZONES.includes(c.zone) && entier(c.accumule, -50, 50) && typeof c.detruit === 'boolean');
    validerMontures(c.armes); validerCritiques(c.critiques);
    if (c.escadron !== null) { forme(c.escadron, ['chasseurs', 'coqueUnitaire', 'perdus']); exiger(entier(c.escadron.chasseurs, 1, 12) && entier(c.escadron.coqueUnitaire, 1, 100_000) && entier(c.escadron.perdus, 0, c.escadron.chasseurs)); }
    forme(c.equipage, EQUIPAGE_DES_ADVERSAIRES);
    exiger(EQUIPAGE_DES_ADVERSAIRES.every(k => c.equipage[k] === null || entier(c.equipage[k], -3, 15)));
  } else {
    exiger(entier(c.pilote, -3, 15) && entier(c.pousseeBonus, 0, 5) && entier(c.bonusRound, 0, 10_100) && Array.isArray(c.verrouille) && c.verrouille.every(ident));
    forme(c.surcharges, ['propulseur', 'generateur']);
    exiger(entier(c.surcharges.propulseur, 0, 50) && entier(c.surcharges.generateur, 0, 50));
  }
}
function validerCombat(k) {
  forme(k, ['round', 'phase', 'voyageurs', 'adversaires', 'salves', 'abordage']);
  exiger(entier(k.round, 0, 10_000) && ['preparation', 'manoeuvre', 'attaque', 'actions'].includes(k.phase) && Array.isArray(k.adversaires) && k.adversaires.length <= 12
    && Array.isArray(k.salves) && k.salves.length <= 60);
  validerCote(k.voyageurs, false);
  k.adversaires.forEach(a => validerCote(a, true));
  exiger(new Set(k.adversaires.map(a => a.id)).size === k.adversaires.length);
  const cote = id => id === 'voyageurs' || k.adversaires.some(a => a.id === id);
  for (const s of k.salves) {
    forme(s, ['id', 'source', 'cible', 'missiles', 'arrivee', 'lointaine', 'ntTireur', 'guerreElectronique', 'munition', 'lancement', 'famille']);
    exiger(ident(s.id) && cote(s.source) && cote(s.cible) && entier(s.missiles, 1, 5000) && entier(s.arrivee, 0, 10_100) && typeof s.lointaine === 'boolean'
      && entier(s.ntTireur, 0, 33) && entier(s.guerreElectronique, -1, 10_100) && Object.hasOwn(C.MUNITIONS, s.munition) && entier(s.lancement, 0, 10_100)
      && Object.hasOwn(C.MONTURES, s.famille === 'tourelle' ? 'tourelle-simple' : s.famille));
  }
  if (k.abordage !== null) {
    forme(k.abordage, ['attaquant', 'defenseur', 'bonusAttaquant', 'bonusDefenseur', 'prochain']);
    exiger(cote(k.abordage.attaquant) && cote(k.abordage.defenseur) && entier(k.abordage.bonusAttaquant, 0, 10) && entier(k.abordage.bonusDefenseur, 0, 10)
      && entier(k.abordage.prochain, 0, 10_100));
  }
}

const COTE_VIDE = () => ({ initiative: null, pousseeRestante: 0, surpris: false, degats: 0, bonus: 0, ...COTE_V5() });
/** Un adversaire tiré du livre (armes et NT du livre) ou saisi ; son équipage en niveaux de compétence. */
function nouvelAdversaire(c) {
  const base = c.modele ? vaisseauDuLivre(c.modele, c.nom) : { ...creerVaisseauLibre(), ...(c.vaisseau ?? {}), nom: (c.nom ?? '').trim() || 'Adversaire' };
  if (!c.modele && c.vaisseau?.coque !== undefined && c.vaisseau?.coqueMax === undefined) base.coqueMax = base.coque;
  if (!c.modele && c.vaisseau?.poussee !== undefined && c.vaisseau?.pousseeMax === undefined) base.pousseeMax = base.poussee;
  const a = { ...COTE_VIDE(), id: nouvelId('adversaire'), equipage: { pilote: 1, artilleur: 1, tactique: null, electronique: 0, ingenieur: 0, ...(c.equipage ?? {}) },
    zone: c.zone ?? 'longue', accumule: 0, detruit: false, escadron: null };
  for (const ch of CHAMPS_DE_L_ADVERSAIRE) if (!Object.hasOwn(a, ch) && Object.hasOwn(base, ch)) a[ch] = copier(base[ch]);
  // Un escadron (Garde Haute p. 100) : la coque des chasseurs s'additionne ; un chasseur tombe à chaque coque d'appareil perdue.
  if (c.escadron) {
    const n = c.escadron.chasseurs;
    a.escadron = { chasseurs: n, coqueUnitaire: a.coqueMax, perdus: 0 };
    a.coqueMax *= n; a.coque = a.coqueMax;
    a.nom = `${a.nom} — escadron de ${n}`;
  }
  return a;
}

/** Un camp : le côté (Initiative, Poussée restante…) et le « vaisseau » qui encaisse — celui des Voyageurs, partagé avec les autres onglets. */
function camp(s, id) {
  const k = s.combat;
  if (id === 'voyageurs') return { id, cote: k.voyageurs, n: s.vaisseau, nom: s.vaisseau.nom, equipage: null };
  const a = k.adversaires.find(x => x.id === id); exiger(a, 'Adversaire inconnu.');
  return { id, cote: a, n: a, nom: a.nom, equipage: a.equipage };
}
const zoneEntre = (s, a, b) => (a === 'voyageurs' ? camp(s, b).cote.zone : camp(s, a).cote.zone);
const toutesLesArmes = n => n.armes.flatMap(m => m.armes.map((a, i) => ({ m, i, a }))).filter(x => x.m.etats[x.i] !== 'detruite');
const sev = (cr, loc) => cr[loc]?.severite ?? 0;
const somme = des => des.reduce((a, x) => a + x, 0);
const critiqueVide = () => ({ severite: 1, reparee: false, rounds: 0, retablir: { poussee: 0, energie: 0, propulseurS: false, armes: [] } });

/**
 * **Infliger des dégâts** à un camp (p. 164) : la coque baisse ; chaque tranche de 10 % de la coque initiale
 * franchie donne un critique de Sévérité 1 (dégâts soutenus) ; à 0, le vaisseau est détruit.
 */
function infliger(s, id, degats, de, lignes, profondeur = 0) {
  const { cote, n, nom } = camp(s, id);
  if (degats <= 0 || profondeur > 6 || n.coque === 0) return;
  const avant = C.tranchesSoutenues(n.coqueMax, cote.degats);
  n.coque = Math.max(0, n.coque - degats); cote.degats += degats;
  const apres = C.tranchesSoutenues(n.coqueMax, cote.degats);
  if (n.coque === 0) { if (id !== 'voyageurs') cote.detruit = true; if (cote.escadron) cote.escadron.perdus = cote.escadron.chasseurs; lignes.push(`${nom} est détruit (Coque 0, p. 164).`); return; }
  if (cote.escadron) {
    const e = cote.escadron, perdus = Math.min(e.chasseurs, e.perdus + Math.floor(cote.degats / e.coqueUnitaire) - Math.floor((cote.degats - degats) / e.coqueUnitaire));
    if (perdus >= e.chasseurs) { cote.detruit = true; n.coque = 0; e.perdus = e.chasseurs; lignes.push(`${nom} : tous ses chasseurs sont perdus.`); return; }
    if (perdus > e.perdus) { lignes.push(`${perdus - e.perdus} chasseur${perdus - e.perdus > 1 ? 's' : ''} perdu${perdus - e.perdus > 1 ? 's' : ''} (une coque d’appareil, Garde Haute p. 100) : ${e.chasseurs - perdus} en vol.`); e.perdus = perdus; }
    return;
  }
  for (let i = avant; i < apres && n.coque > 0; i++) {
    lignes.push('Dégâts soutenus (10 % de la coque, p. 164) :');
    coupCritique(s, id, 1, de, lignes, null, profondeur + 1);
  }
}

/** **Un coup critique** (p. 164-165) : localisation 2D (relancée si absente), Sévérité, cumul, effets de la table. */
function coupCritique(s, id, severite, de, lignes, choisie = null, profondeur = 0) {
  const { n, nom, cote } = camp(s, id);
  // Un escadron ne lance pas d'effet : un chasseur au hasard est détruit (Garde Haute p. 100).
  if (cote.escadron) {
    const e = cote.escadron;
    if (e.perdus < e.chasseurs) { e.perdus += 1; lignes.push(`Coup critique sur ${nom} : un chasseur détruit, ${e.chasseurs - e.perdus} en vol (Garde Haute p. 100).`); }
    if (e.perdus >= e.chasseurs) { cote.detruit = true; n.coque = 0; }
    return;
  }
  let loc = choisie;
  for (let essai = 0; !loc && essai < 30; essai++) {
    const l = C.LOCALISATIONS[de() + de()];
    if (l === 'arme' && !toutesLesArmes(n).length) continue;
    if (l === 'propulseur-s' && n.saut < 1) continue;
    if (l === 'cargaison' && !n.cargaison) continue;
    loc = l;
  }
  loc ??= 'coque';
  const ancienne = sev(n.critiques, loc);
  if (ancienne === 6) {
    const d = somme(Array.from({ length: 6 }, de));
    lignes.push(`Critique ${C.NOM_DES_LOCALISATIONS[loc]} déjà à Sévérité 6 : 6D (${d}) de dégâts sans blindage (p. 164).`);
    infliger(s, id, d, de, lignes, profondeur + 1);
    return;
  }
  const nouvelle = C.nouvelleSeverite(severite, ancienne);
  const cr = n.critiques[loc] ?? critiqueVide();
  cr.severite = nouvelle; cr.reparee = false; cr.rounds = 0;
  n.critiques[loc] = cr;
  const suite = [];
  const texteEffet = appliquerLEffet(s, id, loc, nouvelle, cr, de, suite, profondeur);
  lignes.push(`Coup critique sur ${nom} — ${C.NOM_DES_LOCALISATIONS[loc]}, Sévérité ${nouvelle} : ${texteEffet} (p. 165).`, ...suite);
}

/** Les effets de la table p. 165 : appliqués au vaisseau quand ils sont chiffrés, notés sinon. */
function appliquerLEffet(s, id, loc, sv, cr, de, lignes, profondeur) {
  const { n } = camp(s, id);
  // « Sévérité de la coque +1 (ou +1D) » : la localisation Coque monte d'autant et ses dégâts tombent, sans blindage.
  const plusCoque = (k = 1) => {
    const ancienne = sev(n.critiques, 'coque');
    if (ancienne === 6) { const d = somme(Array.from({ length: 6 }, de)); infliger(s, id, d, de, lignes, profondeur + 1); return ` ; Coque déjà à Sévérité 6 : 6D (${d})`; }
    const cible = Math.min(6, ancienne + k);
    n.critiques.coque = { ...(n.critiques.coque ?? critiqueVide()), severite: cible, reparee: false };
    const d = somme(Array.from({ length: cible }, de));
    infliger(s, id, d, de, lignes, profondeur + 1);
    return ` ; Sévérité de la coque ${cible} : ${cible}D (${d}) de dégâts sans blindage`;
  };
  const base = C.EFFETS_DES_CRITIQUES[loc][sv - 1];
  // Au-delà de 5 000 t (Garde Haute p. 27) : cargaison et armes en pourcentage des systèmes, équipage en pourcentage.
  if (n.tonnage > 5000 && ['cargaison', 'arme', 'equipage'].includes(loc)) {
    const t = loc === 'equipage' ? C.CRITIQUES_DES_GRANDS.equipage[sv - 1] : `${loc === 'arme' ? 'Un système d’armes (au hasard)' : 'Cargaison, véhicules ou petits appareils'} : ${C.CRITIQUES_DES_GRANDS.parts[sv - 1]}`;
    return `${t} — grand vaisseau, à appliquer à la main (Garde Haute p. 27)${loc !== 'equipage' && sv >= 5 ? plusCoque(1) : ''}`;
  }
  switch (loc) {
    case 'generateur': {
      const avant = n.energie;
      n.energie = sv <= 2 ? Math.floor(n.energie * 0.9) : sv === 3 ? Math.floor(n.energie * 0.5) : 0;
      cr.retablir.energie += avant - n.energie;
      return `${base} (Énergie ${n.energie})${sv === 5 ? plusCoque(1) : sv === 6 ? plusCoque(de()) : ''}`;
    }
    case 'carburant': {
      if (sv <= 2) return base;
      if (sv === 3) {
        const pc = 10 * de(), perte = arrondi(n.carburant * pc / 100);
        n.carburant = arrondi(n.carburant - perte); if (n.carburantNonRaffine !== undefined) n.carburantNonRaffine = Math.min(n.carburantNonRaffine, n.carburant);
        return `${base} : ${pc} %, ${perte} t`;
      }
      n.carburant = 0; n.carburantMax = 0; if (n.carburantNonRaffine !== undefined) n.carburantNonRaffine = 0;
      return `${base}${sv === 5 ? plusCoque(1) : sv === 6 ? plusCoque(de()) : ''}`;
    }
    case 'arme': {
      const touchees = sv <= 4 ? 1 : sv === 5 ? Math.ceil(de() / 2) : de();
      const etat = sv === 1 ? 'md-1' : sv === 2 ? 'desactivee' : 'detruite';
      const noms = [];
      for (let i = 0; i < touchees; i++) {
        const possibles = toutesLesArmes(n); if (!possibles.length) break;
        const x = possibles[(de() * 6 + de()) % possibles.length];
        if (sv <= 2) cr.retablir.armes.push([x.m.id, x.i, x.m.etats[x.i]]);
        x.m.etats[x.i] = etat; noms.push(C.ARMES[x.a].nom);
      }
      return `${base}${noms.length ? ` (${noms.join(', ')})` : ''}${sv >= 4 ? plusCoque(1) : ''}`;
    }
    case 'blindage': {
      const d = sv === 1 ? 1 : sv === 2 ? Math.ceil(de() / 2) : sv <= 4 ? de() : de() + de();
      n.blindage = Math.max(0, n.blindage - d);
      return `Blindage −${d} (${n.blindage})${sv >= 5 ? plusCoque(1) : ''}`;
    }
    case 'coque': {
      const d = somme(Array.from({ length: sv }, de));
      infliger(s, id, d, de, lignes, profondeur + 1);
      return `${sv}D (${d}) de dégâts sans blindage`;
    }
    case 'propulseur-m': {
      const avant = n.poussee;
      if (sv >= 2 && sv <= 4) n.poussee = Math.max(0, n.poussee - 1);
      if (sv >= 5) n.poussee = 0;
      cr.retablir.poussee += avant - n.poussee;
      return `${base} (Poussée ${n.poussee})${sv === 6 ? plusCoque(1) : ''}`;
    }
    case 'cargaison': {
      const pc = sv === 1 ? 10 : sv === 2 ? 10 * de() : sv === 3 ? 10 * (de() + de()) : 100;
      return `${Math.min(100, pc)} % de la cargaison détruite — à retirer de la soute à la main${sv >= 5 ? plusCoque(1) : ''}`;
    }
    case 'propulseur-s': {
      if (sv === 1) return base;
      if (sv === 2 && !n.propulseurSHorsService) cr.retablir.propulseurS = true;
      if (sv >= 3) cr.retablir.propulseurS = false;
      n.propulseurSHorsService = true;
      return `${base}${sv >= 4 ? plusCoque(1) : ''}`;
    }
    case 'equipage': {
      if (sv === 1) return `Un occupant (au hasard) subit 1D (${de()}) de dégâts — à appliquer dans Combat-OS`;
      if (sv === 2) return `Défaillance du support de vie dans 1D (${de()}) heures`;
      if (sv === 3) return `${de()} occupants (1D) subissent 2D de dégâts chacun — à appliquer dans Combat-OS`;
      if (sv === 4) return `Défaillance du support de vie dans 1D (${de()}) rounds`;
      return sv === 5 ? 'Tous les occupants subissent 3D de dégâts — à appliquer dans Combat-OS' : base;
    }
    case 'passerelle': {
      if (sv === 4 || sv === 6) { const a = de(), b = de(); return `Un poste de la passerelle (au hasard) détruit ; l’occupant subit 1D × 1D (${a} × ${b} = ${a * b}) de dégâts${sv === 6 ? plusCoque(1) : ''}`; }
      return base;
    }
    default: return base;
  }
}

/** Les armes utilisables d'une monture, du type choisi : identiques, elles tirent ensemble (p. 164). */
function armesQuiTirent(m, arme) {
  const idx = m.armes.map((a, i) => i).filter(i => m.armes[i] === arme && ['ok', 'md-1'].includes(m.etats[i]));
  return { nombre: idx.length, md: idx.some(i => m.etats[i] === 'md-1') ? -1 : 0 };
}
const vaisseauOuRien = v => { exiger(v, 'Aucun vaisseau.'); return v; };

/** Une monture spinale : tonnage de l'arme (Taille de base × facteur) au plus la moitié du vaisseau et sa taille maximale (Garde Haute p. 34-35). */
function exigerLaSpinale(n, m) {
  if (m.monture !== 'spinale') return;
  const a = C.ARMES[m.armes[0]]; if (!a) return;
  const t = a.taille * m.facteur;
  exiger(t <= a.tailleMax, `${a.nom} : ${t} t, au plus ${a.tailleMax} t (Garde Haute p. 35).`);
  exiger(t <= n.tonnage / 2, `${a.nom} : ${t} t, au plus la moitié des ${n.tonnage} t du vaisseau (Garde Haute p. 34).`);
}
/** Les réactions d'un round (batterie, répulseur, écran) : chacune une fois par round. */
const reactionPrise = (cote, cle, round) => cote.reactions.round === round && cote.reactions.utilisees.includes(cle);
function marquerReaction(cote, cle, round) {
  if (cote.reactions.round !== round) cote.reactions = { round, utilisees: [] };
  cote.reactions.utilisees.push(cle);
}
/**
 * **Modifier l'incidence des écrans** (Garde Haute p. 41) : contre une arme à mésons (écrans à mésons) ou à
 * fusion, ou une ogive nucléaire (amortisseurs) ; une fois par round ; Effet saisi pour les Voyageurs, tiré
 * pour un adversaire. Rend la réduction et si le trait Rayonnement tombe.
 */
function reactionDEcran(s, id, attaque, effetSaisi, de, lignes) {
  const k = s.combat, { n, cote, equipage, nom } = camp(s, id);
  const rien = { reduction: 0, retireRayonnement: false };
  for (const type of ['mesons', 'nucleaire']) {
    if (!C.ecranApplicable(type, attaque)) continue;
    const ecrans = n.armes.filter(m => m.armes.some((a, i) => C.ARMES[a].ecran === type && ['ok', 'md-1'].includes(m.etats[i]))).length;
    if (!ecrans) return rien;
    if (reactionPrise(cote, 'ecran', k.round)) { lignes.push(`Écrans de ${nom} déjà utilisés ce round (Garde Haute p. 41).`); return rien; }
    let effet;
    if (id === 'voyageurs') {
      if (effetSaisi === undefined || effetSaisi === null) return rien;
      exiger(entier(effetSaisi, -20, 20), 'Effet de l’écran invalide.'); effet = effetSaisi;
    } else effet = de() + de() + (equipage.artilleur ?? 0) - 8;
    marquerReaction(cote, 'ecran', k.round);
    if (effet < 0) { lignes.push(`Écrans de ${nom} : Artilleur (écrans) raté (Effet ${effet}).`); return rien; }
    const enDD = !!C.MUNITIONS[attaque.munition]?.dd;
    const des = Array.from({ length: C.desDeLEcran({ type, ecrans, enDD }) }, de);
    const reduction = C.reductionDeLEcran({ type, ecrans, des, effet, enDD });
    lignes.push(`${type === 'mesons' ? 'Écrans à mésons' : 'Amortisseurs nucléaires'} de ${nom} (${ecrans}), Effet ${effet} : −${reduction}${des.length ? '' : ' (il en faut cinq contre une arme en DD)'}, Rayonnement retiré (Garde Haute p. 41).`);
    return { reduction, retireRayonnement: des.length > 0 };
  }
  return rien;
}
/** Le trait Ion (Garde Haute p. 30) : l'Énergie baisse jusqu'à la fin du round indiqué, puis revient. */
function ioniser(s, id, pertes, rounds, lignes) {
  const k = s.combat, { n, cote, nom } = camp(s, id);
  const retire = Math.min(n.energie, pertes);
  n.energie -= retire;
  cote.ions = { energie: (cote.ions?.energie ?? 0) + retire, fin: Math.max(cote.ions?.fin ?? 0, k.round + rounds) };
  lignes.push(`Ions : ${nom} perd ${pertes} d’Énergie (reste ${n.energie} / ${n.energieMax}) jusqu’à la fin du round ${cote.ions.fin} (Garde Haute p. 30).`);
}

/** Au début de chaque round : la Poussée revient (surcharge comprise), le bonus de Leadership s'applique une fois. */
function debutDeRound(s) {
  const k = s.combat, vy = k.voyageurs;
  vy.pousseeRestante = s.vaisseau.poussee + vy.pousseeBonus; vy.pousseeBonus = 0;
  for (const a of k.adversaires) a.pousseeRestante = a.detruit ? 0 : a.poussee;
  // Les ions se dissipent (Garde Haute p. 30).
  for (const [cote, n] of [[vy, s.vaisseau], ...k.adversaires.map(x => [x, x])]) {
    if (cote.ions && k.round > cote.ions.fin) { n.energie = Math.min(n.energieMax, n.energie + cote.ions.energie); cote.ions = null; }
  }
}

/** L'ordre d'Initiative (le bonus de Leadership du round compris). */
export function ordreDuCombat(combat, vaisseau) {
  return [{ id: 'voyageurs', nom: vaisseau.nom, initiative: combat.voyageurs.initiative === null ? null : combat.voyageurs.initiative + (combat.round === combat.voyageurs.bonusRound ? combat.voyageurs.bonus : 0) },
    ...combat.adversaires.filter(a => !a.detruit).map(a => ({ id: a.id, nom: a.nom, initiative: a.initiative }))]
    .sort((x, y) => (y.initiative ?? -99) - (x.initiative ?? -99));
}

/** Les gestes du combat ; `false` si la commande n'en est pas un. */
function commandeDeCombat(s, id, c, de) {
  const v = s.vaisseau;
  const k = s.combat;
  const enCombat = () => exiger(k, 'Aucun combat en cours.');
  const NOMS_DES_PHASES = { manoeuvre: 'de manœuvre', attaque: 'd’attaque', actions: 'd’actions', preparation: 'de préparation' };
  const phase = (...ph) => { enCombat(); exiger(ph.includes(k.phase), `Pas en phase ${ph.map(p => NOMS_DES_PHASES[p]).join(' ou ')}.`); };
  const peutAgir = cid => exiger(!(k.round === 1 && camp(s, cid).cote.surpris), `${camp(s, cid).nom} est surpris : il n’agit pas au premier round (p. 161).`);
  const effetValide = e => exiger(entier(e, -20, 20), 'Effet de −20 à +20.');
  const d2 = () => [de(), de()];
  const lignes = [];
  const finir = premiere => { noter(s, [premiere, ...lignes].join(' ')); return true; };
  const navire = qui => { if (qui === 'voyageurs') return vaisseauOuRien(v); enCombat(); return camp(s, qui).n; };
  switch (id) {
    case 'combat-commencer': {
      forme(c, [], ['pilote', 'des']); vaisseauOuRien(v); exiger(!k, 'Un combat est déjà en cours.');
      exiger(c.pilote === undefined || entier(c.pilote, -3, 15), 'Pilote invalide.');
      s.combat = { round: 0, phase: 'preparation', voyageurs: { ...COTE_VIDE(), pilote: c.pilote ?? 1, pousseeBonus: 0, bonusRound: 0, surcharges: { propulseur: 0, generateur: 0 }, verrouille: [] },
        adversaires: [], salves: [], abordage: null };
      return finir(`Combat : ${v.nom} se prépare (rounds de six minutes, p. 160).`);
    }
    case 'adversaire': {
      forme(c, [], ['modele', 'nom', 'vaisseau', 'equipage', 'zone', 'escadron', 'des']); enCombat();
      exiger(k.adversaires.length < 12, 'Douze adversaires au plus.'); exiger(c.zone === undefined || C.ZONES.includes(c.zone), 'Zone de portée inconnue.');
      if (c.escadron !== undefined && c.escadron !== null) { forme(c.escadron, ['chasseurs']); exiger(entier(c.escadron.chasseurs, 2, 12), 'Un escadron compte de 2 à 12 chasseurs (p. 100).'); } else delete c.escadron;
      const a = nouvelAdversaire(c);
      validerCote(a, true); k.adversaires.push(a);
      return finir(`Adversaire : ${a.nom}${a.modele ? ` (${VAISSEAUX_DU_LIVRE.find(m => m.id === a.modele).nom})` : ''}, ${a.tonnage} t, à Portée ${C.NOM_DES_ZONES[a.zone]}.`);
    }
    case 'modifier-adversaire': {
      forme(c, ['id'], ['nom', 'equipage', 'zone', 'coque', 'blindage', 'poussee', 'surpris', 'des']);
      const a = camp(s, c.id).cote; exiger(c.id !== 'voyageurs');
      if (c.equipage) a.equipage = { ...a.equipage, ...c.equipage };
      for (const ch of ['nom', 'zone', 'coque', 'blindage', 'poussee', 'surpris']) if (Object.hasOwn(c, ch)) a[ch] = c[ch];
      if (Object.hasOwn(c, 'zone')) a.accumule = 0;
      validerCote(a, true); return true;
    }
    case 'retirer-adversaire': {
      forme(c, ['id'], ['des']); exiger(c.id !== 'voyageurs'); const a = camp(s, c.id).cote;
      k.adversaires = k.adversaires.filter(x => x !== a); k.salves = k.salves.filter(x => x.source !== a.id && x.cible !== a.id);
      k.voyageurs.verrouille = k.voyageurs.verrouille.filter(x => x !== a.id);
      if (k.abordage && [k.abordage.attaquant, k.abordage.defenseur].includes(a.id)) k.abordage = null;
      return finir(`${a.nom} quitte le combat.`);
    }
    case 'monture': {
      forme(c, ['vaisseau', 'monture'], ['arme', 'facteur', 'des']);
      const n = navire(c.vaisseau);
      exiger(Object.hasOwn(C.MONTURES, c.monture), 'Monture inconnue.');
      exiger(c.arme === undefined || C.armePermise(c.monture, c.arme), 'Arme impossible sur cette monture (Garde Haute p. 26-36).');
      exiger(c.facteur === undefined || entier(c.facteur, 1, 40), 'Facteur invalide.');
      exiger(c.monture !== 'spinale' || c.arme, 'Une monture spinale se pose avec son arme.');
      exiger(n.armes.length < 60, 'Trop de montures.');
      const neuve = nouvelleMonture(c.monture, c.arme ? [c.arme] : [], nouvelId('monture'), c.facteur ?? 1);
      exigerLaSpinale(n, neuve);
      const pris = n.armes.reduce((t, m) => t + C.pointsDeLaMonture(m), 0), max = C.pointsDEmport(n.tonnage), cout = C.pointsDeLaMonture(neuve);
      exiger(pris + cout <= max, `Points d’emport : ${pris} pris sur ${max} (un par 100 t de coque), il en faut ${cout} de plus (Garde Haute p. 26).`);
      n.armes.push(neuve);
      return finir(`${n.nom} : ${C.MONTURES[c.monture].nom.toLowerCase()}${c.arme ? ` (${C.ARMES[c.arme].nom}${c.monture === 'spinale' ? `, facteur ${neuve.facteur}` : ''})` : ''} ajoutée.`);
    }
    case 'retirer-monture': {
      forme(c, ['vaisseau', 'montureId'], ['des']); const n = navire(c.vaisseau);
      exiger(n.armes.some(m => m.id === c.montureId), 'Monture inconnue.');
      n.armes = n.armes.filter(m => m.id !== c.montureId); return true;
    }
    case 'armer': {
      forme(c, ['vaisseau', 'montureId', 'place', 'arme'], ['des']);
      const n = navire(c.vaisseau);
      const m = n.armes.find(x => x.id === c.montureId); exiger(m, 'Monture inconnue.');
      const def = C.MONTURES[m.monture];
      exiger(entier(c.place, 0, def.places - 1), 'Place invalide.');
      exiger(c.arme === null || C.armePermise(m.monture, c.arme), 'Arme impossible sur cette monture (p. 163 ; Garde Haute p. 26-36).');
      const avant = { missile: m.armes.find(a => C.ARMES[a]?.missile), sable: m.armes.includes('lance-sable') };
      if (c.place < m.armes.length) {
        if (c.arme === null) { m.armes.splice(c.place, 1); m.etats.splice(c.place, 1); } else { m.armes[c.place] = c.arme; m.etats[c.place] = 'ok'; }
      } else if (c.arme !== null) { m.armes.push(c.arme); m.etats.push('ok'); }
      if (m.monture === 'spinale') exigerLaSpinale(n, m);
      const missile = m.armes.find(a => C.ARMES[a]?.missile);
      if (!missile) { m.munitions = 0; m.munition = null; } else if (!avant.missile || !!C.ARMES[avant.missile].torpille !== !!C.ARMES[missile].torpille || C.ARMES[avant.missile].stock !== C.ARMES[missile].stock) {
        m.munitions = C.stockDeLaMonture(m.armes); m.munition = C.munitionParDefaut(missile);
      }
      if (!m.armes.includes('lance-sable')) m.sable = 0; else if (!avant.sable) m.sable = C.SABLE_PAR_TOURELLE;
      return true;
    }
    case 'charger': {
      forme(c, ['vaisseau', 'montureId', 'munition'], ['facteur', 'des']);
      const n = navire(c.vaisseau);
      const m = n.armes.find(x => x.id === c.montureId); exiger(m, 'Monture inconnue.');
      if (c.facteur !== undefined) {
        exiger(m.monture === 'spinale' && entier(c.facteur, 1, 40), 'Seule une monture spinale a un facteur.');
        const avant = m.facteur; m.facteur = c.facteur;
        try { exigerLaSpinale(n, m); } catch (e) { m.facteur = avant; throw e; }
      }
      if (c.munition !== null) {
        const missile = m.armes.find(a => C.ARMES[a]?.missile); exiger(missile, 'Cette monture ne tire ni missile ni torpille.');
        exiger(C.munitionsPossibles(missile).includes(c.munition), `${C.MUNITIONS[c.munition]?.nom ?? 'Cette munition'} ne se tire pas depuis ${C.ARMES[missile].nom.toLowerCase()}.`);
        exiger(!k || k.phase !== 'attaque', 'On recharge hors de la phase d’attaque.');
        m.munition = c.munition; m.munitions = C.stockDeLaMonture(m.armes);
        return finir(`${n.nom} charge ${m.munitions} × ${C.MUNITIONS[c.munition].nom.toLowerCase()} (NT ${C.MUNITIONS[c.munition].nt}, Garde Haute p. 36-40).`);
      }
      return true;
    }
    case 'initiative': {
      forme(c, ['total'], ['tactique', 'pilote', 'surpris', 'des']); phase('preparation');
      exiger(entier(c.total, 2, 40), 'Total de 2D + Pilote invalide.');
      exiger(c.tactique === undefined || c.tactique === null || entier(c.tactique, -20, 20), 'Effet de Tactique invalide.');
      exiger(k.adversaires.length > 0, 'Ajoutez d’abord un adversaire.');
      const vy = k.voyageurs;
      if (c.pilote !== undefined) { exiger(entier(c.pilote, -3, 15), 'Pilote invalide.'); vy.pilote = c.pilote; }
      vy.surpris = !!c.surpris;
      vy.initiative = c.total + v.poussee + (c.tactique ?? 0);
      const l = [`${v.nom} : ${c.total} + Poussée ${v.poussee}${c.tactique ? ` + Tactique ${c.tactique}` : ''} = ${vy.initiative}`];
      for (const a of k.adversaires) {
        const j = d2(), t = a.equipage.tactique === null ? 0 : de() + de() + a.equipage.tactique - 8;
        a.initiative = j[0] + j[1] + (a.equipage.pilote ?? 0) + a.poussee + t;
        l.push(`${a.nom} : 2D (${j.join(' + ')}) + Pilote ${a.equipage.pilote ?? 0} + Poussée ${a.poussee}${a.equipage.tactique !== null ? ` + Tactique ${t}` : ''} = ${a.initiative}${a.surpris ? ' (surpris)' : ''}`);
      }
      k.round = 1; k.phase = 'manoeuvre'; debutDeRound(s);
      return finir(`Initiative (2D + Pilote + Poussée + Effet de Tactique, p. 161) — ${l.join(' ; ')}.`);
    }
    case 'phase-suivante': {
      forme(c, [], ['des']); enCombat(); exiger(k.phase !== 'preparation', 'Lancez d’abord l’Initiative.');
      if (k.phase === 'manoeuvre') k.phase = 'attaque';
      else if (k.phase === 'attaque') k.phase = 'actions';
      else { k.round += 1; k.phase = 'manoeuvre'; debutDeRound(s); }
      const arrivent = k.phase === 'attaque' ? k.salves.filter(x => x.arrivee <= k.round).length : 0;
      return finir(`Round ${k.round}, phase ${NOMS_DES_PHASES[k.phase]}.${arrivent ? ` ${arrivent} salve${arrivent > 1 ? 's' : ''} frappe${arrivent > 1 ? 'nt' : ''} ce round.` : ''}`);
    }
    case 'manoeuvre': {
      forme(c, ['vaisseau', 'poussee', 'sens'], ['adversaire', 'des']); phase('manoeuvre'); peutAgir(c.vaisseau);
      exiger(entier(c.poussee, 1, 30) && ['rapprocher', 'eloigner'].includes(c.sens), 'Mouvement invalide.');
      const qui = camp(s, c.vaisseau);
      exiger(qui.cote.pousseeRestante >= c.poussee, `${qui.nom} n’a que ${qui.cote.pousseeRestante} de Poussée ce round.`);
      const autre = c.vaisseau === 'voyageurs' ? camp(s, c.adversaire).cote : qui.cote;
      qui.cote.pousseeRestante -= c.poussee;
      const avant = autre.zone, r = C.deplacer(autre.zone, autre.accumule, c.sens === 'rapprocher' ? c.poussee : -c.poussee);
      autre.zone = r.zone; autre.accumule = r.accumule;
      if (avant !== r.zone && C.enCombatRapproche(r.zone)) lignes.push(`Portée ${C.NOM_DES_ZONES[r.zone]} : le combat rapproché (rounds de 6 s, Pilote opposé, p. 168) se règle à la main.`);
      return finir(`${qui.nom} ${c.sens === 'rapprocher' ? 'se rapproche' : 's’éloigne'} de ${c.vaisseau === 'voyageurs' ? autre.nom : v.nom} (Poussée ${c.poussee}) : Portée ${C.NOM_DES_ZONES[r.zone]}${r.accumule ? ` (${Math.abs(r.accumule)} / ${C.POUSSEE_DE_LA_ZONE[r.zone]} vers la suivante)` : ''} (p. 161-162).`);
    }
    default: return commandeDeCombatSuite(s, id, c, de, { v, k, phase, peutAgir, effetValide, d2, lignes, finir });
  }
}

/** La suite des gestes du combat : attaques, salves, réactions, actions, abordage, fin. */
function commandeDeCombatSuite(s, id, c, de, { v, k, phase, peutAgir, effetValide, d2, lignes, finir }) {
  switch (id) {
    case 'attaque': {
      forme(c, ['source', 'montureId'], ['arme', 'cible', 'effet', 'tirCible', 'evitement', 'sable', 'ecran', 'des']); phase('attaque'); peutAgir(c.source);
      const src = camp(s, c.source);
      exiger(!(c.source !== 'voyageurs' && src.cote.detruit), `${src.nom} est détruit.`);
      const cibleId = c.source === 'voyageurs' ? c.cible : 'voyageurs';
      const cib = camp(s, cibleId);
      exiger(!(cibleId !== 'voyageurs' && cib.cote.detruit), `${cib.nom} est détruit.`);
      const m = src.n.armes.find(x => x.id === c.montureId); exiger(m, 'Monture inconnue.');
      const tire = a => !!C.ARMES[a]?.portee && !C.ARMES[a].repulseur;
      const arme = c.arme ?? m.armes.find((a, i) => tire(a) && ['ok', 'md-1'].includes(m.etats[i]));
      exiger(arme && tire(arme) && m.armes.includes(arme), 'Aucune arme qui tire sur cette monture.');
      const def = C.ARMES[arme];
      const { nombre, md: mdEtat } = armesQuiTirent(m, arme); exiger(nombre > 0, 'Ces armes sont hors d’usage.');
      const zone = zoneEntre(s, c.source, cibleId);
      exiger(C.aPortee(arme, zone), `${def.nom} : hors de portée à ${C.NOM_DES_ZONES[zone]} (p. 163).`);
      exiger(def.famille !== 'spinale' || cib.n.tonnage >= 2000, 'Une arme spinale ne vise pas un vaisseau de moins de 2 000 t (Garde Haute p. 34).');
      const esc = src.cote.escadron, chasseurs = esc ? esc.chasseurs - esc.perdus : 1;
      // Les missiles et les torpilles partent en salve (p. 167) : tous ceux d'un vaisseau contre une cible dans le round n'en font qu'une.
      if (def.missile) {
        const tires = def.salve * nombre;
        exiger(m.munitions >= tires, `Plus assez de ${def.torpille ? 'torpilles' : 'missiles'} : rechargez (p. 163).`);
        m.munitions -= tires;
        const munition = m.munition ?? C.munitionParDefaut(arme), mu = C.MUNITIONS[munition];
        const total = tires * chasseurs, vol = C.roundsDeVol(zone, mu.poussee);
        const deja = k.salves.find(x => x.source === c.source && x.cible === cibleId && x.arrivee === k.round + vol && x.lointaine === (zone === 'lointaine') && x.munition === munition && x.famille === def.famille);
        if (deja) deja.missiles += total;
        else k.salves.push({ id: nouvelId('salve'), source: c.source, cible: cibleId, missiles: total, arrivee: k.round + vol, lointaine: zone === 'lointaine', ntTireur: src.n.nt,
          guerreElectronique: -1, munition, lancement: k.round, famille: def.famille });
        return finir(`${src.nom} lance ${total} × ${mu.nom.toLowerCase()} sur ${cib.nom} (Portée ${C.NOM_DES_ZONES[zone]}, Poussée ${mu.poussee}) : ${vol ? `impact au round ${k.round + vol}` : 'impact ce round'} ; détection par Électronique (capteurs) Routine (6+) (p. 167 ; Garde Haute p. 37).`);
      }
      // L'Effet : saisi pour les Voyageurs (le joueur a lancé avec les MD affichés), tiré pour un adversaire.
      const evitement = cibleId === 'voyageurs' ? (c.evitement ? k.voyageurs.pilote : 0) : (cib.cote.pousseeRestante > 0 ? cib.equipage.pilote ?? 0 : 0);
      if (cibleId === 'voyageurs' && c.evitement) { exiger(k.voyageurs.pousseeRestante > 0, 'Plus de Poussée pour l’évitement.'); k.voyageurs.pousseeRestante -= 1; }
      if (cibleId !== 'voyageurs' && cib.cote.pousseeRestante > 0) cib.cote.pousseeRestante -= 1;
      let effet, detail;
      if (c.source === 'voyageurs') {
        effetValide(c.effet);
        exiger(c.tirCible === undefined || (Object.hasOwn(C.NOM_DES_LOCALISATIONS, c.tirCible) && C.rangDeZone(zone) <= C.rangDeZone('courte')), 'Tir ciblé : Portée Courte ou moins (p. 164).');
        effet = c.effet - evitement; detail = `Effet ${c.effet}${evitement ? `, évitement de ${cib.nom} −${evitement}` : ''}`;
      } else {
        const md = C.mdDAttaque({ zone, arme, tonnageCible: v.tonnage, evitement, tonnageTireur: src.n.tonnage, chasseurs }).md + mdEtat;
        const j = d2(); effet = j[0] + j[1] + (src.equipage.artilleur ?? 0) + md - 8;
        detail = `2D (${j.join(' + ')}) + Artilleur ${src.equipage.artilleur ?? 0} ${md >= 0 ? '+' : '−'} ${Math.abs(md)} = ${effet + 8}, Effet ${effet}`;
      }
      const titre = `${src.nom} tire (${nombre > 1 ? `${nombre} × ` : ''}${def.nom}${m.monture === 'spinale' ? `, facteur ${m.facteur}` : ''}) sur ${cib.nom} : ${detail}`;
      if (effet < 0) return finir(`${titre} — manqué.`);
      const nbDes = def.des * (m.monture === 'spinale' ? m.facteur : 1);
      // Le trait Ion (Garde Haute p. 30) : les dégâts, sans blindage, sont retirés de l'Énergie.
      if (def.ion) {
        const des = Array.from({ length: nbDes }, de);
        const pertes = (somme(des) + (nombre - 1) * def.des + effet) * C.multiplicateurDe(arme) * (esc ? Math.max(1, effet) : 1);
        ioniser(s, cibleId, pertes, C.roundsDIons(effet, Math.ceil(de() / 2)), lignes);
        return finir(`${titre} — touché.`);
      }
      // Le sable (p. 166 ; Garde Haute p. 38 : lasers, armes à énergie, particules) : saisi pour les Voyageurs, tiré pour un adversaire.
      let sable = 0;
      if (def.sablable) {
        const lance = cib.n.armes.find(x => x.sable > 0 && x.armes.some((a, i) => a === 'lance-sable' && ['ok', 'md-1'].includes(x.etats[i])));
        const tente = cibleId === 'voyageurs' ? c.sable !== undefined && c.sable !== null : true;
        if (lance && tente) {
          const e = cibleId === 'voyageurs' ? c.sable : de() + de() + (cib.equipage.artilleur ?? 0) - 8;
          exiger(entier(e, -20, 20), 'Effet du sable invalide.');
          lance.sable -= 1;
          if (e >= 0) { const d = de(); sable = d + e; lignes.push(`Sable : blindage +${sable} (1D ${d} + Effet ${e}, p. 166).`); } else lignes.push('Sable dispersé trop tard.');
        }
      }
      const ecran = reactionDEcran(s, cibleId, { arme }, c.ecran, de, lignes);
      const des = Array.from({ length: nbDes }, de);
      let net;
      if (esc) {
        net = C.degatsDeLEscadron({ arme, des, effet, blindage: cib.n.blindage, sable: sable + ecran.reduction });
        lignes.push(`Dégâts de l’escadron (${chasseurs} chasseurs, Garde Haute p. 101) : (${nbDes}D (${des.join(' + ')}) − blindage ${C.blindageContre(arme, cib.n.blindage)}${sable ? ` − sable ${sable}` : ''}${ecran.reduction ? ` − écran ${ecran.reduction}` : ''}) × Effet ${effet} = ${net}.`);
      } else {
        const r = C.degatsDirects({ arme, nombre, des, effet, blindage: cib.n.blindage, sable, ecran: ecran.reduction });
        net = r.net;
        const bl = C.blindageContre(arme, cib.n.blindage);
        lignes.push(`Dégâts : ${nbDes}D (${des.length > 12 ? somme(des) : des.join(' + ')})${nombre > 1 ? ` + ${(nombre - 1) * def.des}` : ''} + ${effet} = ${r.brut}${def.pourcentBlindage ? ` − ${def.pourcentBlindage * cib.n.blindage} % (blindage ${cib.n.blindage})` : ` − blindage ${bl}${def.ap || def.sansBlindage ? ` (${def.sansBlindage ? 'mésons : sans blindage' : `AP ${def.ap}`})` : ''}`}${sable ? ` − sable ${sable}` : ''}${ecran.reduction ? ` − écran ${ecran.reduction}` : ''}${C.multiplicateurDe(arme) > 1 ? `, × ${C.multiplicateurDe(arme)}` : ''} = ${net}.`);
      }
      if (def.rayonnement && !ecran.retireRayonnement && net > 0) lignes.push('Rayonnement : 2D × 60 rads à qui se trouve à 10 m de l’impact (Garde Haute p. 31).');
      infliger(s, cibleId, net, de, lignes);
      if (effet >= 6 && net > 0 && cib.n.coque > 0) {
        if (C.critiquePossible(def.famille, cib.n.tonnage)) coupCritique(s, cibleId, effet - 5, de, lignes, c.tirCible ?? null);
        else lignes.push(`Pas de coup critique par l’Effet : ${cib.nom} (${cib.n.tonnage} t) y échappe contre cette arme (Garde Haute p. 27).`);
      }
      lignes.push(`${cib.nom} : Coque ${cib.n.coque} / ${cib.n.coqueMax}.`);
      return finir(`${titre} — touché.`);
    }
    case 'contre-mesure': {
      forme(c, ['salveId', 'type'], ['effet', 'montureId', 'des']);
      exiger(['guerre-electronique', 'bout-portant', 'batterie', 'repulseur'].includes(c.type), 'Contre-mesure inconnue.');
      phase(c.type === 'guerre-electronique' ? 'actions' : 'attaque');
      const salve = k.salves.find(x => x.id === c.salveId); exiger(salve, 'Salve inconnue.');
      const def = camp(s, salve.cible), mu = C.MUNITIONS[salve.munition];
      const nomSalve = mu.torpille ? 'torpille' : 'missile';
      if (c.type === 'batterie' || c.type === 'repulseur') {
        const m = def.n.armes.find(x => x.id === c.montureId); exiger(m, 'Monture inconnue.');
        const arme = m.armes.find((a, i) => (c.type === 'batterie' ? C.ARMES[a].famille === 'batterie' : C.ARMES[a].repulseur) && ['ok', 'md-1'].includes(m.etats[i]));
        exiger(arme, c.type === 'batterie' ? 'Aucune batterie de défense en état sur cette monture.' : 'Aucune baie de répulseur en état sur cette monture.');
        exiger(salve.arrivee <= k.round, 'La défense ne vise qu’une salve qui frappe ce round.');
        exiger(!reactionPrise(def.cote, m.id, k.round), `${C.ARMES[arme].nom} a déjà servi ce round.`);
        let retires;
        if (c.type === 'batterie') {
          const des = Array.from({ length: C.ARMES[arme].interception }, de);
          retires = Math.min(salve.missiles, C.interceptionDeLaBatterie({ batterie: arme, des, munition: salve.munition }));
          lignes.push(`${C.ARMES[arme].nom} : ${des.length}D (${des.join(' + ')})${mu.mdDefense ? ` ${mu.mdDefense}` : ''}${C.ARMES[arme].gauss && mu.poussee >= 12 ? ` (Gauss contre Poussée ${mu.poussee})` : ''}${mu.torpille ? ', moitié contre des torpilles' : ''} (Garde Haute p. 40).`);
        } else {
          let effet;
          if (salve.cible === 'voyageurs') { effetValide(c.effet); effet = c.effet; } else effet = de() + de() + (def.equipage.artilleur ?? 0) - 8;
          const d = de();
          retires = effet < 0 ? 0 : Math.min(salve.missiles, d * effet * C.ARMES[arme].repulseur);
          lignes.push(`Répulseur, Artilleur Effet ${effet} : ${effet < 0 ? 'raté' : `1D (${d}) × ${effet}${C.ARMES[arme].repulseur > 1 ? ` × ${C.ARMES[arme].repulseur}` : ''}`} (Garde Haute p. 34).`);
        }
        marquerReaction(def.cote, m.id, k.round);
        salve.missiles -= retires;
        if (!salve.missiles) k.salves = k.salves.filter(x => x !== salve);
        return finir(`Défense de ${def.nom} : ${retires} ${nomSalve}${retires > 1 ? 's' : ''} détruit${retires > 1 ? 's' : ''}${salve.missiles ? `, ${salve.missiles} restent` : ' — la salve est neutralisée'}.`);
      }
      const tourellesLaser = def.n.armes.filter(m => C.MONTURES[m.monture].tourelle && m.armes.some((a, i) => C.ARMES[a].laser && ['ok', 'md-1'].includes(m.etats[i])));
      if (c.type === 'guerre-electronique') {
        exiger(salve.guerreElectronique !== k.round, 'Une seule guerre électronique par salve et par round (p. 167).');
        salve.guerreElectronique = k.round; def.cote.derniereGE = k.round;
      } else {
        exiger(salve.arrivee <= k.round, 'La défense à bout portant ne vise qu’une salve qui frappe ce round (p. 165).');
        exiger(tourellesLaser.length, 'Il faut un laser en tourelle (p. 165).');
      }
      let effet;
      if (salve.cible === 'voyageurs') { effetValide(c.effet); effet = c.effet; } else {
        const lasers = Math.max(0, ...tourellesLaser.map(m => m.armes.filter((a, i) => C.ARMES[a].laser && ['ok', 'md-1'].includes(m.etats[i])).length));
        effet = c.type === 'guerre-electronique' ? de() + de() + (def.equipage.electronique ?? 0) - 10 : de() + de() + (def.equipage.artilleur ?? 0) + Math.max(0, lasers - 1) + C.mdDeDefenseContre(salve.munition) - 8;
      }
      // Contre des torpilles, la défense à bout portant ne retire que la moitié de son Effet (Garde Haute p. 39).
      const utile = c.type === 'bout-portant' && mu.torpille ? Math.floor(effet / 2) : effet;
      const retires = Math.max(0, Math.min(salve.missiles, utile));
      salve.missiles -= retires;
      if (!salve.missiles) k.salves = k.salves.filter(x => x !== salve);
      const nom = c.type === 'guerre-electronique' ? 'Guerre électronique (Électronique (capteurs) Difficile 10+)' : 'Défense à bout portant (Artilleur)';
      return finir(`${nom} de ${def.nom}, Effet ${effet}${utile !== effet ? ` (moitié contre des torpilles : ${utile})` : ''} : ${retires} ${nomSalve}${retires > 1 ? 's' : ''} détruit${retires > 1 ? 's' : ''}${salve.missiles ? `, ${salve.missiles} restent` : ' — la salve est neutralisée'} (p. 165-167).`);
    }
    case 'impact': {
      forme(c, ['salveId'], ['evitement', 'ecran', 'des']); phase('attaque');
      const salve = k.salves.find(x => x.id === c.salveId); exiger(salve, 'Salve inconnue.');
      exiger(salve.arrivee <= k.round, `Cette salve frappe au round ${salve.arrivee}.`);
      const cib = camp(s, salve.cible), src = camp(s, salve.source), mu = C.MUNITIONS[salve.munition];
      k.salves = k.salves.filter(x => x !== salve);
      // L'attrition en vol (Garde Haute p. 37), puis les ogives multiples, triplées juste avant le jet (p. 38).
      const restants = C.apresAttrition(salve.missiles, k.round - salve.lancement, salve.munition);
      if (restants < salve.missiles) lignes.push(`Attrition : ${salve.missiles} → ${restants} après ${k.round - salve.lancement} rounds de vol (moitié par tranche de cinq, Garde Haute p. 37).`);
      if (!restants) return finir(`La salve de ${src.nom} se perd en route.`);
      const n = mu.x3 ? restants * 3 : restants;
      if (mu.x3) lignes.push(`Ogives multiples : ${restants} × 3 = ${n}.`);
      if (mu.antiRadiation && !(cib.cote.derniereGE >= 0 && cib.cote.derniereGE >= k.round - 1)) return finir(`Torpilles anti-radiation sur ${cib.nom} : aucune guerre électronique ce round ni au précédent — manquées (Garde Haute p. 39).`);
      let evitement = 0;
      if (salve.cible === 'voyageurs' && c.evitement) { exiger(k.voyageurs.pousseeRestante > 0, 'Plus de Poussée pour l’évitement.'); k.voyageurs.pousseeRestante -= 1; evitement = k.voyageurs.pilote; }
      if (salve.cible !== 'voyageurs' && cib.cote.pousseeRestante > 0) { cib.cote.pousseeRestante -= 1; evitement = cib.equipage.pilote ?? 0; }
      const zone = zoneEntre(s, salve.source, salve.cible);
      const { md } = C.mdDeLaSalve({ missiles: n, ntTireur: salve.ntTireur, ntCible: cib.n.nt, zone, lointaine: salve.lointaine, evitement, munition: salve.munition, tonnageCible: cib.n.tonnage });
      const j = d2(), effet = j[0] + j[1] + md - 8;
      const titre = `Salve de ${src.nom} (${n} × ${mu.nom.toLowerCase()}) sur ${cib.nom} : 2D (${j.join(' + ')}) ${md >= 0 ? '+' : '−'} ${Math.abs(md)} = ${effet + 8}, Effet ${effet}`;
      if (effet < 0 || cib.n.coque === 0) return finir(`${titre} — manquée.`);
      if (mu.ion) {
        const des = Array.from({ length: mu.ion[0] }, de);
        ioniser(s, salve.cible, somme(des) * mu.ion[1] * effet, Math.max(1, effet), lignes);
        lignes.push(`(${mu.ion[0]}D (${des.join(' + ')}) × ${mu.ion[1]} × Effet ${effet}, Garde Haute p. 37-39.)`);
        return finir(`${titre} — touché.`);
      }
      if (!mu.des) return finir(`${titre} — touché : ${mu.note}.`);
      const ecran = reactionDEcran(s, salve.cible, { munition: salve.munition }, c.ecran, de, lignes);
      const des = Array.from({ length: mu.des }, de);
      const net = C.degatsDeLaSalve({ des, effet, missiles: n, blindage: cib.n.blindage, munition: salve.munition, ecran: ecran.reduction });
      lignes.push(`Dégâts : (${mu.des}${mu.dd ? 'DD' : 'D'} (${des.join(' + ')}${mu.dd ? ' × 10' : ''}) − blindage ${Math.max(0, cib.n.blindage - (mu.ap ?? 0))}${ecran.reduction ? ` − écran ${ecran.reduction}` : ''}) × ${Math.min(effet, n)} = ${net} (p. 168).`);
      if (mu.rayonnement && !ecran.retireRayonnement && net > 0) lignes.push('Rayonnement : 2D × 60 rads à qui se trouve à 10 m de l’impact (Garde Haute p. 31).');
      if (mu.note) lignes.push(`${mu.nom} : ${mu.note}.`);
      infliger(s, salve.cible, net, de, lignes);
      if (effet >= 6 && net > 0 && cib.n.coque > 0) {
        if (C.critiquePossible(salve.famille, cib.n.tonnage)) coupCritique(s, salve.cible, effet - 5, de, lignes);
        else lignes.push(`Pas de coup critique par l’Effet : ${cib.nom} (${cib.n.tonnage} t) y échappe (Garde Haute p. 27).`);
      }
      lignes.push(`${cib.nom} : Coque ${cib.n.coque} / ${cib.n.coqueMax}.`);
      return finir(`${titre} — touché.`);
    }
    case 'reparation': {
      forme(c, ['vaisseau', 'localisation'], ['effet', 'des']); phase('actions'); peutAgir(c.vaisseau);
      const qui = camp(s, c.vaisseau);
      const cr = qui.n.critiques[c.localisation]; exiger(cr && !cr.reparee, 'Aucun coup critique à réparer ici.');
      exiger(c.localisation !== 'coque', 'Les dégâts de coque ne se réparent pas en combat (p. 166).');
      const md = cr.rounds - cr.severite;
      let effet;
      if (c.vaisseau === 'voyageurs') { effetValide(c.effet); effet = c.effet; } else effet = de() + de() + (qui.equipage.ingenieur ?? 0) + md - 8;
      if (effet < 0) {
        cr.rounds += 1;
        return finir(`Réparation de ${C.NOM_DES_LOCALISATIONS[c.localisation]} sur ${qui.nom} (Ingénieur Moyenne (8+), MD ${md >= 0 ? '+' : '−'}${Math.abs(md)}), Effet ${effet} : ratée ; MD+1 au round suivant (p. 166).`);
      }
      const r = cr.retablir;
      qui.n.poussee = Math.min(qui.n.pousseeMax, qui.n.poussee + r.poussee);
      qui.n.energie = Math.min(qui.n.energieMax, qui.n.energie + r.energie);
      if (r.propulseurS) qui.n.propulseurSHorsService = false;
      for (const [mid, i, etat] of r.armes) { const m = qui.n.armes.find(x => x.id === mid); if (m && m.etats[i] && m.etats[i] !== 'detruite') m.etats[i] = etat; }
      cr.reparee = true; cr.retablir = { poussee: 0, energie: 0, propulseurS: false, armes: [] };
      return finir(`Réparation rapide de ${C.NOM_DES_LOCALISATIONS[c.localisation]} sur ${qui.nom}, Effet ${effet} : l’effet est suspendu ${de()} heures (1D) ; la coque et ce qui est détruit restent (p. 166).`);
    }
    case 'surcharge': {
      forme(c, ['type', 'effet'], ['des']); phase('actions'); peutAgir('voyageurs'); effetValide(c.effet);
      exiger(['propulseur', 'generateur'].includes(c.type), 'Propulseur ou générateur.');
      const vy = k.voyageurs; vy.surcharges[c.type] += 1;
      const nom = c.type === 'propulseur' ? 'Propulseur-M' : 'générateur';
      if (c.effet >= 0) {
        if (c.type === 'propulseur') vy.pousseeBonus = 1;
        return finir(`Surcharge du ${nom} (Ingénieur Difficile (10+), Effet ${c.effet}) : ${c.type === 'propulseur' ? 'Poussée +1' : 'Énergie +10 %'} au round suivant ; la prochaine tentative à MD−${2 * vy.surcharges[c.type]} (p. 166).`);
      }
      if (c.effet <= -6) coupCritique(s, 'voyageurs', 1, de, lignes, c.type === 'propulseur' ? 'propulseur-m' : 'generateur');
      return finir(`Surcharge du ${nom} ratée (Effet ${c.effet})${c.effet <= -6 ? ' : coup critique de Sévérité 1 (p. 166).' : '.'}`);
    }
    case 'recharger': {
      forme(c, ['vaisseau', 'montureId'], ['des']); phase('actions');
      const qui = camp(s, c.vaisseau); const m = qui.n.armes.find(x => x.id === c.montureId); exiger(m, 'Monture inconnue.');
      const missile = m.armes.find(a => C.ARMES[a]?.missile);
      exiger(missile || m.armes.includes('lance-sable'), 'Rien à recharger.');
      if (missile) m.munitions = C.stockDeLaMonture(m.armes);
      if (m.armes.includes('lance-sable')) m.sable = C.SABLE_PAR_TOURELLE;
      return finir(`${qui.nom} recharge sa ${C.MONTURES[m.monture].nom.toLowerCase()} (${missile ? `${m.munitions} × ${C.MUNITIONS[m.munition].nom.toLowerCase()}` : ''}${missile && m.armes.includes('lance-sable') ? ' ; ' : ''}${m.armes.includes('lance-sable') ? '20 conteneurs de sable' : ''} ; p. 163, Garde Haute p. 36-40).`);
    }
    case 'leadership': {
      forme(c, ['effet'], ['des']); phase('actions'); effetValide(c.effet);
      k.voyageurs.bonus = c.effet; k.voyageurs.bonusRound = k.round + 1;
      return finir(`Leadership du capitaine, Effet ${c.effet} : Initiative ${c.effet >= 0 ? '+' : '−'}${Math.abs(c.effet)} au round ${k.round + 1} seulement (p. 166).`);
    }
    case 'verrouillage': {
      forme(c, ['cible', 'effet'], ['des']); phase('actions'); effetValide(c.effet); exiger(c.cible !== 'voyageurs');
      const a = camp(s, c.cible).cote;
      if (c.effet >= 0 && !k.voyageurs.verrouille.includes(a.id)) k.voyageurs.verrouille.push(a.id);
      return finir(c.effet >= 0 ? `Cible verrouillée : ${a.nom}, MD+2 aux attaques contre elle (p. 166).` : `Verrouillage de ${a.nom} raté.`);
    }
    case 'abordage': {
      forme(c, ['attaquant', 'defenseur'], ['mdAttaquant', 'mdDefenseur', 'des']); phase('actions');
      exiger([c.attaquant, c.defenseur].includes('voyageurs') && c.attaquant !== c.defenseur, 'Un abordage oppose les Voyageurs à un adversaire.');
      const adv = camp(s, c.attaquant === 'voyageurs' ? c.defenseur : c.attaquant);
      exiger(adv.cote.zone === 'adjacente', 'L’abordage demande la Portée Adjacente (p. 170).');
      exiger(!adv.cote.detruit, `${adv.nom} est détruit.`);
      const cles = x => [...new Set((Array.isArray(x) ? x : []).filter(m => Object.hasOwn(C.MD_D_ABORDAGE, m)))];
      const suite = k.abordage && k.abordage.attaquant === c.attaquant && k.abordage.defenseur === c.defenseur ? k.abordage : null;
      exiger(!k.abordage || suite, 'Un autre abordage est en cours.');
      exiger(!suite || k.round >= suite.prochain, `L’abordage se résout de nouveau au round ${suite?.prochain}.`);
      // « Le défenseur n'a pas de marines en poste » (−2) se compte au défenseur ; les avantages, à chacun.
      const mdDe = (x, ...exclus) => cles(x).filter(m => !exclus.includes(m)).reduce((t, m) => t + C.MD_D_ABORDAGE[m].md, 0);
      const mdA = mdDe(c.mdAttaquant, 'sansMarines') + (suite?.bonusAttaquant ?? 0);
      const mdD = mdDe(c.mdDefenseur) + (suite?.bonusDefenseur ?? 0);
      const ja = d2(), jd = d2(), total = ja[0] + ja[1] + mdA - (jd[0] + jd[1] + mdD);
      const issue = C.issueDeLAbordage(total);
      const att = camp(s, c.attaquant), dfd = camp(s, c.defenseur);
      const suiteLignes = [];
      if (issue.coque) {
        const d = Array.from({ length: issue.coque }, de).reduce((t, x) => t + x, 0);
        suiteLignes.push(`${dfd.nom} perd ${issue.coque}D (${d}) de Coque${issue.coque === 1 ? ', sans blindage' : ''}.`);
        infliger(s, c.defenseur, d, de, suiteLignes);
      }
      if (issue.fin) k.abordage = null;
      else { const r = de(); k.abordage = { attaquant: c.attaquant, defenseur: c.defenseur, bonusAttaquant: issue.bonusAttaquant ?? 0, bonusDefenseur: issue.bonusDefenseur ?? 0, prochain: k.round + r }; suiteLignes.push(`Reprise au round ${k.round + r} (1D).`); }
      lignes.push(...suiteLignes);
      return finir(`Abordage de ${att.nom} sur ${dfd.nom} : 2D (${ja.join(' + ')}) ${mdA >= 0 ? '+' : '−'} ${Math.abs(mdA)} contre 2D (${jd.join(' + ')}) ${mdD >= 0 ? '+' : '−'} ${Math.abs(mdD)}, différence ${total} — ${issue.texte} (p. 170).`);
    }
    case 'combat-terminer': {
      forme(c, [], ['des']); exiger(k, 'Aucun combat en cours.');
      const crit = Object.entries(v.critiques);
      s.combat = null;
      return finir(`Fin du combat (round ${k.round}) : ${v.nom}, Coque ${v.coque} / ${v.coqueMax}${crit.length ? ` ; critiques : ${crit.map(([l, x]) => `${C.NOM_DES_LOCALISATIONS[l]} ${x.severite}${x.reparee ? ' (réparé)' : ''}`).join(', ')}` : ''}.`);
    }
    case 'effacer-critiques': {
      forme(c, [], ['des']); vaisseauOuRien(v); exiger(!k, 'Terminez d’abord le combat.');
      v.critiques = {};
      return finir(`${v.nom} : coups critiques réparés au chantier (p. 155).`);
    }
    default: return false;
  }
}

// ——— L'atlas des mondes (TRV-M4) ———

function validerProposition(p) {
  forme(p, ['hex', 'monde', 'ambre', 'ntSousLeMinimum', 'jets']);
  exiger(A.hexValide(p.hex) && typeof p.ambre === 'boolean' && typeof p.ntSousLeMinimum === 'boolean' && Array.isArray(p.jets) && p.jets.length <= 12
    && p.jets.every(j => texte(j, 120)));
  validerMonde({ ...p.monde, id: 'proposition', nom: 'Proposition', ...ATLAS_PROPOSE(p) });
}
const ATLAS_PROPOSE = p => ({ hex: p.hex, provenance: 'livre', connu: false, notes: '' });
function validerAtlas(a, mondes) {
  forme(a, ['nom', 'densite', 'voies', 'proposition']);
  exiger(texte(a.nom, 60) && Object.hasOwn(A.DENSITES, a.densite) && Array.isArray(a.voies) && a.voies.length <= 300 && Array.isArray(a.proposition) && a.proposition.length <= 80);
  const occupes = new Set(mondes.map(m => m.hex).filter(Boolean));
  for (const v of a.voies) exiger(Array.isArray(v) && v.length === 2 && v.every(h => A.hexValide(h)) && v[0] < v[1], 'Voie invalide.');
  a.proposition.forEach(validerProposition);
  exiger(new Set(a.proposition.map(p => p.hex)).size === a.proposition.length && a.proposition.every(p => !occupes.has(p.hex)), 'Proposition invalide.');
}
/** Un monde proposé : le tirage du livre, sans le champ de l'atlas que le meneur donne en le gardant. */
function proposer(hex, de) {
  const g = A.genererMonde(de);
  const { profil, zone, codes, ...reste } = g.monde;
  return { hex, monde: { profil, zone, codes, ...reste }, ambre: g.ambre, ntSousLeMinimum: g.ntSousLeMinimum, jets: g.jets };
}
const resumeDeLaProposition = p => `${p.hex} : ${p.monde.profil}${p.monde.bases.length ? ` ${p.monde.bases.join('')}` : ''}${p.monde.geante ? ' G' : ''} ${p.monde.codes.join(' ')}`.trim();

/** Les gestes de l'atlas ; `false` si la commande n'en est pas un. */
function commandeDeLAtlas(s, id, c, de) {
  const a = s.atlas, k = s.commerce;
  const occupes = () => new Set(k.mondes.map(m => m.hex).filter(Boolean));
  switch (id) {
    case 'atlas': {
      forme(c, [], ['nom', 'densite', 'des']);
      if (c.nom !== undefined) { exiger(texte(c.nom, 60), 'Nom du sous-secteur invalide.'); a.nom = c.nom.trim(); }
      if (c.densite !== undefined) { exiger(Object.hasOwn(A.DENSITES, c.densite), 'Densité inconnue.'); a.densite = c.densite; }
      noter(s, `Sous-secteur : ${a.nom}, densité ${A.DENSITES[a.densite].nom.toLowerCase()} (p. 243).`); return true;
    }
    case 'generer-monde': {
      forme(c, ['hex'], ['des']); exiger(A.hexValide(c.hex), 'Hexagone invalide.'); exiger(!occupes().has(c.hex), `L’hexagone ${c.hex} a déjà un monde.`);
      const p = proposer(c.hex, de);
      a.proposition = [...a.proposition.filter(x => x.hex !== c.hex), p];
      noter(s, `Proposition ${resumeDeLaProposition(p)} — ${p.jets.join(', ')} (p. 245-256).`); return true;
    }
    case 'generer-sous-secteur': {
      forme(c, [], ['des']);
      const libres = A.hexagonesOccupes(de, a.densite, [...occupes()]);
      a.proposition = libres.map(h => proposer(h, de));
      noter(s, `Proposition pour ${a.nom} : ${a.proposition.length} monde${a.proposition.length > 1 ? 's' : ''} (1D ${A.DENSITES[a.densite].md ? `${A.DENSITES[a.densite].md > 0 ? '+' : '−'} ${Math.abs(A.DENSITES[a.densite].md)} ` : ''}≥ 4 par hexagone libre, p. 243).`);
      return true;
    }
    case 'garder-proposition': {
      forme(c, [], ['hex', 'nom', 'des']);
      const gardes = c.hex ? a.proposition.filter(p => p.hex === c.hex) : a.proposition;
      exiger(gardes.length, 'Rien à garder.');
      exiger(c.nom === undefined || (c.hex && texte(c.nom, 60)), 'Un nom se donne à un seul monde.');
      exiger(k.mondes.length + gardes.length <= 100, 'Cent mondes au plus.');
      for (const p of gardes) {
        const nom = c.nom?.trim() || `Monde ${p.hex}`;
        exiger(!mondeDe(k, slug(nom)), `Un monde s’appelle déjà « ${nom} ».`);
        const m = { id: slug(nom), nom, ...p.monde, ...ATLAS_PROPOSE(p) };
        validerMonde(m); k.mondes.push(m);
      }
      a.proposition = a.proposition.filter(p => !gardes.includes(p));
      noter(s, gardes.length > 3 ? `${gardes.length} mondes gardés, « générés selon le livre », dans ${a.nom}.` : `Gardé${gardes.length > 1 ? 's' : ''}, « généré${gardes.length > 1 ? 's' : ''} selon le livre » : ${gardes.map(resumeDeLaProposition).join(' ; ')}.`); return true;
    }
    case 'effacer-proposition': {
      forme(c, [], ['hex', 'des']);
      a.proposition = c.hex ? a.proposition.filter(p => p.hex !== c.hex) : [];
      return true;
    }
    case 'noter-monde': {
      forme(c, ['monde'], ['des']);
      exiger(objet(c.monde) && (c.monde.hex === undefined || c.monde.hex === null || A.hexValide(c.monde.hex)), 'Hexagone invalide.');
      const m = noterLeMonde(k, c.monde, { connu: false });
      if (m.hex) a.proposition = a.proposition.filter(p => p.hex !== m.hex);
      noter(s, `Monde noté par le meneur : ${m.nom}${m.hex ? ` ${m.hex}` : ''} ${m.profil}.`); return true;
    }
    case 'retirer-monde': {
      forme(c, ['mondeId'], ['des']); const m = mondeDe(k, c.mondeId); exiger(m, 'Monde inconnu.');
      const sert = k.mondeActuel === m.id || k.destination?.mondeId === m.id
        || [...k.aBord.passagers, ...k.aBord.lots, ...k.aBord.courrier].some(x => x.destination === m.id) || k.aBord.marchandises.some(x => x.origine === m.id);
      exiger(!sert, `${m.nom} sert au commerce (escale, destination ou chargement) : il reste.`);
      k.mondes = k.mondes.filter(x => x !== m);
      if (m.hex) a.voies = a.voies.filter(v => !v.includes(m.hex));
      noter(s, `${m.nom} retiré de l’atlas.`); return true;
    }
    case 'voie': {
      forme(c, ['a', 'b'], ['des']); exiger(A.hexValide(c.a) && A.hexValide(c.b) && c.a !== c.b, 'Voie invalide.');
      exiger(occupes().has(c.a) && occupes().has(c.b), 'Une voie relie deux mondes de la carte.');
      const v = [c.a, c.b].sort(), i = a.voies.findIndex(x => x[0] === v[0] && x[1] === v[1]);
      if (i >= 0) a.voies.splice(i, 1); else a.voies.push(v);
      noter(s, `Voie de communication ${v.join('–')} ${i >= 0 ? 'effacée' : 'tracée'} (p. 243).`); return true;
    }
    default: return false;
  }
}

/** L'atlas qu'on montre : routes commerciales calculées (p. 244) ; pour l'équipage, les mondes connus seulement. */
function vueDeLAtlas(etat, equipage) {
  const tous = etat.commerce.mondes;
  const mondes = equipage ? tous.filter(m => m.connu) : tous;
  const connus = new Set(mondes.map(m => m.hex).filter(Boolean));
  return {
    nom: etat.atlas.nom, densite: etat.atlas.densite,
    voies: etat.atlas.voies.filter(v => !equipage || (connus.has(v[0]) && connus.has(v[1]))),
    proposition: equipage ? [] : copier(etat.atlas.proposition),
    routes: A.routesCommerciales(mondes),
  };
}
/** Ce que la tablette ne reçoit pas d'un monde : factions, culture, notes, provenance (décision « Monde par monde »). */
const mondePourLEquipage = m => ({ ...m, factions: [], culture: null, notes: '', provenance: 'meneur' });

/** La table de Maintenance défaillante (p. 150), appliquée au vaisseau. */
function appliquerLaDefaillance(v, jet, de) {
  const total = jet[0] + jet[1];
  const debut = `Maintenance défaillante, 2D = ${total} : `;
  switch (maintenanceDefaillante(total)) {
    case 'carburant': {
      const pourcent = 10 * de();
      const perte = arrondi(v.carburantMax * pourcent / 100);
      v.carburantMax = arrondi(Math.max(0, v.carburantMax - perte)); v.carburant = Math.min(v.carburant, v.carburantMax);
      v.carburantNonRaffine = Math.min(v.carburantNonRaffine, v.carburant);
      return `${debut}fuite de carburant, −${pourcent} % de la capacité (${perte} t).`;
    }
    case 'propulseur': {
      if (de() <= 3) { v.poussee = Math.max(0, v.poussee - 1); return `${debut}Propulseur-M touché, Poussée −1 et MD−1 aux tests de Pilote.`; }
      v.propulseurSHorsService = true; return `${debut}Propulseur-S touché et désactivé jusqu’à réparation.`;
    }
    case 'armes': return `${debut}défaillance des armes : une tourelle (ou une arme) tirée au hasard, MD−1 à ses attaques.`;
    default: {
      const degats = de();
      v.energie = Math.floor(v.energie * 0.75); v.coque = Math.max(0, v.coque - degats);
      return `${debut}générateur — Énergie −25 % (${v.energie}), ${degats} dégâts à la coque sans blindage, 2D × 10 rads par semaine à tout l’équipage.`;
    }
  }
}

function creerVaisseauLibre() {
  return { nom: 'Vaisseau', modele: null, type: null, tonnage: 200, coque: 80, coqueMax: 80, blindage: 0, saut: 1, poussee: 1, pousseeMax: 1,
    energie: 75, energieMax: 75, carburant: 21, carburantNonRaffine: 0, carburantMax: 21, cabines: 10, cryocapsules: 0, cryoOccupees: 0, passagers: 0,
    cargaison: 0, achatMCr: 0, maintenanceCr: 0, pretCr: 0, propulseurSHorsService: false, postes: [], nt: 12, armes: [], critiques: {} };
}

// ——— Les vues ———

/** Ce que le meneur et l'équipage voient : l'état, et ce qui s'en déduit pour le saut et la période. */
export function vuePour(etat, lecteur, contexte) {
  validerEtat(etat);
  exiger(lecteur?.role === 'mj' || (lecteur?.role === 'joueur' && typeof lecteur.personnageId === 'string' && lecteur.personnageId.length > 0));
  const v = etat.vaisseau;
  const derive = !v ? null : {
    periode: coutsDeLaPeriode(v, etat.carburantAchete),
    energieDuSaut: energieDuSaut(v), sautPossible: v.saut >= 1 && v.tonnage >= 100,
    carburantParParsec: carburantDuSaut(v.tonnage, 1),
    ingenieur: etat.saut ? mdDeLIngenieur({ mdChaine: etat.saut.mdChaine ?? 0, maintenanceOmise: etat.maintenanceOmise, nonRaffine: etat.saut.nonRaffine, dansLes100: etat.saut.dansLes100 }) : null,
  };
  const base = { ...copier(etat), derive, commerce: vueDuCommerce(etat), ordre: etat.combat ? ordreDuCombat(etat.combat, etat.vaisseau) : [], atlas: vueDeLAtlas(etat, lecteur.role !== 'mj'), flotte: F.vueDeLaFlotte(etat.flotte, lecteur.role !== 'mj') };
  if (lecteur.role === 'mj') {
    // Les Voyageurs de la campagne, que l'hôte fournit : le meneur les place aux postes.
    const personnages = (contexte?.personnages ?? []).filter(p => texte(p?.id, 120) && texte(p?.nom)).map(p => ({ id: p.id, nom: p.nom }));
    return { ...base, personnages, livre: VAISSEAUX_DU_LIVRE.map(m => ({ id: m.id, nom: m.nom, type: m.type, tonnage: m.tonnage, saut: m.saut, page: m.page })) };
  }
  // L'équipage voit son vaisseau, le saut et les périodes, la caisse, la soute et les passagers ; le journal,
  // les mouvements et les offres en cours restent au poste du meneur (décision par défaut du 28/11).
  // TRV-M4 : les mondes connus des Voyageurs, et ceux que le commerce nomme (escale, destination, chargement), sans ce qui reste au meneur.
  const k = etat.commerce, nommes = new Set([k.mondeActuel, k.destination?.mondeId, ...k.aBord.passagers.map(x => x.destination), ...k.aBord.lots.map(x => x.destination),
    ...k.aBord.courrier.map(x => x.destination), ...k.aBord.marchandises.map(x => x.origine)].filter(Boolean));
  const mondes = base.commerce.mondes.filter(m => m.connu || nommes.has(m.id)).map(mondePourLEquipage);
  const deriveCommerce = { ...base.commerce.derive, actuel: base.commerce.derive.actuel && mondePourLEquipage(base.commerce.derive.actuel),
    destination: base.commerce.derive.destination && { ...mondePourLEquipage(base.commerce.derive.destination), parsecs: base.commerce.derive.destination.parsecs } };
  return { ...base, journal: [], commerce: { ...base.commerce, mondes, derive: deriveCommerce, mouvements: [], offres: offresVides() } };
}

/** Ce qui se déduit du commerce : place à bord, tarifs, MD des mondes avant l'Effet, catalogue des marchandises. */
function vueDuCommerce(etat) {
  const k = copier(etat.commerce), v = etat.vaisseau;
  const actuel = mondeDe(k, k.mondeActuel) ?? null;
  const dest = k.destination ? { ...mondeDe(k, k.destination.mondeId), parsecs: k.destination.parsecs } : null;
  const avant = actuel && dest ? {
    passagers: Object.fromEntries(K.CLASSES.map(cl => [cl, K.mdDesPassagers({ effet: 0, intendant: 0, classe: cl, depart: actuel, destination: dest, parsecs: dest.parsecs })])),
    fret: K.mdDuFret({ effet: 0, depart: actuel, destination: dest, parsecs: dest.parsecs }),
    tarifs: K.tarifs(dest.parsecs),
  } : null;
  return { ...k, derive: {
    actuel, destination: dest, avant,
    place: v ? placeABord(v, k.aBord) : null,
    amarrage: actuel ? { tarif: K.TARIF_D_AMARRAGE[actuel.astroport], carburant: K.CARBURANT_DE_L_ASTROPORT[actuel.astroport] } : null,
    fournisseur: actuel ? K.mdDuFournisseur(actuel.astroport, k.tentatives) : null,
    marchandises: K.MARCHANDISES.map(m => ({ d66: m.d66, nom: m.nom, prix: m.prix, illegal: m.illegal })),
    codes: K.CODES_COMMERCIAUX,
  } };
}
