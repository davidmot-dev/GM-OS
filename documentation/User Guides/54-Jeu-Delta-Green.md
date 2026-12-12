# 🟩 Jeu — Delta Green

> **Pilote décrit :** « Delta Green », forgé par David, exporté le 2026-11-12, version **2.2.0** du
> 2026-11-24 (`Export Dirvers/corriges/Delta-Green-2.2.0.gmos-driver`, construit par
> `outils/delta-green/finir_delta_green.mjs` puis `outils/delta-green/catalogue_depuis_le_livre.mjs`). Thème `delta-green` et fiche d’Agent HTML
> `delta-green-agent-fr` préparés le même jour. Retour à
> [Les jeux et leurs mécaniques](./53-Les-jeux-et-leurs-mecaniques.md).

Un seul geste : le **test**, un d100 sous les chances de l’Agent. Ces chances sont une compétence,
ou une caractéristique multipliée par cinq, plus le bonus ou le malus de l’Officier Traitant. Le
résultat a quatre issues : réussite critique, réussite, échec, échec critique. **Les doubles et les
« 01 » / « 00 » décident des critiques.** Les points de vie, la Volonté et la Santé Mentale sont des
jauges ; la fiche d’Agent HTML (formulaire DD 315) est reliée champ par champ.

> Règles lues dans le *Manuel de l’Agent* (édition française) le 2026-11-12 : pages imprimées 18,
> 29, 43-44, 50 et 53 (page du PDF = page imprimée + 1 ; chemin dans
> `docs/systems/delta-green/livres.json`). Les dix-huit fiches du corpus
> `docs/systems/delta-green/rules/` sont **relues contre le livre** (24/11) ; les suites ci-dessous
> ont été vérifiées directement contre les pages 29, 44–45, 52, 57–59 et 66–74.

**Réimporter le pilote avec « Remplacer ».** Le pilote forgé portait un critique sur 1 et une
complication sur 20, des valeurs de d20 : sur le d100, **aucun double ne comptait**. Sa fiche
nommait « Compétence 1 » à « Compétence 12 ». La version 2.0 garde son identifiant, et **sa fiche
change** : un personnage créé sur l’ancienne ne retrouverait pas ses compétences (aucun n’existait
au 12/11). La 2.0.1 corrige le menu du jet : en 2.0.0, Pilotage s’y affichait sous le nom de sa
spécialité (« +5 »), et Art, Artisanat, Pilotage, Science et Sciences militaires en disparaissaient
tant qu’aucune spécialité n’était saisie.

---

## Le test

Dans l’onglet **Lancer un test** de la fiche, choisir une **compétence**, une **caractéristique**
ou la **SAN** :

- **une compétence** se teste à son pourcentage. Art, Artisanat, Pilotage, Science et Sciences
  militaires affichent leur spécialité à la suite de leur nom, « Pilotage — Hélicoptère (40) », et
  restent au menu sans elle ; les six lignes libres, les langues et autres compétences, n’y
  apparaissent qu’une fois nommées, sous leur nom : « Russe (40) » ;
- **une caractéristique** se teste à sa valeur × 5 : FOR 15 donne 75 % (p. 18). Le panneau le
  dit sous les chances ;
- **la SAN** se teste à sa valeur courante.

![Le menu du jet : Pilotage et sa spécialité, « Pilotage — Hélicoptère (40) »](captures/jeu-delta-green-specialite.jpg)

L’étape **Préparer** règle le **bonus ou malus** de l’Officier Traitant, de −40 à +40 %. Le livre
cite surtout ±20 %, et plus rarement ±40 % (p. 43). Les chances modifiées restent entre **1 et
99 %**, et le panneau dit quand il les a ramenées.

![Un test de FOR : 10 × 5 = 50 %, malus de 20, chances 30 %](captures/jeu-delta-green-caracteristique.jpg)

**Une compétence à 0 % ne se tente pas** (p. 29). Le bouton reste gris et le panneau le dit : il
reste à demander un test de caractéristique × 5.

