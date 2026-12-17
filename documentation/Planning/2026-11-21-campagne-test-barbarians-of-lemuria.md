---
title: "Barbarians of Lemuria — Les Tambours du Soleil Creux"
date: 2026-11-21
type: recette
jeux: ["Barbarians of Lemuria"]
modules: []
---
# Barbarians of Lemuria — Les Tambours du Soleil Creux

Livraison du 21/11/2026, à la demande de David avec **GM-OS Campagnes de test**. Statut : **LOT PRÉPARÉ**, sans import dans la fenêtre Electron ni recette humaine. Aucun code applicatif ou pilote modifié, aucun service lancé et aucune commande Git d’écriture.

## Livraison

- [ZIP complet](../../output/campagnes-tests/barbarians-of-lemuria/BOL-Les-Tambours-du-Soleil-Creux-Campagne-de-test.zip), 4 439 375 octets, 89 fichiers et 88 empreintes internes vérifiées.
- [Guide d’import](../../output/campagnes-tests/barbarians-of-lemuria/LIRE-MOI.md) et [unique campagne](../../output/campagnes-tests/barbarians-of-lemuria/01-BOL-Les-Tambours-du-Soleil-Creux.gmos).
- [Rapport](../../output/campagnes-tests/barbarians-of-lemuria/RAPPORT-DE-VERIFICATION.md), [anomalie et limites](../../output/campagnes-tests/barbarians-of-lemuria/ANOMALIES-CONNUES.md), [états de référence](../../output/campagnes-tests/barbarians-of-lemuria/ETATS-DE-REFERENCE.md).
- Sources et contrôles : fichiers `bol*` et `vitest-bol.config.mts` sous `outils/campagnes-de-recette/`, également joints avec les dépendances de reproduction.

SHA-256 ZIP : `8932493fce077b4808b39625e3a8778d23af043cf829ddee4eda546ad1e08d66`.

SHA-256 campagne : `4b0547b72c688ca898625de459f93c2f98d6a2c64d51234655a25433111f27e9`.

Pilote utilisé : `Export Dirvers/Barbarian_driver_gmos_1794393394372.gmos-driver`, ID `custom-1793088577982`, version 2.0.0, corpus `barbarian`, gabarit `tpl-1793088577983` de 47 champs. SHA-256 : `1311bc4abb4130d26b67375fcb8b98bb00a56bfa1ecca611a791b258963207c0`. Même fiche et mêmes règles que `corriges/BOL_driver_gmos_2.0.0.gmos-driver` ; seules les clés catalogue/bestiaire sont ajoutées dans cet export plus récent. Copie strictement inchangée jointe ; aucun remplacement dans GM-OS.

## Campagne et couverture

Fiction originale Mythic française, douze séances prévues et quatre actes narratifs de 36 scènes : raid au port, faux mandat contre une capitaine, plaques de réglage recherchées par deux routes interchangeables, mercenaires trompés, évacuation des ouvriers et four solaire à neutraliser. Quatre fins ; négociation, infiltration ou combat, sans magie ou sacrifice obligatoires ni indice indispensable derrière un seul jet. La Trame permet arène puis observatoire ou l’inverse, avec sortie vers la jungle dans les deux cas.

Un seul ID de campagne et un seul `.gmos`. Cinquième acte **ATELIERS DE RECETTE — hors fiction**, huit ateliers autonomes. Trois héros nouveaux : Kharos, Ilyra, Nayem ; trois profils JET/CORPS/ARTS rattachés au seul relevé de joueurs autorisé (p-1 Thomas D., p-2 Marie C., p-3 Lucas R.). Aucun ancien PJ ou avatar recopié.

Quinze PNJ dont trois piétailles de recette, dix lieux, 26 indices, quatre rencontres et 43 médias embarqués : bannière existante, dix plans schématiques SVG sans échelle, 24 pièces narratives, six cartouches typographiques et deux pièces d’essai. Aucun portrait illustré ni son supplémentaire annoncé.

