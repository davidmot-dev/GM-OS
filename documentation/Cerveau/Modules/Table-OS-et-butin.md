---
title: Table-OS, le butin, le bestiaire et l'équipement
date: 2026-12-17
tags: [cerveau, module]
---

# Table-OS, le butin, le bestiaire et l'équipement

Tables aléatoires et leur atelier ; butin distribué en séance ; catalogues d'équipement et bestiaires tirés du pilote.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur.

## Les guides

- [🎲 Table-OS](../../User%20Guides/40-Table-OS-tables-aleatoires.md)
- [💰 Loot-OS — le butin de séance](../../User%20Guides/41-Butin-distribuer-en-seance.md)
- [Loot-OS — écrire ses tables](../../User%20Guides/42-Butin-ecrire-les-tables.md)

## Le code

- `src/modules/tables`
- `src/modules/equipement`
- `src/modules/bestiaire`

## La documentation technique

- [Loot_System_Internal_Doc.md](../../Technical%20Docs/Loot_System_Internal_Doc.md)
- [loot-system-architecture.md](../../Technical%20Docs/loot-system-architecture.md)

## Les essais de bout en bout

- [tableOs.spec.ts](../../../e2e/tableOs.spec.ts)
- [lootOs.spec.ts](../../../e2e/lootOs.spec.ts)
- [butinDuCatalogue.spec.ts](../../../e2e/butinDuCatalogue.spec.ts)
- [livresDuJeu.spec.ts](../../../e2e/livresDuJeu.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 10 · Loot-OS revu, 2026-09-04
- § 62 · ⭐ L'Atelier des tables — et les deux oracles qui mentaient depuis toujours (2026-09-15)
- § 63 · ⭐ L'import de l'Atelier — coller un manuel, et laisser le contrôle relire (2026-09-15)
- § 64 · ⭐ Les cinq portes de l'import — dont celle que GM-OS refusait à son propre format (2026-09-15)
- § 203 · Le catalogue d'équipement du pilote — plan — 02/11/2026
- § 210 · Le bestiaire du pilote — plan le 04/11, étapes A à E le 05/11/2026
- § 264 · Loot-OS et le catalogue d'équipement du pilote — 19/11/2026
- § 386 · Warhammer — le jet, l'opposition et le coup porté — 30/12/2026 (cinq tables du combat)
- § 389 · Warhammer — tables `corruption_physique`, `corruption_mentale`, `colere_des_dieux` et les deux `incantations_imparfaites_*`, tirées au poste — 31/12/2026

## Les pièges

- Deux oracles mentaient depuis toujours ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 62) ; GM-OS refusait son propre format à l'import ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 64).
- Les tables d'une campagne de recette s'importent à part, sans toucher aux tables de règles.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Table-OS, le butin, le bestiaire et l'équipement"
    filters:
      and:
        - 'modules.contains("Table-OS-et-butin")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[pilotes et jets](../Lecons/Pilotes-et-jets.md)

Related: [La Forge des systèmes et le corpus des règles](Forge-des-systemes.md) · [Combat-OS](Combat-OS.md)
