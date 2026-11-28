/**
 * **Commerce et exploitation — Traveller** (TRV-M2) — 28/11/2026, Claude Code, à la demande de David
 * (« commence TRV-M2 » ; décisions du 28/11 : « Tout le chapitre », « Même module », « Débit
 * automatique », « Profil UWP décodé »). Spécification
 * `documentation/Planning/2026-11-28-traveller-commerce-et-exploitation.md`.
 *
 * Les tables et les règles pures du chapitre « Commerce » du livre de règles v2.2 (pages imprimées ;
 * PDF = imprimée + 1) : passagers et cargaison (p. 234-237), courrier (p. 237), commerce spéculatif
 * (p. 237-241), amarrage (p. 150, 253), codes commerciaux (p. 256-257). La table des marchandises et
 * celle des codes commerciaux ont été relues **en image** le 28/11 : le texte extrait mêle leurs
 * colonnes.
 *
 * Aucune fonction ne lance de dé : chacune reçoit ses dés, que le moteur tire (ou qu'un essai fixe).
 */

// ——— Les mondes : le profil (UWP) et les codes commerciaux ———

/** Chiffres étendus du profil : 0-9 puis A-H, J-N, P-Z (I et O sont sautés, p. 244). */
const CHIFFRES = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export const valeurDuChiffre = c => CHIFFRES.indexOf(String(c).toUpperCase());
export const chiffreDe = n => CHIFFRES[n] ?? '?';
export const CLASSES_D_ASTROPORT = ['A', 'B', 'C', 'D', 'E', 'X'];
export const ZONES = ['verte', 'ambre', 'rouge'];

/** Les dix-huit codes commerciaux (p. 256), dans l'ordre du livre. */
export const CODES_COMMERCIAUX = {
  Ag: 'Agricole', As: 'Astéroïdes', Ba: 'Vierge', De: 'Désert', Fl: 'Océans fluides', Ga: 'Jardin', Hi: 'Population élevée',
  Ht: 'Haute technologie', Ic: 'Gelé', In: 'Industriel', Lo: 'Faible population', Lt: 'Basse technologie', Na: 'Non-agricole',
  Ni: 'Non-industriel', Po: 'Pauvre', Ri: 'Riche', Va: 'Vide', Wa: 'Monde aquatique',
};

const dans = (v, ...plages) => plages.some(p => Array.isArray(p) ? v >= p[0] && v <= p[1] : v === p);
/** La table des codes commerciaux (p. 257), relue en image le 28/11. */
const CONDITIONS = {
  Ag: m => dans(m.atmosphere, [4, 9]) && dans(m.hydro, [4, 8]) && dans(m.population, [5, 7]),
  As: m => m.taille === 0 && m.atmosphere === 0 && m.hydro === 0,
  Ba: m => m.population === 0 && m.gouvernement === 0 && m.loi === 0,
  De: m => dans(m.atmosphere, [2, 9]) && m.hydro === 0,
  Fl: m => m.atmosphere >= 10 && m.hydro >= 1,
  Ga: m => dans(m.taille, [6, 8]) && dans(m.atmosphere, 5, 6, 8) && dans(m.hydro, [5, 7]),
  Hi: m => m.population >= 9,
  Ht: m => m.nt >= 12,
  Ic: m => dans(m.atmosphere, [0, 1]) && m.hydro >= 1,
  In: m => dans(m.atmosphere, [0, 2], 4, 7, [9, 12]) && m.population >= 9,
  Lo: m => dans(m.population, [1, 3]),
  Lt: m => m.population >= 1 && m.nt <= 5,
  Na: m => dans(m.atmosphere, [0, 3]) && dans(m.hydro, [0, 3]) && m.population >= 6,
  Ni: m => dans(m.population, [4, 6]),
  Po: m => dans(m.atmosphere, [2, 5]) && dans(m.hydro, [0, 3]),
  Ri: m => dans(m.atmosphere, 6, 8) && dans(m.population, [6, 8]) && dans(m.gouvernement, [4, 9]),
  Va: m => m.atmosphere === 0,
  Wa: m => dans(m.atmosphere, [3, 9], [13, 99]) && m.hydro >= 10,
};
export const codesDuMonde = m => Object.keys(CONDITIONS).filter(c => CONDITIONS[c](m));

