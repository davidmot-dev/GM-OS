---
title: Deck-OS — les cartes
date: 2026-12-17
tags: [cerveau, module]
---

# Deck-OS — les cartes

Les paquets de cartes du jeu, créés à la main ou importés d'un PDF ou d'images, les mains des joueurs, le don entre joueurs (Torg, Blade Runner…).

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur et les joueurs (onglet Cartes de la tablette).

## Les guides

- [Deck-OS](../../User%20Guides/37-Deck-OS-les-cartes.md)

## Le code

- `src/modules/session/components/DeckPlayer.tsx`
- `src/modules/session/components/DeckLibrary.tsx`
- `src/modules/session/logic/mainsDuPaquet.ts`
- `src/modules/session/logic/paquetsDuJeu.ts`
- `src/modules/session/logic/sensDesCartes.ts` — à l'endroit ou inversée (tarots)
- `src/modules/session/import/` — l'import d'un PDF ou d'images
- `electron/paquetsImportes.ts` — seul écrivain des images importées
- `src/types/deck.types.ts`
- `src/components/hub/HubMainDeCartes.tsx`

## La documentation technique

- [Deck-OS_Technical_Doc.md](../../Technical%20Docs/Deck-OS_Technical_Doc.md)
- [deck-os-technical.md](../../Technical%20Docs/deck-os-technical.md) — dont les paquets importés

## Les essais de bout en bout

- [deckOs.spec.ts](../../../e2e/deckOs.spec.ts)
- [importDePaquet.spec.ts](../../../e2e/importDePaquet.spec.ts)
- [paquetImporteJoueurs.spec.ts](../../../e2e/paquetImporteJoueurs.spec.ts)
- [sensDeTirage.spec.ts](../../../e2e/sensDeTirage.spec.ts)
- [paquetManuelAuHub.spec.ts](../../../e2e/paquetManuelAuHub.spec.ts)
- [paquetImporteDansLArchive.spec.ts](../../../e2e/paquetImporteDansLArchive.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 60 · ⛔ La tablette offrait les paquets d'un autre jeu (2026-09-14)
- § 231 · Torg Eternity — Atouts, échanges, Lois et Sbires — 07/11/2026
- § 381 · Deck-OS — importer un paquet depuis un PDF ou des images — 28/12/2026
- § 382 · Deck-OS — le sens de tirage d'une carte — 28/12/2026

## Les pièges

- Cinq décisions de David (quatrième tas, le paquet détient la vérité…) : voir les [décisions](../Decisions/INDEX.md).
- Trois couches d'autorisation : « réservé aux rôles » signalait une déclaration oubliée, pas un refus à tort.
- La liste « Donner à » du meneur ne filtre **pas** par connexion, exprès. Un paquet se filtre par jeu **et** par ouverture : règle unique dans `paquetsDuJeu.ts` ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 60).
- Les fiches de **tous** les paquets partent aux tablettes, fermés compris : rien de secret dans `cardMetadata` (§ 381).
- Le sens d'une carte voyage au bout de l'adresse de l'image (`#inversee`) : la retirer avant de charger, sinon `gmos://` ne trouve pas le fichier (§ 382).
- Le formulaire d'un paquet renvoie **tous** ses champs : comparer avant de remettre à zéro, ne pas se fier à la présence d'un champ (28/12, `updateDeck`).
- L'image d'une carte s'affiche par `ResolvedImage`, jamais par un `<img>` qui écrit l'adresse en dur : un paquet importé n'est pas dans `public/` (§ 381).
- Les images d'un paquet importé ne s'effacent que sur un geste du meneur (`effacerLesImages`), jamais en observant `decks` : une liste vide par accident effacerait tout (§ 381).
- À l'import d'un pilote, ce que le poste possède déjà passe avant l'archive : elle n'a pas le texte des cartes, et l'écrire vide effacerait la dernière copie (§ 381).
- Torg : rôles `action` et `destin` ; la carte d'Action se décrit une fois.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Deck-OS — les cartes"
    filters:
      and:
        - 'modules.contains("Deck-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[tablettes et réseau](../Lecons/Tablettes-et-reseau.md)

Related: [Clock-OS — horloges, jauges et calendriers](Clock-OS.md) · [Tablettes, Player Hub et télécommande](Tablettes.md)
