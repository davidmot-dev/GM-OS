# 🛡️ Jeu — Pendragon

> **Pilote décrit :** « Pendragon », forgé par David, exporté le 2026-12-03, **version 2.4.0** — à réimporter
> avec « Remplacer » depuis [Pendragon-2.4.0.gmos-driver](../../Export%20Dirvers/corriges/Pendragon-2.4.0.gmos-driver).
> La 2.4.0 comprend les six modules ci-dessous, sans changer les identifiants ni les 452 champs.
> Ces modules, réimportés en 2.4.0, ont été **essayés par David le 03/12** : pupitres, Hub, redémarrage et `.gmos`.
> La 2.0.0 (le jet, la fiche) et la 2.1.0 (le combat et la santé) ont été réimportées et essayées par
> David le 02/12, comme la 2.2.0 (case d'expérience, test de Gloire) et les traits face aux passions.
> Les traits dirigés, les Obsessions et leur naissance, l'Inspiration, la rixe, les chevaux, Planter sa
> lance et Harponner (essayés par David le 02/12), les actions de combat, le tir, le destrier blessé et
> l'écurie (essayés le 03/12) n'ont rien changé au pilote. Thème
> `pendragon`, fiche de personnage HTML, bannière et identité visuelle livrés le même jour par GM-OS
> Studio. Retour à
> [Les jeux et leurs mécaniques](./53-Les-jeux-et-leurs-mecaniques.md).

Un geste de base : le **test**. On lance **un d20** contre la valeur d'un **Attribut** — une
caractéristique, un trait, une passion ou une compétence — en visant le plus haut sans la dépasser,
« comme au Blackjack ». Le dé qui **égale** la valeur est un succès critique.

> Règles lues dans le Livre du joueur (édition française) le 2026-12-02 — page du PDF = page
> imprimée + 4 : 28-34 (le système de jeu), 130-137 (le tour de combat), 152 (portées), 162 (armes,
> table 8.1), 176 (boucliers, table 9.4), 189-199 (santé et soins). Les vingt fiches du corpus
> `docs/systems/pendragon/rules/`, que lisent l'Oracle et la Forge, sont **relues contre le livre
> depuis le 02/12** : quatorze corrigées ou complétées, six conformes.

**Réimporter le pilote avec « Remplacer ».** Le modèle de fiche forgé n'avait **aucune section** :
il faisait tomber le tableau de bord au démarrage (« Module failure: Dashboard »), et le jet ne
proposait rien. Le pilote garde son identifiant ; sa fiche reprend une à une **452 des 453 clés** de
la fiche HTML. Seule l'image du blason reste dans la fiche HTML.

---

## Le test

- **Composer** : un **Attribut** dans un seul menu, qui propose les cinq caractéristiques (TAI, DEX,
  FOR, CON, ATT), les vingt-six traits, l'Honneur et les passions, les compétences et les compétences
  de combat. Une passion s'y lit avec sa cible (« Allégeance — Arthur »), une passion ou un trait
  dirigé libres n'y paraissent qu'une fois nommés. Les **cases d'expérience** ne se lancent pas.
- **Le modificateur** (de −20 à +20) s'applique **à l'Attribut, jamais au dé** (p. 30) : ordinaire
  ±5, élevée ±10, extrême ±15, épique ±20 (table 2.1, p. 31).
- **Préparer** : la carte dit ce que vaut la valeur modifiée avant de lancer — « Succès sur 1–16,
  critique sur 17, échec critique sur 20 ». Puis l'**opposition** :
  - **aucune** : succès, critique, échec, échec critique ;
  - **valeur fixe** — une porte de 15, un poison : il faut réussir **et** dépasser la valeur ; FOR 15
    ne l'enfonce que sur un critique (p. 29) ;
  - **un adversaire** : le meneur donne sa valeur modifiée, et son d20 se lance avec celui du
    personnage. La règle optionnelle qui réduit deux bonus de critique opposés se coche (p. 31).

![Le panneau de jet de Sire Évrain : Épée 17, succès sur 1 à 16, critique sur 17, échec critique sur 20](captures/jeu-pendragon-jet.jpg)

## Le résultat

| Le dé | Ce que dit GM-OS (p. 28-31) |
| :--- | :--- |
| égal à la valeur | **Succès critique** — la case d'expérience se coche d'office (voir plus bas) |
| sous la valeur | **Succès** — un 1 n'a rien de particulier |
| au-dessus | **Échec** |
| 20, valeur sous 20 | **Échec critique** |
| valeur au-delà de 20 | **Bonus de critique** : Épée 20 (+4), un 16 fait 20, critique ; plus d'échec critique |
| valeur à 0 ou moins | **Échec automatique** ; Danse 8 à −10, échec critique sur 18–20 |

- **Une caractéristique** n'a ni effet critique ni croix (p. 28) : GM-OS le dit sous le résultat.
  Son critique compte encore en opposition.
- **En opposition**, cinq issues : **victoire**, **succès partiel** (le perdant qui a réussi : son
  bouclier ou sa parade en combat), **égalité**, **défaite**, **échec mutuel**. Tout critique bat un
  succès normal ; deux critiques font égalité, même 21 contre 30.
- **Sur la tablette**, le joueur ouvre « Lancer un test » : le même panneau, la même opposition. Le
  pilote forgé était lu comme une Sauvegarde, avec un critique sur chaque 1.

![Un 17 sur Épée 17 : succès critique, et la case d'expérience d'Épée cochée d'office](captures/jeu-pendragon-jet-lance.jpg)

## La case d'expérience et le test de Gloire

Chaque Attribut de la fiche a sa case (73 en tout). Après le test, une ligne sous le résultat dit
ce qu'il en fait :

| Le test | La case (p. 28, 32, 63, 76) |
| :--- | :--- |
| critique sur une compétence, un trait, une passion, l'Honneur | **cochée d'office** |
| succès sur une passion ou l'Honneur | **cochée d'office** (table 4.2) |
| échec critique sur un trait | **le trait opposé** coché d'office (Valeureux raté sur 20 : Couard) |
| succès sur une compétence ou un trait | **« Cocher »**, au gré du meneur, « si l'action importe » |
| échec critique sur une compétence | **« Cocher »**, au gré du meneur |
| une caractéristique, le test de Gloire | rien |

Une case déjà cochée le reste, et la ligne le dit. Le test d'expérience lui-même se fait à la Phase
d'hiver, hors de GM-OS (p. 227).

**Le test de Gloire** : la case « Test de Gloire » de « Préparer » lance le d20 contre la Gloire
divisée par 1000, arrondie — 3 755 points, 4 ou moins (p. 34). Aucun Attribut n'est à choisir ;
l'opposition reste possible, quand deux chevaliers se départagent dans un conflit social mineur.

## Les traits face aux passions

- **Le second test** (p. 63-64). Un test de trait **raté** fait tester aussitôt le trait opposé : le
  panneau le lance de lui-même, le dit au journal (« Second test : Fier ») et en tire la conduite —
  critique, le chevalier agit fortement selon le trait opposé ; succès, il agit selon lui ; échec, le
  joueur décide ; échec critique, il agit fortement selon le trait de départ. La case du trait suivi
  se coche (Dame Lynelle, Modeste 13 sur un 17, puis Fier 7 sur un 5 : elle fait étalage et coche Fier).
  Un échec critique sur le premier trait n'en demande pas : il coche déjà le trait opposé.
- **Le conflit intérieur** (p. 77). Quand l'Attribut du test est un trait ou une passion, « Préparer »
  offre l'opposition **« Conflit intérieur »** et un menu de l'autre Attribut du personnage : ses
  passions pour un trait, ses traits pour une passion. Les deux d20 partent ensemble ; celui qui
  l'emporte décide de la conduite. La passion qui l'emporte se coche ; si c'est le trait qui perd, son
  opposé se teste aussitôt (Sire Clydno, Haine (Saxons) 18 contre Miséricordieux 12 : la Haine gagne,
  on teste Cruel).
- **Contre un autre personnage** (p. 65) : un trait qui perd une opposition — retenir la Haine d'une
  amie, influencer un pair — fait tester aussitôt son opposé, et le coche sur un succès (Sire Asterius,
  Prudent battu, teste Téméraire). Le personnage d'en face coche de son côté, à la main.
- Une passion qui réussit mais perd une opposition ne se coche pas : seule celle qui l'emporte gagne sa
  croix (p. 77).
- Quand le trait opposé est **Célèbre** (16 ou plus) et non celui du test, « Préparer » le signale :
  c'est lui que le livre fait tester en premier (p. 63).

### Les traits dirigés et les Obsessions

- **Un trait dirigé** s'écrit sur une ligne « Trait dirigé » de la fiche : « *Méfiant (roi Marc) », +5
  (p. 71). Quand le test porte sur ce trait ou sur son opposé, « Préparer » offre la case **« Face au
  roi Marc »** : le trait gagne +5, l'opposé perd 5 — Confiant 14 / Méfiant 6 deviennent 9 / 11. Le
  second test du trait opposé, s'il suit, tient compte du même modificateur.
- **Une Obsession** s'écrit sur les mêmes lignes, sous son nom : « Avarice (l'épée de Gauvain) »,
  « Jalousie (Lancelot) », « Peur (dragon) ». GM-OS la relie à son trait — Égoïste, Méfiant, Couard —
  et, la case cochée, en rappelle les effets (p. 72-73) : le Malheur quotidien de l'Avarice, le Rival et
  le −5 à six traits de la Jalousie, la fuite de la Peur. Ces effets restent à appliquer à la main.
- **Surmonter une Obsession** : l'Attribut **Honneur**, l'opposition « Conflit intérieur », et
  l'Obsession dans le menu. La table 4.1 (p. 72) récrit la ligne de la fiche : critique, l'Obsession
  est effacée ; victoire, sa valeur est divisée par deux ; égalité, on peut retenter ; succès partiel,
  −1 ; défaite ou échec mutuel, +50 % ; échec critique de l'Honneur, doublée. La valeur opposée à
  l'Honneur est le **modificateur de la ligne** (+9) : le livre ne le précise pas, mais sa table divise
  et double cette valeur-là.
- **La naissance d'une Obsession** (p. 72-73). Sous un échec critique de Généreux, de Confiant ou de
  Valeureux, une carte « Naissance d'une Obsession ? » rappelle la circonstance que le livre exige —
  un objet de valeur sous les yeux, un test requis — et propose de tester le trait opposé (Égoïste,
  Méfiant, Couard). Le meneur dit l'objet (« dragon ») et clique : sur un succès, la valeur de départ se
  lance (Avarice et Jalousie +2D6, Peur +1D6+5) et l'Obsession s'inscrit sur la première ligne « Trait
  dirigé » libre — « Peur (dragon) +9 ». Sous l'échec critique d'une **Adoration**, la Jalousie naît
  d'office, contre la personne qui a causé le test, si ce test était obligatoire. Sans ligne libre, la
  carte le dit : à noter à la main. Rien ne naît sans le geste du meneur.
- **Égoïste au-delà de 20** : « Préparer » rappelle que le livre donne alors l'Avarice, dont le meneur
  choisit l'objet (p. 72).

### L'Inspiration : modifier un trait grâce à une passion

- Un test de passion **réussi**, sans opposition, rend le chevalier **Inspiré** (+5) ; un critique,
  **Enflammé** (+10) ; l'Adoration donne +10 dans les deux cas (p. 76, 89). La ligne sous le résultat le
  dit, et GM-OS retient l'Inspiration sur la fiche du personnage — elle survit au panneau fermé.
- Le bonus va à **une seule** compétence ou un seul trait, au choix, tant que dure la situation ; jamais
  à une caractéristique ni à une autre passion (p. 74). À « Préparer », tant qu'elle n'est liée à rien, la
  case **« l'appliquer à ce test »** la lie à l'Attribut du test ; ensuite, elle s'applique d'elle-même à
  chaque test de cet Attribut.
- Sur un trait, elle joue comme un trait dirigé : l'opposé baisse d'autant, second test compris. Sire
  Yvain, Enflammé par son Hommage (Arthur), met +10 à Couard : son Valeureux Exalté redevient Normal, et
  il peut tester Couard en premier (p. 78).
- **« Fin de l'Inspiration »**, à « Préparer », l'efface quand la situation est terminée. Un nouveau test
  de passion réussi la remplace.

## Le tour de combat

Dans Combat-OS, **« Attaquer »** sur la carte d'un adversaire ouvre son test d'arme : sa meilleure
compétence d'arme, contre la **valeur d'arme de la cible** — sa première ligne « Attaques », sinon sa
meilleure compétence de combat —, posée d'emblée en opposition « un adversaire » et modifiable à
« Préparer » (p. 132). Le jet opposé d'un PJ, lancé chez le meneur, ouvre la même carte, l'adversaire
à choisir parmi les combattants.

Après le jet, la carte **« Tour de combat (table 7.1) »** dit qui frappe qui :

| Résultat | Ce qui se passe (p. 133-134) |
| :--- | :--- |
| l'un gagne | il frappe ; le perdant retire son **armure**, plus son **bouclier ou sa parade** s'il a obtenu un succès partiel |
| le défenseur gagne | c'est **lui** qui frappe l'attaquant |
| égalité (deux succès égaux, deux critiques) | **chacun frappe l'autre**, armure et bouclier des deux côtés ; la table ne donne pas les +4D6 à deux critiques égaux |
| deux échecs | personne n'est touché |
| un échec critique | il lâche son épée ou brise son arme |

Pour chaque coup : l'**arme** du frappeur (ses lignes « Attaques », lues comme la table 8.1 :
« Personnage » = ses Dégâts en d6, « Personnage +2D6 », « Rixe + 1D6 » = les dégâts de rixe plus un
d6, « Charge du cheval »), **+4D6 sur un critique** ; « Lancer », puis la **Chute** : des dégâts de
base au-delà de la TAI du perdant demandent un test de DEX, au-delà du double il est à terre d'office
(désarçonné : 1D6 et son arme lâchée). L'armure est la protection totale de sa fiche ; le bouclier,
le nombre de sa ligne « Bouclier », sinon 4 pour une rondache ou une targe et 6 pour tout autre
(table 9.4) ; sans bouclier, la parade de l'épée (+3). Tout se corrige avant d'appliquer.
**« Appliquer N à … »** porte le coup au perdant, par la porte des blessures ci-dessous.

