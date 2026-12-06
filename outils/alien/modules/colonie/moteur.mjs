/**
 * **La colonie d'ALIEN** — *Building Better Worlds*, p. 279-288. 06/12/2026, Claude Code, à la demande
 * de David (registre § 326 ; « Fiche et Cycle », « Catalogue transcrit », « GM-OS lance », « Lecture
 * seule »). Spécification : `documentation/Planning/2026-12-06-alien-la-colonie.md`.
 *
 * Trois temps :
 * - **fonder** : un brouillon (nom, planète, région, mission, sponsors, D3+1 par attribut), puis
 *   « fonder » avec les initiatives de départ et l'équipe (p. 285) ;
 * - **en séance** : « Lancer l'attribut » (autant de dés de base que l'attribut, p. 280) ;
 * - **la fin de Cycle** en quatre phases, chacune confirmée (p. 286-288) : incidents, commandement,
 *   évolution, initiatives. Les dés tirés sont gardés : un Cycle interrompu reprend sans relancer.
 *
 * Le module ne lit ni n'écrit aucune fiche : la réserve d'un officier (attribut + compétence clé du
 * titulaire) lui est donnée par l'hôte, qui la lit sur la fiche (T5). Les dés se lancent ici.
 *
 * Choix faits là où le livre se tait (Décisions de la spécification) :
 * - une politique occupe son quota tant qu'elle court (« deux Cycles, sans changement possible ») ;
 * - « au moins un projet » réserve une place de projet : installations ≤ quota − 1 ;
 * - les effets d'une politique ou d'un projet s'appliquent une fois, au lancement ;
 * - hors fin de Cycle, aucun attribut sous 1 : un choix qui l'y ferait tomber est refusé ;
 * - la Place du marché ajoute son point au hasard à chaque Cycle, en phase 3, avant le niveau ;
 * - un poste vacant ne teste pas ; « Améliorations de l'I.A. » permet de forcer un seul test par
 *   Cycle : les dés autres que 6 sont relancés.
 */
import {
  AIDE_MAXIMALE, ATTRIBUTS, EFFETS_HOSTILES, INITIATIVES, LIBELLES_DES_ATTRIBUTS, MISSIONS, NOMBRE_DE_SPONSORS, POSTES, SPONSORS,
  incidentDuD66, missionDuD66, niveauDuTotal,
} from './catalogue.mjs';

const VERSION = 1;
const copier = v => JSON.parse(JSON.stringify(v));
const exiger = (condition, message = 'Données de la colonie invalides.') => { if (!condition) throw new Error(message); };
const objet = v => v !== null && typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const entier = (v, min, max) => Number.isSafeInteger(v) && v >= min && v <= max;
const texte = (v, max = 80) => typeof v === 'string' && v.length <= max;
const ident = v => typeof v === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(v);
const d = faces => 1 + Math.floor(Math.random() * faces);
const d66 = () => d(6) * 10 + d(6);
const deuxD6 = () => d(6) + d(6);
const succes = des => des.filter(x => x === 6).length;
const IDS_DES_POSTES = POSTES.map(p => p.id);
const initiative = id => INITIATIVES.find(i => i.id === id);
const libelle = a => LIBELLES_DES_ATTRIBUTS[a];

function forme(valeur, requis, facultatifs = []) {
  exiger(objet(valeur) && requis.every(c => Object.hasOwn(valeur, c)) && Object.keys(valeur).every(c => requis.includes(c) || facultatifs.includes(c)));
}
const attributsValides = (a, min = -99) => { forme(a, ATTRIBUTS); exiger(ATTRIBUTS.every(k => entier(a[k], min, 999))); };
const effetsValides = e => { exiger(objet(e) && Object.entries(e).every(([k, v]) => ATTRIBUTS.includes(k) && entier(v, -99, 99))); };
const desValides = (des, max = 40) => exiger(Array.isArray(des) && des.length <= max && des.every(x => entier(x, 1, 6)));

