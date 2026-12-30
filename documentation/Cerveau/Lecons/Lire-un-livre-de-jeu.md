---
title: Leçons — lire un livre de jeu
date: 2026-12-17
tags: [cerveau, lecon]
---

# Leçons — lire un livre de jeu

Le livre et son errata font foi, pas le carnet NotebookLM. La procédure est le skill [relire-un-corpus](../../../.claude/skills/relire-un-corpus/SKILL.md).

Chaque leçon a été payée une fois. Elles viennent de la mémoire de Claude (que Codex ne lit pas), du registre et des notes, recopiées ici le 17/12/2026.

## Où est le livre

`docs/systems/<jeu>/livres.json` : chemin sur le NAS, décalage (page PDF = imprimée + décalage), errata. Le lire avant de demander où est un PDF. GM-OS garde le chemin, jamais une copie ; ⛔ jamais de PDF dans `docs/`.

*Source : décision de David du 06/11, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 220.*

## Deux PDF du même livre dans un dossier

Warhammer : `Livre de base.pdf` et `Warhammer 4 - Livre de base.pdf` sont deux traductions. Vingt et une fiches ont été forgées sur la mauvaise, jambes interverties comprises. Dès la **première** fiche, comparer son en-tête `sources:` au `chemin` de `livres.json`.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 386, 30/12/2026.*

## Le texte extrait ment

Des livres ont deux couches de texte (Blade Runner : dédoublonner) ; pypdf perd des colonnes et des encadrés (RuneQuest) ; le texte des tables mêle les colonnes (Rêve de Dragon). Une table se lit **en image** (rendre la page) avant d'être citée.

*Source : Blade Runner, RuneQuest, Rêve de Dragon.*

## Chercher dans le livre entier avant de retirer

Les règles sont éparpillées (résumé de chapitre, encadrés, chapitre du meneur, talents) : `grep` sur tout le texte, avec plusieurs formulations, avant tout « retiré, introuvable ».

*Source : Dune, 24/10/2026.*

## Les règles d'un scénario ne sont pas des règles générales

Le carnet avait promu en règles ce qu'un scénario d'introduction fixait (« Assoiffé sans distille », « le ver arrive après trois rounds »).

*Source : Dune, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 173.*

## Recaler les pages sur les marqueurs du PDF

Les numéros cités par le carnet glissent ; le décalage se vérifie sur une page du PDF, pas sur une table des matières.

*Source : Dune, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 173.*

## Le livre complet, pas l'extrait

`docs/Reference/<jeu>/` ne tient parfois qu'un extrait (COC : trois pages) ; le livre complet est sur le NAS.

*Source : COC, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 193.*

Related: [données et persistance](Donnees-et-persistance.md) · [essais et vérification](Essais-et-verification.md) · [Windows et outillage](Windows-et-outillage.md) · [git et push](Git-et-push.md) · [les leçons](INDEX.md)
