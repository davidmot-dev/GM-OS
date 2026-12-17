---
title: L'Oracle, Cortex-OS et l'IA
date: 2026-12-17
tags: [cerveau, module]
---

# L'Oracle, Cortex-OS et l'IA

Poser une question au corpus des règles (Oracle, RAG, NotebookLM), le Cortex tactique, les modèles locaux et la génération d'image.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur.

## Les guides

- [🧠 Oracle IA](../../User%20Guides/80-Oracle-poser-une-question.md)
- [📓 Oracle & NotebookLM](../../User%20Guides/81-Oracle-le-pont-NotebookLM.md)
- [🧠 Cortex — l'assistant tactique](../../User%20Guides/82-Cortex-OS.md)
- [⚔️ Cortex — manuel détaillé](../../User%20Guides/83-Cortex-OS-aide-memoire.md)
- [📔 Nexus Wiki — votre coffre Obsidian](../../User%20Guides/84-Nexus-Wiki-coffre-Obsidian.md)
- [🔗 Synergie IA ↔ Obsidian](../../User%20Guides/85-Nexus-Wiki-et-l-Oracle.md)

## Le code

- `src/modules/ai`
- `src/modules/tactical-ai`
- `electron/RAGEngine.ts`
- `electron/ragIgnore.ts`
- `electron/clesDesFournisseurs.ts`

## La documentation technique

- [AI_Persona_System_Technical_Doc.md](../../Technical%20Docs/AI_Persona_System_Technical_Doc.md)
- [hybrid-ai-architecture.md](../../Technical%20Docs/hybrid-ai-architecture.md)

## Les essais de bout en bout

- [modulesIa.spec.ts](../../../e2e/modulesIa.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 65 · ⭐ La vision devient locale — et le fil qui manquait depuis toujours (2026-09-15)
- § 89 · ⭐ L'IA compose un éclairage pour une scène de la trame (2026-09-19)
- § 327 · L'Oracle ouvre le livre à la page (livré) — 06/12/2026

## Les pièges

- Un `.md` posé dans `docs/` entre dans les réponses de l'Oracle, sauf `.ragignore`.
- Un modèle pour préparer, un autre pour jouer ; la contrainte de 20 lignes ne vaut que pour le modèle de séance (décision du 03/10).
- L'Oracle ouvre le livre à la page ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 327).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "L'Oracle, Cortex-OS et l'IA"
    filters:
      and:
        - 'modules.contains("Oracle-et-IA")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[IA, Oracle et Forge](../Lecons/IA-et-Oracle.md)

Related: [La Forge des systèmes et le corpus des règles](Forge-des-systemes.md) · [La Forge de campagne](Forge-de-campagne.md) · [NPC-OS — les personnages](NPC-OS.md)
