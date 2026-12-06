/**
 * Les données de la colonie d'ALIEN, *Building Better Worlds* (anglais, PDF = imprimée + 4),
 * relues EN IMAGE le 06/12/2026 (registre § 326, spécification
 * `documentation/Planning/2026-12-06-alien-la-colonie.md`, T2) :
 * - les niveaux de développement et leurs quotas (p. 280) ;
 * - les 72 initiatives, 4 par attribut et par type (p. 281-284) ; noms traduits, nom anglais gardé ;
 * - l'équipe de commandement (p. 285) ;
 * - les missions principales, leur D66 et leurs modificateurs (p. 279, 286) ; les sponsors (p. 279) ;
 * - la table des incidents (p. 287) et les effets hostiles qui ajoutent un D66 (p. 286).
 * Les tables des p. 279 et 287 sont aussi au corpus relu le 15/11 (dossier
 * `docs/systems/alien/supplements/building-better-worlds/rules/`) : mêmes valeurs.
 */

/** Les six attributs (p. 280). « Spirit » se traduit « Moral », comme au corpus. */
export const ATTRIBUTS = ['economie', 'potentiel', 'productivite', 'maintenance', 'science', 'moral'];
export const LIBELLES_DES_ATTRIBUTS = {
  economie: 'Économie', potentiel: 'Potentiel', productivite: 'Productivité',
  maintenance: 'Maintenance', science: 'Science', moral: 'Moral',
};

/** Les niveaux de développement (p. 280) : bornes du total des attributs, quotas par Cycle. */
export const NIVEAUX = [
  { id: 'inceptor', nom: 'Inceptor', min: 6, max: 30, politiques: 1, installationsOuProjets: 1, auMoinsUnProjet: false },
  { id: 'ancrage', nom: 'Ancrage', nomAnglais: 'Anchored', min: 31, max: 40, politiques: 1, installationsOuProjets: 2, auMoinsUnProjet: false },
  { id: 'expansion', nom: 'En expansion', nomAnglais: 'Expanding', min: 41, max: 53, politiques: 2, installationsOuProjets: 2, auMoinsUnProjet: true },
  { id: 'etablie', nom: 'Établie', nomAnglais: 'Established', min: 54, max: 68, politiques: 2, installationsOuProjets: 3, auMoinsUnProjet: true },
  { id: 'exploitable', nom: 'Exploitable', min: 69, max: 85, politiques: 3, installationsOuProjets: 3, auMoinsUnProjet: true },
  // « Ce n'est plus vraiment une colonie » : pas de quota donné.
  { id: 'autonome', nom: 'Autonome', nomAnglais: 'Self-sufficient', min: 86, max: Infinity, politiques: null, installationsOuProjets: null, auMoinsUnProjet: false },
];
/** Le niveau d'un total ; sous 6 (un attribut à 0 ou moins), aucun. */
export function niveauDuTotal(total) {
  return NIVEAUX.find(n => total >= n.min && total <= n.max) ?? null;
}

/** Ce que coûte une initiative à lancer (p. 280-281). */
export const COUT_DES_TYPES = {
  politique: { libelle: 'Politique', cout: null, dureeEnCycles: 2 },
  installation: { libelle: 'Installation', cout: 'attribut', dureeEnCycles: null },
  projet: { libelle: 'Projet', cout: 'economie', dureeEnCycles: 1 },
};

/**
 * Ce que fait une installation à chaque Cycle, une fois bâtie :
 * - `officier` : +N dés au test de fin de Cycle de ce poste ;
 * - `jet-de-pj` : +N à une compétence des PJ en séance (affiché, pas appliqué au pupitre) ;
 * - `jet-d-attribut` : +N dés au jet d'un attribut de la colonie, dans une circonstance ;
 * - `forcer` : un test d'officier de la fin de Cycle peut être forcé ;
 * - `relancer-incident` : un jet d'incident de la fin de Cycle peut être relancé ;
 * - `point-au-hasard` : +N à un attribut tiré au hasard ;
 * - `capacite` : ce que la colonie sait désormais faire (texte).
 */