![Sire Évrain à cheval contre un guerrier saxon à pied : un 20 sur 20 bat son 18 ; le Saxon subit les dégâts +4D6, armure seule](captures/jeu-pendragon-tour.jpg)

### Les actions de combat

Contre un adversaire, « Préparer » offre deux menus, **Action** et **Action adverse** (p. 137-143). Les
modificateurs s'appliquent seuls, et la carte du tour en tire les conséquences :

| Action | Au jet | Au tour de combat |
| :--- | :--- | :--- |
| **Attaquer** | — | la table 7.1 |
| **Attaquer à outrance** | l'adversaire armé gagne +5 | le vainqueur à outrance ajoute +2D6, ou +6D6 sur un critique ; personne n'a droit au bouclier ni à la parade ; il coche Téméraire |
| **Se défendre** | +10 | gagnant ou à égalité, ni dégât subi ni infligé |
| **Esquiver** (à pied) | contre le **Mouvement** de la fiche | gagné : aucun dégât, au sol arme en main (debout sur un critique) ; perdu : tous les dégâts, sans bouclier, au sol (arme lâchée sur un échec critique) |
| **Se désengager** | contre le Mouvement (celui de la monture à cheval) | gagné : désengagé, sans dégâts ; échec critique : au sol, 1D6 à cheval |
| **Désarmer** | — | gagné : l'arme adverse tombe, sans dégâts ; loin sur un critique |
| **Retenir ses coups** | — | le coup se règle : plat de la lame (moitié des dégâts) ou des dés en moins |
| **Charge montée** | rappel : plafonnée par l'arme (hors lance) et l'Équitation, +5 à la lance couchée — au modificateur | les dégâts de charge du destrier sont proposés, ou l'arme +1D6 ; lance brisée sur un succès partiel ou une égalité ; deux critiques : les chevaux se percutent ; échec critique : table 7.2 |