| Le dé | Ce qu’il donne (p. 44) |
| :--- | :--- |
| **01**, ou un **double** (11, 22… 99) sous les chances | **Réussite critique** — l’effet est doublé |
| Sous les chances ou égal | **Réussite** |
| Au-dessus des chances | **Échec** |
| **00** (100), ou un **double** au-dessus des chances | **Échec critique** — des répercussions catastrophiques |

Le résultat s’écrit avec ces mots : « Réussite critique — 33 contre 50 % ».

![Armes à feu 50 % : 33, un double réussi, réussite critique](captures/jeu-delta-green-critique.jpg)

**Exemple du livre** (p. 44) : un Agent à 50 % obtient une réussite critique sur 01, 11, 22, 33 et
44, et un échec critique sur 55, 66, 77, 88, 99 et 00.

## Le pupitre de l’Officier Traitant

Dice-OS s’ouvre en **Jet de Seuil**, sous 50 % : régler le seuil sur les chances, puis lancer.
Le 01, les doubles et le 00 y comptent comme sur la fiche ; des chances saisies au-delà de 99 sont
ramenées à 99 %.

![Le pupitre : 55 sous 50 %, un double raté, échec critique](captures/jeu-delta-green-pupitre.jpg)

## Les jauges

| Jauge | Maximum (p. 18) |
| :--- | :--- |
| **Points de vie (PV)** — la santé principale | (FOR + CON) / 2, arrondi au supérieur |
| **Volonté (VOL)** | POU |
| **Santé Mentale (SAN)** | 99 − Inconcevable ; au départ, POU × 5 |
| **Seuil de rupture (SR)** | un nombre saisi : SAN − POU au départ |

Les coups portés depuis la console de dommage ou Combat-OS s’écrivent sur les PV de la fiche. Le
livre dit : *« Une fois à 2 PV, il perd connaissance, et à 0 PV, il meurt »* (p. 18). GM-OS
signale désormais l’inconscience à 1–2 PV, et la mort à 0. Une inconscience ne produit pas
de faux décès au journal. Un soin qui ramène à 3 PV fait disparaître l’indication d’inconscience.

![À 2 PV, le personnage est inconscient](captures/jeu-delta-green-inconscience.jpg)

Les **cinq Attaches** ont un nom, un score et la case « endommagée ». Les accoutumances à la
violence et à l’impuissance sont deux cases.

## Le combat

- **Initiative** : l’ordre de **DEX**, de la plus élevée à la plus basse ; à égalité, les actions
  sont simultanées (p. 50).
- **Portées** (p. 53) : +20 % à bout portant (3 m ou moins), −20 % de la portée de base de l’arme à
  son double, −40 % du double au quintuple, impossible au-delà. Les limites dépendent de l’arme :
  Combat-OS les nomme, l’Officier Traitant règle le malus au jet.
- **Armes** : sept lignes sur la fiche, avec compétence, portée de base, dégâts, perforant,
  létalité, rayon d’action et munitions. Sur la carte de l’attaquant, ouvrir **Delta Green : arme,
  dégâts et complications**, sélectionner son arme et sa cible, puis confirmer l’attaque réussie
  et la nature humaine de la cible. Cocher le critique si l’attaque était critique. Saisir la
  protection totale **après perforant**, et cocher le couvert s’il protège la cible.
- **Lancer et appliquer les dégâts** : dégâts ordinaires doublés sur un critique ; pour une arme
  à létalité, un d100 indépendant, sans critique propre. Réussite : 0 PV ; sinon somme des deux
  chiffres (0 vaut 10). Le critique de l’attaque double la létalité et la somme. Un couvert interdit
  le décès direct ; armure et couvert réduisent la somme. Recommencer pour chaque cible du rayon.
- **Complication** : l’Officier Traitant choisit. Enrayement 1D4 tours (remise en état, un tour par
  clic, arme inutilisable jusque-là), fatigue −1D6 PV, surcharge −1D6 VOL, distraction −20 % au
  prochain test de la fiche. Chute et tir accidentel sont consignés pour arbitrage. Cliquer sur
  **Nouvelle attaque** pour autoriser un nouveau traitement ; un double clic ne répète pas le coup.

