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
function validerVaisseau(v) {
  forme(v, ['nom', 'modele', 'type', 'tonnage', 'coque', 'coqueMax', 'blindage', 'saut', 'poussee', 'pousseeMax', 'energie', 'energieMax',
    'carburant', 'carburantNonRaffine', 'carburantMax', 'cabines', 'cryocapsules', 'cryoOccupees', 'passagers', 'cargaison',
    'achatMCr', 'maintenanceCr', 'pretCr', 'propulseurSHorsService', 'postes']);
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
  forme(etat, version === 1 ? CLES_V1 : [...CLES_V1, 'commerce']);
  exiger(etat.version === version && etat.system === 'traveller' && entier(etat.revision, 0, Number.MAX_SAFE_INTEGER)
    && entier(etat.maintenanceOmise, 0, 1000) && entier(etat.carburantAchete, 0, 1e11));
  if (etat.vaisseau !== null) validerVaisseau(etat.vaisseau);
  if (etat.saut !== null) { exiger(etat.vaisseau !== null); validerSaut(etat.saut); }
  exiger(Array.isArray(etat.periodes) && etat.periodes.length <= 120); etat.periodes.forEach(validerPeriode);
  exiger(Array.isArray(etat.journal) && etat.journal.length <= 200 && etat.journal.every(l => typeof l === 'string' && l.length <= 400));
}
export function validerEtat(etat) {
  validerSocle(etat, 2);
  validerCommerce(etat.commerce);
}

export function creerCommerce() {
  return { caisse: 0, mouvements: [], mondes: [], mondeActuel: null, destination: null, semainesAmarrage: 0, tentatives: 0,
    offres: offresVides(), aBord: { passagers: [], lots: [], courrier: [], marchandises: [] } };
}
const offresVides = () => ({ passagers: null, lots: [], mdFret: null, courrier: null, fournisseur: null, acheteur: null });
export function creerEtat() {
  return { version: 2, system: 'traveller', revision: 0, vaisseau: null, saut: null, periodes: [], maintenanceOmise: 0, carburantAchete: 0, journal: [],
    commerce: creerCommerce() };
}
/** Version 1 (TRV-M1, 27/11) → 2 (TRV-M2, 28/11) : le vaisseau et ses périodes sont gardés, la caisse part de zéro. */
export function migrerEtat(donnees, versionDonnees) {
  if (versionDonnees === 1) {
    validerSocle(donnees, 1);
    const e = { ...copier(donnees), version: 2, commerce: creerCommerce() };
    validerEtat(e);
    return e;
  }
  if (versionDonnees !== 2) throw new Error('Version du module Vaisseau non prise en charge.');
  validerEtat(donnees);
  return copier(donnees);
}

// ——— Validation du commerce (TRV-M2) ———

