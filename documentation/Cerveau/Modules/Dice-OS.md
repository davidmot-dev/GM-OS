---
title: Dice-OS — le pupitre de dés
date: 2026-12-17
tags: [cerveau, module]
---

# Dice-OS — le pupitre de dés

Préparer, lancer, lire et projeter un jet selon le pilote du jeu ; jets demandés et cachés.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur et les joueurs (tablette).

## Les guides

- [🎲 Dice-OS](../../User%20Guides/34-Dice-OS-le-pupitre.md)
- [🎲 Projection des dés](../../User%20Guides/35-Projeter-un-jet.md)

## Le code

- `src/modules/dice`
- `src/modules/dice/DescripteurDeJet.ts`
- `src/stores/useDiceStore.ts`

## La documentation technique

- [Dice_Projection_Technical_Doc.md](../../Technical%20Docs/Dice_Projection_Technical_Doc.md)
- [Rule_Engine_Technical_Doc.md](../../Technical%20Docs/Rule_Engine_Technical_Doc.md)

## Les essais de bout en bout

- [diceOs.spec.ts](../../../e2e/diceOs.spec.ts)
- [derouleDuJet.spec.ts](../../../e2e/derouleDuJet.spec.ts)
- [jetsDemandesEtCaches.spec.ts](../../../e2e/jetsDemandesEtCaches.spec.ts)
- [jetDeMaleficesSurLaTablette.spec.ts](../../../e2e/jetDeMaleficesSurLaTablette.spec.ts)
- [jetDeWarhammerSurLaTablette.spec.ts](../../../e2e/jetDeWarhammerSurLaTablette.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 79 · ⭐ « Les dés en 3D sont affreux » — quatre manques, dont trois ne se règlent pas (2026-09-17, nuit)
- § 129 · Cadrage du dernier jet dans le manuel — 09/10/2026
- § 147 · L'onglet « Lancer un test », fiche du meneur et tablette — 22/10/2026
- § 154 · L'historique des fiches au journal (H1) ; les réserves au pupitre (C1) — 22/10/2026
- § 243 · Jets demandés et jets cachés — idées reprises de GM Codex, lot 1 — 11/11/2026
- § 244 · Rappel d'un jet dû par une jauge — idées reprises de GM Codex, lot 2 — 11/11/2026
- § 360 · Arkeos Adventures fini — `jet.arkeos`, une mise sans dé — 17/12/2026
- § 361 · Arkeos 2.1.0 — le Souvenir prend son point d'Intrigue, l'étape « Miser », la mise bornée — 18/12/2026
- § 393 · Shaan — `jet.shaan` à venir, trois d10 lus de 0 à 9 et le puisage après le jet, spécifiés — 02/01/2027
- § 386 · Warhammer — `jet.warhammer`, le d100 en Degrés de Réussite — 30/12/2026
- § 389 · Warhammer — la carte Corruption, le Sombre Pacte sous un Test raté, les blocs de la prière, du Sort et de ses Dégâts — 31/12/2026. Piège : deux `ecrireSurLaFiche` dans le même geste, l'éditeur de fiche perd la première ; réunir les champs

## Les pièges

- Dans `PanneauDeJet.tsx`, `redire` répond au Test demandé par le meneur, et le ferme. Une dépense ou une remarque passe `horsDuJet` (§ 386).
- Le titre d'un jet au journal est le nom de la **composante**. Un jeu qui n'en a qu'une (« Test », Warhammer) doit y mettre le nom du champ, sinon tous ses jets portent le même titre (§ 386).
- « Qui d'autre lance ce jet ? » — six fois le chemin s'est arrêté avant le moteur, et un jet faux ne se voit jamais en séance.
- Dés échelonnés de Blade Runner : A = D12 … D = D6, un 10+ vaut deux.
- Le d100 du moteur est deux d10 : lire `total`.
- Les dés 3D : quatre manques, dont trois ne se règlent pas ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 79).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Dice-OS — le pupitre de dés"
    filters:
      and:
        - 'modules.contains("Dice-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[pilotes et jets](../Lecons/Pilotes-et-jets.md)

Related: [Combat-OS](Combat-OS.md) · [La Forge des systèmes et le corpus des règles](Forge-des-systemes.md) · [Le Journal de séance](Journal.md)
