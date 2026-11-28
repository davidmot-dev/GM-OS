/**
 * **Combat spatial et abordages — Traveller** (TRV-M3) — 28/11/2026, Claude Code, à la demande de
 * David (« commence TRV-M3 » ; décisions du 28/11 : « Tout sauf le rapproché », « Même module, onglet
 * Combat », « Vaisseaux du livre, armés à la main », « Voyageurs : Effet saisi ; adversaires : tirés »).
 * Spécification `documentation/Planning/2026-11-28-traveller-combat-spatial.md`.
 *
 * Les tables et les règles pures du chapitre « Combat spatial » du livre de règles v2.2 (pages
 * imprimées ; PDF = imprimée + 1) : Zones de Portée et Poussée (p. 161-162), armes et montures
 * (p. 163-164), modificateurs d'attaque (p. 162), dégâts, coups critiques et dégâts soutenus
 * (p. 164-165), missiles (p. 167-168), trait Intelligente (p. 76), abordage (p. 170).
 * TRV-M5 (28/11/2026) : l'armement de *Garde Haute* (p. 26-41), PDF = imprimée + 1.
 * Aucune fonction ne lance de dé : chacune reçoit ses dés.
 */

// ——— Portées et mouvement (p. 161-162) ———

export const ZONES = ['adjacente', 'proche', 'courte', 'moyenne', 'longue', 'tres-longue', 'lointaine'];
export const NOM_DES_ZONES = {
  adjacente: 'Adjacente', proche: 'Proche', courte: 'Courte', moyenne: 'Moyenne', longue: 'Longue', 'tres-longue': 'Très longue', lointaine: 'Lointaine',
};
export const DISTANCE_DES_ZONES = {
  adjacente: 'moins d’1 km', proche: '1-10 km', courte: '11-1 250 km', moyenne: '1 251-10 000 km', longue: '10 001-25 000 km',
  'tres-longue': '25 001-50 000 km', lointaine: 'plus de 50 000 km',
};
/** La Poussée nécessaire pour quitter une zone vers la suivante, plus proche ou plus lointaine (table des Mouvements, p. 162). */
export const POUSSEE_DE_LA_ZONE = { adjacente: 1, proche: 1, courte: 2, moyenne: 5, longue: 10, 'tres-longue': 25, lointaine: 50 };
export const rangDeZone = z => ZONES.indexOf(z);

/**
 * **Le mouvement** : la Poussée allouée s'accumule (positive pour se rapprocher, négative pour
 * s'éloigner ; deux vaisseaux qui se rapprochent s'additionnent, celui qui fuit se soustrait) ; à
 * chaque seuil de la zone courante franchi, la portée change d'une zone (p. 161).
 */
export function deplacer(zone, accumule, poussee) {
  let z = zone, a = accumule + poussee;
  for (;;) {
    const seuil = POUSSEE_DE_LA_ZONE[z];
    if (a >= seuil && rangDeZone(z) > 0) { a -= seuil; z = ZONES[rangDeZone(z) - 1]; continue; }
    if (a <= -seuil && rangDeZone(z) < ZONES.length - 1) { a += seuil; z = ZONES[rangDeZone(z) + 1]; continue; }
    break;
  }
  // Aux extrémités, la Poussée ne s'accumule pas au-delà d'un seuil.
  const seuil = POUSSEE_DE_LA_ZONE[z];
  return { zone: z, accumule: Math.max(-seuil + 1, Math.min(seuil - 1, a)) };
}
/** À Proche ou Adjacente, le combat rapproché (p. 168) — hors du champ du module : rappelé. */
export const enCombatRapproche = zone => rangDeZone(zone) <= 1;

// ——— Armes et montures (p. 163-164 ; Garde Haute p. 26-36) ———

/**
 * Les armes. Livre de règles p. 163 (les cinq premières, clés gardées depuis TRV-M3) ; **Garde Haute**
 * (TRV-M5, 28/11/2026, décision de David « Armes + flottes + escadrons ») : armes de tourelle p. 28,
 * barbettes p. 30, baies p. 32-33, armes spinales p. 35, batteries de défense à bout portant et écrans
 * p. 40-41 — relevées au texte, tables contrôlées en image.
 *
 * `famille` dit sur quelle monture l'arme se pose ; `des` = dés de dégâts (par facteur pour une
 * spinale) ; `md` = MD à l'attaque ; `ap` = Perforation (∞ : `sansBlindage`) ; `sablable` : le sable
 * la réduit (lasers, armes à énergie, particules, Garde Haute p. 38) ; `salve` / `stock` : missiles ou
 * torpilles par tir et en réserve ; `orbital` : Frappe (MD−8) ou Bombardement (MD−12) contre un
 * vaisseau qui manœuvre (p. 30).
 */
