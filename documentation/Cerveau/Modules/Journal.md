---
title: Le Journal de séance
date: 2026-12-17
tags: [cerveau, module]
---

# Le Journal de séance

Ce qui s'est passé : jets, scènes, combats, historique des fiches, compte rendu de séance.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur, pendant et après la séance.

## Les guides

- [📓 Le Journal de séance](../../User%20Guides/14-Journal-de-seance.md)

## Le code

- `src/modules/journal`
- `src/store/leJournalEstSauvegarde.test.ts`

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 45 · ⭐ La trame écrit au journal, et le filet retrouve sa prise (2026-09-12)
- § 154 · L'historique des fiches au journal (H1) ; les réserves au pupitre (C1) — 22/10/2026

## Les pièges

- Le motif récurrent du module : plusieurs écrivains pour une même donnée (onzième lecteur dissident de la santé).
- `tsc --noEmit` ne vérifie rien ici : `npx tsc -b` ([essais](../Lecons/Essais-et-verification.md)).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Le Journal de séance"
    filters:
      and:
        - 'modules.contains("Journal")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[méthode](../Lecons/Methode.md) · [essais et vérification](../Lecons/Essais-et-verification.md)

Related: [Session-OS et la scène en cours](Session-OS.md) · [La Trame — actes et scènes](Trame.md) · [Dice-OS — le pupitre de dés](Dice-OS.md)
