---
title: NPC-OS — les personnages
date: 2026-12-17
tags: [cerveau, module]
---

# NPC-OS — les personnages

Les PNJ et les PJ de la campagne, le générateur de PNJ en direct, le passage PNJ ↔ PJ.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur ; le roster des joueurs vient de là.

## Les guides

- [🎭 NPC-OS](../../User%20Guides/20-NPC-OS-les-personnages.md)
- [🎭 Générateur de portraits (IA)](../../User%20Guides/21-Generer-un-PNJ-en-direct.md)

## Le code

- `src/modules/npc`

## La documentation technique

- [NPC_Live_Generator_Technical_Doc.md](../../Technical%20Docs/NPC_Live_Generator_Technical_Doc.md)
- [AI_Persona_System_Technical_Doc.md](../../Technical%20Docs/AI_Persona_System_Technical_Doc.md)

## Les essais de bout en bout

- [npcOs.spec.ts](../../../e2e/npcOs.spec.ts)
- [transformationDuPersonnage.spec.ts](../../../e2e/transformationDuPersonnage.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 11 · La voix des PNJ, 2026-09-04
- § 132 · La description des PNJ d'une séance se lit — 10/10/2026
- § 265 · Le pilote de chaque personnage dans le roster des joueurs — 20/11/2026
- § 268 · Transformer un PNJ en personnage joueur, et l'inverse — 21/11/2026

## Les pièges

- Il y a deux écrans PNJ distincts ; les confondre est un piège qui se retend (axe N.3, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 2).
- Le pilote de chaque personnage se lit dans le roster des joueurs ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 265).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "NPC-OS — les personnages"
    filters:
      and:
        - 'modules.contains("NPC-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[interface et Stitch](../Lecons/Interface-et-Stitch.md)

Related: [Les fiches de personnage HTML](Fiches-de-personnage.md) · [Combat-OS](Combat-OS.md) · [L'Oracle, Cortex-OS et l'IA](Oracle-et-IA.md)
