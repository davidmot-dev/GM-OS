# 🎭 Chroniques Oubliées Contemporain — la tablette du joueur

> **Pilote :** COC 2.3.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide COC](../User%20Guides/54-Jeu-COC.md).

## En bref

| Sur votre tablette | Pour COC |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche COC, reliée) |
| **Le jet** | **d20 + une caractéristique** (ou une attaque, ou une arme) contre une difficulté ou la DEF de la cible |
| **Après le jet** | L'**échelle du héros** (+2, +5, Légende) ou du **blues** ; les DM d'une attaque réussie |
| **Cartes du jeu** | Héroïsme hors du test, capacités de Voies, choc et séquelles (en lecture) |
| **Réserves communes** | Aucune |
| **Modules du jeu** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique d'Amelia Steele sur la tablette](captures/jeu-coc-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu d'Amelia Steele, sur la tablette](captures/jeu-coc-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : une **caractéristique** (AGI, CON, FOR, PER, CHA, INT, VOL), l'**ATC** ou l'**ATD**,
   ou une **arme** de votre fiche sous son nom (« Couteau (2) »). La ligne **Bonus** dit ce qui
   s'ajoute au dé.
2. **Préparer** :
   - la **difficulté** annoncée : Très facile 5, Facile 10, Moyenne 15, Difficile 20, Très
     difficile 25 ; pour une attaque, la **DEF de la cible** ;
   - les **conditions** favorables et défavorables (elles se compensent ; ±2, ±5 ou ±10) ;
   - les **aides** : +2 par allié ;
   - **Autre** : un rang de Voie, l'attitude de l'interlocuteur ;
   - votre pire **état préjudiciable** (fatigué −2, épuisé −5…) ;
   - **dé bonus** ou **dé malus** (deux d20, le meilleur ou le pire) ;
   - **prendre son temps** (10 au lieu du dé, sans critique).
3. **Lancer**.

Votre **échelle de santé** retire d'elle-même son malus aux actions physiques (AGI, CON, FOR,
attaques). Si vous jouez au **blues**, son état joue sur la VOL et les interactions.

| Résultat | Quand |
| :--- | :--- |
| **Réussite critique** | un 20 naturel (ou la plage élargie), quel que soit le total |
| **Réussite** | le total atteint la difficulté |
| **Échec** | le total reste en dessous |
| **Échec critique** | un 1 naturel (ou la plage élargie), quel que soit le total |

La **marge** s'affiche sous le résultat : une fouille peut donner un, deux ou trois indices selon
qu'elle dépasse 10, 15 ou 20.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet d'Amelia Steele, composantes choisies](captures/jeu-coc-tablette-test.jpg) | ![Le même panneau après Lancer : les dés et le bilan](captures/jeu-coc-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

### Les capacités de Voies

Après avoir composé le test, ouvrez la carte des **capacités de Voies** et **cochez seulement
celles qui s'appliquent** à la situation (Amateur contact, Furtif, Vigilant, Fin limier,
Spécialiste). L'aperçu montre le bonus, sa source et la page. Les cases se décochent après le
lancer. Seules les Voies que le meneur a reliées dans votre fiche en proposent.

### Après le jet : l'échelle du héros

Sous le résultat, le panneau propose de **régresser** sur votre échelle pour **+2** (palier 1) ou
**+5** (palier 2), de deux échelons pour doubler. Le bonus s'ajoute au test qui vient d'être fait.
Un 1 naturel reste un échec critique. Une réussite ou un échec critique propose **+1 échelon**.

### Les DM d'une attaque réussie

Après une attaque réussie, la carte des **DM** prépare les dégâts : la cible, le type d'arme, la
formule de l'arme, la FOR, le bonus critique. **Lancer les DM** les tire. Le coup s'applique sur la
cible, RD retirée une fois ; demandez au meneur de confirmer avant de l'appliquer depuis la
tablette.

---

## Les cartes sous le panneau

- **Héroïsme hors du test** : dépenser des échelons pour l'initiative, la DEF contre une attaque,
  les DM ou le mouvement, ou atteindre la **Légende**. Choisissez, vérifiez l'aperçu et le coût,
  confirmez. Impossible au **blues**.
- **Choc et séquelles** : après un événement choquant, la tablette montre le choc et les séquelles
  (Amnésie, Déni, Fascination, Réminiscence) **que le meneur a confirmés**. Vous ne les décidez
  pas.

---

## Mesurer sur une carte

COC compte en mètres : **Mesurer** donne la distance et la bande — Au contact (2 m), Courte
(jusqu'à 50 m), Moyenne (100 m), Longue (200 m), Très longue. Le modificateur (±2 ou ±5) dépend de
la portée de l'arme.

---

## Ce que le meneur garde

- Les **conséquences de santé** (CON, action perdue, inconscience) et leurs durées.
- L'**événement choquant** : le test de VOL, le choc, la séquelle.
- Les **rôles des PNJ**, le Pulp et les bandes.
- La montée et la descente du **blues**.

---

*Page écrite le 2026-12-14 d'après le pilote 2.3.0 et le panneau de jet partagé
(`CocAuJet.tsx`, `CartesCoc.tsx`). Le clip du 06/11 montre le vrai Hub
(`output/clips/coc-mecanismes-et-tablette.mp4`). L'application des DM depuis la tablette n'a pas
été essayée.*
