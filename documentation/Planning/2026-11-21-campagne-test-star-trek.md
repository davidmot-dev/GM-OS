---
title: "Star Trek Adventures 2e — Les Voix de Nacre"
date: 2026-11-21
type: recette
jeux: ["Star Trek Adventures"]
modules: ["Voice-OS"]
---
# Star Trek Adventures 2e — Les Voix de Nacre

Livraison du 21/11/2026, à la demande de David avec **GM-OS Campagnes de test**, puis « continue ». **LOT PRÉPARÉ**, sans import dans la fenêtre Electron ni recette humaine. Aucune modification applicative, de pilote ou de données personnelles par cette livraison, aucun service réseau lancé, aucun Git d’écriture.

## Fichiers

- [ZIP complet](../../output/campagnes-tests/star-trek/Star-Trek-Les-Voix-de-Nacre-Campagne-de-test.zip), 2 736 136 octets, 91 fichiers et 90 empreintes internes vérifiées.
- [Guide d’import](../../output/campagnes-tests/star-trek/LIRE-MOI.md) et [unique campagne](../../output/campagnes-tests/star-trek/01-Star-Trek-Les-Voix-de-Nacre.gmos).
- [Rapport](../../output/campagnes-tests/star-trek/RAPPORT-DE-VERIFICATION.md), [limites](../../output/campagnes-tests/star-trek/ANOMALIES-CONNUES.md), [états de référence](../../output/campagnes-tests/star-trek/ETATS-DE-REFERENCE.md).
- Sources et contrôles `star-trek*` et `vitest-star-trek.config.mts` sous `outils/campagnes-de-recette/`, également joints avec les dépendances de reproduction et la fiche HTML/correspondance inchangées.

SHA-256 ZIP : `6e289bbb44ad92b9112ff8ce56d66288bcd8667f76df0ab344c19028b15ab05a`.

SHA-256 campagne : `1d7f519954d661b062f17a0d100d71df9f73c0c29e9554e1dfeb199af5bca21d`.

Pilote final utilisé : `Export Dirvers/Star Trek_driver_gmos_1794393318614.gmos-driver`, version 2.0.0, ID `custom-1787403136277`, gabarit `tpl-1787403136278` de 36 champs. SHA-256 : `2bad6225c15bc20e31402dfa62d3a185df224bcd88a9c40ea7ffe1a48f460e40`. La copie livrée est strictement identique au fichier présent lors de la vérification finale ; ses données/gabarit sont identiques à ceux incorporés dans la campagne.

## Campagne et ateliers

Fiction originale : secours à une navette, échos de capteurs trompeurs, réseau de Nacre qui apprend à répondre, autonomie des habitants et dialogue entre équipages. Douze séances prévues, quatre actes narratifs et 36 scènes, quatre fins cohérentes. Observatoire et Jardins se visitent dans les deux ordres ; chaque ordre possède une sortie vers le nœud. Informations redondantes, risques annoncés, aucune mort, arme, preuve de conscience ou réponse morale imposée par un jet.

Un seul `.gmos`, même ID pour histoire et acte **ATELIERS DE RECETTE — hors fiction**, dix ateliers autonomes. Trois héros nouveaux : Élia Marin, Nira Sol, Tomas Reyes. Trois profils JET/CORPS/PONT, réservés aux essais. Seul le relevé autorisé p-1 Thomas D., p-2 Marie C., p-3 Lucas R. est réutilisé ; aucun ancien PJ/portrait/avatar copié.

Douze PNJ/dossiers dont un opposant physique de recette, dix lieux, 26 indices, trois rencontres préparées et 43 médias : bannière existante, dix plans SVG schématiques sans échelle, 24 pièces narratives, six cartouches typographiques et deux pièces de recette. Aucun portrait illustré ou son supplémentaire annoncé. Les dossiers narratifs de PNJ ne sont pas des profils de combat complets ; leurs champs génériques ne sont pas des règles de PV Star Trek et ne donnent pas un corps à Accord.

**67 cas humains NON TESTÉ**, matrice, cahier et états. Tâches, spécialisation, complications, achats et réserves, assistance, Détermination, Stress/blessures, alternance, Réputation/progression, LCARS, vaisseaux, effort/conséquences/défis et portabilité. Corpus référencé : 19 fichiers, dont 4 marqués relus ; statuts exacts joints. Manuel et moteurs natifs complètent les sources ; aucune nouvelle relecture intégrale du PDF revendiquée.

