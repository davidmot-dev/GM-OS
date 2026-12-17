---
title: Leçons — tablettes et réseau
date: 2026-12-17
tags: [cerveau, lecon]
---

# Leçons — tablettes et réseau

Les tablettes parlent au PC du meneur par le réseau local. Trois pièges ne se voient qu'avec une vraie tablette.

Chaque leçon a été payée une fois. Elles viennent de la mémoire de Claude (que Codex ne lit pas), du registre et des notes, recopiées ici le 17/12/2026.

## Les deux ports

`port` est Vite en développement, `mediaPort` est le SyncServer, toujours. En production les deux nombres sont égaux, donc la confusion ne s'y voit pas. Ne composer aucune adresse à la main : `src/utils/portsDuRenderer.ts`. « The Eternal Quest » sur une tablette = l'état du meneur jamais reçu.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 59.*

## Une vraie tablette est un contexte non sûr

Le Hub s'ouvre en `http://192.168.…` : pas de `crypto.randomUUID`, de `navigator.clipboard`, de micro, de service worker ni de Web Crypto `subtle`. Le lancer ne faisait rien sur vraie tablette (11/11). Un e2e ne le prouve qu'en ouvrant le Hub par l'adresse du réseau local.

*Source : mémoire de Claude.*

## En `npm run dev`, Vite recharge une tablette qui perd sa connexion

Tout état tenu en mémoire sur la tablette disparaît : c'est ce qui vidait les messages entre joueurs le 11/10. Une donnée doit survivre au rechargement ou être rendue par le meneur à la reconnexion — jamais renvoyée à toutes les tablettes si elle est privée.

*Source : séance du 11/10/2026.*

## Un message émis avant que la fenêtre écoute est perdu

Une fenêtre de projection doit demander ce qu'elle affiche à son ouverture ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 25).

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 25.*

## Ce que voit le joueur se lit dans le code

Les gardes `pourLesJoueurs`, `meneur={!pourLesJoueurs}` et `joueur=` décident ; la page 54 du meneur ne le dit pas. Les secrets et les champs réservés au meneur ne partent plus vers la table ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 152, 153, 345).

*Source : [guides des joueurs](../../Player%20Guides/00-Index.md).*

## Projeter une fiche était cassé cinq mois

Deux `as any`, et un message d'erreur qui était une clé de traduction inexistante (46 clés dans ce cas). Le décor revient quand la fiche s'en va ; l'option `forcer` rafraîchit au lieu de basculer.

*Source : mémoire de Claude, 31/08/2026.*

Related: [données et persistance](Donnees-et-persistance.md) · [essais et vérification](Essais-et-verification.md) · [Windows et outillage](Windows-et-outillage.md) · [git et push](Git-et-push.md) · [les leçons](INDEX.md)