export const ARMES = {
  // Tourelles (p. 163 ; Garde Haute p. 28)
  'laser-faisceau': { nom: 'Laser à faisceau', famille: 'tourelle', nt: 10, portee: 'moyenne', des: 1, md: 4, laser: true, sablable: true },
  'laser-pulse': { nom: 'Laser pulsé', famille: 'tourelle', nt: 9, portee: 'longue', des: 2, md: 2, laser: true, sablable: true },
  'rampe-missiles': { nom: 'Rampe de missiles', famille: 'tourelle', nt: 7, portee: 'lointaine', des: 4, missile: true, salve: 1, stock: 12 },
  'lance-sable': { nom: 'Lance-sable', famille: 'tourelle', nt: 9, sable: true },
  'canon-fusion': { nom: 'Canon à fusion', famille: 'tourelle', nt: 14, portee: 'moyenne', des: 4, sablable: true, fusion: true },
  'perceuse-laser': { nom: 'Perceuse laser', famille: 'tourelle', nt: 8, portee: 'adjacente', des: 2, md: -3, sablable: true },
  'faisceau-particules': { nom: 'Faisceau de particules', famille: 'tourelle', nt: 12, portee: 'tres-longue', des: 3, rayonnement: true, sablable: true },
  'canon-plasma': { nom: 'Canon à plasma', famille: 'tourelle', nt: 11, portee: 'moyenne', des: 3, sablable: true },
  'canon-em': { nom: 'Canon électromagnétique', famille: 'tourelle', nt: 10, portee: 'courte', des: 2 },
  // Barbettes (p. 163 ; Garde Haute p. 30-31), multiplicateur 3
  'barbette-particules': { nom: 'Barbette à particules', famille: 'barbette', nt: 11, portee: 'tres-longue', des: 4, rayonnement: true, sablable: true },
  'barbette-laser-faisceau': { nom: 'Barbette laser à faisceau', famille: 'barbette', nt: 10, portee: 'moyenne', des: 2, md: 4, sablable: true },
  'barbette-fusion': { nom: 'Barbette à fusion', famille: 'barbette', nt: 12, portee: 'moyenne', des: 5, ap: 3, rayonnement: true, sablable: true, fusion: true },
  'barbette-ions': { nom: 'Canon à ions (barbette)', famille: 'barbette', nt: 12, portee: 'moyenne', des: 7, ion: true },
  'barbette-missiles': { nom: 'Barbette à missiles', famille: 'barbette', nt: 7, portee: 'lointaine', des: 4, missile: true, salve: 5, stock: 25 },
  'barbette-plasma': { nom: 'Barbette à plasma', famille: 'barbette', nt: 11, portee: 'moyenne', des: 4, ap: 2, sablable: true },
  'barbette-laser-pulse': { nom: 'Barbette laser pulsé', famille: 'barbette', nt: 9, portee: 'longue', des: 3, md: 2, sablable: true },
  'barbette-em': { nom: 'Barbette à canon électromagnétique', famille: 'barbette', nt: 10, portee: 'moyenne', des: 3, ap: 5 },
  'barbette-torpilles': { nom: 'Barbette à torpilles', famille: 'barbette', nt: 7, portee: 'lointaine', des: 6, missile: true, torpille: true, salve: 1, stock: 3 },
};
/** Les baies (Garde Haute p. 32-34) : petite, moyenne, grande — NT, portée, dés et traits de chaque table. */
const BAIES = {
  fusion: { nom: 'canons à fusion', p: [12, 'moyenne', 6], m: [12, 'moyenne', 7], g: [12, 'longue', 10], ap: { p: 6, m: 6, g: 8 }, rayonnement: true, sablable: true, fusion: true },
  ions: { nom: 'canons à ion', p: [12, 'moyenne', 6], m: [12, 'moyenne', 8], g: [12, 'longue', 10], ion: true },
  cinetique: { nom: 'canons cinétiques', p: [8, 'courte', 3], m: [8, 'courte', 4], g: [8, 'moyenne', 6], orbital: 'bombardement' },
  mesons: { nom: 'canons à mésons', p: [11, 'longue', 5], m: [12, 'longue', 6], g: [13, 'longue', 6], sansBlindage: true, rayonnement: true, mesons: true },
  missiles: { nom: 'missiles', p: [7, 'lointaine', 4], m: [7, 'lointaine', 4], g: [7, 'lointaine', 4], missile: true, salve: { p: 12, m: 24, g: 120 } },
  'frappe-canon': { nom: 'Frappe orbitale (canon cinétique)', p: [10, 'courte', 7], m: [10, 'courte', 10], g: [10, 'courte', 12], orbital: 'frappe' },
  'frappe-missile': { nom: 'Frappe orbitale (missile)', p: [10, 'moyenne', 3], m: [10, 'moyenne', 5], g: [10, 'moyenne', 8], orbital: 'frappe' },
  particules: { nom: 'faisceaux de particules', p: [11, 'tres-longue', 6], m: [12, 'tres-longue', 8], g: [13, 'lointaine', 10], rayonnement: true, sablable: true },
  em: { nom: 'canon électromagnétique', p: [10, 'courte', 3], m: [10, 'courte', 5], g: [10, 'moyenne', 6], ap: { p: 10, m: 10, g: 10 } },
  repulseur: { nom: 'répulseur', p: [15, 'courte', 0], m: [14, 'courte', 0], g: [13, 'courte', 0], repulseur: { p: 1, m: 2, g: 5 } },
  torpilles: { nom: 'torpilles', p: [7, 'lointaine', 6], m: [7, 'lointaine', 6], g: [7, 'lointaine', 6], missile: true, torpille: true, salve: { p: 3, m: 6, g: 30 } },
};
const TAILLES_DE_BAIE = { p: 'Petite', m: 'Moyenne', g: 'Grande' };
for (const [cle, b] of Object.entries(BAIES)) {
  for (const t of ['p', 'm', 'g']) {
    const [nt, portee, des] = b[t];
    const a = { nom: `${TAILLES_DE_BAIE[t]} baie de ${b.nom}`, famille: `baie-${t}`, nt, portee, des };
    for (const trait of ['rayonnement', 'sablable', 'fusion', 'ion', 'sansBlindage', 'mesons', 'missile', 'torpille', 'orbital']) if (b[trait]) a[trait] = b[trait];
    if (b.ap) a.ap = b.ap[t];
    if (b.salve) { a.salve = b.salve[t]; a.stock = b.salve[t] * 12; }
    if (b.repulseur) { a.repulseur = b.repulseur[t]; delete a.des; }
    ARMES[`baie-${t}-${cle}`] = a;
  }
}
/**
 * Les armes spinales (Garde Haute p. 35-36) : dés, Énergie et coût par facteur de la Taille de base ;
 * MD−4 contre une cible de 10 000 t ou moins, MD−8 à 5 000 t ou moins, aucune attaque sous 2 000 t ;
 * particules et électromagnétique : −3 % et −2 % des dégâts par point de Blindage au lieu de le soustraire.
 */
