/** Livre de base français p. 204–209. Pas de réserve privée ni de moteur de jet. */
export const COUT_CREATION = 2;
export const exiger = (v, m = 'Données de Transcendance invalides.') => { if (!v) throw new Error(m); };
export const copier = v => JSON.parse(JSON.stringify(v));
export const entier = (v, min = 0, max = 100000) => Number.isSafeInteger(v) && v >= min && v <= max;
export const idValide = v => typeof v === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(v) && !Object.hasOwn(Object.prototype, v) && v !== 'prototype';
export const texte = (v, max, vide = false) => typeof v === 'string' && v.length <= max && (vide || !!v.trim());
export const champs = (v, cles) => !!v && typeof v === 'object' && !Array.isArray(v)
    && [Object.prototype, null].includes(Object.getPrototypeOf(v)) && Object.keys(v).length === cles.length && cles.every(k => Object.hasOwn(v, k));
export const niveauExceptionnel = n => n === 6 || n === 7;
export const TALENTS = Object.freeze([
    ['culture', 'Culture', 'Érudition', 206, 'Connaissances inaccessibles, perception du vrai et du faux ; compréhension de la Gnose.'],
    ['bureau', 'Bureau', 'Érudition', 206, 'Localiser intuitivement une information, faire accepter un faux grossier, lire une carte à trous au toucher.'],
    ['recherche', 'Recherche', 'Érudition', 206, 'Percevoir les preuves et des visions brèves des événements passés.'],
    ['societe', 'Société', 'Érudition', 206, 'Pressentir un événement majeur du Bloc et trouver instinctivement les lieux et rencontres décisifs.'],
    ['survie', 'Survie', 'Technique', 206, 'Affinité avec la nature ; petites faveurs animales hors des centres-villes, sous arbitrage de la Loi (p. 234).'],
    ['artisanat', 'Artisanat', 'Technique', 206, 'Créer une Merveille au prochain intermède pour 2 Progression ; création unique si le niveau provient du Destin.'],
    ['ingenierie', 'Ingénierie', 'Technique', 206, 'Créer un Prodige au prochain intermède pour 2 Progression ; ajouter une fonction coûte aussi 2 (suite p. 207).'],
    ['artefact', 'Artefact', 'Technique', 207, 'Singularité de départ : 5 par séance ; dépenser 3 Singularité permet de réduire la Menace de 1.'],
    ['combat', 'Combat', 'Action', 207, 'Prouesses et manœuvres de combat surhumaines ; leur traduction reste à la Loi.'],
    ['deplacement', 'Déplacement', 'Action', 207, 'Vitesse et franchissement surhumains, murs et plafonds ; avec niveau permanent 6–7, deux actions annexes par tour.'],
    ['instinct', 'Instinct', 'Action', 208, 'Identifier la nature d’un danger et percevoir des détails au-delà de sa perception ordinaire.'],
    ['constitution', 'Constitution', 'Action', 208, 'Force surhumaine : porter des personnes ou soulever un cheval.'],
    ['fortune', 'Fortune', 'Statut', 208, 'Découvrir dans le Dédale un héritage extraordinaire ; mise en scène par la Loi.'],
    ['rang', 'Rang', 'Statut', 208, 'Autorité surnaturelle sur les créatures de Rang inférieur.'],
    ['contacts', 'Contacts', 'Statut', 208, 'Des fidèles se rassemblent ; récupération de 2 Faveurs au début de chaque scène.'],
    ['facade', 'Façade', 'Statut', 208, 'Le destin masque les traces du personnage, sauf action manifestement visible ou grossière.'],
    ['sensibilite', 'Sensibilité', 'Âme', 208, 'Voir la Noirceur, entendre des révélations et pressentir certains événements.'],
    ['folie', 'Folie', 'Âme', 208, 'À partir de 3 Trauma, bonus de 1 à tous les Domaines.'],
    ['tenebres', 'Ténèbres', 'Âme', 208, 'Traitement favorable des Autres étendu aux alliés à moins de 10 m ; obscurité renforcée à la Loi, portée lumineuse divisée par 2 et +1 Déplacement furtif possibles.'],
    ['extase', 'Extase', 'Âme', 208, 'Présence apaisante ou exaltante, sans accessoire nécessaire.'],
    ['tromperie', 'Tromperie', 'Social', 209, 'Coïncidences favorables aux mensonges et perceptions faussées chez les interlocuteurs.'],
    ['psychologie', 'Psychologie', 'Social', 209, 'Visions et compréhension extraordinaires de l’histoire, des intentions et des peurs d’un humain.'],
    ['charisme', 'Charisme', 'Social', 209, 'Emprise émotionnelle durable ; elle ne pousse pas à menacer immédiatement la vie du sujet ou de ses proches.'],
    ['conviction', 'Conviction', 'Social', 209, 'Les alliés qui embrassent la même mission gagnent +1 Conviction.'],
    ['apaisement', 'Apaisement', 'Vie', 209, 'Dépenser 1 Espoir pour guérir une Séquelle de Trauma.'],
    ['soins', 'Soins', 'Vie', 209, 'Compréhension surnaturelle du corps ; dépenser 1 Espoir pour guérir une Séquelle de Blessures.'],
    ['lumiere', 'Lumière', 'Vie', 209, 'Les Autres dans l’aura subissent 1 Blessure par round (portée de l’aura p. 248).'],
    ['ferveur', 'Ferveur', 'Vie', 209, 'Donner de l’espoir (p. 233) à toute distance, même sans moyen de communication.'],
].map(([id, nom, domaine, page, effet]) => Object.freeze({ id, nom, domaine, page, effet })));
export const EFFETS = Object.freeze([
    ['sceau', 'merveille', 'Sceau de Seuil', 206, 'Retarde l’ouverture de 1d10 minutes ; cas du Havre transfiguré renvoyé au supplément.'],
    ['objet', 'merveille', 'Objet légendaire', 206, '+1 au Talent approprié de l’utilisateur ; préciser outil, arme ou véhicule avec la Loi.'],
    ['oeuvre', 'merveille', 'Chef-d’œuvre', 206, '+1 Extase à un personnage vivant un moment de calme à proximité.'],
    ['agrement', 'merveille', 'Agrément de Cabale', 206, '+1 à un Atout déjà à 1 ou plus ; application manuelle sur la Cabale.'],
    ['temps', 'prodige', 'Accélération du temps', 207, '1 à 3 tours, rayon 3 m ; +1 Fiel par tour ; activation lors d’un tour complet en action.'],
    ['levitation', 'prodige', 'Lévitation', 207, 'Objet de moins de 100 kg, hauteur 10 m, durée 1 tour.'],
    ['matiere', 'prodige', 'Altération de Matière noire', 207, 'Altérer quelques cm² de Matière noire.'],
    ['electricite', 'prodige', 'Courant électrique', 207, 'Éclairs entre deux surfaces non conductrices : 4 Blessures pendant 1 tour.'],
    ['volatilisation', 'prodige', 'Volatilisation', 207, 'Sphère de 50 cm de diamètre ; exclut la Matière noire.'],
].map(([id, genre, nom, page, effet]) => Object.freeze({ id, genre, nom, page, effet })));
export function effetPour(id) { const e = EFFETS.find(e => e.id === id); exiger(e, 'Effet de création inconnu.'); return e; }
export function validerReflet(r) {
    exiger(champs(r, ['campagneId', 'personnageId', 'progression', 'artisanat', 'ingenierie']) && idValide(r.campagneId)
        && idValide(r.personnageId) && entier(r.progression) && entier(r.artisanat, -1, 7) && entier(r.ingenierie, -1, 7), 'Relire une fiche NOC avec sa Progression renseignée.');
}
export function empreinteReflet(r) { validerReflet(r); return JSON.stringify([r.campagneId, r.personnageId, r.progression, r.artisanat, r.ingenierie]); }
/** Le natif doit refaire ce calcul sur la fiche fraîche ; le reflet n’est qu’un aperçu MJ. */
export function apercuDepense(r) { validerReflet(r); exiger(r.progression >= COUT_CREATION, 'Progression insuffisante : 2 points requis.'); return { avant: r.progression, apres: r.progression - COUT_CREATION, cout: COUT_CREATION }; }
