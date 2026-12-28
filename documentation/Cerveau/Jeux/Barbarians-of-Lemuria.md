---
title: Barbarians of Lemuria
date: 2026-12-17
tags: [cerveau, jeu]
---

# Barbarians of Lemuria

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Barbarians-of-Lemuria-2.1.0.gmos-driver](../../../Export%20Dirvers/corriges/Barbarians-of-Lemuria-2.1.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Barbarians-of-Lemuria](../../User%20Guides/54-Jeu-Barbarians-of-Lemuria.md).
- **Le guide des joueurs** : [10-Jeu-Barbarians-of-Lemuria](../../Player%20Guides/10-Jeu-Barbarians-of-Lemuria.md).
- **La synthèse des pilotes**, section « Barbarians of Lemuria » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/barbarian/` ; les livres et leur décalage : [livres.json](../../../docs/systems/barbarian/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/barbarian`.

## Les dossiers de chantier

- [2026-11-21-campagne-test-barbarians-of-lemuria.md](../../Planning/2026-11-21-campagne-test-barbarians-of-lemuria.md)

## Les essais de bout en bout

- [clipBol.spec.ts](../../../e2e/clipBol.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 184 · Barbarians of Lemuria fini — pilote 2.0.0, moteur de fiches 19 — 27/10/2026
- § 229 · Clip Playwright — Barbarians of Lemuria et joueur tactile — 06/11/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Le pilote forgé « seuil + réserve » sur un jeu à **somme** réussissait tout ; le jet passe par `jet.barbarians`.
- Le livre est sur OneDrive ; page PDF = imprimée + 2.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Barbarians of Lemuria"
    filters:
      and:
        - 'jeux.contains("Barbarians of Lemuria")'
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
