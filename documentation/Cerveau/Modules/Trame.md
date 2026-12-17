---
title: La Trame — actes et scènes
date: 2026-12-17
tags: [cerveau, module]
---

# La Trame — actes et scènes

Le plan de la campagne : actes, scènes, passages, liens entre scènes, et son graphe.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur, en préparation et en séance.

## Les guides

- [🎭 La Trame narrative](../../User%20Guides/11-Trame-actes-et-scenes.md)

## Le code

- `src/modules/session/components/trame`

## Les essais de bout en bout

- [grapheDeLaTrame.spec.ts](../../../e2e/grapheDeLaTrame.spec.ts)
- [organisationDeLaTrame.spec.ts](../../../e2e/organisationDeLaTrame.spec.ts)
- [cartesDeTrame.spec.ts](../../../e2e/cartesDeTrame.spec.ts)
- [curerLaTrame.spec.ts](../../../e2e/curerLaTrame.spec.ts)
- [formesDeTrame.spec.ts](../../../e2e/formesDeTrame.spec.ts)
- [editionAvanceeDesLiensDeTrame.spec.ts](../../../e2e/editionAvanceeDesLiensDeTrame.spec.ts)
- [priseDesJonctionsDeTrame.spec.ts](../../../e2e/priseDesJonctionsDeTrame.spec.ts)
- [selectionMultipleDeTrame.spec.ts](../../../e2e/selectionMultipleDeTrame.spec.ts)
- [stylesDesLiensDeTrame.spec.ts](../../../e2e/stylesDesLiensDeTrame.spec.ts)
- [referenceTrameG0.spec.ts](../../../e2e/referenceTrameG0.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 45 · ⭐ La trame écrit au journal, et le filet retrouve sa prise (2026-09-12)
- § 100 · ⭐ Le rang d'une scène dans l'intrigue — principale, secondaire, optionnelle (2026-09-22)
- § 101 · ⭐ Le graphe de la trame — *une liste montre ce qui est, un graphe montre ce qui manque* (2026-09-22)
- § 102 · ⭐ Modifier la trame depuis le graphe — une seconde porte, jamais un second écrivain (2026-09-22)
- § 103 · ⭐ « Cette scène mène à celle-là » — et la normalisation qui empêchait d'écrire (2026-09-22)
- § 120 · ⭐⭐ Ranger le graphe de la trame — cinq essais, une chronologie qui se pose (2026-09-25)
- § 124 · Le graphe de la Trame en cartes, comme la maquette de Stitch (garé le 2026-10-04)
- § 126 · Trame : commentaires, accroches multiples et trajets manuels — 08/10/2026
- § 131 · La trame prévue d'une séance montre toutes les scènes — 10/10/2026

## Les pièges

- Sept décisions de David sur le parcours réel (passages, pause, clôture, clone numéroté, ambiance à la main, combat garé sous sa scène, scène annulée à la fin de la campagne) : voir les [décisions](../Decisions/INDEX.md).
- Une simulation de forces ne connaît ni avant ni après : une chronologie se **pose**. La forme (chaîne ou étoile) vient de la donnée ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 120).
- Modifier la trame depuis le graphe : une seconde porte, jamais un second écrivain ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 102).
- Un clone de scène est numéroté : la Forge résout ses renvois par nom, et un ex æquo ne résout rien.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "La Trame — actes et scènes"
    filters:
      and:
        - 'modules.contains("Trame")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[méthode](../Lecons/Methode.md)

Related: [Session-OS et la scène en cours](Session-OS.md) · [La Forge de campagne](Forge-de-campagne.md) · [Storyboard — les moments](Storyboard.md)