Une Attaque à outrance contre « Se défendre » : les deux s'annulent, le tour se résout normalement
(p. 138). Esquiver ou se désengager se lancent sans Attribut à choisir, et ne cochent aucune case ; la
valeur adverse d'un adversaire qui esquive est son Mouvement. Une égalité ne donne ni les +4D6 ni les
dés d'outrance.

### La rixe

Quatre actions de plus dans les mêmes menus (p. 144-147). Elles se lancent **avec la Rixe** de la
fiche, même si le jet a été ouvert depuis Épée — comme Esquiver passe au Mouvement — et cochent la case
de Rixe ; les modificateurs du meneur restent. La valeur adverse d'un adversaire en rixe est sa Rixe.

| Action | Au jet | Au tour de combat |
| :--- | :--- | :--- |
| **Attaquer à mains nues** | — | les dégâts de Rixe (un nombre fixe) ; « Gifle » en divise par deux ; +2D6 sur un critique, +4D6 avec une dague ou une arme de rixe choisie ; échec critique : il trébuche, −5 au tour suivant, sans épée lâchée |
| **Percuter** (à pied) | « Depuis » : combat rapproché −5, distance longue +5 ; « Au bouclier » +5 | les Dégâts du personnage (+4D6 sur un critique) jugent la chute — au-delà de la TAI, les deux tombent ; au-delà du double, la cible seule —, mais la blessure ne vaut que les dégâts de Rixe, armure retirée |
| **Saisir** | « À une main » −5 | gagné, une carte **Saisie** : choisir l'action de la table 7.3 |
| **Se libérer** | −10 à soi, +10 à qui tient | gagné, la carte lance contre la FOR de qui tient ; perdu, qui tient peut enchaîner une action de Saisie |

