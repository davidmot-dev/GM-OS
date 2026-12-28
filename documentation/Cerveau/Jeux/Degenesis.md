---
title: Degenesis
date: 2026-12-17
tags: [cerveau, jeu]
---

# Degenesis

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Degenesis-2.4.0.gmos-driver](../../../Export%20Dirvers/corriges/Degenesis-2.4.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Degenesis](../../User%20Guides/54-Jeu-Degenesis.md).
- **Le guide des joueurs** : [10-Jeu-Degenesis](../../Player%20Guides/10-Jeu-Degenesis.md).
- **La synthèse des pilotes**, section « Degenesis » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/degenesis/` ; les livres et leur décalage : [livres.json](../../../docs/systems/degenesis/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/degenesis`.
- **La campagne de recette** : [2026-10-30-campagne-recette-degenesis.md](../../Planning/2026-10-30-campagne-recette-degenesis.md).

## Les essais de bout en bout

- [campagneDeRecetteDegenesis.spec.ts](../../../e2e/campagneDeRecetteDegenesis.spec.ts)
- [clipDegenesis.spec.ts](../../../e2e/clipDegenesis.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 188 · Degenesis fini — pilote 2.0.0, réserve de d6 et déclencheurs, deux pistes de santé — 30/10/2026
- § 189 · Campagnes de recette Degenesis — 30/10/2026
- § 199 · Analyse des améliorations RuneQuest, Degenesis, COC et Shadowrun — 01/11/2026
- § 207 · Degenesis DEG-A1 et DEG-A2 — le round, la défense et les dégâts nets — 03/11/2026
- § 208 · Degenesis DEG-A3 et DEG-A4 — les maxima et les jets liés — 04/11/2026
- § 209 · Degenesis DEG-A5 et DEG-A6 — Sporulation, Brûlure et adversaires sans fiche — 04/11/2026
- § 225 · Clip Playwright — Degenesis — 06/11/2026
- § 274 · Degenesis prouvé, distributions de Torg, § 199 soldé — 24/11/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Le pilote forgé ne lançait aucun dé (attribut + compétence pris pour un seuil par dé).
- Le livre est sur le NAS, chemin accentué : le copier d'abord par PowerShell. Page PDF = imprimée + 1.
- Une règle `selonLeJeu` n'écrit pas la santé principale : elle était comptée deux fois. Corpus en LF.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Degenesis"
    filters:
      and:
        - 'jeux.contains("Degenesis")'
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