// ——— Validation ———

function validerTitulaire(t) {
  if (t === null) return;
  forme(t, ['id', 'nom', 'pj']);
  exiger(texte(t.id, 128) && t.id.length > 0 && texte(t.nom) && typeof t.pj === 'boolean');
}
function validerPostes(p) { forme(p, IDS_DES_POSTES); IDS_DES_POSTES.forEach(id => validerTitulaire(p[id])); }
function validerBrouillon(b) {
  forme(b, ['nom', 'planete', 'region', 'potentielRegion', 'missionId', 'missionD66', 'sponsors', 'sponsorsD6', 'd3']);
  exiger(texte(b.nom) && texte(b.planete) && texte(b.region) && entier(b.potentielRegion, -3, 3)
    && (b.missionId === null || MISSIONS.some(m => m.id === b.missionId)) && (b.missionD66 === null || entier(b.missionD66, 11, 66))
    && Array.isArray(b.sponsors) && b.sponsors.length <= 4 && b.sponsors.every(s => texte(s) && s.length > 0)
    && (b.sponsorsD6 === null || (Array.isArray(b.sponsorsD6) && b.sponsorsD6.length <= 5 && b.sponsorsD6.every(x => entier(x, 2, 12)))));
  if (b.d3 !== null) attributsValides(b.d3, 2);
}
function validerActive(a) {
  forme(a, ['initiativeId', 'lanceeAuCycle', 'restants']);
  exiger(initiative(a.initiativeId) && entier(a.lanceeAuCycle, 0, 9999) && (a.restants === null || entier(a.restants, 0, 2)));
}
function validerTest(t) {
  forme(t, ['base', 'aide', 'bonus', 'des', 'force', 'succes', 'effets'], ['detail', 'desAvantForce']);
  exiger(entier(t.base, 0, 20) && entier(t.aide, 0, AIDE_MAXIMALE) && entier(t.bonus, 0, 10) && typeof t.force === 'boolean' && entier(t.succes, 0, 40)
    && (t.detail === undefined || texte(t.detail)));
  desValides(t.des); if (t.desAvantForce !== undefined) desValides(t.desAvantForce);
  effetsValides(t.effets);
}
function validerFinDeCycle(f) {
  forme(f, ['phase', 'attributsAuDebut', 'incidents', 'commandement', 'marche', 'evolution']);
  exiger(entier(f.phase, 1, 4)); attributsValides(f.attributsAuDebut);
  if (f.incidents !== null) {
    forme(f.incidents, ['des', 'relance', 'garde']);
    exiger(Array.isArray(f.incidents.des) && f.incidents.des.length >= 1 && f.incidents.des.length <= 5 && f.incidents.des.every(v => entier(v, 11, 66))
      && entier(f.incidents.garde, 11, 66));
    if (f.incidents.relance !== null) { forme(f.incidents.relance, ['index', 'avant']); exiger(entier(f.incidents.relance.index, 0, 4) && entier(f.incidents.relance.avant, 11, 66)); }
  }
  exiger(objet(f.commandement) && Object.keys(f.commandement).every(k => IDS_DES_POSTES.includes(k)));
  Object.values(f.commandement).forEach(validerTest);
  if (f.marche !== null) effetsValides(f.marche);
  if (f.evolution !== null) {
    forme(f.evolution, ['total', 'avant', 'apres', 'echec']);
    exiger(entier(f.evolution.total, -999, 9999) && (f.evolution.avant === null || ident(f.evolution.avant)) && (f.evolution.apres === null || ident(f.evolution.apres))
      && Array.isArray(f.evolution.echec) && f.evolution.echec.every(a => ATTRIBUTS.includes(a)));
  }
}
function validerBilan(b) {
  forme(b, ['cycle', 'incident', 'variations', 'niveauAvant', 'niveauApres', 'total', 'initiatives', 'echec']);
  exiger(entier(b.cycle, 1, 9999) && (b.incident === null || entier(b.incident, 11, 66)) && (b.niveauAvant === null || ident(b.niveauAvant))
    && (b.niveauApres === null || ident(b.niveauApres)) && entier(b.total, -999, 9999) && Array.isArray(b.initiatives) && b.initiatives.every(i => initiative(i))
    && typeof b.echec === 'boolean');
  effetsValides(b.variations);
}
function validerColonie(c) {
  forme(c, ['nom', 'planete', 'region', 'missionId', 'sponsors', 'attributs', 'cycle', 'initiatives', 'postes', 'effetsHostiles', 'finDeCycle',
    'historique', 'echec', 'dernierJet']);
  exiger(texte(c.nom) && c.nom.trim().length > 0 && texte(c.planete) && texte(c.region) && (c.missionId === null || MISSIONS.some(m => m.id === c.missionId))
    && Array.isArray(c.sponsors) && c.sponsors.every(s => texte(s)) && entier(c.cycle, 1, 9999) && typeof c.echec === 'boolean');
  attributsValides(c.attributs, 0);
  exiger(Array.isArray(c.initiatives) && c.initiatives.length <= 100); c.initiatives.forEach(validerActive);
  validerPostes(c.postes);
  exiger(Array.isArray(c.effetsHostiles) && c.effetsHostiles.every(id => EFFETS_HOSTILES.some(e => e.id === id)) && new Set(c.effetsHostiles).size === c.effetsHostiles.length);
  if (c.finDeCycle !== null) validerFinDeCycle(c.finDeCycle);
  exiger(Array.isArray(c.historique) && c.historique.length <= 500); c.historique.forEach(validerBilan);
  if (c.dernierJet !== null) {
    forme(c.dernierJet, ['attribut', 'des', 'succes', 'bonus']);
    exiger(ATTRIBUTS.includes(c.dernierJet.attribut) && entier(c.dernierJet.succes, 0, 999) && entier(c.dernierJet.bonus, 0, 3));
    desValides(c.dernierJet.des, 200);
  }
}
export function validerEtat(etat, version = VERSION) {
  forme(etat, ['version', 'system', 'revision', 'brouillon', 'colonie']);
  exiger(etat.version === version && etat.system === 'alien' && Number.isSafeInteger(etat.revision) && etat.revision >= 0);
  if (etat.brouillon !== null) validerBrouillon(etat.brouillon);
  if (etat.colonie !== null) validerColonie(etat.colonie);
}
export function creerEtat() { return { version: VERSION, system: 'alien', revision: 0, brouillon: null, colonie: null }; }
export function migrerEtat(donnees, version) {
  exiger(version === VERSION, 'Version de la colonie non prise en charge.');
  validerEtat(donnees, version); return copier(donnees);
}
/** Rien ne tourne seul : ni minuterie, ni son. */
export function arreterEffets(etat) { validerEtat(etat); return copier(etat); }

