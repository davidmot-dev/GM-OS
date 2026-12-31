---
title: "Warhammer — Le Pont des quittances, campagne de recette"
date: 2026-12-31
type: chantier
jeux: ["Warhammer"]
modules: []
---

# Warhammer — Le Pont des quittances

David invoque **GM-OS Campagnes de test : Warhammer**. [Registre § 388](2026-08-23-chantiers-gares.md#388--warhammer--campagne-de-recette--31122026).

## Livraison et import

Une campagne originale complète, **Le Pont des quittances**, dans [l’unique .gmos](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/01-Warhammer-Le-Pont-des-quittances.gmos). [ZIP](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/Warhammer-Le-Pont-des-quittances-20261231.zip), [consignes d’import](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/LIRE-MOI.md), [guide du meneur](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/CAMPAGNE-DU-MENEUR.md), [galerie](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/GALERIE.html).

Vérifier le pilote **Warhammer 2.0.0**, `custom-1798673679997`, gabarit `tpl-1798673679998` ; le [pilote corrigé](../../Export%20Dirvers/corriges/Warhammer-2.0.0.gmos-driver) est joint comme dépendance séparée. Installer par la Forge si nécessaire ; importer ensuite la campagne dans Nexus par **Ajouter**. Les trois joueurs autorisés sont repris de `cthulhu-hack-joueurs.json`, sans anciens PJ, avatars ou secrets. Hedwig Keller, Oskar Veit et Lotte Brann sont des profils avancés aux valeurs choisies, non des créations novices certifiées.

Douze séances prévues, quatre actes narratifs, 36 scènes ; dix lieux, 26 indices, factions, PNJ motivés, rencontres évitables et quatre fins alternatives. Le double péage, les identités de débiteurs morts et les travaux de digue relient les arcs des trois héros. Les séances 4/5 et 9/10 sont réversibles ; les indices indispensables ont plusieurs voies d’accès. Les récompenses ne sont pas déjà distribuées.

## Ateliers et limites

Accès direct à **ATELIERS DE RECETTE — hors fiction** : douze scènes et trois PJ `[RECETTE]`, absents des scènes narratives. [67 cas](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/CAHIER-DE-RECETTE.md), [matrice sourcée](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/MATRICE-COUVERTURE.md), [résultats vierges](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/resultats.csv) et [états de référence](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/ETATS-DE-REFERENCE.md). Les Champs, types et Blessures viennent du gabarit réel et de `naissanceDansLeJeu`.

Aucun module compatible déclaré. Magie, foi, Corruption, maladies, progression et carrières gardent leurs procédures manuelles ; aucun bestiaire ni catalogue d’achat inventé. Les 22 fichiers du corpus relevés portent encore `relu:false` : cette livraison ne prétend pas certifier leur relecture intégrale.

La restauration concerne seulement les champs d’essai, jamais la campagne entière. Témoins : `TEMOIN_FICTION` dans S01.1, Force 38 d’Hedwig ; essai argent JET 5→4→5. **Nexus Remplacer n’est pas un reset d’atelier.**

## Vérifications

[Rapport lié à l’empreinte de l’archive](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/RAPPORT-DE-VERIFICATION.md) : **333 tests automatisés réussis**, zéro échec. Suites Warhammer ciblées et contrôles du lot ; import natif **en mémoire** ajoutant une campagne, anciens PJ et avatars conservés ; schéma de sauvegarde accepté. Projection joueur pure : secrets GM-05 et PNJ cachés retirés, seul indice révélé exposé. Restauration locale et témoins conservés après sérialisation en mémoire.

Vérificateur portable accepté (structure partielle) ; 43 images rendues, deux WAV synthétiques décodés, zéro débordement ; cinq planches examinées. Plans schématiques et cartouches typographiques, pas des portraits illustrés. Aucun audio musical ni voix ; aucune écoute humaine revendiquée.

**PRÉPARÉ.** Les 67 résultats humains restent **NON TESTÉ**. Import Electron, médias dans l’application, fiche reliée en situation, sauvegarde disque, Hub, réseau et tablettes physiques : **NON EXÉCUTÉS** dans ce chantier. Les preuves plus anciennes du pilote restent distinctes. Aucun `src/`, `electron/`, profil personnel, paquet ou service réseau modifié/lancé ; aucun Git d’écriture.

## Reproduire

Depuis la racine du dépôt, avec les dépendances existantes :

1. `node outils/campagnes-de-recette/warhammer.mjs --regenerer`
2. `node outils/campagnes-de-recette/warhammer-controler.mjs`
3. Examiner les cinq planches et renouveler `revue-visuelle.json` avec les empreintes correspondantes.
4. `node outils/campagnes-de-recette/emballer-warhammer.mjs`

Le conditionnement refuse les preuves d’une autre archive ou les sources modifiées. Le ZIP contient les sources de reproduction, la dépendance, les rapports et les consignes ; une seule campagne `.gmos`.
