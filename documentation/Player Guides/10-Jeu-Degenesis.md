# 🍄 Degenesis — la tablette du joueur

> **Pilote :** Degenesis 2.4.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide Degenesis](../User%20Guides/54-Jeu-Degenesis.md).

## En bref

| Sur votre tablette | Pour Degenesis |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche Degenesis, reliée) |
| **Le jet** | Une **réserve de d6** (attribut + compétence), chaque **4+** un succès, contre une difficulté en succès requis |
| **Avant le jet** | L'**Égo** dépensé, les modificateurs en dés, l'arme |
| **Santé** | Deux pistes : Blessures superficielles, puis Traumatismes (−1 dé chacun) |
| **Réserves communes** | Aucune |
| **Modules du jeu** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Falberg sur la tablette](captures/jeu-degenesis-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu de Falberg, sur la tablette](captures/jeu-degenesis-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : un **attribut** et une **compétence**, librement combinés (« PHY + Force »,
   « INS + Perception »). La ligne **Valeur d'action** en fait la somme.
2. **Préparer** :
   - la **difficulté** annoncée, en succès requis : Facile 1, Délicate 2, Difficile 4, Très
     difficile 6, Presque impossible 8, Tentative désespérée 10 ;
   - les **modificateurs en dés** : déplacement (−2D), changer d'arme (−2D), portée longue (−4D),
     extrême (−8D), deux armes (−4D), brouillard (−1D), clair de lune (−2D), obscurité (−4D) ;
   - l'**Égo dépensé**, jusqu'à 3 : un dé par point, retiré de votre fiche au lancer, pour la
     première action du round. **En combat**, ce menu disparaît : l'Égo se paie à l'initiative ;
   - en combat, **« Ce jet est une action du round »** (cochée d'office) ;
   - pour Corps à corps, Lutte et Armes à projectiles, l'**arme** de votre fiche : sa
     maniabilité s'ajoute ;
   - un **Potentiel** de votre fiche, avec les dés que le meneur lui accorde ;
   - une **stimulation** en cours (Brûlure) se propose d'elle-même quand le jet correspond.
3. **Lancer** : douze dés au plus ; au-delà, chaque point est un succès d'office.

Chaque **Traumatisme** de votre fiche retire un dé, sans rien régler.

| Résultat | Quand |
| :--- | :--- |
| **Réussite** | autant de succès que la difficulté ; chaque **6** est un **déclencheur** : bien, remarquable, excellent, brillant, exceptionnel, légendaire |
| **Échec** | moins de succès que la difficulté |
| **Échec critique** | un échec dont les 1 sont plus nombreux que les succès |

Au combat, chaque déclencheur ajoute **+1 dégât** : le panneau le rappelle. Sur un échec, il
compte les 6, qui départagent une confrontation.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet de Falberg, composantes choisies](captures/jeu-degenesis-tablette-test.jpg) | ![Le même panneau après Lancer : les dés et le bilan](captures/jeu-degenesis-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

---

## Votre santé

- Les dégâts cochent d'abord les **Blessures superficielles**, puis les **Traumatismes**. Votre
  fiche montre les deux pistes.
- Un dégât **mental** se retire de l'**Égo**.
- Les **Sporulations** montent sur leur jauge ; au-delà du maximum, le meneur lance le test du
  Germe.

---

## Mesurer sur une carte

La portée dépend **de l'arme** : normale (pas de malus), longue (−4 dés), extrême (−8 dés).
**Mesurer** donne la distance ; la bande se règle au pupitre avec l'arme.

---

## Ce que le meneur garde

- **Les jets liés** : aide (la difficulté monte de 1, vos déclencheurs passent à l'aidé),
  combinaison de tests, confrontation, action complexe. Annoncez-les ; le meneur les règle à son
  poste.
- **L'attaque jusqu'aux dégâts nets** : défense de la cible, F, armure, propriétés de l'arme.
- **La carte Sporulation et Brûlure** : exposition, test du Germe, dose d'EX, Brûlure et
  stimulation. Demandez au meneur d'« inhaler » ; la stimulation apparaîtra ensuite à vos jets.
- **Les maxima** (Égo, Sporulation) et la saisie des dégâts.

---

*Page écrite le 2026-12-14 d'après le pilote 2.4.0 et le panneau de jet partagé : les jets liés et
le bloc d'attaque sont masqués sur la tablette (`liesDegenesis`, `!pourLesJoueurs`), la carte
« Sporulation et Brûlure » vit dans l'éditeur du meneur. Non essayée sur tablette réelle.*
