# 🐙 Jeu — Cthulhu Hack

> **Pilote décrit :** « Cthulhu Hack » **1.4.0**, exporté le 2026-12-09 (`Export Dirvers/corriges/Cthulhu-Hack-1.4.0.gmos-driver`), qui ne change au 1.3.0 du 06/12 que les **consignes de l'IA** (Fortune, Avantages, « Oui, mais », Matériel, p. 29-43) ; le 1.3.0 changeait au 1.2.0 du 19/11 l'**icône de la Santé mentale** (ci-dessous), corrigé contre le livre français fourni par David ; le 1.1.0 du 23/10 a été essayé par David le 23/10/2026 ; le 1.2.0 y ajoute le **bestiaire du livre** (22 adversaires, p. 54-62). Réimportez-le avec **Remplacer** : aucun identifiant ne change. Retour à [Les jeux et leurs mécaniques](./53-Les-jeux-et-leurs-mecaniques.md).

Deux gestes : la **Sauvegarde**, un d20 sous la caractéristique, et les **dés d'usure**, des
ressources qui sont des dés et qui s'épuisent. Autour d'eux : la **Fortune**, la **Folie
passagère** et le **Choc**, le **Hors Jeu**.

> Règles relues contre le carnet NotebookLM « Cthulhu Hack » le 2026-10-16 (sections « Fortune »,
> « Folie passagère », « Chocs », « Hors Jeu », « Conséquences du Hors Jeu », « Matériel et
> Richesse »). Les trois tables sont dans Table-OS, univers **Cthulhu Hack** : `folies_passageres`,
> `chocs`, `consequences_du_hors_jeu`.

---

## L'icône de la Santé mentale — 06/12/2026

La **Santé mentale** porte son icône devant son libellé, dans le style du thème Cthulhu Hack : une tête
de profil, une spirale à la place de la pensée. L'icône suit le champ partout où il s'affiche — la fiche,
la fiche d'un PNJ, la tablette, et sur la carte de combat le dé d'usure de la Santé mentale.

![La Santé mentale dans la fiche, avec son icône](captures/jeu-cthulhu-hack-icone-sante-mentale.jpg)

Le pilote 1.3.0 déclare l'icône sur le champ (`"icone": "sante-mentale"`) ; le thème en fournit le
dessin (contrat des thèmes v1.8). Sans le dessin du thème, GM-OS met le sien. Réimportez le pilote avec
**Remplacer** pour la voir.

## Le clip des mécanismes — 06/11/2026

[Voir le clip MP4 (3 min 36)](../../output/clips/cthulhu-hack-mecanismes-et-outils.mp4) : huit chapitres, légendes françaises, sans voix.
Sauvegarde, Fortune joueur/MJ, enquête et Matériel, armure, Santé mentale et Choc,
durée des effets, Hors Jeu et variante Pulp, puis tables du jeu.
Les outils sont intégrés à la fiche, Dice-OS, Combat-OS et Table-OS ; aucun module indépendant
Cthulhu Hack au catalogue actuel. Personnages fictifs, valeurs d’exercice et dés préparés ;
pilote1.1.0 inchangé, aucun réimport nécessaire pour ce film.
[Repères des chapitres](../../output/clips/cthulhu-hack/chapitres.md).

## La Sauvegarde

![Le panneau de jet de Cthulhu Hack : une Sauvegarde de Sagesse, seuil 15](captures/jeu-cthulhu-hack-jet.jpg)

- On retient une **caractéristique** : sa valeur est le seuil.
- On lance **1d20** : **sous ou égal au seuil**, la Sauvegarde réussit. Un **1** est un critique,
  un **20** une complication.
- **Avantage / Désavantage** : deux dés, on garde le meilleur ou le moins bon.

![Après le lancer](captures/jeu-cthulhu-hack-jet-lance.jpg)

---

## La Fortune

Règle optionnelle du livre : le joueur **place** des jetons sur sa fiche (champ **Fortune**), et
n'en a **jamais plus de deux**.

