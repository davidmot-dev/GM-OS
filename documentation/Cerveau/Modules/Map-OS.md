---
title: Map-OS — le plateau
date: 2026-12-17
tags: [cerveau, module]
---

# Map-OS — le plateau

La carte, ses calques, le brouillard, les pions, l'échelle, et sa projection à la table.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur ; l'écran de table et les tablettes la reçoivent.

## Les guides

- [🗺️ Map-OS](../../User%20Guides/22-Map-OS-le-plateau.md)
- [🎭 Brouillard et calques](../../User%20Guides/23-Map-OS-calques-et-effets.md)

## Le code

- `src/modules/map`
- `src/store/lesEchellesDesCartesSontSauvegardees.test.ts`
- `src/services/CrossWindowEventService.ts` (le relais de la carte entre fenêtres) et `src/services/changementsNonEnvoyes.ts`

## La documentation technique

- [Map_OS_Technical_Doc.md](../../Technical%20Docs/Map_OS_Technical_Doc.md)
- [map-os-architecture.md](../../Technical%20Docs/map-os-architecture.md)
- [Map_Oracle_Narrative_Technical_Doc.md](../../Technical%20Docs/Map_Oracle_Narrative_Technical_Doc.md)

## Les dossiers de chantier

- [2026-12-12-echelle-des-cartes-et-portees.md](../../Planning/2026-12-12-echelle-des-cartes-et-portees.md)
- [2026-12-13-grille-projetee-et-echos.md](../../Planning/2026-12-13-grille-projetee-et-echos.md)

## Les essais de bout en bout

- [mapOs.spec.ts](../../../e2e/mapOs.spec.ts)
- [carteProjeteeEtEchos.spec.ts](../../../e2e/carteProjeteeEtEchos.spec.ts)
- [capturesEchelleDesCartes.spec.ts](../../../e2e/capturesEchelleDesCartes.spec.ts)
- [capturesDuGuideMapOs.spec.ts](../../../e2e/capturesDuGuideMapOs.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 24 · ⭐ Projeter un lieu sur un écran (2026-09-06)
- § 65 · ⭐ La vision devient locale — et le fil qui manquait depuis toujours (2026-09-15)
- § 113 · ⭐ La carte d'un moment choisit son écran, et peut arriver révélée (2026-09-25)
- § 114 · ⭐ La carte s'en va avec son moment — la parenthèse, projection comprise (2026-09-25)
- § 117 · ⭐⭐ La cible de projection de la carte appartient au MJ — la garde que le tableau avait déjà (2026-09-25)
- § 118 · La carte sur UN moniteur — le constat du § 1 bis sort par le haut (2026-09-25)
- § 349 · L'échelle des cartes et les portées des pilotes — 12/12/2026
- § 352 · La carte projetée et les échos des autres fenêtres — 13/12/2026

## Les pièges

- La cible de projection de la carte appartient au meneur ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 117).
- Un geste du joueur pas encore envoyé (ping ou jeton, envoi différé de 33 ms) était effacé par l'écho du meneur (50 ms). Le Player Hub et le projecteur gardent maintenant ce geste par-dessus la liste reçue (`changementsNonEnvoyes.ts`). Les essais qui dépendent de l'ordre des minuteurs tournent sur une horloge simulée ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 1 bis, 18/12).
- Un seul écran de table : pas de cartes simultanées ; la scène projette son `lieuId`, et un combat garé sous sa scène garde la carte et la position des pions.
- La vision est devenue locale ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 65).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Map-OS — le plateau"
    filters:
      and:
        - 'modules.contains("Map-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[tablettes et réseau](../Lecons/Tablettes-et-reseau.md)

Related: [Combat-OS](Combat-OS.md) · [Storyboard — les moments](Storyboard.md) · [Image-OS — la régie visuelle](Image-OS.md)
