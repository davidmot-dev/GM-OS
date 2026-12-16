# 🃏 Maléfices — la tablette du joueur

> **Pilote :** Maléfices 2.3.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide Maléfices](../User%20Guides/54-Jeu-Malefices.md).

## En bref

| Sur votre tablette | Pour Maléfices |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche Maléfices, reliée) |
| **Le jet** | **Un d20 sous ou égal au seuil** : la capacité, la biographie et les circonstances |
| **Après le jet** | **Relancer — 1 point de Destin** |
| **Ce qui n'y est pas** | La **Fiche du meneur** (Fluide, lame cachée, magie), la confrontation au surnaturel, le Grand Art |
| **Réserves communes** | Aucune |
| **Modules du jeu** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Clémence Aubertin sur la tablette](captures/jeu-malefices-tablette-synthese.jpg) | ![Ma fiche : la fiche Maléfices de Clémence Aubertin, sur la tablette](captures/jeu-malefices-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : une **capacité** — Aptitudes physiques, Habileté, Perception ou Culture
   générale.
2. **Préparer** :
   - le **modificateur** des circonstances et de la difficulté, de −3 à +3, annoncé par le
     meneur ;
   - la **biographie** (passé, histoire personnelle, profession), de −3 à +3 ;
   - les cases **Lame de la Chance** et **Lame de la Mort**, cochées d'après les lames du Destin de
     votre fiche (lues en tête de la case) ;
   - sous une **Constitution de 9**, vos Aptitudes physiques baissent d'elles-mêmes : la carte
     affiche « Constitution −N ».
3. **Lancer**.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet de Clémence Aubertin : Perception 13, biographie et modificateur à 0](captures/jeu-malefices-tablette-test.jpg) | ![Le même panneau après Lancer : le d20, le degré et la relance par le Destin](captures/jeu-malefices-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

Il n'y a ni avantage ni désavantage : Maléfices ne double pas son d20.

| Le dé | Résultat |
| :--- | :--- |
| **1** | **Réussite critique** ; avec la lame de la Mort, réussite particulière |
| au **tiers du seuil** ou moins | **Réussite particulière** (aucune sous un seuil de 6) |
| sous ou égal au seuil | **Réussite** |
| au-dessus | **Échec** |
| **20** | **Échec critique** ; avec la lame de la Chance, échec normal |

La Chance et la Mort ensemble s'annulent.

**Relancer — 1 point de Destin**, sous le résultat, dépense un point de votre fiche et relance
le même jet, une seule fois.

### Au combat : le menu Affrontement

À l'étape **Préparer**, le menu **Affrontement** :

| Choix | Le seuil |
| :--- | :--- |
| **Action simple** | la capacité choisie |
| **Attaque au contact** | la **moyenne des Aptitudes physiques et de l'Habileté**, arrondie à l'inférieur, quelle que soit la capacité choisie |
| **Attaque à distance** | votre Habileté ; la portée passe par le modificateur |
| **Défense** (parer, esquiver) | votre Habileté, corrigée selon l'Habileté de l'attaquant (de +3 face à 5 et moins à −3 face à 15 et plus) ; pas de réussite particulière |

La **défense se jette avant l'attaque** : le résultat de la défense de la cible (réussie −3,
critique −6, échec critique +3) se reporte ensuite dans votre attaque. Le meneur vous dit quoi
reporter.

---

## Ce qui reste secret

La **Fiche du meneur** — votre **Fluide**, votre **lame cachée**, vos modificateurs de magie
blanche et noire, ses notes — **n'est jamais envoyée à votre tablette**, ni dans la vue
synthétique ni dans **Ma fiche**.

Pour la même raison, deux gestes se font **chez le meneur seul** :

- **La confrontation au surnaturel** : vous tirez une lame du vrai Grand Jeu ; le meneur la saisit,
  compare sa valeur à votre Spiritualité ou votre Rationalité, et écrit le résultat. Un effet
  secret (le Fluide, par exemple) peut changer sans que vous le sachiez.
- **Le Grand Art** : sortilèges et rituels, disciples, effets secondaires, jet de Fluide.

---

## Mesurer sur une carte

La portée dépend **de l'arme** : courte (+1), moyenne (0), longue (−1), selon le type d'arme
(pistolet, arme de jet, arc, fusil). **Mesurer** donne la distance ; la bande se règle au pupitre
avec l'arme.

---

## Ce que le meneur garde

- L'initiative (moyenne arrondie, égalités au d20) et les attaques des PNJ.
- La confrontation, le Grand Art, la Fiche du meneur.
- La lame de la Chance, qu'il décoche quand elle vous a sauvé d'un grand danger.

---

*Page écrite le 2026-12-14 d'après le pilote 2.3.0 : la section « Fiche du meneur (secret) » est
retirée de la vue joueur (`sectionsDuJoueur`) et les cartes de confrontation et de Grand Art sont
masquées sur la tablette (`regleMalefices && !pourLesJoueurs`). Non essayée sur tablette réelle.
Captures ajoutées le 2026-12-16 (Clémence Aubertin, `e2e/personnagesDesJeux.ts`), qui montrent le
haut de la vue synthétique et la première page de Ma fiche ; la section du meneur de ce personnage
est remplie exprès, pour qu'une capture la trahisse si elle partait vers la tablette. Jusqu'au
16/12, l'onglet Lancer un test montrait des Sauvegardes (Normal, Avantage, Désavantage) au lieu
de ce panneau ; corrigé ce jour-là (registre, § 1 bis du 16/12), captures du test prises après.*
