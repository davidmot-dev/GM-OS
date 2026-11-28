/**
 * **Bataille entre flottes et escadrons de chasseurs — Traveller** (TRV-M5) — 28/11/2026, Claude Code, à la
 * demande de David (« fais le lot de garde haute » ; décisions du 28/11 : « Armes + flottes + escadrons »,
 * « Onglet Flotte en plus », « Calculée depuis la saisie », « MD calculé, tu tranches »). Spécification
 * `documentation/Planning/2026-11-28-traveller-garde-haute.md`.
 *
 * *Garde Haute* v2, chapitres « Chasseurs » (p. 100-102) et « Bataille entre flottes » (p. 103-122), pages
 * imprimées (PDF = imprimée + 1), relues au texte et contrôlées en image. Le livre laisse au meneur ce
 * qu'il ne chiffre pas ; le module le dit au journal au lieu de l'inventer (moral, systèmes hors ligne).
 *
 * Les règles pures d'abord (aucune ne lance de dé : chacune reçoit ses dés), puis la validation et les
 * gestes de la bataille, appelés par `moteur.mjs`.
 */
import * as C from './combat.mjs';
import { VAISSEAUX } from './vaisseaux.mjs';

// ——— Les tables ———

/**
 * **Armes de combat de flottes** (p. 110) : valeur de Dégâts / Multiplicateur, par système d'armes ; la
 * clé de l'arme du duel (`duel`) donne la portée maximale et les traits (Rayonnement, mésons, fusion).
 */
export const ARMES_DE_FLOTTE = {
  tourelle: {
    'laser-faisceau': { degats: 1, duel: 'laser-faisceau', laser: true }, 'laser-pulse': { degats: 2, duel: 'laser-pulse', laser: true },
    'canon-fusion': { degats: 4, duel: 'canon-fusion' }, 'canon-plasma': { degats: 3, duel: 'canon-plasma' },
    'faisceau-particules': { degats: 4, duel: 'faisceau-particules' }, 'canon-em': { degats: 2, duel: 'canon-em' },
  },
  barbette: {
    'laser-faisceau': { degats: 2, duel: 'barbette-laser-faisceau' }, 'laser-pulse': { degats: 3, duel: 'barbette-laser-pulse' },
    'canon-fusion': { degats: 5, duel: 'barbette-fusion' }, 'canon-plasma': { degats: 4, duel: 'barbette-plasma' },
    'faisceau-particules': { degats: 4, duel: 'barbette-particules' }, 'canon-em': { degats: 3, duel: 'barbette-em' },
    ions: { ion: 75, duel: 'barbette-ions' },
  },
  'baie-p': {
    mesons: { degats: 5, duel: 'baie-p-mesons' }, 'canon-fusion': { degats: 6, duel: 'baie-p-fusion' },
    'faisceau-particules': { degats: 6, duel: 'baie-p-particules' }, 'canon-em': { degats: 3, duel: 'baie-p-em' }, ions: { ion: 200, duel: 'baie-p-ions' },
  },
  'baie-m': {
    mesons: { degats: 6, duel: 'baie-m-mesons' }, 'canon-fusion': { degats: 7, duel: 'baie-m-fusion' },
    'faisceau-particules': { degats: 8, duel: 'baie-m-particules' }, 'canon-em': { degats: 5, duel: 'baie-m-em' }, ions: { ion: 500, duel: 'baie-m-ions' },
  },
  'baie-g': {
    mesons: { degats: 6, duel: 'baie-g-mesons' }, 'canon-fusion': { degats: 10, duel: 'baie-g-fusion' },
    'faisceau-particules': { degats: 10, duel: 'baie-g-particules' }, 'canon-em': { degats: 6, duel: 'baie-g-em' }, ions: { ion: 3500, duel: 'baie-g-ions' },
  },
  spinale: {
    mesons: { degats: 6, duel: 'spinale-mesons' }, 'faisceau-particules': { degats: 8, duel: 'spinale-particules' }, 'canon-em': { degats: 4, duel: 'spinale-em' },
  },
};
export const NOM_DES_SYSTEMES = { tourelle: 'Tourelles', barbette: 'Barbettes', 'baie-p': 'Petites baies', 'baie-m': 'Baies moyennes', 'baie-g': 'Grandes baies', spinale: 'Monture spinale' };
export const NOM_DES_ARMES_DE_FLOTTE = {
  'laser-faisceau': 'Laser à faisceau', 'laser-pulse': 'Laser pulsé', 'canon-fusion': 'Canon à fusion', 'canon-plasma': 'Canon à plasma',
  'faisceau-particules': 'Faisceau de particules', 'canon-em': 'Canon électromagnétique', mesons: 'Canon à mésons', ions: 'Armes à ions',
};
export const MULTIPLICATEUR_DE_FLOTTE = { tourelle: 1, barbette: 3, 'baie-p': 10, 'baie-m': 20, 'baie-g': 100, spinale: 1000 };
/** **Dégâts des missiles et torpilles** (p. 111) ; les autres munitions n'ont pas de valeur en combat de flottes. */
export const DEGATS_DES_MISSILES = {
  avance: 5, antimatiere: 20, fragmentation: 3, 'longue-portee': 3, 'multi-ogives': 3, nucleaire: 10, standard: 4,
  't-avancee': 7, 't-antimatiere': 30, 't-antimatiere-impulsion': 8, 't-anti-radiation': 6, 't-impulsion': 4, 't-multi-antimatiere': 10,
  't-multi-standard': 4, 't-multi-nucleaire': 6, 't-nucleaire': 20, 't-plasma': 10, 't-standard': 6,
};
/** **Efficacité des attaques** (p. 116). */
export function multiplicateurDEfficacite(facteur) {
  if (facteur <= -6) return 0;
  if (facteur <= -4) return 0.25;
  if (facteur <= -2) return 0.5;
  if (facteur <= 0) return 0.75;
  if (facteur <= 2) return 1;
  if (facteur <= 4) return 1.25;
  return 1.5;
}
/** **Efficacité du lance-sable** (p. 117). */
export const multiplicateurDuSable = niveau => (niveau <= 0 ? 0.5 : niveau <= 2 ? 0.75 : 1);
/** **Dispersion de flotte** (p. 120) : Effet du test de Tactique (navale) de la chaîne. */
export function issueDeLaDispersion(effet) {
  if (effet <= -1) return { reussie: false, rounds: 2, md: -2, texte: 'Échec : MD−2 aux MD offensifs et défensifs pendant 2 rounds, puis nouvelle tentative possible.' };
  if (effet === 0) return { reussie: true, rounds: 3, md: -1, texte: 'Succès : l’action prend 3 rounds, MD offensifs et défensifs réduits de 1.' };
  if (effet <= 2) return { reussie: true, rounds: 2, md: 0, texte: 'Succès : l’action prend 2 rounds.' };
  return { reussie: true, rounds: 1, md: 0, texte: 'Succès exceptionnel : l’action prend 1 round.' };
}
/** La table des Chaînes de tâches (livre de règles p. 63) : le MD que le premier test donne au suivant. */
export function mdDeChaine(effet) {
  if (effet <= -6) return -3;
  if (effet <= -2) return -2;
  if (effet === -1) return -1;
  if (effet === 0) return 1;
  if (effet <= 5) return 2;
  return 3;
}
/** **Effets des coups critiques en combat de flottes** (p. 118), par localisation et Sévérité 1 à 6. */
export const EFFETS_DE_FLOTTE = {
  capteurs: ['Capteurs endommagés : MD offensif −1', 'Un capteur (au hasard) désactivé', 'Un capteur (au hasard) détruit', 'Liens des stations de capteurs endommagés : MD offensif −2',
    'Capteurs désactivés ; 2D % des opérateurs blessés ; ciblage impossible', 'Capteurs désactivés ; 2D % des stations détruites ; ciblage impossible'],
  generateur: ['Poussée −1 ou un système de capteurs ou d’armes hors ligne', 'Poussée −1 et un système de capteurs ou d’armes hors ligne',
    'Poussée −2 et deux systèmes de capteurs ou d’armes hors ligne', 'Énergie désactivée : Poussée, capteurs et armes hors ligne',
    'Énergie désactivée, Sévérité de la coque +1', 'Générateur détruit, Sévérité de la coque +1D'],
  carburant: ['Fuite : 1D % des tonnes de carburant par heure', 'Fuite accrue : 1D % des tonnes de carburant par heure', 'Fuite : 1D × 10 % du carburant',
    'Réservoir de carburant détruit', 'Réservoir de carburant détruit, Sévérité de la coque +1', 'Réservoir de carburant détruit, Sévérité de la coque +1D'],
  arme: ['Un système (au hasard) à MD−1', 'Un système (au hasard) désactivé', 'Un système (au hasard) détruit', 'Un système (au hasard) explose, Sévérité de la coque +1',
    'D3 systèmes (au hasard) détruits, Sévérité de la coque +1', '1D systèmes (au hasard) détruits, Sévérité de la coque +1'],
  blindage: ['Blindage −1', 'Blindage −D3', 'Blindage −1D', 'Blindage −1D', 'Blindage −2D, Sévérité de la coque +1', 'Blindage −2D, Sévérité de la coque +1'],
  coque: ['1D % des Points de coque ajustés', '2D % des Points de coque ajustés', '3D % des Points de coque ajustés', '4D % des Points de coque ajustés',
    '5D % des Points de coque ajustés', '6D % des Points de coque ajustés'],
  'propulseur-m': ['Poussée −1', 'Poussée −1', 'Poussée −2', 'Poussée −2', 'Propulseur-M désactivé', 'Propulseur-M détruit'],
  cargaison: ['10 % de la cargaison détruite', '1D × 10 % de la cargaison détruite', '2D × 10 % de la cargaison détruite', 'Toute la cargaison détruite',
    'Toute la cargaison détruite, Sévérité de la coque +1', 'Toute la cargaison détruite, Sévérité de la coque +1'],
  'propulseur-s': ['Tests de Propulseur-S à MD−1', 'Tests de Propulseur-S à MD−2', 'Propulseur-S désactivé', 'Propulseur-S désactivé, Sévérité de la coque +1',
    'Propulseur-S détruit, Sévérité de la coque +1', 'Propulseur-S détruit, Sévérité de la coque +1'],
  equipage: ['1D % de l’équipage subit 1D de dégâts', '2D % de l’équipage subit 2D de dégâts', '3D % de l’équipage subit 3D de dégâts ; Compétence d’équipage −1',
    'Système de survie en panne dans 1D heures', 'Système de survie en panne dans 1D rounds', 'Système de survie en panne'],
  passerelle: ['Un poste de passerelle (au hasard) désactivé', 'Redémarrage de l’ordinateur : logiciels indisponibles 2 rounds', 'Ordinateur partiellement désactivé : bande passante −50 %',
    'Un poste de passerelle (au hasard) détruit ; l’occupant subit 3D', 'Ordinateur désactivé et un poste détruit ; l’occupant subit 3D',
    'Un poste de passerelle (au hasard) détruit ; l’occupant subit 3D ; Sévérité de la coque +1'],
};
/** « Sévérité de la coque +1 » (ou +1D) aux Sévérités de chaque localisation (p. 118). */
const PLUS_COQUE = { generateur: { 5: 1, 6: 'D' }, carburant: { 5: 1, 6: 'D' }, arme: { 4: 1, 5: 1, 6: 1 }, blindage: { 5: 1, 6: 1 }, cargaison: { 5: 1, 6: 1 },
  'propulseur-s': { 4: 1, 5: 1, 6: 1 }, passerelle: { 6: 1 } };
