# 🐀 Jeu — Warhammer (4e édition)

> **Pilote décrit :** « Warhammer », forgé par David, exporté le 2026-12-31, version **2.2.0 du
> 2027-01-01** (`Export Dirvers/corriges/Warhammer-2.2.0.gmos-driver`, construit par
> `outils/warhammer/finir_warhammer.mjs`). Thème `warhammer`, bannière et fiche HTML livrés par GM-OS
> Studio le 31/12. Retour à [Les jeux et leurs mécaniques](./53-Les-jeux-et-leurs-mecaniques.md).

Un **d100 sous la valeur**. Le résultat se lit en **DR** (Degrés de Réussite) : la dizaine de la valeur
moins la dizaine du dé. En combat, les deux camps lancent, le plus haut DR l'emporte, et le coup se
compte d'après la zone touchée.

> Règles relues contre le *Livre de base* français et son errata. Pages citées : **imprimées** (page du
> PDF = imprimée + 2).

**Réimporter le pilote avec « Remplacer ».** La 2.1.0 ajoute la Corruption, les prières et la magie ; la 2.2.0, le catalogue des
Sorts et des prières. Les deux gardent toute la fiche de la 2.0.0 : rien à ressaisir. Le pilote forgé ne pouvait lancer aucun Test : ses
Compétences étaient quatre blocs de texte. La version 2.0.0 garde son identifiant, mais **sa fiche
change**. Sur un personnage créé avec l'ancienne, les Compétences, les armes et les Talents sont à
ressaisir.

---

## Remplir la fiche

- **Caractéristiques** : la valeur **courante**. Un personnage neuf part de 30 partout, la moyenne
  humaine (p. 33). Les valeurs initiales et les Augmentations ont leur section, pour mémoire.
- **Compétences de Base** : écrire seulement les **Augmentations**. GM-OS ajoute la Caractéristique.
- **Compétences Groupées et Avancées** : treize lignes libres. Le **nom suffit** : « Projectiles (Arc) »,
  « Natation », « Savoir (Reikland) ». GM-OS y lit la Caractéristique et sait si la Compétence est
  Avancée. La colonne « Caractéristique » (Ag, Int, CC…) ne sert que pour un nom absent du livre ; sans
  elle, GM-OS demande de la remplir au lieu de lancer.
- **Armes** : Dégâts comme au livre, « +BF +4 » ; Atouts et Défauts séparés par des virgules ; Portée en
  mètres pour une arme à distance.
- **Points d'Armure** : par zone. Ce sont eux qui comptent dans un coup, pas la liste des pièces d'armure.
- **Points de Blessure** : le maximum se calcule, Bonus de Force + 2 × Bonus d'Endurance + Bonus de Force
  Mentale (p. 33). Mettre **Petit** à 1 pour un halfling, qui ne compte pas sa Force, et dans **Dur à
  cuire** les points que donne ce Talent.
- **Talents Chanceux et Obstiné** : leur niveau relève le maximum de Chance et de Détermination.
- **Sorts et Prières** : taper le début du nom et choisir dans la liste, la ligne se remplit seule. Voir ci-dessous.

![Une ligne libre : « Projectiles (Arc) » se teste sur la Capacité de Tir, sans rien préciser](captures/jeu-warhammer-ligne-libre.jpg)

### Le catalogue des Sorts et des prières

![Attaques en chaîne, choisi dans la liste, a rempli sa ligne ; Enchevêtrement propose ses deux entrées](captures/jeu-warhammer-catalogue.jpg)

Le catalogue compte les 135 Sorts, 19 Bénédictions et 60 Miracles du livre (p. 221-257), errata compris. Il sert sur la fiche d'un PJ
(**Formulaire**), sur celle d'un PNJ et sur la tablette du joueur. Il demande le pilote 2.2.0.

