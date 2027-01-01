# 🐀 Warhammer — la tablette du joueur

> **Pilote :** Warhammer 2.2.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide Warhammer](../User%20Guides/54-Jeu-Warhammer.md).

## En bref

| Sur votre tablette | Pour Warhammer |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la feuille de personnage du jeu) |
| **Le jet** | Un **d100** : faites la valeur affichée, ou moins |
| **Après le jet** | Les **DR** (Degrés de Réussite), et votre **Chance** pour relancer ou gagner un DR |
| **Vos réserves** | Chance, Destin, Détermination, Résilience, sous le jet |
| **Votre Corruption** | Vos points, votre seuil et vos mutations, dès que vous en avez |
| **Vos prières** | Si vous avez la Compétence Prière : la prière à dire, vos améliorations, la Colère des dieux |
| **Vos Sorts** | Si vous avez Langue (Magick) et un Sort sur votre fiche : le lancer, le focaliser, placer ses améliorations |
| **Modules du jeu** | Aucun |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Greta Holz sur la tablette](captures/jeu-warhammer-tablette-synthese.jpg) | ![Ma fiche : la feuille de personnage de Greta Holz sur la tablette](captures/jeu-warhammer-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**. Si le Meneur vous demande un jet, une bannière l'ouvre déjà réglé.

1. **Composer** : la Compétence ou la Caractéristique. La tablette additionne elle-même la Caractéristique
   et vos Augmentations. Une Compétence Avancée où vous n'avez aucune Augmentation n'est pas proposée.
2. **Préparer** : la difficulté annoncée par le Meneur et le **Soutien** de vos compagnons (un point par
   personnage qui aide). Avec une arme à Atouts, choisissez-la ici. Pendant un combat, votre **Avantage** et
   vos États comptent d'office : n'ajoutez de l'Avantage que si le Meneur le dit, et cochez un État qui ne
   vaut que dans certains cas.
3. **Lancer**. Le grand nombre est la valeur à ne pas dépasser.

De 01 à 05, vous réussissez toujours. De 96 à 00, vous échouez toujours.

**Lire le résultat.** Plus le DR est haut, mieux c'est. Un DR 0 peut être un succès de justesse ou un échec
de justesse : le mot en dessous le dit. Contre un adversaire, c'est le plus haut DR qui l'emporte.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet : Ramer, valeur 45](captures/jeu-warhammer-tablette-test.jpg) | ![Un 77 contre 45 : un Échec, la Chance pour relancer, et le Sombre Pacte](captures/jeu-warhammer-tablette-resultat.jpg) |
| *Le Test préparé* | *Le résultat, et la Chance* |

### La Chance, tout de suite après

Sous le résultat, un point de Chance permet de :

- **Relancer** un Test raté, une seule fois par Test ;
- ajouter **+1 DR**, réussi ou raté.

### Le Sombre Pacte

Sous un Test raté, vous pouvez aussi **relancer contre 1 Point de Corruption**, même si vous avez déjà relancé. Vous seul en
décidez. Le bloc dit combien de points vous avez, et prévient quand le prochain dépasse votre seuil : le Meneur vous
demandera alors un Test de Résistance.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Sous un Échec : la Chance, puis le Sombre Pacte](captures/jeu-warhammer-tablette-sombre-pacte.jpg) | ![La carte Corruption : 7 points pour un seuil de 7, aucune mutation](captures/jeu-warhammer-tablette-corruption.jpg) |
| *Le Sombre Pacte* | *Votre Corruption* |

---

## Prier

Le bloc paraît quand vous choisissez le Test de **Prière**.

