---
title: Leçons — IA, Oracle et Forge
date: 2026-12-17
tags: [cerveau, lecon]
---

# Leçons — IA, Oracle et Forge

L'Oracle lit le corpus `docs/` ; la Forge Système fabrique les pilotes depuis les livres.

Chaque leçon a été payée une fois. Elles viennent de la mémoire de Claude (que Codex ne lit pas), du registre et des notes, recopiées ici le 17/12/2026.

## Parler à Ollama

`think:false`, schéma JSON imposé, `keep_alive` au premier niveau de la requête. Un préchauffage sur une autre fenêtre de contexte que la requête recharge le modèle. `lfm2.5` écrit sa réflexion dans la réponse : `electron/retirerLaReflexion.ts` la retire. `~/ollama_debug.log` tranche.

*Source : mémoire de Claude.*

## NotebookLM : « INVALID_ARGUMENT » = question trop longue

Pas le compte ni les sources. La limite est en tokens : garder la question sous 3 594 caractères.

*Source : [guide 81](../../User%20Guides/81-Oracle-le-pont-NotebookLM.md), 09/11/2026.*

## La racine du corpus

Un coffre Obsidian remplaçait la racine documentaire ; le Nexus Wiki est une seconde racine, additive, éteinte par défaut. Plafond RAG : 4 000. ⛔ Une jonction Windows n'indexe rien, en silence. Un `.md` posé dans `docs/` entre dans les réponses de l'Oracle, sauf `.ragignore`.

*Source : [guide 85](../../User%20Guides/85-Nexus-Wiki-et-l-Oracle.md).*

## La Forge enrichit au lieu de doubler

Depuis le 16/08. Ce qui décide du **compte** s'énonce avant ce qui décide du **contenu** ; une consigne noyée est une consigne perdue ; un contrôle qui se trompe est pire qu'un contrôle absent.

*Source : [guide 50](../../User%20Guides/50-Forge-des-systemes.md).*

## Un pilote forgé se vérifie par un jet préparé

Un pilote « seuil + réserve » forgé sur un jeu à **somme** réussissait tout (Barbarians of Lemuria) ; un autre exigeait 10 réussites d'un d20 (COC) ; un autre ne lançait aucun dé (Degenesis). Préparer un jet avec `preparerLeJet` (`src/modules/dice/DescripteurDeJet.ts`) avant tout.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 184, 188, 193.*

## La génération d'image

Cloudflare Workers AI, branché le 15/08 ; les générateurs échouaient en silence jusqu'au 16/09. Le jeton suit le chemin du trousseau.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 70.*

Related: [données et persistance](Donnees-et-persistance.md) · [essais et vérification](Essais-et-verification.md) · [Windows et outillage](Windows-et-outillage.md) · [git et push](Git-et-push.md) · [les leçons](INDEX.md)
