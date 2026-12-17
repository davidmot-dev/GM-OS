---
title: Indices, favoris, tableau blanc et navigateur
date: 2026-12-17
tags: [cerveau, module]
---

# Indices, favoris, tableau blanc et navigateur

Les petits outils du plateau : indices à révéler, favoris, tableau blanc, navigateur et YouTube.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur.

## Les guides

- [🧭 Indices](../../User%20Guides/25-Indices.md)
- [Favorite-OS](../../User%20Guides/26-Favoris.md)
- [🎨 Whiteboard-OS](../../User%20Guides/27-Tableau-blanc.md)
- [🌐 Web-OS](../../User%20Guides/28-Navigateur-integre.md)

## Le code

- `src/modules/favorite`
- `src/modules/whiteboard`
- `src/modules/web`

## La documentation technique

- [Clues-OS_Technical_Doc.md](../../Technical%20Docs/Clues-OS_Technical_Doc.md)
- [Clues_System_Technical_Doc.md](../../Technical%20Docs/Clues_System_Technical_Doc.md)

## Les essais de bout en bout

- [favorisOs.spec.ts](../../../e2e/favorisOs.spec.ts)
- [whiteboardOs.spec.ts](../../../e2e/whiteboardOs.spec.ts)
- [webOs.spec.ts](../../../e2e/webOs.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 22 · ⭐ La vidéo entre dans Image-OS, et YouTube dans Web-OS (2026-09-05)
- § 70 · ⭐ Le générateur d'image sur les indices — et les trois pannes muettes qu'il a révélées (2026-09-16, nuit)
- § 78 · ⛔ « Whiteboard OS saccade un peu » — un magasin persisté écrit à CHAQUE set() (2026-09-17, nuit)
- § 153 · Indices non révélés et notes du meneur écrites par un joueur (S3, S4) — 22/10/2026

## Les pièges

- Le tableau blanc saccadait : un magasin persisté écrit à chaque `set()` ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 78).
- Les indices non révélés ne partent pas aux joueurs ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 153).
- Le générateur d'image sur les indices a révélé trois pannes muettes ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 70).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Indices, favoris, tableau blanc et navigateur"
    filters:
      and:
        - 'modules.contains("Outils-du-plateau")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[données et persistance](../Lecons/Donnees-et-persistance.md)

Related: [Image-OS — la régie visuelle](Image-OS.md) · [Map-OS — le plateau](Map-OS.md)
