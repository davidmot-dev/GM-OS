---
title: Interface, thème, réglages et Media Hub
date: 2026-12-17
tags: [cerveau, module]
---

# Interface, thème, réglages et Media Hub

Les thèmes de base et ceux des jeux, les deux régimes (atelier, table), les surcouches, la recherche et le Media Hub.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur ; les agents avant tout écran neuf.

## Les guides

- [⚙️ Paramètres](../../User%20Guides/93-Reglages-et-theme-du-jeu.md)
- [🎨 Créer un thème de jeu à partir d'images](../../User%20Guides/95-Creer-un-theme-de-jeu.md)
- [🔍 Recherche universelle](../../User%20Guides/94-Recherche-universelle.md)
- [🗄️ Médiathèque (Media Hub)](../../User%20Guides/92-Media-Hub.md)

## Le code

- `src/theme`
- `src/components/niveauxDesSurcouches.ts`
- `src/hooks/useFermetureParEchap.ts`
- `src/components/media`

## La documentation technique

- [Cahier-des-charges-theme-de-jeu.md](../../Architecture/Cahier-des-charges-theme-de-jeu.md)
- [Pipeline-des-themes.md](../../Architecture/Pipeline-des-themes.md)

## Les essais de bout en bout

- [ecransDeReference.spec.ts](../../../e2e/ecransDeReference.spec.ts)
- [personnalites.spec.ts](../../../e2e/personnalites.spec.ts)
- [apparenceTablettesT1.spec.ts](../../../e2e/apparenceTablettesT1.spec.ts)
- [saisiesDesSurcouches.spec.ts](../../../e2e/saisiesDesSurcouches.spec.ts)
- [vitrine.spec.ts](../../../e2e/vitrine.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 2 · Ce qui se décide à la table — axe N.3
- § 26 · ⛔ Les documents Markdown n'obéissaient à aucune bande de taille (2026-09-06)
- § 28 · ⭐ Des tailles nommées, jusqu'à 200 % (2026-09-06)
- § 54 · ⭐ Échap ferme les surcouches — la famille entière, pas l'écran signalé (2026-09-13)
- § 75 · ⭐ Le Media Hub — un menu qui passait dessous, et une recherche invisible (nuit du 2026-09-16 au 17)
- § 76 · ⭐ La refonte de l'interface — ouverte le 2026-09-17, phases 0 à 6 faites le 2026-10-03 — reste la séance jouée
- § 96 · ⭐ Les étiquettes du Media Hub — empêcher le doublon, et réparer celui qui est là (2026-09-21)
- § 353 · La taille des chiffres et du code (.font-mono) — 13/12/2026

## Les pièges

- Un écran neuf passe d'abord par Stitch ; deux gardes à pixel constant ; 1 rem vaut 13,6 px : voir [interface et Stitch](../Lecons/Interface-et-Stitch.md).
- Les thèmes des jeux viennent de *RPG Theme Builder* (ChatGPT), pas de ce dépôt.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Interface, thème, réglages et Media Hub"
    filters:
      and:
        - 'modules.contains("Interface")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[interface et Stitch](../Lecons/Interface-et-Stitch.md)

Related: [Tablettes, Player Hub et télécommande](Tablettes.md) · [Image-OS — la régie visuelle](Image-OS.md) · [Nexus-OS, sauvegarde et données](Donnees-et-sauvegarde.md)
