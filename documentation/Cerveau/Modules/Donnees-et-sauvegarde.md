---
title: Nexus-OS, sauvegarde et données
date: 2026-12-17
tags: [cerveau, module]
---

# Nexus-OS, sauvegarde et données

Emporter une campagne (Nexus-OS), la sauvegarde automatique, la purge et le ménage des médias.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur ; les agents avant de toucher un magasin persisté.

## Les guides

- [📦 Nexus-OS — export & import](../../User%20Guides/90-Nexus-OS-emporter-une-campagne.md)
- [🛟 La sauvegarde automatique](../../User%20Guides/91-Sauvegarde-automatique.md)

## Le code

- `electron/sauvegardeAutomatique.ts`
- `electron/nexus_bridge.ts`
- `src/services/purge`
- `src/utils/ecritureReserveeAuMJ.ts`
- `src/stores/nomsSansEcrivainNiLecteur.test.ts`

## La documentation technique

- [campaign-deletion-cascade.md](../../Technical%20Docs/campaign-deletion-cascade.md)
- [media-cleanup.md](../../Technical%20Docs/media-cleanup.md)

## Les essais de bout en bout

- [baseAncienne.spec.ts](../../../e2e/baseAncienne.spec.ts)
- [campagnesEtThemes.spec.ts](../../../e2e/campagnesEtThemes.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 42 · ⭐ La garde d'exécution sur le chemin de données (2026-09-12)
- § 43 · ⭐ La donnée gelée — un témoin pour les tests, et le premier test de migration (2026-09-12)
- § 69 · ✅ databases/ entre dans le filet — et le déclencheur qui n'aurait jamais tiré (2026-09-15, tard)
- § 81 · ⭐ Repartir de zéro sur un jeu ou une campagne — et la Forge qui enrichissait ce qu'on croyait effacé (2026-09-18)
- § 87 · ⛔ Light-OS et Sound-OS n'étaient dans AUCUNE sauvegarde — et les y mettre ne suffisait pas (2026-09-19)
- § 116 · La photo prise avant d'attendre — l'état en direct de la synchronisation Nexus (2026-09-25)
- § 323 · L'archive des médias prend ce que la campagne utilise — 06/12/2026

## Les pièges

- Toutes les leçons de [données et persistance](../Lecons/Donnees-et-persistance.md) s'appliquent ici d'abord.
- « Remplacer » dans Nexus réimporte **toute** la campagne ; ce n'est pas une remise à zéro partielle.
- L'archive des médias prend ce que la campagne utilise ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 323).
- La démonstration seule en mémoire peut être un GM-OS neuf **ou** une base mal relue : c'est le disque qui tranche, et le doute vaut non (`instantaneAvant`, § 1 bis du registre, 29/12/2026).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Nexus-OS, sauvegarde et données"
    filters:
      and:
        - 'modules.contains("Donnees-et-sauvegarde")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[données et persistance](../Lecons/Donnees-et-persistance.md) · [git et push](../Lecons/Git-et-push.md)

Related: [Interface, thème, réglages et Media Hub](Interface.md) · [Session-OS et la scène en cours](Session-OS.md)