56 cas humains **NON TESTÉ**, matrice sourcée, cahier et états. Jets/carrières, bonus/malus, doubles, Héroïsme et refus, réaction, attaques et dégâts, Vitalité négative, secours/repos, cercles/coûts magiques, foi, alchimie, progression, portées, richesse narrative, HTML, import, tablette et secrets. Corps de règles issu du corpus relu existant (18 fichiers référencés) et du manuel ; aucune nouvelle relecture intégrale du PDF revendiquée. Fiche HTML et correspondance inchangées jointes. Aucun module indépendant BOL ni table Table-OS ajouté.

## Vérification et anomalie préservée

**67 contrôles Vitest ciblés : 66 réussis, 1 échec de conformité BOL-A01 conservé**, avec `--maxWorkers=4`. Le contrôleur natif avertit que les colonnes du bestiaire ne remplissent pas `vitalite`/`vitalite_max`, avec risque d’invocation à la santé par défaut. Le test continue d’exiger le raccordement et reste en échec ; il n’a pas été réécrit pour accepter ce défaut comme conformité. Le lanceur vérifie l’échec exact et son code Vitest1, et refuse tout autre résultat inattendu.

Le constat prouvé est l’avertissement natif ; une invocation réelle à l’écran n’a pas été exécutée. Cas humain BES-01 fourni. Les PNJ préparés dans la campagne passent par `naissanceDansLeJeu` et leur santé initiale est contrôlée : ce parcours est distinct de l’invocation depuis le bestiaire. Aucun correctif de pilote demandé ou réalisé.

Contrôles réussis : manifeste natif, structure partielle du plugin, liens/IDs, empreintes et collecte des médias, types des 47 champs, naissance/santé, budgets partiels des héros, composition et vecteurs des jets, tests natifs du panneau (dépenses, refus et relance), correspondance HTML pure et caviardage des seuls marqueurs fictifs MJ/indices cachés. GM-05 est revérifié dans ce dernier périmètre, sans certifier le transport réseau.

Import Nexus réel **en mémoire** : une campagne ajoutée, anciens PJ/avatars/campagne fictifs conservés. Sauvegarde construite puis acceptée par `validateSession`. Restauration locale de l’Héroïsme JET5→4→5 et sérialisation avec TEMOIN_FICTION et Vigueur3 de Kharos conservés ; Vitalité−2 de CORPS conservée dans le magasin puis restaurée. Aucun rechargement Electron démontré.

43 médias décodés/rendus sous Edge hors ligne ; onze planches relues par IA, sans débordement constaté. Relecture éditoriale de l’intrigue et des alternatives. ZIP rouvert indépendamment avec Python : CRC, 88 empreintes, unique campagne, 56 lignes humaines sans résultat/préuve prérempli, pilote strictement identique et rapport conservant l’unique échec.

## Reprise

Dans une instance jetable autorisée : import Electron, sauvegarde/rechargement, fiche HTML, invocation BES-01, jauges négatives et droits visibles ; Hub360/768/1180 et réception MJ ; appareils, réseau et recette humaine. Tout cela reste **NON EXÉCUTÉ**, de même que partie, matériel et IA/TTS.

Restaurer seulement les champs/réglages du profil synthétique utilisé. La réserve de Pouvoir ne distingue pas les dettes de récupération par cercle ; foi, projets et vilenie se tiennent manuellement. Aucun reset JSON ni Nexus Remplacer présenté comme restauration partielle. Les héros restent aux valeurs choisies, sans certification complète de création novice.

Le registre `2026-08-23-chantiers-gares.md` est déjà modifié par un autre agent et reste intact : son écrivain intégrera cette note lors de la consolidation. Les changements Alien/MediaBrowser/ModalProvider restent hors périmètre. Aucun pilote amélioré dans cette livraison : ne pas annoncer BOL-A01 corrigé dans la synthèse des pilotes. Fichiers non commités.