const officier = (poste, valeur = 1) => ({ sorte: 'officier', poste, valeur });
const pj = (competence, quand, valeur = 1) => ({ sorte: 'jet-de-pj', competence, quand, valeur });
const capacite = texte => ({ sorte: 'capacite', texte });
const I = (id, nom, nomAnglais, type, attribut, page, effet) => ({ id, nom, nomAnglais, type, attribut, page, ...effet });
const fx = (economie = 0, potentiel = 0, productivite = 0, maintenance = 0, science = 0, moral = 0) =>
  ({ effets: Object.fromEntries(Object.entries({ economie, potentiel, productivite, maintenance, science, moral }).filter(([, v]) => v !== 0)) });
const ins = (...bonus) => ({ bonus });

/** Les 72 initiatives (p. 281-284), dans l'ordre du livre : par attribut, politiques, installations, projets. */
export const INITIATIVES = [
  // ÉCONOMIE (p. 281)
  I('faible-imposition', 'Faible imposition', 'Low Tax Rate', 'politique', 'economie', 281, fx(1, 0, 0, 0, -1, 1)),
  I('libre-entreprise', 'Libre entreprise', 'Free Enterprise', 'politique', 'economie', 281, fx(2, 1, 0, -1, -1, 0)),
  I('collectivisme', 'Collectivisme', 'Collectivism', 'politique', 'economie', 281, fx(1, -1, 1)),
  I('rations-de-laboratoire', 'Rations de laboratoire', 'Lab-Grown Rations', 'politique', 'economie', 281, fx(1, 0, 0, 0, 1, -1)),
  I('place-du-marche', 'Place du marché', 'Market Place', 'installation', 'economie', 281, ins({ sorte: 'point-au-hasard', valeur: 1 })),
  I('atelier-d-outillage', 'Atelier d’outillage', 'Tooling Workshop', 'installation', 'economie', 281,
    ins(capacite('La colonie fabrique ses outils et ses petits véhicules ; avec l’Assemblage de tracteurs, de petits vaisseaux d’orbite basse.'))),
  I('ameliorations-de-l-ia', 'Améliorations de l’I.A.', 'A.I. Upgrades', 'installation', 'economie', 281, ins({ sorte: 'forcer' })),
  I('services-bancaires', 'Services bancaires', 'Banking Services', 'installation', 'economie', 281, ins(officier('directeur'))),
  I('ravitaillement', 'Ravitaillement', 'Supply Run', 'projet', 'economie', 281, fx(1, 0, 0, 1)),
  I('cartels', 'Cartels', 'Cartels', 'projet', 'economie', 281, fx(2, 0, 1, 0, 0, -1)),
  I('matieres-premieres', 'Matières premières', 'Raw Materials', 'projet', 'economie', 281, fx(3, 1, -1, -1)),
  I('surveillance-rapprochee', 'Surveillance rapprochée', 'Close Monitoring', 'projet', 'economie', 281, fx(2, -1, 0, 0, 0, -1)),
  // POTENTIEL (p. 281-282)
  I('qui-trouve-garde', 'Qui trouve garde', 'Finders Keepers', 'politique', 'potentiel', 281, fx(0, 2, -1, -1, 1)),
  I('grosses-primes', 'Grosses primes', 'Big Bonuses', 'politique', 'potentiel', 281, fx(-1, 0, 1, 0, 0, 1)),
  I('tous-sur-le-pont', 'Tous sur le pont', 'All Hands on Deck', 'politique', 'potentiel', 282, fx(-1, 1, 0, 1)),
  I('pratiques-destructrices', 'Pratiques destructrices', 'Destructive Practices', 'politique', 'potentiel', 282, fx(0, 1, 1, 0, 0, -1)),
  I('assemblage-de-tracteurs', 'Assemblage de tracteurs', 'Tractor Assembly', 'installation', 'potentiel', 281,
    ins(capacite('La colonie fabrique ses tracteurs et véhicules industriels ; avec l’Atelier d’outillage, de petits vaisseaux d’orbite basse.'))),
  I('controle-du-trafic', 'Contrôle du trafic', 'Traffic Control', 'installation', 'potentiel', 281, ins(pj('PILOTAGE', 'en voyage à portée de la colonie'))),
  I('drones-de-prospection', 'Drones de prospection', 'Prospecting Drones', 'installation', 'potentiel', 282, ins(pj('OBSERVATION', 'en prospection'))),
  I('carottage-profond', 'Carottage profond', 'Deep Core Sampling', 'installation', 'potentiel', 282, ins(officier('prospecteur'))),
  I('releve-de-prospection', 'Relevé de prospection', 'Prospecting Survey', 'projet', 'potentiel', 281, fx(1, 2, -1)),
  I('cartographie-orbitale', 'Cartographie orbitale', 'Orbital Mapping', 'projet', 'potentiel', 281, fx(-1, 3, 0, -1, 1)),
  I('prospecteurs-experts', 'Prospecteurs experts', 'Expert Wildcatters', 'projet', 'potentiel', 282, fx(0, 2, 1, 0, -1)),
  I('publicite-hors-monde', 'Campagne de publicité hors-monde', 'Offworld Advertising Campaign', 'projet', 'potentiel', 282, fx(0, 1, 0, 0, 0, 1)),
  // PRODUCTIVITÉ (p. 282)
  I('doubles-equipes', 'Doubles équipes', 'Double Shifts', 'politique', 'productivite', 282, fx(1, 0, 1, 0, 0, -1)),
  I('production-de-masse', 'Production de masse', 'Mass Production', 'politique', 'productivite', 282, fx(0, -1, 1, 1)),
  I('industrie-de-pointe', 'Industrie de pointe', 'Advanced Industry', 'politique', 'productivite', 282, fx(-1, 0, 1, 0, 1)),
  I('tolerance-zero', 'Tolérance zéro', 'Zero Tolerance', 'politique', 'productivite', 282, fx(1, 0, 2, 0, -1, -1)),
  I('usines-ou-fermes', 'Usines ou fermes', 'Factories or Farms', 'installation', 'productivite', 282,
    ins(pj('MACHINES LOURDES', 'pour le fonctionnement ou la production de la colonie'))),
  I('atelier-d-equipement', 'Atelier d’équipement', 'Equipment Workshop', 'installation', 'productivite', 282,
    ins(capacite('La colonie fabrique de l’équipement léger : combinaisons pressurisées, matériel de survie, armes de protection légères.'))),
  I('systemes-robotises', 'Systèmes robotisés', 'Robotic Systems', 'installation', 'productivite', 282, ins(officier('delegue'))),
  I('sonorisation-de-la-colonie', 'Sonorisation de la colonie', 'Colony P.A. System', 'installation', 'productivite', 282,
    ins(pj('MANIPULATION', 'quand une personne d’autorité ou d’influence cherche à manipuler une foule'))),
  I('exploitation-miniere', 'Exploitation minière', 'Mining Ops', 'projet', 'productivite', 282, fx(0, 2, 1)),
  I('releves-industriels', 'Relevés industriels', 'Industrial Surveys', 'projet', 'productivite', 282, fx(0, 2, 0, -1, 1)),
  I('appel-d-offres', 'Appel d’offres', 'Out to Tender', 'projet', 'productivite', 282, fx(-1, 0, 3, 1, 0, -1)),
  I('enrolement-force', 'Enrôlement forcé', 'Press Gang Order', 'projet', 'productivite', 282, fx(1, 0, 2, 0, 0, -1)),
  // MAINTENANCE (p. 283)
  I('entretien-a-domicile', 'Entretien à domicile', 'Home Care Package', 'politique', 'maintenance', 283, fx(0, 0, -1, 1, 0, 1)),
  I('jour-et-nuit', 'Jour et nuit', 'Work Round the Clock', 'politique', 'maintenance', 283, fx(0, -1, 1, 2, 0, -1)),
  I('le-strict-minimum', 'Le strict minimum', 'The Bare Bones', 'politique', 'maintenance', 283, fx(0, 0, 0, 2, -1)),
  I('la-securite-d-abord', 'La sécurité d’abord', 'Safety First', 'politique', 'maintenance', 283, fx(0, 0, -1, 1, 0, 1)),
  I('equipes-d-entretien', 'Équipes d’entretien', 'Maintenance Crews', 'installation', 'maintenance', 283, ins(officier('ingenieur'))),
  I('protocoles-d-autoreparation', 'Protocoles d’autoréparation', 'Auto Repair Protocols', 'installation', 'maintenance', 283,
    ins({ sorte: 'jet-d-attribut', attribut: 'maintenance', quand: 'pour résister aux catastrophes (séismes, tempêtes)', valeur: 3 })),
  I('systemes-resilients', 'Systèmes résilients', 'Resilient Systems', 'installation', 'maintenance', 283,
    ins(pj('COMTECH', 'pour les réparations ou l’entretien de la colonie'))),
  I('durcissement-des-installations', 'Durcissement des installations', 'Installation Hardening', 'installation', 'maintenance', 283, ins({ sorte: 'relancer-incident' })),
  I('reparations-d-urgence', 'Réparations d’urgence', 'Emergency Repairs', 'projet', 'maintenance', 283, fx(0, 0, 0, 2)),
  I('programmes-de-formation', 'Programmes de formation', 'Training Programs', 'projet', 'maintenance', 283, fx(0, 0, -1, 2, 0, 1)),
  I('maintenance-sous-traitee', 'Maintenance sous-traitée', 'Contract Maintenance', 'projet', 'maintenance', 283, fx(-1, 0, 1, 2)),
  I('nouveaux-fournisseurs', 'Nouveaux fournisseurs hors-monde', 'New Offworld Suppliers', 'projet', 'maintenance', 283, fx(1, -1, 0, 3, -1)),
  // SCIENCE (p. 283-284)
  I('tout-est-permis', 'Tout est permis', 'Anything Goes', 'politique', 'science', 283, fx(1, 0, 0, 0, 1, -1)),
  I('recherche-locale', 'Recherche locale', 'Home Investigation', 'politique', 'science', 283, fx(0, 1, 0, -1, 1)),
  I('partager-c-est-aider', 'Partager, c’est aider', 'Sharing Is Caring', 'politique', 'science', 284, fx(-1, 1, 0, 0, 1)),
  I('planning-familial', 'Planning familial', 'Family Planning', 'politique', 'science', 284, fx(0, 0, -1, -1, 2, 1)),
  I('baie-de-quarantaine', 'Baie de quarantaine', 'Quarantine Bay', 'installation', 'science', 283, ins(officier('scientifique'))),
  I('centre-medical-avance', 'Centre médical avancé', 'Advanced Medical Center', 'installation', 'science', 283, ins(pj('SOINS MÉDICAUX', 'dans la colonie'))),
  I('centre-de-recherche-avance', 'Centre de recherche avancé', 'Advanced Research Facility', 'installation', 'science', 284,
    ins(pj('OBSERVATION', 'pour une analyse scientifique'))),
  I('laboratoire-de-pharmacologie', 'Laboratoire de pharmacologie', 'Pharmacology Lab', 'installation', 'science', 284,
    ins(capacite('La colonie synthétise des médicaments et des fournitures médicales.'))),
  I('analyse-ciblee', 'Analyse ciblée', 'Focused Analysis', 'projet', 'science', 283, fx(1, 0, -1, 0, 2)),
  I('projets-de-sociologie', 'Projets de sociologie', 'Sociology Projects', 'projet', 'science', 283, fx(0, 0, 0, 0, 1, 1)),
  I('remonter-la-hierarchie', 'Remonter à la hiérarchie', 'Pass Up the Chain', 'projet', 'science', 284, fx(1, -2, 0, 0, 3)),
  I('securite-allegee', 'Sécurité allégée', 'Relaxed Safety Protocols', 'projet', 'science', 284, fx(0, 1, 0, 0, 2, -1)),
  // MORAL (p. 284)
  I('depistage-sanitaire', 'Dépistage sanitaire', 'Health Screening', 'politique', 'moral', 284, fx(1, -1, 0, 0, 0, 1)),
  I('porte-ouverte', 'Porte ouverte', 'Open Door Policy', 'politique', 'moral', 284, fx(0, 1, -1, 0, 0, 1)),
  I('jeux-interservices', 'Jeux interservices', 'Interdepartmental Games', 'politique', 'moral', 284, fx(0, 0, 0, -1, -1, 3)),
  // Imprimé tel quel : une politique de Moral qui retire 1 au Moral.
  I('vie-communautaire', 'Vie communautaire', 'Communal Living', 'politique', 'moral', 284, fx(1, 0, 0, 1, 0, -1)),
  I('radio-du-commandement', 'Radio de l’équipe de commandement', 'Command Crew Radio Station', 'installation', 'moral', 284, ins(officier('superviseur'))),
  I('installations-de-loisirs', 'Installations de loisirs', 'Recreational Facilities', 'installation', 'moral', 284, ins(officier('marshal'))),
  I('abris-d-urgence', 'Abris d’urgence', 'Emergency Shelters', 'installation', 'moral', 284,
    ins(capacite('La colonie a des abris d’urgence avec énergie, vivres et caissons d’hypersommeil.'), pj('SURVIE', 'dans la colonie'))),
  I('centre-de-detention', 'Centre de détention', 'Detention Center', 'installation', 'moral', 284, ins(pj('MANIPULATION', 'pour interroger un prisonnier'))),
  I('responsable-des-loisirs', 'Responsable des loisirs', 'Entertainment Officer', 'projet', 'moral', 284, fx(0, 0, 1, 0, -1, 2)),
  I('reunions-publiques', 'Réunions publiques', 'Public Meetings', 'projet', 'moral', 284, fx(0, 1, -1, 0, 0, 2)),
  I('campagne-de-bien-etre', 'Campagne de bien-être', 'Wellbeing Campaign', 'projet', 'moral', 284, fx(0, 0, 0, 0, 1, 1)),
  I('loi-martiale', 'Loi martiale', 'Martial Law', 'projet', 'moral', 284, fx(1, 0, 1, 0, -1, -1)),
];