/**
 * **Lire un profil** « A788899-C » : astroport, taille, atmosphère, hydrographie, population,
 * gouvernement, niveau de loi, NT (p. 244). `null` si le profil ne se lit pas.
 */
export function lireLeProfil(profil) {
  const p = String(profil ?? '').trim().toUpperCase().replace(/\s+/g, '');
  const m = /^([ABCDEX])([0-9A-Z])([0-9A-Z])([0-9A-Z])([0-9A-Z])([0-9A-Z])([0-9A-Z])-?([0-9A-Z]{1,2})$/.exec(p);
  if (!m) return null;
  const n = m.slice(2, 8).map(valeurDuChiffre);
  const nt = m[8].length === 2 && /^\d\d$/.test(m[8]) ? Number(m[8]) : valeurDuChiffre(m[8][0]);
  if ([...n, nt].some(x => x < 0) || m[8].length === 2 && !/^\d\d$/.test(m[8])) return null;
  const [taille, atmosphere, hydro, population, gouvernement, loi] = n;
  const monde = { astroport: m[1], taille, atmosphere, hydro, population, gouvernement, loi, nt };
  return { ...monde, codes: codesDuMonde(monde) };
}
export const profilDe = m => `${m.astroport}${[m.taille, m.atmosphere, m.hydro, m.population, m.gouvernement, m.loi].map(chiffreDe).join('')}-${chiffreDe(m.nt)}`;

// ——— L'amarrage (p. 150, 253) ———

/** Coût d'amarrage par semaine : 1D × ce tarif (table des installations astroportuaires, p. 253). */
export const TARIF_D_AMARRAGE = { A: 1000, B: 500, C: 100, D: 10, E: 0, X: 0 };
export const CARBURANT_DE_L_ASTROPORT = { A: 'raffiné', B: 'raffiné', C: 'non raffiné', D: 'non raffiné', E: 'aucun', X: 'aucun' };
export const amarrage = (astroport, de) => de * (TARIF_D_AMARRAGE[astroport] ?? 0);

// ——— Passagers et cargaison (p. 234-237) ———

export const CLASSES = ['superieure', 'intermediaire', 'eco', 'inferieure'];
export const NOM_DES_CLASSES = { superieure: 'Supérieure', intermediaire: 'Intermédiaire', eco: 'Éco', inferieure: 'Inférieure' };

/** La table Passage et Cargaison (p. 235), de 1 à 6 parsecs. */
export const PASSAGE_ET_CARGAISON = [
  null,
  { superieure: 9_000, intermediaire: 6_500, eco: 2_000, inferieure: 700, cargaison: 1_000 },
  { superieure: 14_000, intermediaire: 10_000, eco: 3_000, inferieure: 1_300, cargaison: 1_600 },
  { superieure: 21_000, intermediaire: 14_000, eco: 5_000, inferieure: 2_200, cargaison: 2_600 },
  { superieure: 34_000, intermediaire: 23_000, eco: 8_000, inferieure: 3_900, cargaison: 4_400 },
  { superieure: 60_000, intermediaire: 40_000, eco: 14_000, inferieure: 7_200, cargaison: 8_500 },
  { superieure: 210_000, intermediaire: 130_000, eco: 55_000, inferieure: 27_000, cargaison: 32_000 },
];
export const tarifs = parsecs => PASSAGE_ET_CARGAISON[Math.min(6, Math.max(1, parsecs))];

/** Table de Trafic de passagers (p. 235) : le total de 2D + MD donne un nombre de dés. */
export function desDePassagers(total) {
  if (total <= 1) return 0;
  if (total <= 3) return 1;
  if (total <= 6) return 2;
  if (total <= 10) return 3;
  if (total <= 13) return 4;
  if (total <= 15) return 5;
  return Math.min(10, total - 10);
}
/** Table de Trafic de cargaison (p. 237). */
export function desDeLots(total) {
  if (total <= 1) return 0;
  if (total <= 3) return 1;
  if (total <= 5) return 2;
  if (total <= 8) return 3;
  if (total <= 11) return 4;
  if (total <= 14) return 5;
  if (total <= 16) return 6;
  return Math.min(10, total - 10);
}

const signe = n => (n >= 0 ? `+${n}` : `−${-n}`);
const ligne = (md, raison) => ({ md, raison });

