# 🃏 Jeu — Maléfices

> **Pilote décrit :** « Maléfices », forgé par David, exporté le 2026-12-09, **version 2.2.0** — à réimporter
> avec « Remplacer » depuis [Malefices_driver_gmos_finir.gmos-driver](../../Export%20Dirvers/corriges/Malefices_driver_gmos_finir.gmos-driver)
> (consignes : [AGENTS.md](../../AGENTS.md)). Le pilote garde son identifiant et celui de sa fiche.
> La 2.0.0, puis la **2.1.0** qui relie la fiche HTML, ont été réimportées et essayées par David le
> 09/12. La **2.2.0** (confrontation, Grand Art, affrontement, bestiaire, départage au d20) est
> livrée le 09/12 ; **l'essai de David reste à faire**. Thème `malefices` et fiches HTML livrés le 09/12, acceptés par les validateurs :
> la [fiche de PJ](../../docs/fiches/Malefices/malefices-fiche-personnage-interactive.html)
> (`malefices-fr`, trois pages), **reliée** à GM-OS par
> [la correspondance](../../docs/systems/malefices/fiche/correspondance.json) (49 clés sur 49), et le
> [suivi du meneur](../../docs/fiches/Malefices/malefices-suivi-meneur-interactif.html)
> (`malefices-meneur-fr`, trois personnages par page), dans le moteur de fiches mais **sans lien** :
> le meneur le remplit à la main. Retour à
> [Les jeux et leurs mécaniques](./53-Les-jeux-et-leurs-mecaniques.md).

Maléfices se joue à la Belle Époque : des gens ordinaires face au surnaturel, entre raison et
foi. Le geste de base est le **jet d'action** : **un d20** sous ou égal au **seuil de réussite
ajusté**.

> Règles lues dans le livre de base le 2026-12-09 (page du PDF = page imprimée + 1) : 131 et 134
> (création, Constitution, Spiritualité et Rationalité), 136 (la Chance et la Mort), 144 (le Fluide),
> 222-224 (le jet d'action), 225-227 (l'initiative, l'attaque et la défense), 227-228 (portées et
> dommages), 230 (coma et mort), 237-239 (la confrontation), 240-241 (l'équilibre mental), 245-247
> (le Grand Art), 341-346 (les PNJ des scénarios). Les seize fiches du corpus `docs/systems/malefices/rules/`, que
> lisent l'Oracle et la Forge, sont **relues contre le livre** depuis le 09/12.

---

## Le jet d'action

- **Composer** : une **capacité** — Aptitudes physiques, Habileté, Perception ou Culture générale.
- **Le modificateur** du panneau est celui des **circonstances** et de la difficulté, de −3 à +3
  (p. 222).
- **Préparer** : la **biographie** — passé, histoire personnelle, profession —, de −3 à +3 elle
  aussi ; la carte affiche le seuil ajusté. Les cases **Lame de la Chance** et **Lame de la Mort**
  sont cochées d'après les lames du Destin de la fiche, **lues en tête de la case** (« XIII. La Mort
  — peur du noir » ; « La Lune — hantée par la mort » ne compte pas) ; le meneur peut les corriger.
  La Chance cesse d'agir quand elle a sauvé le personnage d'un grand danger (p. 136).
- **La Constitution** : sous 9, les **Aptitudes physiques** baissent de 1 (à 8) jusqu'à 8 (à 1),
  jamais sous zéro (p. 230). Le jet sur les Aptitudes physiques le compte seul ; la carte affiche
  « Constitution −N ».

| Le dé | Ce que dit GM-OS (p. 224) |
| :--- | :--- |
| 1 | **Réussite critique** ; avec la Mort, **réussite particulière** |
| au tiers du seuil ou moins | **Réussite particulière** — aucune sous un seuil de 6 |
| sous ou égal au seuil | **Réussite** |
| au-dessus | **Échec** — il n'y a pas d'échec particulier |
| 20 | **Échec critique** ; avec la Chance, **échec normal** |

La Chance et la Mort ensemble s'annulent. Sous le résultat, **« Relancer — 1 point de Destin »**
dépense un point de la fiche et relance le même jet ; un jet ne se relance qu'une fois.

