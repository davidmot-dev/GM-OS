# 🌑 Symbaroum — la tablette du joueur

> **Pilote :** Symbaroum 2.1.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide Symbaroum](../User%20Guides/54-Jeu-Symbaroum.md).

## En bref

| Sur votre tablette | Pour Symbaroum |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche de personnage) |
| **Le jet** | **1d20 sous l'attribut**, modifié par l'Attribut adverse et la difficulté |
| **Qui lance** | **Toujours vous** : pour attaquer comme pour vous défendre. Le meneur ne lance pas. |
| **Après le jet** | **Les dégâts** (attaque réussie), **Encaisser** (Défense ratée) |
| **Cartes sous le jet** | Endurance et agonie, Corruption et Stigmates, Le tour de combat, Bourse, Règles optionnelles (en lecture) |
| **Réserves communes / modules** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique d'Éléna des Brumes sur la tablette](captures/jeu-symbaroum-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu d'Éléna des Brumes, sur la tablette](captures/jeu-symbaroum-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : un des huit attributs — Agilité, Astuce, Discrétion, Force, Persuasion,
   Précision, Vigilance, Volonté — ou la **Défense**. Sa valeur est le seuil.
2. **Préparer** — trois réglages qui **s'additionnent** :
   - **Attribut adverse** : on retire **10 moins cet Attribut** (un adversaire à 13 donne −3) ;
     case vide, pas d'opposition ;
   - **Modificateur** : de **+5** (très facile) à **−5** (très complexe) ;
   - **Avantage tactique** (encerclement, surprise, cible à terre…) : **+2** au seuil et **+1D4
     aux dégâts** ; une case, pas un compteur.

   Le calcul se lit sous **Seuil** : `15 + (10 − 13) + 2`, soit 14. Ces réglages **restent** d'un
   jet à l'autre : remettez-les à zéro quand l'adversaire change.
   - **Nature du test** : **Attaque**, **Défense** ou **Test**.
   - **Tirage** : « Deux dés, le meilleur / le pire » — pour la cécité ou certains Talents (vous
     aveuglé : le pire ; votre ennemi aveuglé : le meilleur).
3. **Lancer** : sous ou égal au seuil, c'est réussi. Le 1 et le 20 n'ont pas d'effet de base.

<!-- captures-tablette -->
![L'onglet Lancer un test d'Éléna des Brumes : Sauvegardes et le reste du jet](captures/jeu-symbaroum-tablette-test.jpg)

---

## Attaquer : les dégâts

Une **attaque réussie** ouvre **« Les dégâts »** :

- l'**arme** de votre fiche, ou « Autre… » ;
- **Avantage +1D4**, repris de l'Avantage tactique coché ;
- la **protection fixe** du PNJ et, si vous la connaissez, sa **Résistance à la douleur** ;
- **Lancer** : les dégâts effectifs, jamais négatifs. Si la douleur est atteinte en un coup,
  **vous choisissez** : la cible tombe à terre, ou une Attaque gratuite.

Le PNJ perd ces points chez le meneur, dans le suivi de combat.

## Vous défendre : encaisser

Une **Défense ratée** ouvre **« Encaisser »** : les **dégâts fixes** annoncés par le meneur, leur
**genre** et votre **armure**. Le bouton lance votre protection, retire le reste de votre
**Endurance** et l'écrit sur votre fiche.

| Genre | L'armure | L'Endurance |
| :--- | :--- | :--- |
| Physique | se soustrait | baisse |
| Acide | se soustrait, chaque tour | baisse, jusqu'à l'enlever |
| Poison qui agit | ne compte plus | baisse chaque tour |
| Sur un Attribut | — | ne change pas ; l'Attribut nommé baisse |

---

## Les cartes sous le jet

| Carte | Sur la tablette |
| :--- | :--- |
| **Endurance et agonie** | Votre Endurance, votre Résistance à la douleur, votre état. **Mourant**, le bouton **« Test de mort (1D20) »** se lance à chaque tour : 1, vous vous réveillez ; 2–10, le test continue ; 11–19, compté (le troisième tue) ; 20, la mort. Les **soins** : repos, élixir, Medicus selon son rang. « Annuler la mort » reste au meneur. |
| **Corruption et Stigmates** | Votre Corruption totale, votre seuil, votre Ombre. **Ce qui corrompt** (pouvoir, rituel, artéfact, +1D4 temporaire lancé) ; les **Stigmates** temporaires ou permanents ; **« Un jour passe »**. |
| **Le tour de combat** | Les rappels : Action de combat et de mouvement, Réactions, arme Longue, se désengager, se relever, élixir. |
| **Bourse** | **1 thaler = 10 shillings = 100 ortegs** ; **Recevoir** et **Payer**, jamais plus que ce que vous avez. |
| **Règles optionnelles** | **En lecture** : celles que la table a retenues (Mort subite, dégâts critiques, attaques parfaites, refaire un jet…). |

Avec les options de la table, sous le résultat : **« Refaire ce jet »** contre **1 Expérience** ou
**1 Corruption permanente**, une seule fois.

---

## Mesurer sur une carte

Symbaroum compte en **bandes abstraites** (corps à corps, courte distance, grande distance) : la
tablette donne la distance, mais la bande se choisit au pupitre.

---

## Ce que le meneur garde

- La **fin de scène**, qui vide la Corruption temporaire.
- Le franchissement du **seuil de Corruption** (choisir un Stigmate) et l'**Abomination**.
- Les cartes **Valeurs dérivées**, **Création et progression** (Expérience, rangs) et **Voyage**.
- Le choix des règles optionnelles de la campagne.

---

*Page écrite le 2026-12-14 d'après le pilote 2.1.0 et le panneau de jet (Valeurs dérivées,
Création et Voyage réservés au meneur ; Endurance et agonie en mode joueur ; règles optionnelles en
lecture ; alertes de seuil au seul tableau de bord du meneur) ; non essayée sur tablette réelle.*
