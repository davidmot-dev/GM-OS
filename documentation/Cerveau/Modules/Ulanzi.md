---
title: L'afficheur de table Ulanzi
date: 2026-12-17
tags: [cerveau, module]
---

# L'afficheur de table Ulanzi

L'afficheur 32×8 (Ulanzi TC001 sous AWTRIX 3) et ses trois boutons.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** La table.

## Les guides

- [🟥 Afficheur Ulanzi](../../User%20Guides/76-Afficheur-de-table-Ulanzi.md)

## Le code

- `src/modules/ulanzi`

## Les essais de bout en bout

- [boutonsUlanzi.spec.ts](../../../e2e/boutonsUlanzi.spec.ts)
- [ecranDeTable.spec.ts](../../../e2e/ecranDeTable.spec.ts)
- [appareilDeTable.spec.ts](../../../e2e/appareilDeTable.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 49 · ⭐ Les trois boutons de l'Ulanzi — le § 4 se vide (2026-09-12)
- § 121 · ⭐ Le pupitre de l'écran du bas — le § 4 se vide d'une ligne (2026-09-25)

## Les pièges

- Écran noir : vérifier `/api/settings` puis `/api/loop`.
- « Ça reste en flash » ne veut pas dire « ce sera là » : le dossier des icônes s'est vidé le soir même, et un appareil qui vient de démarrer refuse les écritures.
- Le pont des boutons passe par `mediaPort` ([les deux ports](../Lecons/Tablettes-et-reseau.md)).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "L'afficheur de table Ulanzi"
    filters:
      and:
        - 'modules.contains("Ulanzi")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[tablettes et réseau](../Lecons/Tablettes-et-reseau.md)

Related: [Clock-OS — horloges, jauges et calendriers](Clock-OS.md) · [Light-OS — les lumières](Light-OS.md)