*Exemple du livre* : Annette, Culture générale 12, ignare en alchimie (−3), circonstances 0 → seuil
9. Un 7 est une réussite ; un 3 ou moins aurait été une réussite particulière.

### L'affrontement (p. 225-227)

La carte « Préparer » porte un menu **Affrontement** :

| Choix | Le seuil | Ce qui change |
| :--- | :--- | :--- |
| **Action simple** | la capacité cochée | rien |
| **Attaque au contact** | la **moyenne des Aptitudes physiques et de l'Habileté**, arrondie à l'inférieur, quelle que soit la capacité cochée ; les Aptitudes y sont baissées par la Constitution | la **défense de la cible** s'y reporte : réussie −3, critique −6, échec critique +3 |
| **Attaque à distance** | la capacité cochée (l'Habileté) ; la portée dans le modificateur | la défense de la cible s'y reporte de même |
| **Défense** (parer, esquiver) | la capacité cochée (l'Habileté), corrigée selon l'**Habileté de l'attaquant** : 5 et moins +3, 6-7 +2, 8-9 +1, 10 0, 11-12 −1, 13-14 −2, 15 et plus −3 | **pas de réussite particulière** ; sous le résultat, « À reporter sur l'attaque : −3 » |

La défense se jette **avant** l'attaque : le meneur lance la défense de la cible, lit ce qu'il faut
reporter, puis choisit ce report dans l'attaque.

*Exemple du livre* : l'apache (Habileté 13 ou 14) attaque Antonin (Habileté 15). La défense
d'Antonin se jette sous 15 − 2 = 13 ; un 10 la réussit. L'attaque d'Antonin, moyenne 13 et
biographie +1, se jette ensuite sous 13 + 1 − 3 = 11.

Depuis la **tablette**, le joueur a **le même panneau** (depuis le 16/12/2026) : capacité,
biographie, modificateur, Affrontement, lames de la Chance et de la Mort, relance par le Destin ;
le résultat est jugé de même, Constitution comprise. Jusque-là, la tablette ne proposait que la
capacité, en « Sauvegarde » avec Avantage et Désavantage, que le meneur lançait telle quelle. Le
panneau n'offre plus de **Tirage** (avantage, désavantage) : le livre n'en a pas. Un échec ne
s'affiche plus « 1 fléau ».

## La confrontation au surnaturel (p. 237-239) — chez le meneur seul

Le panneau de jet du meneur porte, sous la carte « Préparer », la carte **Confrontation au
surnaturel**. Elle n'apparaît **pas sur la tablette** : la lame cachée et le Fluide sont secrets.

1. Choisir la **Spiritualité** ou la **Rationalité**, le **degré** de l'événement (0 anodin à 5
   terrifiant) et l'**ajustement** du meneur (−1 à +1) ; la carte affiche le seuil, score − degré +
   ajustement.
2. **Tirer au hasard**, ou choisir la **lame que le joueur a tirée** du vrai paquet et son sens.
   L'image de la lame s'affiche, retournée quand elle est à l'envers.
3. La valeur se lit en bas de la lame : son chiffre romain à l'endroit, 23 moins lui à l'envers
   (la Lune Noire à l'endroit vaut 18, l'Alchimiste à l'envers 4).

| Le tirage | Ce que dit GM-OS |
| :--- | :--- |
| valeur au seuil ou dessous | **Réussite** : + degré ÷ 2, arrondi au supérieur |
| valeur **1** | **Réussite critique** : un point de plus (décision de David, 09/12 : le livre ne la définit pas) |
| au-dessus | **Échec** : − degré ; au degré 0, le personnage reste **hébété** |

Si l'arcane majeur tiré est **parmi les lames du Destin** du personnage (lame cachée comprise), son
effet s'ajoute : l'Archange +1 Spiritualité, le Diable +1 Rationalité, la Chance +1 point de Destin,
la Mort paralyse ; le Vicaire et le Sorcier +1 au modificateur de magie blanche ou noire, la Lune
Noire et le Grand Livre +1 Fluide — ces quatre-là marqués **Secret**. **« Appliquer à la fiche »**
écrit le tout une seule fois et consigne le tirage dans l'historique, **sans** ce qui est secret. La
carte prévient quand la caractéristique atteint 3 ou 19 (le comportement s'altère) ou 0 et 22 (le
personnage est perdu, p. 240-241).

*Exemples du livre* : Bastien, Spiritualité 12, degré 2, tire la Lune Noire à l'endroit (18) : échec,
−2. Odette, Spiritualité 8, degré 1, tire le Grand Livre à l'envers (3) : réussite, +1 ; le Grand
Livre est parmi ses lames, son Fluide monte de 1 sans qu'elle le sache.

## Le Grand Art (p. 245-247) — chez le meneur seul

La carte **Grand Art** fait le compte, sans jet : le **Fluide** de la fiche, plus le **modificateur
de pratique** de la magie (blanche ou noire ; un acte neutre n'en prend aucun), plus le bonus de
chaque **disciple** selon son Fluide (5-8 +1 … 21 et plus +6), plus les **supports et conditions
optionnelles**, contre le **Seuil de pratique**. Sans les **conditions matérielles**, l'acte échoue.

- **Disciples** (un rituel, p. 244-245) : « Ajouter un PJ… » propose les personnages de la campagne
  sur la fiche de Maléfices, leur Fluide lu sur leur fiche ; un PNJ s'ajoute avec le Fluide que le
  meneur saisit. Sans disciple, c'est un sortilège.
- **Effets secondaires** : une lame **par participant** — le meneur du rituel et chaque disciple —,
  tirée ou saisie. Le Fluide qu'elle donne s'écrit **sur la fiche de celui qui l'a tirée** (un PNJ :
  « à noter »). Lame de Métier : rien ; arcane
  de la même magie (Archange, Vicaire, Grand Livre pour la blanche ; Diable, Sorcier, Lune Noire
  pour la noire) sur un acte réussi : +1 Fluide ; arcane opposé : l'effet secondaire de l'acte se
  produit ; la Mort : crise cardiaque, évanouissement ou syncope ; la Chance : +1 Fluide. Le livre ne
  dit rien des arcanes mineurs.
- **« Préparer la confrontation »** règle la carte de confrontation pour le meneur du rituel, et
  **« Préparer sa confrontation »** pour un PJ disciple : chaque participant passe la sienne (p. 246),
  la carte écrit alors sur **sa** fiche (menu « Pour »). La Spiritualité pour la
  magie blanche, la Rationalité pour la noire, et le degré selon le Seuil de pratique (12-13 → 2 …
  18 et plus → 5 ; sous 12, degré 1, décision de David pour les seuils sous 10).
- **Jet de Fluide** après un acte réussi, pour le **meneur du rituel seul** : un d20 au-dessus de
  son Fluide le fait monter de 1.

*Exemple du livre* : Bastien et l'amulette, magie blanche, Seuil 11 : Fluide 6, Toussaint manquée
−2, nom de l'adversaire +1, modificateur +2 → 7 ; l'acte échoue. Il tire le Diable, opposé à la
magie blanche : l'effet secondaire se produit.

## La fiche

- **État civil** (lieu et date de naissance en une case), **Éléments biographiques**, **Tirage du
  Grand Jeu de la Connaissance** : cinq cases « Lame du Destin N et orientation », comme sur la fiche
  HTML, et les points de Destin.
- **La Constitution** et sa valeur de départ, qu'elle ne dépasse jamais ; 0, coma ; −1, mort.
- **Les capacités** et **les aptitudes intellectuelles** : Spiritualité et Rationalité partent à 11
  et 11 (22 points à répartir) ; le comportement s'altère dès 3 et dès 19.
- **La Fiche du meneur (secret)** — la lame secrète, le **Fluide** (5 au départ), les modificateurs
  de magie blanche et de magie noire, des notes. **Réservée au meneur** : la tablette du joueur ne
  l'affiche pas, et l'écran du meneur la marque « 🔒 MJ seul ».
- **La fiche HTML** : chaque case de GM-OS a la sienne. Les vingt cases « Aptitudes physiques à
  Constitution N » se remplissent d'après la valeur de base ; au retour, la plus haute redevient la
  base. Les notes de la page 4 sont les notes du joueur du personnage. La Constitution de départ et
  la section du meneur n'ont pas de case sur la fiche du joueur. Une saisie dans GM-OS ne part vers
  la fiche qu'après « Sauvegarder ».
- *Un personnage créé sous la 2.0.0 perd ses orientations et sa date de naissance, qui avaient leur
  propre case : à recopier dans la case de la lame et dans « Lieu et date de naissance ».*

## Le combat

- **Initiative** : la moyenne d'Aptitudes physiques et d'Habileté, arrondie à l'inférieur (p. 225) ;
  14 et 13 donnent 13. Les Aptitudes physiques y sont baissées par la Constitution (p. 230) : à
  Constitution 6, 14 et 13 donnent 12. En cas d'égalité, **un d20 départage**, relancé tant que
  l'égalité dure.
- **Santé** : la Constitution est la jauge principale ; les points de Destin, la Spiritualité et la
  Rationalité sont suivis aussi. Le Fluide n'est pas une jauge de combat.
- **Portées** (p. 227) : courte +1, moyenne 0, longue −1, décrites arme par arme ; les distances de
  Map-OS sont celles du pistolet.
- **Catalogue** : les neuf armes du tableau des dommages (p. 228), en points de Constitution perdus
  selon la réussite — fusil de guerre 6 / 8 / mort… mains nues 2 / 4 / 5 + KO.
- **Bestiaire** : les treize PNJ des deux scénarios du livre (p. 341-346), rangés par scénario — de
  la baronne de Lariniel à la bande du garage. Posé en jeu, un PNJ reçoit ses capacités, sa
  Constitution (santé du combat), sa Spiritualité, sa Rationalité, son Fluide, ses modificateurs et
  ses lames ; la Chance et la Mort jouent donc à ses jets. Les pouvoirs (Hypnose 12, télékinésie 14)
  et les secrets sont dans ses particularités.

## Les portées — pilote 2.3.0, 12/12/2026

*À réimporter avec « Remplacer » : `Export Dirvers/corriges/Malefices-2.3.0.gmos-driver` (chantier « L’échelle des
cartes et les portées des pilotes », T21).* Ce jeu compte selon **la portée de l’arme** : au pupitre, on choisit l’arme du tireur, et les seuils viennent de sa portée.
Source : p. 227, 230 (combat à distance) ; une portée s’écrit « 5/30 » (pistolet), « 50/200 » (fusil de guerre).

| Bande | Jusqu’à | Modificateur |
| :--- | :--- | :--- |
| Contact (mains nues, armes blanches) | 2 m | 0 |
| Courte +1 — pistolet 0-5 m, arme de jet 0-3 m, arc 0-10 m, fusil de chasse 0-30 m, de guerre 0-50 m | 1er segment de la portée écrite | +1 |
| Moyenne 0 — pistolet 6-30 m, arme de jet 4-15 m, arc 11-30 m, fusil de chasse 31-120 m, de guerre 51-200 m | 2e segment de la portée écrite | 0 |
| Longue −1 — au-delà de la portée moyenne de l’arme | au-delà | −1 |

La fiche n’a pas de champ de portée des armes : tapez la portée de l’arme au pupitre (« 50 m », « 10/25/40 »).

Un modificateur de 0 suivi d’une règle dans le libellé (une difficulté, une compétence divisée…) : le
livre ne donne pas de nombre à ajouter au jet, le meneur applique la règle. Voir
[Les portées : comment chaque jeu compte](./53-Les-jeux-et-leurs-mecaniques.md#les-portées--comment-chaque-jeu-compte).

## Ce qui n'est pas encore dans GM-OS

- Les **séquelles** de l'équilibre mental (p. 240-241) : la carte prévient, le meneur les décide.
- L'effet secondaire **propre à chaque acte** magique : la carte dit qu'il se produit, la fiche de
  l'acte dit lequel.
- Le paquet n'est pas lu dans **Deck-OS** : la confrontation tire sa lame elle-même, ou reçoit celle
  du vrai paquet.