// ——— Les calculs ———

export const totalDesAttributs = a => ATTRIBUTS.reduce((s, k) => s + a[k], 0);
const ajouter = (a, effets, signe = 1) => { for (const [k, v] of Object.entries(effets)) a[k] += signe * v; };
const sommer = (...liste) => {
  const r = {};
  for (const e of liste) for (const [k, v] of Object.entries(e)) r[k] = (r[k] ?? 0) + v;
  return Object.fromEntries(Object.entries(r).filter(([, v]) => v !== 0));
};
/** Les attributs de départ (p. 285) : D3+1, la mission, le potentiel de la région ; au moins 1. */
export function attributsDeDepart(b) {
  exiger(b.d3, 'Tire d’abord les D3.');
  const mission = MISSIONS.find(m => m.id === b.missionId)?.modificateurs ?? {};
  return Object.fromEntries(ATTRIBUTS.map(a => [a, Math.max(1, b.d3[a] + (mission[a] ?? 0) + (a === 'potentiel' ? b.potentielRegion : 0))]));
}
/** Ce que coûte une initiative et ce qu'elle donne au lancement. */
export function effetsDuLancement(i) {
  if (i.type === 'installation') return { [i.attribut]: -1 };
  if (i.type === 'projet') return sommer({ economie: -1 }, i.effets);
  return { ...i.effets };
}
const installationsBaties = c => new Set(c.initiatives.filter(a => initiative(a.initiativeId).type === 'installation').map(a => a.initiativeId));
const aLInstallation = (c, sorte, filtre = () => true) => c.initiatives
  .map(a => initiative(a.initiativeId)).filter(i => i.type === 'installation')
  .flatMap(i => (i.bonus ?? []).map(b => ({ ...b, initiative: i }))).filter(b => b.sorte === sorte && filtre(b));