| Après un jet raté | Jetons placés | Possible si la fiche en porte |
| :--- | :--- | :--- |
| **Relancer** la Sauvegarde ou la Ressource | 1 | 0 ou 1 |
| **Réussir** la Sauvegarde ou la Ressource | 2 | 0 |

- **Sur la fiche** (panneau de jet, chez vous ou sur la tablette) : sous une Sauvegarde ratée, les
  boutons **« Relancer (+1 Fortune) »** et **« Réussir (+2 Fortune) »**.

  ![Une Sauvegarde de Sagesse ratée : la Fortune, à 0 sur 2, propose de relancer pour un jeton ou de réussir pour deux](captures/jeu-cthulhu-hack-fortune.jpg)
- **Au pupitre** : sous le dernier jet venu d'une fiche — une Sauvegarde demandée depuis la
  tablette, une ressource lancée depuis la carte de combat ou le pupitre — les mêmes deux boutons.
  Une **ressource** sauvée retrouve d'abord le dé qu'elle venait de perdre ; relancée, elle peut
  redescendre.
- **Le meneur défausse** un ou deux jetons depuis **« Fortune — défausse du MJ »** pour une
  complication : *1 jeton* — relancer un test réussi sans Désavantage, un innocent en danger, un
  sombre secret ; *2 jetons* — relancer un test réussi avec Désavantage, un **Choc** sans perte de
  Santé mentale, une nouvelle menace. La fiche s'en libère.

---

## Les dés d'usure

**Santé mentale, Torche, Bagou, Richesse** — et le **Matériel** : chacun est **un dé**, écrit sur
la fiche (« d8 »).

- On la lance quand on la sollicite. **Un 1 ou un 2 la fait descendre d'un cran** : d20 → d12 →
  d10 → d8 → d6 → d4 → épuisée.
- Le nouveau dé **s'écrit tout seul sur la fiche**.
- **Chez vous :** le mode « usure » de [Dice-OS](./34-Dice-OS-le-pupitre.md), ou le bouton de la
  ressource sur la carte de combat.
- **Sur la tablette :** les joueurs ont deux rangées de boutons, **Sauvegardes** et
  **Ressources**. Le jet part chez vous : vous le voyez, et il entre au journal.

### Folie passagère ou Choc