/** Ce qu'une réparation de l'Étape des actions peut remettre en route (« désactivé ») ; le reste attend un chantier (p. 119). */
const REPARABLES = ['capteurs', 'generateur', 'propulseur-m', 'propulseur-s', 'passerelle', 'arme'];

const ntBonus = nt => (nt >= 15 ? 2 : nt >= 12 ? 1 : 0);
const plafond = (n, d) => Math.ceil(n / d);

/**
 * **La fiche de vaisseau de flotte** (p. 108-111), ou d'escadron (p. 112), calculée depuis la saisie ;
 * `competence` est la Compétence d'équipage du round (critiques, radiations, moral compris) ; une valeur
 * corrigée à la main garde l'écart que la Compétence du round y apporte.
 */
export function ficheCalculee(u, competence = u.competence) {
  const esc = u.type === 'escadron';
  const base = c => ({
    mdOffensif: (esc ? c : plafond(c, 2)) + u.logiciels.controleTir + ntBonus(u.nt),
    mdMissiles: esc ? c + u.logiciels.controleTir + ntBonus(u.nt) : u.logiciels.solution + ntBonus(u.nt),
    mdDefensif: (esc ? c : plafond(c, 2)) + u.logiciels.evitement + ntBonus(u.nt),
    lasers: c * (u.defenses.tourellesLaser.simple + u.defenses.tourellesLaser.double + u.defenses.tourellesLaser.triple) + u.defenses.tourellesLaser.double + 2 * u.defenses.tourellesLaser.triple,
    ge: plafond(u.defenses.operateurs, 3) * Math.max(0, c + u.logiciels.guerreElectronique),
    ecransMesons: Math.round((c + 3.5) * 10 * u.defenses.ecransMesons),
    amortisseurs: Math.round((c + 3.5) * 10 * u.defenses.amortisseurs),
  });
  const b = base(u.competence), r = base(competence);
  const pdb = 4 * u.defenses.batteries[0] + 8 * u.defenses.batteries[1] + 12 * u.defenses.batteries[2];
  const repulseurs = 5 * u.defenses.repulseurs.p + 10 * u.defenses.repulseurs.m + 50 * u.defenses.repulseurs.g;
  const corr = (cle, valeur, ecart = 0) => (u.corrections[cle] ?? null) === null ? valeur : u.corrections[cle] + ecart;
  const coqueAjustee = corr('coqueAjustee', esc ? u.coqueUnitaire * u.chasseurs : plafond(u.coque, 3.5));
  const defenseSalve = { pdb, lasers: r.lasers, repulseurs, ge: r.ge };
  const total = corr('defenseSalve', pdb + r.lasers + repulseurs + r.ge, (r.lasers + r.ge) - (b.lasers + b.ge));
  return {
    mdOffensif: corr('mdOffensif', r.mdOffensif, r.mdOffensif - b.mdOffensif),
    mdMissiles: corr('mdMissiles', r.mdMissiles, r.mdMissiles - b.mdMissiles),
    mdDefensif: corr('mdDefensif', r.mdDefensif, r.mdDefensif - b.mdDefensif),
    coqueAjustee,
    blindageFlotte: corr('blindageFlotte', plafond(Math.max(0, u.blindage - (u.etat?.blindagePerdu ?? 0)), 3.5)),
    seuils: Array.from({ length: 9 }, (_, i) => plafond(coqueAjustee * (i + 1), 10)),
    defenseSalve: { ...defenseSalve, total },
    ecransMesons: corr('ecransMesons', r.ecransMesons, r.ecransMesons - b.ecransMesons),
    amortisseurs: corr('amortisseurs', r.amortisseurs, r.amortisseurs - b.amortisseurs),
    lanceSables: corr('lanceSables', u.defenses.lanceSables),
  };
}
export const CORRIGEABLES = ['mdOffensif', 'mdMissiles', 'mdDefensif', 'coqueAjustee', 'blindageFlotte', 'defenseSalve', 'ecransMesons', 'amortisseurs', 'lanceSables'];

/**
 * **Dégâts d'un système d'armes standard** (p. 116) : valeur − blindage (sauf mésons), +1 aux baies à fusion
 * et électromagnétiques contre un vaisseau blindé ; rien si la valeur est inférieure à la moitié du
 * blindage ; × multiplicateur × nombre d'armes ; puis × Efficacité des attaques.
 */
export function degatsStandard({ systeme, arme, nombre, blindage, facteur, reflec = false }) {
  const a = ARMES_DE_FLOTTE[systeme][arme];
  const bl = reflec && systeme === 'tourelle' ? Math.ceil(blindage * 1.1) : blindage;
  if (arme !== 'mesons' && a.degats < bl / 2) return { ajuste: 0, sousTotal: 0, final: 0 };
  const bonus = systeme.startsWith('baie-') && ['canon-fusion', 'canon-em'].includes(arme) && bl > 0 ? 1 : 0;
  const ajuste = Math.max(0, a.degats + bonus - (arme === 'mesons' ? 0 : bl));
  const sousTotal = ajuste * MULTIPLICATEUR_DE_FLOTTE[systeme] * nombre;
  return { ajuste, sousTotal, final: Math.floor(sousTotal * multiplicateurDEfficacite(facteur)) };
}
/** Le **facteur d'attaque** (p. 116) : MD offensif − MD défensif, portée, petite cible. */
export function facteurDAttaque({ mdOffensif, mdDefensif, zone, systeme, tonnageCible }) {
  const l = [{ md: mdOffensif - mdDefensif, raison: `MD offensif ${mdOffensif} − MD défensif ${mdDefensif}` }];
  const p = { courte: 1, longue: -2, 'tres-longue': -4 }[zone];
  if (p) l.push({ md: p, raison: `portée ${C.NOM_DES_ZONES[zone]}` });
  if (tonnageCible < 100 && !['tourelle', 'barbette'].includes(systeme)) l.push({ md: -2, raison: 'cible de moins de 100 t' });
  return { facteur: l.reduce((s, x) => s + x.md, 0), lignes: l };
}
/** La portée maximale d'un système d'armes de flotte (table de son arme, Garde Haute p. 28-35). */
export const porteeDeLArme = (systeme, arme) => C.ARMES[ARMES_DE_FLOTTE[systeme]?.[arme]?.duel]?.portee ?? 'courte';
const traitsDe = (systeme, arme) => C.ARMES[ARMES_DE_FLOTTE[systeme][arme].duel];

/** Le **MD du moral** (p. 120) pour un camp. */
export function mdDuMoral({ amiralPresent, amiralAdversePerdu, amiralPerdu, partPerdue, partAdversePerdue }) {
  const l = [];
  if (amiralPresent) l.push({ md: 1, raison: 'vaisseau amiral dans la bataille' });
  if (partAdversePerdue >= 0.5) l.push({ md: 1, raison: '50 % ou plus de la flotte adverse éliminés' });
  if (amiralAdversePerdu) l.push({ md: 1, raison: 'vaisseau amiral adverse éliminé' });
  const q = Math.floor(partPerdue * 4 + 1e-9);
  if (q) l.push({ md: -q, raison: `${q * 25} % de ses vaisseaux éliminés` });
  if (amiralPerdu) l.push({ md: -1, raison: 'son vaisseau amiral éliminé' });
  return { md: l.reduce((s, x) => s + x.md, 0), lignes: l };
}

// ——— Validation ———

const exiger = (condition, message = 'Bataille de flottes invalide.') => { if (!condition) throw new Error(message); };
const objet = v => v !== null && typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const entier = (v, min, max) => Number.isSafeInteger(v) && v >= min && v <= max;
const texte = (v, max = 80) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const ident = v => typeof v === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(v);
const copier = v => JSON.parse(JSON.stringify(v));
function forme(valeur, requis, facultatifs = []) {
  exiger(objet(valeur) && requis.every(c => Object.hasOwn(valeur, c)) && Object.keys(valeur).every(c => requis.includes(c) || facultatifs.includes(c)));
}
const LOGICIELS = ['controleTir', 'solution', 'evitement', 'autoReparation', 'guerreElectronique'];
const CHAMPS_DE_L_UNITE = ['id', 'camp', 'type', 'nom', 'classe', 'tonnage', 'nt', 'reserve', 'competence', 'logiciels', 'defenseFlotte', 'coque', 'blindage', 'poussee', 'saut',
  'traits', 'armes', 'missiles', 'defenses', 'tubes', 'corrections', 'chasseurs', 'coqueUnitaire', 'porteur', 'lance', 'zone', 'accumule', 'etat'];
const CHAMPS_DE_L_ETAT = ['degats', 'critiques', 'critiquesSubis', 'expositions', 'perdus', 'detruit', 'parti', 'ions', 'reserves', 'blindagePerdu', 'competencePerdue',
  'pousseeRestante', 'lasersEnAttaque', 'reparation', 'lancesCeRound'];