![Létalité 15 % : 80, la grenade ne tue pas ; 8 + 10 = 18 dégâts, moins 10 de protection : 8, et le garde tombe à 2 PV](captures/jeu-delta-green-combat-letalite.jpg)

- **« Attaquer »** (registre § 267, T3, 23/11/2026) : sur la carte d’un adversaire qui vise une cible,
  le bouton ouvre sa fiche sur le test, au premier plan, la cible en tête. L’attaque est proposée :
  la compétence de la **première arme nommée** sur sa fiche (« Armes à feu » d’un Glock), sinon
  « Combat à mains nues ». Après le test, la carte **arme, dégâts et complications** suit sous le
  panneau, déjà réglée : l’arme de l’attaque, la cible de la carte, « Attaque réussie » et
  « Réussite critique » cochés d’après le test (01 ou un double réussi, p. 44). Il reste à confirmer
  la cible humaine, la protection et le couvert, puis à lancer. C’est la même carte que celle du
  combattant : n’appliquer le coup que depuis l’une des deux.

## La fiche du personnage

La fiche d’Agent HTML (`docs/fiches/Delta Green/delta-green-fiche-agent-interactive.html`, deux
pages, 233 clés) est dans le moteur des fiches (version 26). **210 champs GM-OS** y sont reliés
(`docs/systems/delta-green/fiche/correspondance.json`), dont les 47 cases d’amélioration. Les **23 clés laissées à la fiche HTML**
ont chacune leur raison :
- les « × 5 », que le jet calcule lui-même ;
- les maximums, que le pilote calcule ;
- les formations particulières ;
- la signature.

Le **trouble psychique permanent** n’existe que dans GM-OS.

![La fiche d’Agent HTML de l’Agent Daryl, remplie depuis GM-OS](captures/jeu-delta-green-fiche.jpg)

## Le thème

Le thème `delta-green` : papier de dossier, ornements, quinze icônes, et la bannière
`Delta Green Band.jpg`. Préparé par Codex le 12/11 et contrôlé : 0 erreur, 0 avertissement.

## Les suites du jet : SAN, opposition et amélioration

Dans **Lancer un test**, la carte **Delta Green : suites du jet** est commune au PC et à la tablette.

1. **SAN** : lancer le test de SAN, choisir Violence, Impuissance ou Inconcevable et saisir
   une perte directe (`5` ou `−5` retire 5 SAN), un dé seul (`1D6`) ou la perte réussite/échec,
   par exemple `1/1D6`. **Appliquer la perte de SAN** choisit la bonne
   branche ; critique réussi : minimum, critique raté : maximum. Le reçu du jet empêche une
   deuxième application. Une perte d’au moins 5 rappelle la folie temporaire ; l’atteinte du SR
   compte un trouble et pose immédiatement **SR = SAN restante − POU**. À 0 SAN, la folie
   permanente est signalée. Choisir les troubles avec l’Officier Traitant, remplacer une motivation
   et noter leur nature dans la fiche ; GM-OS rappelle les troubles sans en choisir un à votre place.
   Une saisie invalide ou une valeur indispensable absente de la fiche est signalée au-dessus du
   bouton ; corriger la saisie permet de réessayer sans relancer le test.

   ![SAN 50, test raté sur un double (88), échec critique : perte maximale de 1D10, 10 ; SAN 40, Seuil de rupture atteint, nouveau seuil 30](captures/jeu-delta-green-san-et-rupture.jpg)
2. **Accoutumance** : après trois pertes du même type sans folie temporaire ni rupture,
   la case devient acquise. Violence : un seul D6 réduit le CHA et toutes les Attaches du même
   montant ; impuissance : un D6 réduit le POU, et la VOL est ramenée à son maximum. Une crise
   remet à zéro la progression concernée. L’Inconcevable n’a aucune accoutumance. Un Agent
   accoutumé utilise la **perte de réussite**, qui peut être supérieure à zéro.
