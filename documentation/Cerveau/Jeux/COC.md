---
title: Chroniques Oubliées Contemporain
date: 2026-12-17
tags: [cerveau, jeu]
---

# Chroniques Oubliées Contemporain

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [COC-2.3.0.gmos-driver](../../../Export%20Dirvers/corriges/COC-2.3.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-COC](../../User%20Guides/54-Jeu-COC.md).
- **Le guide des joueurs** : [10-Jeu-COC](../../Player%20Guides/10-Jeu-COC.md).
- **La synthèse des pilotes**, section « Chroniques Oubliées Contemporain » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/coc/` ; les livres et leur décalage : [livres.json](../../../docs/systems/coc/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/coc`.
- **La campagne de recette** : [2026-10-31-campagne-recette-coc.md](../../Planning/2026-10-31-campagne-recette-coc.md).

## Les dossiers de chantier

- [Sous-site COC — maquette et guide autonome](../../Planning/2026-12-20-sous-site-coc.md) ; [registre §365](../../Planning/2026-08-23-chantiers-gares.md#365--sous-site-coc--maquette-et-guide-autonome--20122026).

- [2026-10-31-fiche-coc-studio.md](../../Planning/2026-10-31-fiche-coc-studio.md)
- [2026-11-04-coc-a1-a3.md](../../Planning/2026-11-04-coc-a1-a3.md)
- [2026-11-04-coc-a4-a6.md](../../Planning/2026-11-04-coc-a4-a6.md)

## Les essais de bout en bout

- [campagneDeRecetteCoc.spec.ts](../../../e2e/campagneDeRecetteCoc.spec.ts)
- [clipCoc.spec.ts](../../../e2e/clipCoc.spec.ts)
- [cocAvance.spec.ts](../../../e2e/cocAvance.spec.ts)
- [cocAventures.spec.ts](../../../e2e/cocAventures.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 190 · Thème COC — Chroniques Oubliées Contemporain 2 — 31/10/2026
- § 191 · Fiche COC2 — deux pages fidèles au PDF — 31/10/2026
- § 192 · Bannière et identité d’images COC2 — 31/10/2026
- § 193 · Chroniques Oubliées Contemporain fini — pilote 2.0.0, d20 + caractéristique, échelle de santé en cases — 31/10/2026
- § 194 · Campagnes de recette COC2 — Les Minutes de Verre — 31/10/2026
- § 199 · Analyse des améliorations RuneQuest, Degenesis, COC et Shadowrun — 01/11/2026
- § 214 · COC — COC-A1, COC-A2 et COC-A3 (04/11/2026)
- § 215 · COC — COC-A4, COC-A5 et COC-A6 — 04/11/2026
- § 224 · COC : le catalogue d'équipement depuis le livre ; la Forge et les tableaux — 06/11/2026
- § 227 · Clip Playwright — COC et joueur tactile — 06/11/2026
- § 324 · Relecture des corpus : Torg en entier, deux fiches de Blade Runner, une de COC — 06/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Le livre complet est sur le NAS ; `docs/Reference/COC/` n'en tenait qu'un extrait. Page PDF = imprimée + 3.
- Le pilote forgé exigeait 10 réussites d'un d20 ; `libelleSur` doit viser un champ de la même section ; cases de santé alignées sur la fiche.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Chroniques Oubliées Contemporain"
    filters:
      and:
        - 'jeux.contains("Chroniques Oubliées Contemporain")'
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
