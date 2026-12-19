# 🎬 Arkeos Adventures — la tablette du joueur

> **Pilote :** Arkeos Adventures 2.1.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide Arkeos](../User%20Guides/54-Jeu-Arkeos.md).

## En bref

| Sur votre tablette | Pour Arkeos Adventures |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche de héros, reliée champ par champ) |
| **Le jet** | **Aucun dé pour agir** : vous **misez** de l'Audace, plus vos bonus, contre le **Danger** |
| **Après le jet** | La marge, la **Fortune** si vous avez pris des risques, les **Touches** à encaisser, la **Baraka** sur une égalité |
| **Réserves communes** | La **jauge d'Intrigue des héros** (vous la manipulez), celle du Meneur (en lecture), la **carte Cliffhanger** |
| **Modules du jeu** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Lucie Marlowe sur la tablette, sous les jauges d'Intrigue et la carte Cliffhanger](captures/jeu-arkeos-tablette-synthese.jpg) | ![Ma fiche : la fiche de héros de Lucie Marlowe, sur la tablette](captures/jeu-arkeos-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : le **Trait** de l'action — Action, Réflexion ou Interaction. Sa valeur est votre
   bonus d'Archétype, de 0 à 2.
2. **Préparer** :
   - votre **mise d'Audace**, de 1 à 12 ;
   - le **Danger** annoncé par le Meneur, de 4 à 24. Le menu à côté du nombre le règle d'un geste
     sur un palier du livre : **Évident** 4, **Facile** 8, **Incertain** 12, **Épineux** 16,
     **Insensé** 20, **Dantesque** 24. Fermé, il affiche le palier atteint par le nombre tapé
     (« Facile » pour 8 à 11) ;
   - vos bonus : **Atout** (+2), **Ressource**, **fétiche** (+1), **Vécu** (1 à 3), **Souvenir utile**
     (+2), et **Autre** pour les coups de pouce de vos alliés (2 chacun).
   La carte dit votre total, votre Audace disponible, et si la mise **fait prendre des risques**.
3. **Miser** : sans risque, **aucun dé** ; le verdict tombe aussitôt. Une mise plus haute que votre
   Audace disponible ne part pas : le bouton reste grisé.
   Un **Souvenir utile** coché prend son point à la jauge d'Intrigue des héros au moment où vous
   misez, puis se décoche. La case dit combien de points il reste ; jauge vide, elle ne se coche pas.

**Prendre des risques**, c'est miser plus de la moitié de votre Audace disponible : plus de 6 sur
12, plus de 4 sur 8. Vos bonus n'y comptent pas. Le panneau tire alors la **Fortune**, un d6 puis
un d10 : la **Bonne** aide, la **Neutre** ne change rien, la **Mauvaise** fait échouer l'action.

### Les trois réglages de la dernière ligne

La plupart du temps, ils restent à zéro ou décochés.

- **Seuil de risque +** : certaines Ressources repoussent d'un point le moment où l'on prend des
  risques, dans un Trait : **Brodequins**, **Cigare** ou **Machette** en Action, **Casse-tête de
  poche** en Réflexion, **Trousse de toilette** en Interaction. Tapez le nombre de points qui
  s'appliquent à cette action. Avec 12 d'Audace et une Machette, en Action, vous misez jusqu'à 7
  sans risque.
- **Technologie antédiluvienne** : cochez-la quand votre héros manipule une technologie
  antédiluvienne. Tant que votre **Réminiscience** ne dépasse pas 6, miser plus qu'elle fait prendre
  des risques, dès 1 point si elle est à zéro. Au-delà de 6, la règle habituelle revient. La carte
  dit alors « risque au-delà de … ou de la Réminiscience ».
- **Écart d'Amplitude** : en combat ou en poursuite, la catégorie de votre arme, de votre taille ou
  de votre vitesse, moins celle de l'adversaire. Les catégories vont de 0 (poings, calibre courant,
  humain) à 5 (canon, T-Rex). Le Meneur vous dit l'écart ; hors combat et poursuite, laissez 0.
  - **Positif**, il joue pour vous : vous infligez autant de Touches en plus quand vous l'emportez,
    et vous en subissez autant de moins quand vous échouez.
  - **Négatif**, c'est l'inverse.
  - Quand l'écart efface toute la marge, le coup ne fait qu'égratigner : « L'Amplitude absorbe la
    marge ». Une mitraillette (2) contre un T-Rex (5) donne un écart de −3 : une marge de +2 ne fait
    qu'égratigner la bête.

| Marge (mises − Danger) | Libellé |
| :--- | :--- |
| +6 ou plus | Magnifique ! |
| +4, +5 | Très bien ! |
| +1 à +3 | Ouf ! De justesse |
| 0 | Statu quo ou Baraka |
| −1 à −3 | À un cheveu |
| −4, −5 | Et merde ! |
| −6 ou moins | Là, j’me suis bien planté ! |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet de Lucie Marlowe : l'Action, une mise de 4 contre un Danger de 8](captures/jeu-arkeos-tablette-test.jpg) | ![Le même panneau après Miser : la marge et les Touches à encaisser](captures/jeu-arkeos-tablette-resultat.jpg) |
| *La mise préparée* | *Le verdict* |

### Après le jet

- **Touches subies** : sur un échec, la marge devient des Touches. **Encaisser** les retire de
  votre Audace et dit votre état — En pleine forme, Égratigné, Diminué, Affaibli, HS. Plus de la
  moitié en une fois : **blessure grave**.
- **Baraka** : sur une égalité, jouez à pile ou face, puis touchez **Baraka gagnée** (le Danger
  tombe à zéro) ou **Baraka perdue** (votre Audace tombe à zéro).
- **Souvenir utile** : son point d'Intrigue est déjà retiré de la jauge des héros. Les points que
  la Bonne Fortune fait gagner, eux, s'ajoutent à la main.

Ce que vous écrivez part chez le Meneur, qui tient les fiches.

---

## Les réserves de la table

En tête de votre fiche :

- la **jauge d'Intrigue des héros**, de 0 à 12 : vous la montez et la descendez ;
- la **jauge d'Intrigue du Meneur**, que vous voyez sans la toucher ;
- la **carte Cliffhanger** : jouée une fois par séance, pour sauver un héros.

---

## Ce que le Meneur garde

- Le **Danger** de chaque action. En combat, c'est lui qui ouvre **« Affronter »** sur la carte de
  l'adversaire dans Combat-OS : votre mise y est réglée, et vos Touches ôtées à son Danger.
- Votre **Archétype** : le choisir sur la fiche, chez le Meneur, pose vos trois Traits. Votre
  tablette les montre en lecture.
- Les effets de Fortune qui portent sur la **prochaine** action ou sur les **alliés** : le panneau
  les nomme, la table les applique.
- L'Audace immobilisée par une Faiblesse, un fardeau ou un lien.

---

*Page écrite le 2026-12-17 d'après le pilote 2.0.0, mise à jour le 18/12 pour le 2.1.0 (« Miser »,
Souvenir, Archétype), complétée le 19/12 (menu du Danger, Seuil de risque +, Technologie
antédiluvienne, Écart d'Amplitude, lus dans `ArkeosAuJet.tsx` et `arkeos.ts`) ; captures du 18/12 par
`e2e/capturesDesGuidesDesJoueurs.spec.ts` (tablette émulée 768 × 1024). Non essayée sur tablette réelle.*
