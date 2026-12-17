---
title: Light-OS — les lumières
date: 2026-12-17
tags: [cerveau, module]
---

# Light-OS — les lumières

Les lampes Hue de la pièce : tuiles, effets, ambiances, éclairage normal.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur.

## Les guides

- [💡 Light-OS](../../User%20Guides/75-Light-OS-les-lumieres.md)

## Le code

- `src/modules/light`

## La documentation technique

- [Light-OS_Technical_Doc.md](../../Technical%20Docs/Light-OS_Technical_Doc.md)

## Les essais de bout en bout

- [lightOs.spec.ts](../../../e2e/lightOs.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 29 · ⭐ Un curseur de vitesse sur chaque tuile de Light-OS (2026-09-07)
- § 30 · ⭐ L'éclairage normal de la pièce — et le noir qui tombait tout seul (2026-09-07)
- § 31 · ✅ Trois promesses de Light-OS que rien ne tenait — tenues le 2026-09-07
- § 37 · ⭐ L'intensité par tuile et par lampe — et le bouton d'arrêt qui n'existait pas (2026-09-09)
- § 44 · ⛔ La boucle de Light-OS — GM-OS inutilisable hors de chez soi (2026-09-12)
- § 52 · ⭐ La lumière entre deux séquences — la dernière à ne pas suivre la règle (2026-09-13)
- § 77 · ⭐ Light-OS — l'audit du catalogue d'effets contre ce que le Hue sait faire (2026-09-17)
- § 85 · ⭐ La soirée Light-OS — deux effets, les ambiances du meneur, et une liste déroulante qui n'en était plus une (2026-09-18, soir)
- § 86 · ⭐ Le miroir des lampes ne connaissait que GM-OS (2026-09-19, matin)
- § 88 · ⭐ Les tuiles appartiennent à une campagne, et chacune a ses dix-huit cases (2026-09-19)
- § 89 · ⭐ L'IA compose un éclairage pour une scène de la trame (2026-09-19)
- § 92 · ⭐ Essayer une ambiance sur les lampes — le dernier reste de l'IA qui compose (2026-09-20)
- § 93 · ⭐ L'atelier d'effets — un effet devient de la DONNÉE (2026-09-20)
- § 112 · « Inconnue, ignorée » — le panneau et le moteur ne reconnaissaient pas une lampe de la même façon (2026-09-25)

## Les pièges

- Le pont Hue tient environ dix commandes par seconde ; chaque lampe en effet a sa propre boucle.
- Trois gestes de retour distincts ; le pont rend de l'effectif, le magasin garde du nominal ; intensité par tuile **et** par lampe ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 37).
- Une lampe « inconnue » est un problème de **nom**, pas de pont ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 112).
- La boucle de Light-OS rendait GM-OS inutilisable hors de chez soi ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 44).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Light-OS — les lumières"
    filters:
      and:
        - 'modules.contains("Light-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[Windows et outillage](../Lecons/Windows-et-outillage.md)

Related: [Music-OS, Ambient-OS, Sound-OS et la tour de contrôle](Audio.md) · [Storyboard — les moments](Storyboard.md) · [L'afficheur de table Ulanzi](Ulanzi.md)
