# ⚡️ Torg Eternity — la tablette du joueur

> **Pilote :** Torg Eternity 2.1.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide Torg Eternity](../User%20Guides/54-Jeu-Torg.md).

## En bref

| Sur votre tablette | Pour Torg Eternity |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche de Chevalier des Tempêtes) |
| **Le jet** | Un **d20 qui explose sur 10 et 20**, converti par la **Table des Bonus** et ajouté au niveau |
| **Après le jet** | **Dépenser une Possibilité**, **Un de plus !**, relancer une compétence favorisée, **Annulation des dommages** |
| **Cartes du jeu** | Votre **main de Cartes du Destin**, votre **Réserve**, le **Moment critique**, la **carte de Cosm**, les échanges |
| **Réserves communes / modules** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Mara Quill sur la tablette](captures/jeu-torg-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu de Mara Quill, sur la tablette](captures/jeu-torg-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : un **attribut** et, s'il y en a une, une **compétence** ; leur somme est le
   **niveau**. Une compétence **non entraînée** se laisse vide (« — aucune — ») : seul le 10
   explose alors, pas le 20.
2. **Préparer** :
   - le **Niveau de Difficulté** : 10 par défaut (Normale), de 6 (Très facile) à 20 (Presque
     impossible) ;
   - la **plage d'échec critique**, si le risque l'exige : 1 d'ordinaire, jusqu'à 1–4.
3. **Lancer** : un d20 ; **sur 10 ou 20, il explose** (on relance et on cumule). Le total du dé
   devient un **bonus** par la Table des Bonus, ajouté au niveau : c'est le **total d'action**.
   **Chaque Blessure retire 1**, jusqu'à −3 : la tablette le lit sur votre fiche.

| Total d'action moins ND | Résultat |
| :--- | :--- |
| 10 et plus | **Succès Spectaculaire** |
| 5 à 9 | **Succès Supérieur** |
| 0 à 4 | **Succès Simple** |
| moins de 0 | **Échec** |
| premier dé à **1** | **Échec automatique**, rien ne le modifie |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet de Mara Quill, composantes choisies](captures/jeu-torg-tablette-test.jpg) | ![Le même panneau après Lancer : les dés et le bilan](captures/jeu-torg-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

### Après le premier dé

Sauf sur un 1, chacun une seule fois :

| Geste | Ce qu'il fait |
| :--- | :--- |
| **Relancer (compétence favorisée)** | relance le premier dé, avant les autres gestes |
| **Dépenser une Possibilité** | un d20 de plus, **ajouté au dé avant la table** ; de 1 à 9 il vaut 10 ; un 10 ou un 20 explose. La Possibilité se décompte de votre fiche. |
| **Un de plus !** | le d20 de la carte d'Action, sans le minimum de 10 |

La tablette dit tout le calcul : « Succès Simple — dé 7 + Possibilité 10 = 17 → bonus +4 ; total
d'action 15 (niveau 12, −1 Blessure) contre ND 10, marge +5 ».

### L'Annulation des dommages

Le bouton **« Annulation des dommages »** (avec votre nombre de Possibilités) : une Possibilité, un
test de **Réalité** contre ND 10, après le calcul des dommages et avant qu'ils prennent effet.
Succès Simple : 1 Blessure et tout le Choc ; Supérieur : 2 Blessures ; Spectaculaire : tout. Une
tentative par attaque. Le meneur décoche ensuite les cases sur votre carte de combat.

---

## Le round : la carte d'Action

Il n'y a pas d'initiative individuelle : au début de chaque round, le meneur retourne une **carte
d'Action**. Elle dit quel camp commence et ses effets ; sur votre tablette, le jet en tient
compte — **Déstabilisés** (−2) se retire seul au jet d'un Héros, **Un de plus !** est mis en avant.
**Désorientés** interdit de jouer une carte de Réserve ce round.

Une **Action approuvée** réussie vous fait piocher une Carte du Destin : c'est le meneur qui
clique pour vous.

---

## Vos Cartes du Destin

Onglet **Cartes**. Votre main compte **4 cartes** (« main x/4 »). Leurs effets sont imprimés sur
les cartes : la tablette tient la main, elle ne joue pas l'effet à votre place.

| Geste | Quand | Ce qu'il fait |
| :--- | :--- | :--- |
| **Poser en Réserve** | en combat, une carte par fin de tour | la carte passe devant vous, face visible : **toute la table la voit**, elle se joue à tout moment |
| **Moment critique** | **une fois par Acte** | toute la main passe en Réserve ; ce qui n'est pas joué aussitôt est défaussé |
| **Jouer** | quand l'effet s'applique | la carte part en défausse |

**Les Réserves d'Action de la table** montrent les cartes posées par chacun.

**Échanger une carte** : une pour une — hors rounds de main à main, en rounds de Réserve à Réserve.
Quand on vous propose un échange, vous **choisissez votre carte en retour**, puis acceptez : les
deux cartes changent de porteur ensemble.

![Un échange proposé : le joueur choisit sa carte en retour sur la tablette (illustrations remplacées pour la capture)](../User%20Guides/captures/jeu-torg-echange-tablette.jpg)

Ce qui bloque : un **KO** bloque le jeu et les échanges ; **Déconnecté** bloque les Possibilités et
les cartes Drame/Héros.

### La carte de Cosm

Elle s'affiche à part : « Carte de Cosm, hors de la main ». Elle ne compte pas dans la main et ne
va jamais en Réserve ; **Jouer** la marque jouée pour l'Acte, et ce qu'elle fait se règle à la
table.

---

## Mesurer sur une carte

Torg compte selon **la portée de l'arme** : la tablette donne la distance, et le meneur tape au
pupitre la portée de l'arme (« 10/25/40 ») — Courte 0, Moyenne −2, Longue −4, Extrême −8.

---

## Ce que le meneur garde

- Le Paquet d'Action et ses effets de camp (Inspiration, Fatigués, Second tour).
- La **Fin de scène** (chacun complète sa main à 4), la **Fin du combat** (les Réserves reviennent
  en main), la **Fin d'Acte** (nouvelle main, Moments critiques rendus), la distribution des cartes
  de Cosm.
- Les gestes des **Atouts** qui touchent aux cartes (Ingénieux, Chef naturel…), sur la fiche de son
  poste.
- La santé : Choc, Blessures, KO, soins.

---

*Page écrite le 2026-12-14 d'après le pilote 2.1.0 (taille de main), la main de cartes du Hub
(`HubMainDeCartes` : rôles `destin` et `cosm`, Réserve, Moment critique, échange) et le panneau de
jet (Annulation des dommages transmise au meneur ; gestes des Atouts sur l'éditeur de fiche
seulement). Le guide meneur montre l'échange essayé sur le vrai Hub en émulation ; pas de tablette
physique.*
