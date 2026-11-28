/**
 * **Atlas des mondes — Traveller** (TRV-M4) — 28/11/2026, Claude Code, à la demande de David
 * (« fini TRV-M4 » ; décisions du 28/11 : « Carte + génération complète », « Même module, onglet
 * Atlas », « Proposition à valider », « Monde par monde »). Spécification
 * `documentation/Planning/2026-11-28-traveller-atlas-des-mondes.md`.
 *
 * Les tables et les règles pures du chapitre « Création de mondes et d'univers » du livre de règles
 * v2.2 (pages imprimées ; PDF = imprimée + 1) : carte du sous-secteur (p. 242-244), routes
 * commerciales (p. 244, table lue en image), profil (p. 245-255), factions et culture (p. 250-251),
 * astroports et bases (p. 253-255), NT (table p. 255, lue en image), codes de voyage (p. 256).
 * La lecture du profil et les codes commerciaux sont dans `commerce.mjs`. Aucune fonction ne lance
 * de dé : chacune reçoit un tireur de d6.
 */
import { codesDuMonde, profilDe } from './commerce.mjs';

// ——— La carte (p. 242-244, 256) ———

export const COLONNES = 8;
export const LIGNES = 10;
const deux = n => String(n).padStart(2, '0');
export const hexDe = (colonne, ligne) => `${deux(colonne)}${deux(ligne)}`;
export const lireHex = h => (/^\d{4}$/.test(h ?? '') ? { colonne: Number(h.slice(0, 2)), ligne: Number(h.slice(2)) } : null);
export const hexValide = h => { const x = lireHex(h); return !!x && x.colonne >= 1 && x.colonne <= COLONNES && x.ligne >= 1 && x.ligne <= LIGNES; };
export const TOUS_LES_HEX = Array.from({ length: COLONNES * LIGNES }, (_, i) => hexDe(Math.floor(i / LIGNES) + 1, (i % LIGNES) + 1));

/**
 * **La distance en parsecs** entre deux hexagones. Colonnes paires décalées d'un demi-hexagone vers le
 * bas, comme sur la carte du livre (p. 256 : 2205 touche 2106 et 2306).
 */