function validerUnite(u) {
  forme(u, CHAMPS_DE_L_UNITE);
  exiger(ident(u.id) && ['a', 'b'].includes(u.camp) && ['vaisseau', 'escadron'].includes(u.type) && texte(u.nom, 60) && typeof u.classe === 'string' && u.classe.length <= 60
    && entier(u.tonnage, 1, 10_000_000) && entier(u.nt, 0, 33) && typeof u.reserve === 'boolean' && entier(u.competence, 0, 8) && typeof u.defenseFlotte === 'boolean'
    && entier(u.coque, 0, 100_000_000) && entier(u.blindage, 0, 200) && entier(u.poussee, 0, 20) && entier(u.saut, 0, 9) && entier(u.tubes, 0, 10_000)
    && entier(u.chasseurs, 0, 10_000) && entier(u.coqueUnitaire, 0, 100_000) && (u.porteur === null || ident(u.porteur)) && typeof u.lance === 'boolean'
    && C.ZONES.includes(u.zone) && entier(u.accumule, -50, 50), 'Unité de flotte invalide.');
  if (u.type === 'escadron') exiger(u.chasseurs >= 1 && u.coqueUnitaire >= 1, 'Un escadron a au moins un chasseur.');
  forme(u.logiciels, LOGICIELS); exiger(LOGICIELS.every(l => entier(u.logiciels[l], 0, 10)));
  forme(u.traits, ['antirad', 'blindageEM', 'reflec']); exiger(Object.values(u.traits).every(x => typeof x === 'boolean'));
  exiger(Array.isArray(u.armes) && u.armes.length <= 40 && Array.isArray(u.missiles) && u.missiles.length <= 20);
  for (const a of u.armes) {
    forme(a, ['id', 'systeme', 'arme', 'nombre', 'facteur', 'etat']);
    exiger(ident(a.id) && Object.hasOwn(ARMES_DE_FLOTTE, a.systeme) && Object.hasOwn(ARMES_DE_FLOTTE[a.systeme], a.arme) && entier(a.nombre, 1, 100_000)
      && entier(a.facteur, 1, 40) && ['ok', 'md-1', 'desactive', 'detruit'].includes(a.etat), 'Système d’armes invalide.');
  }
  for (const m of u.missiles) {
    forme(m, ['id', 'type', 'quantite', 'systeme']);
    exiger(ident(m.id) && Object.hasOwn(DEGATS_DES_MISSILES, m.type) && entier(m.quantite, 0, 1_000_000) && ['tourelle', 'barbette', 'baie-p', 'baie-m', 'baie-g'].includes(m.systeme), 'Salve invalide.');
  }
  const d = u.defenses;
  forme(d, ['batteries', 'tourellesLaser', 'repulseurs', 'operateurs', 'ecransMesons', 'amortisseurs', 'lanceSables']);
  exiger(Array.isArray(d.batteries) && d.batteries.length === 3 && d.batteries.every(x => entier(x, 0, 100_000)) && entier(d.operateurs, 0, 100_000)
    && entier(d.ecransMesons, 0, 100_000) && entier(d.amortisseurs, 0, 100_000) && entier(d.lanceSables, 0, 1_000_000));
  forme(d.tourellesLaser, ['simple', 'double', 'triple']); exiger(Object.values(d.tourellesLaser).every(x => entier(x, 0, 100_000)));
  forme(d.repulseurs, ['p', 'm', 'g']); exiger(Object.values(d.repulseurs).every(x => entier(x, 0, 100_000)));
  exiger(objet(u.corrections) && Object.keys(u.corrections).every(k => CORRIGEABLES.includes(k)) && Object.values(u.corrections).every(v => v === null || entier(v, -100, 100_000_000)));
  const e = u.etat;
  forme(e, CHAMPS_DE_L_ETAT);
  exiger(entier(e.degats, 0, 100_000_000) && entier(e.critiquesSubis, 0, 100) && entier(e.expositions, 0, 5) && entier(e.perdus, 0, 10_000) && typeof e.detruit === 'boolean'
    && typeof e.parti === 'boolean' && entier(e.blindagePerdu, 0, 200) && entier(e.competencePerdue, 0, 8) && entier(e.pousseeRestante, 0, 30)
    && entier(e.lasersEnAttaque, -1, 10_100) && entier(e.lancesCeRound, 0, 100_000));
  exiger(objet(e.critiques) && Object.keys(e.critiques).every(l => Object.hasOwn(EFFETS_DE_FLOTTE, l)));
  for (const c of Object.values(e.critiques)) { forme(c, ['severite', 'repare']); exiger(entier(c.severite, 1, 6) && typeof c.repare === 'boolean'); }
  if (e.ions !== null) { forme(e.ions, ['valeur', 'fin']); exiger(entier(e.ions.valeur, 0, 100) && entier(e.ions.fin, 0, 10_100)); }
  forme(e.reserves, ['round', 'salve', 'mesons', 'amortisseurs', 'sable']);
  exiger(Object.values(e.reserves).every(x => entier(x, 0, 100_000_000)));
  forme(e.reparation, ['round', 'restants']); exiger(entier(e.reparation.round, 0, 10_100) && entier(e.reparation.restants, 0, 1000));
}
function validerCamp(c) {
  forme(c, ['nom', 'amiral', 'initiative', 'pousseeRestante', 'rompt', 'terrain', 'dispersion', 'moral', 'commandant']);
  exiger(texte(c.nom, 60) && (c.amiral === null || ident(c.amiral)) && (c.initiative === null || entier(c.initiative, -50, 200)) && entier(c.pousseeRestante, 0, 30)
    && typeof c.rompt === 'boolean' && entier(c.terrain, 0, 10));
  if (c.dispersion !== null) { forme(c.dispersion, ['fin', 'md', 'texte']); exiger(entier(c.dispersion.fin, 0, 10_100) && entier(c.dispersion.md, -2, 0) && texte(c.dispersion.texte, 200)); }
  if (c.moral !== null) {
    forme(c.moral, ['round', 'md', 'jet', 'total', 'competence']);
    exiger(entier(c.moral.round, 0, 10_100) && entier(c.moral.md, -10, 10) && Array.isArray(c.moral.jet) && c.moral.jet.length === 2 && entier(c.moral.total, -20, 40) && entier(c.moral.competence, -2, 2));
  }
  forme(c.commandant, ['tactique', 'leadership']);
  exiger(['tactique', 'leadership'].every(k => c.commandant[k] === null || entier(c.commandant[k], -3, 15)));
}
export function validerFlotte(f) {
  forme(f, ['round', 'phase', 'zone', 'accumule', 'camps', 'unites', 'salves']);
  exiger(entier(f.round, 0, 10_000) && ['preparation', 'manoeuvre', 'attaque', 'actions'].includes(f.phase) && C.ZONES.includes(f.zone) && entier(f.accumule, -50, 50));
  forme(f.camps, ['a', 'b']); validerCamp(f.camps.a); validerCamp(f.camps.b);
  exiger(Array.isArray(f.unites) && f.unites.length <= 80); f.unites.forEach(validerUnite);
  exiger(new Set(f.unites.map(u => u.id)).size === f.unites.length);
  const unite = id => f.unites.find(u => u.id === id);
  for (const k of ['a', 'b']) exiger(f.camps[k].amiral === null || unite(f.camps[k].amiral)?.camp === k, 'Vaisseau amiral invalide.');
  for (const u of f.unites) exiger(u.porteur === null || unite(u.porteur)?.camp === u.camp, 'Porteur invalide.');
  exiger(Array.isArray(f.salves) && f.salves.length <= 100);
  for (const s of f.salves) {
    forme(s, ['id', 'source', 'cible', 'type', 'nombre', 'arrivee', 'systeme']);
    exiger(ident(s.id) && unite(s.source) && unite(s.cible) && Object.hasOwn(DEGATS_DES_MISSILES, s.type) && entier(s.nombre, 1, 10_000_000) && entier(s.arrivee, 0, 10_100)
      && ['tourelle', 'barbette', 'baie-p', 'baie-m', 'baie-g'].includes(s.systeme), 'Salve invalide.');
  }
}

// ——— L'état de la bataille ———

const ETAT_VIDE = () => ({ degats: 0, critiques: {}, critiquesSubis: 0, expositions: 0, perdus: 0, detruit: false, parti: false, ions: null,
  reserves: { round: 0, salve: 0, mesons: 0, amortisseurs: 0, sable: 0 }, blindagePerdu: 0, competencePerdue: 0, pousseeRestante: 0, lasersEnAttaque: -1,
  reparation: { round: 0, restants: 0 }, lancesCeRound: 0 });
const CAMP_VIDE = nom => ({ nom, amiral: null, initiative: null, pousseeRestante: 0, rompt: false, terrain: 0, dispersion: null, moral: null, commandant: { tactique: null, leadership: null } });
export const creerFlotte = (nomA = 'Flotte des Voyageurs', nomB = 'Flotte adverse', zone = 'tres-longue') =>
  ({ round: 0, phase: 'preparation', zone, accumule: 0, camps: { a: CAMP_VIDE(nomA), b: CAMP_VIDE(nomB) }, unites: [], salves: [] });