Object.assign(ARMES, {
  'spinale-cinetique': { nom: 'Spinale à canon cinétique', famille: 'spinale', nt: 10, portee: 'courte', des: 4, taille: 5000, tailleMax: 100_000, ap: 15, orbital: 'bombardement' },
  'spinale-mesons': { nom: 'Spinale à mésons', famille: 'spinale', nt: 12, portee: 'longue', des: 6, taille: 7500, tailleMax: 75_000, sansBlindage: true, rayonnement: true, mesons: true },
  'spinale-particules': { nom: 'Spinale à particules', famille: 'spinale', nt: 11, portee: 'tres-longue', des: 8, taille: 3500, tailleMax: 28_000, rayonnement: true, pourcentBlindage: 3, sablable: true },
  'spinale-em': { nom: 'Spinale électromagnétique', famille: 'spinale', nt: 10, portee: 'moyenne', des: 4, taille: 3500, tailleMax: 21_000, ap: 20, pourcentBlindage: 2 },
  // Défense à bout portant (p. 40) et écrans (p. 41)
  'batterie-laser-1': { nom: 'Batterie laser de défense, type I', famille: 'batterie', nt: 10, interception: 2 },
  'batterie-laser-2': { nom: 'Batterie laser de défense, type II', famille: 'batterie', nt: 12, interception: 4 },
  'batterie-laser-3': { nom: 'Batterie laser de défense, type III', famille: 'batterie', nt: 14, interception: 6 },
  'batterie-gauss-1': { nom: 'Batterie Gauss de défense, type I', famille: 'batterie', nt: 10, interception: 2, gauss: true },
  'batterie-gauss-2': { nom: 'Batterie Gauss de défense, type II', famille: 'batterie', nt: 12, interception: 4, gauss: true },
  'batterie-gauss-3': { nom: 'Batterie Gauss de défense, type III', famille: 'batterie', nt: 14, interception: 6, gauss: true },
  'ecran-mesons': { nom: 'Écran à mésons', famille: 'ecran', nt: 13, ecran: 'mesons' },
  'amortisseur-nucleaire': { nom: 'Amortisseur nucléaire', famille: 'ecran', nt: 12, ecran: 'nucleaire' },
});
/** Les multiplicateurs de dégâts (Garde Haute p. 30) ; jamais sur un missile ni une torpille. */
export const MULTIPLICATEURS = { barbette: 3, 'baie-p': 10, 'baie-m': 20, 'baie-g': 100, spinale: 1000 };
export const multiplicateurDe = arme => (ARMES[arme]?.missile ? 1 : MULTIPLICATEURS[ARMES[arme]?.famille] ?? 1);

/**
 * Les montures (p. 163-164 ; Garde Haute p. 26-28) : `places` = armes qu'elle porte, `familles` = armes
 * permises, `points` = Points d'emport (spinale : tonnage de l'arme ÷ 100, arrondi au supérieur).
 */
export const MONTURES = {
  'tourelle-simple': { nom: 'Tourelle simple', places: 1, tourelle: true, familles: ['tourelle'], points: 1 },
  'tourelle-double': { nom: 'Tourelle double', places: 2, tourelle: true, familles: ['tourelle'], points: 1 },
  'tourelle-triple': { nom: 'Tourelle triple', places: 3, tourelle: true, familles: ['tourelle'], points: 1 },
  fixe: { nom: 'Monture fixe', places: 3, familles: ['tourelle'], points: 1 },
  barbette: { nom: 'Barbette', places: 1, familles: ['barbette'], points: 1 },
  'baie-p': { nom: 'Petite baie', places: 1, familles: ['baie-p'], points: 1 },
  'baie-m': { nom: 'Baie moyenne', places: 1, familles: ['baie-m'], points: 1 },
  'baie-g': { nom: 'Grande baie', places: 1, familles: ['baie-g'], points: 5 },
  spinale: { nom: 'Monture spinale', places: 1, familles: ['spinale'], points: 0 },
  batterie: { nom: 'Batterie de défense à bout portant', places: 1, familles: ['batterie'], points: 1 },
  ecran: { nom: 'Écran', places: 1, familles: ['ecran'], points: 0 },
};
export const armePermise = (monture, arme) => !!MONTURES[monture] && !!ARMES[arme] && MONTURES[monture].familles.includes(ARMES[arme].famille);
/**
 * **Points d'emport** (Garde Haute p. 26) : un par tranche de 100 t de coque ; sous 100 t, des Points
 * fixes (1 sous 35 t, 2 de 35 à 69 t, 3 de 70 à 99 t).
 */
