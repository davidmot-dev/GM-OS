---
title: Music-OS, Ambient-OS, Sound-OS et la tour de contrôle
date: 2026-12-17
tags: [cerveau, module]
---

# Music-OS, Ambient-OS, Sound-OS et la tour de contrôle

Musique à pastilles, ambiances, bruitages au clavier ou au MIDI, et le mélange des trois.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur.

## Les guides

- [🎚️ Tour de contrôle audio](../../User%20Guides/70-Tour-de-controle-audio.md)
- [🎵 Music-OS](../../User%20Guides/71-Music-OS.md)
- [🌦️ Ambient-OS](../../User%20Guides/72-Ambient-OS.md)
- [🔊 Sound-OS](../../User%20Guides/73-Sound-OS-bruitages.md)

## Le code

- `src/modules/music`
- `src/modules/ambient`
- `src/modules/sound`
- `src/stores/useAudioMasterStore.ts`

## La documentation technique

- [Audio_Master_Controller_Technical_Doc.md](../../Technical%20Docs/Audio_Master_Controller_Technical_Doc.md)

## Les essais de bout en bout

- [musicOs.spec.ts](../../../e2e/musicOs.spec.ts)
- [ambientOs.spec.ts](../../../e2e/ambientOs.spec.ts)
- [soundOs.spec.ts](../../../e2e/soundOs.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 23 · ⛔ Le ducking pouvait ne jamais se brancher, et se taisait (2026-09-05)
- § 72 · ⭐ La plage de lecture — une fonctionnalité promise par deux documents et écrite nulle part (2026-09-16)
- § 73 · ⭐ « 5 pads c'est parfois peu » — et onze pastilles cachées dans les données (2026-09-16)
- § 74 · ⭐ Éditer une pastille — le nom, la couleur, la touche au même endroit (2026-09-16)
- § 87 · ⛔ Light-OS et Sound-OS n'étaient dans AUCUNE sauvegarde — et les y mettre ne suffisait pas (2026-09-19)
- § 90 · ⛔ Le menu d'une atmosphère était coupé ET derrière les pads (2026-09-19, soir)
- § 91 · ⭐ Sound-OS rattaché à une campagne — la dernière asymétrie des trois modules d'ambiance (2026-09-19, soir)
- § 95 · ⛔ Deux des trois volumes n'existaient pas — et le dosage d'un moment (2026-09-20)
- § 104 · ⭐ Le son sur la tablette — trois voies, et où elles sortent (2026-09-22)
- § 106 · ⛔ Les fausses erreurs de Music-OS — un démontage qui criait à la panne (2026-09-22)
- § 107 · ⛔ Ambient-OS imposait sa cadence à la carte son (2026-09-22)
- § 110 · ⭐⭐ Cent allers-retours IPC par seconde — *« la vidéo aussi lag »* (2026-09-22)
- § 111 · ⭐⭐ Le détour de sortie — et deux enceintes Bluetooth (2026-09-22, le soir)

## Les pièges

- Fondu à puissance constante, niveaux EBU R 128. `.slice(0, 5)` cachait onze pastilles ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 73).
- Music-OS, Light-OS et Sound-OS n'étaient dans aucune sauvegarde ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 87).
- Le son saccadé venait de deux enceintes Bluetooth sur une seule radio ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 111) ; cent allers-retours IPC par seconde ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 110).
- MIDI : « MIDI branché » ne prouve aucun flux ; le contrôleur est un Pocket Pad ; Windows MIDI Services tourne sur la préversion 26300. Demander d'abord si les pastilles déjà attribuées répondent.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Music-OS, Ambient-OS, Sound-OS et la tour de contrôle"
    filters:
      and:
        - 'modules.contains("Audio")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[Windows et outillage](../Lecons/Windows-et-outillage.md) · [données et persistance](../Lecons/Donnees-et-persistance.md)

Related: [Voice-OS — la voix](Voice-OS.md) · [Light-OS — les lumières](Light-OS.md) · [Storyboard — les moments](Storyboard.md)