/** Une fiche vide, puis remplie depuis un vaisseau du livre (p. 186-220) ou celui des Voyageurs : armes de tourelles et barbettes, missiles, sable. */
function uniteVide(id, camp, type) {
  return { id, camp, type, nom: type === 'escadron' ? 'Escadron' : 'Vaisseau', classe: '', tonnage: type === 'escadron' ? 10 : 1000, nt: 12, reserve: false, competence: 2,
    logiciels: { controleTir: 0, solution: 0, evitement: 0, autoReparation: 0, guerreElectronique: 0 }, defenseFlotte: false, coque: type === 'escadron' ? 0 : 400, blindage: 0,
    poussee: type === 'escadron' ? 6 : 2, saut: 0, traits: { antirad: false, blindageEM: false, reflec: false }, armes: [], missiles: [],
    defenses: { batteries: [0, 0, 0], tourellesLaser: { simple: 0, double: 0, triple: 0 }, repulseurs: { p: 0, m: 0, g: 0 }, operateurs: 0, ecransMesons: 0, amortisseurs: 0, lanceSables: 0 },
    tubes: 0, corrections: {}, chasseurs: type === 'escadron' ? 6 : 0, coqueUnitaire: type === 'escadron' ? 4 : 0, porteur: null, lance: type !== 'escadron', zone: 'tres-longue', accumule: 0,
    etat: ETAT_VIDE() };
}
const CORRESPONDANCE_DES_ARMES = {
  'laser-faisceau': ['tourelle', 'laser-faisceau'], 'laser-pulse': ['tourelle', 'laser-pulse'], 'canon-fusion': ['tourelle', 'canon-fusion'], 'canon-plasma': ['tourelle', 'canon-plasma'],
  'faisceau-particules': ['tourelle', 'faisceau-particules'], 'canon-em': ['tourelle', 'canon-em'],
};
for (const [sys, armes] of Object.entries(ARMES_DE_FLOTTE)) if (sys !== 'tourelle') for (const [cle, a] of Object.entries(armes)) CORRESPONDANCE_DES_ARMES[a.duel] = [sys, cle];
/** Les montures d'un vaisseau (duel) traduites en systèmes d'armes de flotte (p. 108 : « pour les tourelles, comptez chaque arme »). */
export function systemesDesMontures(montures, nouvelId) {
  const armes = new Map(), missiles = new Map();
  const tourellesLaser = { simple: 0, double: 0, triple: 0 };
  let sable = 0;
  for (const m of montures) {
    const def = C.ARMES;
    if (C.MONTURES[m.monture]?.tourelle && m.armes.some(a => def[a]?.laser)) tourellesLaser[m.monture.replace('tourelle-', '')] += 1;
    // Le stock d'une monture (12 missiles par tourelle, p. 163) se compte une fois, quel que soit le nombre de rampes.
    const lanceur = m.armes.find(a => def[a]?.missile);
    if (lanceur) {
      const type = m.munition && Object.hasOwn(DEGATS_DES_MISSILES, m.munition) ? m.munition : C.munitionParDefaut(lanceur);
      const cle = `${type}|${def[lanceur].famille}`;
      missiles.set(cle, (missiles.get(cle) ?? 0) + (m.munitions || C.stockDeLaMonture(m.armes)));
    }
    for (const a of m.armes) {
      if (a === 'lance-sable') { sable += 1; continue; }
      if (def[a]?.missile) continue;
      const c = CORRESPONDANCE_DES_ARMES[a]; if (!c) continue;
      const cle = `${c[0]}|${c[1]}|${m.facteur ?? 1}`;
      armes.set(cle, (armes.get(cle) ?? 0) + 1);
    }
  }
  return {
    armes: [...armes].map(([cle, nombre]) => { const [systeme, arme, f] = cle.split('|'); return { id: nouvelId('systeme'), systeme, arme, nombre, facteur: Number(f), etat: 'ok' }; }),
    missiles: [...missiles].map(([cle, quantite]) => { const [type, systeme] = cle.split('|'); return { id: nouvelId('salve'), type, quantite, systeme }; }),
    tourellesLaser, sable,
  };
}
function depuisUnVaisseau(u, v, nouvelId, montures) {
  Object.assign(u, { nom: v.nom, classe: v.classe ?? '', tonnage: v.tonnage, nt: v.nt ?? 12, coque: v.coque, blindage: v.blindage, poussee: v.poussee, saut: v.saut });
  const s = systemesDesMontures(montures, nouvelId);
  u.armes = s.armes; u.missiles = s.missiles;
  u.defenses.tourellesLaser = s.tourellesLaser; u.defenses.lanceSables = s.sable;
}

/** Les valeurs du round d'une unité : Compétence (critique d'équipage, radiations, moral), fiche, malus des critiques. */
export function valeursDuRound(f, u) {
  const camp = f.camps[u.camp];
  const moral = camp.moral && camp.moral.round === f.round ? camp.moral.competence : 0;
  const competence = Math.max(0, u.competence - u.etat.competencePerdue + moral);
  const fiche = ficheCalculee(u, competence);
  const cr = loc => (u.etat.critiques[loc] && !u.etat.critiques[loc].repare ? u.etat.critiques[loc].severite : 0);
  const capteurs = cr('capteurs');
  const dispersion = camp.dispersion && f.round <= camp.dispersion.fin ? camp.dispersion.md : 0;
  const mdOff = (capteurs >= 4 ? -2 : capteurs ? -1 : 0) + dispersion;
  const terrain = u.type === 'vaisseau' ? camp.terrain : 0;
  const mdDef = (camp.rompt ? -1 : 0) + dispersion + terrain;
  const gen = cr('generateur'), pm = cr('propulseur-m');
  const pertePoussee = (gen >= 4 ? 99 : gen === 3 ? 2 : gen ? 1 : 0) + (pm >= 5 ? 99 : pm >= 3 ? 2 : pm ? 1 : 0);
  const reductionRad = Math.max(0, u.etat.expositions - 1) * 0.25;
  const lasers = f.round === u.etat.lasersEnAttaque ? 0 : Math.floor(fiche.defenseSalve.lasers * (1 - reductionRad));
  const salve = fiche.defenseSalve.pdb + lasers + Math.floor((fiche.defenseSalve.repulseurs + fiche.defenseSalve.ge) * (1 - reductionRad));
  return {
    competence, fiche,
    mdOffensif: fiche.mdOffensif + mdOff, mdMissiles: fiche.mdMissiles + mdOff, mdDefensif: fiche.mdDefensif + mdDef,
    poussee: Math.max(0, u.poussee - pertePoussee), ciblage: capteurs < 5 && gen < 4, defenseSalve: Math.min(salve, fiche.defenseSalve.total + (lasers - fiche.defenseSalve.lasers)),
    horsLigne: u.etat.expositions >= 5,
  };
}
const elimine = u => u.etat.detruit || u.etat.expositions >= 5;
const actif = u => !elimine(u) && !u.etat.parti;
const enLigne = u => actif(u) && !u.reserve && (u.type === 'vaisseau' || u.lance);

/** La Poussée de la flotte : celle de son vaisseau de première ligne le plus lent (le livre ne précise pas, p. 113). */
export function pousseeDeLaFlotte(f, camp) {
  const v = f.unites.filter(u => u.camp === camp && u.type === 'vaisseau' && enLigne(u));
  return v.length ? Math.min(...v.map(u => valeursDuRound(f, u).poussee)) : 0;
}
/** La portée entre deux unités : celle d'un escadron lancé, sinon celle entre les flottes. */
export function zoneEntre(f, a, b) {
  if (a.type === 'escadron') return a.zone;
  if (b.type === 'escadron') return b.zone;
  return f.zone;
}
/** Les réserves du round (défense de salve, écrans, sable) : rendues pleines au premier usage du round (p. 111, 117). */
function reserves(f, u) {
  if (u.etat.reserves.round !== f.round) {
    const r = valeursDuRound(f, u);
    u.etat.reserves = { round: f.round, salve: r.defenseSalve, mesons: r.fiche.ecransMesons, amortisseurs: r.fiche.amortisseurs, sable: 0 };
  }
  return u.etat.reserves;
}

// ——— Dégâts, critiques, radiations ———

/** Des dégâts sur une unité : chaque tranche de 10 % de la coque ajustée franchie donne un coup critique (p. 119) ; un escadron perd des chasseurs (p. 112). */
function infliger(f, u, degats, de, lignes, profondeur = 0) {
  if (degats <= 0 || elimine(u) || profondeur > 6) return;
  const { fiche } = valeursDuRound(f, u);
  const avant = u.etat.degats;
  u.etat.degats = Math.min(fiche.coqueAjustee, avant + degats);
  if (u.etat.degats >= fiche.coqueAjustee) { u.etat.detruit = true; lignes.push(`${u.nom} est une épave (Points de coque ajustés à 0, p. 109).`); return; }
  if (u.type === 'escadron') {
    const perdus = Math.min(u.chasseurs, Math.floor(u.etat.degats / u.coqueUnitaire));
    if (perdus > u.etat.perdus) { lignes.push(`${u.nom} perd ${perdus - u.etat.perdus} chasseur${perdus - u.etat.perdus > 1 ? 's' : ''} (p. 112).`); u.etat.perdus = perdus; }
    return;
  }
  const tranche = t => Math.floor(t * 10 / fiche.coqueAjustee);
  for (let i = tranche(avant); i < tranche(u.etat.degats) && !elimine(u); i++) critique(f, u, de, lignes, `seuil de ${(i + 1) * 10} %`, profondeur + 1);
}
/** **Un coup critique** (p. 118-119) : localisation 2D, Sévérité 1 au premier coup puis +1 à chaque suivant ; un escadron perd un chasseur. */
export function critique(f, u, de, lignes, raison, profondeur = 0) {
  if (elimine(u)) return;
  if (u.type === 'escadron') {
    u.etat.perdus = Math.min(u.chasseurs, u.etat.perdus + 1);
    lignes.push(`Coup critique (${raison}) sur ${u.nom} : un chasseur détruit (p. 100).`);
    if (u.etat.perdus >= u.chasseurs) u.etat.detruit = true;
    return;
  }
  const loc = C.LOCALISATIONS[de() + de()];
  const cr = u.etat.critiques[loc];
  const severite = Math.min(6, cr ? cr.severite + 1 : 1);
  u.etat.critiques[loc] = { severite, repare: false };
  u.etat.critiquesSubis += 1;
  const suite = [];
  const texteEffet = appliquer(f, u, loc, severite, de, suite, profondeur);
  lignes.push(`Coup critique (${raison}) sur ${u.nom} — ${C.NOM_DES_LOCALISATIONS[loc]}, Sévérité ${severite} : ${texteEffet} (p. 118).`, ...suite);
}
function appliquer(f, u, loc, sv, de, lignes, profondeur) {
  const base = EFFETS_DE_FLOTTE[loc][sv - 1];
  const coque = s => {
    const des = Array.from({ length: s }, de), pc = des.reduce((t, x) => t + x, 0);
    const d = Math.ceil(valeursDuRound(f, u).fiche.coqueAjustee * pc / 100);
    infliger(f, u, d, de, lignes, profondeur + 1);
    return `${s}D % (${pc} %) : ${d} points`;
  };
  let detail = '';
  if (loc === 'coque') return `${base} — ${coque(sv)}`;
  if (loc === 'blindage') {
    const d = sv === 1 ? 1 : sv === 2 ? Math.ceil(de() / 2) : sv <= 4 ? de() : de() + de();
    u.etat.blindagePerdu = Math.min(u.blindage, u.etat.blindagePerdu + d);
    detail = ` : −${d}, Blindage ${u.blindage - u.etat.blindagePerdu} (combat de flottes ${valeursDuRound(f, u).fiche.blindageFlotte})`;
  }
  if (loc === 'arme') {
    const touches = sv <= 4 ? 1 : sv === 5 ? Math.ceil(de() / 2) : de();
    const etat = sv === 1 ? 'md-1' : sv === 2 ? 'desactive' : 'detruit';
    const noms = [];
    for (let i = 0; i < touches; i++) {
      const possibles = u.armes.filter(a => a.etat !== 'detruit'); if (!possibles.length) break;
      const a = possibles[(de() * 6 + de()) % possibles.length]; a.etat = etat; noms.push(`${NOM_DES_SYSTEMES[a.systeme]} — ${NOM_DES_ARMES_DE_FLOTTE[a.arme]}`);
    }
    if (noms.length) detail = ` (${noms.join(', ')})`;
  }
  if (loc === 'equipage' && sv === 3) u.etat.competencePerdue = Math.min(u.competence, u.etat.competencePerdue + 1);
  const plus = PLUS_COQUE[loc]?.[sv];
  if (plus) {
    const avant = u.etat.critiques.coque?.severite ?? 0;
    const s = Math.min(6, avant + (plus === 'D' ? de() : 1));
    u.etat.critiques.coque = { severite: s, repare: false };
    detail += ` ; Sévérité de la coque ${s} — ${coque(s)}`;
  }
  return `${base}${detail}`;
}
/** **Radiations** (p. 119) : une exposition de plus, et ses effets ; à la cinquième, l'équipage est neutralisé. */
function exposer(u, de, lignes) {
  u.etat.expositions = Math.min(5, u.etat.expositions + 1);
  const n = u.etat.expositions;
  u.etat.competencePerdue = Math.min(u.competence, Math.max(u.etat.competencePerdue, n >= 5 ? u.competence : n));
  if (n >= 2 && n <= 4) {
    const possibles = u.armes.filter(a => a.etat !== 'detruit');
    if (possibles.length) { const a = possibles[(de() * 6 + de()) % possibles.length]; a.etat = 'detruit'; }
  }
  lignes.push(n >= 5 ? `${u.nom} : cinquième exposition aux radiations — l’équipage est neutralisé, le vaisseau ne fonctionne plus (p. 119).`
    : `${u.nom} : exposition aux radiations n° ${n} — Compétence d’équipage −${n}${n >= 2 ? `, défense de salve (lasers, répulseurs, guerre électronique) −${(n - 1) * 25} %, un système d’armes éliminé` : ''} (p. 119).`);
}

