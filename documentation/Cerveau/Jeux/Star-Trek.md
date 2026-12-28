---
title: Star Trek Adventures
date: 2026-12-17
tags: [cerveau, jeu]
---

# Star Trek Adventures

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Star-Trek-2.1.0.gmos-driver](../../../Export%20Dirvers/corriges/Star-Trek-2.1.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Star-Trek](../../User%20Guides/54-Jeu-Star-Trek.md).
- **Le guide des joueurs** : [10-Jeu-Star-Trek](../../Player%20Guides/10-Jeu-Star-Trek.md).
- **La synthèse des pilotes**, section « Star Trek Adventures » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/star-trek/` ; les livres et leur décalage : [livres.json](../../../docs/systems/star-trek/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/star-trek`.

## Les dossiers de chantier

- [Sous-site Star Trek Adventures — maquette et aperçu Cloudflare](../../Planning/2026-12-21-sous-site-star-trek.md) — registre § 369.

- [2026-10-16-analyse-lcars-star-trek.md](../../Planning/2026-10-16-analyse-lcars-star-trek.md)
- [2026-10-16-integration-lcars-gmos.md](../../Planning/2026-10-16-integration-lcars-gmos.md)
- [2026-10-16-recette-lcars.md](../../Planning/2026-10-16-recette-lcars.md)
- [2026-10-23-star-trek-ameliorations.md](../../Planning/2026-10-23-star-trek-ameliorations.md)
- [2026-11-21-campagne-test-star-trek.md](../../Planning/2026-11-21-campagne-test-star-trek.md)
- [2026-11-23-video-explicative-star-trek-preparation.md](../../Planning/2026-11-23-video-explicative-star-trek-preparation.md)
- [2026-11-23-video-explicative-star-trek.md](../../Planning/2026-11-23-video-explicative-star-trek.md)

## Les essais de bout en bout

- [clipStarTrek.spec.ts](../../../e2e/clipStarTrek.spec.ts)
- [modulesDuJeuStarTrek.spec.ts](../../../e2e/modulesDuJeuStarTrek.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 136 · LCARS Star Trek — passerelle complète en test — 16/10/2026
- § 167 · Star Trek — toutes les améliorations (ST0 à ST9) — 23/10/2026
- § 223 · Clip Playwright — Star Trek, LCARS et Opérations — 06/11/2026
- § 281 · Crimes, Dune et Star Trek — les chiffres des fiches HTML lisibles — 27/11/2026
- § 338 · Relecture du corpus de Star Trek contre le livre (15 sur 15) — 09/12/2026
- § 369 · Sous-site Star Trek Adventures — Cloudflare — 21/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Un module neuf prend l'habillage LCARS du module existant (David, 23/10).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Star Trek Adventures"
    filters:
      and:
        - 'jeux.contains("Star Trek Adventures")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[pilotes et jets](../Lecons/Pilotes-et-jets.md) · [lire un livre de jeu](../Lecons/Lire-un-livre-de-jeu.md)

Related: [Forge des systèmes](../Modules/Forge-des-systemes.md) · [Dice-OS](../Modules/Dice-OS.md) · [Modules du jeu](../Modules/Modules-du-jeu.md) · [tous les jeux](INDEX.md)
