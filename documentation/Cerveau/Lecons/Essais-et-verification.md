---
title: Leçons — essais et vérification
date: 2026-12-17
tags: [cerveau, lecon]
---

# Leçons — essais et vérification

Comment GM-OS se vérifie, et les verts qui mentent. Le mode d'emploi courant est le [guide des essais](../../Planning/2026-12-16-guide-des-essais.md).

Chaque leçon a été payée une fois. Elles viennent de la mémoire de Claude (que Codex ne lit pas), du registre et des notes, recopiées ici le 17/12/2026.

## vitest sans bride n'exécute rien

`npx vitest run --maxWorkers=4`. Sans `--maxWorkers=4`, les quelque 460 fichiers échouent sans qu'un seul test ait tourné.

*Source : [AGENTS.md](../../../AGENTS.md).*

## « reading 'config' » sur tous les essais

vitest est parti de `c:/` en minuscule (shell Bash d'un agent) : la ligne `RUN v4.1.0 c:/…` le trahit. Lancer depuis PowerShell, en `C:\Projet_David\GM-OS-v5`.

*Source : mémoire de Claude.*

## `tsc --noEmit` ne vérifie rien ici

La vérification des types est `npx tsc -b` (projets référencés).

*Source : [AGENTS.md](../../../AGENTS.md).*

## Les e2e tournaient sur le build de la veille

`npm run test:e2e` construit avant de lancer Playwright ; `npx playwright test` seul essaie le paquet précédent et donne **des verts faux** (15/09, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 98). Lancer `npm run build` avant un e2e isolé.

*Source : `e2e/lancerGmOs.ts`.*

## Les essais `outils/*/pilote.test.ts` sautent en silence

Ils sont hors de la configuration vitest principale et se lancent avec la leur (`--config outils/<jeu>/…`). Les e2e du Voyageur de Rêve de Dragon sautent sans le pilote R0 de l'historique (`41453319^`) : vérifier qu'ils n'ont pas été sautés avant d'annoncer qu'ils passent.

*Source : mémoire de Claude, RuneQuest et Rêve de Dragon.*

## Pas de `node:fs` dans les tests `renderer`

Le projet de tests `renderer` le réécrit ; un test qui en a besoin vit côté `electron/` ou `node`.

*Source : mémoire de Claude.*

## Une garde qui refuse tout ressemble à une garde qui marche

Le 12/09, une garde refusait toujours, et rien ne l'en distinguait tant qu'aucun test ne lui présentait un cas permis. Toute garde a un essai qui passe **et** un essai qui échoue.

*Source : mémoire de Claude.*

## Pas de staging permanent : de la donnée gelée

Un environnement parallèle qu'on garde dérive et donne une confiance qu'il ne mérite pas. `npm run repetition` (`scripts/repetition.mjs`) monte une instance jetable, profil supprimé à la fermeture ; la donnée gelée sert de témoin ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 43).

*Source : décision de David, voir les décisions.*

## Les captures exigent le Zenbook en écran principal

Les captures de référence et des guides se prennent sur l'écran à 200 % ; sur l'autre écran elles changent toutes. Une capture « UNKNOWN: open » vient d'un aperçu qui tient l'image : `GMOS_SORTIE_CAPTURES_JEUX`. Les captures d'un seul jeu : `GMOS_PILOTES_DES_JEUX` + `--grep`.

*Source : [e2e/ecransDeReference.spec.ts](../../../e2e/ecransDeReference.spec.ts).*

## jsdom et les e2e en 127.0.0.1 ne voient pas la vraie tablette

Une vraie tablette ouvre le Hub en `http://192.168.…`, contexte **non sûr** : voir [tablettes et réseau](Tablettes-et-reseau.md).

*Source : 11/11/2026.*

## Trois défauts de l'axe N.3 trouvés par David, aucun par 2 300 tests

Le typage et les essais ne voient ni une densité, ni un écran inatteignable. Ce qui se juge à l'œil reste écrit « essai de David attendu », jamais « fait ».

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 2.*

## Un essai qui n'échoue que sous charge peut cacher une vraie course

Le 18/12, l'essai du relais de la carte a échoué seulement pendant la validation du push, et passait seul. C'était un vrai défaut : le geste du joueur, envoyé 33 ms plus tard, était effacé par l'écho du meneur, renvoyé au bout de 50 ms. Avant de conclure à un simple essai fragile, lire l'ordre des délais en jeu. Ensuite, reproduire la course sur une horloge simulée (`vi.useFakeTimers`), puis corriger le défaut et pas seulement l'essai.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 1 bis (18/12), [note du 18/12](../../Planning/2026-12-18-etat-et-reprise.md).*

## Deux e2e qui ouvrent une tablette se lancent l'un après l'autre

Le 31/12, deux essais Playwright lancés ensemble ouvraient chacun un GM-OS et une tablette. La tablette de l'un a rejoint le GM-OS de l'autre et a attendu quatre minutes sur « Aucun PJ détecté ». Le nom de la campagne, en haut de la tablette, l'a trahi. Les essais Vitest se découpent et se lancent ensemble ; pas ceux-là.

*Source : [note du 31/12](../../Planning/2026-12-31-etat-et-reprise.md).*

## Un écart avec le cahier n'accuse pas encore GM-OS

Le 31/12, sept cas du cahier Warhammer étaient faux : le code suivait le livre. Et trois échecs sur cinq de l'essai venaient de l'essai lui-même (Journal sans séance démarrée, « Métier » qui est une vraie Compétence). Relire l'écran, la page du livre et le nom exact dans l'archive avant de conclure.

*Source : [campagne Warhammer](../../Planning/2026-12-31-campagne-recette-warhammer.md), [note du 31/12](../../Planning/2026-12-31-etat-et-reprise.md).*

## « Ce fichier n'existe pas » se prouve par une recherche dans tout `src/`

Le 31/12, `porteeDeLArme.ts` a été déclaré absent, et le cas de recette faux. Il existait, dans Map-OS, et la mécanique se lisait dans Dice-OS › « Conseil tactique ». Une absence s'annonce après une recherche sur tout le dépôt, pas sur le module où on l'attendait.

*Source : [note du 31/12](../../Planning/2026-12-31-etat-et-reprise.md).*

Related: [données et persistance](Donnees-et-persistance.md) · [Windows et outillage](Windows-et-outillage.md) · [git et push](Git-et-push.md) · [tablettes et réseau](Tablettes-et-reseau.md) · [les leçons](INDEX.md)
