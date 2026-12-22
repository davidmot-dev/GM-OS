/**
 * **Échanger un préréglage du M314 par fichier** — 22/12/2026, demande de David après la saisie à la
 * main des 32 zones du Cheiron (« est-ce qu'il est possible de faire un module d'import ? »).
 * Spécification : documentation/Planning/2026-12-22-alien-detecteur-import-export-des-plans.md.
 *
 * Le fichier porte le préréglage complet (décision de David), jamais ce qui s'est joué : ni Tour, ni
 * scan, ni pas dépensés, ni joueur qui oriente (un identifiant de personnage ne vaut que dans sa
 * campagne). Le moteur refait tous les contrôles à l'import : ce module n'est qu'un traducteur, et
 * `diagnostiquerPlan` ne sert qu'à nommer la faute avant le contrôle d'autorité du moteur.
 */
import { validerContenuDuPrereglage } from './moteur.mjs';

export const FORMAT_DU_FICHIER = 'gmos-alien-detecteur-prereglage';
export const VERSION_DU_FICHIER = 1;
export const TAILLE_MAX_DU_FICHIER = 1024 * 1024;
export const EXTENSION_DU_FICHIER = '.m314.json';

const REGLAGES = ['intensity', 'volume', 'contacts', 'proximity', 'noise'];
const CHAMPS_DU_PLAN = ['actif', 'terrain', 'energie', 'porteurId', 'cap', 'ouverture', 'zones', 'pions'];
const CHAMPS_DU_PION = ['id', 'nom', 'zoneId', 'humain', 'limite', 'mobile', 'detectable'];
const CHAMPS_DE_ZONE = ['id', 'nom', 'x', 'y', 'liens'];
const ID = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/;

const refuser = message => { throw new Error(message); };
const objet = v => v !== null && typeof v === 'object' && !Array.isArray(v) && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const copier = v => JSON.parse(JSON.stringify(v));
function cles(v, attendues, ou) {
  if (!objet(v)) refuser(`${ou} : un objet est attendu.`);
  const manque = attendues.filter(k => !Object.hasOwn(v, k)), trop = Object.keys(v).filter(k => !attendues.includes(k));
  if (manque.length) refuser(`${ou} : champ manquant « ${manque[0]} ».`);
  if (trop.length) refuser(`${ou} : champ inconnu « ${trop[0]} ».`);
}

