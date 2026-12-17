---
title: La Forge de campagne
date: 2026-12-17
tags: [cerveau, module]
---

# La Forge de campagne

Tirer d'un livre de campagne ses actes, ses scènes et ses PNJ pour en faire une Trame.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur, en préparation.

## Les guides

- [🏗️ La Forge de campagne](../../User%20Guides/12-Forge-de-campagne.md)

## Le code

- `src/modules/forge/campagne`

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 81 · ⭐ Repartir de zéro sur un jeu ou une campagne — et la Forge qui enrichissait ce qu'on croyait effacé (2026-09-18)
- § 146 · Import qui ne se refermait plus, campagne forgée invisible — 22/10/2026

## Les pièges

- Le pilote appartient au **jeu**, jamais à la campagne : une règle propre à une aventure va en fiche sous `campaignPath`, que seul l'Oracle cite.
- On demande la colonne vertébrale d'abord, puis acte par acte : « énumère les quarante PNJ » ne tient dans aucune réponse.
- Un homonyme de campagne (à la casse près) s'annonce avant d'écrire. Éprouvée le 16/08 sur « Le secret de Milo » : 3 actes, 29 scènes, 43 PNJ.
- Une campagne forgée restait invisible et l'import ne se refermait plus ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 146).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "La Forge de campagne"
    filters:
      and:
        - 'modules.contains("Forge-de-campagne")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[IA, Oracle et Forge](../Lecons/IA-et-Oracle.md)

Related: [La Trame — actes et scènes](Trame.md) · [La Forge des systèmes et le corpus des règles](Forge-des-systemes.md) · [L'Oracle, Cortex-OS et l'IA](Oracle-et-IA.md)