/**
 * L'équipe de commandement (p. 285), dans l'ordre d'autorité. La compétence clé se teste comme
 * tout test de compétence d'ALIEN : l'attribut du personnage plus la compétence (p. 288).
 * Le Superviseur influe sur tous les attributs : ±2 points répartis au hasard.
 */
export const POSTES = [
  { id: 'superviseur', nom: 'Superviseur colonial', nomAnglais: 'Colonial Supervisor', competence: 'COMMANDEMENT', attribut: null },
  { id: 'directeur', nom: 'Directeur corporatif', nomAnglais: 'Corporate Director', competence: 'MANIPULATION', attribut: 'economie' },
  { id: 'marshal', nom: 'Marshal civil', nomAnglais: 'Civil Marshal', competence: 'COMMANDEMENT', attribut: 'moral' },
  { id: 'prospecteur', nom: 'Prospecteur général', nomAnglais: 'Prospector General', competence: 'OBSERVATION', attribut: 'potentiel' },
  { id: 'delegue', nom: 'Délégué syndical', nomAnglais: 'Union Steward', competence: 'MACHINES LOURDES', attribut: 'productivite' },
  { id: 'ingenieur', nom: 'Ingénieur en chef', nomAnglais: 'Chief Engineer', competence: 'COMTECH', attribut: 'maintenance' },
  { id: 'scientifique', nom: 'Conseiller scientifique', nomAnglais: 'Science Advisor', competence: 'OBSERVATION', attribut: 'science' },
];
/** Phase 2 (p. 288) : l'aide d'autres colons, jusqu'à +3 dés ; jamais forcé, sauf « Améliorations de l'I.A. ». */
export const AIDE_MAXIMALE = 3;