export const pointsDEmport = tonnage => (tonnage >= 100 ? Math.floor(tonnage / 100) : tonnage < 35 ? 1 : tonnage < 70 ? 2 : 3);
/** Les Points d'emport d'une monture posée (spinale : selon son facteur). */
export function pointsDeLaMonture(m) {
  if (m.monture !== 'spinale') return MONTURES[m.monture].points;
  const a = ARMES[m.armes[0]];
  return a ? Math.ceil(a.taille * (m.facteur ?? 1) / 100) : 0;
}
/** Une tourelle par tranche de 100 t de coque (p. 164) — gardé pour l'affichage de TRV-M3. */
export const tourellesPossibles = tonnage => Math.floor(tonnage / 100);
export const MISSILES_PAR_TOURELLE = 12;
export const SABLE_PAR_TOURELLE = 20;
/** Le stock d'une monture qui tire des missiles ou des torpilles (12 par tourelle, p. 163 ; Garde Haute p. 31-34). */
export function stockDeLaMonture(armes) {
  const a = armes.map(x => ARMES[x]).find(x => x?.missile);
  return a ? a.stock : 0;
}
/** Les MD d'une baie et d'une spinale selon la taille de la cible (Garde Haute p. 32, 34). */
export function mdDeTaille(arme, tonnageCible) {
  const f = ARMES[arme]?.famille;
  if (f?.startsWith('baie-') && !ARMES[arme].missile) return tonnageCible <= 100 ? -4 : tonnageCible <= 2000 ? -2 : 0;
  if (f === 'spinale') return tonnageCible <= 5000 ? -8 : tonnageCible <= 10_000 ? -4 : 0;
  return 0;
}
/** L'ajustement de portée des armes spinales (Garde Haute p. 35), selon le tonnage du tireur. */
export function mdSpinaleDePortee(zone, tonnageTireur) {
  const ligne = { adjacente: [-4, -6, -8, -10], proche: [-2, -4, -6, -8], courte: [-1, -2, -4, -6] }[zone];
  if (!ligne) return 0;
  return ligne[tonnageTireur < 10_000 ? 0 : tonnageTireur <= 50_000 ? 1 : tonnageTireur <= 250_000 ? 2 : 3];
}

/**
 * **Les MD d'une attaque** (p. 162, 164) : portée, arme, tonnage de la cible, tir ciblé, verrouillage,
 * évitement ; Garde Haute : baies et spinales contre les petites cibles, ajustement spinal, Frappe et
 * Bombardement orbital, escadron (+1 par chasseur après le premier, p. 101).
 */
export function mdDAttaque({ zone, arme, tonnageCible, tirCible = false, verrouillage = false, evitement = 0, tonnageTireur = 0, chasseurs = 1 }) {
  const l = [];
  const p = { courte: 1, longue: -2, 'tres-longue': -4, lointaine: -6 }[zone];
  if (p) l.push({ md: p, raison: `portée ${NOM_DES_ZONES[zone]}` });
  if (ARMES[arme]?.md) l.push({ md: ARMES[arme].md, raison: ARMES[arme].nom.toLowerCase() });
  const t = Math.min(6, Math.floor(tonnageCible / 1000));
  if (t) l.push({ md: t, raison: `cible de ${tonnageCible} t` });
  const taille = mdDeTaille(arme, tonnageCible);
  if (taille) l.push({ md: taille, raison: ARMES[arme].famille === 'spinale' ? 'spinale contre une petite cible' : 'baie contre une petite cible' });
  if (ARMES[arme]?.famille === 'spinale') { const s = mdSpinaleDePortee(zone, tonnageTireur); if (s) l.push({ md: s, raison: 'spinale de près' }); }
  if (ARMES[arme]?.orbital) l.push({ md: ARMES[arme].orbital === 'frappe' ? -8 : -12, raison: ARMES[arme].orbital === 'frappe' ? 'Frappe orbitale' : 'Bombardement orbital' });
  if (chasseurs > 1) l.push({ md: chasseurs - 1, raison: `escadron de ${chasseurs}` });
  if (tirCible) l.push({ md: -2, raison: 'tir ciblé' });
  if (verrouillage) l.push({ md: 2, raison: 'cible verrouillée' });
  if (evitement) l.push({ md: -evitement, raison: 'évitement' });
  return { md: l.reduce((s, x) => s + x.md, 0), lignes: l };
}
/** La portée maximale d'une arme, en zones. */
export const aPortee = (arme, zone) => !!ARMES[arme]?.portee && rangDeZone(zone) <= rangDeZone(ARMES[arme].portee);

/** Le blindage qui compte contre une arme : AP soustraite, ∞ pour les mésons (Garde Haute p. 30, 32). */
export function blindageContre(arme, blindage) {
  const a = ARMES[arme];
  if (a?.sansBlindage || a?.pourcentBlindage) return 0;
  return Math.max(0, blindage - (a?.ap ?? 0));
}

/**
 * **Les dégâts d'un tir direct** (p. 164 ; Garde Haute p. 28-36) : les dés de l'arme (× facteur pour une
 * spinale), + 1 par dé et par arme identique en plus dans la tourelle, + l'Effet, − le blindage après
 * l'AP (et le sable, et l'écran) ; spinales à particules et électromagnétique en pourcentage ; puis le
 * multiplicateur de la monture.
 */
