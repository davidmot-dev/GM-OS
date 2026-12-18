# AGENTS.md — consignes pour tout agent qui travaille dans ce dépôt

GM-OS est une application Electron de meneur de jeu de rôle, écrite et maintenue avec David (le
meneur, propriétaire du dépôt) et Claude Code. Ce fichier est lu automatiquement par les agents
qui le connaissent, comme Codex. Il dit surtout **ce qu'il ne faut pas faire**, et pourquoi. **En
cas de doute, demande à David avant d'agir.**

> 🔁 **Reprendre le travail de l'autre agent** (Claude Code ↔ Codex) : lire d'abord
> [`documentation/Planning/2026-10-04-passation-claude-codex.md`](documentation/Planning/2026-10-04-passation-claude-codex.md)
> — l'ordre de lecture, le protocole de passation, les commandes et les pièges. L'état des
> chantiers vit dans le registre
> [`documentation/Planning/2026-08-23-chantiers-gares.md`](documentation/Planning/2026-08-23-chantiers-gares.md).

> Les thèmes de jeu ne sont **pas** construits ici : ils viennent de *RPG Theme Builder*, dans
> ChatGPT. Leur contrat est
> [`documentation/Architecture/Cahier-des-charges-theme-de-jeu.md`](documentation/Architecture/Cahier-des-charges-theme-de-jeu.md)
> et leur déroulé [`documentation/Architecture/Pipeline-des-themes.md`](documentation/Architecture/Pipeline-des-themes.md).
> Les fiches de personnage suivent la même boucle, avec *Character Sheet HTML Studio* :
> [`documentation/Architecture/Flux-des-constructeurs.md`](documentation/Architecture/Flux-des-constructeurs.md).
> Les sources des deux constructeurs sont dans `outils/`.

> **Pilotes à réimporter :** les livrer dans `Export Dirvers/corriges/` (nom réel du dossier
> du dépôt), avec un lien vers ce fichier dans les consignes de réimport. Une copie dans
> `output/` ne suffit pas. Consigne de David du 04/11/2026.

> Ce que chaque jeu change à l'écran est décrit dans le **manuel des jeux** :
> [`documentation/User Guides/53-Les-jeux-et-leurs-mecaniques.md`](documentation/User%20Guides/53-Les-jeux-et-leurs-mecaniques.md)
> et une page `54-Jeu-….md` par jeu. **Un pilote nouveau ou amélioré s'y reporte**, captures
> comprises (`e2e/capturesDesJeux.spec.ts`) — voir la passation, § 4.