export function bonusDeLOfficier(c, poste) {
  return aLInstallation(c, 'officier', b => b.poste === poste).reduce((s, b) => s + b.valeur, 0);
}

/**
 * Les initiatives choisies, contrôlées contre les quotas du niveau (p. 280) : chaque refus se dit.
 * `politiquesEnCours` : les politiques qui courent encore et tiennent leur place.
 */
export function controlerLeChoix(ids, niveau, { politiquesEnCours = [], baties = new Set(), attributs } = {}) {
  const refus = [];
  exiger(Array.isArray(ids) && ids.length <= 20 && ids.every(id => typeof id === 'string'));
  const choisies = ids.map(id => initiative(id));
  if (choisies.some(i => !i)) return ['Initiative inconnue.'];
  if (new Set(ids).size !== ids.length) refus.push('Une même initiative est choisie deux fois.');
  const politiques = choisies.filter(i => i.type === 'politique');
  const installations = choisies.filter(i => i.type === 'installation');
  const projets = choisies.filter(i => i.type === 'projet');
  for (const i of politiques) if (politiquesEnCours.includes(i.id)) refus.push(`${i.nom} court déjà.`);
  for (const i of installations) if (baties.has(i.id)) refus.push(`${i.nom} est déjà bâtie : une installation ne se bâtit qu’une fois.`);
  if (niveau && niveau.politiques !== null) {
    const places = niveau.politiques - politiquesEnCours.length;
    if (politiques.length > places) refus.push(`${niveau.nom} : ${niveau.politiques} politique(s) à la fois ; ${politiquesEnCours.length} en cours, ${Math.max(0, places)} place(s) libre(s).`);
    if (installations.length + projets.length > niveau.installationsOuProjets) refus.push(`${niveau.nom} : ${niveau.installationsOuProjets} installation(s) ou projet(s) par Cycle.`);
    else if (niveau.auMoinsUnProjet && installations.length > niveau.installationsOuProjets - 1) refus.push(`${niveau.nom} : au moins un projet, donc ${niveau.installationsOuProjets - 1} installation(s) au plus.`);
  }
  if (attributs) {
    const apres = { ...attributs };
    for (const i of choisies) ajouter(apres, effetsDuLancement(i));
    for (const a of ATTRIBUTS) if (apres[a] < 1) refus.push(`${libelle(a)} tomberait à ${apres[a]} : un attribut vaut au moins 1 hors fin de Cycle.`);
  }
  return refus;
}

/** Une variation de ±N points, chacun sur un attribut tiré au hasard (le Superviseur, p. 288). */
function pointsAuHasard(n, signe) {
  const r = {};
  for (let k = 0; k < n; k++) { const a = ATTRIBUTS[d(6) - 1]; r[a] = (r[a] ?? 0) + signe; }
  return r;
}
/** Ce que fait un test d'officier (p. 288). */
function effetsDuTest(poste, nbSucces) {
  const p = POSTES.find(x => x.id === poste);
  if (p.attribut === null) return nbSucces === 0 ? pointsAuHasard(2, -1) : nbSucces >= 2 ? pointsAuHasard(2, 1) : {};
  return nbSucces === 0 ? { [p.attribut]: -1 } : nbSucces >= 2 ? { [p.attribut]: 1 } : {};
}

