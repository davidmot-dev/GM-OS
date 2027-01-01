---
title: Les fiches de personnage HTML
date: 2026-12-17
tags: [cerveau, module]
---

# Les fiches de personnage HTML

La fiche HTML d'un jeu, affichée et alimentée par GM-OS, un fichier par PJ.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur et les joueurs (sur la tablette).

## Les guides

- [📄 La fiche de personnage HTML](../../User%20Guides/63-Fiche-de-personnage-HTML.md)
- [🧮 Moteur de calcul des fiches](../../User%20Guides/51-Formules-de-fiche.md)

## Le code

- `src/modules/fiches`
- `docs/fiches/Character_Sheet_Manager.html`
- `outils/fiches/alleger_les_fonds.mjs`

## La documentation technique

- [Character_Sheet_Technical_Doc.md](../../Technical%20Docs/Character_Sheet_Technical_Doc.md)
- [Flux-des-constructeurs.md](../../Architecture/Flux-des-constructeurs.md)

## Les essais de bout en bout

- [transformationDuPersonnage.spec.ts](../../../e2e/transformationDuPersonnage.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 140 · Fiche Nephilim — sept pages de personnage et Sciences occultes — 17/10/2026
- § 144 · Crimes — fiche HTML raccordée au pilote — 19/10/2026
- § 280 · Traveller — les chiffres de la fiche HTML lisibles — 27/11/2026
- § 281 · Crimes, Dune et Star Trek — les chiffres des fiches HTML lisibles — 27/11/2026
- § 330 · Le poids du moteur des fiches (livré, essayé par David le 07/12) — 07/12/2026
- § 343 · Maléfices relié : fiches au moteur, correspondance, pilote 2.1.0 ; min et max dans les formules — 09/12/2026
- § 389 · Warhammer — un nom choisi dans une liste du jeu remplit sa ligne (`referentielRemplit`, `remplirParLeReferentiel.ts`). Piège : trois écrans l'affichent (PJ, PNJ, tablette), chacun écrit à sa façon ; un quatrième devra passer `remplir` à `ChampDuReferentiel` — 01/01/2027
- § 348 · Le portrait d'un personnage prend le style de son jeu — 11/12/2026
- § 360 · Arkeos Adventures fini — fiche HTML au moteur 35, correspondance 45/45 — 17/12/2026
- § 361 · Arkeos 2.1.0 — un menu qui remplit d'autres champs (`remplit` : l'Archétype pose les Traits) — 18/12/2026
- § 386 · Warhammer — fiche HTML au moteur 36, correspondance 325 clés sur 393 ; une ligne libre dit sa Caractéristique par son nom — 31/12/2026

## Les pièges

- La couture est `window.RPGSheet` + `postMessage` ; la fiche est un moteur qui garde sa bibliothèque.
- Toucher au moteur, c'est lancer aussi les gardes `electron/` et `alleger_les_fonds.mjs` (push refusé le 07/12).
- La dernière écriture gagne entre GM-OS et la fiche (décision du 03/10).
- Une saisie part vers la fiche HTML après « Sauvegarder » : à un « ça ne se répercute pas », demander d'abord si la fiche a été sauvegardée (Nephilim, 17/10).
- Un champ nombre affiche 0 au lieu de vide : un niveau de compétence se saisit en texte (Traveller).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Les fiches de personnage HTML"
    filters:
      and:
        - 'modules.contains("Fiches-de-personnage")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[interface et Stitch](../Lecons/Interface-et-Stitch.md) · [pilotes et jets](../Lecons/Pilotes-et-jets.md)

Related: [NPC-OS — les personnages](NPC-OS.md) · [La Forge des systèmes et le corpus des règles](Forge-des-systemes.md) · [Tablettes, Player Hub et télécommande](Tablettes.md)
