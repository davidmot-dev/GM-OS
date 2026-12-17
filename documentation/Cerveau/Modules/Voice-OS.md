---
title: Voice-OS — la voix
date: 2026-12-17
tags: [cerveau, module]
---

# Voice-OS — la voix

Transformer la voix du meneur en direct (PNJ, créatures), avec débruitage et ducking.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur, au micro.

## Les guides

- [🎤 Voice-OS](../../User%20Guides/74-Voice-OS-la-voix.md)

## Le code

- `src/modules/voice`

## Les essais de bout en bout

- [voiceOs.spec.ts](../../../e2e/voiceOs.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 7 · Voice-OS, révisé et refait le 2026-09-03
- § 8 · Les deux chantiers du soir, 2026-09-03 — débruitage et niveaux
- § 11 · La voix des PNJ, 2026-09-04
- § 23 · ⛔ Le ducking pouvait ne jamais se brancher, et se taisait (2026-09-05)

## Les pièges

- Aucune bibliothèque audio : Web Audio et un worklet ; transposition en WSOLA ; débruitage RNNoise ; contexte forcé à 48 kHz.
- Six causes muettes derrière « le son se coupe ou sature » ; les calibrations se font sur la voix brute ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 7).
- Le ducking pouvait ne jamais se brancher, et se taisait ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 23).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Voice-OS — la voix"
    filters:
      and:
        - 'modules.contains("Voice-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[Windows et outillage](../Lecons/Windows-et-outillage.md)

Related: [Music-OS, Ambient-OS, Sound-OS et la tour de contrôle](Audio.md) · [NPC-OS — les personnages](NPC-OS.md)
