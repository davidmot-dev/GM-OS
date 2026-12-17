---
title: Image-OS — la régie visuelle
date: 2026-12-17
tags: [cerveau, module]
---

# Image-OS — la régie visuelle

Projeter images, vidéos, diaporamas et fiches à l'écran de table et au Player Hub.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur ; l'écran de table et le Player Hub reçoivent.

## Les guides

- [🖼️ Image-OS](../../User%20Guides/24-Image-OS-la-regie-visuelle.md)
- [🎲 Projection des dés](../../User%20Guides/35-Projeter-un-jet.md)

## Le code

- `src/modules/image`

## La documentation technique

- [Image_OS_Technical_Doc.md](../../Technical%20Docs/Image_OS_Technical_Doc.md)

## Les essais de bout en bout

- [imageOs.spec.ts](../../../e2e/imageOs.spec.ts)
- [fonduDesImages.spec.ts](../../../e2e/fonduDesImages.spec.ts)
- [projecteur.spec.ts](../../../e2e/projecteur.spec.ts)
- [viderLePlayerHub.spec.ts](../../../e2e/viderLePlayerHub.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 22 · ⭐ La vidéo entre dans Image-OS, et YouTube dans Web-OS (2026-09-05)
- § 25 · ⛔ Une fenêtre de projection ne demandait jamais ce qu'elle devait afficher (2026-09-06)
- § 53 · ⭐ Ctrl+0 vide l'écran des joueurs — et la réception attendait depuis toujours (2026-09-13)
- § 55 · ⭐ Les diaporamas d'Image-OS, appelables depuis un moment (2026-09-13)
- § 56 · ⛔ Le fondu s'animait sur du vide, et les images gardaient leur taille (2026-09-13, au soir)
- § 80 · ⭐ Le décor de campagne sur le Player Hub — il existait, et rien ne le laissait revenir (2026-09-17, nuit)
- § 97 · ⭐ La boucle d'une vidéo se choisit — le choix à confirmer du 05/09 est tranché (2026-09-21)
- § 105 · ⛔ « La vidéo ne se lance pas » — deux silences qui s'additionnent (2026-09-22)

## Les pièges

- L'horloge d'un diaporama vit chez le meneur : projecteur, Hub, tablettes et IPC n'ont rien eu à apprendre. Ne pas envoyer le montage à l'écran.
- Le fondu attend que l'image soit **décodée** (`src/modules/image/useFonduCroise.ts`) ; `onload` ne suffit pas ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 56).
- Projeter une fiche était cassé cinq mois par deux `as any`, et le message d'erreur était une clé de traduction inexistante.
- « La vidéo ne se lance pas » : deux silences qui s'additionnent ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 105).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Image-OS — la régie visuelle"
    filters:
      and:
        - 'modules.contains("Image-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[tablettes et réseau](../Lecons/Tablettes-et-reseau.md)

Related: [Storyboard — les moments](Storyboard.md) · [Map-OS — le plateau](Map-OS.md) · [Interface, thème, réglages et Media Hub](Interface.md)