// ——— Les commandes ———

function brouillonVide() {
  return { nom: '', planete: '', region: '', potentielRegion: 0, missionId: null, missionD66: null, sponsors: [], sponsorsD6: null, d3: null };
}
function commandeFondation(suivant, ch) {
  forme(ch, ['geste'], ['nom', 'planete', 'region', 'potentielRegion', 'missionId', 'sponsors', 'quoi', 'attribut', 'valeur']);
  if (ch.geste === 'ouvrir') {
    exiger(!suivant.colonie, 'Une colonie existe déjà : remets le module à zéro pour en fonder une autre.');
    suivant.brouillon ??= brouillonVide(); return;
  }
  if (ch.geste === 'abandonner') { suivant.brouillon = null; return; }
  const b = suivant.brouillon; exiger(b, 'Aucune fondation en cours.');
  if (ch.geste === 'champs') {
    for (const k of ['nom', 'planete', 'region', 'potentielRegion', 'missionId', 'sponsors']) if (Object.hasOwn(ch, k)) b[k] = copier(ch[k]);
    if (Object.hasOwn(ch, 'missionId')) b.missionD66 = null;
  } else if (ch.geste === 'tirer') {
    if (ch.quoi === 'mission') { b.missionD66 = d66(); b.missionId = missionDuD66(b.missionD66).id; }
    else if (ch.quoi === 'sponsors') {
      const combien = deuxD6(), nombre = NOMBRE_DE_SPONSORS.find(n => combien >= n.de[0] && combien <= n.de[1]).nombre;
      const jets = [combien], noms = [];
      // Des sponsors distincts : un doublon se relance (au plus vingt fois).
      for (let essai = 0; noms.length < nombre && essai < 20; essai++) {
        const v = deuxD6(), s = SPONSORS.find(x => v >= x.de[0] && v <= x.de[1]).nom;
        if (!noms.includes(s)) { noms.push(s); jets.push(v); }
      }
      b.sponsors = noms; b.sponsorsD6 = jets.slice(0, 5);
    } else if (ch.quoi === 'd3') b.d3 = Object.fromEntries(ATTRIBUTS.map(a => [a, d(3) + 1]));
    else exiger(false, 'Tirage inconnu.');
  } else if (ch.geste === 'd3') {
    exiger(ATTRIBUTS.includes(ch.attribut) && entier(ch.valeur, 2, 4), 'Un D3+1 vaut de 2 à 4.');
    b.d3 ??= Object.fromEntries(ATTRIBUTS.map(a => [a, 2]));
    b.d3[ch.attribut] = ch.valeur;
  } else exiger(false, 'Geste de fondation inconnu.');
  validerBrouillon(b);
}

function fonder(suivant, ch) {
  forme(ch, ['initiatives', 'postes']);
  const b = suivant.brouillon; exiger(b, 'Aucune fondation en cours.');
  exiger(b.nom.trim().length > 0, 'Donne un nom à la colonie.');
  validerPostes(ch.postes);
  const attributs = attributsDeDepart(b);
  const niveau = niveauDuTotal(totalDesAttributs(attributs));
  const refus = controlerLeChoix(ch.initiatives, niveau, { attributs });
  exiger(refus.length === 0, refus.join(' '));
  const initiatives = [];
  for (const id of ch.initiatives) {
    const i = initiative(id); ajouter(attributs, effetsDuLancement(i));
    initiatives.push({ initiativeId: id, lanceeAuCycle: 0, restants: i.type === 'politique' ? 2 : i.type === 'projet' ? 1 : null });
  }
  suivant.colonie = {
    nom: b.nom.trim(), planete: b.planete, region: b.region, missionId: b.missionId, sponsors: [...b.sponsors], attributs, cycle: 1,
    initiatives, postes: copier(ch.postes), effetsHostiles: [], finDeCycle: null, historique: [], echec: false, dernierJet: null,
  };
  suivant.brouillon = null;
}