// ——— Les gestes ———

/**
 * Les gestes de la bataille de flottes ; `false` si la commande n'en est pas un. `outils` : `noter` (journal
 * du module) et `nouvelId`, prêtés par le moteur ; `vaisseau` : celui des Voyageurs.
 */
export function commandeDeFlotte(s, id, c, de, { noter, nouvelId }) {
  if (!id.startsWith('flotte')) return false;
  const f = s.flotte;
  const lignes = [];
  const finir = premiere => { noter(s, [premiere, ...lignes].join(' ')); return true; };
  const enCours = () => exiger(f, 'Aucune bataille de flottes en cours.');
  const NOMS_DES_PHASES = { manoeuvre: 'de manœuvre', attaque: 'd’attaque', actions: 'des actions', preparation: 'de préparation' };
  const phase = (...ph) => { enCours(); exiger(ph.includes(f.phase), `Pas en étape ${ph.map(p => NOMS_DES_PHASES[p]).join(' ou ')}.`); };
  const unite = uid => { enCours(); const u = f.unites.find(x => x.id === uid); exiger(u, 'Unité inconnue.'); return u; };
  const effetSaisi = e => { exiger(entier(e, -20, 20), 'Effet de −20 à +20.'); return e; };
  const autre = camp => (camp === 'a' ? 'b' : 'a');
  switch (id) {
    case 'flotte-commencer': {
      forme(c, [], ['nomA', 'nomB', 'zone', 'des']); exiger(!f, 'Une bataille de flottes est déjà en cours.');
      exiger(c.zone === undefined || C.ZONES.includes(c.zone), 'Zone de portée inconnue.');
      exiger((c.nomA === undefined || texte(c.nomA, 60)) && (c.nomB === undefined || texte(c.nomB, 60)), 'Nom de flotte invalide.');
      s.flotte = creerFlotte(c.nomA?.trim(), c.nomB?.trim(), c.zone ?? 'tres-longue');
      return finir(`Bataille de flottes : ${s.flotte.camps.a.nom} contre ${s.flotte.camps.b.nom}, à Portée ${C.NOM_DES_ZONES[s.flotte.zone]} (Garde Haute p. 103-113).`);
    }
    case 'flotte-unite': {
      forme(c, ['camp', 'type'], ['modele', 'voyageurs', 'fiche', 'des']); enCours();
      exiger(['a', 'b'].includes(c.camp) && ['vaisseau', 'escadron'].includes(c.type), 'Unité invalide.');
      exiger(f.unites.length < 80, 'Quatre-vingts unités au plus.');
      const u = uniteVide(nouvelId(c.type), c.camp, c.type);
      if (c.voyageurs) { exiger(s.vaisseau, 'Aucun vaisseau des Voyageurs.'); depuisUnVaisseau(u, { ...s.vaisseau, classe: s.vaisseau.modele ? VAISSEAUX.find(m => m.id === s.vaisseau.modele)?.nom ?? '' : '' }, nouvelId, s.vaisseau.armes); }
      else if (c.modele) {
        const m = VAISSEAUX.find(x => x.id === c.modele); exiger(m, 'Vaisseau du livre inconnu.');
        depuisUnVaisseau(u, { ...m, classe: m.nom }, nouvelId, (m.armes ?? []).map(x => ({ monture: x.monture, armes: x.armes, munition: null, munitions: 0, facteur: 1 })));
        if (c.type === 'escadron') { u.coqueUnitaire = m.coque; u.coque = 0; u.nom = `Escadron de ${m.nom.toLowerCase()}s`; }
      }
      if (c.fiche !== undefined) remplir(u, c.fiche);
      if (u.type === 'escadron') { u.zone = f.zone; u.lance = false; }
      validerUnite(u); f.unites.push(u);
      return finir(`${f.camps[c.camp].nom} : ${u.nom}${u.type === 'escadron' ? ` (${u.chasseurs} chasseurs)` : ` (${u.tonnage} t)`}.`);
    }
    case 'flotte-modifier': {
      forme(c, ['unite', 'fiche'], ['des']); const u = unite(c.unite);
      const avant = copier(u); remplir(u, c.fiche);
      try { validerUnite(u); validerFlotte(f); } catch (e) { Object.assign(u, avant); throw e; }
      return true;
    }
    case 'flotte-retirer': {
      forme(c, ['unite'], ['des']); const u = unite(c.unite);
      f.unites = f.unites.filter(x => x !== u);
      f.salves = f.salves.filter(x => x.source !== u.id && x.cible !== u.id);
      for (const x of f.unites) if (x.porteur === u.id) x.porteur = null;
      for (const k of ['a', 'b']) if (f.camps[k].amiral === u.id) f.camps[k].amiral = null;
      return finir(`${u.nom} quitte la bataille.`);
    }
    case 'flotte-arme': {
      forme(c, ['unite', 'systeme', 'arme', 'nombre'], ['facteur', 'des']); const u = unite(c.unite);
      exiger(Object.hasOwn(ARMES_DE_FLOTTE, c.systeme) && Object.hasOwn(ARMES_DE_FLOTTE[c.systeme], c.arme), 'Arme absente de la table des Armes de combat de flottes (p. 110).');
      exiger(entier(c.nombre, 1, 100_000) && (c.facteur === undefined || entier(c.facteur, 1, 40)), 'Nombre invalide.');
      u.armes.push({ id: nouvelId('systeme'), systeme: c.systeme, arme: c.arme, nombre: c.nombre, facteur: c.facteur ?? 1, etat: 'ok' }); validerUnite(u);
      return true;
    }
    case 'flotte-missile': {
      forme(c, ['unite', 'type', 'quantite'], ['systeme', 'des']); const u = unite(c.unite);
      exiger(Object.hasOwn(DEGATS_DES_MISSILES, c.type), 'Munition sans valeur en combat de flottes (p. 111).');
      u.missiles.push({ id: nouvelId('salve'), type: c.type, quantite: c.quantite, systeme: c.systeme ?? 'baie-m' }); validerUnite(u);
      return true;
    }
    case 'flotte-retirer-arme': {
      forme(c, ['unite', 'armeId'], ['des']); const u = unite(c.unite);
      u.armes = u.armes.filter(a => a.id !== c.armeId); u.missiles = u.missiles.filter(a => a.id !== c.armeId);
      return true;
    }
    case 'flotte-corriger': {
      forme(c, ['unite', 'cle', 'valeur'], ['des']); const u = unite(c.unite);
      exiger(CORRIGEABLES.includes(c.cle) && (c.valeur === null || entier(c.valeur, -100, 100_000_000)), 'Correction invalide.');
      if (c.valeur === null) delete u.corrections[c.cle]; else u.corrections[c.cle] = c.valeur;
      return finir(`${u.nom} : ${c.cle} ${c.valeur === null ? 'rendu au calcul' : `corrigé à ${c.valeur}`} (Garde Haute p. 108-111).`);
    }
    case 'flotte-camp': {
      forme(c, ['camp'], ['nom', 'amiral', 'terrain', 'tactique', 'leadership', 'des']); enCours();
      exiger(['a', 'b'].includes(c.camp), 'Camp inconnu.');
      const k = f.camps[c.camp];
      if (c.nom !== undefined) { exiger(texte(c.nom, 60), 'Nom invalide.'); k.nom = c.nom.trim(); }
      if (c.amiral !== undefined) { exiger(c.amiral === null || unite(c.amiral).camp === c.camp, 'Le vaisseau amiral est de la flotte.'); k.amiral = c.amiral; }
      if (c.terrain !== undefined) { exiger(entier(c.terrain, 0, 10), 'Terrain de 0 à 10.'); k.terrain = c.terrain; }
      for (const t of ['tactique', 'leadership']) if (c[t] !== undefined) { exiger(c[t] === null || entier(c[t], -3, 15), 'Niveau invalide.'); k.commandant[t] = c[t]; }
      validerFlotte(f);
      if (c.terrain) lignes.push(`Terrain céleste : MD défensif +${c.terrain} (un par point de Poussée de supériorité, p. 122).`);
      return finir(`${k.nom}${c.amiral ? ` : vaisseau amiral ${unite(c.amiral).nom} (MD+1 au Moral, p. 113)` : ''}.`);
    }
    case 'flotte-initiative': {
      forme(c, [], ['tactique', 'total', 'des']); phase('preparation');
      for (const k of ['a', 'b']) exiger(f.unites.some(u => u.camp === k && enLigne(u)), `${f.camps[k].nom} n’a aucun vaisseau en ligne.`);
      exiger(c.tactique === undefined || c.tactique === null || entier(c.tactique, -20, 20), 'Effet de Tactique invalide.');
      exiger(c.total === undefined || c.total === null || entier(c.total, 2, 12), 'Total de 2D invalide.');
      const l = [];
      for (const k of ['a', 'b']) {
        const v = f.unites.filter(u => u.camp === k && u.type === 'vaisseau' && enLigne(u)), r = v.map(u => valeursDuRound(f, u));
        const comp = Math.round(r.reduce((t, x) => t + x.competence, 0) / r.length), md = Math.round(r.reduce((t, x) => t + x.mdOffensif, 0) / r.length);
        const pou = pousseeDeLaFlotte(f, k);
        const j = k === 'a' && c.total ? null : [de(), de()];
        const deux = j ? j[0] + j[1] : c.total;
        const cmd = f.camps[k].commandant.tactique;
        const tac = k === 'a' ? (c.tactique ?? 0) : cmd === null ? 0 : de() + de() + cmd - 8;
        f.camps[k].initiative = deux + comp + pou + md + tac;
        l.push(`${f.camps[k].nom} : 2D ${j ? `(${j.join(' + ')})` : deux} + Compétence ${comp} + Poussée ${pou} + MD offensif ${md}${tac ? ` + Tactique (navale) ${tac}` : ''} = ${f.camps[k].initiative}`);
      }
      f.round = 1; f.phase = 'manoeuvre'; debutDeRound(f);
      return finir(`Initiative de flotte (une fois par flotte, Garde Haute p. 113) — ${l.join(' ; ')}.`);
    }
    case 'flotte-phase': {
      forme(c, [], ['des']); enCours(); exiger(f.phase !== 'preparation', 'Lancez d’abord l’Initiative.');
      if (f.phase === 'manoeuvre') f.phase = 'attaque';
      else if (f.phase === 'attaque') f.phase = 'actions';
      else { f.round += 1; f.phase = 'manoeuvre'; debutDeRound(f); }
      const arrivent = f.phase === 'attaque' ? f.salves.filter(x => x.arrivee <= f.round).length : 0;
      return finir(`Round ${f.round}, étape ${NOMS_DES_PHASES[f.phase]}.${arrivent ? ` ${arrivent} salve${arrivent > 1 ? 's' : ''} frappe${arrivent > 1 ? 'nt' : ''} ce round.` : ''}`);
    }
    case 'flotte-manoeuvre': {
      forme(c, ['poussee', 'sens'], ['camp', 'unite', 'des']); phase('manoeuvre');
      exiger(entier(c.poussee, 1, 30) && ['rapprocher', 'eloigner'].includes(c.sens), 'Mouvement invalide.');
      const signe = c.sens === 'rapprocher' ? c.poussee : -c.poussee;
      if (c.unite) {
        const u = unite(c.unite); exiger(u.type === 'escadron' && u.lance && actif(u), 'Seul un escadron lancé manœuvre seul (p. 113).');
        exiger(u.etat.pousseeRestante >= c.poussee, `${u.nom} n’a que ${u.etat.pousseeRestante} de Poussée ce round.`);
        u.etat.pousseeRestante -= c.poussee;
        const r = C.deplacer(u.zone, u.accumule, signe); u.zone = r.zone; u.accumule = r.accumule;
        return finir(`${u.nom} ${c.sens === 'rapprocher' ? 'se rapproche de' : 's’éloigne de'} la flotte adverse : Portée ${C.NOM_DES_ZONES[u.zone]}.`);
      }
      exiger(['a', 'b'].includes(c.camp), 'Camp inconnu.');
      const k = f.camps[c.camp];
      exiger(k.pousseeRestante >= c.poussee, `${k.nom} n’a que ${k.pousseeRestante} de Poussée ce round (le plus lent de ses vaisseaux).`);
      k.pousseeRestante -= c.poussee;
      const r = C.deplacer(f.zone, f.accumule, signe); f.zone = r.zone; f.accumule = r.accumule;
      return finir(`${k.nom} ${c.sens === 'rapprocher' ? 'se rapproche' : 's’éloigne'} (Poussée ${c.poussee}) : Portée ${C.NOM_DES_ZONES[f.zone]}${r.accumule ? ` (${Math.abs(r.accumule)} / ${C.POUSSEE_DE_LA_ZONE[f.zone]} vers la suivante)` : ''} (p. 113-114).`);
    }
    case 'flotte-lancer': {
      forme(c, ['unite'], ['des']); phase('manoeuvre');
      const u = unite(c.unite); exiger(u.type === 'escadron' && !u.lance && actif(u), 'Cet escadron n’attend pas au hangar.');
      if (u.porteur) {
        const p = unite(u.porteur); exiger(actif(p), `${p.nom} ne peut plus lancer.`);
        const vivants = u.chasseurs - u.etat.perdus;
        exiger(p.etat.lancesCeRound + vivants <= p.tubes * 10, `${p.nom} lance ${p.tubes * 10} chasseurs par round (tubes × 10, p. 108) : ${p.tubes * 10 - p.etat.lancesCeRound} encore.`);
        p.etat.lancesCeRound += vivants;
      }
      u.lance = true; u.zone = f.zone; u.accumule = 0;
      return finir(`${u.nom} est lancé à Portée ${C.NOM_DES_ZONES[u.zone]} ; il peut attaquer ce round (p. 115).`);
    }
    case 'flotte-tir': return tirer(f, c, de, lignes, finir, unite, effetSaisi);
    case 'flotte-salve': {
      forme(c, ['source', 'missileId', 'nombre', 'cible'], ['des']); phase('attaque');
      const u = unite(c.source), cible = unite(c.cible);
      exiger(enLigne(u) && enLigne(cible) && u.camp !== cible.camp, 'Tir impossible (réserve, épave, même flotte ou escadron au hangar).');
      const m = u.missiles.find(x => x.id === c.missileId); exiger(m, 'Missiles inconnus.');
      exiger(entier(c.nombre, 1, m.quantite), `Il reste ${m.quantite} ${C.MUNITIONS[m.type].torpille ? 'torpilles' : 'missiles'}.`);
      exiger(valeursDuRound(f, u).ciblage, `${u.nom} ne peut plus cibler (capteurs ou énergie, p. 118).`);
      m.quantite -= c.nombre;
      const zone = zoneEntre(f, u, cible), vol = C.roundsDeVol(zone, C.MUNITIONS[m.type].poussee);
      f.salves.push({ id: nouvelId('salve'), source: u.id, cible: cible.id, type: m.type, nombre: c.nombre, arrivee: f.round + vol, systeme: m.systeme });
      return finir(`${u.nom} lance ${c.nombre} × ${C.MUNITIONS[m.type].nom.toLowerCase()} sur ${cible.nom} (Portée ${C.NOM_DES_ZONES[zone]}) : ${vol ? `impact au round ${f.round + vol}` : 'impact ce round'} (p. 116-117).`);
    }
    case 'flotte-impact': return impact(f, c, de, lignes, finir, unite);
    case 'flotte-reparer': {
      forme(c, ['unite', 'localisation'], ['des']); phase('actions');
      const u = unite(c.unite); exiger(actif(u), `${u.nom} ne répare plus.`);
      const cr = u.etat.critiques[c.localisation]; exiger(cr && !cr.repare, 'Aucun coup critique à réparer ici.');
      exiger(REPARABLES.includes(c.localisation), 'Ce qui est détruit attend une base ou un chantier naval (p. 119).');
      const pts = pointsDeReparation(f, u);
      exiger(pts >= cr.severite, `Réparer coûte ${cr.severite} point${cr.severite > 1 ? 's' : ''} ; il en reste ${pts} ce round.`);
      u.etat.reparation.restants -= cr.severite; cr.repare = true;
      if (c.localisation === 'arme') for (const a of u.armes) if (['md-1', 'desactive'].includes(a.etat)) a.etat = 'ok';
      return finir(`${u.nom} répare ${C.NOM_DES_LOCALISATIONS[c.localisation]} (Sévérité ${cr.severite}) : ${u.etat.reparation.restants} point${u.etat.reparation.restants > 1 ? 's' : ''} de réparation restent ce round (p. 120).`);
    }
    case 'flotte-moral': {
      forme(c, ['camp'], ['des']); phase('actions'); exiger(['a', 'b'].includes(c.camp), 'Camp inconnu.');
      const r = moralDe(f, c.camp);
      const j = [de(), de()], total = j[0] + j[1] + r.md;
      f.camps[c.camp].moral = { round: f.round + 1, md: r.md, jet: j, total, competence: 0 };
      return finir(`Moral de ${f.camps[c.camp].nom} : 2D (${j.join(' + ')}) ${r.md >= 0 ? '+' : '−'} ${Math.abs(r.md)} = ${total}${r.lignes.length ? ` (${r.lignes.map(x => `${x.md > 0 ? '+' : ''}${x.md} ${x.raison}`).join(', ')})` : ''}. Le livre ne chiffre pas l’effet (p. 120) : le meneur fixe la Compétence de la flotte pour le round ${f.round + 1}.`);
    }
    case 'flotte-moral-competence': {
      forme(c, ['camp', 'competence'], ['des']); enCours(); exiger(['a', 'b'].includes(c.camp) && entier(c.competence, -2, 2), 'Compétence de −2 à +2.');
      const k = f.camps[c.camp]; exiger(k.moral, 'Faites d’abord le test de Moral.');
      k.moral.competence = c.competence;
      return finir(`${k.nom} : Compétence d’équipage ${c.competence >= 0 ? '+' : '−'}${Math.abs(c.competence)} au round ${k.moral.round}, décision du meneur après le Moral.`);
    }
    case 'flotte-rompre': {
      forme(c, ['camp'], ['des']); enCours(); exiger(['a', 'b'].includes(c.camp), 'Camp inconnu.');
      const k = f.camps[c.camp]; k.rompt = !k.rompt;
      return finir(k.rompt ? `${k.nom} rompt le combat : MD défensif −1, pas d’arme spinale jusqu’à la fin de l’action (p. 120).` : `${k.nom} reprend le combat.`);
    }
    case 'flotte-disperser': {
      forme(c, ['camp', 'mode'], ['leadership', 'tactique', 'des']); phase('actions');
      exiger(['a', 'b'].includes(c.camp) && ['disperser', 'rallier'].includes(c.mode), 'Dispersion invalide.');
      const k = f.camps[c.camp];
      let l, t, detail;
      if (c.camp === 'a') { l = effetSaisi(c.leadership); const md = mdDeChaine(l); t = effetSaisi(c.tactique); detail = `Leadership Effet ${l} (MD ${md >= 0 ? '+' : ''}${md} à la chaîne), Tactique (navale) Effet ${t}`; } else {
        const jl = de() + de(), md = mdDeChaine(l = jl + (k.commandant.leadership ?? 0) - 8), jt = de() + de();
        t = jt + (k.commandant.tactique ?? 0) + md - 10;
        detail = `Leadership 2D (${jl}) + ${k.commandant.leadership ?? 0} contre 8 : Effet ${l}, MD ${md >= 0 ? '+' : ''}${md} ; Tactique (navale) 2D (${jt}) + ${k.commandant.tactique ?? 0} ${md >= 0 ? '+' : '−'} ${Math.abs(md)} contre 10 : Effet ${t}`;
      }
      const r = issueDeLaDispersion(t);
      k.dispersion = { fin: f.round + r.rounds, md: r.md, texte: `${c.mode === 'disperser' ? 'Dispersion' : 'Ralliement'} : ${r.texte}`.slice(0, 200) };
      return finir(`${k.nom} — ${c.mode === 'disperser' ? 'dispersion' : 'ralliement'} (${detail}) : ${r.texte} Les vaisseaux en cause n’agissent pas autrement ; les nouvelles formations se notent à la main (p. 120).`);
    }
    case 'flotte-recuperer': {
      forme(c, ['unite', 'pousseeChasseur', 'pousseePorteur'], ['autres', 'effet', 'des']); phase('actions');
      const u = unite(c.unite); exiger(u.type === 'escadron' && u.lance && actif(u), 'Seul un escadron lancé se récupère.');
      exiger(u.porteur, 'Cet escadron n’a pas de porte-vaisseaux.');
      const p = unite(u.porteur); exiger(actif(p), `${p.nom} ne peut pas récupérer.`);
      exiger(entier(c.pousseeChasseur, 0, 20) && entier(c.pousseePorteur, 0, 20) && (c.autres === undefined || entier(c.autres, 0, 1000)), 'Poussées invalides.');
      const md = -(c.pousseeChasseur + c.pousseePorteur) - (c.autres ?? 0);
      let effet, detail;
      if (u.camp === 'a' && c.effet !== undefined && c.effet !== null) { effet = effetSaisi(c.effet); detail = `Effet ${effet}`; } else {
        const j = de() + de(); effet = j + u.competence + md - 6; detail = `2D (${j}) + Pilote ${u.competence} ${md >= 0 ? '+' : '−'} ${Math.abs(md)} contre 6 : Effet ${effet}`;
      }
      if (effet >= 0) { u.lance = false; return finir(`${u.nom} appontent sur ${p.nom} (Pilote Routine 6+, ${detail}, 1D minutes, p. 102).`); }
      const d = de(), degats = d * (c.pousseeChasseur + c.pousseePorteur);
      infliger(f, u, degats, de, lignes); infliger(f, p, degats, de, lignes);
      return finir(`${u.nom} ratent l’appontage sur ${p.nom} (${detail}) : 1D (${d}) × ${c.pousseeChasseur + c.pousseePorteur} = ${degats} de dégâts à chacun, sans blindage (p. 102).`);
    }
    case 'flotte-quitter': {
      forme(c, ['unite'], ['des']); const u = unite(c.unite); u.etat.parti = !u.etat.parti;
      return finir(u.etat.parti ? `${u.nom} quitte la bataille (saut ou fuite).` : `${u.nom} revient dans la bataille.`);
    }
    case 'flotte-reserve': {
      forme(c, ['unite'], ['des']); const u = unite(c.unite); exiger(u.type === 'vaisseau', 'Seul un vaisseau va en réserve.');
      u.reserve = !u.reserve;
      return finir(u.reserve ? `${u.nom} passe en réserve, à portée Très longue ou Lointaine de l’ennemi (p. 114).` : `${u.nom} rejoint la première ligne.`);
    }
    case 'flotte-terminer': {
      forme(c, [], ['des']); enCours();
      const bilan = k => { const u = f.unites.filter(x => x.camp === k && x.type === 'vaisseau'); return `${f.camps[k].nom} : ${u.filter(elimine).length} / ${u.length} vaisseaux éliminés`; };
      s.flotte = null;
      return finir(`Fin de la bataille de flottes (round ${f.round}) — ${bilan('a')} ; ${bilan('b')}.`);
    }
    default: return false;
  }
}