**La carte Saisie** (table 7.3, p. 146) lit sur la fiche de la cible la valeur que les dés doivent
**dépasser** — égale, il ne se passe rien — et lance les dés de dégâts du saisisseur (+2D6 sur un
critique), qui ne blessent pas :

| Action de Saisie | À dépasser | Prise maintenue |
| :--- | :--- | :--- |
| Désarmer | la compétence d'arme (son arme projetée au loin sur un critique) | oui |
| Maintenir au sol | la FOR | oui |
| Soulever | la TAI | oui |
| Saisir l'arme | la compétence d'arme + ½ FOR | non |
| Plaquer au sol | la DEX — 1D6 de chute pour un cavalier | oui |
| Jeter à terre | rien, sans jet — il faut l'avoir soulevé ; 1D6 de chute, 2D6 s'il était monté | non |

Au **double** de la valeur ou plus, « Appliquer N de Rixe, sans armure ». Les dégâts de chute se lancent
et s'appliquent **sans armure** (p. 194). La carte rappelle ce que la prise maintenue permet (une autre
action de Saisie sans test aux tours suivants) et le −10/+10 de la cible immobilisée ; **la prise n'est
pas retenue d'un tour à l'autre** : la cible déclare « Se libérer » au tour suivant. Une saisie à
égalité ne prend pas. Le test d'Équitation du cavalier qui en plaque un autre, les TAI « cinq fois »
pour maintenir et « 1,5 fois » pour soulever depuis la selle restent des rappels.

### Les chevaux

Trois cases de « Préparer » (p. 139-150) ; elles se cochent à chaque jet et ne sont pas retenues d'un
jet à l'autre :

- **À cheval** : la valeur de base d'une compétence d'arme ne dépasse pas l'**Équitation** — Épée 17
  avec Équitation 15 se lance à 15 —, les modificateurs s'ajoutant ensuite (p. 149) ; le titre du jet le
  dit (« Épée à cheval, plafonnée par l'Équitation »).
- **Adversaire à cheval** (avec un adversaire) : avec « À cheval », l'**avantage de hauteur** s'applique
  seul — un cavalier contre un piéton, +5 pour lui, −5 pour l'autre (p. 147). Rappels : on n'esquive ni
  ne percute à cheval ; une arme autre qu'une lance ne frappe pas un adversaire au sol ; à pied, une
  lance ou une hallebarde tenue à deux mains ignore la pénalité (au modificateur).
- **Contrôler sa monture** (une fois « À cheval » coché) : un test d'Équitation **sans opposition**,
  même ouvert depuis Épée, avec « Monture non entraînée » (−5) et « Points perdus par le cheval » (en
  pénalité). Le résultat dit ce que le tour permet : succès, une autre action ; critique, le cheval reste
  sous contrôle pour le combat ; échec, aucune autre action ; **échec critique, désarçonné** — la carte
  Chute contrôlée s'ouvre (p. 139, 181).

![« À cheval » sur le destrier, contre un adversaire à pied : Épée 17 plafonnée par l'Équitation 15, +5 de hauteur, −5 pour le piéton](captures/jeu-pendragon-preparation.jpg)

**Piétiner** s'ajoute aux menus d'action : il se lance avec l'Équitation, l'adversaire prend −5, et le
cavalier n'a pas son bonus de hauteur (p. 141). Gagné, le coup porte les **dégâts normaux du cheval**
(table 10.2), armure comprise. La fiche n'a qu'un champ « Destrier — Dommages », lu comme les dégâts de
charge : les dégâts normaux s'en déduisent — hobby 4D6 → 2D6, destriers 5D6 ou 6D6 → 3D6, cheval
féerique 7D6 → 4D6 — et se corrigent dans la carte.

**La Chute contrôlée** (table 7.4, p. 150-151) : quand un cavalier déclaré à cheval tombe — un coup
au-delà de sa TAI (après une DEX ratée) ou du double, ou l'échec critique de Contrôler —, la carte lance
son Équitation : critique, rien et il garde ses armes ; succès, rien mais ses armes tombent ; échec,
1D6 ; échec critique, 2D6. Les dégâts de chute s'appliquent **sans armure** (p. 194). Quand un coup
dépasse la TAI du cheval, la carte rappelle son test de DEX, et qu'un cheval tombé écrase son cavalier
d'une Chute contrôlée ratée (p. 150).

### Planter sa lance et Harponner

Deux actions de plus dans les menus, à pied (p. 141-142) :

- **Planter sa lance** se lance avec la **Lance** de la fiche, même ouvert depuis Épée ; « À deux mains »
  ajoute +2D6 aux dégâts mais ôte le bouclier si le planteur est touché. Elle ne vaut **que contre une
  Charge montée** : contre toute autre action, le tour la traite en attaque ordinaire et le dit. Gagnée,
  la carte du coup lance **les dégâts du chargeur, pas les siens** — la charge de sa monture par défaut,
  ou ses dégâts +1D6, ou ses dégâts —, +2D6 à deux mains, +4D6 sur un critique. « Vise » choisit le
  cavalier ou **sa monture** : l'armure du cheval se retire, ses points de vie (de la fiche, à corriger)
  disent s'il meurt, et le surplus passe au cavalier comme une blessure ordinaire, son armure retirée ;
  les pertes du cheval se reportent à la main.
- **Harponner** garde l'arme du jet (une arme à croc : vouge, épée longue tenue à l'envers, faux…).
  Gagné, aucun dégât : une carte **Harponnage** lance la FOR du harponneur ; réussie, la cible tombe et
  finit le tour au sol, avec **1D6 de chute sans armure** si elle était à cheval (« Adversaire à
  cheval ») — le 1D6 d'Harponner, pas la table 7.4.

### Le tir à distance et le zigzag

Deux tests **sans opposition** de plus à « Préparer » (p. 143, 151-153) :

- **Tir à distance**, avec la compétence du jet (Arc, Arbalète, Arme lancée…) et ses modificateurs :
  portée (moyenne −5, longue −10), bouclier d'une cible qui se sait visée (moyen −5, grand −10 : table
  9.4), couvert (−5, −10, −15), vent (−5, −10 ; sans effet sur une « Arme lancée »), « La cible zigzague »
  (−5 ou −10), « Cible immobile » (5 de moins à la pénalité de distance), « Surprise » (+5). **Volée** :
  deux tirs, chacun à la moitié de la compétence ; le second se lance sous le résultat. Réussi, la carte
  **Tir** : la cible choisie dans Combat-OS, l'arme de jet de la fiche, ses dégâts (+4D6 sur un
  critique) ; **ni bouclier ni parade**, l'armure seule (p. 152). « À cheval » sur la cible : « Qui est
  touché ? » lance 1D6 — de 1 à 4 le cheval (son armure naturelle, puis le bloc Destrier), sur 5 ou 6 le
  cavalier.
