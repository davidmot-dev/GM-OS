---
title: Nephilim Légende
date: 2026-12-17
tags: [cerveau, jeu]
---

# Nephilim Légende

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Nephilim-2.2.0.gmos-driver](../../../Export%20Dirvers/corriges/Nephilim-2.2.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Nephilim](../../User%20Guides/54-Jeu-Nephilim.md).
- **Le guide des joueurs** : [10-Jeu-Nephilim](../../Player%20Guides/10-Jeu-Nephilim.md).
- **La synthèse des pilotes**, section « Nephilim Légende » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/nephilim/` ; les livres et leur décalage : [livres.json](../../../docs/systems/nephilim/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/nephilim-vecus`.
- **La campagne de recette** : [2026-10-26-campagne-recette-nephilim.md](../../Planning/2026-10-26-campagne-recette-nephilim.md).

## Les dossiers de chantier

- [2026-10-17-chantier-nephilim.md](../../Planning/2026-10-17-chantier-nephilim.md)
- [2026-10-17-consigne-studio-nephilim.md](../../Planning/2026-10-17-consigne-studio-nephilim.md)
- [2026-10-17-nephilim-7-pages-livraison.md](../../Planning/2026-10-17-nephilim-7-pages-livraison.md)
- [2026-10-18-consigne-studio-nephilim-ka-dominant.md](../../Planning/2026-10-18-consigne-studio-nephilim-ka-dominant.md)
- [2026-10-23-consigne-studio-nephilim-finir.md](../../Planning/2026-10-23-consigne-studio-nephilim-finir.md)
- [2026-11-03-np-c2-c3-reprises-droits-variantes.md](../../Planning/2026-11-03-np-c2-c3-reprises-droits-variantes.md)
- [2026-11-20-video-explicative-nephilim.md](../../Planning/2026-11-20-video-explicative-nephilim.md)
- [2026-12-14-karic-sites-nephilim.md](../../Planning/2026-12-14-karic-sites-nephilim.md)

## Les essais de bout en bout

- [campagneDeRecetteNephilim.spec.ts](../../../e2e/campagneDeRecetteNephilim.spec.ts)
- [clipNephilim.spec.ts](../../../e2e/clipNephilim.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 140 · Fiche Nephilim — sept pages de personnage et Sciences occultes — 17/10/2026
- § 142 · Chantier Nephilim — Sciences occultes au jet, Vécus du livre, errata — 18/10/2026
- § 165 · Nephilim — finir le pilote (N1 à N9) — 23/10/2026
- § 183 · Campagnes de recette — Nephilim, les trois Sciences occultes — 26/10/2026
- § 204 · NP-C2 / NP-C3 — anciennes fiches, droits et variantes — 03/11/2026
- § 216 · Clip Playwright — mécanismes de Nephilim — 05/11/2026
- § 333 · Relecture du corpus de Nephilim contre le livre et l'errata (21 sur 21) — 08/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Le livre et l'errata font foi, pas le carnet.
- Corriger un pilote installé : export frais → scripts → Forge → réimport.
- Une saisie part vers la fiche HTML après « Sauvegarder » : David a cru à un défaut le 17/10.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Nephilim Légende"
    filters:
      and:
        - 'jeux.contains("Nephilim Légende")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[pilotes et jets](../Lecons/Pilotes-et-jets.md) · [lire un livre de jeu](../Lecons/Lire-un-livre-de-jeu.md)

Related: [Forge des systèmes](../Modules/Forge-des-systemes.md) · [Dice-OS](../Modules/Dice-OS.md) · [Modules du jeu](../Modules/Modules-du-jeu.md) · [tous les jeux](INDEX.md)
