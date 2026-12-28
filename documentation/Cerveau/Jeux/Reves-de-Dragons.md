---
title: Rêve de Dragon
date: 2026-12-17
tags: [cerveau, jeu]
---

# Rêve de Dragon

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Reve-de-Dragon-2.2.0.gmos-driver](../../../Export%20Dirvers/corriges/Reve-de-Dragon-2.2.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Reves-de-Dragons](../../User%20Guides/54-Jeu-Reves-de-Dragons.md).
- **Le guide des joueurs** : [10-Jeu-Reves-de-Dragons](../../Player%20Guides/10-Jeu-Reves-de-Dragons.md).
- **La synthèse des pilotes**, section « Rêve de Dragon » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/reves de dragons/` ; les livres et leur décalage : [livres.json](../../../docs/systems/reves%20de%20dragons/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/reve-de-dragon`.
- **La campagne de recette** : [2026-10-26-campagne-recette-rdd.md](../../Planning/2026-10-26-campagne-recette-rdd.md).

## Les dossiers de chantier

- [2026-10-17-reve-de-dragon-propositions.md](../../Planning/2026-10-17-reve-de-dragon-propositions.md)
- [2026-10-18-rdd-r0-audit-export.md](../../Planning/2026-10-18-rdd-r0-audit-export.md)
- [2026-10-19-consigne-studio-rdd-champs-numeriques.md](../../Planning/2026-10-19-consigne-studio-rdd-champs-numeriques.md)
- [2026-10-19-raccord-fiche-rdd-claude.md](../../Planning/2026-10-19-raccord-fiche-rdd-claude.md)
- [2026-10-24-reve-de-dragon-finir.md](../../Planning/2026-10-24-reve-de-dragon-finir.md)
- [2026-11-19-video-explicative-reve-de-dragon.md](../../Planning/2026-11-19-video-explicative-reve-de-dragon.md)

## Les essais de bout en bout

- [calendrierReveDeDragon.spec.ts](../../../e2e/calendrierReveDeDragon.spec.ts)
- [campagneDeRecetteRdd.spec.ts](../../../e2e/campagneDeRecetteRdd.spec.ts)
- [clipReveDeDragon.spec.ts](../../../e2e/clipReveDeDragon.spec.ts)
- [consolidationVoyageur.spec.ts](../../../e2e/consolidationVoyageur.spec.ts)
- [fatigueVoyageur.spec.ts](../../../e2e/fatigueVoyageur.spec.ts)
- [finirReveDeDragon.spec.ts](../../../e2e/finirReveDeDragon.spec.ts)
- [ouvragesEtReposVoyageur.spec.ts](../../../e2e/ouvragesEtReposVoyageur.spec.ts)
- [progressionEtAstrologieVoyageur.spec.ts](../../../e2e/progressionEtAstrologieVoyageur.spec.ts)
- [raccordTmrVoyageur.spec.ts](../../../e2e/raccordTmrVoyageur.spec.ts)
- [santeVoyageur.spec.ts](../../../e2e/santeVoyageur.spec.ts)
- [tmrVoyageur.spec.ts](../../../e2e/tmrVoyageur.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 141 · Rêve de Dragon — propositions d’évolution — 17/10/2026
- § 168 · Rêve de Dragon — finir le pilote (D1 à D7) — 24/10/2026
- § 169 · Le calendrier de Rêve de Dragon dans Clock-OS — 24/10/2026
- § 181 · Campagnes de recette — Rêve de Dragon, TMR et Table-OS — 26/10/2026
- § 221 · Clip Playwright — Rêve de Dragon et TMR — 06/11/2026
- § 334 · Relecture du corpus de Rêve de Dragon contre le livre (16 sur 16) — 08/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Le texte extrait mêle les colonnes des tables : lire les tables en image.
- Les e2e du Voyageur sautent sans le pilote R0 de l'historique (`41453319^`) ; `npm run build` avant un e2e.
- Le jet en pourcentage : la cible multiplie, la table fait foi contre la phrase qui la résume.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Rêve de Dragon"
    filters:
      and:
        - 'jeux.contains("Rêve de Dragon")'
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
