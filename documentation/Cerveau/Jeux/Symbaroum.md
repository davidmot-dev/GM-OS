---
title: Symbaroum
date: 2026-12-17
tags: [cerveau, jeu]
---

# Symbaroum

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Symbaroum-2.1.0.gmos-driver](../../../Export%20Dirvers/corriges/Symbaroum-2.1.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Symbaroum](../../User%20Guides/54-Jeu-Symbaroum.md).
- **Le guide des joueurs** : [10-Jeu-Symbaroum](../../Player%20Guides/10-Jeu-Symbaroum.md).
- **La synthèse des pilotes**, section « Symbaroum » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/symbaroum/` ; les livres et leur décalage : [livres.json](../../../docs/systems/symbaroum/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/symbaroum`.

## Les dossiers de chantier

- [Migration des sites vers Cloudflare et prévisualisation](../../Planning/2026-12-21-migration-sites-cloudflare.md) ; [registre § 368](../../Planning/2026-08-23-chantiers-gares.md#368--migration-des-mondes-de-karic-vers-cloudflare--21122026).

- [Récupération des pages WordPress après suspension](../../Planning/2026-12-20-recuperation-sites-wordpress.md).

- [Sous-site Symbaroum — maquette et guide autonome](../../Planning/2026-12-20-sous-site-symbaroum.md) ; [registre§366](../../Planning/2026-08-23-chantiers-gares.md#366--sous-site-symbaroum--maquette-et-guide-autonome--20122026).

- [2026-10-20-symbaroum-propositions.md](../../Planning/2026-10-20-symbaroum-propositions.md)
- [2026-11-20-campagne-test-symbaroum.md](../../Planning/2026-11-20-campagne-test-symbaroum.md)

## Les essais de bout en bout

- [clipSymbaroum.spec.ts](../../../e2e/clipSymbaroum.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 145 · Symbaroum — fiche HTML raccordée, jet corrigé, modificateur du seuil construit (§ 149) — 20-22/10/2026
- § 149 · Symbaroum S1 — le modificateur du seuil et l'opposition explicite — 22/10/2026
- § 150 · Santé et séquelles, fin de scène — Symbaroum S2/S4, NOC point 1 — 22/10/2026
- § 155 · Symbaroum S3 et S4 — l'Avantage tactique, la Corruption au seuil — 22/10/2026
- § 166 · Symbaroum — finir le pilote (S0, S2, S4 à S9) — 23/10/2026
- § 172 · Corpus de Symbaroum relu en entier — 24/10/2026
- § 222 · Clip Playwright — Symbaroum — 06/11/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Un d20 sous l'Attribut pris pour une Sauvegarde écrivait « réussite critique ».
- Un dossier `corriges/` vidé se reprend dans git ; captures d'un seul jeu : `GMOS_PILOTES_DES_JEUX` + `--grep`.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Symbaroum"
    filters:
      and:
        - 'jeux.contains("Symbaroum")'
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