/** Les MD qu'un monde (départ ou destination) donne au trafic de passagers (p. 235). */
function mdDuMondePourPassagers(m, quel) {
  const l = [];
  if (m.population <= 1) l.push(ligne(-4, `${quel} : Population ${m.population}`));
  else if (dans(m.population, [6, 7])) l.push(ligne(1, `${quel} : Population ${m.population}`));
  else if (m.population >= 8) l.push(ligne(3, `${quel} : Population ${m.population}`));
  const port = { A: 2, B: 1, E: -1, X: -3 }[m.astroport];
  if (port) l.push(ligne(port, `${quel} : astroport ${m.astroport}`));
  if (m.zone === 'ambre') l.push(ligne(1, `${quel} : zone Ambre`));
  if (m.zone === 'rouge') l.push(ligne(-4, `${quel} : zone Rouge`));
  return l;
}
/** Les MD qu'un monde donne au trafic de cargaison (p. 236). */
function mdDuMondePourCargaison(m, quel) {
  const l = [];
  if (m.population <= 1) l.push(ligne(-4, `${quel} : Population ${m.population}`));
  else if (dans(m.population, [6, 7])) l.push(ligne(2, `${quel} : Population ${m.population}`));
  else if (m.population >= 8) l.push(ligne(4, `${quel} : Population ${m.population}`));
  const port = { A: 2, B: 1, E: -1, X: -3 }[m.astroport];
  if (port) l.push(ligne(port, `${quel} : astroport ${m.astroport}`));
  if (m.nt <= 6) l.push(ligne(-1, `${quel} : NT ${m.nt}`));
  else if (m.nt >= 9) l.push(ligne(2, `${quel} : NT ${m.nt}`));
  if (m.zone === 'ambre') l.push(ligne(-2, `${quel} : zone Ambre`));
  if (m.zone === 'rouge') l.push(ligne(-6, `${quel} : zone Rouge`));
  return l;
}
const somme = lignes => lignes.reduce((t, l) => t + l.md, 0);
const resume = lignes => ({ md: somme(lignes), lignes });

/**
 * **Le MD du trafic de passagers** d'une classe (p. 235) : Effet du test de Mondanités, Courtier ou
 * Sens de la rue (8+), Intendant le plus élevé à bord, classe, les deux mondes, la distance.
 */
export function mdDesPassagers({ effet, intendant, classe, depart, destination, parsecs }) {
  const l = [ligne(effet, 'Effet du test'), ligne(intendant, 'Intendant le plus élevé à bord')];
  if (classe === 'superieure') l.push(ligne(-4, 'classe supérieure'));
  if (classe === 'inferieure') l.push(ligne(1, 'classe inférieure'));
  l.push(...mdDuMondePourPassagers(depart, 'départ'), ...mdDuMondePourPassagers(destination, 'destination'));
  if (parsecs > 1) l.push(ligne(-(parsecs - 1), `${parsecs} parsecs`));
  return resume(l.filter(x => x.md !== 0));
}

/** **Le MD du trafic de cargaison** (p. 236), sans la taille des lots : c'est aussi celui que lit le courrier. */
export function mdDuFret({ effet, depart, destination, parsecs }) {
  const l = [ligne(effet, 'Effet du test'), ...mdDuMondePourCargaison(depart, 'départ'), ...mdDuMondePourCargaison(destination, 'destination')];
  if (parsecs > 1) l.push(ligne(-(parsecs - 1), `${parsecs} parsecs`));
  return resume(l.filter(x => x.md !== 0));
}
export const TAILLES_DE_LOTS = {
  majeur: { md: -4, nom: 'Majeur', tonnes: d => d * 10 },
  mineur: { md: 0, nom: 'Mineur', tonnes: d => d * 5 },
  accessoire: { md: 2, nom: 'Accessoire', tonnes: d => d },
};

