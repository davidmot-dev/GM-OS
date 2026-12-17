---
title: Storyboard — les moments
date: 2026-12-17
tags: [cerveau, module]
---

# Storyboard — les moments

Un moment déclenche d'un geste l'image, le son, la lumière et la carte d'une séquence, puis referme sa parenthèse.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur, en séance.

## Les guides

- [🎬 Storyboard](../../User%20Guides/13-Storyboard-les-moments.md)

## Le code

- `src/modules/storyboard`

## Les essais de bout en bout

- [storyboardOs.spec.ts](../../../e2e/storyboardOs.spec.ts)
- [storyboardEnSeance.spec.ts](../../../e2e/storyboardEnSeance.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 34 · ⛔ Un moment de storyboard ne pouvait pas porter une carte vidéo (2026-09-07)
- § 50 · ⛔ Le Master Storyboard inatteignable en séance — et le silence autour (2026-09-12)
- § 57 · ⛔ Les moniteurs portaient leur nom système dans le storyboard (2026-09-13)
- § 94 · ⛔ Un moment de storyboard ne savait pas quels SONS charger (2026-09-20)
- § 95 · ⛔ Deux des trois volumes n'existaient pas — et le dosage d'un moment (2026-09-20)
- § 99 · ⭐ Le titre d'un moment s'habille — position, police, couleur, ombre (2026-09-21)
- § 108 · ⭐ La lumière d'un moment écrasée par les scènes liées à ses sons (2026-09-22)
- § 113 · ⭐ La carte d'un moment choisit son écran, et peut arriver révélée (2026-09-25)
- § 114 · ⭐ La carte s'en va avec son moment — la parenthèse, projection comprise (2026-09-25)
- § 115 · ⛔ Le bruitage d'un moment : PAD_03 existe dans CHAQUE atmosphère (2026-09-25)

## Les pièges

- Démonter un nœud supprime le fondu (payé trois fois le 31/08).
- Un message émis avant que la fenêtre écoute est perdu ; `animate-in fade-in` n'existe pas dans ce projet.
- Le moment est une parenthèse : il referme ce qu'il a ouvert, carte et projection comprises ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 114). `PAD_03` existe dans chaque atmosphère ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 115).
- Le storyboard ne vise pas les tablettes.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Storyboard — les moments"
    filters:
      and:
        - 'modules.contains("Storyboard")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[tablettes et réseau](../Lecons/Tablettes-et-reseau.md)

Related: [Image-OS — la régie visuelle](Image-OS.md) · [Music-OS, Ambient-OS, Sound-OS et la tour de contrôle](Audio.md) · [Light-OS — les lumières](Light-OS.md) · [Map-OS — le plateau](Map-OS.md)
