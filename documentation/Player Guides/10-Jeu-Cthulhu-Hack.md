# 🐙 Cthulhu Hack — la tablette du joueur

> **Pilote :** Cthulhu Hack 1.5.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide Cthulhu Hack](../User%20Guides/54-Jeu-Cthulhu-Hack.md).

## En bref

| Sur votre tablette | Pour Cthulhu Hack |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** si le meneur a relié la fiche du jeu |
| **Le jet** | Vous **demandez** une Sauvegarde ou une Ressource ; **le meneur la lance** |
| **Ressources** | Santé mentale, Torche, Bagou, Richesse et quatre Matériels : des **dés d'usure** |
| **Cartes du jeu** | Le suivi de vos conséquences, en lecture |
| **Réserves communes** | Aucune |
| **Modules du jeu** | Aucun |

La **Santé mentale** porte son icône partout où elle s'affiche, tablette comprise.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique d'Edith Marsh sur la tablette](captures/jeu-cthulhu-hack-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu d'Edith Marsh, sur la tablette](captures/jeu-cthulhu-hack-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Pourquoi c'est le meneur qui lance

À Cthulhu Hack, les joueurs lancent tous les dés, mais **chaque jet écrit sur la fiche** : un dé
d'usure qui descend, une perte de Santé mentale, un jeton de Fortune. Pour qu'un même jet n'existe
qu'en un exemplaire, votre tablette **dit au meneur** ce que vous lancez ; son poste lance, écrit
le résultat sur votre fiche et l'affiche à toute la table. Vous voyez le jet arriver en grand sur
votre écran, comme les autres.

---

## Lancer un test

Fiche › **Lancer un test**. Deux rangées de gros boutons :

<!-- captures-tablette -->
![L'onglet Lancer un test d'Edith Marsh : Sauvegardes et le reste du jet](captures/jeu-cthulhu-hack-tablette-test.jpg)

### Sauvegardes

1. Choisissez **Normal**, **Avantage** ou **Désavantage** (deux d20, le meilleur ou le pire).
2. Touchez la caractéristique : **Force**, **Dextérité**, **Constitution**, **Intelligence**,
   **Sagesse** ou **Charisme**. Sa valeur est affichée à droite : c'est le seuil.
3. Le message « *Sauvegarde de Sagesse* — lancé par le meneur » confirme l'envoi.

**1d20 sous ou égal au seuil** : la Sauvegarde réussit. Un **1** est un critique, un **20** une
complication.

### Ressources

Chaque bouton montre le **dé** actuel de la ressource (« d8 ») ; « épuisée » en rouge quand il n'y
en a plus. Touchez la ressource que vous sollicitez. Si le dé fait **1 ou 2**, il descend d'un
cran — d20 → d12 → d10 → d8 → d6 → d4 → épuisée — et le nouveau dé s'écrit sur votre fiche.

Les quatre **Matériels** de votre fiche deviennent des ressources dès qu'ils ont un nom. Le livre
dit quand les tester : au premier moment calme après usage, à la fin d'un combat pour une arme,
chaque jour pour des rations.

### Quand le meneur vous demande une Sauvegarde

La bannière « Le meneur te demande un jet » s'affiche ; dans la fiche, le bouton de la Sauvegarde
demandée porte la mention **demandée** et un contour. Touchez-le : elle part chez le meneur avec
l'avantage choisi.

---

## La Fortune

Vous avez au plus **deux** jetons de Fortune sur votre fiche. Sous un jet **raté** :

| Ce que vous voulez | Jetons placés |
| :--- | :--- |
| **Relancer** la Sauvegarde ou la Ressource | 1 |
| **Réussir** la Sauvegarde ou la Ressource | 2 |

Le jet ayant été lancé chez le meneur, **dites-lui** que vous utilisez la Fortune : les boutons
sont sous le jet, sur son pupitre. Une ressource sauvée retrouve le dé qu'elle venait de perdre.

---

## Vos conséquences

Sous les boutons, la tablette affiche le suivi de votre personnage : pertes du Hors Jeu, armure et
points d'armure, durées des effets en cours (en Moments, minutes, heures), Folie passagère ou Choc.
**Tout est en lecture** : c'est le meneur qui applique et confirme.

![Le suivi et l'état Confus lus sur la tablette, à 360 px](../User%20Guides/captures/jeu-cthulhu-hack-tablette-360.jpg)

---

## Mesurer sur une carte

Cthulhu Hack compte en mètres : sur une carte de l'Atlas qui a une échelle, **Mesurer** donne la
distance et la bande — **Au contact** (1,5 m ; tir avec Désavantage), **Proche** (jusqu'à 20 m),
**Loin** (20 à 40 m), **Distant** (au-delà).

---

## Ce que le meneur garde

- Le lancer de chaque Sauvegarde et Ressource, et la Fortune qui les suit.
- La Folie passagère ou le Choc, quand la Santé mentale descend.
- La défausse de vos jetons de Fortune pour une complication.
- La variante Pulp, si la table la joue.

---

*Page écrite le 2026-12-14 d'après le pilote 1.5.0 et `src/components/hub/JetsDeLaFiche.tsx` :
sur la tablette, un jeu à Sauvegarde n'a pas de panneau de jet propre, la demande part au meneur
(`fiche:jet`). Non essayée sur tablette réelle.*
