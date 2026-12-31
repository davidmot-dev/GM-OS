---
title: Leçons — données et persistance
date: 2026-12-17
tags: [cerveau, lecon]
---

# Leçons — données et persistance

Les campagnes de David ont été perdues **deux fois** (07/08 et 24/08/2026). Tout ce qui suit vient de là. La procédure de récupération est au § 8 de la [passation](../../Planning/2026-10-04-passation-claude-codex.md).

Chaque leçon a été payée une fois. Elles viennent de la mémoire de Claude (que Codex ne lit pas), du registre et des notes, recopiées ici le 17/12/2026.

## Le rechargement à chaud écrase un magasin persisté

Modifier `src/` ou `electron/` pendant que GM-OS tourne recharge les modules ; un magasin réhydraté à vide réécrit le stockage. D'où la question « GM-OS tourne-t-il ? » avant toute édition, et sa garde `.claude/hooks/garde-gmos-tourne.mjs`. Une réponse « fermé » vaut jusqu'au prochain essai de David, pas au-delà : après une reprise de contexte, on la repose.

*Source : [AGENTS.md](../../../AGENTS.md), trois incidents, le dernier le 30/08.*

## La règle ne couvre pas le démarrage suivant

`app.getPath('userData')` **verrouille** le chemin du profil : un module importé par `main.ts` qui l'appelle à son évaluation (au niveau du module ou dans un constructeur) fait basculer tout le profil. C'est arrivé le 11/09 (profil `gm-os-v6`). Quand les traces et le témoignage de David divergent, c'est qu'on ne regarde pas au bon endroit.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 42.*

## Les fenêtres secondaires écrasaient sept magasins

Le hub et le projecteur partagent le `localStorage` du meneur. La garde `src/utils/ecritureReserveeAuMJ.ts` réserve l'écriture au meneur ; `useRessourcesDeTableStore` ne doit **pas** la recevoir. Avant d'ajouter un magasin persisté, demander « qui d'autre l'écrit ? ».

*Source : mémoire de Claude, persistance multi-fenêtres.*

## Un magasin neuf passe deux gardes de la suite complète

`src/stores/nomsSansEcrivainNiLecteur.test.ts` et le registre des détenteurs de `src/services/purge` ne tournent que dans la suite complète : un oubli n'apparaît qu'au push, dix minutes plus tard, et bloque aussi les commits de Codex (push refusé le 04/12). Les lancer dès qu'un magasin persisté naît ou change.

*Source : push refusé du 04/12/2026.*

## Un magasin persisté qui écrit à chaque `set()` coûte cher

Le tableau blanc saccadait ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 78) ; la session sérialisait 1,9 Mo à chaque `set()` ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 83) ; 76 % de l'état persisté étaient deux images en base64 ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 82). Une image n'a rien à faire dans un magasin persisté.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 78, 82, 83.*

## La sauvegarde automatique n'exécute aucune commande git

Sa première version lançait `git stash` et `git checkout` dans le dépôt et a **vidé l'application**. L'en-tête de `electron/sauvegardeAutomatique.ts` porte le récit et les trois règles. Elle couvre les fiches, les images (miroir), Music-OS et `databases/`. Light-OS et Sound-OS n'étaient dans aucune sauvegarde avant le [registre](../../Planning/2026-08-23-chantiers-gares.md) § 87.

*Source : [guide 91](../../User%20Guides/91-Sauvegarde-automatique.md).*

## Copier avant de diagnostiquer

Devant une perte, copier d'abord ce qui reste (profil, clichés), annoncer ce qui est sauf, puis chercher. Le premier sauvetage réel, le 11/09, a restauré sept campagnes. ⛔ Jamais toucher à `%APPDATA%\gm-os-v5\` ni à `C:\Projet_David\Security_Backup_GMOS\`.

*Source : [AGENTS.md](../../../AGENTS.md).*

## Le trousseau des clés était lu avant `ready`

Retaper une clé détruisait les autres ; le coffre lui-même n'a jamais rien perdu (corrigé le 16/08, `electron/clesDesFournisseurs.ts`). Lire ce fichier avant de toucher une clé.

*Source : mémoire de Claude, trousseau.*

## Une suppression laissait des résidus

La purge d'un pilote ou d'une campagne passe par le registre des détenteurs et met en **quarantaine** (`docs/_purges/`) au lieu de supprimer. Jamais essayée à l'écran.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 81, [cascade de suppression](../../Technical%20Docs/campaign-deletion-cascade.md).*

## Un geste écrit partout, une recopie n'écrit que sa copie

La santé d'un combattant vit sur sa fiche, dans sa jauge et au plateau de combat. Le 31/12, rendre l'écriture plus complète semblait suffire ; mais `syncCombatantToSession` repart à chaque État posé, et aurait ramené sur la fiche les points de vie d'un plateau en retard. Avant de corriger un écrivain, lister **tous** ses appelants et séparer les gestes (barre, tablette) des recopies, qui passent `{ recopie: true }`.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 1 bis (31/12), [note du 31/12](../../Planning/2026-12-31-etat-et-reprise.md).*

Related: [essais et vérification](Essais-et-verification.md) · [Windows et outillage](Windows-et-outillage.md) · [git et push](Git-et-push.md) · [tablettes et réseau](Tablettes-et-reseau.md) · [les leçons](INDEX.md)
