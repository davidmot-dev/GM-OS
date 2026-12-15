# 🎭 Pénombre — la tablette du joueur

> **Pilote :** Pénombre 2.3.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté Psycholune
> (le meneur) : [guide Pénombre](../User%20Guides/54-Jeu-Penombre.md).

## En bref

| Sur votre tablette | Pour Pénombre |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche d'Éminence grise) |
| **Le jet** | Le **dé de l'harmonique** (D4 à D12) et **autant de D6 que le niveau d'un atout** ; chaque dé se lit à part |
| **Avant le jet** | Les **jetons** : tenter des merveilles, action collégiale, effet magique, un atout de plus |
| **Après le jet** | Les trois issues d'un jet insuffisant, la relance, la fausse note, l'envolée, la merveille |
| **Réserves communes** | La **Réserve collégiale** (jusqu'à 10), que vous dépensez ensemble |
| **Modules du jeu** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Lancine sur la tablette](captures/jeu-penombre-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu de Lancine, sur la tablette](captures/jeu-penombre-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Vos jetons et la réserve collégiale

- **Votre conscience** tient en trois nombres sur votre fiche : la **conscience** (7 à la
  création), les **jetons restants** (non perdus) et les **jetons actifs** (encore dépensables).
  Dépenser retourne un jeton actif ; perdre retire un jeton, les inactifs d'abord.
- **La Réserve collégiale** paraît sous l'en-tête de votre fiche, avec des boutons + et − : elle
  appartient au groupe. Elle ne se perd jamais.
- **Sa taille** — son plafond — n'a pas de compteur sur la tablette : 10 jetons si toutes les
  Éminences grises sont harmonieuses, 5 si l'une est fausse, aucun si l'une est dissonante. C'est le
  **Psycholune** qui la recompte ; après une merveille lancée depuis la tablette qui change votre
  timbre, la carte dit « Le meneur recompte la réserve collégiale. »

**Troublée** (tous vos jetons inactifs), vous ne pouvez plus rien payer : cocher une dépense
bloque le lancer. **Épuisée** (tous vos jetons perdus), vous ne pouvez plus agir. Une
**dissonante** ne paie pas en jetons collégiaux.

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : l'**harmonique** de l'action — âme (sociale), esprit (mental), étincelle
   (sensorielle), nature (physique) ou nuit (scélérate) — et, au choix, **un atout**.
2. **Préparer** :
   - la **difficulté**, de 1 à 20, et les éléments **avantageux** (−1) ou **désavantageux** (+1) ;
   - les **succès ajoutés** : une riposte (+1), une modification, les succès des autres
     participants d'une action collégiale ;
   - ce qui coûte **1 jeton** chacun :

     | Dépense | Ce qu'elle fait |
     | :--- | :--- |
     | **Tenter des merveilles** | le **D20 merveilleux** remplace le dé harmonique |
     | **Action collégiale** | vous agissez avec d'autres Éminences grises |
     | **Effet magique** | plus 1 jeton par niveau de maîtrise manquant ; niveau, cible, distance et temps calculent la difficulté |
     | **Un atout de plus** | autant de fois qu'il y a d'atouts |

   - **qui paie** : votre conscience, ou la réserve collégiale.
3. **Lancer** : les jetons se dépensent au lancer.

| Valeur sur un dé | Succès |
| :--- | :--- |
| 1-3 | 0 |
| 4-7 | 1 |
| 8-11 | 2 |
| 12-15 | 3 |
| 16-19 | 4 |
| 20 | 5 |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet de Lancine, composantes choisies](captures/jeu-penombre-tablette-test.jpg) | ![Le même panneau après Lancer : les dés et le bilan](captures/jeu-penombre-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

### Quand les succès manquent

La carte propose les trois issues ; le Psycholune choisit ou vous laisse choisir :

| Issue | Ce qu'elle coûte |
| :--- | :--- |
| **Réussite mitigée** | les succès manquants se paient en jetons (conscience ou réserve collégiale) |
| **Prolongation** | autant de jetons de conscience **perdus** ; l'action suivante a pour difficulté le nombre de succès manquants |
| **Échec** | rien ; une autre voie reste ouverte |

**Relancer** : cochez les dés à relancer, pour 1 jeton. Les conséquences déjà obtenues restent.

### Les conséquences

| Ce que montre le dé | Le geste sous le résultat |
| :--- | :--- |
| **Fausse note** (1 sur le dé harmonique) | « Perdre 1 jeton », les inactifs d'abord |
| **Envolée** (maximum du dé harmonique) | réactiver un jeton de conscience, ou un jeton collégial (pas pour une dissonante) |
| **Incident magique** (1 sur le D20) | un rappel selon votre timbre : incident, ou contamination par une peste |
| **Merveille** (20 sur le D20) | « Cocher la partition » : case « clé » et un pouvoir, ou case « note » ; le timbre change ; une partition complète donne +1 en conscience |

---

## Les affrontements

Le Psycholune ne lance jamais. Vous attaquez depuis la tablette contre l'**adversité** de
l'adversaire ; vos succès sont saisis par le Psycholune dans Combat-OS et retirent autant de
**résilience**. Les actions adverses vous font perdre des jetons : votre fiche le reflète. Une
riposte (+1) ou une modification se reporte dans « Succès ajoutés » de votre prochain test.

---

## Mesurer sur une carte

Pénombre compte en **bandes abstraites** (Proche, Lointain, Hors champ) : la tablette donne la
distance, mais la bande se choisit au pupitre.

---

## Ce que le Psycholune garde

- Le **recompte** de la réserve collégiale.
- Les affrontements dans Combat-OS : profil, actions adverses, dissonance, opéra harmonique.
- Les **complications** et les conséquences techniques d'une réussite.

---

*Page écrite le 2026-12-14 d'après le pilote 2.3.0 (Réserve collégiale manipulable par les
joueurs ; sa taille, hors du bandeau, n'est pas montrée à la tablette) et le panneau de jet (`PanneauDeJet` : seul le recompte
est réservé au meneur) ; non essayée sur tablette réelle.*