/** Le MD du courrier (p. 237). */
export function mdDuCourrier({ mdFret, arme, ntDuMonde, grade, mdSoc }) {
  const l = [];
  const t = mdFret <= -10 ? -2 : mdFret <= -5 ? -1 : mdFret <= 4 ? 0 : mdFret <= 9 ? 1 : 2;
  if (t) l.push(ligne(t, `trafic de cargaison ${signe(mdFret)}`));
  if (arme) l.push(ligne(2, 'vaisseau armé'));
  if (ntDuMonde <= 5) l.push(ligne(-4, `monde de NT ${ntDuMonde}`));
  if (grade) l.push(ligne(grade, 'grade dans la Marine ou les Éclaireurs'));
  if (mdSoc) l.push(ligne(mdSoc, 'MD SOC'));
  return resume(l);
}
export const CONTENEUR_DE_COURRIER = { tonnes: 5, prix: 25_000 };

/** Le fret livré en retard : payé moins (1D + 4) × 10 % (p. 237). */
export const reductionDeRetard = de => Math.min(100, (de + 4) * 10);

// ——— Le commerce spéculatif (p. 237-241) ———

/**
 * **La table des marchandises** (p. 240-241), relue en image le 28/11. `dispo` : codes où on la trouve
 * (`null` = partout) ; `tonnes` : nombre de dés × multiplicateur ; `achat` et `vente` : MD par code
 * commercial ou zone (`Ambre`, `Rouge`).
 */
