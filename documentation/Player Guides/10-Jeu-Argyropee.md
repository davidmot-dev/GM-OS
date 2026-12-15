# 🏰 Argyropée — la tablette du joueur

> **Pilote :** Argyropée 2.2.0. Les gestes communs à tous les jeux (connexion, onglets, messages,
> cartes) sont dans [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles,
> côté meneur : [guide Argyropée](../User%20Guides/54-Jeu-Argyropee.md).

## En bref

| Sur votre tablette | Pour Argyropée |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche Argyropée, reliée champ par champ) |
| **Le jet** | Un d10 lu **de 0 à 9**, plus la compétence, plus le métier choisi, lu sur cinq paliers |
| **Après le jet** | Le **Panache**, dépensé point par point pour monter le dé |
| **Cartes du jeu** | La journée (réveil, repas, Exubérance), la magie |
| **Réserves communes** | Aucune |
| **Modules du jeu** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Vanille sur la tablette](captures/jeu-argyropee-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu de Vanille, sur la tablette](captures/jeu-argyropee-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : la **compétence** testée, parmi les 32 de votre fiche (et la compétence libre).
2. **Préparer** :
   - le **métier** dont relève la compétence, parmi ceux de votre fiche (« Malandrin (+2) »).
     *Aucun* par défaut : son bonus ne compte que si la compétence en relève — dites-le au Conteur ;
   - le **modificateur** que le Conteur annonce (−5 à +5 par source, cumulables) ;
   - les **aidants** : +1 par allié qui a au moins 1 point dans la compétence, +5 au plus ;
   - **Faveur divine — prier avant le jet** : deux d10, le meilleur est gardé. Autant de prières
     par jour que vos points de **Sciences religieuses** ; la case dit combien il en reste ;
   - **Action complexe** : cochez les autres compétences qui participent ; le test se fait sur leur
     moyenne ;
   - **Test en opposition** : le score de l'adversaire, que le Conteur vous donne.
3. **Lancer**. La face 10 du dé vaut **0**.

| Total | Résultat |
| :--- | :--- |
| 15 et plus | **Réussite critique** |
| 10 à 14 | **Réussite** |
| 8 à 9 | **Réussite partielle** (avec une petite complication) |
| 1 à 7 | **Échec** |
| 0 ou moins | **Échec critique** |

**En opposition**, chaque lancer est une manche : une réussite vaut 1 succès, une critique 2, et
le premier à 5 l'emporte. Le panneau tient le compte manche par manche.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet de Vanille, composantes choisies](captures/jeu-argyropee-tablette-test.jpg) | ![Le même panneau après Lancer : les dés et le bilan](captures/jeu-argyropee-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

### Après le jet : le Panache

Sous le résultat, des boutons proposent de dépenser du **Panache** : chaque point ajoute 1 au dé,
jusqu'à **9** au plus. Ils disent ce que coûte chaque palier — « Réussite partielle (4) ». La
dépense s'écrit sur votre fiche. Décrivez votre action avec fougue : le Conteur peut refuser la
dépense, l'outil ne fait que compter. Le Panache ne s'ajoute jamais aux dégâts.

---

## Les cartes sous le panneau

**La journée**

- **Réveil**, après une nuit de sommeil : Panache = 1d10 (0 à 9) + 10 + votre bonus permanent.
  Le reste de la veille est perdu ; les prières reviennent.
- **Repas** (+3) et **Collation** (+1).
- **Exubérance** : sacrifier **tout** votre Panache (3 points au moins, et être conscient) pour
  berner la mort, la vôtre ou celle d'un allié. Un second toucher confirme. Le Conteur valide le
  récit.

**La magie**

La carte liste les sorts de votre fiche. **Exprimer** coûte 1 Panache avec la lueur du sort, 2
sans lueur (1 si vos deux tempéraments donnent le même domaine). Au sort qui porte le Panache
magique du combat à 7, la tablette tire les 20 % de la **silenciada** : vous devenez muet.

---

## Mesurer sur une carte

À Argyropée, la portée dépend **de l'arme**. Sur une carte de l'Atlas, **Mesurer** donne la
distance ; la bande de portée, elle, se règle au pupitre du meneur avec l'arme du tireur.

---

## Ce que le Conteur garde

- **La Guigne** (le Panache que vous dépensez aux tests depuis le réveil, et les 3 points qu'elle
  offre au réveil suivant) se suit au pupitre du Conteur.
- **Le Châtiment vermeil**, la Faveur divine sur un dé de dégâts ou d'initiative, et le Panache
  sur l'initiative se règlent à la table, à la main.
- Les jets des PNJ.

---

*Page écrite le 2026-12-14 d'après le pilote 2.2.0 et le panneau de jet partagé
(`PanneauDeJet.tsx`, blocs `…Argyropee`) ; non essayée sur tablette réelle.*