export function distance(a, b) {
  const x = lireHex(a), y = lireHex(b);
  if (!x || !y) return null;
  const axial = h => ({ q: h.colonne, r: h.ligne - (h.colonne + (h.colonne & 1)) / 2 });
  const p = axial(x), q = axial(y);
  const dq = q.q - p.q, dr = q.r - p.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

/** La densité stellaire : MD au 1D de présence (4+), p. 243. */
export const DENSITES = { faille: { nom: 'Secteur de faille', md: -2 }, 'peu-dense': { nom: 'Peu dense', md: -1 }, normale: { nom: 'Normale', md: 0 }, dense: { nom: 'Dense', md: 1 } };

// ——— Les tables du profil (p. 245-255) ———

export const DIMENSIONS = ['moins de 1 000 km, gravité négligeable', '1 600 km, 0,05 G', '3 200 km, 0,15 G', '4 800 km, 0,25 G', '6 400 km, 0,35 G', '8 000 km, 0,45 G',
  '9 600 km, 0,7 G', '11 200 km, 0,9 G', '12 800 km, 1 G', '14 400 km, 1,25 G', '16 000 km, 1,4 G'];
export const ATMOSPHERES = ['aucune', 'traces', 'très raréfiée, toxique', 'très raréfiée', 'raréfiée, toxique', 'raréfiée', 'standard', 'standard, toxique', 'dense',
  'dense, toxique', 'exotique', 'corrosive', 'infiltrante', 'très dense', 'faible', 'insolite'];
export const HYDROGRAPHIES = ['monde désertique (0-5 %)', 'monde sec (6-15 %)', 'quelques petites mers (16-25 %)', 'petites mers et océans (26-35 %)', 'monde humide (36-45 %)',
  'un grand océan (46-55 %)', 'plusieurs grands océans (56-65 %)', 'monde semblable à la Terre (66-75 %)', 'quelques îles et archipels (76-85 %)',
  'presque entièrement recouvert d’eau (86-95 %)', 'monde marin (96-100 %)'];
export const POPULATIONS = ['aucun habitant', 'quelques habitants', 'des centaines', 'des milliers', 'des dizaines de milliers', 'des centaines de milliers', 'des millions',
  'des dizaines de millions', 'des centaines de millions', 'des milliards', 'des dizaines de milliards', 'des centaines de milliards', 'des milliers de milliards'];
export const GOUVERNEMENTS = ['aucun', 'entreprise / corpo', 'démocratie participative', 'oligarchie auto-entretenue', 'démocratie représentative', 'technocratie féodale',
  'gouvernement captif', 'balkanisation', 'bureaucratie de fonctionnaires', 'bureaucratie désincarnée', 'dictateur charismatique', 'leader non charismatique',
  'oligarchie charismatique', 'dictature religieuse', 'autocratie religieuse', 'oligarchie totalitaire'];
export const LOIS = ['aucune restriction', 'gaz toxiques, explosifs, armes de destruction massive', 'armes portables à énergie et laser', 'armes militaires',
  'armes d’assaut légères et mitraillettes', 'armes personnelles dissimulables', 'armes à feu sauf fusils à pompe et paralysantes', 'fusils à pompe',
  'armes à lame et incapacitantes', 'toutes les armes'];
export const nomDeLaLoi = loi => LOIS[Math.min(9, loi)];
export const TEMPERATURES = [
  { max: 2, cle: 'gele', nom: 'gelé (moins de −51 °C)' }, { max: 4, cle: 'froid', nom: 'froid (−51 à 0 °C)' }, { max: 9, cle: 'tempere', nom: 'tempéré (0 à 30 °C)' },
  { max: 11, cle: 'chaud', nom: 'chaud (31 à 80 °C)' }, { max: 99, cle: 'bouillant', nom: 'bouillant (81 °C et plus)' },
];
export const NOM_DES_TEMPERATURES = Object.fromEntries(TEMPERATURES.map(t => [t.cle, t.nom]));
export const FACTIONS = [
  { max: 3, nom: 'groupe obscur' }, { max: 5, nom: 'groupe marginal' }, { max: 7, nom: 'groupe mineur' }, { max: 9, nom: 'groupe notable' },
  { max: 11, nom: 'significatif' }, { max: 99, nom: 'soutien populaire écrasant' },
];
export const puissanceDeFaction = total => FACTIONS.find(f => total <= f.max).nom;
/** La table des Différences culturelles (D66, p. 250-251), relue en image. */
export const CULTURES = {
  11: 'Sexiste', 12: 'Religieuse', 13: 'Artistique', 14: 'Ritualisée', 15: 'Conservatrice', 16: 'Xénophobe', 21: 'Tabou', 22: 'Trompeuse', 23: 'Libérale', 24: 'Honorable',
  25: 'Influencée', 26: 'Fusion', 31: 'Barbare', 32: 'Rémanente', 33: 'Désagrégation', 34: 'En plein progrès', 35: 'En convalescence', 36: 'Nexus', 41: 'Attraction touristique',
  42: 'Violente', 43: 'Pacifique', 44: 'Obsessive', 45: 'Guidée par la mode', 46: 'En guerre', 51: 'Us et coutumes inhabituels : hors-monde', 52: 'Us et coutumes inhabituels : astroport',
  53: 'Us et coutumes inhabituels : médias', 54: 'Us et coutumes inhabituels : technologie', 55: 'Us et coutumes inhabituels : cycle de vie', 56: 'Us et coutumes inhabituels : statut social',
  61: 'Us et coutumes inhabituels : commerce', 62: 'Us et coutumes inhabituels : noblesse', 63: 'Us et coutumes inhabituels : sexualité', 64: 'Us et coutumes inhabituels : alimentation',
  65: 'Us et coutumes inhabituels : voyage', 66: 'Us et coutumes inhabituels : conspiration',
};
export const BASES = { N: 'base navale', S: 'base d’éclaireurs', M: 'base militaire', C: 'base corsaire', D: 'dépôt', W: 'station-relais' };
/** Les bases tirées selon la classe d'astroport (table des installations, p. 253) ; dépôts et stations-relais à la main. */
const SEUILS_DES_BASES = { A: { M: 8, N: 8, S: 10 }, B: { M: 8, N: 8, S: 9 }, C: { M: 10, S: 9 }, D: { S: 8, C: 12 }, E: { C: 10 }, X: { C: 10 } };
const CLASSE_D_ASTROPORT = t => (t <= 2 ? 'X' : t <= 4 ? 'E' : t <= 6 ? 'D' : t <= 8 ? 'C' : t <= 10 ? 'B' : 'A');
/** NT minimal selon l'atmosphère (p. 255) : en dessous, les habitants ne survivent pas. */
export function ntMinimal(atmosphere) {
  if (atmosphere <= 1) return 8;
  if (atmosphere <= 3) return 5;
  if ([4, 7, 9].includes(atmosphere)) return 3;
  return { 10: 8, 11: 9, 12: 10, 13: 5, 14: 5, 15: 8 }[atmosphere] ?? 0;
}
/** La table de Niveau technologique (p. 255), lue en image : MD au 1D. */
export function mdDuNt(m) {
  let md = { A: 6, B: 4, C: 2, X: -4 }[m.astroport] ?? 0;
  md += [2, 2, 1, 1, 1][m.taille] ?? 0;
  if (m.atmosphere <= 3 || m.atmosphere >= 10) md += 1;
  md += { 0: 1, 9: 1, 10: 2 }[m.hydro] ?? 0;
  md += { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 8: 1, 9: 2, 10: 4 }[m.population] ?? 0;
  md += { 0: 1, 5: 1, 7: 2, 13: -2, 14: -2 }[m.gouvernement] ?? 0;
  return md;
}
/** La zone Ambre que le livre propose d'examiner (p. 256). */
export const ambreAExaminer = m => m.atmosphere >= 10 || [0, 7, 10].includes(m.gouvernement) || m.loi === 0 || m.loi >= 9;

const borne = (n, min, max) => Math.max(min, Math.min(max, n));

/**
 * **Générer un monde** selon le livre, jet par jet ; renvoie le monde et le détail des jets pour le
 * journal. `de()` rend un d6.
 */
export function genererMonde(de) {
  const d2 = () => de() + de();
  const j = [];
  const taille = d2() - 2; j.push(`Dimension ${taille}`);
  const atmosphere = borne(d2() - 7 + taille, 0, 15); j.push(`Atmosphère ${atmosphere}`);
  const mdTemp = atmosphere <= 1 ? 0 : atmosphere <= 3 ? -2 : [4, 5, 14].includes(atmosphere) ? -1 : atmosphere <= 7 ? 0 : atmosphere <= 9 ? 1 : [10, 13, 15].includes(atmosphere) ? 2 : 6;
  const jetTemp = d2() + mdTemp, temperature = TEMPERATURES.find(t => jetTemp <= t.max).cle; j.push(`température ${temperature}`);
  let hydro = 0;
  if (taille > 1) {
    let md = atmosphere <= 1 || atmosphere >= 10 ? -4 : 0;
    if (atmosphere !== 13 && atmosphere !== 15) md += temperature === 'chaud' ? -2 : temperature === 'bouillant' ? -6 : 0;
    hydro = borne(d2() - 7 + atmosphere + md, 0, 10);
  }
  j.push(`Hydrographie ${hydro}`);
  const population = d2() - 2; j.push(`Population ${population}`);
  const gouvernement = population === 0 ? 0 : borne(d2() - 7 + population, 0, 15);
  const factions = [];
  if (population > 0) {
    const nb = Math.max(0, Math.ceil(de() / 2) + ([0, 7].includes(gouvernement) ? 1 : 0) - (gouvernement >= 10 ? 1 : 0));
    for (let i = 0; i < nb; i++) factions.push({ gouvernement: borne(d2() - 7 + population, 0, 15), puissance: puissanceDeFaction(d2()) });
  }
  j.push(`Gouvernement ${gouvernement}, ${factions.length} faction${factions.length > 1 ? 's' : ''}`);
  const culture = population === 0 ? null : de() * 10 + de();
  const loi = population === 0 ? 0 : borne(d2() - 7 + gouvernement, 0, 18);
  const astroport = CLASSE_D_ASTROPORT(d2() + (population >= 10 ? 2 : population >= 8 ? 1 : population >= 3 && population <= 4 ? -1 : population <= 2 ? -2 : 0));
  const sansNt = { astroport, taille, atmosphere, hydro, population, gouvernement };
  const nt = population === 0 ? 0 : Math.max(0, de() + mdDuNt(sansNt));
  j.push(`Loi ${loi}, astroport ${astroport}, NT ${nt}`);
  const bases = [];
  for (const [b, seuil] of Object.entries(SEUILS_DES_BASES[astroport])) {
    const md = b === 'C' ? (loi === 0 ? 2 : loi >= 2 ? -2 : 0) : 0;
    if (d2() + md >= seuil) bases.push(b);
  }
  const geante = d2() < 10;
  const monde = { ...sansNt, loi, nt, temperature, factions, culture, bases, geante };
  const codes = codesDuMonde(monde);
  return { monde: { ...monde, codes, profil: profilDe(monde), zone: 'verte' }, ambre: ambreAExaminer(monde), ntSousLeMinimum: population > 0 && nt < ntMinimal(atmosphere), jets: j };
}

/** **Les mondes d'un sous-secteur** : 1D + densité, 4+ (p. 243) — les hexagones occupés. */
export function hexagonesOccupes(de, densite = 'normale', exclus = []) {
  return TOUS_LES_HEX.filter(h => !exclus.includes(h) && de() + DENSITES[densite].md >= 4);
}

// ——— Les routes (p. 244-245) ———

const ROUTES_COMMERCIALES = [[['In', 'Ht'], ['As', 'De', 'Ic', 'Ni']], [['Hi', 'Ri'], ['Ag', 'Ga', 'Wa']]];
export const ontUneRouteCommercialePossible = (a, b) => ROUTES_COMMERCIALES.some(([x, y]) =>
  (x.some(c => a.codes.includes(c)) && y.some(c => b.codes.includes(c))) || (x.some(c => b.codes.includes(c)) && y.some(c => a.codes.includes(c))));
// Un astroport A à D vend du carburant ; E et X n'en ont pas (installations astroportuaires, p. 253).
const ravitaille = m => m.geante || ['A', 'B', 'C', 'D'].includes(m.astroport);

/**
 * **Les routes commerciales** (p. 244) : entre deux mondes de la table, à moins de quatre parsecs, reliés
 * par une route de Saut 1 ou 2 — de point de ravitaillement en point de ravitaillement (astroport ou géante
 * gazeuse, p. 245), par bonds de deux parsecs au plus.
 */
export function routesCommerciales(mondes) {
  const places = mondes.filter(m => hexValide(m.hex));
  const relies = (a, b) => {
    const vus = new Set([a.hex]); const file = [a];
    while (file.length) {
      const x = file.shift();
      for (const y of places) {
        if (vus.has(y.hex) || distance(x.hex, y.hex) > 2) continue;
        if (y.hex === b.hex) return true;
        if (!ravitaille(y)) continue;
        vus.add(y.hex); file.push(y);
      }
    }
    return false;
  };
  const routes = [];
  for (let i = 0; i < places.length; i++) for (let k = i + 1; k < places.length; k++) {
    const a = places[i], b = places[k];
    if (distance(a.hex, b.hex) <= 3 && ontUneRouteCommercialePossible(a, b) && relies(a, b)) routes.push([a.hex, b.hex]);
  }
  return routes;
}