function commandeCycle(c, ch) {
  forme(ch, ['geste'], ['poste', 'base', 'aide', 'detail', 'index', 'initiatives']);
  exiger(!c.echec, 'La colonie a échoué : elle se disperse.');
  const f = c.finDeCycle;
  const enPhase = n => exiger(f && f.phase === n, `Cette étape appartient à la phase ${n}.`);
  switch (ch.geste) {
    case 'commencer':
      exiger(!f, 'La fin de Cycle est déjà commencée.');
      c.finDeCycle = { phase: 1, attributsAuDebut: { ...c.attributs }, incidents: null, commandement: {}, marche: null, evolution: null };
      return;
    case 'annuler':
      exiger(f, 'Aucune fin de Cycle en cours.');
      exiger(f.phase === 1 && f.incidents === null, 'Des dés sont déjà tirés : la fin de Cycle se termine.');
      c.finDeCycle = null; return;
    case 'incidents': {
      enPhase(1); exiger(!f.incidents, 'Les incidents sont déjà tirés.');
      const des = Array.from({ length: 1 + c.effetsHostiles.length }, d66);
      f.incidents = { des, relance: null, garde: Math.max(...des) };
      return;
    }
    case 'relancer-incident': {
      enPhase(1); exiger(f.incidents, 'Tire d’abord les incidents.');
      exiger(aLInstallation(c, 'relancer-incident').length > 0, 'Il faut le Durcissement des installations pour relancer un incident.');
      exiger(f.incidents.relance === null, 'Un seul jet d’incident se relance par Cycle.');
      exiger(entier(ch.index, 0, f.incidents.des.length - 1), 'Quel jet relancer ?');
      f.incidents.relance = { index: ch.index, avant: f.incidents.des[ch.index] };
      f.incidents.des[ch.index] = d66();
      f.incidents.garde = Math.max(...f.incidents.des);
      return;
    }
    case 'tester': {
      enPhase(2); exiger(IDS_DES_POSTES.includes(ch.poste), 'Poste inconnu.');
      exiger(c.postes[ch.poste], 'Poste vacant : pas de test.');
      exiger(!f.commandement[ch.poste], 'Ce poste a déjà testé : ses dés sont gardés.');
      exiger(entier(ch.base, 0, 20), 'La réserve du titulaire va de 0 à 20 dés.');
      exiger(entier(ch.aide ?? 0, 0, AIDE_MAXIMALE), `L’aide va de 0 à ${AIDE_MAXIMALE} dés.`);
      exiger(ch.detail === undefined || texte(ch.detail));
      const bonus = bonusDeLOfficier(c, ch.poste), aide = ch.aide ?? 0;
      const des = Array.from({ length: ch.base + aide + bonus }, () => d(6));
      const n = succes(des);
      f.commandement[ch.poste] = { base: ch.base, aide, bonus, des, force: false, succes: n, effets: effetsDuTest(ch.poste, n),
        ...(ch.detail ? { detail: ch.detail } : {}) };
      return;
    }
    case 'forcer': {
      enPhase(2); const t = f.commandement[ch.poste]; exiger(t, 'Ce poste n’a pas encore testé.');
      exiger(aLInstallation(c, 'forcer').length > 0, 'On ne force un test d’officier qu’avec les Améliorations de l’I.A.');
      exiger(!Object.values(f.commandement).some(x => x.force), 'Un seul test forcé par Cycle.');
      t.desAvantForce = [...t.des];
      t.des = t.des.map(x => (x === 6 ? 6 : d(6)));
      t.force = true; t.succes = succes(t.des); t.effets = effetsDuTest(ch.poste, t.succes);
      return;
    }
    case 'confirmer': {
      exiger(f, 'Aucune fin de Cycle en cours.');
      if (f.phase === 1) {
        exiger(f.incidents, 'Tire d’abord les incidents.');
        const n = incidentDuD66(f.incidents.garde);
        ajouter(c.attributs, n.effets);
        if (n.tous) for (const a of ATTRIBUTS) c.attributs[a] += n.tous;
        f.phase = 2;
      } else if (f.phase === 2) {
        const attendus = IDS_DES_POSTES.filter(p => c.postes[p]);
        const manquants = attendus.filter(p => !f.commandement[p]);
        exiger(manquants.length === 0, `Tous les postes occupés testent d’abord : ${manquants.map(p => POSTES.find(x => x.id === p).nom).join(', ')}.`);
        for (const p of attendus) ajouter(c.attributs, f.commandement[p].effets);
        const marches = aLInstallation(c, 'point-au-hasard');
        f.marche = marches.length ? sommer(...marches.map(m => pointsAuHasard(m.valeur, 1))) : null;
        if (f.marche) ajouter(c.attributs, f.marche);
        for (const a of ATTRIBUTS) c.attributs[a] = Math.max(0, c.attributs[a]);
        const total = totalDesAttributs(c.attributs);
        f.evolution = { total, avant: niveauDuTotal(totalDesAttributs(f.attributsAuDebut))?.id ?? null, apres: niveauDuTotal(total)?.id ?? null,
          echec: ATTRIBUTS.filter(a => c.attributs[a] <= 0) };
        f.phase = 3;
      } else if (f.phase === 3) {
        if (f.evolution.echec.length) { clore(c, [], true); return; }
        // Les initiatives du Cycle passé avancent : un projet s'éteint, une politique perd un Cycle.
        for (const a of c.initiatives) if (a.restants !== null) a.restants -= 1;
        c.initiatives = c.initiatives.filter(a => a.restants === null || a.restants > 0);
        f.phase = 4;
      } else exiger(false, 'La phase 4 se clôt avec les initiatives choisies.');
      return;
    }
    case 'clore': {
      enPhase(4);
      const niveau = niveauDuTotal(totalDesAttributs(c.attributs));
      const politiquesEnCours = c.initiatives.filter(a => initiative(a.initiativeId).type === 'politique').map(a => a.initiativeId);
      const refus = controlerLeChoix(ch.initiatives ?? [], niveau, { politiquesEnCours, baties: installationsBaties(c), attributs: c.attributs });
      exiger(refus.length === 0, refus.join(' '));
      for (const id of ch.initiatives ?? []) {
        const i = initiative(id); ajouter(c.attributs, effetsDuLancement(i));
        c.initiatives.push({ initiativeId: id, lanceeAuCycle: c.cycle, restants: i.type === 'politique' ? 2 : i.type === 'projet' ? 1 : null });
      }
      clore(c, ch.initiatives ?? [], false);
      return;
    }
    default: exiger(false, 'Geste de fin de Cycle inconnu.');
  }
}
function clore(c, initiatives, echec) {
  const f = c.finDeCycle;
  const variations = Object.fromEntries(ATTRIBUTS.map(a => [a, c.attributs[a] - f.attributsAuDebut[a]]).filter(([, v]) => v !== 0));
  c.historique.push({ cycle: c.cycle, incident: f.incidents?.garde ?? null, variations, niveauAvant: f.evolution?.avant ?? null,
    niveauApres: f.evolution?.apres ?? null, total: totalDesAttributs(c.attributs), initiatives: [...initiatives], echec });
  c.finDeCycle = null; c.echec = echec;
  if (!echec) c.cycle += 1;
}