/** Nomme la première faute d'un plan venu d'un fichier, avec les noms que Maman reconnaît. */
export function diagnostiquerPlan(plan) {
  const { zones, pions } = plan;
  if (!Array.isArray(zones) || !Array.isArray(pions)) refuser('Le plan doit contenir une liste de zones et une liste de pions.');
  if (zones.length > 80) refuser(`Trop de zones : ${zones.length} pour 80 au plus.`);
  if (pions.length > 80) refuser(`Trop de pions : ${pions.length} pour 80 au plus.`);
  const parId = new Map();
  zones.forEach((z, i) => {
    cles(z, CHAMPS_DE_ZONE, `Zone n° ${i + 1}`);
    const nom = typeof z.nom === 'string' && z.nom.trim() ? `« ${z.nom} »` : `n° ${i + 1}`;
    if (typeof z.id !== 'string' || !ID.test(z.id) || z.id === 'prototype' || Object.hasOwn(Object.prototype, z.id)) refuser(`Zone ${nom} : identifiant invalide (lettres, chiffres, - ou _, 80 caractères au plus).`);
    if (parId.has(z.id)) refuser(`Zone ${nom} : l'identifiant « ${z.id} » est déjà pris par une autre zone.`);
    if (typeof z.nom !== 'string' || !z.nom.trim() || z.nom.length > 80) refuser(`Zone n° ${i + 1} : nom vide ou de plus de 80 caractères.`);
    if (!['x', 'y'].every(k => Number.isFinite(z[k]) && Math.abs(z[k]) <= 10000)) refuser(`Zone ${nom} : positions X et Y en mètres attendues, entre -10 000 et 10 000.`);
    if (!Array.isArray(z.liens)) refuser(`Zone ${nom} : la liste des passages manque.`);
    parId.set(z.id, z);
  });
  for (const z of zones) {
    if (new Set(z.liens).size !== z.liens.length) refuser(`Zone « ${z.nom} » : un passage est écrit deux fois.`);
    for (const l of z.liens) {
      if (l === z.id) refuser(`Zone « ${z.nom} » : un passage ne peut pas mener à la zone elle-même.`);
      const autre = parId.get(l);
      if (!autre) refuser(`Zone « ${z.nom} » : passage vers une zone inconnue (« ${l} »).`);
      if (!autre.liens.includes(z.id)) refuser(`Passage à sens unique : « ${z.nom} » mène à « ${autre.nom} », mais pas l'inverse.`);
    }
  }
  const pionsVus = new Set();
  pions.forEach((p, i) => {
    cles(p, CHAMPS_DU_PION, `Pion n° ${i + 1}`);
    const nom = typeof p.nom === 'string' && p.nom.trim() ? `« ${p.nom} »` : `n° ${i + 1}`;
    if (typeof p.id !== 'string' || !ID.test(p.id) || p.id === 'prototype' || Object.hasOwn(Object.prototype, p.id)) refuser(`Pion ${nom} : identifiant invalide.`);
    if (pionsVus.has(p.id)) refuser(`Pion ${nom} : l'identifiant « ${p.id} » est déjà pris par un autre pion.`);
    if (typeof p.nom !== 'string' || !p.nom.trim() || p.nom.length > 80) refuser(`Pion n° ${i + 1} : nom vide ou de plus de 80 caractères.`);
    if (!parId.has(p.zoneId)) refuser(`Pion ${nom} : zone de départ inconnue (« ${p.zoneId} »).`);
    if (typeof p.humain !== 'boolean' || typeof p.mobile !== 'boolean' || typeof p.detectable !== 'boolean') refuser(`Pion ${nom} : « humain », « mobile » et « detectable » valent true ou false.`);
    if (!Number.isSafeInteger(p.limite) || p.limite < 1 || p.limite > 20) refuser(`Pion ${nom} : zones par Tour entre 1 et 20.`);
    if (p.humain && p.limite !== 2) refuser(`Pion ${nom} : un humain parcourt deux zones par Tour.`);
    pionsVus.add(p.id);
  });
  if (plan.porteurId !== '' && !pionsVus.has(plan.porteurId)) refuser(`Le porteur du M314 (« ${plan.porteurId} ») n'est pas parmi les pions.`);
}

/** La préparation à ranger : Tour 1, aucun scan, aucun pas dépensé, personne pour orienter. */
function preparationDepuisLePlan(plan) {
  return { ...copier(plan), tour: 1, dernierScan: null, joueurPorteurId: '',
    pions: plan.pions.map(p => ({ ...copier(p), depense: 0 })) };
}

/** Le texte du fichier pour un préréglage du pupitre. Un préréglage d'avant le 23/10 n'a pas de plan. */
export function versFichier(prereglage) {
  if (!objet(prereglage) || typeof prereglage.nom !== 'string') refuser('Préréglage introuvable.');
  if (!prereglage.discret || !prereglage.config) refuser('Ce préréglage ancien ne garde que les réglages de mise en scène : rappelle-le, enregistre-le de nouveau, puis exporte-le.');
  const d = prereglage.discret;
  const fichier = {
    format: FORMAT_DU_FICHIER, version: VERSION_DU_FICHIER, nom: prereglage.nom,
    reglages: Object.fromEntries(REGLAGES.map(k => [k, prereglage.reglages[k]])),
    config: { crt: prereglage.config.crt, glitches: prereglage.config.glitches },
    discret: {
      ...Object.fromEntries(CHAMPS_DU_PLAN.filter(k => !['zones', 'pions'].includes(k)).map(k => [k, d[k]])),
      zones: d.zones.map(z => Object.fromEntries(CHAMPS_DE_ZONE.map(k => [k, copier(z[k])]))),
      pions: d.pions.map(p => Object.fromEntries(CHAMPS_DU_PION.map(k => [k, p[k]]))),
    },
  };
  return JSON.stringify(fichier, null, 2) + '\n';
}

