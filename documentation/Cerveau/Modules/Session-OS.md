---
title: Session-OS et la scène en cours
date: 2026-12-17
tags: [cerveau, module]
---

# Session-OS et la scène en cours

Le cockpit du meneur pendant la partie : la séance, la scène en cours, les PJ présents.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur, en séance ; la tablette du meneur en reprend une partie.

## Les guides

- [📅 Session-OS — le cockpit](../../User%20Guides/10-Session-OS-le-cockpit.md)
- [🎬 L'écran « Scène en cours »](../../User%20Guides/15-Scene-en-cours.md)

## Le code

- `src/modules/session`
- `src/store/useSessionStore.ts`

## La documentation technique

- [session-os-modular-architecture.md](../../Technical%20Docs/session-os-modular-architecture.md)

## Les essais de bout en bout

- [ouvrirUneScene.spec.ts](../../../e2e/ouvrirUneScene.spec.ts)
- [secretsDeSeance.spec.ts](../../../e2e/secretsDeSeance.spec.ts)
- [semerUneCampagne.spec.ts](../../../e2e/semerUneCampagne.spec.ts)
- [contexteDuJeu.spec.ts](../../../e2e/contexteDuJeu.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 36 · ⭐ Le MJ Focus existait déjà — il lui manquait sa porte de sortie (2026-09-09)
- § 82 · ⭐ 76 % de l'état persisté étaient deux images en base64 (2026-09-18, après-midi)
- § 83 · ⭐ Le magasin de session sérialisait 1,9 Mo à chaque set() (2026-09-18, après-midi)
- § 131 · La trame prévue d'une séance montre toutes les scènes — 10/10/2026
- § 132 · La description des PNJ d'une séance se lit — 10/10/2026
- § 152 · Les secrets du meneur ne partent plus vers la table (S1, S2, S5) — 22/10/2026
- § 153 · Indices non révélés et notes du meneur écrites par un joueur (S3, S4) — 22/10/2026
- § 200 · Corriger GM-05 — secrets de séance conservés chez le MJ — 01/11/2026
- § 345 · PRV-02 : les champs réservés au meneur ne partent plus vers les tablettes ; couleurs de la carte du meneur — 09/12/2026

## Les pièges

- Le magasin de session sérialisait 1,9 Mo à chaque `set()` ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 83) : une image n'a rien à faire dans un magasin persisté ([données](../Lecons/Donnees-et-persistance.md)).
- Les secrets du meneur ne partent pas vers la table ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 152, 200, 345) : à chaque champ neuf, se demander qui le reçoit.
- Trois listes de ce qu'est une session, deux portes vers une scène : chercher les autres écrivains avant d'écrire ([méthode](../Lecons/Methode.md)).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Session-OS et la scène en cours"
    filters:
      and:
        - 'modules.contains("Session-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[données et persistance](../Lecons/Donnees-et-persistance.md) · [tablettes et réseau](../Lecons/Tablettes-et-reseau.md)

Related: [La Trame — actes et scènes](Trame.md) · [Le Journal de séance](Journal.md) · [Combat-OS](Combat-OS.md)
