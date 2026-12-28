---
title: Cthulhu Hack
date: 2026-12-17
tags: [cerveau, jeu]
---

# Cthulhu Hack

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Cthulhu-Hack-1.5.0.gmos-driver](../../../Export%20Dirvers/corriges/Cthulhu-Hack-1.5.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Cthulhu-Hack](../../User%20Guides/54-Jeu-Cthulhu-Hack.md).
- **Le guide des joueurs** : [10-Jeu-Cthulhu-Hack](../../Player%20Guides/10-Jeu-Cthulhu-Hack.md).
- **La synthèse des pilotes**, section « Cthulhu Hack » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/cthulhu hack/` ; les livres et leur décalage : [livres.json](../../../docs/systems/cthulhu%20hack/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/cthulhu-hack`.
- **La campagne de recette** : [2026-10-25-campagnes-de-recette.md](../../Planning/2026-10-25-campagnes-de-recette.md).

## Les dossiers de chantier

- [2026-10-23-cthulhu-hack-ameliorations.md](../../Planning/2026-10-23-cthulhu-hack-ameliorations.md)
- [2026-10-23-passation-cthulhu-hack.md](../../Planning/2026-10-23-passation-cthulhu-hack.md)
- [2026-12-14-karic-sites-cthulhu-hack.md](../../Planning/2026-12-14-karic-sites-cthulhu-hack.md)

## Les essais de bout en bout

- [campagneDeRecetteCthulhuHack.spec.ts](../../../e2e/campagneDeRecetteCthulhuHack.spec.ts)
- [clipCthulhuHack.spec.ts](../../../e2e/clipCthulhuHack.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 164 · Cthulhu Hack — blessures, armure, Fortune, durées et Pulp — 23/10/2026
- § 178 · Campagnes de recette — Cthulhu Hack — 25/10/2026
- § 226 · Clip Playwright — Cthulhu Hack — 06/11/2026
- § 335 · Relecture du corpus de Cthulhu Hack contre le livre (18 sur 18) — 09/12/2026
- § 337 · Les écarts des pilotes portés aux pilotes ; doublon de Cthulhu Hack ; *Gangs du Karst* — 09/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Sauvegarde et dé d'usure : le pilote était juste, le pupitre le lisait mal. Un d20 sous l'Attribut n'est pas une Sauvegarde.
- Un doublon dans le corpus ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 337).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Cthulhu Hack"
    filters:
      and:
        - 'jeux.contains("Cthulhu Hack")'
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
