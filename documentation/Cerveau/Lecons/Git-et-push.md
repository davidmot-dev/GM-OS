---
title: Leçons — git et push
date: 2026-12-17
tags: [cerveau, lecon]
---

# Leçons — git et push

Une première sauvegarde automatique a vidé l'application par `git stash` et `git checkout`. Depuis, aucune commande git qui écrit sans demande explicite de David.

Chaque leçon a été payée une fois. Elles viennent de la mémoire de Claude (que Codex ne lit pas), du registre et des notes, recopiées ici le 17/12/2026.

## Aucune commande git qui écrit sans demande

`commit`, `push`, `stash`, `checkout`, `reset`, `rebase`, `worktree`, `clean`. La lecture (`status`, `diff`, `log`) est permise. Garde : `.claude/hooks/garde-git.mjs`, qui lit le texte des commandes, pas leur effet.

*Source : [AGENTS.md](../../../AGENTS.md).*

## Vérifier ce que le push enverra

Un push envoie toute la branche `production`, Codex y commite aussi. `git fetch` puis `git log origin/production..production` : s'il y a des commits qui ne sont pas les siens, le dire et attendre.

*Source : mémoire de Claude, 04/12/2026.*

## Le push lance la validation complète

Le crochet `pre-push` lance types, suites et gardes : environ quinze minutes aujourd'hui. Le lancer une seule fois, en arrière-plan, sans délai ni arrêt ; ne rien commiter pendant (le transport relit la branche, crochet corrigé le 16/12). `git ls-remote origin refs/heads/production` fait foi.

*Source : [passation § 6](../../Planning/2026-10-04-passation-claude-codex.md).*

## Ce qui ne part jamais dans un commit

`output/` est hors du dépôt depuis le 04/12 ; `Export Dirvers/` et les changements des autres (Codex, David) ne sont pas à soi : un seul écrivain par fichier.

*Source : [AGENTS.md](../../../AGENTS.md).*

## Pilotes à réimporter

Ils se livrent dans `Export Dirvers/corriges/`, avec un lien vers [AGENTS.md](../../../AGENTS.md) dans les consignes de réimport ; une copie dans `output/` ne suffit pas. Un dossier `corriges/` vidé se reprend dans git (Symbaroum, 23/10).

*Source : consigne de David du 04/11/2026.*

## Un dossier renommé à la main se lit par les empreintes

Git montre un dossier renommé hors de git comme des suppressions plus des fichiers neufs. Pour séparer les vrais déplacements des ajouts, comparer l'empreinte de l'ancien fichier (`git rev-parse HEAD:<chemin>`) au SHA-1 du nouveau (`git hash-object`). Sur `docs/Reference`, le 18/12, il y avait 62 renommages et 60 nouveaux fichiers ; David a choisi de ne commiter que les renommages.

*Source : [note du 18/12](../../Planning/2026-12-18-etat-et-reprise.md), [registre](../../Planning/2026-08-23-chantiers-gares.md) § 357.*

Related: [données et persistance](Donnees-et-persistance.md) · [essais et vérification](Essais-et-verification.md) · [Windows et outillage](Windows-et-outillage.md) · [tablettes et réseau](Tablettes-et-reseau.md) · [les leçons](INDEX.md)