export function appliquerCommande(etat, commande, lecteur) {
  validerEtat(etat);
  exiger(lecteur?.role === 'mj', 'La colonie se lit seulement sur la tablette : chaque commande appartient au meneur.');
  forme(commande, ['id', 'charge']);
  const suivant = copier(etat), ch = commande.charge, c = suivant.colonie;
  const colonie = () => exiger(c, 'Aucune colonie fondée.');
  switch (commande.id) {
    case 'fondation': commandeFondation(suivant, ch); break;
    case 'fonder': exiger(!c, 'Une colonie existe déjà.'); fonder(suivant, ch); break;
    case 'poste': {
      colonie(); forme(ch, ['poste', 'titulaire']);
      exiger(IDS_DES_POSTES.includes(ch.poste), 'Poste inconnu.'); validerTitulaire(ch.titulaire);
      exiger(!c.finDeCycle?.commandement[ch.poste], 'Ce poste a déjà testé pendant cette fin de Cycle.');
      c.postes[ch.poste] = copier(ch.titulaire); break;
    }
    case 'effets-hostiles': {
      colonie(); forme(ch, ['ids']);
      exiger(Array.isArray(ch.ids) && ch.ids.every(id => EFFETS_HOSTILES.some(e => e.id === id)) && new Set(ch.ids).size === ch.ids.length, 'Effet hostile inconnu.');
      exiger(!c.finDeCycle?.incidents, 'Les incidents de ce Cycle sont déjà tirés.');
      c.effetsHostiles = [...ch.ids]; break;
    }
    case 'lancer-attribut': {
      colonie(); forme(ch, ['attribut'], ['catastrophe']);
      exiger(ATTRIBUTS.includes(ch.attribut), 'Attribut inconnu.');
      const protections = ch.catastrophe === true ? aLInstallation(c, 'jet-d-attribut', b => b.attribut === ch.attribut) : [];
      const bonus = Math.min(3, protections.reduce((s, b) => s + b.valeur, 0));
      const des = Array.from({ length: Math.max(0, c.attributs[ch.attribut]) + bonus }, () => d(6));
      c.dernierJet = { attribut: ch.attribut, des, succes: succes(des), bonus }; break;
    }
    case 'cycle': colonie(); commandeCycle(c, ch); break;
    case 'reinitialiser': forme(ch, []); suivant.brouillon = null; suivant.colonie = null; break;
    default: exiger(false, 'Commande inconnue.');
  }
  validerEtat(suivant);
  suivant.revision = etat.revision + 1;
  return suivant;
}

