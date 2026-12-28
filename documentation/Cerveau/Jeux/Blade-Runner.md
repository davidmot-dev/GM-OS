---
title: Blade Runner
date: 2026-12-17
tags: [cerveau, jeu]
---

# Blade Runner

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Blade-Runner-2.3.0.gmos-driver](../../../Export%20Dirvers/corriges/Blade-Runner-2.3.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Blade-Runner](../../User%20Guides/54-Jeu-Blade-Runner.md).
- **Le guide des joueurs** : [10-Jeu-Blade-Runner](../../Player%20Guides/10-Jeu-Blade-Runner.md).
- **La synthèse des pilotes**, section « Blade Runner » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/blade-runner/` ; les livres et leur décalage : [livres.json](../../../docs/systems/blade-runner/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/blade-runner`.

## Les dossiers de chantier

- [Migration des sites vers Cloudflare, bannière et illustrations des parties Blade Runner — 21/12/2026](../../Planning/2026-12-21-migration-sites-cloudflare.md) — registre § 368.
- [2026-08-24-correspondance-fiche-blade-runner.md](../../Planning/2026-08-24-correspondance-fiche-blade-runner.md)
- [2026-10-24-blade-runner-finir.md](../../Planning/2026-10-24-blade-runner-finir.md)
- [2026-11-21-campagne-test-blade-runner.md](../../Planning/2026-11-21-campagne-test-blade-runner.md)

## Les essais de bout en bout

- [clipBladeRunner.spec.ts](../../../e2e/clipBladeRunner.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 134 · Compléter le paquet de thème Blade Runner — 10/10/2026
- § 174 · Blade Runner fini — pilote 2.0.0, 24/10/2026
- § 230 · Clip Playwright — Blade Runner et joueur tactile — 07/11/2026
- § 324 · Relecture des corpus : Torg en entier, deux fiches de Blade Runner, une de COC — 06/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Le livre a deux couches de texte : dédoublonner ; page imprimée = PDF − 4.
- Dés échelonnés : A = D12 … D = D6, un 10+ vaut deux ; le plafond de 2 D12 venait du SRD, pas du livre.
- Un sélecteur zustand qui fabrique un tableau boucle à l'infini.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Blade Runner"
    filters:
      and:
        - 'jeux.contains("Blade Runner")'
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