> **Guides des joueurs :** [`documentation/Player Guides/`](documentation/Player%20Guides/00-Index.md)
> explique la tablette **aux joueurs** — un guide commun et une page `10-Jeu-….md` par pilote.
> **Un nouveau pilote y reçoit sa page ; un pilote amélioré ou un nouveau module du jeu qui change
> la tablette des joueurs** (bloc du jet montré ou caché par `pourLesJoueurs`, réserve visible ou
> manipulable, vue joueur d'un module, carte) **met sa page à jour dans la même livraison.**
> Vérifier la garde dans le code avant d'écrire ce qui reste au meneur. Consigne de David du
> 14/12/2026.

> **Synthèse des améliorations des pilotes — document vivant :**
> [`documentation/Planning/2026-10-20-ameliorations-tous-les-pilotes.md`](documentation/Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
> **À chaque amélioration mise en place, actualiser la section du pilote et la vue d'ensemble
> dans la même livraison** : acquis, travaux restants, date, références et vérifications ;
> distinguer réalisation et essai restant à faire. **À chaque nouveau pilote, ajouter sa
> section et sa ligne de synthèse**, avec ses acquis, améliorations possibles et sujets à
> auditer. Tenir aussi à jour les registres détaillés liés. Consigne de David du 20/10/2026.

> 📋 **Les procédures qui reviennent sont des listes à cocher** dans `.claude/skills/` (Claude Code
> les charge seul ; un autre agent les lit comme des fichiers) : `finir-un-pilote`,
> `relire-un-corpus`, `campagne-de-recette`, `clore-la-session`, `auditer-un-parcours` (06/11),
> `specifier-un-chantier` (08/11 : spécifier → clarifier → planifier → découper → analyser
> avant de coder, idée de GitHub Spec Kit sans l'outil ni ses branches) et `mes-skills` (08/11 :
> la liste commentée de ces skills, lue dans les fichiers). Elles renvoient aux documents
> ci-dessus, qui font foi en cas d'écart. Posées le 28/10/2026 à la demande de David.

> 🧠 **Le cerveau Obsidian** (17/12/2026, registre § 358) : le coffre s'ouvre sur la racine du dépôt,
> la porte d'entrée est [`documentation/Cerveau/00-Accueil.md`](documentation/Cerveau/00-Accueil.md). Il **relie**
> les documents, il ne tient pas l'état (le registre reste seul). ⛔ **`documentation/Cerveau/Notes-de-David/`
> est à David : le lire, n'y jamais écrire.** Liens relatifs en Markdown, jamais de `[[...]]`.
> **Codex aussi s'en sert** : une page par module (`Cerveau/Modules/`) et par jeu (`Cerveau/Jeux/`) à
> lire avant d'y toucher ; les [leçons](documentation/Cerveau/Lecons/INDEX.md) et les
> [décisions de David](documentation/Cerveau/Decisions/INDEX.md), sorties de la mémoire privée de Claude.
> Une leçon ou une décision nouvelle s'y écrit, par l'un ou l'autre agent. Une note de `Planning/` naît
> avec son en-tête descriptif, **jamais un statut** (`node scripts/cerveau/en-tetes-des-notes.mjs --ecrire`).
> **Ce qu'on met à jour, et quand** : la liste « Tenir le cerveau » de la
> [passation, § 7](documentation/Planning/2026-10-04-passation-claude-codex.md#tenir-le-cerveau--la-liste-pour-les-deux-agents-david-18122026)
> (note nouvelle → index ; note du jour → accueil **et** README ; § du registre → page du jeu ou du
> module ; nouveau jeu ou module → page, index, accueil, tableau, liste du script). **Avant de rendre
> la main**, `node scripts/cerveau/en-tetes-des-notes.mjs` doit afficher 0 en-tête incomplet **et**
> 0 constat sur les liens du cerveau ; **le push le refuse sinon** (étape 0 de `npm run validate`).
> Consigne de David du 18/12/2026.

## Ce qui est interdit, et pourquoi

> Deux de ces interdits sont **doublés par des gardes** pour Claude Code
> (`.claude/hooks/`, branchées dans `.claude/settings.json`) : `garde-git.mjs` fait confirmer
> toute commande git qui écrit ; `garde-gmos-tourne.mjs` refuse d'écrire dans `src/` ou
> `electron/` quand Vite répond sur 5173 et pose la question une fois par session sinon. Elles
> lisent le texte des commandes, pas leur effet : **la règle reste la tienne**.

- ⛔ **Aucune commande git qui écrit** (`commit`, `push`, `stash`, `checkout`, `reset`, `rebase`,
  `worktree`, `clean`) sans demande explicite de David. *Une première version de la sauvegarde
  automatique exécutait `git stash` et `git checkout` dans ce dépôt, et a **vidé l'application**.*
  La lecture (`status`, `diff`, `log`) est permise.
- ⛔ **Avant toute modification dans `src/` ou `electron/`, demande à David « GM-OS tourne-t-il ? »
  et attends sa réponse.** Le rechargement à chaud a déjà fait **perdre ses campagnes** à David,
  deux fois.
- ⛔ Ne touche jamais aux données de David : `%APPDATA%\gm-os-v5\`,
  `C:\Projet_David\Security_Backup_GMOS\`.
- ⛔ N'installe aucun paquet et ne lance aucun service réseau sans demande.

## Travailler à côté de Claude Code

**Branche de travail : `production`** (depuis le 22/10/2026, décision de David).
`feature/tablet-hub-pwa` est gelée comme repère : n'y commite plus. Ne crée pas de branche par
chantier — Claude Code travaille dans le même dossier.

Claude Code travaille dans le même dépôt. **Un seul écrivain par fichier.** Si `git status` montre
des changements que tu n'as pas faits, ils ne sont pas à toi : n'y touche pas.

## Pièges de l'environnement

- Windows. Les essais se lancent avec `npx vitest run --maxWorkers=4` : **sans la bride, les 460
  fichiers échouent** sans qu'un seul test ait tourné.
- La vérification des types est `npx tsc -b`, **pas** `tsc --noEmit`, qui ne vérifie rien ici.
- `docs/` est le corpus que l'Oracle de GM-OS indexe : un `.md` posé dans `docs/` entre dans ses
  réponses, sauf s'il est exclu par un `.ragignore`.