export function degatsDirects({ arme, nombre = 1, des, effet, blindage, sable = 0, ecran = 0 }) {
  const a = ARMES[arme];
  const brut = des.reduce((s, d) => s + d, 0) + (nombre - 1) * a.des + effet;
  let net = brut - blindageContre(arme, blindage) - sable - ecran;
  if (a.pourcentBlindage) net = Math.floor(net * Math.max(0, 100 - a.pourcentBlindage * blindage) / 100);
  return { brut, net: Math.max(0, net) * multiplicateurDe(arme) };
}
/**
 * **Escadron** (Garde Haute p. 101) : un seul jet pour les armes d'un même type, dégâts lancés une fois,
 * blindage et écrans retirés, multipliés par l'Effet.
 */
export function degatsDeLEscadron({ arme, des, effet, blindage, sable = 0 }) {
  return Math.max(0, des.reduce((s, d) => s + d, 0) - blindageContre(arme, blindage) - sable) * multiplicateurDe(arme) * Math.max(0, effet);
}
/**
 * **Coups critiques des grands vaisseaux** (Garde Haute p. 27) : au-delà de 2 000 t, pas de critique par
 * l'Effet des tourelles et barbettes ; au-delà de 10 000 t, seulement baies moyennes, grandes et
 * spinales ; au-delà de 100 000 t, grandes baies et spinales. Les dégâts soutenus comptent toujours.
 */
export function critiquePossible(famille, tonnageCible) {
  if (famille === 'spinale') return true;
  if (tonnageCible > 100_000) return famille === 'baie-g';
  if (tonnageCible > 10_000) return ['baie-m', 'baie-g'].includes(famille);
  if (tonnageCible > 2000) return !['tourelle', 'barbette'].includes(famille);
  return true;
}
/** Tables des grands vaisseaux (Garde Haute p. 27), au-delà de 5 000 t : cargaison et armes ; équipage. */
export const CRITIQUES_DES_GRANDS = {
  parts: ['2D6 % hors service ou blessés', 'D3 × 10 % hors service ou blessés', '1D × 10 % détruits ou tués', 'Tout le reste détruit ou tué',
    'Tout le reste détruit ou tué ; Sévérité de la coque +1', 'Tout le reste détruit ou tué ; Sévérité de la coque +1'],
  equipage: ['1 % de l’équipage tué ou neutralisé', '5 % de l’équipage tué ou neutralisé ; support de vie en panne dans 1D heures',
    '10 % de l’équipage tué ou neutralisé ; MD−1 à tous les tests sauf si le support de vie revient au-dessus de 90 %',
    '15 % de l’équipage tué ou neutralisé ; support de vie en panne dans 1D rounds',
    '20 % de l’équipage tué ou neutralisé ; MD−2 à tous les tests sauf si l’équipage revient au-dessus de 70 %',
    '25 % de l’équipage tué ou neutralisé ; support de vie en panne ; MD−4 à tous les tests sauf si l’équipage revient au-dessus de 25 %'],
};

// ——— Coups critiques (p. 164-165) ———