/** Le moral d'un camp (p. 120) : vaisseaux de la flotte (escadrons à part) éliminés. */
export function moralDe(f, camp) {
  const part = k => { const v = f.unites.filter(u => u.camp === k && u.type === 'vaisseau'); return v.length ? v.filter(elimine).length / v.length : 0; };
  const amiral = k => f.unites.find(u => u.id === f.camps[k].amiral);
  const a = amiral(camp), b = amiral(camp === 'a' ? 'b' : 'a');
  return mdDuMoral({ amiralPresent: !!a && actif(a), amiralPerdu: !!a && elimine(a), amiralAdversePerdu: !!b && elimine(b), partPerdue: part(camp), partAdversePerdue: part(camp === 'a' ? 'b' : 'a') });
}
const pointsDeReparation = (f, u) => {
  if (u.etat.reparation.round !== f.round) u.etat.reparation = { round: f.round, restants: 2 * valeursDuRound(f, u).competence + u.logiciels.autoReparation };
  return u.etat.reparation.restants;
};
/** Au début d'un round : la Poussée revient, les ions se dissipent, la dispersion finit. */
function debutDeRound(f) {
  for (const k of ['a', 'b']) {
    f.camps[k].pousseeRestante = pousseeDeLaFlotte(f, k);
    if (f.camps[k].dispersion && f.round > f.camps[k].dispersion.fin) f.camps[k].dispersion = null;
  }
  for (const u of f.unites) {
    if (u.etat.ions && f.round > u.etat.ions.fin) u.etat.ions = null;
    u.etat.pousseeRestante = u.type === 'escadron' ? valeursDuRound(f, u).poussee : 0;
    u.etat.lancesCeRound = 0;
    for (const a of u.armes) if (a.etat === 'desactive' && !(u.etat.critiques.arme && !u.etat.critiques.arme.repare)) a.etat = 'ok';
  }
}