- **Se mouvoir en zigzag** : le Mouvement, « Sans armure » +5 ; la carte dit le malus du tireur (−10 sur
  un critique, −5 sur un succès) et le déplacement permis.

Les dégâts « Personnage –1D6, Maximum 5D6 » de la table des armes de jet (p. 166) se lisent désormais :
jusqu'au 02/12, le « –1D6 » et le « Maximum » étaient ignorés, et un arc faisait les dégâts pleins.

![Les réglages du tir : portée moyenne et grand bouclier de la cible, −15 à la compétence](captures/jeu-pendragon-tir.jpg)

### L'écurie et le cheval blessé

La carte d'un combattant de Pendragon, dans Combat-OS, porte un bloc **Écurie** (p. 180-189) : les cinq
chevaux de la fiche — le **destrier**, la **meilleure monture**, le **cheval de l'écuyer** et les **deux
autres chevaux** —, chacun avec son type (tables 10.2 à 10.4), entraîné au combat ou non, ses points de
vie restants, son état (fatigué, épuisé, mort) et son malus de pansage. Le destrier garde les
caractéristiques de sa ligne ; les autres se **déduisent de leur type** — « Roncin » vaut un roncin
normal, « Destrier » un destrier normal —, la meilleure monture gardant la CON et les PV saisis. Le
petit destrier a **FOR 10** dans la table 10.2 : la valeur du livre est gardée, et l'écurie la signale.

- **Monture du jour** : le bouton devant chaque cheval. Elle reste sur la fiche, et le combat monté la
  lit : son nom paraît à « À cheval » ; un cheval qui n'est pas de combat coche d'office « Monture non
  entraînée » (−5) à Contrôler sa monture, et Piétiner ou la charge le rappellent ; ses dégâts normaux et
  de charge, sa TAI et sa DEX servent au tour de combat ; le tir et la lance plantée la blessent.
- Pour le cheval choisi : **Type** (les tables 10.2 à 10.4 : la ligne du destrier se remplit ; un autre
  cheval reçoit son type et son mouvement), **Blesser**, **Premiers soins** (le soigneur ; Équitation 15
  ou plus, p. 187 ; guérison CON/5, le double sur un critique, 1D3 perdus sur un échec critique ; les
  points perdus comptent pour une seule blessure), **Pansage** (un test d'Équitation, table 10.6 : −5 ou
  −10 à **tous les tests d'Équitation** jusqu'au **Maréchal-ferrant**), **Épuisement** (le test de CON du
  cheval, table 10.1 : fatigué, épuisé à jamais, ou mort), **Semaine** (CON/5 rendus ; le repos efface
  la fatigue) et **Remettre à zéro**.
- À **5 points ou plus perdus dans un même round**, le journal rappelle ses blessures (majeure au moins
  sa CON, mort à zéro) et le test d'Équitation du tour suivant à −(points perdus) (p. 181) ;
  « Points perdus par le cheval » de Contrôler sa monture se remplit depuis la fiche, et un succès note
  le cheval **calmé** jusqu'à sa prochaine blessure.

Tout tient en champs simples de la fiche du cavalier, hors de la fiche HTML : `destrier_*` pour le
destrier, `ecurie_<cheval>_*` pour les autres, `ecurie_monture` pour la monture du jour.

![La carte de Sire Évrain dans Combat-OS : une blessure de 9, puis l'écurie — le destrier, monture du jour, a perdu 6 points ; Brunet, roncin, et le sommier de l'écuyer](captures/jeu-pendragon-combattant.jpg)

## La fiche et la santé

- **Fiche GM-OS** : quinze sections dans l'ordre de la fiche imprimée — chevalier, caractéristiques,
  caractéristiques dérivées et santé, blessures, armure, attaques, traits, passions, compétences et
  compétences de combat, chevaux et joutes, écuyer, Gloire passive, famille et domaine, historique.
  Les valeurs dérivées restent **saisies**, comme sur la fiche imprimée : Chute = TAI, points de vie =
  CON + TAI, Inconscience = points de vie / 4, Blessure majeure = CON, guérison = CON / 5, Mouvement =
  (FOR + DEX) / 2 + 5, dégâts = (FOR + TAI) / 6 (p. 33).
- **Suivi** : les **points de vie actuels** (maximum : le total), l'**Honneur** et la **Gloire**.
- **Chaque coup est une blessure** (p. 134, 189-197) : il s'inscrit dans la première des sept cases
  « Blessure » libres, et le journal dit la suite :
  - **Blessure mineure** : moins que la Blessure majeure ;
  - **Blessure majeure** (un coup au moins égal à la CON) : inconscient, **Affaibli** coché, un 1D6 sur
    la table 11.1 dit quelle caractéristique perd un point — « 2 : DEX −1 » — à reporter à la main ;
  - **Blessure mortelle** (au moins le total des points de vie) : Premiers soins dans l'heure ;
  - sous l'**Inconscience** : inconscient, Affaibli ; à **zéro** : mort imminente, à minuit.
  Un adversaire posé sur le plateau, sans fiche de campagne, encaisse de la même façon.