/** Table des Localisations des Coups Critiques (2D). */
export const LOCALISATIONS = { 2: 'capteurs', 3: 'generateur', 4: 'carburant', 5: 'arme', 6: 'blindage', 7: 'coque', 8: 'propulseur-m', 9: 'cargaison', 10: 'propulseur-s', 11: 'equipage', 12: 'passerelle' };
export const NOM_DES_LOCALISATIONS = {
  capteurs: 'Capteurs', generateur: 'Générateur', carburant: 'Carburant', arme: 'Arme', blindage: 'Blindage', coque: 'Coque',
  'propulseur-m': 'Propulseur-M', cargaison: 'Cargaison', 'propulseur-s': 'Propulseur-S', equipage: 'Équipage', passerelle: 'Passerelle',
};
/** La table des Effets des coups critiques (p. 165), mot pour mot, par localisation et Sévérité 1 à 6. */
export const EFFETS_DES_CRITIQUES = {
  capteurs: ['Tous les tests de capteurs à MD−2', 'Capteurs inopérants au-delà de la Portée Moyenne', 'Capteurs inopérants au-delà de la Portée Courte',
    'Capteurs inopérants au-delà de la Portée Proche', 'Capteurs inopérants au-delà de la Portée Adjacente', 'Capteurs désactivés'],
  generateur: ['Énergie réduite de 10 %', 'Énergie réduite de 10 %', 'Énergie réduite de 50 %', 'Énergie réduite à 0', 'Sévérité de la coque +1, Énergie réduite à 0',
    'Sévérité de la coque +1D, Énergie réduite à 0'],
  carburant: ['Fuite : 1D tonnes de carburant perdues par heure', 'Fuite : 1D tonnes de carburant perdues par round', 'Fuite : 1D × 10 % du carburant perdu',
    'Réservoir de carburant détruit', 'Réservoir de carburant détruit, Sévérité de la coque +1', 'Réservoir de carburant détruit, Sévérité de la coque +1D'],
  arme: ['Une arme (au hasard) à MD−1', 'Une arme (au hasard) désactivée', 'Une arme (au hasard) détruite', 'Une arme (au hasard) explose, Sévérité de la coque +1',
    'D3 armes (au hasard) explosent, Sévérité de la coque +1', '1D armes (au hasard) explosent, Sévérité de la coque +1'],
  blindage: ['Blindage −1', 'Blindage −D3', 'Blindage −1D', 'Blindage −1D', 'Blindage −2D, Sévérité de la coque +1', 'Blindage −2D, Sévérité de la coque +1'],
  coque: ['1D de dégâts', '2D de dégâts', '3D de dégâts', '4D de dégâts', '5D de dégâts', '6D de dégâts'],
  'propulseur-m': ['Tests de contrôle du vaisseau à MD−1', 'Tests de contrôle à MD−1 et Poussée −1', 'Tests de contrôle à MD−1 et Poussée −1',
    'Tests de contrôle à MD−1 et Poussée −1', 'Poussée réduite à zéro', 'Poussée réduite à zéro, Sévérité de la coque +1'],
  cargaison: ['10 % de la cargaison détruite', '1D × 10 % de la cargaison détruite', '2D × 10 % de la cargaison détruite', 'Toute la cargaison détruite',
    'Toute la cargaison détruite, Sévérité de la coque +1', 'Toute la cargaison détruite, Sévérité de la coque +1'],
  'propulseur-s': ['Tests de Propulseur-S à MD−2', 'Propulseur-S désactivé', 'Propulseur-S détruit', 'Propulseur-S détruit, Sévérité de la coque +1',
    'Propulseur-S détruit, Sévérité de la coque +1', 'Propulseur-S détruit, Sévérité de la coque +1'],
  equipage: ['Un occupant (au hasard) subit 1D de dégâts', 'Défaillance du support de vie dans 1D heures', '1D occupants subissent 2D de dégâts chacun',
    'Défaillance du support de vie dans 1D rounds', 'Tous les occupants subissent 3D de dégâts', 'Défaillance du support de vie'],
  passerelle: ['Un poste de la passerelle (au hasard) désactivé', 'Redémarrage de l’ordinateur : logiciels inutilisables ce round et le suivant',
    'Ordinateur endommagé, Bande passante −50 %', 'Un poste de la passerelle (au hasard) détruit ; l’occupant subit 1D × 1D de dégâts', 'Ordinateur détruit',
    'Un poste de la passerelle (au hasard) détruit ; l’occupant subit 1D × 1D de dégâts ; Sévérité de la coque +1'],
};
/** La Sévérité d'un nouveau coup critique : Effet − 5, ou l'ancienne + 1 si c'est plus (p. 164), 6 au plus. */
export function nouvelleSeverite(effetOuSeverite, ancienne) {
  return Math.min(6, Math.max(effetOuSeverite, ancienne ? ancienne + 1 : 0, 1));
}
/** **Dégâts soutenus** (p. 164) : combien de tranches de 10 % de la coque initiale ont été franchies. */
export const tranchesSoutenues = (coqueMax, degatsTotaux) => Math.floor(degatsTotaux / Math.max(1, Math.ceil(coqueMax / 10)));

// ——— Missiles et torpilles (p. 167-168, 76 ; Garde Haute p. 36-40) ———

/**
 * Les munitions (Garde Haute p. 36-40 ; « standard » = le missile du livre de règles, p. 163).
 * `des` : dés de dégâts (`dd` : dés de dizaines, ×10) ; `poussee` : leur Poussée (temps de vol) ;
 * `ion` : réduction d'Énergie [dés, ×] multipliée par l'Effet ; `x3` : ogives multiples, salve triplée
 * avant le jet ; `mdDefense` : MD aux défenses à bout portant ; `sansAttrition` : pas de moitié perdue
 * toutes les cinq rounds ; `note` : l'effet que le module rappelle sans l'appliquer.
 */