/** Remplir une fiche depuis la saisie : seuls les champs connus, validés ensuite. */
function remplir(u, fiche) {
  exiger(objet(fiche), 'Fiche invalide.');
  const simples = ['nom', 'classe', 'tonnage', 'nt', 'competence', 'coque', 'blindage', 'poussee', 'saut', 'tubes', 'chasseurs', 'coqueUnitaire', 'porteur', 'defenseFlotte', 'reserve'];
  for (const [cle, v] of Object.entries(fiche)) {
    if (simples.includes(cle)) u[cle] = typeof v === 'string' && cle !== 'porteur' ? v.trim() : v;
    else if (cle === 'logiciels' || cle === 'traits') { exiger(objet(v)); u[cle] = { ...u[cle], ...v }; }
    else if (cle === 'defenses') {
      exiger(objet(v));
      const d = u.defenses;
      for (const [k2, v2] of Object.entries(v)) d[k2] = objet(v2) ? { ...d[k2], ...v2 } : v2;
    } else exiger(false, `Champ inconnu : ${cle}.`);
  }
}

/** **Tirer** (p. 115-116) : un système d'armes ou une batterie (`nombre` ≤ le système) contre une cible. */
function tirer(f, c, de, lignes, finir, unite, effetSaisi) {
  forme(c, ['source', 'armeId', 'cible'], ['nombre', 'effet', 'des']);
  exiger(f && f.phase === 'attaque', 'Pas en étape d’attaque.');
  const u = unite(c.source), cible = unite(c.cible);
  exiger(enLigne(u) && enLigne(cible) && u.camp !== cible.camp, 'Tir impossible (réserve, épave, même flotte ou escadron au hangar).');
  const a = u.armes.find(x => x.id === c.armeId); exiger(a, 'Système d’armes inconnu.');
  exiger(['ok', 'md-1'].includes(a.etat), 'Ce système d’armes est hors service.');
  const vu = valeursDuRound(f, u), vc = valeursDuRound(f, cible);
  exiger(vu.ciblage, `${u.nom} ne peut plus cibler (capteurs ou énergie, p. 118).`);
  const vivants = u.type === 'escadron' ? u.chasseurs - u.etat.perdus : 1;
  const max = a.nombre * vivants, nombre = c.nombre ?? max;
  exiger(entier(nombre, 1, max), `Ce système compte ${max} arme${max > 1 ? 's' : ''}.`);
  const zone = zoneEntre(f, u, cible), portee = porteeDeLArme(a.systeme, a.arme);
  exiger(C.rangDeZone(zone) <= C.rangDeZone(portee), `Hors de portée : ${C.NOM_DES_ZONES[zone]}, ${NOM_DES_ARMES_DE_FLOTTE[a.arme].toLowerCase()} jusqu’à ${C.NOM_DES_ZONES[portee]} (p. 116).`);
  if (ARMES_DE_FLOTTE[a.systeme][a.arme].laser && a.systeme === 'tourelle') u.etat.lasersEnAttaque = f.round;
  const def = ARMES_DE_FLOTTE[a.systeme][a.arme], traits = traitsDe(a.systeme, a.arme);
  const mdDefensif = vc.mdDefensif + (cible.type === 'escadron' && C.rangDeZone(zone) <= 1 ? 1 : 0);
  const titre = `${u.nom} tire (${nombre} × ${NOM_DES_SYSTEMES[a.systeme].toLowerCase()} — ${NOM_DES_ARMES_DE_FLOTTE[a.arme].toLowerCase()}${a.systeme === 'spinale' ? `, facteur ${a.facteur}` : ''}) sur ${cible.nom}`;
  // Les armes à ions (p. 109-110) : effet total ÷ coque ajustée de la cible.
  if (def.ion) {
    if (cible.traits.blindageEM) return finir(`${titre} : ${cible.nom} a le trait Blindage EM — sans effet (p. 109).`);
    const total = def.ion * nombre, n = Math.floor(total / vc.fiche.coqueAjustee);
    if (!n) return finir(`${titre} : ${total} d’effet ionique pour ${vc.fiche.coqueAjustee} points de coque — sans effet (p. 110).`);
    const rounds = vu.mdOffensif >= 2 * mdDefensif ? 2 : 1;
    cible.etat.ions = { valeur: Math.min(100, (cible.etat.ions?.valeur ?? 0) + n), fin: f.round + rounds - 1 };
    return finir(`${titre} : ${total} ÷ ${vc.fiche.coqueAjustee} = ${n} — ${cible.nom} réduit sa Poussée de ${n} ou perd ${n} système${n > 1 ? 's' : ''} d’armes, à son choix, ${rounds} round${rounds > 1 ? 's' : ''} (p. 110).`);
  }
  let brut;
  if (a.systeme === 'spinale') {
    exiger(!f.camps[u.camp].rompt, 'Une flotte qui rompt le combat n’utilise pas ses armes spinales (p. 120).');
    exiger(cible.tonnage >= 2000, 'Une arme spinale ne vise pas un vaisseau de moins de 2 000 t (p. 34).');
    const md = C.mdDAttaque({ zone, arme: def.duel, tonnageCible: cible.tonnage, tonnageTireur: u.tonnage }).md + u.logiciels.controleTir + (a.etat === 'md-1' ? -1 : 0);
    let effet, detail;
    if (u.camp === 'a' && c.effet !== undefined && c.effet !== null) { effet = effetSaisi(c.effet); detail = `Effet ${effet}`; } else {
      const j = [de(), de()]; effet = j[0] + j[1] + vu.competence + md - 8;
      detail = `2D (${j.join(' + ')}) + Compétence ${vu.competence} ${md >= 0 ? '+' : '−'} ${Math.abs(md)} = ${effet + 8}, Effet ${effet}`;
    }
    if (effet < 0) return finir(`${titre} : ${detail} — manqué (p. 116).`);
    const ajuste = Math.max(0, def.degats - (a.arme === 'mesons' ? 0 : vc.fiche.blindageFlotte));
    brut = ajuste * 1000 * a.facteur * nombre;
    lignes.push(`${detail} — touché : (${def.degats} − blindage ${a.arme === 'mesons' ? 0 : vc.fiche.blindageFlotte}) × 1 000 × ${a.facteur} = ${brut}.`);
  } else {
    const fa = facteurDAttaque({ mdOffensif: vu.mdOffensif, mdDefensif, zone, systeme: a.systeme, tonnageCible: cible.tonnage });
    const d = degatsStandard({ systeme: a.systeme, arme: a.arme, nombre, blindage: vc.fiche.blindageFlotte, facteur: fa.facteur, reflec: cible.traits.reflec });
    brut = d.final;
    lignes.push(`(${def.degats} − blindage ${a.arme === 'mesons' ? 0 : vc.fiche.blindageFlotte}) = ${d.ajuste} × ${MULTIPLICATEUR_DE_FLOTTE[a.systeme]} × ${nombre} = ${d.sousTotal} ; facteur d’attaque ${fa.facteur} (${fa.lignes.map(x => `${x.md >= 0 ? '+' : ''}${x.md} ${x.raison}`).join(', ')}) → × ${multiplicateurDEfficacite(fa.facteur)} = ${brut} (p. 116).`);
  }
  return encaisser(f, u, cible, brut, { systeme: a.systeme, traits, mdOff: vu.mdOffensif, competence: vu.competence, mdDefensif }, de, lignes, () => finir(titre));
}
/** L'impact d'une salve (p. 116-117) : défense de salve, dégâts × missiles restants, écrans, radiations. */
function impact(f, c, de, lignes, finir, unite) {
  forme(c, ['salveId'], ['defense', 'des']);
  exiger(f && f.phase === 'attaque', 'Pas en étape d’attaque.');
  const s = f.salves.find(x => x.id === c.salveId); exiger(s, 'Salve inconnue.');
  exiger(s.arrivee <= f.round, `Cette salve frappe au round ${s.arrivee}.`);
  f.salves = f.salves.filter(x => x !== s);
  const u = unite(s.source), cible = unite(s.cible), mu = C.MUNITIONS[s.type];
  const titre = `Salve de ${u.nom} (${s.nombre} × ${mu.nom.toLowerCase()}) sur ${cible.nom}`;
  if (elimine(cible) || cible.etat.parti) return finir(`${titre} : plus de cible.`);
  const r = reserves(f, cible), vc = valeursDuRound(f, cible), vu = valeursDuRound(f, u);
  // Contre des torpilles, deux points par torpille ; contre des ogives multiples, la défense perd 20 % (p. 111, 117).
  const parProjectile = mu.torpille ? 2 : 1, utile = Math.floor(r.salve * (mu.x3 ? 0.8 : 1));
  const voulu = c.defense === undefined || c.defense === null ? utile : c.defense;
  exiger(entier(voulu, 0, utile), `La défense de salve n’a que ${utile} points ce round.`);
  const detruits = Math.min(s.nombre, Math.floor(voulu / parProjectile));
  const depense = detruits * parProjectile;
  r.salve -= mu.x3 ? Math.ceil(depense / 0.8) : depense;
  r.salve = Math.max(0, r.salve);
  const restants = s.nombre - detruits;
  lignes.push(`Défense de salve : ${depense} point${depense > 1 ? 's' : ''}, ${detruits} détruit${detruits > 1 ? 's' : ''}${mu.torpille ? ' (deux points par torpille)' : ''}${mu.x3 ? ' (ogives multiples : défense −20 %)' : ''} ; ${restants} frappent.`);
  if (!restants) return finir(`${titre} — arrêtée.`);
  const ajuste = Math.max(0, DEGATS_DES_MISSILES[s.type] - vc.fiche.blindageFlotte);
  const brut = ajuste * restants;
  lignes.push(`(${DEGATS_DES_MISSILES[s.type]} − blindage ${vc.fiche.blindageFlotte}) × ${restants} = ${brut} (p. 117).`);
  return encaisser(f, u, cible, brut, { systeme: s.systeme, traits: { rayonnement: !!mu.rayonnement, nucleaire: !!mu.nucleaire }, mdOff: vu.mdMissiles, competence: vu.competence,
    // Torpilles anti-radiation : le MD défensif de la cible est divisé par deux, arrondi à l'inférieur (p. 117).
    mdDefensif: mu.antiRadiation ? Math.floor(vc.mdDefensif / 2) : vc.mdDefensif, missile: true },
    de, lignes, () => finir(titre));
}
/**
 * Ce que la cible encaisse : écrans (mésons, amortisseurs), lance-sables, coque, coups critiques
 * (seuils et critique supplémentaire, p. 119), radiations.
 */