1. **Choisissez votre prière** parmi celles de votre fiche ([en inscrire une](#inscrire-un-sort-ou-une-prière)). La tablette sait si c'est une Bénédiction ou un Miracle ; corrigez-la si besoin.
2. **Lisez le risque** : vos Points de Péché, et les chiffres des unités qui appellent la Colère des dieux.
3. **Lancez.** Exaucée, votre prière gagne une amélioration par tranche de +2 DR. Placez-les avec **+** et **−**, plusieurs fois
   sur la même ligne si vous voulez, puis « Dire au meneur ».

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le choix de la prière, et le risque de Colère](captures/jeu-warhammer-tablette-priere.jpg) | ![Une prière exaucée : deux améliorations, et la Colère des dieux](captures/jeu-warhammer-tablette-colere.jpg) |
| *La prière* | *Exaucée, mais la Colère gronde* |

La **Colère des dieux** peut tomber même sur une prière exaucée. Le Meneur est prévenu et tire le tableau.

---

## Lancer un Sort

Le bloc paraît quand vous choisissez le Test de **Langue (Magick)** ou de **Focalisation**, si votre fiche porte un Sort.

1. **Choisissez votre Sort.** Son **NI** est le nombre de DR à atteindre. [La liste des Sorts](#inscrire-un-sort-ou-une-prière) l'inscrit
   pour vous : sans lui, la tablette lit 0.
2. **Lancer maintenant**, ou **Focaliser d'abord** quand le NI est trop haut pour un seul jet.
3. **Cochez** ce qui compte : un composant, votre grimoire (NI doublé), une Influence corruptrice proche. La pénalité d'armure est
   proposée ; corrigez-la si le Meneur est d'accord.
4. **Lancez.** Réussir le Test ne suffit pas : vos DR doivent atteindre le NI. Au-delà, chaque tranche de 2 DR donne une amélioration.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Une Focalisation à 5 sur 8, après deux Rounds](captures/jeu-warhammer-tablette-focalisation.jpg) | ![Un Sort lancé : deux DR de mieux que son NI, une amélioration](captures/jeu-warhammer-tablette-sort.jpg) |
| *Focaliser, Round après Round* | *Le Sort part* |

**Un Projectile magique** affiche ses Dégâts et la zone touchée, avant l'Endurance et l'armure de la cible. Le Meneur les applique. Pour
qu'ils se lisent, écrivez-les dans les Effets du Sort : « Projectile magique, Dégâts +4 ». La zone est celle d'un humain : contre une bête, le Meneur
relit le nombre entre parenthèses.

**Focaliser** ajoute vos DR à un total gardé sur votre fiche. Au NI atteint, lancez le Sort au Round suivant, à NI 0, puis touchez
**Dépenser l'énergie**. Raté, l'énergie est perdue.

Un **double réussi** vous donne un effet au choix. Un double peut aussi déclencher une **Incantation Imparfaite** : le Meneur est prévenu
et tire le tableau.

---

## Inscrire un Sort ou une prière

Dans **Vue synthétique**, section « Sorts et Prières » :

1. Touchez une ligne « Sort ou Prière » et tapez le début du nom.
2. Choisissez-le dans la liste. Le NI, la portée, la cible, la durée et les effets s'écrivent seuls.

<!-- captures-tablette -->
| |
| :---: |
| ![Fléchette, choisie dans la liste, a rempli sa ligne](captures/jeu-warhammer-tablette-catalogue.jpg) |
| *La ligne se remplit* |

- Si la ligne portait déjà quelque chose, rien ne change : touchez **Remplir la ligne** pour la remplacer.
- Un Sort que votre Meneur a inventé se tape librement ici. Le reste de sa ligne s'écrit dans **Ma fiche**.
- **ⓘ** montre les effets en entier, sur un nom reconnu.

Les effets sont résumés. Le livre et votre Meneur ont le dernier mot.

---

## Votre Corruption

Une carte sous le jet montre vos points, votre seuil et vos mutations. Elle ne paraît pas tant que vous n'avez rien. Au-dessus du
seuil, chaque point gagné vous fait risquer une mutation.

Un compte comme « Corps 1 / 4 » se surveille : avec plus de mutations que le second nombre, votre personnage bascule dans le Chaos.

---

## Vos quatre réserves

- **Chance** : elle remonte au niveau de votre Destin en début de séance.
- **Destin** : « Meurs un autre jour » vous garde en vie, hors de la rencontre ; « Comment ça a pu
  rater ? » évite complètement les Dégâts. **Un point dépensé est perdu pour de bon.**
- **Détermination** : tenir bon contre la Psychologie, ignorer vos blessures, retirer un État. Le Meneur
  vous en rend un point quand vous suivez votre Motivation.
- **Résilience** : refuser une mutation, ou choisir le résultat du dé. **Perdu pour de bon** aussi.

Votre tablette compte les points et prévient le Meneur. L'effet, lui, se joue à la table.

---

## Remplir « Ma fiche »

- Dans une Compétence, écrivez seulement la colonne **Aug**. La colonne **Comp**, le total, reste à votre
  main : la tablette refait le calcul au moment du jet.
- Dans les Compétences Groupées et Avancées, écrivez le nom complet : « Projectiles (Arc) », « Savoir
  (Reikland) ». La tablette en déduit la Caractéristique.

---

## Ce que le Meneur garde

- Le jet de l'adversaire et le verdict d'un **Test opposé**.
- Le **coup** : la zone touchée, les Dégâts, l'armure, puis les Points de Blessure écrits sur les fiches.
- L'**Avantage** des adversaires. Le vôtre s'affiche.
- L'**Empoignade** : dites « je l'empoigne » avant de lancer. Le Meneur la déclare, puis règle la suite à votre tour.
- Le **combat monté** : le bonus d'un cavalier qui attaque, le malus de son Esquive, la Charge et le choix de viser la monture.
- Vos **Points de Péché** : lui seul les change. Et les tableaux de la **Colère des dieux** et des **Incantations Imparfaites**.
- Le **Contre-sort** d'un adversaire, la Résistance à la Magie de votre cible, et le Test de Calme quand on vous interrompt.
- Les **expositions** à la Corruption et le tirage des mutations. Si le Meneur vous demande de lancer, donnez-lui votre dé.
- Les **jets cachés**.

> **À cheval, ou autour d'une Empoignade**, la valeur de votre tablette ne compte pas ces bonus et ces malus. Donnez votre dé au
> Meneur et attendez son verdict avant de dépenser votre Chance : un Échec affiché peut être une réussite, et l'inverse.

---

*Page écrite le 2026-12-31 et complétée le 2027-01-01, d'après le pilote 2.2.0 et les gardes `pourLesJoueurs` de `PanneauDeJet.tsx` ;
captures des mêmes jours par `e2e/capturesDesGuidesDesJoueurs.spec.ts` (tablette émulée 768 × 1024).
Essayée par David sur une tablette réelle le 2027-01-01.*