export const MUNITIONS = {
  standard: { nom: 'Missile standard', nt: 7, poussee: 10, des: 4 },
  avance: { nom: 'Missile avancé', nt: 14, poussee: 15, des: 5 },
  antimatiere: { nom: 'Missile à antimatière', nt: 20, poussee: 15, des: 2, dd: true, rayonnement: true },
  'anti-torpille': { nom: 'Missile anti-torpille', nt: 13, poussee: 15, des: 1, note: 'contre une salve de torpilles, il en élimine 1D + Effet à l’étape de Réaction (p. 36) — à retirer à la main' },
  leurre: { nom: 'Missile leurre', nt: 9, poussee: 15, des: 2, mdDefense: -2 },
  fragmentation: { nom: 'Missile à fragmentation', nt: 8, poussee: 15, des: 3, note: 'il attaque aussi jusqu’à trois cibles à Portée Adjacente de la sienne (p. 36-37)' },
  ions: { nom: 'Missile à ions', nt: 12, poussee: 12, des: 0, ion: [2, 5], sansIntelligente: true },
  'brise-saut': { nom: 'Missile brise-saut', nt: 13, poussee: 10, des: 0, note: 'MD−8 à tout saut du vaisseau touché ce round et le suivant (p. 37)' },
  'longue-portee': { nom: 'Missile à longue portée', nt: 8, poussee: 15, des: 3, sansAttrition: true },
  'multi-ogives': { nom: 'Missile à ogives multiples', nt: 8, poussee: 10, des: 3, x3: true, mdDefense: -2 },
  nucleaire: { nom: 'Missile nucléaire', nt: 6, poussee: 10, des: 1, dd: true, rayonnement: true, nucleaire: true },
  ortillerie: { nom: 'Missile d’ortillerie', nt: 7, poussee: 6, des: 1, dd: true, orbital: 'frappe', sansIntelligente: true },
  'onde-de-choc': { nom: 'Missile à impulsion de choc', nt: 7, poussee: 10, des: 0, note: 'le vaisseau touché ne profite d’aucun sable ce round et le suivant (p. 38)' },
  't-standard': { nom: 'Torpille standard', torpille: true, nt: 7, poussee: 10, des: 6 },
  't-avancee': { nom: 'Torpille avancée', torpille: true, nt: 14, poussee: 15, des: 7 },
  't-antimatiere': { nom: 'Torpille à antimatière', torpille: true, nt: 20, poussee: 10, des: 3, dd: true, rayonnement: true },
  't-antimatiere-impulsion': { nom: 'Torpille à antimatière à impulsion nucléaire', torpille: true, nt: 21, poussee: 10, des: 8, ap: 10, rayonnement: true, mdDefense: -2 },
  't-anti-radiation': { nom: 'Torpille anti-radiation', torpille: true, nt: 12, poussee: 10, des: 6, antiRadiation: true },
  't-impulsion': { nom: 'Torpille à impulsion nucléaire', torpille: true, nt: 9, poussee: 10, des: 4, mdDefense: -2 },
  't-ionique': { nom: 'Torpille ionique', torpille: true, nt: 9, poussee: 10, des: 0, ion: [4, 10] },
  't-multi-antimatiere': { nom: 'Torpille à ogives multiples (antimatière)', torpille: true, nt: 21, poussee: 10, des: 1, dd: true, rayonnement: true, x3: true, mdDefense: -2 },
  't-multi-standard': { nom: 'Torpille à ogives multiples (standard)', torpille: true, nt: 8, poussee: 10, des: 4, x3: true, mdDefense: -2 },
  't-multi-nucleaire': { nom: 'Torpille à ogives multiples (nucléaire)', torpille: true, nt: 8, poussee: 10, des: 6, rayonnement: true, x3: true, mdDefense: -2, nucleaire: true },
  't-nucleaire': { nom: 'Torpille nucléaire', torpille: true, nt: 7, poussee: 10, des: 2, dd: true, rayonnement: true, nucleaire: true },
  't-ortillerie': { nom: 'Torpille d’ortillerie', torpille: true, nt: 8, poussee: 6, des: 3, orbital: 'frappe', sansIntelligente: true },
  't-plasma': { nom: 'Torpille à plasma', torpille: true, nt: 12, poussee: 10, des: 1, dd: true, ap: 10 },
};
/** Les munitions qu'une arme peut tirer : missiles pour les rampes, barbettes et baies de missiles ; torpilles pour les autres. */
export const munitionsPossibles = arme => Object.keys(MUNITIONS).filter(k => !!MUNITIONS[k].torpille === !!ARMES[arme]?.torpille);
export const munitionParDefaut = arme => (ARMES[arme]?.torpille ? 't-standard' : 'standard');

/** Rounds avant l'impact selon la portée et la Poussée de la munition (Garde Haute p. 37 ; Poussée 10 = table p. 167). */
export function roundsDeVol(zone, poussee = 10) {
  const r = rangDeZone(zone);
  if (r <= rangDeZone('courte')) return 0;
  const col = poussee >= 15 ? 3 : poussee >= 12 ? 2 : poussee >= 10 ? 1 : 0;
  return { moyenne: [1, 0, 0, 0], longue: [4, 1, 0, 0], 'tres-longue': [6, 4, 3, 2], lointaine: [21, 10, 9, 7] }[zone][col];
}
/** L'attrition (Garde Haute p. 37) : la moitié des missiles par tranche complète de cinq rounds de vol, sauf longue portée et torpilles. */
export function apresAttrition(missiles, roundsDeVolEcoules, munition) {
  const m = MUNITIONS[munition];
  if (m?.torpille || m?.sansAttrition) return missiles;
  return Math.floor(missiles / 2 ** Math.floor(roundsDeVolEcoules / 5));
}
/** Le trait Intelligente (p. 76) : NT de l'arme − NT de la cible, de +1 à +6 ; perdu à Adjacente ou Proche (p. 167). */
export function mdIntelligente(ntArme, ntCible, zone) {
  if (enCombatRapproche(zone)) return 0;
  return Math.min(6, Math.max(1, ntArme - ntCible));
}
/**
 * Les MD de l'impact d'une salve (p. 168 ; Garde Haute p. 39) : +1 par missile, Intelligente, −2 si
 * lancée à Lointaine, − évitement ; torpilles −2 contre moins de 2 000 t, anti-radiation +6 ; Frappe orbitale −8.
 */
