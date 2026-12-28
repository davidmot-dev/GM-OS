---
title: Dune
date: 2026-12-17
tags: [cerveau, jeu]
---

# Dune

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Dune-2.1.0.gmos-driver](../../../Export%20Dirvers/corriges/Dune-2.1.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Dune](../../User%20Guides/54-Jeu-Dune.md).
- **Le guide des joueurs** : [10-Jeu-Dune](../../Player%20Guides/10-Jeu-Dune.md).
- **La synthèse des pilotes**, section « Dune » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/dune/` ; les livres et leur décalage : [livres.json](../../../docs/systems/dune/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/dune`.
- **La campagne de recette** : [2026-10-26-campagne-recette-dune.md](../../Planning/2026-10-26-campagne-recette-dune.md).

## Les dossiers de chantier

- [Migration des sites vers Cloudflare et illustration Dune au ver des sables — 21/12/2026](../../Planning/2026-12-21-migration-sites-cloudflare.md) — registre § 368.
- [2026-10-19-dune-propositions.md](../../Planning/2026-10-19-dune-propositions.md)
- [2026-10-25-dune-finir.md](../../Planning/2026-10-25-dune-finir.md)

## Les essais de bout en bout

- [campagneDeRecetteDune.spec.ts](../../../e2e/campagneDeRecetteDune.spec.ts)
- [clipDune.spec.ts](../../../e2e/clipDune.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 143 · Dune — audit du pilote et améliorations proposées — 19/10/2026
- § 151 · Paiement au choix et Impulsion du jet (Dune D2) ; audit fiches, tablettes et journal — 22/10/2026
- § 173 · Corpus de Dune relu en entier — 24/10/2026
- § 175 · Dune — reprise des améliorations D0–D8, pilote 2.0.0 — 25/10/2026
- § 176 · Dune — les fiches HTML raccordées, moteur 17 — 25/10/2026
- § 182 · Campagnes de recette — Dune, Maison et cinq arènes — 26/10/2026
- § 218 · Clip Playwright — Dune, mécanismes et module — 06/11/2026
- § 281 · Crimes, Dune et Star Trek — les chiffres des fiches HTML lisibles — 27/11/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Les règles d'un scénario d'introduction ne sont pas des règles générales (« Assoiffé sans distille »).
- Recaler les pages sur les marqueurs du PDF ; chercher dans le livre entier avant de retirer ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 173).
- Le modèle le plus complet des campagnes de recette (`dune*.mjs`).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Dune"
    filters:
      and:
        - 'jeux.contains("Dune")'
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