// ——— Les vues ———

/** Ce que la vue lit de prêt à afficher : niveau, quotas, bonus, initiatives détaillées. */
function enrichir(c) {
  const total = totalDesAttributs(c.attributs);
  return {
    ...c,
    total,
    niveau: niveauDuTotal(total),
    mission: MISSIONS.find(m => m.id === c.missionId) ?? null,
    initiatives: c.initiatives.map(a => ({ ...a, ...initiative(a.initiativeId) })),
    peutForcer: aLInstallation(c, 'forcer').length > 0,
    peutRelancerIncident: aLInstallation(c, 'relancer-incident').length > 0,
    bonusDesOfficiers: Object.fromEntries(IDS_DES_POSTES.map(p => [p, bonusDeLOfficier(c, p)])),
  };
}
export function vuePour(etat, lecteur, contexte = { personnages: [] }) {
  validerEtat(etat);
  exiger(lecteur?.role === 'mj' || (lecteur?.role === 'joueur' && typeof lecteur.personnageId === 'string' && lecteur.personnageId.length > 0));
  const vue = copier(etat);
  if (lecteur.role === 'mj') {
    return { ...vue, colonie: vue.colonie ? enrichir(vue.colonie) : null,
      apercu: vue.brouillon?.d3 ? (() => { const a = attributsDeDepart(vue.brouillon); const t = totalDesAttributs(a); return { attributs: a, total: t, niveau: niveauDuTotal(t) }; })() : null,
      personnages: copier(contexte?.personnages ?? []) };
  }
  // Le joueur lit la colonie, pas la fondation en cours ni la fin de Cycle avant sa clôture.
  if (!vue.colonie) return { version: vue.version, system: 'alien', revision: vue.revision, brouillon: null, colonie: null, moi: lecteur.personnageId };
  const c = enrichir(vue.colonie);
  c.finDeCycle = null; c.dernierJet = null;
  return { version: vue.version, system: 'alien', revision: vue.revision, brouillon: null, colonie: c, moi: lecteur.personnageId };
}