/** Les missions principales (D66, p. 279) et leurs modificateurs (p. 286), dans l'ordre des attributs. */
const M = (id, nom, nomAnglais, de, mods) => ({ id, nom, nomAnglais, de,
  modificateurs: Object.fromEntries(ATTRIBUTS.map((a, i) => [a, mods[i]]).filter(([, v]) => v !== 0)) });
export const MISSIONS = [
  M('terraformation', 'Terraformation', 'Terraforming', [11, 16], [-1, 2, 0, -2, 1, -2]),
  M('recherche', 'Recherche', 'Research', [21, 23], [0, 0, -1, -1, 2, 1]),
  M('prospection', 'Prospection', 'Prospecting', [24, 26], [1, 2, 0, -1, 0, 1]),
  M('prison', 'Prison', 'Prison', [31, 32], [-1, 0, 0, -1, 0, -2]),
  M('mines-et-raffinage', 'Mines et raffinage', 'Mining and Refining', [33, 36], [1, -1, 2, 0, 0, -1]),
  M('nouvelle-frontiere', 'Nouvelle Frontière', 'New Frontier', [41, 43], [0, 2, 0, 0, 0, 1]),
  M('relais-de-communications', 'Relais de communications', 'Comms Relay', [44, 46], [0, 0, 0, -1, 0, 0]),
  M('militaire', 'Militaire', 'Military', [51, 53], [0, 0, 0, -1, -1, 0]),
  M('agriculture', 'Agriculture', 'Farming', [54, 64], [1, 0, 0, -1, 0, 1]),
  M('siege', 'Siège de compagnie ou de gouvernement', 'Corp or Govt HQ', [65, 66], [0, 0, 0, 0, 0, -1]),
];
export function missionDuD66(valeur) {
  return MISSIONS.find(m => valeur >= m.de[0] && valeur <= m.de[1]) ?? null;
}

