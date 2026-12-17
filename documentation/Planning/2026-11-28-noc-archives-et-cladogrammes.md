---
title: "NOC-M3 — Archives et cladogrammes — 28/11/2026"
date: 2026-11-28
type: chantier
jeux: ["NOC"]
modules: []
---
# NOC-M3 — Archives et cladogrammes — 28/11/2026

> **04/12/2026 — NOC-M1, NOC-M2, NOC-M3 et NOC-M4 testés et validés par David**, sur sa déclaration : « marque NOC-M1, NOC-M2, NOC-M3, NOC-M4 comme testé et commit l’ensemble ». Validation globale des modules livrés ; aucun relevé détaillé de gestes supplémentaire ni validation des 62 cas de recette n’est déduit de cette déclaration.
> Les états « à essayer » ci-dessous décrivent la livraison historique de novembre, avant cette validation.

> David : « commit et commence le module 3 ».
> M1/M2 commités dans **837710a5**, sans push ; changements Traveller laissés hors index.
> État : livré le 28/11, à essayer dans GM-OS par David — registre § 292 ; pilote 2.3.0.

## Le quoi

La Loi prépare des dossiers de Citadelle, rapports et images de cladogrammes. Elle choisit
exactement quelle pièce et quelle version transmettre à chaque Héros. Le joueur ne reçoit
que les pièces révélées à son personnage, dans une présentation papier NOC. La Loi garde
ses notes, les autres pièces et l’historique des transmissions.

### Sources réellement lues

Livre de base français `3938_noc01_ldb_light-ylomzz.pdf`, lu dans la copie locale existante
sur OneDrive, sans recopier le PDF. Lecture directe avec `pdfjs-dist`, dédoublonnage par texte
et position : imprimées **118, 161, 162, 164, 214** = PDF **120, 163, 164, 166, 216**.
Les rendus des p. 162 et 164 sont contrôlés en image (`tmp/noc-archives-lecture/`).

- p. 118 : mécanographie, cartes perforées, stockage et dispositifs d’archivage/contrôle.
- p. 161–162 : interrogation, suggestion et conditionnement, supports géométriques,
  identification, activation de relais dormants ; description fictionnelle.
- p. 164 : recherche cladographique empirique, fondements incertains.
- p. 214 : conditionnement particulier des agents de PoliSec face aux signes des Veneurs.

Ces passages ne donnent pas un barème générique d’exposition ou un jet de décodage à
automatiser. Le module présente des documents de jeu ; il ne prétend pas qu’un tracé arbitraire
a un effet de règle. `les-cladogrammes.md` reste `relu: false` : le corpus entier n’est pas certifié.

### Parcours

1. **Préparer un dossier privé.** Créer une cote, un titre, un classement et une note de la Loi.
   Ajouter des pièces : document ou cladogramme, titre, référence, texte, légende et image facultative.
   Rien n’est envoyé aux joueurs à l’enregistrement.
2. **Choisir un média.** Joindre un PNG/JPEG/WebP local, au plus 4 Mo. L’image est conservée
   dans la sauvegarde privée du module, pas publiée dans la médiathèque commune.
3. **Révéler une pièce.** Choisir des personnages réels de la campagne, relire l’aperçu joueur,
   puis transmettre la version enregistrée. La version attendue est vérifiée par le moteur.
4. **Corriger sans fuite.** Modifier une pièce crée une nouvelle version privée. Les documents
   déjà transmis restent figés. La nouvelle version doit être révélée explicitement ; les
   précédentes peuvent être retirées pour les destinataires choisis.
5. **Retirer l’accès.** Retirer une transmission à certains destinataires. La prochaine projection
   et les nouvelles requêtes d’image n’y donnent plus accès. Une image déjà vue ne peut être
   effacée de la mémoire d’un joueur. Archiver un dossier retire toutes ses transmissions mais
   conserve pièces et historique ; le rouvrir ne révèle rien automatiquement.
6. **Consulter côté joueur.** Ouvrir le module autorisé par la Loi, sélectionner un document
   reçu, lire son texte et sa pièce jointe. Aucun brouillon, titre de pièce cachée, note de la Loi,
   destinataire tiers ou journal privé ne traverse dans les données du joueur.

### Critères d’acceptation