## Deux modules préparés par leurs moteurs

- **LCARS 0.5.0 / données2** : quatre officiers préparés, sept consoles réparties ; sept cibles narratives visibles et sept cibles de recette cachées, rapports préparés MJ, aucun échange déjà résolu. Effets arrêtés, alerte normale, pas de diffuseur. Affecter n’ouvre pas les accès : séance active puis ouverture volontaire du MJ.
- **Opérations 1.0.0 / données1** : Méridienne, Sillage et Cible spatiale RECETTE ; trois tâches narratives et deux de recette, deux défis. Aucune brèche, aucun effort ou intervalle consommé. Objets créés par les vraies commandes puis validés. Aucun module Alien ni table Table-OS ajouté.

Les valeurs du magasin des réserves de table **ne voyagent pas dans cette archive**. Après import, préparer Impulsion0/Menace6 pour trois héros présents. Le départ brut du pilote est Menace2 et les six fiches peuvent faire annoncer12 à Nouveau scénario : lire la confirmation, annuler pendant les ateliers ou ajuster explicitement au nombre réellement présent. Les coûts des modules ne prélèvent pas automatiquement les réserves globales.

## Vérification

**145 contrôles ciblés réussis, zéro échec**, `--maxWorkers=4`, liés au SHA final. Manifeste et liens, médias, types des 36 champs plus suivi natif, santé blessures, budgets partiels56/16, fonctions de règles, tests natifs du panneau, ressources, LCARS, Opérations et sa vue de tablette. Aucun constat du contrôleur Forge.

Import Nexus réel **en mémoire** : une campagne ajoutée, campagnes/PJ/avatars témoins conservés, sauvegarde construite puis acceptée par `validateSession`. Le raccord des modules est distinct de `injectState` : le vrai `ServiceDesModules` importe séparément les instances avec stockage fictif en mémoire, conserve les autres campagnes et laisse les accès fermés. Aucun profil privé ou transport réseau utilisé.

Restauration de Détermination JET1→0→1 par `updateCharacter` puis sérialisation, TEMOIN_FICTION et Présence11 d’Élia conservés. Restauration d’une seule cible LCARS et retrait de sa publication avec historique conservé ; impact d’une tâche RECETTE puis retour de ses données en moteur, objets narratifs conservés. Ce dernier geste n’est pas un bouton de reset exposé dans le formulaire : pour répéter depuis0 en interface, créer une seule tâche RECETTE neuve et relever son ID. Pas de réinitialisation globale ni d’import JSON du suivi.

Correspondance HTML pure aller-retour et fusion du suivi. GM-05 : caviardage pur des marqueurs MJ/indices cachés, projections LCARS sans rapports préparés et vue adverse réduite dans Opérations ; pas d’audit global du transport. 43 médias rendus sous Edge hors ligne, onze planches relues par IA ; relecture éditoriale de l’histoire et des alternatives. ZIP rouvert indépendamment avec Python : CRC, 90 empreintes, unique campagne, 67 résultats humains vierges, pilote identique et deux instances embarquées.

Non exécutés : import/sauvegarde/rechargement dans Electron, HTML dans Electron, transport réel des jets/modules, Hub360/768/1180 et droits visibles, tablettes/appareils physiques, audio/voix, IA/TTS, matériel et partie humaine. Le lot est préparé, pas certifié joué ou sans bugs.

## Coexistence et reprise

Le registre `2026-08-23-chantiers-gares.md`, MediaBrowser/ModalProvider et plusieurs pilotes sont modifiés par un autre agent : laissés intacts. Le pilote Star Trek a évolué pendant le travail ; la dernière génération, les145contrôles, la copie livrée et la comparaison finale portent bien sur l’empreinte finale2bad6225… ci-dessus. Ne pas ramener les anciens pilotes sur leurs fichiers courants.

Le registre étant occupé, son écrivain intégrera cette note lors de la consolidation. Aucun pilote amélioré par cette livraison : ne pas ajouter de réalisation de pilote à la synthèse sur cette seule préparation. Fichiers non commités.