export function mdDeLaSalve({ missiles, ntTireur, ntCible, zone, lointaine, evitement = 0, munition = 'standard', tonnageCible = 0 }) {
  const m = MUNITIONS[munition] ?? MUNITIONS.standard;
  const l = [{ md: missiles, raison: `${missiles} ${m.torpille ? 'torpille' : 'missile'}${missiles > 1 ? 's' : ''}` }];
  if (!m.sansIntelligente) {
    const i = mdIntelligente(Math.max(m.nt, ntTireur), ntCible, zone);
    if (i) l.push({ md: i, raison: 'Intelligente' });
  }
  if (lointaine) l.push({ md: -2, raison: 'lancée à Portée Lointaine' });
  if (m.torpille && tonnageCible < 2000) l.push({ md: -2, raison: 'torpilles contre moins de 2 000 t' });
  if (m.antiRadiation) l.push({ md: 6, raison: 'anti-radiation' });
  if (m.orbital) l.push({ md: -8, raison: 'Frappe orbitale' });
  if (evitement) l.push({ md: -evitement, raison: 'évitement' });
  return { md: l.reduce((s, x) => s + x.md, 0), lignes: l };
}
/** Les dégâts d'une salve (p. 168) : dés de la munition (×10 en DD) − blindage (après l'AP) − écran, multipliés par l'Effet, plafonné au nombre de missiles. */
export function degatsDeLaSalve({ des, effet, missiles, blindage, munition = 'standard', ecran = 0 }) {
  const m = MUNITIONS[munition] ?? MUNITIONS.standard;
  const brut = des.reduce((s, d) => s + d, 0) * (m.dd ? 10 : 1);
  return Math.max(0, brut - Math.max(0, blindage - (m.ap ?? 0)) - ecran) * Math.max(0, Math.min(effet, missiles));
}
/** Les MD d'une défense à bout portant contre une salve (Garde Haute p. 38-40) : leurres, ogives multiples, impulsion. */
export const mdDeDefenseContre = munition => MUNITIONS[munition]?.mdDefense ?? 0;
/**
 * **Batterie de défense à bout portant** (Garde Haute p. 40) : retire nD missiles (2, 4, 6 selon le
 * type) ; Gauss : −2 contre une Poussée de 12 à 14, −6 à 15 ou plus ; contre des torpilles, la moitié
 * (arrondie à l'inférieur, p. 39) ; leurres et ogives multiples : −2.
 */
export function interceptionDeLaBatterie({ batterie, des, munition }) {
  const b = ARMES[batterie], m = MUNITIONS[munition] ?? MUNITIONS.standard;
  let n = des.reduce((s, d) => s + d, 0) + mdDeDefenseContre(munition);
  if (b.gauss) n += m.poussee >= 15 ? -6 : m.poussee >= 12 ? -2 : 0;
  n = Math.max(0, n);
  return m.torpille ? Math.floor(n / 2) : n;
}
/**
 * **Modifier l'incidence des écrans** (Garde Haute p. 41) : écran à mésons contre une arme à mésons
 * (2D × 10 par écran), amortisseur nucléaire contre une arme à fusion ou une ogive nucléaire (2D par
 * amortisseur ; contre une arme en DD, 1DD par groupe de cinq) ; dés combinés, multipliés une fois par
 * l'Effet ; le trait Rayonnement est retiré.
 */
export function ecranApplicable(type, { arme = null, munition = null }) {
  if (type === 'mesons') return !!ARMES[arme]?.mesons;
  return !!ARMES[arme]?.fusion || !!MUNITIONS[munition]?.nucleaire;
}
export function reductionDeLEcran({ type, ecrans, des, effet, enDD = false }) {
  if (effet < 0 || ecrans <= 0) return 0;
  const somme = des.reduce((s, d) => s + d, 0);
  if (type === 'mesons') return somme * 10 * effet;
  return (enDD ? somme * 10 : somme) * effet;
}
export const desDeLEcran = ({ type, ecrans, enDD = false }) => (type === 'nucleaire' && enDD ? Math.floor(ecrans / 5) : 2 * ecrans);
/** **Le trait Ion** (Garde Haute p. 30) : la réduction d'Énergie dure jusqu'à la fin du round suivant, D3 rounds sur un Effet de 6 ou plus. */
export const roundsDIons = (effet, d3) => (effet >= 6 ? d3 : 1);

// ——— Abordage (p. 170) ———

export const MD_D_ABORDAGE = {
  armure: { md: 1, nom: 'Armure supérieure' }, armement: { md: 1, nom: 'Armement supérieur' }, competences: { md: 2, nom: 'Compétences et tactiques supérieures' },
  nombre: { md: 1, nom: 'Supériorité numérique' }, ecrasante: { md: 3, nom: 'Supériorité numérique écrasante' }, sansMarines: { md: -2, nom: 'Le défenseur n’a pas de marines en poste' },
};
/** La table des Actions d'abordage (p. 170) : total = attaquant − défenseur. */
export function issueDeLAbordage(total) {
  if (total <= -7) return { cle: 'ecrasee', fin: true, texte: 'Les attaquants subissent une défaite écrasante ; s’ils sont amarrés, les défenseurs peuvent aborder à leur tour avec MD+4.' };
  if (total <= -4) return { cle: 'vaincus', fin: true, texte: 'Les attaquants sont vaincus : ils se replient vers leur vaisseau ou dans l’espace, sinon ils sont tués ou capturés.' };
  if (total <= -1) return { cle: 'continue-defenseur', fin: false, bonusDefenseur: 2, coque: 2, texte: 'Le combat continue : à résoudre de nouveau dans 1D rounds, MD+2 au défenseur ; le vaisseau abordé perd 2D de Coque.' };
  if (total === 0) return { cle: 'continue', fin: false, texte: 'Le combat continue : à résoudre de nouveau dans 1D rounds.' };
  if (total <= 3) return { cle: 'continue-attaquant', fin: false, bonusAttaquant: 2, coque: 2, texte: 'Le combat continue : à résoudre de nouveau dans 1D rounds, MD+2 à l’attaquant ; le vaisseau abordé perd 2D de Coque.' };
  if (total <= 6) return { cle: 'reussie', fin: true, coque: 1, texte: 'L’abordage réussit : le vaisseau abordé subit 1D de dégâts sans blindage ; les attaquants en prennent le contrôle après 2D rounds de pacification.' };
  return { cle: 'prise', fin: true, texte: 'Les attaquants envahissent le vaisseau et en prennent immédiatement le contrôle.' };
}