- C1 · Dossiers privés identifiés, cote/titre/classement/notes, recherche et archivage réversible
  sans suppression des pièces — moteur/UI.
- C2 · Pièces document/cladogramme versionnées, texte, légende, référence et image facultative ;
  pas de publication implicite en enregistrant — moteur/UI.
- C3 · Seule la Loi commande ; destinataires pris dans la campagne ; une liste vide, doublonnée
  ou forgée est refusée — moteur/hôte.
- C4 · Révélation d’une version enregistrée, refus d’un aperçu obsolète et d’un identifiant déjà
  utilisé ; une modification privée ne change pas les transmissions précédentes — moteur/UI.
- C5 · Projection PJ en liste blanche, uniquement ses pièces actives, aucune note privée ni
  donnée des autres destinataires/dossiers ; version figée — moteur/hôte.
- C6 · Images PNG/JPEG/WebP, 4 Mo maximum ; data URL canonique, pas de chemin local, HTML,
  SVG exécutable ou URL distante ; limite totale de préparation explicite — validation/UI.
- C7 · Images transportées par les médias privés existants des modules ; accès réévalué depuis
  la vue filtrée, refus pour un autre Héros, après retrait, archivage ou fermeture d’accès — hôte.
- C8 · Médias normalisés dans la sauvegarde, sans multiplier les octets à chaque révélation ;
  une nouvelle image ne remplace pas une image déjà publiée — moteur/migration.
- C9 · Retrait ciblé et archivage conservent l’historique, rouvrir ne republie pas ; deux versions
  déjà révélées restent distinguables tant que la Loi ne retire pas l’ancienne — moteur/UI.
- C10 · Sauvegarde/export/import emportent dossiers, versions, publications et images ; panne
  disque ne publie rien ; accès de l’hôte fermés au redémarrage — service/archives.
- C11 · Lecture de fichier annulée lors d’un changement de pièce/démontage ; une réponse tardive
  ne remplace pas une autre image ; erreur visible et saisie gardée — composants.
- C12 · Pupitre et papier joueur reprennent SVG/palette/fonts NOC, 44 px, quatre largeurs sans
  débordement ; aucune animation ou exposition chronométrée de cladogramme — captures/David.
- C13 · Pilote **2.3.0** ajoute M3 et conserve M1/M2, fiche, identifiants et règles — contrôle natif/ZIP.
- C14 · Manuel, registre et synthèse distinguent réalisé, recette automatique et essai réel de David
  — relecture documentaire.

### Hors champ

Jet de cryptographie inventé, minuterie d’exposition, calcul de Trauma/conditionnement,
modification des fiches, déclenchement automatique d’un relais dormant, génération d’images,
audio/vidéo, PDF interactif, annotation collaborative et recherche dans le corpus de l’Oracle.
Pas de nouveau service réseau. Aucun texte de dossier n’est envoyé automatiquement à une IA.

### Ce que David garde

Dossiers, pièces, versions transmises, destinataires et retraits, notes et images dans la
sauvegarde privée des modules, portée par l’archive de campagne existante. Pas de fichier
référencé uniquement par son chemin Windows et pas de dépendance à un cache navigateur.

## Décisions et propositions d’implémentation

- 28/11 — « commit et commence le module 3 » : M1/M2 commités, démarrage du lot Archives/
  cladogrammes de la feuille de route. Aucun push demandé.
- Identité NOC déjà choisie pour M1/M2, conservée. Chaque nouveau dessin est montré avant son UI.
- 28/11 — David : « Préférer un document plus large avec le registre repliable », puis devant
  la variante concrète : « Oui, retenir ce document large ». Registre fermé par défaut, document
  central large, commandes contextuelles à droite ; édition dans ce même espace.
- Proposition : une révélation est une copie figée du contenu public, séparée du brouillon.
  Notes privées exclues dès la construction de cette copie, puis à nouveau dans la projection PJ.
- Proposition : conservation des anciennes versions transmises ; retrait ciblé explicite.
  Archiver retire les accès du dossier et conserve les documents ; rouvrir ne restaure pas les accès.
- Proposition : PJ en lecture seule. Pas d’« exposition réussie » ou de « conditionnement appliqué »
  présenté comme un résultat chiffré. La Loi décrit les conséquences fictionnelles.
