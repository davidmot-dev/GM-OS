---
title: Delta Green
date: 2026-12-17
tags: [cerveau, jeu]
---

# Delta Green

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Delta-Green-2.3.0.gmos-driver](../../../Export%20Dirvers/corriges/Delta-Green-2.3.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Delta-Green](../../User%20Guides/54-Jeu-Delta-Green.md).
- **Le guide des joueurs** : [10-Jeu-Delta-Green](../../Player%20Guides/10-Jeu-Delta-Green.md).
- **La synthèse des pilotes**, section « Delta Green » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/delta-green/` ; les livres et leur décalage : [livres.json](../../../docs/systems/delta-green/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/delta-green`.
- **La campagne de recette** : [2026-11-12-campagne-recette-delta-green.md](../../Planning/2026-11-12-campagne-recette-delta-green.md).

## Les dossiers de chantier

- [Sous-site Delta Green — maquette et aperçu Cloudflare](../../Planning/2026-12-21-sous-site-delta-green.md) — registre §370.

- [2026-11-12-delta-green-index-et-sommaire.md](../../Planning/2026-11-12-delta-green-index-et-sommaire.md)
- [2026-11-12-delta-green-studio.md](../../Planning/2026-11-12-delta-green-studio.md)
- [2026-11-13-delta-green-ameliorations.md](../../Planning/2026-11-13-delta-green-ameliorations.md)
- [2026-11-18-delta-green-video-explicative.md](../../Planning/2026-11-18-delta-green-video-explicative.md)

## Les essais de bout en bout

- [perteSanDeltaGreen.spec.ts](../../../e2e/perteSanDeltaGreen.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 246 · Delta Green — préparation GM-OS Studio : index, thème, bannière, identité et fiche — 12/11/2026
- § 247 · Delta Green fini — pilote 2.0.0 : jet et critiques, 42 compétences, santé, fiche reliée — 12/11/2026
- § 248 · Delta Green — campagne de recette « Les dossiers de la pluie » — 12/11/2026
- § 249 · Delta Green — les cinq suites du pilote 2.1.0 — 13/11/2026
- § 275 · Delta Green finalisé — corpus relu 18/18, catalogue refait depuis le livre — 24/11/2026
- § 370 · Sous-site Delta Green — Cloudflare — 21/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- La perte de santé mentale a son essai ([e2e/perteSanDeltaGreen.spec.ts](../../../e2e/perteSanDeltaGreen.spec.ts)).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Delta Green"
    filters:
      and:
        - 'jeux.contains("Delta Green")'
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
