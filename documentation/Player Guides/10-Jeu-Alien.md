# 👽 Alien — la tablette du joueur

> **Pilote :** ALIEN, le jeu de rôle, version 1.13.0. Les gestes communs à tous les jeux sont
> dans [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté Maman
> (la meneuse) : [guide Alien](../User%20Guides/54-Jeu-Alien.md).

## En bref

| Sur votre tablette | Pour Alien |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche de personnage Alien) |
| **Le jet** | **Attribut + Compétence** en d6, plus autant de **dés de Stress** que votre Niveau de Stress ; chaque **6** réussit |
| **Après le jet** | **Forcer le jet** (Stress +1), **Dépenser un Point de Récit**, le **Test de Panique** sur un 1 de Stress |
| **Cartes sous le jet** | Actions Alien, Cinéma et Campagne, **Blessures et soins**, **Stress et Panique** — en consultation |
| **Réserves communes** | Les réserves de survie du groupe (Air, Eau, Nourriture, Énergie) ne s'affichent pas sur la tablette |
| **Modules du jeu** | **MU/TH/UR 6000**, **Détecteur de mouvement M314**, **Combat spatial**, **La colonie** |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Dana Okoro sur la tablette](captures/jeu-alien-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu de Dana Okoro, sur la tablette](captures/jeu-alien-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : un **Attribut** et une **Compétence** ; leur somme donne les dés. Le **Niveau de
   Stress** ajoute autant de **dés de Stress**, comptés à part.
2. **Préparer le test Alien** :
   - l'**arme** et, pour un tir, la portée et la taille de la cible ;
   - le **bonus d'outil** ou de talent, le **modificateur de situation**, l'**aide** (+1 par
     personne, trois au plus) — Maman valide leur pertinence ;
   - l'encadré **« Équipement porté »** : les effets des objets que vous portez et qui visent ce jet,
     avec leur condition (« sous l'eau »). **Rien n'est coché d'office** : cochez ce qui joue ici.
3. **Lancer** : chaque **6** est une réussite.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet de Dana Okoro, composantes choisies](captures/jeu-alien-tablette-test.jpg) | ![Le même panneau après Lancer : les dés et le bilan](captures/jeu-alien-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

### Forcer le jet

Après le lancer, **« Forcer le jet »** :

- votre **Niveau de Stress monte d'un point** sur la fiche, et un **nouveau dé de Stress** part avec
  la relance ;
- les **6 restent** ; tout le reste se relance (cerclé) ;
- **une fois par test**, ou **deux** avec le talent qui couvre l'attribut du jet (Dépassement de soi,
  Cran, Vif, Téméraire, Ruse, Curiosité, Compassion, Influence).

On ne force pas après une Panique au premier lancer, ni avec un **androïde**.

### Le Point de Récit

**« Dépenser un Point de Récit »**, après le lancer : un **6** s'ajoute au jet (cerclé de vert), et
votre fiche perd un point.

### La Panique

**Un 1 sur un dé de Stress déclenche la Panique.** La tablette désigne le dé et propose **« Test de
Panique »** : 1D6 + Niveau de Stress. Le **total remonte à Maman**, qui lit la ligne de la table.
Jusqu'au test, le résultat est **provisoire** ; à 10 ou plus, l'action est annulée, même avec des
six.

![Un jet sur la tablette à 360 px : deux six, un 1 de Stress, et le test de Panique (6 + 4 = 10) qui annule l'action](../User%20Guides/captures/jeu-alien-panique-tablette-360.jpg)

---

## Les cartes sous le jet

Toutes se **consultent** : les commandes restent au poste de Maman.

| Carte | Ce que vous y voyez |
| :--- | :--- |
| **Actions Alien — Round n** | vos cartes d'initiative et le budget du créneau (une lente et une rapide, ou deux rapides) ; Maman déclare et paie les actions |
| **Cinéma et Campagne Alien** | le mode, le scénario ou la séance, vos PX, vos Points de Récit, votre Camarade et votre Rival. « Les objectifs Cinéma vous sont remis dans la messagerie privée du Hub. » |
| **Blessures et soins** | votre état et vos blessures ; avec un synthétique, vos avaries et l'intervention en cours ; la **Survie** (Affamé, Déshydraté, Épuisé, Gelé) |
| **Stress et Panique** | l'effet de Panique en cours, les **demandes de test de Panique** de Maman (elles restent jusqu'à leur résolution), vos traumatismes |

**Votre objectif secret** d'acte (mode Cinéma) arrive dans **Messages**, à vous seul.

---

## Les quatre modules

Maman ouvre chaque module **séparément**, personnage par personnage, pendant la séance (onglet
**Modules du jeu**).

### MU/TH/UR 6000 — le terminal

Un terminal privé, à trame CRT. Boutons rapides : **HELP**, **STATUS**, **LIST**, **HACK**,
**CLEAR** ; le champ « Commande ou /M votre question » pour le reste.

![Le terminal MU/TH/UR 6000 ouvert dans Modules du jeu, sur une tablette en paysage](../User%20Guides/captures/jeu-alien-module-joueur.jpg)

| Commande | Ce qu'elle fait |
| :--- | :--- |
| **/M votre question** | une question privée à Maman ; elle attend sa réponse, que vous seul recevez |
| **LIST** | les dossiers auxquels vous avez accès |
| **READ identifiant** | lire un dossier (« READ rapport-quarantaine ») |
| **CODE son_code** | débloquer un dossier protégé, ou déclencher un protocole |
| **HACK** | tenter une intrusion : le terminal se brouille cinq secondes, puis attend l'arbitrage de Maman. Le brouillage ne donne aucun privilège. |
| **CLEAR** | nettoie votre journal, sans effacer vos demandes |

Si votre tablette est l'appareil désigné pour le son, touchez **Activer le son** pour la sirène et
les annonces d'une alerte.

### Détecteur de mouvement M314

Le radar se met en activité quand Maman **démarre le scan**. Touchez **Activer les bips ici** pour
les entendre (ils restent sur votre tablette). Vous recevez **les zones repérées et leurs échos**,
sans nom, nature ni position des pions immobiles. **Un écho n'accorde aucune ligne de vue.**

- Un écho **dans votre zone** se montre en points tout proches du centre ; les bips accélèrent avec
  l'écho le plus proche.
- **Si vous êtes le porteur désigné**, vous **orientez** l'appareil : **↶ 15° / 15° ↷** ou le
  curseur **Cap du détecteur** ; le cap se partage avec les autres destinataires. Tourner n'use
  aucune batterie et ne rescanne pas.
- La **batterie** se teste après chaque scan ; vide, plus de scan.

![Le détecteur chez le porteur, à 360 px : un écho dans le cône, le cap à 90°, les boutons de 15° et les bips](../User%20Guides/captures/jeu-alien-a11-joueur-360.jpg)

### Combat spatial

Pendant un affrontement entre vaisseaux, vous voyez **votre vaisseau en entier**, ses postes et vos
dés, l'état du combat et le journal. Quatre phases par Tour : senseurs, pilote, artilleur,
ingénieur.

- **Les ordres, en secret** : si vous tenez le poste de la phase (ou si vous êtes le capitaine),
  vous **donnez l'ordre** depuis la tablette. Vous ne voyez pas les ordres adverses.
- **Résoudre** : vous pouvez résoudre vous-même votre poste ; votre jet attend **Forcer le jet
  (Stress +1)** ou **Valider le jet**. Un 1 de Stress déclenche la **Panique spatiale**.
- L'adversaire reste un **contact non identifié** tant que son transpondeur est coupé et qu'aucun
  vaisseau du groupe ne l'a verrouillé.

![La tablette d'un opérateur-senseurs à 360 px : ses dés, son ordre, un contact non identifié](../User%20Guides/captures/jeu-alien-spatial-tablette.jpg)

### La colonie

En **lecture seule** (« Lecture seule — la meneuse tient la colonie ») : ses attributs, son niveau,
ses initiatives, son équipe de commandement et les Cycles passés. La fondation en cours et la fin de
Cycle avant sa clôture n'y paraissent pas.

---

## Mesurer sur une carte

Alien compte en **zones** : la tablette donne la distance, mais la portée (contact −3, courte 0,
moyenne −1, longue −2, extrême −3) se choisit au pupitre.

---

## Ce que Maman garde

- Les **réserves de survie** du groupe, les tests d'Air et les privations.
- Le paiement des **actions**, les dégâts, la protection, les soins, les réparations des synthétiques.
- Les fins d'effet de Panique, la contagion, le bilan de séance ; les fins d'acte et les PX.
- Dans les modules : les dossiers et protocoles de MU/TH/UR, le scan et le plan du M314, les ordres
  adverses, la colonie.

---

*Page écrite le 2026-12-14 d'après le pilote 1.13.0 (quatre réserves de survie hors du bandeau,
quatre modules), le panneau de jet (cartes Actions, Cinéma et Campagne, Blessures et Stress en mode
joueur) et les vues joueur des modules (terminal MU/TH/UR, détecteur, `VueEquipage` du combat
spatial, `VueColonieJoueur`). Le guide meneur signale des parcours réussis dans le vrai Hub ;
l'essai sur tablettes physiques reste à faire.*