- GM-OS fermé confirmé pour M2 ; aucun nouvel essai/ouverture annoncé depuis. Cette confirmation
  reste applicable jusqu’au prochain essai de David, selon la passation § 4.

## Le comment — code lu avant le plan

### Réutilisation et fichiers

- `outils/noc/archives/` : règles de validation et moteur pur, types, essais Node,
  manifeste `noc-archives-cladogrammes`, sans accès disque ni horloge.
- `electron/modulesDuJeu/registre.ts`, catalogue et vues du registre : référence native explicite,
  `mediasPrives: true`. Service existant écrit avant publication ; commandes réservées à la Loi.
- `electron/modulesDuJeu/medias.ts` : DTO `{type, nom, source}` ; transport par jeton d’appareil,
  cache dérivé, accès relu via `ServiceDesModules.mediaPour`. `SyncServer.traiterMediaPrive`
  revérifie les droits après les accès disque. **Aucune nouvelle route**.
- Vues dans `src/modules/modulesDuJeu/archivesNoc/`, CSS dans `outils/noc/archives/`.
  Sélecteur local d’image et lecteur privé reprenant le protocole de LCARS, avec style NOC.
  Ne pas employer le lecteur LCARS sans son contexte : les ressources privées y viennent d’un Provider.
- Réutiliser les SVG `docs/systems/noc/theme/ornements/` et les matières de M1/M2.
- Script de pilote suivant depuis **NOC-2.2.0**, cible `Export Dirvers/corriges/NOC-2.3.0.gmos-driver` ;
  seuls version et référence M3 changent. Captures locales des vrais composants, sans serveur.

### Données : qui lit, qui écrit

Un seul écrivain : moteur du service. L’UI conserve seulement sa saisie non envoyée et son
aperçu. Dossier et pièce portent une révision attendue afin de refuser l’écrasement d’une saisie
ancienne. Les publications sont figées ; leurs listes d’accès peuvent être réduites explicitement.

Les médias sont normalisés dans une collection immuable, référencée par les pièces et leurs
publications. Les vues résolvent les médias autorisés en DTO ; le serveur les remplace par une
route privée. Des octets réutilisés ne sont pas recopiés pour chaque joueur ou publication.
L’état est borné à 24 Mio sérialisés, sous la limite globale de 32 Mio du service ; une écriture
trop grande est refusée sans perte. Les limites sont techniques, pas des règles de NOC.

### Risques GM-OS

- [x] Hub/PJ en consultation, pas d’écriture des magasins du poste ; pas de modification de fiche.
- [x] Pas de lecture `userData` à l’import d’un module ; cache média existant invoqué à la requête.
- [x] Reconnexion : données persistées par l’hôte ; aucun document disponible sans accès du module.
- [x] Médias privés protégés après retrait ; pas d’URL contenant un jeton ni de publication commune.
- [x] Pas de nouveau port, installation ou serveur ; textes français et régime de quatre largeurs.
- [x] Lecture asynchrone annulable, URL blob libérée, aucune image distante arbitraire.
- [x] Pas de surcouche nouvelle : aperçu intégré au pupitre, Échap reste au cadre existant.
- [x] Les documents partagés contiennent encore les changements Traveller non commités ; les
  ajouts NOC restent circonscrits. Disponibilité déjà confirmée par David, changements préservés.

### Prompt Stitch

Même projet privé NOC, `14331078089283800009`. Pupitre Archives/cladogrammes en trois zones :
registre de dossiers/pièces à gauche, pièce enregistrée et notes privées au centre, aperçu exact
du document joueur et destinataires à droite. Feuille grise ivoire, noir, rose cendré, cuivre,
Oswald/Crimson Pro et ornements géométriques du thème. Exemple fictif : dossier « Citadelle —
registre 14 », pièce « Avis de transfert » v2, Ilya retenu, Mara non retenue ; une pièce cladogramme
privée dans la liste. Boutons enregistrer / révéler la version / retirer ciblé / archiver ; aucune
commande de Trauma, Faveurs, décodage, minuterie ou prétendu effet psychologique réel.