Quand la **Santé mentale** descend d'un cran, le pupitre propose **« Folie passagère »** et
**« Choc »** sous le jet : le livre applique la Folie passagère, et laisse au meneur le choix du
Choc, plus court. Le bouton tire **1d6** dans la table et écrit le résultat à l'historique et au
journal (« 6 — Hurlement : Attire immédiatement l'attention »). Une seule suite par jet.

![Le pupitre après un jet de Santé mentale qui descend de d10 à d8 : la Fortune (relancer, réussir), puis Folie passagère ou Choc](captures/jeu-cthulhu-hack-suites-du-declin.jpg)

### Le Matériel

La fiche porte **quatre emplacements** (section « Matériel ») : le **nom** de l'objet et son
**dé**, de d4 à d20 (d8 pour l'équipement standard). Un emplacement nommé devient une ressource
comme la Torche — sur la tablette, au pupitre. Le livre dit **quand** le tester : au premier moment
calme après usage, à la fin d'un combat pour une arme, chaque jour pour des rations, à chaque usage
pour des jumelles. Dans **« Armures — protection déclarée »**, le MJ indique les PA d'un objet
nommé. Quand son dé descend, il perd automatiquement **1 PA**. La Fortune qui sauve ce déclin
rend également le PA, une seule fois. Une correction manuelle du dé vers le bas compte comme
un déclin ; une réparation reste une modification explicite du dé et des PA.

---

## Combat et santé

- **Santé :** points de vie (PV).
- **Ressources suivies :** Santé mentale, Torche, Bagou, Richesse.
- **Hors Jeu.** À **0 PV**, une conséquence attend sur la fiche et la carte du personnage : 1d10
  dans la table des Conséquences (9+ Essoufflé, 8 Titubant, 7 Commotion, 6 Inconscient, 5 Os brisés,
  4 Estropié, 3 Ravagé, 2 Détruit, 1 Mort). La règle dit de tirer **une fois le danger écarté** :
  cochez **« Le danger est écarté »** avant de tirer. Un résultat permanent propose la répartition
  et les valeurs après perte : **Détruit**, 6 points entre exactement deux Sauvegardes ;
  **Ravagé**, 4 points de personnalité ; **Estropié**, 2 points physiques. La confirmation
  les applique une seule fois et conserve cette décision après rechargement. Une nouvelle chute
  ouvre une nouvelle conséquence. Un survivant récupère ensuite **1D4 PV**, une seule fois.

  ![Aperçu de Détruit : cinq points retirés à Force, un à Sagesse, avant confirmation](captures/jeu-cthulhu-hack-pertes-apercu.jpg)

  ![Le Hors Jeu d'Edith Marsh : pertes permanentes confirmées et récupération après danger](captures/jeu-cthulhu-hack-hors-jeu.jpg)
- **Les PV de la fiche font foi** (2026-10-16) : un coup porté en combat les réécrit, et la barre de
  la carte part d'eux ; leur maximum est la valeur par défaut du champ PV de la fiche.
- La fiche HTML de Cthulhu Hack se relie à son personnage GM-OS : voir
  [Fiche de personnage HTML](./63-Fiche-de-personnage-HTML.md).

### Les adversaires du livre — 19/11/2026

Dans Combat-OS, **Fabriquer des adversaires → Livre** propose les **22 adversaires** du livre
(p. 54-62) : les ennemis communs (Gros bras, Garde, Caïd, Commando, Sorcier…) et ceux du Mythe
(Byakhee, Goule, Profond, Shoggoth…). Posé au combat, un adversaire entre avec ses **Points de
Vie** sur sa carte (le Garde : 14/14) ; ses notes rappellent ses Dés de Vie, ses Points d'Armure,
son **Malus au toucher** et ses attaques **à dégâts fixes**, telles que le livre les écrit —
« Revolver (4), Matraque (2) ×2 ». Le meneur ne lance jamais de dé : un investigateur qui rate sa
Sauvegarde subit ces dégâts, moins son Armure ; sur un **20 naturel**, deux fois les dégâts, puis
l'Armure (Revolver 4 contre 1 PA : 7).

Les profils à échelle (Mort-vivant, Profond) entrent au plus faible de leur fourchette, la règle
complète dans leurs notes ; le Mi-Go n'a pas de Malus au toucher dans le livre. Dans la Forge, l'éditeur du bestiaire
montre ces attaques avec leurs colonnes **Dégâts** et **×**.

**« Riposte »** — sur la carte d'un adversaire, à côté de **Fiche**. Quand un investigateur rate sa
Sauvegarde, vise-le avec l'adversaire (sa **Cible**), puis **Riposte** : la fenêtre s'ouvre sur
« Garde 1 riposte contre Harvey ». Choisis l'**attaque** (celles du livre ; un adversaire fabriqué
fait saisir ses dégâts) ; l'**Armure** de l'investigateur est déjà lue sur sa fiche (les PA de son
Matériel) — ajoute le Couvert à la main ; coche **20 naturel** si sa Sauvegarde l'a donné. Le calcul
se lit : « 4, − Armure 1 = 3 », ou « 4 × 2 (20 naturel) = 8, − Armure 1 = 7 ». **Appliquer 3 à
Harvey** retire les PV de sa fiche et le dit au journal ; une riposte ne s'applique qu'une fois. Une
attaque qui compte plusieurs fois par round (« Matraque (2) ×2 ») le rappelle : une riposte par
Sauvegarde ratée.

![« Riposte » du Garde contre Harvey : Revolver (4), Armure de Harvey 1 lue sur sa fiche, « 4, − Armure 1 = 3 », appliqués](captures/jeu-cthulhu-hack-riposte.jpg)

**L'Armure des adversaires** — dans l'autre sens, quand un investigateur touche un adversaire du
livre, ses **Points d'Armure se retirent** des dégâts (p. 51 : la goule à 1 PA perd 5 sur un 6),
que le coup passe par **Calculer** ou par les boutons **Dégâts** de la carte. Le journal le dit :
« 6 − Armure 1 ». Un soin n'est jamais réduit ; un adversaire fabriqué, sans Armure au bestiaire,
prend le coup entier.

---

## Fortune du MJ et durée des effets

Dans **« Lancer un test »**, le suivi **« Cthulhu Hack — blessures et conséquences »** propose
la **défausse du MJ** : relancer le dernier test réussi enregistré, mettre un innocent en danger,
demander un sombre secret, infliger un Choc sans perte mentale, ou introduire une Menace.
Les deux derniers coûtent deux jetons ; la relance coûte deux avec Désavantage, un autrement.
Les jetons retirés libèrent la fiche. Le MJ joue les conséquences narratives ; aucun secret n'est saisi.

Les Folies et Chocs tirés au pupitre gardent leur effet et leur durée sur la fiche. Dans
**« Temps de jeu et effets »**, le MJ confirme les Moments, minutes, heures,
fin de scène, fin de la prochaine journée ou fin de séance. Les Tremblements diminuent à chaque
Moment. Évanouissement et Délire gardent la plus longue durée entre le D20 explosif en minutes
et la scène. Les malus physiques, Désavantages généraux et incapacités se reportent au jet.
Les Moments se comptent séparément du temps en minutes et heures : aucune conversion n'est imposée.
Les effets liés à la perception ou à un sens demandent toujours l'appréciation du MJ.

![Confus : deux Moments tirés, un restant après confirmation et rechargement](captures/jeu-cthulhu-hack-durees.jpg)

## Variante Pulp

Le mode **standard** reste le choix initial. Le MJ peut cocher **« Variante Pulp »** en dehors
d'une chute en cours. À zéro PV, le premier D10 se tire immédiatement ; chaque nouvelle blessure
demande un nouveau D10 avec **−1 cumulatif**, résultat minimal 1. Un survivant reste actif à zéro.
La récupération attend la confirmation que le danger est écarté et ne se cumule pas pour les
différents tirages d'une même chute. Mort bloque l'activité et la récupération.

![Variante Pulp : premier D10 en attente, puis deuxième tirage avec moins un](captures/jeu-cthulhu-hack-pulp.jpg)

Sur tablette, le joueur lit le suivi de ses conséquences ; les commandes de décision restent au MJ.

![Lecture du suivi et de Confus sur le Hub à 360 pixels](captures/jeu-cthulhu-hack-tablette-360.jpg)

## Les portées — pilote 1.5.0, 12/12/2026

*À réimporter avec « Remplacer » : `Export Dirvers/corriges/Cthulhu-Hack-1.5.0.gmos-driver` (chantier « L’échelle des
cartes et les portées des pilotes », T21).* Ce jeu compte en **distance fixe**, en mètres : la carte convertit grâce à son échelle, et la règle, les cercles et le pupitre donnent la bande.
Source : section « Distances » (v1v3) ; les portées donnent un Désavantage, pas un nombre.

| Bande | Jusqu’à | Modificateur |
| :--- | :--- | :--- |
| Au contact (jusqu’à 1,5 m ; tir : Désavantage) | 1,5 m | 0 |
| Proche (1,5 à 20 m ; mêlée : se déplacer, avec Désavantage) | 20 m | 0 |
| Loin (20 à 40 m) | 40 m | 0 |
| Distant (40 m et plus) | au-delà de 40 m | 0 |

Un modificateur de 0 suivi d’une règle dans le libellé (une difficulté, une compétence divisée…) : le
livre ne donne pas de nombre à ajouter au jet, le meneur applique la règle. Voir
[Les portées : comment chaque jeu compte](./53-Les-jeux-et-leurs-mecaniques.md#les-portées--comment-chaque-jeu-compte).

## Ce qui reste à la main

- Le moment où tester le Matériel, les réparations et la déduction d'armure/couvert des dégâts.
- L'interprétation des Folies et effets narratifs de Fortune ; le test de Constitution et
  l'éventuelle perte de PV de l'Évanouissement.
- Les séquelles mentales définitives, la récupération mentale, les soins spéciaux et les cartes Contrecoups.