function encaisser(f, u, cible, brut, att, de, lignes, conclure) {
  const r = reserves(f, cible), vc = valeursDuRound(f, cible);
  let degats = brut, neutralise = false;
  const ecran = (cle, nom) => {
    if (!degats || !r[cle]) return;
    const d = Math.min(r[cle], degats); r[cle] -= d; degats -= d; neutralise = true;
    lignes.push(`${nom} : −${d} (reste ${r[cle]} ce round, p. 117).`);
  };
  if (att.traits?.mesons) ecran('mesons', 'Écrans à mésons');
  if (att.traits?.fusion || att.traits?.nucleaire) ecran('amortisseurs', 'Amortisseurs nucléaires');
  if (!att.missile && att.traits?.sablable && vc.fiche.lanceSables && degats) {
    const niveau = vc.competence + vc.mdDefensif - att.mdOff, plein = Math.floor(vc.fiche.lanceSables * multiplicateurDuSable(niveau));
    const d = Math.min(Math.max(0, plein - r.sable), degats);
    if (d) { r.sable += d; degats -= d; lignes.push(`Lance-sables (efficacité ${niveau}, × ${multiplicateurDuSable(niveau)}) : −${d} (p. 117).`); }
  }
  if (!degats) return conclure();
  const crits = cible.etat.critiquesSubis;
  infliger(f, cible, degats, de, lignes);
  const vc2 = valeursDuRound(f, cible);
  lignes.push(`${cible.nom} : ${degats} de dégâts, coque ${Math.max(0, vc2.fiche.coqueAjustee - cible.etat.degats)} / ${vc2.fiche.coqueAjustee}.`);
  // Le critique supplémentaire (p. 119) : MD offensif + Compétence − MD défensif ≥ 4, annulé selon le tonnage de la cible.
  if (!elimine(cible) && att.mdOff + att.competence - att.mdDefensif >= 4) {
    if (C.critiquePossible(att.systeme, cible.tonnage)) critique(f, cible, de, lignes, 'supériorité offensive');
    else lignes.push(`Critique supplémentaire annulé : ${cible.nom} dépasse le tonnage que cette arme peut atteindre (p. 119).`);
  }
  if (att.traits?.rayonnement && !neutralise && !elimine(cible) && (!cible.traits.antirad || att.traits.mesons)) exposer(cible, de, lignes);
  if (cible.etat.critiquesSubis > crits) lignes.push(`(${cible.etat.critiquesSubis - crits} coup${cible.etat.critiquesSubis - crits > 1 ? 's' : ''} critique${cible.etat.critiquesSubis - crits > 1 ? 's' : ''} ce tir.)`);
  return conclure();
}

/** La bataille que voit la tablette : le vaisseau amiral adverse n'y est pas désigné (p. 113) ; fiches calculées pour l'affichage. */
export function vueDeLaFlotte(f, equipage) {
  if (!f) return null;
  const v = copier(f);
  if (equipage) { v.camps.b.amiral = null; v.camps.b.commandant = { tactique: null, leadership: null }; for (const u of v.unites) u.corrections = {}; }
  v.fiches = Object.fromEntries(f.unites.map(u => {
    const r = valeursDuRound(f, u);
    return [u.id, { ...r.fiche, competence: r.competence, mdOffensifRound: r.mdOffensif, mdMissilesRound: r.mdMissiles, mdDefensifRound: r.mdDefensif, pousseeRound: r.poussee,
      ciblage: r.ciblage, defenseSalveRound: r.defenseSalve, reserves: u.etat.reserves.round === f.round ? u.etat.reserves : null,
      coqueRestante: Math.max(0, r.fiche.coqueAjustee - u.etat.degats), elimine: elimine(u), enLigne: enLigne(u), reparation: u.etat.reparation.round === f.round ? u.etat.reparation.restants : 2 * r.competence + u.logiciels.autoReparation }];
  }));
  v.pousseeDesFlottes = { a: pousseeDeLaFlotte(f, 'a'), b: pousseeDeLaFlotte(f, 'b') };
  v.moralMd = { a: moralDe(f, 'a'), b: equipage ? null : moralDe(f, 'b') };
  return v;
}