La première maquette à trois colonnes égales n’est pas retenue. [Variante document large choisie](2026-11-28-noc-archives/document-large-stitch.png),
écran `6a2d1c2487914b1382235e56c7f281cb` ; le registre montré ouvert y sera fermé par défaut.
Pas de tampons d’authenticité, d’« archive officielle », de faux décret, de « République du Bloc »
ou de conséquence de Traque inventés par Stitch dans l’interface.

## Tâches

- [x] T1 · Lire le livre et le contrat existant des médias privés — C6/C7 ; pages 118/161/162/164/214,
  rendus 162/164 inspectés, service/transport/LCARS lus.
- [x] T2 · Faire choisir la maquette concrète — C12 ; variante document large retenue par David avant le code UI.
- [x] T3 · Moteur pur, versions et projections ciblées — C1–C6/C8/C9 ; 15 Node réussis, limite totale comprise, aucune donnée de David.
- [x] T4 · Hôte et médias privés, persistance/refus/retrait — C3/C5/C7/C10 ; 17 Vitest réussis (8 M3 et 9 médias partagés), GM-OS fermé confirmé.
- [x] T5 · Pupitre, document PJ, lecture fichier et média privé — C1/C2/C4/C9/C11/C12 ; 14 Vitest
  UI/médias réussis, seize captures hors ligne des vrais composants, identité NOC ; puis essai David.
- [x] T6 · Pilote 2.3.0 conservant M1/M2 — C13 ; zéro constat, comparaison exacte des ZIP hors version/référence M3.
- [x] T7 · Types, lint global sans erreur, build et captures aux quatre largeurs — C6/C7/C10–C13 ;
  réussis. Import Electron, vraie sauvegarde et Hub réseau séparés, à essayer par David.
- [x] T8 · Manuel 53/54, registre § 292, synthèse, preuves et notice de recette livrés — C14 ;
  essai réel de David explicitement restant, pas annoncé comme réussi.

## Analyse

Quatorze critères, huit tâches, couverture complète prévue. Aucun arbitrage chiffré de jeu à
inventer. Le risque principal est la fuite d’une correction privée par une publication vivante :
les versions figées et les droits par pièce la préviennent. Les médias ont déjà un transport
adapté ; créer une médiathèque partagée ou une nouvelle route ne serait pas justifié.
Le dessin spécifique de M3 est choisi avant son interface.

## Livraison et vérifications

- **450 essais distincts réussis** : 15 Node et 435 Vitest, aucun ignoré ; dédupliqués avec le
  dernier contrôle du manuel. Le lot inclut modules et hôte communs, médias privés, versions,
  composants, extraction native des données d’archive et conservation des images au clonage.
- `npx.cmd tsc -b`, lint global sans erreur (162 avertissements hors M3), construction Vite poste/
  Electron réussis. Codes de sortie, journaux, rapports et empreintes dans `output/modules-noc/archives/`.
- Quatre parcours Edge hors ligne complets, 1440/1180/768/360 : seize captures, image de recette
  1800 × 1000 réellement lue par le sélecteur local et redimensionnée sans débordement, registre
  fermé/déplié, révélation v2 à Ilya, correction privée v3, Mara sans document, retour à v1 après
  retrait de v2. Zéro erreur JS, cibles 44 px, six SVG d’ornement sur le document joueur.
  Planche de contrôle et vue 360 px inspectées ; polices de repli hors application si nécessaire.
- [NOC-2.3.0.gmos-driver à réimporter avec Remplacer](../../Export%20Dirvers/corriges/NOC-2.3.0.gmos-driver),
  SHA-256 `02d1a7e82acca4744d9cf022b7b8af3d46c040d66d48d203e00a3316e4d4b716`.
  Fiche/identifiants et M1/M2 inchangés ; seuls version et ajout de la référence M3 changent.
- [Notice et recette](../../output/modules-noc/archives/LIRE-MOI.md). **À essayer par David :**
  import Electron, vraie sauvegarde, redémarrage, export/import `.gmos`, vrai Hub et appareils.
  Le service/restauration et le pont d’archive sont testés en mémoire ; le cache média existant
  est testé dans un dossier temporaire, sans profil personnel. Aucun réseau réel lancé.
- M1/M2 commités dans **837710a5**, à la demande de David. **M3 non commité**, aucun push.