const CHAMPS_DU_MONDE = ['astroport', 'taille', 'atmosphere', 'hydro', 'population', 'gouvernement', 'loi', 'nt'];
function validerMonde(m) {
  forme(m, ['id', 'nom', 'profil', 'zone', ...CHAMPS_DU_MONDE, 'codes']);
  exiger(ident(m.id) && texte(m.nom, 60) && typeof m.profil === 'string' && m.profil.length <= 12 && K.ZONES.includes(m.zone)
    && K.CLASSES_D_ASTROPORT.includes(m.astroport) && CHAMPS_DU_MONDE.slice(1).every(c => entier(m[c], 0, 33))
    && Array.isArray(m.codes) && m.codes.every(c => Object.hasOwn(K.CODES_COMMERCIAUX, c)) && new Set(m.codes).size === m.codes.length);
}
const entierSigne = v => entier(v, -1e12, 1e12);
function validerCommerce(k) {
  forme(k, ['caisse', 'mouvements', 'mondes', 'mondeActuel', 'destination', 'semainesAmarrage', 'tentatives', 'offres', 'aBord']);
  exiger(entierSigne(k.caisse) && Array.isArray(k.mouvements) && k.mouvements.length <= 200 && entier(k.semainesAmarrage, 0, 10_000) && entier(k.tentatives, 0, 1000));
  k.mouvements.forEach(m => { forme(m, ['montant', 'libelle']); exiger(entierSigne(m.montant) && texte(m.libelle, 160)); });
  exiger(Array.isArray(k.mondes) && k.mondes.length <= 100); k.mondes.forEach(validerMonde);
  exiger(new Set(k.mondes.map(m => m.id)).size === k.mondes.length);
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
    propulseurSHorsService: false, postes: [],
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
/** Noter un monde depuis son profil (décision du 28/11 : « Profil UWP décodé ») ; chaque valeur reste corrigeable. */
function noterLeMonde(k, entree) {
  forme(entree, ['nom', 'profil'], ['zone']);
  exiger(texte(entree.nom, 60), 'Nom du monde invalide.');
  const lu = K.lireLeProfil(entree.profil);
  exiger(lu, `Profil illisible : « ${String(entree.profil).slice(0, 20)} » (par exemple A788899-C, p. 244).`);
  const monde = { id: slug(entree.nom), nom: entree.nom.trim(), profil: K.profilDe(lu), zone: entree.zone ?? 'verte', ...lu };
  validerMonde(monde);
  const i = k.mondes.findIndex(m => m.id === monde.id);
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
  'cryoOccupees', 'passagers', 'cargaison', 'maintenanceCr', 'pretCr', 'propulseurSHorsService', 'coqueMax', 'pousseeMax', 'energieMax', 'tonnage', 'saut', 'achatMCr'];

export function appliquerCommande(etat, commande, lecteur) {
  validerEtat(etat);
  exiger(lecteur?.role === 'mj', 'Commande réservée au meneur.');
  forme(commande, ['id', 'charge']);
  const c = commande.charge ?? {};
  const s = copier(etat);
  const de = desDeLaCharge(c);
  const v = s.vaisseau;
  switch (commande.id) {
    case 'choisir-vaisseau': {
      forme(c, [], ['modele', 'vaisseau', 'nom', 'des']);
      const nouveau = c.modele ? vaisseauDuLivre(c.modele, c.nom) : { ...creerVaisseauLibre(), ...(c.vaisseau ?? {}), postes: [] };
      if (v) nouveau.postes = v.postes;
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
    default: if (!commandeDeCommerce(s, commande.id, c, de)) throw new Error('Commande inconnue.');
  }
  s.revision += 1;
  validerEtat(s);
  return s;
}

// ——— Les commandes du commerce (TRV-M2) ———

const CHAMPS_CORRIGEABLES_DU_MONDE = ['zone', ...CHAMPS_DU_MONDE, 'codes'];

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
      forme(c, ['parsecs'], ['monde', 'mondeId', 'des']);
      exiger(entier(c.parsecs, 1, 6), 'De 1 à 6 parsecs (table Passage et Cargaison, p. 235).');
      const m = mondeDeLaCharge(k, c);
      exiger(m.id !== k.mondeActuel, 'La destination est le monde de l’escale.');
      k.destination = { mondeId: m.id, parsecs: c.parsecs };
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
    cargaison: 0, achatMCr: 0, maintenanceCr: 0, pretCr: 0, propulseurSHorsService: false, postes: [] };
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
  const base = { ...copier(etat), derive, commerce: vueDuCommerce(etat) };
  if (lecteur.role === 'mj') {
    // Les Voyageurs de la campagne, que l'hôte fournit : le meneur les place aux postes.
    const personnages = (contexte?.personnages ?? []).filter(p => texte(p?.id, 120) && texte(p?.nom)).map(p => ({ id: p.id, nom: p.nom }));
    return { ...base, personnages, livre: VAISSEAUX_DU_LIVRE.map(m => ({ id: m.id, nom: m.nom, type: m.type, tonnage: m.tonnage, saut: m.saut, page: m.page })) };
  }
  // L'équipage voit son vaisseau, le saut et les périodes, la caisse, la soute et les passagers ; le journal,
  // les mouvements et les offres en cours restent au poste du meneur (décision par défaut du 28/11).
  return { ...base, journal: [], commerce: { ...base.commerce, mouvements: [], offres: offresVides() } };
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