- **Sur la carte d'un combattant blessé ou Affaibli** :
  - **Premiers soins** sur la blessure choisie : le test du soigneur (−10 sur soi-même) ; la Vitesse
    de guérison, le double sur un critique, bornée à la blessure ; 1D3 perdus et Affaibli sur un
    échec critique ; la case s'efface quel que soit le résultat — une seule tentative (p. 199) ;
  - **Aggravation**, 1 à 3 points sans blessure, ajoutés à leur ligne (p. 192) ;
  - **Dimanche midi** : la Chirurgie d'un Affaibli (échec : 1D6 de détérioration ; échec critique :
    1D6 de plus ; critique : la Vitesse de guérison en plus), puis la guérison naturelle ; Affaibli se
    décoche après une Chirurgie réussie, la moitié des points de vie retrouvée (p. 190, 194, 198-199).
    Une Chirurgie réussie une semaine plus tôt n'est pas retenue : décocher Affaibli à la main.
- **Fiche HTML** `pendragon-fr`, intégrée au moteur de fiches (version 32 des gabarits) : une saisie
  dans GM-OS y passe après « Sauvegarder ». L'Héritier, deux cases « oui »/« non », devient un choix.
- **Portées** : mêlée, Courte (jusqu'à 30 m), Moyenne (31 à 100 m, −5), Longue (101 à 200 m, −10)
  (p. 137, 152).

![La fiche HTML de Sire Évrain, reliée : nom, Gloire, caractéristiques et points de vie repris de GM-OS](captures/jeu-pendragon-fiche.jpg)

## Les trois registres du chevalier (2.3.0)

Dans **Cockpit › Modules du jeu**, ouvrir **Phase d’hiver**, **Passions et afflictions** ou
**Honneur et faveurs**. Chaque module a son entrée et son pupitre. Leur parchemin, encre brune,
bleu héraldique, bordeaux, or et ornements reprennent l’identité Pendragon choisie par David.
Pendant une séance, accorder l’accès au personnage pour retrouver sa vue dans son Tablet Hub.

### Phase d’hiver (PDR-M1)

Choisir un chevalier, ouvrir l’année et indiquer son âge avant l’hiver. Les onze étapes suivent
le livre : Solo, Événements personnels, Expérience, Situation économique, Vieillissement,
Écuyer et entourage, Survie des chevaux, Formation, Gloire, Prestige, Famille.

Le registre conserve chaque dé annuel. Le joueur transmet ses choix dans son dossier ; le MJ
conduit les calculs, consigne les décisions et valide chaque étape. Expérience, entretien,
diminutions d’âge et décrépitude, progression de l’entourage, survie des montures, formation,
nouveaux paliers de prestige et résultats familiaux sont assistés. Les cours de passions se
comptent hors bonus de critique ; à 40, choisir la passion à diminuer avant une augmentation.

Les conséquences narratives, pauvreté et restauration des pertes, changements de l’entourage
ou de l’écurie, sage-femme et lutte d’une PJ lors d’une tragédie restent examinés par le MJ.
**Consigner une décision** permet de noter le passage et de proposer une valeur de fiche.
Le recalcul des caractéristiques dérivées est explicite, après examen des exceptions, et ne
guérit pas les points de vie actuels. Après les onze validations, soumettre le bilan puis
**Appliquer à la fiche** au poste MJ. Un hiver clôturé reste consultable.

![Phase d’hiver, vrais composants rendus hors ligne avec une chevalière fictive](captures/jeu-pendragon-hiver-hors-ligne.png)

### Passions et afflictions (PDR-M2)

Préciser le **jour de la fiction**, puis confirmer ce premier bilan sur la fiche. Une passion
ne s’invoque qu’une fois ce jour-là ; terminer l’Inspiration ne rend pas une seconde invocation.
Le module réutilise l’Inspiration native (+5, +10 Enflammé ou Adoration), liée à une compétence
ou un trait. Au panneau de jet, **Test de décision (sans invocation)** permet un test simple
sans consommer l’usage et sans créer d’Inspiration ; un conflit intérieur ne consomme rien non plus.

Un échec d’invocation ouvre un **nouveau test de Crise**. L’échec critique suit la table 4.2
(passion −1) ; une Crise supplémentaire exige une décision MJ explicite. Mélancolie, Malheur
et Folie gardent leurs durées fictionnelles, report après danger mortel et remèdes. Les malus
Mélancolie −5 et Malheur −2 se cumulent sur compétences et passions ; la Folie met le chevalier
hors jeu. Le MJ fait avancer les durées, dans leur unité, sans conversion de calendrier implicite.
Mettre de côté une écriture conserve le résultat et interdit une relance ; **Reprendre le résultat
conservé** prépare ses conséquences sur la fiche relue.

![Passions et durées fictionnelles, vue joueur rendue hors ligne](captures/jeu-pendragon-passions-hors-ligne.png)

### Honneur et faveurs (PDR-M3)

Inscrire une faveur avec ses deux parties, le service extraordinaire et la valeur acceptée.
Les remboursements partiels conservent le restant et l’historique. Refus ou décès éteint la dette.
Les repères £1 / 10 de Gloire ne convertissent pas automatiquement les ressources du personnage.

Les faits d’Honneur distinguent variations publiques, fautes secrètes et réparations. Le texte
des faits reste au MJ ; seule la valeur publique et le malus numérique nécessaire au test
atteignent la fiche. Une révélation prépare la perte publique correspondante. Le registre
conserve aussi serments, réparations et quatre phases d’accusation ; leurs issues sont décidées
dans la fiction et leurs conséquences d’Honneur proposées séparément.

![Honneur et faveurs, vue joueur sans faits privés, rendue hors ligne](captures/jeu-pendragon-honneur-hors-ligne.png)

Les préparations restent dans la sauvegarde privée de campagne et son export. Les écritures de
fiche exigent un reçu relu avant validation ; une reprise ne compte pas une seconde fois le gain.
Les trois images ci-dessus sont des **captures des composants hors ligne**, avec données fictives,
pas la preuve d’un parcours Electron ou d’un Hub physique. Import, redémarrage et aller-retour
`.gmos` par l’interface ont été essayés par David le 03/12.

## Les portées — pilote 2.5.0, 12/12/2026

*À réimporter avec « Remplacer » : `Export Dirvers/corriges/Pendragon-2.5.0.gmos-driver` (chantier « L’échelle des
cartes et les portées des pilotes », T21).* Ce jeu compte en **distance fixe**, en mètres : la carte convertit grâce à son échelle, et la règle, les cercles et le pupitre donnent la bande.
Source : p. 147–153 (distances de mêlée, portées des armes de jet).

| Bande | Jusqu’à | Modificateur |
| :--- | :--- | :--- |
| Mêlée (au-delà de deux mètres, les combattants sont désengagés) | 2 m | 0 |
| Courte (jusqu’à 30 m) | 30 m | 0 |
| Moyenne (31 à 100 m) | 100 m | −5 |
| Longue (101 à 200 m) | 200 m | −10 |
| Au-delà de 200 m : hors de portée des armes de jet | au-delà de 200 m | 0 |

Un modificateur de 0 suivi d’une règle dans le libellé (une difficulté, une compétence divisée…) : le
livre ne donne pas de nombre à ajouter au jet, le meneur applique la règle. Voir
[Les portées : comment chaque jeu compte](./53-Les-jeux-et-leurs-mecaniques.md#les-portées--comment-chaque-jeu-compte).

## Ce qui reste au meneur ou hors périmètre

- Le test de Survie de Monture est assisté dans PDR-M1 ; ses conséquences sont à examiner et reporter
  dans l’écurie. Tirer dans une mêlée (cible au hasard) et la
  cadence de tir (table 7.5) : au meneur.
- Une Obsession née d'un rejet public par l'être aimé, ou que le meneur décide : à inscrire à la main
  sur une ligne « Trait dirigé ». Les Crises liées à une autre circonstance se préparent explicitement
  dans PDR-M2 ; le module ne décide pas à la place du MJ qu’un événement en déclenche une.

*Captures prises le 03/12/2026 sur le pilote 2.2.0, par `e2e/capturesDesJeux.spec.ts` (Sire Évrain,
personnage fictif).*

## Écurie, famille et vie de cour (2.4.0)

La version 2.4.0 ajoute trois entrées à **Cockpit › Modules du jeu**, en conservant les trois
registres précédents et le même dessin Pendragon. Les préparations restent dans la campagne.
Le MJ accorde les accès du Tablet Hub ; les décisions sur fiche se confirment au poste.

### Écurie et combat monté (PDR-M4)

Choisir un chevalier pour lire ses cinq chevaux et sa monture du jour. **Préparer une décision
d’écurie** propose type, choix de monture, blessure nette, semaine, épuisement, pansage, maréchal,
premiers soins et contrôle du cheval de guerre blessé. Le **Bilan à examiner** montre les champs ;
**Appliquer à la fiche** confirme le changement. Ce sont les champs que lit Combat-OS.

Le type remplit le destrier ; pour les autres chevaux, les caractéristiques personnalisées
positives sont conservées. Les valeurs vides ou nulles de mouvement, et de CON/PV de la meilleure
monture, sont complétées d’après le type. Les dégâts saisis sont déjà réduits par l’armure.
Les premiers soins demandent une référence unique de blessure et sa perte restante ; une tentative
reste consommée même si le bilan est annulé. Le MJ vérifie l’Équitation du soigneur (15 ou plus).
Une semaine rend CON/5, efface la fatigue et conserve l’épuisement définitif. Les actions de
combat monté restent dans Combat-OS.

![Écurie des vrais composants, chevalière fictive, rendu hors ligne](captures/jeu-pendragon-ecurie-hors-ligne.png)

#### L'élevage (03/12/2026)

Dans le même pupitre (p. 184-187). Chaque carte de cheval dit sa **robe**, son **âge** et l'étape où il
en est — dressage léger à 3 ans, complet à 4, monte vers 5, combat vers 6, sommet vers 8, déclin vers 15,
retraite à 20 —, sa **personnalité** et ses **tours**. La **Gloire passive des robes** possédées s'affiche
— blanc 50, gris 25, alezan 15, palomino 5, une fois par couleur — et la Phase d'hiver la **propose** à
son « Décompte de Gloire ».

- **Élevage · ce qui fait un cheval** : tirer la personnalité (1D3 traits distincts de la table 10.5),
  noter la robe, l'âge, les tours appris (+25 % du prix chacun) ; l'écriture passe par le bilan, comme
  les autres décisions.
- **Naissance d'un poulain** : le livre ne donne aucune règle de naissance, le meneur la décide. Il
  choisit les parents (chevaux de la fiche ou poulains), le type et la robe ; le pupitre **refuse** un
  destrier dont un parent n'est pas un destrier, et un cheval à l'amble dont un parent ne va pas à
  l'amble (p. 184). Le poulain hérite de chaque trait d'un parent sur **1D6 de 1 à 3**, jets au journal.
- **Poulains et jeunes chevaux** : une liste du module, sans limite ; **Une année passe** les vieillit
  d'un an ; **Placer un poulain sur la fiche** prépare sa ligne (type, robe, âge, personnalité, état remis
  à zéro), et il ne quitte la liste qu'une fois le bilan appliqué. Le destrier n'accepte qu'un cheval
  de combat. Les poulains ne comptent dans la Gloire des robes qu'une fois sur la fiche.

Les champs `…_robe`, `…_age`, `…_personnalite`, `…_tours` s'ajoutent à ceux de l'état de chaque cheval
(`destrier_*`, `ecurie_<cheval>_*`), hors de la fiche HTML.

#### L'armure des chevaux (03/12/2026)

La décision **Armure du cheval (table 10.7)** du même pupitre choisit l'**armure portée** (vide : aucune) :
trois caparaçons décoratifs (0), le matelassage complet (1, FOR 30), le demi-gambison (2, FOR 32) et le
gambison complet (4, FOR 34). L'armure du cheval devient **son armure naturelle plus l'armure portée** :
la carte du pupitre la détaille (« Armure 5 + 4 (Gambison, complet) = 9 »), le bloc Écurie de Combat-OS
l'affiche, et le tir qui touche le cheval comme la lance plantée dans la monture la retirent.

Le livre se contredit : « les chevaux doivent avoir la FOR requise », mais la table 10.2 permet au
destrier normal (FOR 32) le gambison complet (FOR 34), et la table 10.7 le matelassage au petit destrier
(FOR 10, coquille). L'écurie **avertit sans refuser** (⚠, décision de David du 03/12) quand la FOR du
cheval est sous le minimum ou inconnue ; le meneur tranche. Champ `…_harnois`, hors de la fiche HTML.

### Famille et succession (PDR-M5)

Inscrire les membres, dates, particularités et fiches existantes. Relier parents/enfants, conjoints,
alliances et inimitiés ; filiation circulaire et dates impossibles sont refusées. Les événements
peuvent être publics ou privés ; les notes des membres et liens restent au MJ. Le joueur consulte
sa lignée et propose des précisions au meneur.

**Préparer la succession** choisit un membre vivant sans fiche et demande la Gloire historique
des parents chevaliers, à ses 14 ans ou au décès antérieur du parent. Le calcul retient le quart
du meilleur parent chevalier, arrondi, maximum 4 000 ; les Gloires ne s’ajoutent pas. **Doué** se
relance ; biens, armoiries et particularité demandent une décision du MJ.

Le bilan **Nouvelle fiche à examiner** crée, après confirmation au poste, une **nouvelle fiche
à compléter**, sous le joueur du prédécesseur. Les compétences du parent ne sont pas copiées ;
les champs commencent avec les valeurs du gabarit. La particularité familiale est inscrite,
son bonus de +3 reste à affecter pendant la création complète. L’ancienne fiche reste intacte.
Une interruption après création retrouve le reçu et le même héritier, sans doublon.

![Lignée et chronique familiale, vrais composants rendus hors ligne](captures/jeu-pendragon-famille-hors-ligne.png)

### Tournois et vie de cour (PDR-M6)

Trois ateliers : **Tournois et joutes**, **Festins**, **Vie de cour**. Un tournoi conserve sa taille,
sa période, ses conditions publiques et ses notes privées. Le MJ vérifie l’entrée et saisit les
adversaires adaptés à la période ; table 3.14 limitée à l’Enfant-Roi. Le trophée reste un objet,
sans paiement automatique en livres.

L’**épreuve abrégée** utilise Charge pour la joute ou une arme pour la mêlée. Le MJ indique la
plus basse Charge des PJ participants ; le modificateur du tournoi donne le NDT. Deux oppositions
distinctes déterminent Gloire et dégâts, avec dés conservés. Les boutons proposent séparément la
récompense et les pertes sur fiche, sans armure ; ces petites blessures cumulées n’ouvrent pas de
case de premiers soins ou de blessure majeure unique. Guérison naturelle seulement. Sous
l’Inconscience, Affaibli est proposé ; à zéro, le MJ examine la mort imminente. Après annulation
sans application, le résultat est reproposable sur la fiche relue, sans nouveaux dés.

La **joute détaillée** conserve chaque passe selon la table 3.17 : critiques, DEX/Équitation,
lances, points, incidents, disqualification. Choisir désarçonnement/trois lances, trois passes aux
points, ou désarçonnement immédiat. Chutes, collisions et blessures sont affichées et se traitent
dans Combat-OS ; les cas muets dans la table demandent un arbitrage MJ explicite. La Gloire du
vainqueur est le dixième de celle de l’adversaire, encore divisée par deux avec des lances
émoussées. Les duels mortels utilisent la charge de bataille existante.

![Lices et rencontre détaillée, vrais composants rendus hors ligne](captures/jeu-pendragon-cour-hors-ligne.png)

Au **festin**, préparer taille/tours et installer les chevaliers avant le premier tour. Le test
de Gloire choisit le siège ; le MJ examine les conséquences d’Honneur du placement. Vêtements
et bonus Mode déjà acquis déterminent l’Engouement initial. Chaque tour ajoute le bonus de siège
et borne l’Engouement par l’ATT. Inscrire les cartes physiques une par une : référence, modificateur,
symbole d’hôte. L’hôte impose de jouer sa carte et arrête le tirage ; la capacité ATT/Engouement/
notoriété limite les autres tirages. **Résoudre la dernière carte** conserve les tests et décisions,
applique les variations et double les pertes au-dessus du sel. Les cartes non jouées se remélangent,
la jouée est écartée jusqu’à épuisement du paquet. Sans carte : flirter, jouer, commérer ou ripaille ;
succès = expérience, critique = Gloire de l’ATT totale. Une activité ou carte par convive et tour.

Le congé teste Courtoisie, sauf départ forcé. Céder sa place teste Modeste, est interdit à Fier
célèbre/exalté et garde une seule tentative pour ce festin. **Clore** calcule la Gloire :
(ATT + Engouement gagné aux événements) × tours participés, base maximum 100. Vêtements et bonus
de siège sont exclus du gain d’événements. Un seul convive reçoit le bonus de taille : Engouement
gagné, puis Gloire totale ; l’égalité parfaite demande un choix MJ. L’exemple p. 44 contient une
erreur : la formule donne 82 avec ATT 11, gain 8, trois tours et bonus 25, contre 76 imprimés.

![Festin, vue du chevalier sur écran étroit, rendu hors ligne](captures/jeu-pendragon-festin-hors-ligne.png)

Moteurs, composants, hôte sur stockage fictif, ports natifs, reprise et archive testés ; 32 captures
hors ligne à quatre largeurs et deux rôles. Ces images ne prouvent pas un essai du Hub physique ou
de l’application de David. Parcours de réimport et essais humains :
[cahier de recette M4–M6](../../output/pendragon-m4-m6/LIRE-MOI.md).
