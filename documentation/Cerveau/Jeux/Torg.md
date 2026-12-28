---
title: Torg Eternity
date: 2026-12-17
tags: [cerveau, jeu]
---

# Torg Eternity

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le sous-site Karic** : [nouvelle bannière et publication](../../Planning/2026-12-27-karic-sites-torg.md).

- **Le pilote**, dernier corrigé : [Torg-Eternity-2.1.0.gmos-driver](../../../Export%20Dirvers/corriges/Torg-Eternity-2.1.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Torg](../../User%20Guides/54-Jeu-Torg.md).
- **Le guide des joueurs** : [10-Jeu-Torg](../../Player%20Guides/10-Jeu-Torg.md).
- **La synthèse des pilotes**, section « Torg Eternity » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/torg/` ; les livres et leur décalage : [livres.json](../../../docs/systems/torg/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/torg`.
- **La campagne de recette** : [2026-11-08-campagne-recette-torg.md](../../Planning/2026-11-08-campagne-recette-torg.md).

## Les dossiers de chantier

- [2026-11-07-torg-ameliorations.md](../../Planning/2026-11-07-torg-ameliorations.md)

## Les essais de bout en bout

- [campagneDeRecetteTorg.spec.ts](../../../e2e/campagneDeRecetteTorg.spec.ts)
- [clipTorg.spec.ts](../../../e2e/clipTorg.spec.ts)
- [clockSuitLeCosm.spec.ts](../../../e2e/clockSuitLeCosm.spec.ts)
- [torgAmeliorations.spec.ts](../../../e2e/torgAmeliorations.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 231 · Torg Eternity — Atouts, échanges, Lois et Sbires — 07/11/2026
- § 232 · GM-OS Studio — fiche PJ Torg vierge — 07/11/2026
- § 234 · La fiche PJ de Torg reliée à GM-OS — 07/11/2026
- § 235 · Clip Torg et joueur tactile — 07/11/2026
- § 236 · Campagne de recette Torg — Les Balises de l’Aube — 08/11/2026
- § 274 · Degenesis prouvé, distributions de Torg, § 199 soldé — 24/11/2026
- § 324 · Relecture des corpus : Torg en entier, deux fiches de Blade Runner, une de COC — 06/12/2026
- § 332 · Clock-OS suit le Cosm en cours de Torg (livré) — 08/12/2026

- § 379 · Torg Eternity — bannière et proposition de sous-site — 27/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Deck-OS : rôles `action` et `destin` ; la carte d'Action se décrit une fois.
- Clock-OS suit le Cosm en cours ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 332).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Torg Eternity"
    filters:
      and:
        - 'jeux.contains("Torg Eternity")'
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