const M = (d66, nom, dispo, des, fois, prix, achat, vente, illegal = false) => ({ d66, nom, dispo, tonnes: { des, fois }, prix, achat, vente, illegal });
export const MARCHANDISES = [
  M(11, 'Électroniques communes', null, 2, 10, 20_000, { In: 2, Ht: 3, Ri: 1 }, { Ni: 2, Lt: 1, Po: 1 }),
  M(12, 'Produits industriels communs', null, 2, 10, 10_000, { Na: 2, In: 5 }, { Ni: 3, Ag: 2 }),
  M(13, 'Biens manufacturés communs', null, 2, 10, 20_000, { Na: 2, In: 5 }, { Ni: 3, Hi: 2 }),
  M(14, 'Matières premières communes', null, 2, 20, 5_000, { Ag: 3, Ga: 2 }, { In: 2, Po: 2 }),
  M(15, 'Consommables communs', null, 2, 20, 500, { Ag: 3, Wa: 2, Ga: 1, As: -4 }, { As: 1, Fl: 1, Ic: 1, Hi: 1 }),
  M(16, 'Minéraux communs', null, 2, 20, 1_000, { As: 4 }, { In: 3, Ni: 1 }),
  M(21, 'Électronique avancée', ['In', 'Ht'], 1, 5, 100_000, { In: 2, Ht: 3 }, { Ni: 1, Ri: 2, As: 3 }),
  M(22, 'Pièces de machines avancées', ['In', 'Ht'], 1, 5, 75_000, { In: 2, Ht: 1 }, { As: 2, Ni: 1 }),
  M(23, 'Biens manufacturés avancés', ['In', 'Ht'], 1, 5, 100_000, { In: 1 }, { Hi: 1, Ri: 2 }),
  M(24, 'Armes avancées', ['In', 'Ht'], 1, 5, 150_000, { Ht: 2 }, { Po: 1, Ambre: 2, Rouge: 4 }),
  M(25, 'Véhicules avancés', ['In', 'Ht'], 1, 5, 180_000, { Ht: 2 }, { As: 2, Ri: 2 }),
  M(26, 'Biochimiques', ['Ag', 'Wa'], 1, 5, 50_000, { Ag: 1, Wa: 2 }, { In: 2 }),
  M(31, 'Cristaux et gemmes', ['As', 'De', 'Ic'], 1, 5, 20_000, { As: 2, De: 1, Ic: 1 }, { In: 3, Ri: 2 }),
  M(32, 'Cybernétiques', ['Ht'], 1, 1, 250_000, { Ht: 1 }, { As: 1, Ic: 1, Ri: 2 }),
  M(33, 'Animaux vivants', ['Ag', 'Ga'], 1, 10, 10_000, { Ag: 2 }, { Lo: 3 }),
  M(34, 'Consommables de luxe', ['Ag', 'Ga', 'Wa'], 1, 10, 20_000, { Ag: 2, Wa: 1 }, { Ri: 2, Hi: 2 }),
  M(35, 'Biens de luxe', ['Hi'], 1, 1, 200_000, { Hi: 1 }, { Ri: 4 }),
  M(36, 'Fournitures médicales', ['Ht', 'Hi'], 1, 5, 50_000, { Ht: 2 }, { In: 2, Po: 1, Ri: 1 }),
  M(41, 'Pétrochimiques', ['De', 'Fl', 'Ic', 'Wa'], 1, 10, 10_000, { De: 2 }, { In: 2, Ag: 1, Lt: 2 }),
  M(42, 'Produits pharmaceutiques', ['As', 'De', 'Hi', 'Wa'], 1, 1, 100_000, { As: 2, Hi: 1 }, { Ri: 2, Lt: 1 }),
  M(43, 'Polymères', ['In'], 1, 10, 7_000, { In: 1 }, { Ri: 2, Ni: 1 }),
  M(44, 'Métaux précieux', ['As', 'De', 'Ic', 'Fl'], 1, 1, 50_000, { As: 3, De: 1, Ic: 2 }, { Ri: 3, In: 2, Ht: 1 }),
  M(45, 'Matériaux radioactifs', ['As', 'De', 'Lo'], 1, 1, 1_000_000, { As: 2, Lo: 2 }, { In: 3, Ht: 1, Ni: -2, Ag: -3 }),
  M(46, 'Robots', ['In'], 1, 5, 400_000, { In: 1 }, { Ag: 2, Ht: 1 }),
  M(51, 'Épices', ['Ga', 'De', 'Wa'], 1, 10, 6_000, { De: 2 }, { Hi: 2, Ri: 3, Po: 3 }),
  M(52, 'Textiles', ['Ag', 'Ni'], 1, 20, 3_000, { Ag: 7 }, { Hi: 3, Na: 2 }),
  M(53, 'Minéraux rares', ['As', 'Ic'], 1, 20, 5_000, { As: 4 }, { In: 3, Ni: 1 }),
  M(54, 'Matières premières rares', ['Ag', 'De', 'Wa'], 1, 10, 20_000, { Ag: 2, Wa: 1 }, { In: 2, Ht: 1 }),
  M(55, 'Bois', ['Ag', 'Ga'], 1, 20, 1_000, { Ag: 6 }, { Ri: 2, In: 1 }),
  M(56, 'Véhicules', ['In', 'Ht'], 1, 10, 15_000, { In: 2, Ht: 1 }, { Ni: 2, Hi: 1 }),
  M(61, 'Biochimiques (illégal)', ['Ag', 'Wa'], 1, 5, 50_000, { Wa: 2 }, { In: 6 }, true),
  M(62, 'Cybernétiques (illégal)', ['Ht'], 1, 1, 250_000, { Ht: 1 }, { As: 4, Ic: 4, Ri: 8, Ambre: 6, Rouge: 6 }, true),
  M(63, 'Drogues (illégal)', ['As', 'De', 'Hi', 'Wa'], 1, 1, 100_000, { As: 1, De: 1, Ga: 1, Wa: 1 }, { Ri: 6, Hi: 6 }, true),
  M(64, 'Biens de luxe (illégal)', ['Ag', 'Ga', 'Wa'], 1, 1, 50_000, { Ag: 2, Wa: 1 }, { Ri: 6, Hi: 4 }, true),
  M(65, 'Armes (illégal)', ['In', 'Ht'], 1, 5, 150_000, { Ht: 2 }, { Po: 6, Ambre: 8, Rouge: 10 }, true),
];
export const marchandise = d66 => MARCHANDISES.find(m => m.d66 === d66);

/** La table des Prix modifiés (p. 239) : du résultat −3 (ou moins) à 25 (ou plus), [achat %, vente %]. */
const PRIX_MODIFIES = [
  [300, 10], [250, 20], [200, 30], [175, 40], [150, 45], [135, 50], [125, 55], [120, 60], [115, 65], [110, 70], [105, 75],
  [100, 80], [95, 85], [90, 90], [85, 100], [80, 105], [75, 110], [70, 115], [65, 120], [60, 125], [55, 130], [50, 140],
  [45, 150], [40, 160], [35, 175], [30, 200], [25, 250], [20, 300], [15, 400],
];
export const prixModifie = resultat => PRIX_MODIFIES[Math.min(28, Math.max(0, resultat + 3))];

