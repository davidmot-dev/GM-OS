---
title: Leçons — Windows et outillage
date: 2026-12-17
tags: [cerveau, lecon]
---

# Leçons — Windows et outillage

GM-OS se développe sous Windows 11 (préversion 26300), avec PowerShell 5.1 et Git Bash.

Chaque leçon a été payée une fois. Elles viennent de la mémoire de Claude (que Codex ne lit pas), du registre et des notes, recopiées ici le 17/12/2026.

## Lancer l'application depuis un shell d'agent

`env -u ELECTRON_RUN_AS_NODE npm run dev` ; sinon Electron tourne comme un simple Node et casse sur `import { app } from "electron"`.

*Source : mémoire de Claude.*

## PowerShell 5.1 n'est pas Bash

Pas de `&&` ; `git commit -F -` avec une here-string est lu comme un chemin : écrire le message dans un fichier puis `git commit -F fichier`. L'apostrophe typographique ferme une chaîne simple : écrire un script Node par here-string avec `$OutputEncoding` en UTF-8.

*Source : [skill campagne-de-recette](../../../.claude/skills/campagne-de-recette/SKILL.md).*

## Fins de ligne : CRLF invisible à grep

Le registre, `documentation/README.md` et le guide des essais sont en CRLF ; les notes récentes et le cerveau en LF ; le corpus des jeux en LF. Vérifier avant d'écrire : `tr -cd '\r' | wc -c`. ⛔ Sous Git Bash, `sed -i` retire les CRLF même quand il ne remplace rien (le registre, le 17/12) : modifier un fichier CRLF par Python avec `newline=""`, et recompter les `\r` après.

*Source : mémoire de Claude, COC et Degenesis.*

## Python ne lit pas les chemins accentués du NAS

Copier d'abord le livre dans un dossier de travail par PowerShell `Copy-Item -LiteralPath`, lire avec Python en `-I`, effacer la copie ensuite. Sortie en UTF-8 : `sys.stdout.reconfigure(encoding='utf-8')`.

*Source : Degenesis, 30/10/2026.*

## Les plugins de Claude Code

Claude-Mem n'a jamais capturé (Bun absent, constaté le 17/11) ; en cas de conflit, la mémoire de Claude et le registre font foi. Strix n'est installé qu'en skills.

*Source : 03/11/2026.*

## L'installation réelle de la table avant tout diagnostic

Zenbook Duo (deux écrans 1440×900) et deux écrans de table ; Music-OS en Bluetooth. Deux enceintes Bluetooth = deux flux A2DP sur une seule radio : c'était la cause du son saccadé ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 111). Une information sur l'installation vaut dix hypothèses sur le code.

*Source : [Tour de contrôle audio](../../User%20Guides/70-Tour-de-controle-audio.md).*

## Les fichiers de travail sont archivés, pas perdus

Les anciens `tmp/`, `scratch/` et journaux sont dans `C:\Projet_David\GM-OS-archives\2026-12-16\` (avec `LIRE-MOI.md` et l'inventaire) ; les notes d'avant décembre dans `Planning/Archive/`. Chercher là avant de dire « perdu ».

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 357.*

## Qui a écrit ce fichier ? Le propriétaire, puis les journaux de Codex

Un fichier ou un dossier inexpliqué dit d'abord quel compte l'a créé : `(Get-Acl <chemin>).Owner`. Le propriétaire `CodexSandboxOffline` désigne le bac à sable de Codex, un compte qui n'a pas de profil Windows. Les journaux de Codex (`~/.codex/sessions/AAAA/MM/JJ/*.jsonl`, ou `.jsonl.zst` pour les plus vieux, que lit `compression.zstd` de Python 3.14) disent ensuite ce qu'il lançait, à la seconde près.

C'est ainsi qu'ont été expliqués les 25 dossiers illisibles de la racine. Le correcteur orthographique de Chromium les créait dans le dossier courant des Electron d'essai. Depuis le 18/12, `e2e/lancerGmOs.ts` lance Electron depuis le profil jetable.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 1 bis (16/12, diagnostiqué le 18/12).*

Related: [données et persistance](Donnees-et-persistance.md) · [essais et vérification](Essais-et-verification.md) · [git et push](Git-et-push.md) · [tablettes et réseau](Tablettes-et-reseau.md) · [les leçons](INDEX.md)
