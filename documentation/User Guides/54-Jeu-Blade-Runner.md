# 🌃 Jeu — Blade Runner

> **Pilote décrit :** « Blade Runner: Le Jeu de Rôle » **2.2.0**, exporté le 2026-12-06 (`Export Dirvers/corriges/Blade-Runner-2.2.0.gmos-driver`), qui ne change au 2.1.0 du 19/11 que les **icônes de l'Humanité et de la Promotion** (ci-dessous), selon le livre de base français (Arkhane Asylum, pages imprimées). Le 2.0.0 du 24/10 ajoutait au pilote du 16/10 le **suivi des blessures critiques** (mort, stabilisation, guérison, secours), le **soutien**, le **souvenir clé**, l'**objet fétiche** et levait le plafond de deux D12 ; le 2.1.0 **relie le bestiaire à la fiche** (ci-dessous). Réimportez-le avec **Remplacer** : aucun identifiant de champ ne change. Retour à [Les jeux et leurs mécaniques](./53-Les-jeux-et-leurs-mecaniques.md).

Le moteur Year Zero, en **dés échelonnés** : chaque valeur de la fiche est une lettre, et chaque
lettre est un dé.

---

## Les icônes de l'Humanité et de la Promotion — 06/12/2026

Les **Points d'Humanité** et les **Points de Promotion** portent chacun leur icône devant leur libellé,
dans le style du thème Blade Runner : une empreinte digitale pour l'Humanité, deux chevrons de grade
pour la Promotion, dans les coins en équerre de l'icône Santé. L'icône suit le champ partout où il
s'affiche — la fiche, la fiche d'un PNJ, la tablette, la carte de combat.

