---
title: NOC
date: 2026-12-17
tags: [cerveau, jeu]
---

# NOC

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [NOC-2.6.0.gmos-driver](../../../Export%20Dirvers/corriges/NOC-2.6.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-NOC](../../User%20Guides/54-Jeu-NOC.md).
- **Le guide des joueurs** : [10-Jeu-NOC](../../Player%20Guides/10-Jeu-NOC.md).
- **La synthèse des pilotes**, section « NOC » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/noc/` ; les livres et leur décalage : [livres.json](../../../docs/systems/noc/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/noc`.
- **La campagne de recette** : [2026-10-25-campagne-recette-noc.md](../../Planning/2026-10-25-campagne-recette-noc.md).

## Les dossiers de chantier

- [2026-10-19-ameliorations-noc.md](../../Planning/2026-10-19-ameliorations-noc.md)
- [2026-10-25-noc-finir.md](../../Planning/2026-10-25-noc-finir.md)
- [2026-11-28-noc-archives-et-cladogrammes.md](../../Planning/2026-11-28-noc-archives-et-cladogrammes.md)
- [2026-11-28-noc-eveil-et-transcendance.md](../../Planning/2026-11-28-noc-eveil-et-transcendance.md)
- [2026-11-28-noc-modules-externes.md](../../Planning/2026-11-28-noc-modules-externes.md)
- [2026-11-28-noc-sources-et-factions.md](../../Planning/2026-11-28-noc-sources-et-factions.md)
- [2026-12-03-commit-noc-traveller-campagnes.md](../../Planning/2026-12-03-commit-noc-traveller-campagnes.md)
- [2026-12-15-karic-sites-noc.md](../../Planning/2026-12-15-karic-sites-noc.md)
- [2026-12-22-presentations-powerpoint-mondes-de-karic.md](../../Planning/2026-12-22-presentations-powerpoint-mondes-de-karic.md) — briefing PowerPoint sur le site, registre §372

## Les essais de bout en bout

- [campagneDeRecetteNoc.spec.ts](../../../e2e/campagneDeRecetteNoc.spec.ts)
- [clipNoc.spec.ts](../../../e2e/clipNoc.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 150 · Santé et séquelles, fin de scène — Symbaroum S2/S4, NOC point 1 — 22/10/2026
- § 177 · NOC — fin des améliorations, pilote 2.0.0 et moteur de fiches 18 — 25/10/2026
- § 179 · Campagnes de recette — NOC et Cabale — 25/10/2026
- § 219 · Clip Playwright — NOC et outils de Cabale — 06/11/2026
- § 290 · NOC — modules externes, premier lot « Bureau de l’Administration » — 28/11/2026
- § 291 · NOC-M2 — Sources et factions de la Cabale — 28/11/2026
- § 292 · NOC-M3 — Archives et cladogrammes — 28/11/2026
- § 293 · NOC-M4 — Éveil et Transcendance — 28/11/2026
- § 294 · NOC — vidéo explicative des quatre modules — 29–30/11/2026
- § 314 · Consolidation NOC, Traveller et six campagnes de test — 03/12/2026
- § 336 · Relecture du corpus de NOC contre le livre (18 sur 18) — 09/12/2026
- § 372 · NOC en diaporama sur Les Mondes de Karic — lecteur PowerPoint OneDrive — 22/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Quatre modules externes (Administration, Sources et factions, Archives, Éveil) : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 290, 291, 292, 293.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de NOC"
    filters:
      and:
        - 'jeux.contains("NOC")'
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
