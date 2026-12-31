---
title: "État et reprise Codex — campagne de recette Warhammer"
date: 2026-12-31
type: note-du-jour
jeux: ["Warhammer"]
modules: []
---

# État et reprise Codex — campagne de recette Warhammer

## Production

**Le Pont des quittances** : campagne originale de douze séances, douze ateliers hors fiction et 67 cas humains laissés NON TESTÉ. [Livraison, import et reproduction](2026-12-31-campagne-recette-warhammer.md) ; [registre § 388](2026-08-23-chantiers-gares.md#388--warhammer--campagne-de-recette--31122026). Les sources et les contrôles sont dans `outils/campagnes-de-recette/warhammer*` et `emballer-warhammer.mjs`.

Les contrôles ciblés ont produit **333 tests automatisés réussis**, un import Nexus en mémoire préservant les anciennes données fictives, des projections joueur caviardées et une remise en état locale préservant deux témoins. 43 images et deux WAV décodés hors ligne ; cinq planches examinées. Aucun essai Electron, réseau, Hub ou tablette physique revendiqué.

David demande ensuite **« commit & pousse »**. Le commit est limité aux sources de cette campagne et à leur documentation ; les exports, déplacements de références et la note principale du jour modifiés par l’autre session sont laissés à leur auteur. Les livrables et preuves restent dans `output/`, **hors Git**, conformément à la décision du 04/12/2026 dans `.gitignore`.

## Reprendre

Vérifier Warhammer 2.0.0, importer l’unique `.gmos` par **Ajouter**, ouvrir l’acte **ATELIERS DE RECETTE — hors fiction**, puis remplir le cahier. Pour reproduire sur une autre copie du dépôt, disposer du pilote exporté localement à `Export Dirvers/corriges/Warhammer-2.0.0.gmos-driver` ; il est également joint au ZIP de livraison, les exports étant hors du commit.

## Pièges à ne pas repayer

- Les Compétences portent leurs Augmentations. Les champs et leurs types viennent du gabarit réel ; les Blessures sont produites par `naissanceDansLeJeu`.
- **Nexus Remplacer réimporte toute la campagne** : restaurer seulement les champs d’essai, garder `TEMOIN_FICTION` et Force 38 d’Hedwig.
- Les 22 fichiers du corpus relevés portent `relu:false`. La consultation de sources ciblées ne certifie pas leur relecture intégrale.
- Les rapports sont liés à l’empreinte de l’archive. Après changement des contrôles, relancer `warhammer-controler.mjs` et le conditionnement ; après changement des médias, renouveler également la revue visuelle.
