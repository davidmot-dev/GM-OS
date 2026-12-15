# 🏺 RuneQuest — la tablette du joueur

> **Pilote :** RuneQuest 2.8.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneuse :
> [guide RuneQuest](../User%20Guides/54-Jeu-RuneQuest.md).

## En bref

| Sur votre tablette | Pour RuneQuest |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la feuille d'aventurier) |
| **Le jet** | Un **D100** sous une aptitude en pourcentage : critique, spéciale, réussite, échec, échec critique |
| **Après le jet** | Trancher une opposition, localiser le coup, lancer les dégâts, payer un sort, l'inspiration, cocher l'expérience |
| **Cartes du jeu** | Aucune |
| **Réserves communes** | Aucune |
| **Modules du jeu** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Vasana sur la tablette](captures/jeu-runequest-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu de Vasana, sur la tablette](captures/jeu-runequest-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : une **aptitude** dans un seul menu — les compétences par catégorie (Agilité,
   Communication, Connaissances, Magie, Manipulation, Perception, Discrétion), vos armes sous leur
   nom, les Runes, les Passions sous leur objet, la Réputation, les sept caractéristiques.
   - Une **caractéristique** ouvre un menu de plus : **×5 à ×0,5** (CON 12 donne 60 % en action
     simple), ou la **table de résistance** contre une valeur passive (le POU de la cible d'un
     sort, la TAI d'un objet) : 50 % + 5 % par point d'écart.
2. **Préparer** :
   - la **situation**, en pourcentage ;
   - l'**augmentation** d'un test lancé d'abord (+50, +30, +20, −20, −50 %) ;
   - la **nouvelle tentative** après un échec (−25 %) ;
   - l'**aptitude adverse**, pour une opposition.

   La ligne sous les réglages dit le calcul et les **plages** du jet.
3. **Lancer** : un D100. Pas d'avantage ni de désavantage : tout se règle en pourcentage.

| Niveau | Quand |
| :--- | :--- |
| **Réussite critique** | jusqu'à 5 % de vos chances (01 au moins) |
| **Réussite spéciale** | jusqu'à 20 % de vos chances (01 au moins) |
| **Réussite** | jusqu'à vos chances ; **01-05 réussit toujours** |
| **Échec** | au-dessus ; **96-00 échoue toujours** |
| **Échec critique** | les 5 % du haut ; **00 toujours** |

À 56 % : un 02 est critique, un 11 spécial, un 57 un échec, un 99 un échec critique.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet de Vasana, composantes choisies](captures/jeu-runequest-tablette-test.jpg) | ![Le même panneau après Lancer : les dés et le bilan](captures/jeu-runequest-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

---

## Après le jet

| Geste | Ce qu'il fait |
| :--- | :--- |
| **Trancher** | (opposition) vous tapez le D100 de l'adversaire : le meilleur niveau de réussite gagne, deux niveaux égaux font égalité |
| **Localiser le coup (1D20)** | la zone touchée, de la jambe droite (1-4) à la tête (19-20) |
| **Augmenter le prochain jet** | ce jet était un test d'augmentation : son niveau s'inscrit dans la préparation du **seul** jet suivant |
| **Tenter à nouveau (−25 %)** | sur un échec, si la meneuse le permet |
| **Cocher l'expérience** | sur une réussite (ni la Réputation, ni une caractéristique) |

### Les dégâts d'une arme

Quand vous lancez une **arme de votre feuille**, le bloc **Dégâts** paraît :

- l'**arme** et ses dégâts, lus sur la fiche ;
- les **dégâts spéciaux** : une arme de taille et d'estoc choisit **empalement ou lacération avant
  le test** ;
- le **bonus aux dégâts** : entier en mêlée, moitié pour une arme lancée, aucun pour un arc ;
- la **défense** adverse (parade ou esquive, et son niveau) : la case de la table du livre
  s'écrit en une phrase.

| Résultat | Dégâts | Armure |
| :--- | :--- | :--- |
| Réussite | arme + bonus | retirée |
| Spéciale, empalement ou lacération | dés et constante doublés, bonus une fois | retirée |
| Spéciale, écrasement | arme + bonus + maximum du bonus | retirée |
| Critique | maximum des dégâts spéciaux + bonus lancé | **ignorée** |

**Lancer les dégâts** écrit le total au journal. **Porter le coup** sur la cible reste à la meneuse.

### Lancer un sort

Un test sous le **POU** (magie spirituelle), une **Rune** (magie runique), ou **« Ce jet lance un
sort… »** pour la sorcellerie, ouvre le bloc **Magie** : type, nom, coût, culte, PM ajoutés.
Le coût suit le niveau du jet (un critique runique ne coûte aucun point de Rune). **Payer le sort**
débite votre fiche ; **Annuler le paiement** remet les valeurs. Un sort runique se paie avec les
points **de son culte** ; s'il n'en reste pas assez, le paiement est refusé. À 0 PM, vous sombrez
dans l'inconscience : la tablette le rappelle.

### L'inspiration

Un test sous une **Rune** ou une **Passion** propose le bloc **Inspiration**. Réussi, vous
choisissez l'aptitude inspirée : **+50 %** (critique), **+30 %** (spéciale), **+20 %**
(réussite), **jusqu'à la fin de la situation** ; le bonus s'ajoute à chaque jet de cette aptitude
sur votre tablette. Il ne se cumule pas avec une augmentation. Raté, les suites se proposent :
**découragé** (−10 % à tout, par une Passion), −20 % aux tests de cette Rune, ou, sur un échec
critique, la perte de 1D10 % et le tourment ou le désespoir. Une seule tentative par situation.

---

## Au combat

Les **coups localisés** — sept zones, leurs PV et leur armure — et les **blessures qui durent**
(hémorragie, membre au double) se tiennent sur la carte de combat, chez la meneuse ; votre fiche
les reflète. Le **combat spirituel** se joue aussi chez elle : vous voyez vos PM sur votre fiche,
rien ne s'affiche sur la tablette pendant l'affrontement.

---

## Mesurer sur une carte

RuneQuest compte selon **la portée de l'arme** : la tablette donne la distance, et la meneuse
choisit au pupitre l'arme du tireur — portée effective (compétence entière), moyenne (×1,5 :
compétence ÷ 2), longue (×2 : compétence ÷ 4).

---

## Ce que la meneuse garde

- **Porter le coup** sur la cible, les coups localisés et les blessures qui durent.
- La carte **Magie et progression** (repos, jour saint, fin de situation, tests d'expérience) et la
  carte **La saison**, sur la fiche de son poste.
- Le **Temps sacré**, qui clôt l'année de la campagne : il ne part pas vers les tablettes.
- Les esprits, la possession et l'exorcisme.

---

*Page écrite le 2026-12-14 d'après le pilote 2.8.0, le panneau de jet (`SuitesRuneQuest` :
« Porter le coup » réservé au meneur) et l'éditeur de fiche (cartes « Magie et progression » et
« La saison », absentes de la tablette) ; non essayée sur tablette réelle.*
