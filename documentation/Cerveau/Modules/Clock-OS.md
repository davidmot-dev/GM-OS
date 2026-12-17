---
title: Clock-OS — horloges, jauges et calendriers
date: 2026-12-17
tags: [cerveau, module]
---

# Clock-OS — horloges, jauges et calendriers

Le temps de la fiction, les jauges de tension et les calendriers des jeux, avec leurs instruments par famille de jeu.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur ; les tablettes voient le calendrier.

## Les guides

- [Clock-OS](../../User%20Guides/36-Clock-OS-horloges-et-jauges.md)

## Le code

- `src/modules/clock`
- `src/store/useClockStore.ts`

## Les dossiers de chantier

- [2026-12-05-clock-os-instruments-par-pilote.md](../../Planning/2026-12-05-clock-os-instruments-par-pilote.md)
- [2026-12-07-clock-os-prompts-stitch.md](../../Planning/2026-12-07-clock-os-prompts-stitch.md)
- [2026-12-12-clock-os-par-campagne.md](../../Planning/2026-12-12-clock-os-par-campagne.md)
- [2026-12-13-calendrier-du-jeu-sur-la-tablette.md](../../Planning/2026-12-13-calendrier-du-jeu-sur-la-tablette.md)

## Les essais de bout en bout

- [clockOs.spec.ts](../../../e2e/clockOs.spec.ts)
- [clockOsParCampagne.spec.ts](../../../e2e/clockOsParCampagne.spec.ts)
- [clockSuitLeCosm.spec.ts](../../../e2e/clockSuitLeCosm.spec.ts)
- [calendrierSurLaTablette.spec.ts](../../../e2e/calendrierSurLaTablette.spec.ts)
- [calendrierReveDeDragon.spec.ts](../../../e2e/calendrierReveDeDragon.spec.ts)
- [mesuresDeClockOs.spec.ts](../../../e2e/mesuresDeClockOs.spec.ts)
- [capturesDeClockOs.spec.ts](../../../e2e/capturesDeClockOs.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 66 · ⭐ Une jauge qui se vide — le consommable, et les cinq lecteurs qui l'ignoraient (2026-09-15)
- § 67 · ⭐ L'Atelier des calendriers — et le calendrier qui gelait GM-OS (2026-09-15)
- § 68 · ⭐ Les jours de fête — et la semaine qu'ils décalaient depuis toujours (2026-09-15, tard)
- § 169 · Le calendrier de Rêve de Dragon dans Clock-OS — 24/10/2026
- § 244 · Rappel d'un jet dû par une jauge — idées reprises de GM Codex, lot 2 — 11/11/2026
- § 331 · Clock-OS — instruments visuels par famille de jeu (clos le 08/12) — 07/12/2026
- § 332 · Clock-OS suit le Cosm en cours de Torg (livré) — 08/12/2026
- § 350 · Clock-OS voyage avec la campagne — 12/12/2026
- § 351 · Le calendrier du jeu sur la tablette — 13/12/2026

## Les pièges

- Une jauge a cinq lecteurs et quatre drapeaux ; son sens (monte / s'épuise) a sa garde de dépôt. Les couleurs sont en fractions de course.
- Un calendrier sans mois gelait l'application ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 67) ; les jours de fête décalaient la semaine ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 68).
- Une minute durait `minutesPerHour` secondes (corrigé le 24/10) ; `nomsDesHeures` a quatre lecteurs.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Clock-OS — horloges, jauges et calendriers"
    filters:
      and:
        - 'modules.contains("Clock-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[méthode](../Lecons/Methode.md)

Related: [Deck-OS — les cartes](Deck-OS.md) · [Tablettes, Player Hub et télécommande](Tablettes.md) · [L'afficheur de table Ulanzi](Ulanzi.md)
