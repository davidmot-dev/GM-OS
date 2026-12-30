---
title: Leçons — pilotes et jets
date: 2026-12-17
tags: [cerveau, lecon]
---

# Leçons — pilotes et jets

Le parcours complet est le skill [finir-un-pilote](../../../.claude/skills/finir-un-pilote/SKILL.md) ; ce qui suit, ce sont les pièges qu'il évite.

Chaque leçon a été payée une fois. Elles viennent de la mémoire de Claude (que Codex ne lit pas), du registre et des notes, recopiées ici le 17/12/2026.

## « Qui d'autre lance ce jet ? »

Six fois le même motif au pupitre : le chemin s'arrête avant le moteur (sens du comptage, dés d'équipement d'Alien, sous-groupes, dés échelonnés de Blade Runner, pilote actif qui écrase le mode choisi). Un jet faux ne se voit jamais en séance.

*Source : mémoire de Claude, août-septembre 2026.*

## Un d20 sous l'Attribut n'est pas une Sauvegarde

Symbaroum et Cthulhu Hack : le d20 pris pour une Sauvegarde écrivait « réussite critique ». Pour Cthulhu Hack, le pilote était juste et le pupitre le lisait mal.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 166.*

## Le d100 du moteur est deux d10

Lire `total`, jamais `rolls[0]` ; dans un essai de composant, fixer `Math.random`.

*Source : RuneQuest, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 187.*

## Le jet en pourcentage

La cible multiplie ; sept lecteurs des degrés ; la table fait foi contre la phrase qui la résume (Rêve de Dragon). La reforge seule aurait rendu le pilote injouable.

*Source : [guide 54 Rêve de Dragon](../../User%20Guides/54-Jeu-Reves-de-Dragons.md).*

## Une règle `selonLeJeu` n'écrit pas la santé principale

Elle était comptée deux fois (Degenesis) ; `pistesDeSante` ne s'élargit pas (Traveller).

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 188, 278.*

## `libelleSur` vise un champ de la même section

Sinon la Forge refuse le pilote.

*Source : COC, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 193.*

## Les mots d'un jeu se perdent entre la tablette et le poste

`resultatVenuDeLaTablette.ts` jette sans rien dire tout libellé de degré qu'il ne connaît pas : le poste lit « Réussite » quand la tablette dit « Succès Impressionnant ». Un jeu qui nomme ses résultats s'y déclare.

*Source : Warhammer, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 386.*

## Corriger un pilote installé

Export frais → scripts → Forge → réimport, livré dans `Export Dirvers/corriges/`. Le pilote appartient au jeu, jamais à la campagne.

*Source : Nephilim ; [Git et push](Git-et-push.md).*

## Un manifeste de module tient 64 commandes

Au-delà, regrouper les gestes sous une commande à champ `geste` (Traveller : `flotte`, 28/11).

*Source : [Contrat des modules du jeu](../../Architecture/Contrat-des-modules-du-jeu.md).*

## Un pilote nouveau ou amélioré a sa documentation

Manuel des jeux (53 et 54), guide des joueurs (10), synthèse des pilotes, captures ([e2e/capturesDesJeux.spec.ts](../../../e2e/capturesDesJeux.spec.ts)).

*Source : [AGENTS.md](../../../AGENTS.md).*

Related: [données et persistance](Donnees-et-persistance.md) · [essais et vérification](Essais-et-verification.md) · [Windows et outillage](Windows-et-outillage.md) · [git et push](Git-et-push.md) · [les leçons](INDEX.md)
