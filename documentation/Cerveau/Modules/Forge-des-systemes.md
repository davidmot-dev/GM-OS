---
title: La Forge des systèmes et le corpus des règles
date: 2026-12-17
tags: [cerveau, module]
---

# La Forge des systèmes et le corpus des règles

Fabriquer et enrichir le pilote d'un jeu depuis ses livres ; partager une règle.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur, avant de jouer un jeu ; les agents qui finissent un pilote.

## Les guides

- [🔨 Rule Engine & la Forge](../../User%20Guides/50-Forge-des-systemes.md)
- [📜 Partager règles et lore](../../User%20Guides/52-Partager-une-regle.md)
- [🎲 Les jeux et leurs mécaniques](../../User%20Guides/53-Les-jeux-et-leurs-mecaniques.md)

## Le code

- `src/modules/forge`
- `src/modules/forge/rules`
- `docs/systems`

## La documentation technique

- [Rule_Engine_Technical_Doc.md](../../Technical%20Docs/Rule_Engine_Technical_Doc.md)

## Les essais de bout en bout

- [livresDuJeu.spec.ts](../../../e2e/livresDuJeu.spec.ts)
- [reprisesEtVariantesDesPilotes.spec.ts](../../../e2e/reprisesEtVariantesDesPilotes.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 81 · ⭐ Repartir de zéro sur un jeu ou une campagne — et la Forge qui enrichissait ce qu'on croyait effacé (2026-09-18)
- § 148 · La Forge ne range plus un modificateur dans le compte de réussites — 22/10/2026
- § 185 · Forge — enrichir un pilote par un supplément — garé le 27/10/2026
- § 220 · Les chemins des livres — plan, étapes 0 à E — 06/11/2026
- § 337 · Les écarts des pilotes portés aux pilotes ; doublon de Cthulhu Hack ; *Gangs du Karst* — 09/12/2026
- § 341 · Pilote de Maléfices 2.0.0 ; reprise de la Forge ; initiative qui divise ; section de fiche réservée au meneur — 09/12/2026

## Les pièges

- La Forge enrichit au lieu de doubler ; ce qui décide du compte s'énonce avant ce qui décide du contenu.
- Un modificateur ne se range pas dans le compte de réussites ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 148).
- Un pilote forgé se vérifie par un jet préparé avant tout ([pilotes et jets](../Lecons/Pilotes-et-jets.md)).
- Suppléments : le livre se choisit dans le panneau de gauche, invisible dans l'atelier ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 185). Colonial Marines : édition française du carnet, noms anglais inventés par le carnet.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "La Forge des systèmes et le corpus des règles"
    filters:
      and:
        - 'modules.contains("Forge-des-systemes")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[IA, Oracle et Forge](../Lecons/IA-et-Oracle.md) · [pilotes et jets](../Lecons/Pilotes-et-jets.md) · [lire un livre de jeu](../Lecons/Lire-un-livre-de-jeu.md)

Related: [Dice-OS — le pupitre de dés](Dice-OS.md) · [Les fiches de personnage HTML](Fiches-de-personnage.md) · [La Forge de campagne](Forge-de-campagne.md)