- **Choisir un nom** écrit le NI, la portée, la cible, la durée et un résumé des effets, avec sa page. Le NI d'une prière reste à 0.
- **Ta saisie est respectée** : si la ligne porte déjà quelque chose, rien ne change. Touche **« Remplir la ligne »** pour la remplacer.
- **Enchevêtrement** est à la fois un Sort d'Arcane et un Miracle de Taal : un bouton pour chacun.
- **Un Sort inventé** reste permis : écris son nom et remplis la ligne.
- **ⓘ** montre tout ce que dit le catalogue, sur un nom reconnu.

Les effets sont résumés : le livre fait foi. Les portées et les durées gardent sa formule, « (Force Mentale) mètres » ; tu peux écrire
le nombre à la place. Un personnage qui a déjà ses Sorts garde ses lignes telles quelles.

## Le Test

![Ramer, 45 : le dé, les Degrés de Réussite et la ligne du tableau](captures/jeu-warhammer-jet-lance.jpg)

1. **Composer** : une Compétence ou une Caractéristique. Une Compétence de Base vide se teste sur sa
   Caractéristique ; une Avancée sans Augmentation ne se propose pas (p. 118).
2. **Préparer** : la difficulté en sept boutons, de Très Facile +60 à Très Difficile −30. Deux
   difficultés se combinent, sans sortir de ces bornes (p. 162). S'y ajoutent l'Avantage, le Soutien et
   un réglage libre. Le grand nombre est la valeur **à ne pas dépasser**.
3. **Lancer** : 01-05 réussit toujours, 96-00 échoue toujours. Le tableau montre la ligne du livre
   (p. 152).

**Demander à…** envoie le Test à la tablette du joueur, déjà réglé. **Dé déjà lancé** prend un dé jeté sur
la table.

### Contre un adversaire

![Le Test opposé : Greta au Corps à corps contre un Pillard](captures/jeu-warhammer-preparation.jpg)

**Test opposé à** choisit l'adversaire dans le combat ou la campagne, ou prend une valeur saisie. Son dé
part avec le premier. Celui d'un personnage de joueur attend : **Lancer sa défense** ou **Saisir le dé**.
Le plus haut DR l'emporte, même si les deux échouent.

## Le coup

![Un 23 touche le bras droit : épée 7 + DR 5, moins Endurance 3 et armure 1, soit 8 Points de Blessure](captures/jeu-warhammer-coup.jpg)

Le dé d'attaque se lit à l'envers : 23 devient 32, le bras droit (p. 159). GM-OS montre le compte ligne à
ligne. **Rien ne s'écrit avant « Porter le coup ».** La zone et l'arme se changent jusque-là.

- **À 0**, la cible est À Terre, pas morte. GM-OS tire la Blessure critique et affiche sa ligne ; son
  effet s'applique à la main.
- **L'Avantage** se tient sur la carte de Combat-OS : +1 à qui l'emporte, 0 à qui perd, est blessé ou
  subit un État. Il compte d'office dans les Tests de combat, de psychologie et de Langue (Magick). « Fin du Round » propose
  qui en perd un.
- **Les Atouts d'arme** : Précise, Pointue, Imprécise et Défensive changent le Test, donc l'arme se
  choisit **avant** de lancer. Les autres comptent dans le coup, ou se rappellent sous le calcul (Taille,
  Assommante…).
- **Les portées** se comptent sur celle de l'arme (p. 297) : jusqu'au dixième +40, à la moitié +20, à la
  portée +0, au double −10, au triple −30. Avec deux pions sur une carte à l'échelle, **Dice-OS ›
  « Conseil tactique »** mesure la distance et donne ce nombre ; au panneau du Test, la Difficulté se
  choisit à la main.

### L'Empoignade

![Greta empoigne le Pillard au lieu de le blesser](captures/jeu-warhammer-empoignade-declaree.jpg)

Au Corps à corps, contre un combattant du plateau, **Préparer** demande ce que fait l'attaque si elle touche (p. 163).

1. Choisis **Empoigner** avant de lancer. L'attaque se fait à mains nues.
2. Gagnée, elle n'inflige aucun Dégât. Le bouton **Empoigner** rend la cible Empêtrée et note que les deux se tiennent.
3. Au tour d'un Empoigné, ouvre son panneau : **Composer** propose la suite.

