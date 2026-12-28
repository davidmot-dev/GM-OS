---
title: Arkeos Adventures
date: 2026-12-17
tags: [cerveau, jeu]
---

# Arkeos Adventures

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Arkeos-2.1.0.gmos-driver](../../../Export%20Dirvers/corriges/Arkeos-2.1.0.gmos-driver) (à réimporter par la Forge). Le 2.0.0 est conservé pour la première recette historique.
- **La campagne de recette** (Codex) : [La Boussole des marées — révision 2.1.0](../../Planning/2026-12-18-recette-arkeos-210.md), [première livraison 2.0.0](../../Planning/2026-12-18-campagne-recette-arkeos.md).
- **La vidéo explicative** : [Miser et affronter — livraison et reprise](../../Planning/2026-12-18-video-arkeos-preparation.md), MP4 17 min 41 s, six chapitres ; visionnage humain continu restant à faire.
- **Le manuel du meneur** : [54-Jeu-Arkeos](../../User%20Guides/54-Jeu-Arkeos.md).
- **Le guide des joueurs** : [10-Jeu-Arkeos](../../Player%20Guides/10-Jeu-Arkeos.md).
- **La synthèse des pilotes**, section « Arkeos Adventures » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/arkeos/` ; les livres et leur décalage : [livres.json](../../../docs/systems/arkeos/livres.json).
- **La fiche de héros HTML** : `docs/fiches/Arkeos/`, et sa [correspondance](../../../docs/systems/arkeos/fiche/correspondance.json).
- **Les outils** du pilote et de la fiche : `outils/arkeos` ; la livraison de GM-OS Studio : `output/gmos-studio/arkeos-adventure/`.

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 359 · Le corpus d'Arkeos relu contre le livre — 17/12/2026
- § 360 · Arkeos Adventures fini — pilote 2.0.0, moteur de fiches 35 — 17/12/2026
- § 361 · Arkeos 2.1.0 — « Affronter » dans Combat-OS, l'Archétype qui pose les Traits, le Souvenir qui prend son point d'Intrigue, « Miser » — 18/12/2026
- § 362 · La recette d'Arkeos refaite pour le pilote 2.1.0 — 18/12/2026
- § 363 · Vidéo Arkeos : miser et affronter — 18/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- **Aucun dé pour agir** : le pilote forgé avait inventé un dé à une face et comptait le Danger en réussites, et chaque jet échouait. Le jet passe par `jet.arkeos` ; `controlerLePilote` refuse désormais un dé à moins de deux faces.
- **Le Meneur ne lance jamais** : dans Combat-OS, l'adversaire est un niveau de Danger porté par sa jauge, et « Affronter » fait miser le héros qu'il vise (`AffrontementDArkeos`). Pas de jet d'adversaire.
- L'Audace d'un héros lié se lit sur sa **fiche** (elle fait foi), pas sur ses points de vie : un PJ créé sans santé affiche 0/0 et son Audace vaut pourtant 12.
- Le livre imprime « 2-4 » pour la Fortune Neutre : c'est une coquille, lire 3-4 (p. 46).
- Le livre porte un filigrane personnel sur chaque page : n'en rien recopier.
- PDF = imprimée + 1.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes d'Arkeos Adventures"
    filters:
      and:
        - 'jeux.contains("Arkeos Adventures")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[pilotes et jets](../Lecons/Pilotes-et-jets.md) · [lire un livre de jeu](../Lecons/Lire-un-livre-de-jeu.md)

Related: [Forge des systèmes](../Modules/Forge-des-systemes.md) · [Dice-OS](../Modules/Dice-OS.md) · [Combat-OS](../Modules/Combat-OS.md) · [Modules du jeu](../Modules/Modules-du-jeu.md) · [tous les jeux](INDEX.md)