/** Un nom de fichier sans accent ni espace : « Cheiron — pont A » → `cheiron-pont-a.m314.json`. */
export function nomDeFichier(nom) {
  const base = String(nom).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return (base || 'prereglage') + EXTENSION_DU_FICHIER;
}

/**
 * Lit un fichier et rend `{ nom, contenu }`, le contenu prêt pour la commande `importer-prereglage`.
 * Refuse en entier à la première faute, avec un message qui la nomme.
 */
export function depuisFichier(texte) {
  if (typeof texte !== 'string') refuser('Fichier illisible.');
  if (new TextEncoder().encode(texte).length > TAILLE_MAX_DU_FICHIER) refuser('Le fichier dépasse 1 Mio.');
  let brut;
  try { brut = JSON.parse(texte.replace(/^\uFEFF/, '')); } catch { refuser('Ce fichier n’est pas un JSON lisible.'); }
  if (!objet(brut) || brut.format !== FORMAT_DU_FICHIER) refuser('Ce fichier n’est pas un préréglage du détecteur M314.');
  if (brut.version !== VERSION_DU_FICHIER) refuser(`Version de fichier inconnue (${JSON.stringify(brut.version)}) : ce GM-OS lit la version ${VERSION_DU_FICHIER}.`);
  cles(brut, ['format', 'version', 'nom', 'reglages', 'config', 'discret'], 'Fichier');
  if (typeof brut.nom !== 'string' || !brut.nom.trim() || brut.nom.trim().length > 80) refuser('Le nom du préréglage est vide ou dépasse 80 caractères.');
  cles(brut.reglages, REGLAGES, 'Réglages de mise en scène');
  for (const k of REGLAGES) {
    const max = k === 'contacts' ? 9 : 100, v = brut.reglages[k];
    if (!Number.isFinite(v) || v < 0 || v > max || (k === 'contacts' && !Number.isInteger(v))) refuser(`Réglage « ${k} » : nombre de 0 à ${max} attendu.`);
  }
  cles(brut.config, ['crt', 'glitches'], 'Effets visuels');
  if (typeof brut.config.crt !== 'boolean' || typeof brut.config.glitches !== 'boolean') refuser('Effets visuels : « crt » et « glitches » valent true ou false.');
  cles(brut.discret, CHAMPS_DU_PLAN, 'Plan');
  const plan = brut.discret;
  if (typeof plan.actif !== 'boolean') refuser('Plan : « actif » vaut true ou false.');
  if (!['interieur', 'exterieur'].includes(plan.terrain)) refuser('Plan : le terrain vaut « interieur » ou « exterieur ».');
  if (!Number.isSafeInteger(plan.energie) || plan.energie < 0 || plan.energie > 1000) refuser('Plan : la batterie (« energie ») est un entier de 0 à 1000.');
  if (!Number.isSafeInteger(plan.cap) || plan.cap < 0 || plan.cap > 359) refuser('Plan : le cap est un entier de 0 à 359.');
  if (![45, 90, 180, 360].includes(plan.ouverture)) refuser('Plan : l’ouverture du cône vaut 45, 90, 180 ou 360.');
  if (typeof plan.porteurId !== 'string') refuser('Plan : « porteurId » est un texte (vide si personne ne porte le M314).');
  diagnostiquerPlan(plan);
  const contenu = { reglages: copier(brut.reglages), config: copier(brut.config), discret: preparationDepuisLePlan(plan) };
  // Le contrôle d'autorité, celui que le moteur refera à la commande.
  try { validerContenuDuPrereglage(contenu); } catch (e) { refuser(`Plan refusé par le détecteur : ${e.message}`); }
  return { nom: brut.nom.trim(), contenu };
}

/** Ce que le pupitre montre avant de confirmer. */
export function resumeDuFichier({ nom, contenu }) {
  const d = contenu.discret, porteur = d.pions.find(p => p.id === d.porteurId);
  return `${nom} · ${d.zones.length} zone${d.zones.length > 1 ? 's' : ''} · ${d.pions.length} pion${d.pions.length > 1 ? 's' : ''} · porteur : ${porteur?.nom ?? 'aucun'} · ${d.terrain === 'interieur' ? 'intérieur' : 'terrain découvert'} · batterie ${d.energie}${d.actif ? ' · raccordé' : ''}`;
}