![Les Points d'Humanité dans la fiche, avec leur icône](captures/jeu-blade-runner-icone-humanite.jpg)
![Les Points de Promotion dans la fiche, avec leur icône](captures/jeu-blade-runner-icone-promotion.jpg)

Le pilote 2.2.0 déclare l'icône sur les deux champs (`"icone": "humanite"`, `"icone": "promotion"`) ;
le thème en fournit le dessin (contrat des thèmes v1.8). Sans le dessin du thème, GM-OS met le sien.
Réimportez le pilote avec **Remplacer** pour les voir.

---

## Les adversaires du livre au combat — 19/11/2026

Dans Combat-OS, **Fabriquer des adversaires → Livre** pose une des treize figures du livre (Agent du
LAPD en uniforme, Loubard, Blade Runner…). Depuis le pilote 2.1.0, elle entre avec **ses valeurs sur
sa fiche** : attributs, compétences et Santé, dans la forme de la fiche (« B (D10) »). La fenêtre
**Fiche** de la carte les montre, et un jet se compose dessus comme pour un personnage (Agilité +
Armes à feu de l'Agent : deux D8). Avant, l'adversaire entrait avec une fiche vide, ses valeurs
seulement dans les notes.

Quand le livre nomme une arme présente au catalogue du pilote, la colonne **« Armes (catalogue) »**
la rappelle dans les notes de l'adversaire : Matraque de policier (Agent du LAPD), Couteau pliant
(Arnaqueur, Sympathisant), Blaster PK-D 5223 (Blade Runner), Coups-de-poing (Loubard). Un « couteau »
ou une « matraque » sans précision, le fusil d'assaut Ender et le .357 subcompact ne sont pas
rattachés : le catalogue n'en dit pas les dégâts.

Sa barre **Points de vie** dit sa Santé du livre (5/5 pour l'Agent du LAPD), et suit chaque coup,
qu'il vienne de la console, de « Calculer » ou d'un clic sur la jauge Santé. Une jauge que le livre
ne lui donne pas (le Sang-froid) n'est pas affichée.

### « Attaquer » — l'adversaire lance, le coup part sur sa cible

Sur la carte d'un adversaire, **Attaquer** (à côté de **Fiche**) ouvre sa fiche **sur son jet**, la
cible de la carte en tête (« Agent du LAPD en uniforme 1 attaque Rachel ») :

1. **Le jet est prérempli** : celui de son arme — **Vigueur + Corps à corps** avec une arme de
   combat rapproché (la Matraque), **Agilité + Armes à feu** sinon — ou, dès sa deuxième attaque,
   celle qu'il a lancée la dernière fois. Tout se change avant de lancer.
2. **Lancer** : deux dés (ou trois), forçage compris, comme sur la fiche d'un personnage.
3. **Appliquer à Rachel** paraît sous le résultat : l'**arme** (lue au catalogue, ses dégâts
   remplis ; le Blaster propose ses munitions), les **dégâts** calculés en clair (« arme 2 + 2
   succès − 1 = 3 »), le bouton **Protection de Rachel : 2D8** qui lance sa protection et retire
   ses réussites, puis **Appliquer 2 à Rachel**. Un résultat ne s'applique qu'une fois.

Le coup passe par le même chemin que la console : sur un PJ, sa Santé de fiche descend.

![« Attaquer » sur l'Agent du LAPD : Rachel ciblée, Vigueur + Corps à corps proposé pour la Matraque de policier, un D10 et un D8](captures/jeu-blade-runner-attaquer.jpg)

---

## Le clip des mécanismes et du joueur sur tablette — 07/11/2026

[Voir le clip MP4 (3 min 17)](../../output/clips/blade-runner-mecanismes-et-tablette.mp4) : huit chapitres, légendes françaises, sans voix.
Dés échelonnés, soutien, forçage humain/réplicant, souvenir clé, stress, objet fétiche,
blessures, initiative et protection, puis le vrai Hub tactile : test mental, Sang-froid
et Humanité HTML reçus côté MJ. Écran émulé 768×1024 ; personnages fictifs, blessure et
dés d’exercice préparés, pilote 2.0.0 inchangé. Aucun module indépendant dédié au
catalogue actuel : les outils intégrés sont filmés.
[Repères des chapitres](../../output/clips/blade-runner/chapitres.md).

## Le jet — les dés échelonnés


![Le panneau de jet de Blade Runner : Vigueur (B) donne un D10, Corps à corps (C) un D8 ; le soutien et le souvenir clé se règlent avant de lancer](captures/jeu-blade-runner-jet.jpg)

| Lettre | Dé |
| :---: | :---: |
| A | D12 |
| B | D10 |
| C | D8 |
| D | D6 |

- On retient un **Attribut** et une **Compétence** : chacun donne **un dé** de sa taille. Le
  panneau les nomme (« D10 (Attribut) + D8 (Compétence) ») : c'est là qu'on reconnaît son personnage.
- Chaque dé à **6 ou plus** réussit ; à **10 ou plus**, il en vaut deux (p. 54).
- **Avantage** : un troisième dé, du type du plus faible ; **désavantage** : le plus faible
  s'en va. Ils s'annulent, et deux avantages n'en font qu'un (p. 56).
- **Trois D12.** Le livre ne plafonne pas les D12 : un personnage A/A avec un avantage en lance
  trois. *Le SRD Year Zero les plafonne à deux ; ce pilote déclare qu'il n'en a pas.*

![Après le lancer](captures/jeu-blade-runner-jet-lance.jpg)

### Le soutien

Un allié présent apporte **le dé de son niveau dans la compétence du jet** — au lieu de doubler
le dé le plus faible (p. 57). Le menu **Soutien** propose les personnages du groupe (leur lettre
est lue sur leur fiche) ou un PNJ de niveau A à D. C'est un avantage : il annule un désavantage,
et avec un autre avantage, seul le dé du soutien s'ajoute. Le pupitre a aussi sa lettre **Soutien**.

### Le souvenir clé

Une fois par séance, la case **Souvenir clé** donne d'office un avantage (p. 56). Elle n'apparaît
que si la fiche porte un souvenir clé, et disparaît une fois servie : la séance est celle que la
campagne a ouverte, ou la journée faute de séance. On peut aussi l'appeler **après le jet, avant de
le forcer** : « Souvenir clé : un dé de plus au forçage » ajoute un dé du type du plus faible à la
relance. Si le jet échoue malgré lui et un forçage, le panneau propose **−1 Sang-froid** (le point
de stress du livre).

![Le soutien d'un PNJ de niveau B (un D10 de plus) et la case du souvenir clé, avant de lancer](captures/jeu-blade-runner-soutien.jpg)

---

## Forcer un jet

Après le lancer, **« Forcer le jet »** relance tous les dés qui n'ont **ni réussi ni fait 1** —
les 1 (les crânes) restent sur la table. Les dés relancés sont **cerclés**. Puis **chaque 1, jet
initial compris**, coûte un point, décompté sur la fiche (p. 55) :

| Jet | Coût d'un 1 |
| :--- | :--- |
| Vigueur ou Agilité | 1 point de **Santé** |
| Intelligence ou Empathie | 1 point de **Sang-froid** |
| Réplicant, quel que soit l'attribut | 1 point de **Sang-froid** |

- Un **humain** force **une fois**, un **réplicant deux** (champ « Nature »). Au second forçage, un
  crâne déjà payé ne se repaie pas.
- Les cases **« Relancer aussi »** désignent les D10 ou D12 qui n'ont fait qu'une réussite (6 à 9) :
  relancés, ils visent deux réussites — ou les perdent, car le nouveau résultat s'applique.
- À zéro, le panneau dit **« Brisé, une fois l'action résolue »** : l'action va à son terme
  d'abord.
- Sans forçage, les 1 ne coûtent rien.
- **Brisé par le stress** au panneau : « Lancer l'effet critique (Empathie) » jette le dé
  d'Empathie sur la table des effets de stress critiques — humain ou réplicant selon la Nature — et
  **un 1** retire un point de Sang-froid maximal, à vie.

![Vigueur (D10) et Corps à corps (D8) : le D10 n'a fait qu'une réussite (7) — la case « Relancer aussi » le désigne avant de forcer](captures/jeu-blade-runner-relance.jpg)

**Au pupitre** (Dice-OS), « Forcer le jet » relance le dernier jet selon la même règle et **annonce**
le prix (« −1 Santé ou Sang-froid à reporter ») : le pupitre ne sait pas quel attribut a servi.
Depuis le 24/10, il propose lui aussi **« Relancer aussi »** pour un D10 ou un D12 à une seule
réussite. *La télécommande force le dernier jet sans ce choix : elle ne voit pas les dés.*

![Au pupitre, le D12 à 8 se désigne avant de forcer](captures/jeu-blade-runner-pupitre.jpg)

---

## Combat et santé

- **Initiative :** des **cartes numérotées de 1 à 10**, dans l'ordre croissant (p. 65).
- **Surprise et embuscade.** Avant le tirage, le menu **Surprise** donne la carte 1 à un
  combattant ; les autres, son camp compris, tirent dans le reste du paquet (p. 65, 67).
- **Échanger sa carte.** Pendant son tour, avant d'agir, le combattant actif peut **échanger sa
  carte** avec un combattant qui n'a pas encore joué : celui-ci prend la carte et agit aussitôt, et
  ne peut pas l'échanger de nouveau avant le round suivant (p. 65). Le geste s'écrit au journal.
- **Santé** et **Sang-froid** sont suivis sur chaque carte de combattant, plafonnés à leur maximum
  de la fiche, avec un geste **« Pause +1 »** (un Quart de pause ; un réplicant récupère 2 en Santé,
  le second point s'ajoute avec +).
- **Distances** en zones.

![Les cartes tirées : Agent Kessler (carte 3) peut échanger avec Al Jarry (carte 7)](captures/jeu-blade-runner-echange.jpg)

### Brisé par les dégâts

À **zéro de Santé**, la carte du combattant — Blade Runner ou adversaire — montre **« Brisé par
les dégâts »** et son rappel : il s'effondre, ne peut que ramper, et **chaque nouveau coup est une
blessure critique** (p. 71).

![La carte d'un Blade Runner tombé : Santé 0 / 8, Brisé par les dégâts, sa blessure critique suivie (Épaule perforée, Perforant, 4), les premiers secours et la main secourable, Brisé par le stress et son effet tiré au dé d'Empathie](captures/jeu-blade-runner-brise.jpg)

### Les blessures critiques, suivies une à une

Le bloc **« Blessures critiques »** vit sur la carte de combat **et** sur la fiche du personnage
(carte « Blessures critiques et secours »). La tablette du joueur montre ses blessures et leur
état, sans aucun bouton.

1. **Tirer la blessure.** « Blessure critique… » s'ouvre aussi **avant zéro** : une touche à deux
   réussites inflige une blessure critique (p. 69–70). Choisissez la table (**Percutant**,
   **Perforant**), le **dé de critique** de l'arme (à mains nues ou arme percutante de mêlée : le dé
   de Vigueur de l'attaquant, p. 68), et le **nombre de dés** : un de plus par réussite au-delà de
   celles qu'exige la touche critique (**critiques aggravés**, p. 71). Avec plusieurs dés, on garde
   le résultat voulu. La blessure s'écrit au champ « Blessures critiques » de la fiche, avec son état.
2. **Une blessure mortelle** (p. 72–73) demande une **sauvegarde contre la mort** à chaque fin de sa
   limite de temps (un Round ou un Quart) : un jet d'**Endurance**. Pas Brisé, une sauvegarde ratée
   **se force** (les 1 coûtent la Santé, ou le Sang-froid d'un réplicant) ; Brisé, on lance sans
   forcer. Ratée : le personnage meurt. Certaines blessures tuent sur le coup.
3. **Stabiliser** : un jet d'**Assistance médicale**, aussi long que la limite. Réussi, la limite
   passe d'un Round à un Quart ; réussi sur un Quart, plus de sauvegarde. Raté, on retente après la
   sauvegarde. Hôpital ou trousse de chirurgien : avantage ; se stabiliser soi-même (pas Brisé) :
   désavantage. Brisé et mortellement blessé, il faut **deux jets séparés** : les premiers secours
   et la stabilisation.
4. **Soigner** : un Quart de soins et un jet d'Assistance médicale (matériel professionnel :
   avantage). Réussi, l'effet cesse **à la fin de sa durée** — une semaine ou un mois — ; raté, la
   blessure devient **permanente** (un implant médical y remédie, p. 193). Une durée « permanente »
   est incurable. Quand Clock-OS donne une date de jeu (hors calendrier imaginaire), l'**échéance**
   s'affiche, et le bouton « Guérie » s'allume quand elle est passée.

Chaque jet **se lance** depuis le bloc — le soigneur est le blessé, un personnage du groupe (sa
fiche donne ses dés) ou un PNJ dont on choisit les deux lettres — ou **se reporte** (« Réussi »,
« Raté ») quand il a été fait ailleurs, par exemple depuis la fiche du soigneur qui force son jet.

![Une plaie au ventre, mortelle : la sauvegarde contre la mort à chaque Quart et la stabilisation](captures/jeu-blade-runner-blessures.jpg)

### Se relever

- **Premiers secours** (p. 71) : sur un Brisé par les dégâts seulement, une autre personne fait un
  jet d'Assistance médicale (colle médicale : avantage) ; il récupère **autant de Santé que de
  réussites**. Sans aide : **+1 Santé au bout d'un Quart**.
- **Main secourable** (p. 76) : sur un Brisé par le stress, un autre lui parle — Manipulation ; il
  récupère **autant de Sang-froid que de réussites**. Sans aide : +1 au bout d'un Quart.
- **Objet fétiche** (p. 76) : une fois par séance, s'il n'est pas Brisé, **+1 Sang-froid** sans
  pause. Le bouton nomme l'objet de la fiche.

### Brisé par le stress, en combat

Le Sang-froid tombé à **zéro sur la carte** — un stress subi, pas seulement un forçage — fait
paraître **« Brisé par le stress »** : **« Lancer l'effet critique »** jette le dé d'**Empathie**
sur la table des effets de stress critiques, **humain ou réplicant** selon la Nature ; **un 1**
retire un point de **Sang-froid maximal à vie** (p. 75–77). L'effet s'ajoute au champ **« Effets
de stress critiques »**.

### Le stress subi

Face à l'horreur, vous fixez un **facteur de stress** : **1** (menaces violentes, un allié qui subit
un critique mortel, une nouvelle angoissante), **2** (la mort d'un allié, un interrogatoire, une
révélation grave), **3** (un massacre, la torture, une découverte qui bouleverse son identité) (p. 75).

Sur la carte de combat d'un Blade Runner, et sous le panneau de jet de sa fiche : **« Stress subi »**,
le facteur, puis **« Encaisser »**. Le bouton lance l'**Empathie** et la **Psychologie** (le jet
réflexe du livre) ; **chaque réussite retire un point**, le reste se retire du **Sang-froid**.
L'historique dit le calcul. À zéro, le panneau **Brisé par le stress** paraît sur la carte. Les
autres pertes du livre (tir en automatique, Quarts sans pause) se retirent avec le − de la carte.

![La carte d'un Blade Runner : la protection, le bloc des blessures, et le stress subi — facteur 3, encaissé : le Sang-froid passe de 6 à 3](captures/jeu-blade-runner-stress.jpg)

### La protection

Sur la fiche : **Protection** (son nom) et **Protection — niveau** (Sans protection, A à D). Une
protection donne un bouton sur la carte : **« Gilet pare-balles C : 2D8 »**. À chaque coup subi,
lancez-le : **chaque réussite retire un point de dégâts** (un 10 ou plus en vaut deux, comme tout
dé échelonné), et des dégâts ramenés à zéro **annulent la blessure critique** (p. 71). Saisissez
ensuite les dégâts restants. Elle n'absorbe jamais les dégâts d'un forçage et ne s'use pas.

### Les Points d'Humanité

Un champ **« Points d'Humanité »** sur la fiche, relié à la piste de la fiche HTML. Ils se gagnent
en fin de session (un par condition remplie) et servent à **améliorer une compétence** pendant un
Quart de pause : **5** (D → C), **10** (C → B), **15** (B → A). Les attributs ne s'améliorent pas (p. 37).

- **La Santé de la fiche fait foi** : un coup porté en combat la réécrit, et la barre de la carte
  part d'elle.
- La fiche HTML de Blade Runner se relie à son personnage GM-OS : voir
  [Fiche de personnage HTML](./63-Fiche-de-personnage-HTML.md). Blessures critiques, effets de
  stress critiques, protection et Humanité s'y relient.

## Les portées — pilote 2.3.0, 12/12/2026

*À réimporter avec « Remplacer » : `Export Dirvers/corriges/Blade-Runner-2.3.0.gmos-driver` (chantier « L’échelle des
cartes et les portées des pilotes », T21).* Ce jeu compte en **zones** : la distance se montre, et la bande se choisit au pupitre.
Source : p. 64–69 (Catégories de portées) ; hors des portées de l’arme : désavantage, pas un nombre.

| Bande | Jusqu’à | Modificateur |
| :--- | :--- | :--- |
| Au contact : juste à côté | — | 0 |
| Courte : quelques mètres plus loin, dans la même zone | — | 0 |
| Moyenne : vingt-cinq mètres au plus, zone adjacente | — | 0 |
| Longue | — | 0 |
| Extrême | — | 0 |

Un modificateur de 0 suivi d’une règle dans le libellé (une difficulté, une compétence divisée…) : le
livre ne donne pas de nombre à ajouter au jet, le meneur applique la règle. Voir
[Les portées : comment chaque jeu compte](./53-Les-jeux-et-leurs-mecaniques.md#les-portées--comment-chaque-jeu-compte).

## Ce qui reste à la main

- Les **touches critiques** elles-mêmes : le meneur dit quand une attaque en inflige une (deux
  réussites au tir, deux de plus que l'adversaire en mêlée) et ouvre le bloc.
- Le **moment** des sauvegardes et des Quarts : l'outil ne sait pas quand une limite de temps
  s'achève.
- Les points de **Promotion**, de **Chinyen** et d'**Humanité** se comptent à la main en fin de session.
- Les **poursuites** (manœuvres, obstacles) : les tables d'obstacles sont dans Table-OS, les
  manœuvres se jouent au jet ordinaire.
- La télécommande force sans relancer de réussite.