/** Les « codes » d'un monde pour les MD des marchandises : ses codes commerciaux et sa zone. */
const reperesDu = monde => [...monde.codes, ...(monde.zone === 'ambre' ? ['Ambre'] : monde.zone === 'rouge' ? ['Rouge'] : [])];
/** Le MD le plus élevé de la colonne qui s'applique au monde, 0 si aucun (p. 239). */
export function meilleurMd(colonne, monde) {
  const mds = reperesDu(monde).filter(c => Object.hasOwn(colonne, c)).map(c => colonne[c]);
  return mds.length ? Math.max(...mds) : 0;
}

/** MD du test pour trouver un fournisseur ou un acheteur (p. 237-238) : astroport, tentatives du mois. */
export function mdDuFournisseur(astroport, tentatives) {
  const l = [];
  const port = { A: 6, B: 4, C: 2 }[astroport];
  if (port) l.push(ligne(port, `astroport ${astroport}`));
  if (tentatives) l.push(ligne(-tentatives, `${tentatives} recherche${tentatives > 1 ? 's' : ''} déjà faite${tentatives > 1 ? 's' : ''} ce mois`));
  return resume(l);
}
export const TYPES_DE_FOURNISSEUR = {
  courtier: { nom: 'Courtier', test: 'Courtier Moyenne (8+), 1D jours, ÉDU ou SOC' },
  'marche-noir': { nom: 'Marché noir', test: 'Sens de la rue Moyenne (8+), 1D jours, ÉDU ou SOC' },
  'en-ligne': { nom: 'En ligne', test: 'Administration Moyenne (8+), 1D heures, ÉDU — mondes NT 8+' },
};

/**
 * **Les marchandises d'un fournisseur** (p. 238). Un fournisseur ordinaire : toutes les marchandises
 * communes, celles des codes du monde (hors illégales), et autant de tirages D66 que la Population,
 * en relançant 61 à 65. Un fournisseur du marché noir : les marchandises illégales des codes du monde
 * et autant de tirages « 6 + 1D » (décision par défaut du 28/11). Un 66 (Exotiques) est noté à part.
 * `tirerD66()` renvoie un D66 ; `tirerD6()` un dé.
 */
export function marchandisesDuFournisseur(monde, type, tirerD66, tirerD6) {
  const noir = type === 'marche-noir';
  const choisies = [];
  let exotiques = 0;
  for (const m of MARCHANDISES) {
    if (m.illegal !== noir) continue;
    if (m.dispo === null || m.dispo.some(c => monde.codes.includes(c))) choisies.push(m.d66);
  }
  for (let i = 0; i < monde.population; i++) {
    let d = noir ? 60 + tirerD6() : tirerD66();
    while (!noir && d >= 61 && d <= 65) d = tirerD66();
    if (d === 66) exotiques += 1; else choisies.push(d);
  }
  return { lots: choisies, exotiques };
}

/** Les tonnes d'un lot de marchandise (p. 238) : MD−3 à Population 3 ou moins, +3 à 9 ou plus, zéro au moins. */
export function tonnesDisponibles(m, population, des) {
  const md = population <= 3 ? -3 : population >= 9 ? 3 : 0;
  return Math.max(0, des.reduce((t, d) => t + d, 0) + md) * m.tonnes.fois;
}

/**
 * **Le prix d'achat** (p. 239) : 3D + Courtier (du Voyageur, ou du courtier local + 2) + meilleur MD
 * d'achat − meilleur MD de vente − Courtier du fournisseur (2). La vente fait l'inverse des colonnes.
 */
export function prixDeTransaction({ sens, m, monde, courtier, des, courtierAdverse = 2 }) {
  const achat = meilleurMd(m.achat, monde), vente = meilleurMd(m.vente, monde);
  const mds = sens === 'achat' ? achat - vente : vente - achat;
  const resultat = des.reduce((t, d) => t + d, 0) + courtier + mds - courtierAdverse;
  const [pAchat, pVente] = prixModifie(resultat);
  return { resultat, pourcent: sens === 'achat' ? pAchat : pVente, mdAchat: achat, mdVente: vente };
}

/** Le courtier local (p. 238) : Courtier (ou Sens de la rue) 2D/3, MD+2, 10 % du produit brut (20 % au marché noir) ; un 2 naturel trahit. */
export function courtierLocal(des, marcheNoir) {
  const total = des[0] + des[1];
  return { niveau: Math.floor(total / 3), md: 2, commission: marcheNoir ? 20 : 10, traitre: marcheNoir && total === 2 };
}
