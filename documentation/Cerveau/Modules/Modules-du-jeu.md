---
title: Les modules du jeu
date: 2026-12-17
tags: [cerveau, module]
---

# Les modules du jeu

Les modules propres à un jeu (MU/TH/UR d'Alien, LCARS de Star Trek, vaisseau de Traveller…), branchés par un contrat commun.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur (et sa tablette) ; parfois les joueurs.

## Les guides

- [🎲 Les jeux et leurs mécaniques](../../User%20Guides/53-Les-jeux-et-leurs-mecaniques.md)

## Le code

- `src/modules/modulesDuJeu`
- `outils/modules-du-jeu`

## La documentation technique

- [Contrat-des-modules-du-jeu.md](../../Architecture/Contrat-des-modules-du-jeu.md)

## Les essais de bout en bout

- [modulesDuJeuAlien.spec.ts](../../../e2e/modulesDuJeuAlien.spec.ts)
- [modulesDuJeuStarTrek.spec.ts](../../../e2e/modulesDuJeuStarTrek.spec.ts)
- [modulesDuJeuTabletteMeneur.spec.ts](../../../e2e/modulesDuJeuTabletteMeneur.spec.ts)
- [prereglagesAlien.spec.ts](../../../e2e/prereglagesAlien.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 162 · Alien A9 — le combat spatial — 23/10/2026
- § 163 · Alien A10 — préréglages et remise à zéro des modules — 23/10/2026
- § 233 · Les modules du jeu sur la tablette du meneur — 07/11/2026
- § 285 · Traveller — module « Vaisseau et sauts » (TRV-M1) — 27/11/2026
- § 286 · Traveller — module « Commerce et exploitation » (TRV-M2) — 28/11/2026
- § 287 · Traveller — module « Combat spatial et abordages » (TRV-M3) — 28/11/2026
- § 288 · Traveller — module « Atlas des mondes » (TRV-M4) — 28/11/2026
- § 289 · Traveller — « Garde Haute : armes lourdes, flottes et escadrons » (TRV-M5) — 28/11/2026
- § 290 · NOC — modules externes, premier lot « Bureau de l’Administration » — 28/11/2026
- § 291 · NOC-M2 — Sources et factions de la Cabale — 28/11/2026
- § 292 · NOC-M3 — Archives et cladogrammes — 28/11/2026
- § 293 · NOC-M4 — Éveil et Transcendance — 28/11/2026
- § 310 · Pendragon — modules PDR-M1 à M3 — 03/12/2026
- § 311 · Pendragon — modules PDR-M4 à M6 — 03/12/2026

## Les pièges

- Un manifeste tient 64 commandes ; au-delà, regrouper sous une commande à champ `geste`.
- Un module neuf prend l'habillage du module existant du même jeu ; ses feuilles vivent dans `outils/`.
- Piège Playwright : `getByLabel` sur un `<select>`.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Les modules du jeu"
    filters:
      and:
        - 'modules.contains("Modules-du-jeu")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[pilotes et jets](../Lecons/Pilotes-et-jets.md) · [interface et Stitch](../Lecons/Interface-et-Stitch.md)

Related: [Tablettes, Player Hub et télécommande](Tablettes.md) · [La Forge des systèmes et le corpus des règles](Forge-des-systemes.md)
