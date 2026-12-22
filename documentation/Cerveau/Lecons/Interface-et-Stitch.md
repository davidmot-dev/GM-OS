---
title: Leçons — interface et Stitch
date: 2026-12-17
tags: [cerveau, lecon]
---

# Leçons — interface et Stitch

La refonte de l'interface est faite (phases 0 à 6, le 03/10) ; ces leçons gardent sa cohérence.

Chaque leçon a été payée une fois. Elles viennent de la mémoire de Claude (que Codex ne lit pas), du registre et des notes, recopiées ici le 17/12/2026.

## Un écran neuf se dessine d'abord dans Stitch

Prompt court écrit depuis le code (contenu réel, gestes réels, « C'est TOUT. N'ajoute rien »), capture de départ cherchée d'abord dans `documentation/User Guides/captures/`. David choisit le dessin avant qu'il soit codé.

*Source : consigne de David du 02/11/2026.*

## Deux gardes à pixel constant

Rejouer [e2e/ecransDeReference.spec.ts](../../../e2e/ecransDeReference.spec.ts) (exige `npm run build`) et `src/theme/apparenceDAujourdhui.test.ts` : les captures ne montrent que le thème par défaut, la garde fige les variables des quatre thèmes.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 76.*

## 1 rem vaut 13,6 px

`:root { font-size: 85% }` : toute taille en rem est réduite. Les deux régimes (atelier, table) partagent une table de tailles ; la densité n'est calibrée que sur le combat.

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 2, 28.*

## Un élément ne sort pas de l'ordre de peinture de son parent

Un `backdrop-filter` crée un contexte d'empilement : le menu de tri du Media Hub passait sous les vignettes. Et une fonctionnalité invisible coûte plus qu'une absence (la recherche existait).

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 75.*

## Échap fait ce que fait le bouton de fermeture, jamais plus

Un registre unique des surcouches (`src/components/niveauxDesSurcouches.ts`, `src/hooks/useFermetureParEchap.ts`) remplace les gardes écrites à la main. L'atelier de brainstorm est exclu : sa croix réinitialise 30 minutes de fiches. Ne pas rétablir la « règle des deux frappes ».

*Source : [registre](../../Planning/2026-08-23-chantiers-gares.md) § 54.*

## Un sélecteur zustand qui fabrique un tableau boucle à l'infini

Jamais de `map` ou `filter` dans la fonction passée au magasin.

*Source : Blade Runner, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 174.*

## Un module du jeu prend l'habillage du module existant du même jeu

LCARS pour Star Trek ; les feuilles des modules vivent dans `outils/`, hors de la garde des couleurs brutes de `src/`.

*Source : David, 23/10/2026 : « Prend le style du module existant de star trek ».*

## Le thème d'un jeu : on extrait des jetons

On n'injecte jamais la CSS d'un jeu ; « le jeu gagne, la main surcharge ». L'atelier de thème réécrit les déclarations, jamais le fichier.

*Source : [Cahier des charges d'un thème](../../Architecture/Cahier-des-charges-theme-de-jeu.md).*

## Un champ nombre de GM-OS affiche 0 au lieu de vide

Un niveau de compétence se saisit en texte, sinon tous les personnages paraissent formés.

*Source : Traveller, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 278.*

## Cloner une présentation inclut ses classes de mise en page

Sur le portail des Mondes de Karic, les classes générées `k…` portent les marges entre enfants. Les retirer ou ajouter un conteneur après clonage annule la géométrie commune. Copier la structure réelle et ses règles, puis comparer image/corps, textes, paddings et boutons avec la référence ; une présence de liens ou un HTTP 200 ne valide pas les espacements.

*Source : deux retours de David sur la carte Star Trek, [note du 21/12/2026](../../Planning/2026-12-21-sous-site-star-trek.md), registre §369.*

## Une rubrique Tablette Player se livre avec son parcours et ses preuves

Quatre étapes génériques et un lien vers les règles ne suffisent pas. Fournir manuel du jeu, gestes communs, captures réelles de démonstration et fonctions effectivement accessibles au joueur. Distinguer le squelette non publiable du contenu complet ; ne pas annoncer un contrôle visuel sur la base de la seule recette HTTP.

*Source : demande de David d’intégrer tous les retours au plugin Karic Sites JDR 0.2.1, [note du 21/12/2026](../../Planning/2026-12-21-sous-site-star-trek.md).* 

## Un bouton qui écrase un enregistrement nommé se confirme

Au pupitre du détecteur Alien, « Remplacer par la préparation actuelle », posé sous un préréglage choisi, se lisait comme « charger ce préréglage ». Il a remplacé le Cheiron importé par le plan affiché, et je l'avais moi-même conseillé à David. Tout bouton qui écrit par-dessus un enregistrement nommé demande une case de confirmation, comme le rappel et la suppression. Avant de conseiller un bouton, relire ce qu'il écrit, pas son libellé.

*Source : essai de David du 22/12/2026, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 373.*

Related: [données et persistance](Donnees-et-persistance.md) · [essais et vérification](Essais-et-verification.md) · [Windows et outillage](Windows-et-outillage.md) · [git et push](Git-et-push.md) · [les leçons](INDEX.md)