3. **Opposition** : saisir les chances et le dé de l’adversaire, ou lancer son dé. Le critique
   surpasse la réussite ordinaire ; entre réussites de même qualité, le résultat le plus haut
   l’emporte. Deux échecs : personne ne réussit, ou cocher l’option de poursuite pour retenir le
   plus petit. Les critiques comptent double en poursuite ; une égalité reste à départager.

   ![Une poursuite : 88, échec critique, contre 67 à 60 % ; l’adversaire l’emporte, et compte double](captures/jeu-delta-green-opposition.jpg)
4. **Amélioration** : un jet de compétence raté coche automatiquement sa case, hors Inconcevable
   et compétence à 0 %. Après la partie, **Améliorer les compétences cochées** ajoute un D4 à
   chacune (maximum 99 %) puis décoche les cases. Aucun gain au deuxième clic.

Les résultats conservent « Réussite critique » et « Échec critique » dans le journal, au pupitre,
sur la tablette et dans les cartes de résultat.


## Les portées — pilote 2.3.0, 12/12/2026

*À réimporter avec « Remplacer » : `Export Dirvers/corriges/Delta-Green-2.3.0.gmos-driver` (chantier « L’échelle des
cartes et les portées des pilotes », T21).* Ce jeu compte selon **la portée de l’arme** : au pupitre, on choisit l’arme du tireur, et les seuils viennent de sa portée.
Source : section « Modificateurs de combat ».

| Bande | Jusqu’à | Modificateur |
| :--- | :--- | :--- |
| Bout portant (3 m ou moins) : +20 % | 3 m | +20 |
| Jusqu’à la portée de base : aucun modificateur | ×1 la portée de l’arme | 0 |
| De la portée de base à son double : −20 % | ×2 la portée de l’arme | −20 |
| Du double au quintuple de la portée de base : −40 % | ×5 la portée de l’arme | −40 |
| Au-delà du quintuple : le livre ne donne rien, l’Officier traitant tranche | au-delà | 0 |

Le pupitre propose les armes de la fiche, avec leur portée (champs `arme{n}` et `arme{n}_portee`).

Un modificateur de 0 suivi d’une règle dans le libellé (une difficulté, une compétence divisée…) : le
livre ne donne pas de nombre à ajouter au jet, le meneur applique la règle. Voir
[Les portées : comment chaque jeu compte](./53-Les-jeux-et-leurs-mecaniques.md#les-portées--comment-chaque-jeu-compte).

## Ce qui reste à arbitrer

La projection sur une Attache et la répression d’une crise, les effets détaillés du trouble choisi,
les protections des cibles massives ou transcendantes, les soins et les autres règles non décrites
restent à la table.

## Le catalogue d’équipement (2.2.0)

Le pilote 2.2.0 porte **138 objets transcrits du livre** (p. 96-102) : 54 armes (corps à corps,
gaz, grenades étourdissantes, électrochocs, armes à feu, armes lourdes, explosifs, artillerie),
6 protections, 21 véhicules et 57 objets de matériel, chacun avec sa **catégorie de dépense**
(Courant, Ordinaire, Important, Substantiel, Considérable) et sa page. Ils se prennent depuis
l’inventaire ou une table de butin (« Depuis le catalogue »). Les services (transports, logement,
faux papiers, requêtes officielles) restent dans le corpus, pas au catalogue. Le catalogue de la
2.1.0 venait d’une fiche générée en partie inventée : armes, coûts et véhicules faux. Le
réimport avec « Remplacer » le remplace entièrement.

*Mis à jour le 2026-11-24 : corpus relu 18/18, catalogue 2.2.0 refait depuis le livre. Le 2026-11-13 : pilote 2.1.0, perte directe de SAN et boutons validés par David : « ok c’est bon tout est testé ». Captures de l’application réelle (`e2e/capturesDesJeux.spec.ts`, pilote 2.1.0, profil jetable).*