/** Les sponsors (2D6, p. 279) : combien, puis lesquels. */
export const NOMBRE_DE_SPONSORS = [
  { de: [2, 7], nombre: 1, texte: 'Un seul gouvernement ou une seule compagnie' },
  { de: [8, 10], nombre: 2, texte: 'Deux organisations ou gouvernements' },
  { de: [11, 12], nombre: 3, texte: 'Trois, ou plus' },
];
export const SPONSORS = [
  { de: [2, 3], nom: 'Compagnie mineure' }, { de: [4, 4], nom: 'Seegson' }, { de: [5, 5], nom: 'ICSC' },
  { de: [6, 6], nom: 'Weyland-Yutani' }, { de: [7, 7], nom: 'Empire des Trois Mondes' }, { de: [8, 8], nom: 'Amériques Unies' },
  { de: [9, 9], nom: 'Union des Peuples Progressistes' }, { de: [10, 10], nom: 'Confédération centrale d’Afrique' },
  { de: [11, 11], nom: 'Lasalle Bionational' }, { de: [12, 12], nom: 'Consortium indépendant' },
];

/** Phase 1 (p. 286) : un D66 de plus par effet hostile ; on garde le plus haut. */
export const EFFETS_HOSTILES = [
  { id: 'radiations', nom: 'Radiations globales Fortes ou Extrêmes' },
  { id: 'atmosphere', nom: 'Atmosphère globale Corrosive' },
  { id: 'climat', nom: 'Climat global Glacial, Chaud ou Brûlant' },
  { id: 'regional', nom: 'Effet régional : dégazages, nombreux séismes, ouragans, volcans actifs, tornades ou pluies acides' },
];