![Au tour de Greta : rompre, ou Force contre Force](captures/jeu-warhammer-empoignade-tour.jpg)

- **Rompre l'Empoignade**, sans Test, s'il a plus d'Avantage que l'autre. À égalité, le bouton ne paraît pas.
- **Force contre Force** prépare le Test opposé. L'Avantage et l'État Empêtré comptent déjà.

![Greta l'emporte : faire mal, empêtrer davantage ou se défaire](captures/jeu-warhammer-empoignade-force.jpg)

Celui qui gagne choisit une suite, et **Appliquer** l'écrit :

- **Faire mal** : Bonus de Force + DR, à la zone de son dé de Force. L'armure ne compte pas, l'Endurance si.
- **Empêtrer davantage** : un État Empêtré de plus à l'autre.
- **Se défaire** : un État Empêtré de moins, et un de plus par DR.

Celui qui perd n'obtient rien, et l'autre gagne 1 Avantage.

**Un tiers qui frappe un Empoigné** a son bonus proposé sous **Situation** : + 20 contre celui qui a le moins d'Avantage, + 10 contre l'autre.
À égalité, le livre ne dit rien : c'est + 10 contre chacun. Un clic éteint le bonus.

Sur le plateau, chaque carte dit « Empoigné avec… ». **Fin de l'Empoignade** y met fin pour les deux ; les États Empêtré se retirent à part.

### Le combat monté

![Greta à cheval, sur sa carte de combat](captures/jeu-warhammer-monte-plateau.jpg)

Dans Combat-OS, la carte d'un combattant porte **À cheval**. La **Force de la monture** ne sert qu'en Charge.

Au panneau du Test, **Préparer** propose alors ce que dit le livre (p. 163), chez celui qui est concerné. Un clic éteint ou rallume chaque bouton.

![Greta attaque à cheval, et Charge](captures/jeu-warhammer-monte-charge.jpg)

- **Cible plus petite que la monture, + 20** : pour toute attaque d'un cavalier, tir compris. Contre un autre cavalier, le bouton attend ton clic.
- **Charge : Force de la monture dans les Dégâts** : éteint d'office, au Corps à corps seulement. Le calcul du coup dit « Bonus de Force de la monture ».
- **Esquive à cheval, − 20** : pour un cavalier qui esquive. Le Talent Acrobaties équestres l'enlève (p. 132).

![Konrad, à pied, contre le Pillard à cheval](captures/jeu-warhammer-monte-viser.jpg)

Contre un cavalier, choisis qui **Viser** :

- **Le cavalier** : − 10 au Corps à corps, pour qui se bat à pied.
- **La monture** : ni malus, ni Empoignade. Le coup se compte sur un quadrupède, et ses Points de Blessure se retirent à la main.

Une monture qui combat d'elle-même entre au plateau comme un autre combattant : choisis-la comme adversaire.

### Un loup, un serpent, une araignée

![Le Carreau de Konrad sur un loup : la patte avant droite](captures/jeu-warhammer-silhouette.jpg)

Écris la **Silhouette** sur la fiche de la créature : quadrupède, oiseau, serpent ou araignée. Vide, elle vaut humanoïde. Le dessin, les
zones et leurs noms suivent (p. 310), pour une arme comme pour un Sort.

- **La corriger pour un seul coup** : la liste **Silhouette**, sous la zone. La fiche ne change pas. Un mot que GM-OS ne connaît pas se lit
  humanoïde, et il te prévient.
- **Les Points d'Armure** se lisent sur les cases de la fiche : une aile ou une patte avant sur le bras, les pattes d'une araignée sur la
  jambe droite, son abdomen sur le corps.
- **La Blessure critique** d'une aile se tire sur le Tableau des bras.
- **Une créature de deux catégories de Taille de plus** : le livre fait choisir la zone la plus proche de l'attaquant. Change la zone à la main.

## Chance, Destin, Détermination, Résilience

![La carte des quatre réserves, sous le jet](captures/jeu-warhammer-reserves.jpg)

- **Chance** : sous un résultat, relancer un échec (une fois par Test) ou ajouter +1 DR. « Début de
  séance » la remonte au Destin.
- **Détermination** : « Motivation suivie » en rend un point, chez le meneur seulement.
- **Destin et Résilience** : un point dépensé est perdu pour de bon ; GM-OS demande confirmation.

Les effets de cette carte se jouent à la table : GM-OS compte les points et dit ce qu'ils achètent
(p. 170-172).

## La Corruption

![Au repos : les points, le seuil, l'exposition et les mutations](captures/jeu-warhammer-corruption.jpg)

La carte est sous le jet, chez le meneur, pour un personnage de joueur. Un adversaire n'en a pas. Elle demande le pilote 2.1.0.

1. **Exposer** : Mineure, Modérée ou Majeure, puis Résistance ou Calme, puis « Lancer le Test ». Si le joueur a déjà
   lancé, saisir son dé. GM-OS compte les points (p. 182-183) ; « Inscrire » les écrit sur la fiche.
2. **Au-dessus du seuil** (Bonus de Force Mentale + Bonus d'Endurance, plus le Talent Âme pure), chaque point gagné
   demande un Test de Résistance. Réussi, la Corruption est contenue pour cette fois.
3. **Raté, une mutation** : corps ou esprit selon la race lue sur la fiche, puis la ligne de la table (p. 184-185). Si la
   race ne se lit pas, GM-OS propose les quatre.

![Une exposition menée jusqu'à la mutation, avant de l'inscrire](captures/jeu-warhammer-mutation.jpg)

**Rien ne s'écrit avant « Inscrire sur la fiche »** : la case Mutation reçoit une ligne, et la Corruption perd le Bonus de
Force Mentale. L'effet de la mutation s'applique à la main.

- **« Je te renie ! »** se propose dès l'échec, et jusqu'à l'inscription : 1 Résilience, perdue pour de bon. Pas de
  mutation, mais les points restent.
- **Le Sombre Pacte** paraît sous **tout Test raté** d'un personnage de joueur, même déjà relancé : une relance contre
  1 Point de Corruption. Le joueur l'accepte sur sa tablette, et le journal te dit si son seuil est dépassé. Tu ouvres alors
  « Contenir la Corruption… ». Sous un Test lancé chez toi, clique seulement si le joueur accepte.
- **Retirer des points** : « Sombres murmures : −1 » et « Absolution… », quand l'acte est joué.
- **L'âme perdue** : GM-OS te prévient quand un personnage a plus de mutations du corps que son Bonus d'Endurance, ou
  de l'esprit que son Bonus de Force Mentale (p. 183). Il ne change rien à la fiche.

## Les prières

![La prière se choisit à côté du Test](captures/jeu-warhammer-priere.jpg)

Le bloc paraît quand le Test choisi est **Prière** : une ligne libre qui porte ce nom suffit. Il demande le pilote 2.1.0.

1. **Prière** : celles de la table « Sorts et Prières » de la fiche. Une ligne avec un NI est un Sort et n'y figure pas. Pour une
   prière qui n'est pas inscrite, prendre « une autre, hors de la fiche ».
2. **Bénédiction ou Miracle** : lu d'après le nom (p. 221), à corriger d'un clic.
3. **Péché** : le compteur écrit sur la fiche ; 1 à 3 points par faute (p. 217). La ligne dessous dit quels chiffres des unités
   appellent la Colère.

![Un 41 contre 62 : la prière est exaucée, et le 1 des unités appelle la Colère](captures/jeu-warhammer-colere.jpg)

Sous un succès, une **amélioration** par tranche de +2 DR, à placer dans le tableau ; la même peut se prendre plusieurs fois.
Une Bénédiction gagne 6 mètres, 1 cible ou 6 Rounds (p. 220) ; un Miracle ajoute à nouveau sa valeur de base (p. 222). Au
Contact, une Bénédiction passe à 6 mètres. Ce qui ne s'allonge pas porte un tiret. Le tableau ne change rien à la fiche : « Noter au journal » garde le choix.

**La Colère des dieux** tombe sur une Maladresse, ou quand le chiffre des unités ne dépasse pas les Points de Péché, **même si la
prière est exaucée** (p. 218). Un 0 aux unités vaut 10. « Tirer la Colère » ajoute 10 par Point de Péché et affiche la ligne du
tableau ; tu appliques l'effet, puis « Appliqué, retirer 1 Péché ».

**Quand le joueur prie sur sa tablette**, il place ses améliorations et le journal t'annonce la Colère, avec le nombre à ajouter.
Pour la tirer : son panneau, le Test de Prière, puis **« Colère des dieux… »** sous le compteur de Péché. Son Test n'est pas à
refaire.

## Les Sorts

![Le Sort se choisit à côté du Test, avec ses deux gestes](captures/jeu-warhammer-sort.jpg)

Le bloc paraît quand le Test choisi est **Langue (Magick)** ou **Focalisation**, et que la fiche porte au moins un Sort. Il demande
le pilote 2.1.0.

1. **Sort** : ceux de la table « Sorts et Prières ». Le NI vient de sa ligne : sans NI inscrit, le Sort se lit NI 0, et le panneau le dit.
2. **« Lancer maintenant » ou « Focaliser d'abord »** : le bouton choisit la bonne Compétence de la fiche.
3. **Composant** (son prix est le NI, en pistoles), **grimoire** (NI doublé), **Influence corruptrice** proche.
4. **Pénalité de DR** : GM-OS propose 1 par PA de la zone la mieux protégée (p. 237). Corrige-la : ajoute 1 sans la tenue du Domaine,
   retire le métal pour un magicien du Métal, le cuir pour un magicien des Bêtes.
5. **Cible, ou auteur du Contre-sort**, au poste : la Résistance à la Magie de la cible se propose (− 2 DR par niveau, p. 144). Pour un
   Contre-sort, choisir sa Langue (Magick) dans « Son Test ».

![Un 13 contre 74 : deux DR de mieux que le NI 4, une amélioration](captures/jeu-warhammer-sort-resultat.jpg)

Le Sort part si le Test réussit **et** si le DR atteint le NI (p. 234). Sous le NI, rien ne part, sans autre peine. Chaque tranche de
2 DR au-delà du NI donne une amélioration (p. 238).

- **Un double réussi** est une Incantation Critique : trois effets au choix, et une Imparfaite Mineure, sauf Diction instinctive.
- **Un double raté** est une Imparfaite Mineure. Un 8 aux unités près d'une Influence corruptrice en est une aussi ; avec un double, c'est une Majeure.
- **« Tirer le tableau »** affiche la ligne. Tu appliques l'effet. Un composant annule une Mineure et ramène une Majeure à une Mineure.

### Les Dégâts d'un Projectile magique

![Le Carreau de Konrad sur un Pillard : la zone, le calcul, « Porter le coup »](captures/jeu-warhammer-projectile.jpg)

Quand le Sort part, le bloc **Dégâts du Sort** paraît sous le résultat, au poste. Il s'ouvre seul si les **Effets** de la fiche disent
« Projectile magique » ou « Dégâts +4 ». Sinon, touche « Ce Sort inflige des Dégâts… ».

1. **Cible du Sort** : celle choisie avant de lancer, ou une autre.
2. **Zone** : le dé de Langue (Magick) inversé (p. 236). Elle se change.
3. **Dégâts** : ceux du Sort, plus le DR, plus le Bonus de Force Mentale. L'Endurance et l'armure les réduisent. Si la fiche ne donne pas de
   nombre (« égaux à votre Bonus de Force Mentale »), saisis les Dégâts du Sort.
4. **« PA ignorés »** et **« Ignore le Bonus d'Endurance »** : remplis d'après les Effets, à corriger selon le Domaine.
5. **« Porter le coup »** écrit les Points de Blessure et l'Avantage : + 1 au lanceur (p. 164), 0 à la cible.

- **Plusieurs cibles** : « Toucher une autre cible » garde le même dé et la même zone. Le lanceur ne gagne qu'un Avantage par Sort.
- **Sort de contact** (portée « Contact » ou « Toucher ») : GM-OS demande d'abord un Corps à corps (Bagarre) opposé, dont le dé donne la
  zone. Joué à la table, touche « Déjà touché ».
- **Incantation Critique** : si « Blessure critique » est choisie, elle se tire sur la zone du Sort.
- **Lancé sur la tablette** : le journal dit les Dégâts, la zone et le dé inversé : « bras droit (31) ». Devant un serpent, relis ce nombre. Pour porter le coup, saisis le dé du joueur dans « Dé déjà lancé ». Si
  le Sort était focalisé, fais-le avant que le joueur dépense l'énergie.

### Focaliser

![Un Round de Focalisation, et le Test de Calme d'un sorcier interrompu](captures/jeu-warhammer-focalisation.jpg)

Chaque **« Focaliser »** ajoute ses DR au total, qui s'écrit aussitôt sur la fiche : il survit à la fermeture du panneau et au
redémarrage. Au NI atteint, ou sur un double réussi, le Sort se lance au Round suivant à NI 0. GM-OS ne compte pas les Rounds : c'est à
toi de faire attendre. L'Avantage ne compte pas pour une Focalisation.

- Un double raté, ou un raté finissant par 0, est une Imparfaite **Majeure** (p. 237).
- **« Interrompu… »** lance le Calme Difficile (− 20). Raté : une Mineure à tirer, et « Perdre l'énergie ».
- **Un seul Sort à la fois** : focaliser un autre Sort remplace le premier. Le panneau prévient.
- Une fois le Sort lancé, **« Dépenser l'énergie »** remet le total à 0. Sans ce geste, le Sort resterait prêt.

**Quand le joueur lance sur sa tablette**, le journal dit si le Sort part et quel tableau tirer. Pour le tirer : son panneau, puis
**« Incantation Imparfaite… »**. Pour contrer son Sort, saisir son dé dans « Dé déjà lancé » et choisir l'auteur du Contre-sort.

## La fiche du jeu

![La fiche HTML, première page](captures/jeu-warhammer-fiche.jpg)
![La fiche HTML, seconde page : armure, armes, sorts](captures/jeu-warhammer-fiche-2.jpg)

L'onglet **Fiche du jeu** ouvre les deux pages de la feuille officielle, reliées dans les deux sens : une
Augmentation écrite sur la feuille compte au Test suivant. Ce que tu saisis dans le **Formulaire** n'y
passe qu'après **Sauvegarder**.

Les **totaux des Compétences** et les cases BF, BE × 2 et BFM se remplissent à la main : GM-OS les calcule
de son côté. Un nom long dans les lignes libres est coupé à l'affichage, pas dans la fiche.

## Ce qui n'est pas automatique

- Un double au Corps à corps (Bagarre) d'un Sort de contact : le Critique ou la Maladresse se règle à la main.
- La durée d'un Sort en cours, et le Round d'attente après une Focalisation.
- Les effets des Sorts, des Incantations Imparfaites, des prières, de la Colère des dieux, des Blessures critiques, des Maladresses et des mutations.
- La Localisation d'une créature de deux Tailles de plus : GM-OS lit le dé, tu choisis la zone.
- La fin d'une Empoignade, hors rupture : « Fin de l'Empoignade », sur la carte. Un autre Test que la Force (Charme, Commandement…) se choisit à la main.
- La Taille d'une monture ou d'une créature : ses effets sur les Dégâts (p. 342) se rappellent après une Charge montée, et se comptent à la main.
- L'Endurance, l'armure et les Points de Blessure d'une monture visée, si elle n'est pas au plateau.
- Le métal d'une armure : contre une arme Perforante, « PA sans métal » dit la part de cuir.
- Les Augmentations par carrière et l'expérience.
