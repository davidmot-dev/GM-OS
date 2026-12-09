# 🃏 Jeu — Maléfices

> **Pilote décrit :** « Maléfices », forgé par David, exporté le 2026-12-09, **version 2.1.0** — à réimporter
> avec « Remplacer » depuis [Malefices_driver_gmos_finir.gmos-driver](../../Export%20Dirvers/corriges/Malefices_driver_gmos_finir.gmos-driver)
> (consignes : [AGENTS.md](../../AGENTS.md)). Le pilote garde son identifiant et celui de sa fiche.
> La 2.0.0, puis la **2.1.0** qui relie la fiche HTML, ont été réimportées et essayées par David le
> 09/12. Thème `malefices` et fiches HTML livrés le 09/12, acceptés par les validateurs :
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
> 222-224 (le jet d'action), 225 (l'initiative), 227-228 (portées et dommages), 230 (coma et mort),
> 240-241 (l'équilibre mental). Les seize fiches du corpus `docs/systems/malefices/rules/`, que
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

Depuis la **tablette**, le joueur lance une capacité telle quelle ; le résultat est jugé de même,
lames et Constitution comprises.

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
  Constitution 6, 14 et 13 donnent 12. En cas d'égalité, le livre fait jeter un d20 : à faire à la
  main.
- **Santé** : la Constitution est la jauge principale ; les points de Destin, la Spiritualité et la
  Rationalité sont suivis aussi. Le Fluide n'est pas une jauge de combat.
- **Portées** (p. 227) : courte +1, moyenne 0, longue −1, décrites arme par arme ; les distances de
  Map-OS sont celles du pistolet.
- **Catalogue** : les neuf armes du tableau des dommages (p. 228), en points de Constitution perdus
  selon la réussite — fusil de guerre 6 / 8 / mort… mains nues 2 / 4 / 5 + KO.

## Ce qui n'est pas encore dans GM-OS

La **confrontation** par tirage des lames du Grand Jeu, le **Grand Art**, le **bestiaire** des
treize PNJ du livre (p. 341-346), la défense au contact (le malus selon l'Habileté de l'attaquant)
et le départage des initiatives égales.