/** La table des incidents (D66, p. 287). `tous` s'ajoute à chaque attribut ; `pnj` : un PNJ de l'équipe. */
const N = (de, texte, effets, plus = {}) => ({ de, texte, effets, ...plus });
export const INCIDENTS = [
  N([11, 11], 'Tout s’est si bien passé que bâtir un monde paraît facile.', {}, { tous: 1 }),
  N([12, 12], 'Le temps a été clément, chacun en a profité.', { maintenance: 2, science: 1, potentiel: 1 }),
  N([13, 13], 'Baby-boom : les colons sont heureux et ça se voit.', { moral: 2, productivite: 1, economie: 1 }),
  N([14, 14], 'Un petit séisme a mis au jour des ressources inconnues.', { science: 2, potentiel: 2 }),
  N([15, 15], 'Un cadre de la compagnie vient inspecter les progrès ; l’animation gagne la colonie.', { economie: 1, moral: 1, productivite: 1 }),
  N([16, 16], 'Une campagne d’économie d’énergie a regonflé les réserves ; tout fonctionne comme jamais.', { maintenance: 2, productivite: 1 }),
  N([21, 21], 'Des fauteurs de troubles ont vite été remis à leur place par le Marshal.', { moral: 1, economie: 1 }),
  N([22, 22], 'De nouvelles méthodes rendent les usines plus efficaces et les ouvriers plus heureux.', { productivite: 1, moral: 1 }),
  N([23, 23], 'De nouveaux techniciens de laboratoire se sont faits à la colonie comme s’ils y étaient nés.', { science: 1 }),
  N([24, 24], 'Un prospecteur solitaire a repéré par hasard quelque chose de précieux.', { potentiel: 1 }),
  N([25, 25], 'Les équipes de maintenance ont fait merveille, la base tourne sans accroc.', { maintenance: 1 }),
  N([26, 26], 'Ravitaillement inattendu : erreur de comptabilité ou générosité inhabituelle de la compagnie.', { economie: 1 }),
  N([31, 46], 'Tout est calme, la colonie roule d’un jour de travail à l’autre.', {}),
  N([51, 51], 'Les relevés ne donnent plus rien ; on murmure que ce n’était pas le bon endroit.', { potentiel: -1 }),
  N([52, 52], 'Quelqu’un a mal fait son travail, beaucoup de données sont perdues.', { science: -1 }),
  N([53, 53], 'Il y a de la tension dans l’air ; personne ne sort plus après le travail.', { moral: -1 }),
  N([54, 54], 'Un cadre est venu tempêter sur l’état de la colonie ; les équipes de maintenance ont pris du retard.', { maintenance: -1 }),
  N([55, 55], 'Grave problème de comptabilité : erreur, détournement par la compagnie, ou pire.', { economie: -2 }),
  N([56, 56], 'Un conflit a dégénéré en grève ; on reproche au Délégué syndical sa gestion.', { productivite: -1, moral: -1 }),
  N([61, 61], 'Un satellite s’est consumé dans l’atmosphère ; on accuse le Prospecteur général.', { potentiel: -2, science: -1 }),
  N([62, 62], 'Le Marshal n’a pas su ou voulu contenir les tensions : violences dans les rues, bagarres dans les bars.', { moral: -1, potentiel: -1, productivite: -1 }),
  N([63, 63], 'Une maladie ravage la colonie avant d’être maîtrisée.', { moral: -2, science: 1, productivite: -2, maintenance: -1 }, { pnj: 'malade' }),
  N([64, 64], 'Une défaillance prive la colonie de fournitures et de pièces ; les systèmes tombent en panne.', { maintenance: -2, productivite: -1, economie: -1 }),
  N([65, 65], 'Un temps épouvantable a frappé la colonie.', { moral: -1, science: -1, economie: -1, maintenance: -1 }),
  N([66, 66], 'Terrible accident dans la colonie.', {}, { tous: -1, pnj: 'tue' }),
];
export function incidentDuD66(valeur) {
  return INCIDENTS.find(n => valeur >= n.de[0] && valeur <= n.de[1]) ?? null;
}
