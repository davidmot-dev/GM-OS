---
title: RuneQuest
date: 2026-12-17
tags: [cerveau, jeu]
---

# RuneQuest

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- **La présentation sur le site Karic** : [publication commune OneDrive](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

- **Le pilote**, dernier corrigé : [RuneQuest-2.8.0.gmos-driver](../../../Export%20Dirvers/corriges/RuneQuest-2.8.0.gmos-driver) (à réimporter par la Forge).
- **Le manuel du meneur** : [54-Jeu-RuneQuest](../../User%20Guides/54-Jeu-RuneQuest.md).
- **Le guide des joueurs** : [10-Jeu-RuneQuest](../../Player%20Guides/10-Jeu-RuneQuest.md).
- **La synthèse des pilotes**, section « RuneQuest » : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- **Le corpus** de l'Oracle : `docs/systems/runequest/` ; les livres et leur décalage : [livres.json](../../../docs/systems/runequest/livres.json).
- **Les outils** du pilote, de la fiche et des captures : `outils/runequest`.
- Piège du combat : les points de vie d'un PNJ se lisent sur sa fiche au passage du round (`totalDuCombattant`). Un soin à la carte doit donc l'écrire, par `handleApplyImpact` (corrigé le 31/12/2026, registre § 1 bis).

## Les dossiers de chantier

- [2026-10-30-fiche-runequest-studio.md](../../Planning/2026-10-30-fiche-runequest-studio.md)
- [2026-10-30-runequest-identite-et-banniere.md](../../Planning/2026-10-30-runequest-identite-et-banniere.md)
- [2026-12-04-runequest-combat-spirituel.md](../../Planning/2026-12-04-runequest-combat-spirituel.md)
- [2026-12-04-runequest-frapper-un-esprit.md](../../Planning/2026-12-04-runequest-frapper-un-esprit.md)
- [2026-12-05-runequest-blessures-qui-durent.md](../../Planning/2026-12-05-runequest-blessures-qui-durent.md)
- [2026-12-05-runequest-la-saison.md](../../Planning/2026-12-05-runequest-la-saison.md)
- [2026-12-05-runequest-possession-et-exorcisme.md](../../Planning/2026-12-05-runequest-possession-et-exorcisme.md)
- [2026-12-06-runequest-bestiaire-des-esprits.md](../../Planning/2026-12-06-runequest-bestiaire-des-esprits.md)
- [2026-12-15-karic-sites-runequest.md](../../Planning/2026-12-15-karic-sites-runequest.md)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 187 · RuneQuest fini — pilote 2.1.0, d100 en cinq niveaux, coups localisés — 30/10/2026
- § 199 · Analyse des améliorations RuneQuest, Degenesis, COC et Shadowrun — 01/11/2026
- § 201 · RuneQuest RQ-A2 — PV de la cible au panneau de jet — 01/11/2026
- § 202 · RQ-A1 — campagnes RuneQuest alignées sur 2.1.0 — 01/11/2026
- § 205 · RuneQuest RQ-A3 et RQ-A4 — dégâts de l'attaque et rangs d'action — 03/11/2026
- § 206 · RuneQuest RQ-A5 et RQ-A6 — attributs calculés, magie, inspiration et expérience — 03/11/2026
- § 315 · RuneQuest — le combat spirituel dans Combat-OS (clos, essayé par David) — 04/12/2026
- § 316 · RuneQuest — frapper un esprit, et le butin de l'esprit vaincu — 04/12/2026
- § 317 · RuneQuest — les blessures qui durent — 05/12/2026
- § 319 · RuneQuest — possession et exorcisme — 05/12/2026
- § 320 · RuneQuest — la saison, entre les aventures — 05/12/2026
- § 325 · RuneQuest — le bestiaire des esprits (livré, essai validé par David le 20/12/2026) — 06/12/2026

- § 380 · Présentations OneDrive — tous les sous-sites — 28/12/2026

## Les pièges propres au jeu

- Le d100 est deux d10 : lire `total`.
- pypdf perd des colonnes de ce livre : rendre la page avant de déclarer une règle absente.
- Coups localisés : membre au double par coup, zones vitales en cumulé.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce jeu, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Notes de RuneQuest"
    filters:
      and:
        - 'jeux.contains("RuneQuest")'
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
