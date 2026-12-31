---
title: Traveller
date: 2026-12-17
tags: [cerveau, jeu]
---

# Traveller

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [Traveller-2.4.0.gmos-driver](../../../Export%20Dirvers/corriges/Traveller-2.4.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-Traveller](../../User%20Guides/54-Jeu-Traveller.md).
- **Le guide des joueurs** : [10-Jeu-Traveller](../../Player%20Guides/10-Jeu-Traveller.md).
- **La synthèse des pilotes**, section « Traveller » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/traveller/` ; les livres et leur décalage : [livres.json](../../../docs/systems/traveller/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/traveller`.
- Piège de la santé : le total est la somme END + FOR + DEX. Un chiffre saisi dans la barre ne s'écrit donc pas sur la fiche ; passer par « Soigner », « Infliger dégâts » ou les caractéristiques (31/12/2026, registre § 1 bis).
- **La campagne de recette** : [2026-11-27-campagne-test-traveller.md](../../Planning/2026-11-27-campagne-test-traveller.md).

## Les dossiers de chantier

- [Traveller sur Les Mondes de Karic — bannière et publication](../../Planning/2026-12-26-karic-sites-traveller.md)

- [2026-11-27-traveller-depenses-et-durees.md](../../Planning/2026-11-27-traveller-depenses-et-durees.md)
- [2026-11-27-traveller-fiche-initiative-psi-rads.md](../../Planning/2026-11-27-traveller-fiche-initiative-psi-rads.md)
- [2026-11-27-traveller-jets-demandes-et-degats.md](../../Planning/2026-11-27-traveller-jets-demandes-et-degats.md)
- [2026-11-27-traveller-vaisseau-et-sauts.md](../../Planning/2026-11-27-traveller-vaisseau-et-sauts.md)
- [2026-11-28-traveller-atlas-des-mondes.md](../../Planning/2026-11-28-traveller-atlas-des-mondes.md)
- [2026-11-28-traveller-combat-spatial.md](../../Planning/2026-11-28-traveller-combat-spatial.md)
- [2026-11-28-traveller-commerce-et-exploitation.md](../../Planning/2026-11-28-traveller-commerce-et-exploitation.md)
- [2026-11-28-traveller-garde-haute.md](../../Planning/2026-11-28-traveller-garde-haute.md)
- [2026-12-03-commit-noc-traveller-campagnes.md](../../Planning/2026-12-03-commit-noc-traveller-campagnes.md)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 278 · Traveller — pilote fini, corpus relu, fiche reliée — 26/11/2026
- § 279 · Traveller — campagne de recette « La Part des absents » — 27/11/2026
- § 280 · Traveller — les chiffres de la fiche HTML lisibles — 27/11/2026
- § 282 · Traveller — jets demandés préparés (TRV-A1) et dégâts d'une attaque (TRV-A2) — 27/11/2026
- § 283 · Traveller — fiche alignée partout (TRV-A3), initiative (TRV-A4), PSI et Rads (TRV-A5) — 27/11/2026
- § 284 · Traveller — dépenses et durées assistées (TRV-A6) — 27/11/2026
- § 285 · Traveller — module « Vaisseau et sauts » (TRV-M1) — 27/11/2026
- § 286 · Traveller — module « Commerce et exploitation » (TRV-M2) — 28/11/2026
- § 287 · Traveller — module « Combat spatial et abordages » (TRV-M3) — 28/11/2026
- § 288 · Traveller — module « Atlas des mondes » (TRV-M4) — 28/11/2026
- § 289 · Traveller — « Garde Haute : armes lourdes, flottes et escadrons » (TRV-M5) — 28/11/2026
- § 295 · Traveller — vidéo des cinq ateliers du vaisseau — 30/11–01/12/2026
- § 314 · Consolidation NOC, Traveller et six campagnes de test — 03/12/2026
- § 339 · Relecture du corpus *Garde Haute* de Traveller (20 sur 20) ; SRD 2d20 et YZE relus le 13/12 — 09/12/2026
- § 374 · Traveller — sous-site des Mondes de Karic — 26/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Un champ nombre affiche 0 au lieu de vide : le niveau de compétence se saisit en texte.
- `pistesDeSante` ne s'élargit pas ; le livre porte un filigrane ; page PDF = imprimée + 1 ; rendre une page par pdfjs.
- Un module a dépassé 64 commandes : gestes regroupés sous `flotte` (28/11).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de Traveller"
    filters:
      and:
        - 'jeux.contains("Traveller")'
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
