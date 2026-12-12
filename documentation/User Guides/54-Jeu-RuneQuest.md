# 🏺 Jeu — RuneQuest

> **Pilote décrit :** « RuneQuest », forgé par David, exporté le 2026-10-30, **fini le
> 2026-10-30**, version **2.3.0** — les coups localisés de Combat-OS ajoutés le même jour,
> affichage des PV de la cible corrigé le **2026-11-01** dans l'application ; **dégâts de
> l'attaque et rangs d'action selon l'action** le **2026-11-03** (RQ-A3, RQ-A4) ; **attributs
> calculés, magie, inspiration et expérience** le même jour (RQ-A5, RQ-A6) ; **combat
> spirituel** le **2026-12-04** (RQ-A7, pilote **2.4.0**) ; **frapper un esprit et le butin** le
> **2026-12-05** (RQ-A8, pilote **2.5.0**) ; **blessures qui durent** le **2026-12-05** dans
> l'application, sans changer le pilote (RQ-A9, registre § 317) ; **possession et exorcisme** le
> **2026-12-05** dans l'application, sans changer le pilote (RQ-A10, registre § 319) ; **la
> saison, entre les aventures** le **2026-12-05** (RQ-A11, pilote **2.6.0**, registre § 320, lot 1) ;
> **le Temps sacré** le **2026-12-06** dans l'application, sans changer le pilote (RQ-A12, lot 2) ;
> **les esprits du livre** le **2026-12-06** (RQ-A13, pilote **2.7.0**, registre § 325)
> (`Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver`, construit par
> `outils/runequest/finir_runequest.py`). Thème `runequest` et fiche de personnage
> HTML `runequest-fr` livrés le même jour, la fiche reliée champ par champ. Retour à [Les jeux et leurs mécaniques](./53-Les-jeux-et-leurs-mecaniques.md).

Un seul geste : le **test d'aptitude**, un D100 sous une compétence, une Rune, une Passion, la
Réputation ou une caractéristique. Le résultat se lit en **cinq niveaux**, calculés sur les
chances **modifiées** : réussite critique, réussite spéciale, réussite, échec, échec critique.
Autour de lui : le test de caractéristique, la table de résistance, l'augmentation, la nouvelle
tentative, l'opposition et la localisation du coup. Dans Combat-OS, les **coups localisés** :
l'armure de la zone, ses points de vie et ceux du total, et l'effet du livre. Depuis la
version 2.2.0, une attaque prépare ses **dégâts** — arme, bonus, dégâts spéciaux, parade ou
esquive — jusqu'au coup porté, et Combat-OS compose le **rang d'action** selon l'action déclarée.
Depuis la 2.3.0, les **attributs** se calculent depuis les caractéristiques, un **sort** se paie
selon le niveau du jet, l'**inspiration** tient toute la situation, et l'**expérience** se coche
puis se teste en fin de saison.

**Pilote 2.5.0 — 05/12/2026, réimporté avec « Remplacer » et essayé par David le jour même.** Même identifiant, même fiche :
rien n'est à ressaisir. Le bloc `combat.combatSpirituel` nomme en plus la **Magie spirituelle**
et sa **limite** (CHA), où s'écrit le sort qu'un esprit vaincu enseigne : voir
[frapper un esprit, et le butin](#frapper-un-esprit-et-le-butin--05122026).

**Pilote 2.4.0 — 04/12/2026, réimporté avec « Remplacer » et essayé par David le jour même.** Même identifiant, même fiche :
rien n'est à ressaisir. Le pilote ajoute le bloc `combat.combatSpirituel`, qui nomme les champs
lus par le [combat spirituel](#le-combat-spirituel--04122026) : Combat spirituel, POU, CHA,
points de magie, dégâts de combat spirituel, Danse spirituelle.

**Pilote 2.3.0 — 03/11/2026, réimporté avec « Remplacer » et essayé par David le jour même.** Même identifiant, même fiche de
320 champs : rien n'est à ressaisir. Le pilote nomme ce que lisent les attributs calculés
(`jet.runequest.derives`), la magie des deux cultes (`jet.runequest.magie`) et la progression
— Runes, paires opposées, Passions, modificateur de chaque section (`jet.runequest.progression`).

**Pilote 2.2.0 — 03/11/2026.** Le pilote nomme désormais les armes de la feuille (score,
nom, dégâts, RA, durabilité), le bonus aux dégâts et la CON (`jet.runequest`), et passe Combat-OS
en mode **rangs d'action** (`combat.rangsDAction`). Le lot de recette de `output/` reste en 2.1.0.

**Campagnes de recette révisées le 01/11/2026 :** le lot dans
`output/campagnes-tests/runequest/` embarque le pilote **2.1.0, 320 champs**, 21 PJ et
78 cas, dont douze **RQ-LOCAL** pour les coups localisés. Si le pilote installé est encore
2.0.0, importer d'abord le fichier `RuneQuest-2.1.0.gmos-driver` avec **Remplacer** : une
campagne Nexus conserve une dépendance déjà présente du même ID. Pour retrouver les états
préparés, remplacer uniquement le laboratoire voulu ; préserver une aventure déjà jouée.
Les maxima de zone et les dégâts reçus sont distincts : C07 bras 0/3, C08 tête −4/4.

> Règles relues contre le livre de base français (Deadcrows, 7e édition) **et son errata** le
> 2026-10-30 — pages imprimées 6-12, 45-63, 82, 137-161, 191-224, 227-238, 244-257, 275,
> 313-315, 381-388. Les dix-sept fiches du corpus `docs/systems/runequest/rules/` sont relues et
> corrigées d'après lui.

**Réimporter le pilote avec « Remplacer ».** Le pilote forgé ne rendait que réussite ou échec,
lançait une caractéristique sous sa valeur brute (FOR 13 = 13 %) et réussissait un 97 à 120 %.
La version 2.1.0 garde son identifiant, mais **sa fiche change entièrement** : les compétences du
livre au lieu des sept catégories, les compétences d'armes, les Runes une à une, l'Honneur et sept
Passions nommées, deux cultes, les sept localisations. Un personnage créé avec la fiche forgée garde ses anciennes valeurs, sans qu'elles
paraissent : il faut le ressaisir.

**Anciennes fiches — NP-C2, 03/11/2026.** Le meneur peut maintenant préparer une
[reprise avec aperçu et sauvegarde](./63-Fiche-de-personnage-HTML.md#reprendre-une-ancienne-fiche)
depuis le formulaire du PJ. Les anciennes clés restent présentes ; les correspondances se
choisissent explicitement, sans déduire une conversion de leurs noms. Les notes et la santé
ne sont pas remises à zéro. L'import d'une campagne conserve un pilote de même ID et signale
les différences ; pour changer ce pilote, importer son .gmos-driver avec **Remplacer**.
252 tests ciblés et six parcours Electron passent le 03/11 ; huit captures relues.
Validation globale de David : « ok tout est testé, commit et pousse ».


---

## Le test d'aptitude

![Le panneau de jet : Épée large 65 %](captures/jeu-runequest-jet.jpg)

- **Composer** : une **aptitude** dans un seul menu — les compétences par catégorie (Agilité,
  Communication, Connaissances, Magie, Manipulation, Perception, Discrétion), les armes sous leur
  nom, les Runes élémentaires, de Pouvoir et de Forme, les Passions sous leur objet, la
  Réputation, et les sept caractéristiques. Les dégâts et le rang d'action d'une arme ne s'y
  proposent pas : ils se lisent, ils ne se lancent pas.
- **Préparer** : la **situation**, en pourcentage ; l'**augmentation**, le niveau d'un test
  d'augmentation lancé d'abord (+50, +30, +20, −20, −50 %, p. 144-145) ; la **nouvelle
  tentative** après un échec (−25 %, p. 142) ; l'**aptitude adverse** d'une opposition.
- **Lancer** : un D100. Pas d'avantage ni de désavantage : RuneQuest règle tout en pourcentage.

![La préparation : Épée large 65 %, augmentée de +20, situation −10 — 75 %](captures/jeu-runequest-preparation.jpg)

La ligne sous les réglages dit le calcul et les **plages** du jet, comme la table du livre :

| Niveau | Quand (p. 142-143) |
| :--- | :--- |
| **Réussite critique** | jusqu'à 5 % des chances modifiées, arrondi au plus proche ; 01 au moins |
| **Réussite spéciale** | jusqu'à 20 % des chances modifiées, arrondi au plus proche ; 01 au moins |
| **Réussite** | jusqu'aux chances ; **01-05 réussit toujours** |
| **Échec** | au-dessus ; **96-00 échoue toujours**, même à 120 % |
| **Échec critique** | les 5 % supérieurs des chances d'échec, arrondis ; **00 toujours** |

À 56 %, un 02 est une réussite critique (01-03), un 11 une spéciale (01-11), un 57 un échec, un 99
ou un 00 un échec critique — l'exemple du livre. Au-delà de 95 %, la réussite reste plafonnée,
mais critique et spéciale continuent de s'élargir : 120 % critique sur 01-06.

## La caractéristique et la table de résistance

Retenir une **caractéristique** fait paraître un menu :

- **×5 à ×0,5** : le **test de caractéristique**, d'Action simple à Presque impossible (p. 141).
  CON 12 donne 60 %, et non 12 %.
- **Table de résistance** : la caractéristique retenue est **active** ; on saisit la
  **passive** — le POU de la cible d'un sort, la TAI d'un objet, la PUI d'un poison. Chances :
  50 % + 5 % par point d'écart (p. 145), 1-5 réussit et 96-00 échoue toujours (errata p. 147).

![La table de résistance : POU 15 contre 14 — 55 %](captures/jeu-runequest-resistance.jpg)

## Après le jet

![Après le lancer : le niveau, la localisation, l'augmentation et la nouvelle tentative](captures/jeu-runequest-suites.jpg)

- **Jet de l'adversaire** (quand une aptitude adverse est saisie) : on tape son D100, et
  **« Trancher »** dit qui l'emporte. Selon l'**errata** (p. 142, 144), le **meilleur niveau de
  réussite** gagne ; deux niveaux égaux font une **égalité** ; deux échecs, deux perdants.
  Au-delà de 100 %, l'excédent de la meilleure aptitude s'est retiré **aux deux camps** avant le
  jet, et critique et spéciale se lisent sur le score réduit (p. 144).
- **Localiser le coup (1D20)** : la table du livre, de la jambe droite (1-4) à la tête (19-20)
  (p. 146). Au meneur, une ligne de plus : la **cible** — par défaut celle du combattant
  dont c'est le tour — et les **PV maximum de la zone sur sa fiche**. Changer la cible
  actualise ces PV sans relancer le D20. Ce sont les maxima, pas les PV restants après
  blessures ; une valeur absente est indiquée comme inconnue. Puis viennent les **dégâts** et
  **« Porter le coup »**, qui passe par l'armure et la zone de la cible comme sur sa carte de
  combat (ci-dessous). Pas sur la tablette d'un joueur.
- **Augmenter le prochain jet** : ce jet était un test d'augmentation ; son niveau s'inscrit dans
  la préparation du jet suivant, **pour ce seul jet** (p. 144-145). Par une Rune ou une Passion,
  l'**inspiration** a ses propres suites en cas d'échec — tourment, désespoir, perte de 1D10 % —
  que la table applique (p. 229, 236).
- **Tenter à nouveau (−25 %)**, sur un échec, si la meneuse le permet (p. 142).

La localisation et l'issue d'une opposition vont au journal ; un coup porté s'écrit sur la fiche
de la cible. Sur la fiche du lanceur ne s'écrit que ce que la meneuse décide par un geste : le
sort payé, l'inspiration, la coche d'expérience (ci-dessous).

### Lancer un sort

![Un sort runique payé : deux points de Rune du culte d'Orlanth](captures/jeu-runequest-magie.jpg)

Un test sous le **POU** ouvre le bloc **Magie** en magie spirituelle, une **Rune** en magie
runique ; pour un autre jet (une compétence de sorcellerie), **« Ce jet lance un sort… »**
l'ouvre. On y saisit le type, le nom, le coût, le culte qui paie et les PM ajoutés ; le coût
suit le **niveau du jet**, comme le livre le dit :

| Magie | Réussite critique | Réussite | Échec | Échec critique |
| --- | --- | --- | --- | --- |
| Spirituelle (p. 254) | les PM du sort | les PM du sort | rien | rien |
| Runique (p. 314) | **aucun point de Rune** | les PR du culte | rien (1 PM si le sort était renforcé) | les PR |
| Sorcellerie | 1 PM | tous les PM | 1 PM | tous les PM |

**Payer le sort** débite la fiche et le dit au journal ; **Annuler le paiement** remet les
valeurs d'avant. Un sort runique se paie avec les points de Rune **de son culte**, jamais d'un
autre (p. 313) ; s'il n'en reste pas assez, le paiement est refusé. À 0 PM, l'aventurier sombre
dans l'inconscience (p. 54) : GM-OS le rappelle.

### L'inspiration

![La Haine (Empire lunar) inspire l'épée large : +30 % pour la situation](captures/jeu-runequest-inspiration.jpg)

Un test sous une **Rune** ou une **Passion** propose aussi le bloc **Inspiration** (p. 228-229,
236). Sur une réussite, on choisit l'aptitude inspirée : **+50 %** sur une critique, **+30 %**
sur une spéciale, **+20 %** sur une réussite, **jusqu'à la fin de la situation** — et non pour le
seul jet suivant, comme l'augmentation. Le bonus s'ajoute à chaque jet de cette aptitude, au
pupitre comme sur la tablette ; il ne se cumule pas avec une augmentation, la meilleure seule
compte. La source gagne un test d'expérience.

Les suites d'un échec se **proposent**, et s'appliquent par un geste :

- par une **Passion**, l'aventurier est **découragé** : −10 % à **tous** les tests tant que dure
  la situation ;
- par une **Rune** : −20 % aux tests qui font appel à **cette Rune**, jusqu'à une journée entière
  de méditation ;
- un **échec critique** fait lancer la perte de 1D10 % (la Rune opposée monte d'autant ; une
  Passion tombée à 0 se raye de la feuille) et la durée du **tourment** ou du **désespoir** sur
  1D10.

Une seule tentative par situation, même par une autre Rune ou Passion ; une Rune qui a inspiré ne
sert plus de la session. **Fin de la situation**, **Journée de méditation** et **Nouvelle
session** lèvent ces limites, dans la carte ci-dessous.

### Magie et progression

![Les ressources, l'inspiration en cours et les tests d'expérience de Vasana](captures/jeu-runequest-progression.jpg)

La carte **Magie et progression**, à côté du test :

- les **points de magie** et les **points de Rune** de chaque culte ;
- **Repos de 6 h** : le quart du POU, arrondi au plus proche (Vasana, POU 15, en regagne 4) ;
  **Journée entière** : les PM au maximum (p. 54) ;
- le **jour saint** : le culte, l'importance du jour, le statut (lu dans le rang du culte :
  initié, ou Chantre sacré, Prêtre runique, Seigneur runique) et la situation (+50 % dans un
  grand temple). **Test de Vénération** lance le D100, dépense les 2 PM de la cérémonie et rend
  les points de Rune de la table, plafonnés au maximum du culte (p. 315) ;
- l'**inspiration en cours** et les malus, avec **Fin de la situation**, **Journée de
  méditation** et **Nouvelle session** ;
- les **tests d'expérience** (p. 415) : une réussite propose **« Cocher l'expérience »** au jet,
  et la carte en coche d'autres. La **fin de saison** se lance dans la carte voisine, **La
  saison** (depuis le 05/12/2026, ci-dessous).

La Réputation ne progresse pas par l'expérience (p. 237) : elle ne se coche pas. Le dernier geste
sur les ressources s'**annule**.

### Les dégâts de l'attaque

![Une spéciale d'épée large parée par une arme de durabilité 12 : 17 dégâts, 5 passent vers une zone adjacente](captures/jeu-runequest-degats.jpg)

Quand l'aptitude lancée est le score d'une **arme de la feuille** (mêlée, distance ou bouclier),
un bloc **Dégâts** paraît sous le résultat :

- **Arme** : celle du jet, ou une autre arme renseignée ; ses dégâts sont lus sur la fiche.
- **Dégâts spéciaux** : proposés d'après le nom de l'arme et les tables du livre (p. 208-212) —
  une arme de taille et d'estoc (épée large, dague) choisit **empalement ou lacération avant le
  test** (p. 203) ; un nom inconnu se choisit.
- **Bonus aux dégâts** : entier en mêlée, **moitié** pour une arme lancée (javelot, hache de
  lancer, p. 212), **aucun** pour un arc ou une fronde. Si la fiche note les dégâts bonus compris
  (« 1D8+1+1D4 », comme les prétirés), le bonus n'est compté **qu'une fois**, et c'est dit.
- **Défense** : aucune, parade ou esquive, et son niveau. La case de la table du livre — attaques
  contre parades p. 199, esquives p. 201 — s'affiche en une phrase : dégâts normaux, spéciaux ou
  maximaux, armure retirée ou ignorée, excédent vers la zone touchée ou une zone **adjacente**,
  échecs critiques. Une parade demande la **durabilité de l'arme qui pare** : elle bloque jusque-là.

La formule suit le résultat (p. 200-204) :

| Résultat | Dégâts | Armure |
| :--- | :--- | :--- |
| Réussite | arme + bonus — épée large 1D8+1 + 1D4 | retirée |
| Spéciale, empalement ou lacération | dés **et** constante de l'arme doublés, bonus une fois — 2D8+2 + 1D4 | retirée |
| Spéciale, écrasement | arme + bonus + **maximum du bonus** — massue 2D8 + 1D4 + 4 | retirée |
| Critique | **maximum** des dégâts spéciaux + bonus lancé — épée large 18 + 1D4 | **ignorée** |

**Lancer les dégâts** écrit au journal le total, son détail et ce qui passe la parade. Au
meneur, la ligne **Porter le coup** se remplit : les dégâts qui passent, la **zone** (celle du
D20, modifiable pour une zone adjacente) et l'étiquette **armure retirée** ou **armure ignorée**.
Un coup critique traverse l'armure de la zone ; le plafond d'un membre (le double de ses PV)
tient toujours. Une **lacération** qui égale les PV de la zone appelle le test de (CON − dégâts)
×5 pour rester conscient, calculé sur la CON de la cible (p. 204). Un coup porté vide le champ :
il ne se porte pas deux fois.

Les **pertes de durabilité** des armes et les **tables d'échecs critiques** sont annoncées, pas
écrites sur les fiches (choix de David, 03/11).

## La fiche du personnage

![La fiche HTML de RuneQuest, remplie depuis GM-OS](captures/jeu-runequest-fiche.jpg)

La fiche fidèle au PDF de Deadcrows (`docs/fiches/RuneQuest/`, gabarit `runequest-fr`, quatre
pages, moteur de fiches **version 20**) s'ouvre dans l'onglet **Fiche du jeu**. Ses 735 clés sont
toutes décidées (`docs/systems/runequest/fiche/correspondance.json`) : **327 sont reliées** à la fiche
GM-OS — identité, caractéristiques, attributs, Runes, Passions, compétences, armes, cultes et
points de Rune, localisations, magie, matériel, richesse, notes —, les autres **restent sur la
fiche** : famille, ascendance, compagnon, propriétés, récoltes, états Mort et Inconscient, et les
coches d'expérience. Une saisie GM-OS ne part vers la fiche qu'après **Sauvegarder**.

La fiche GM-OS suit la même feuille (p. 52-63) :

- les **sept caractéristiques** et les **attributs** : points de vie maximum, points de magie
  (le POU), points de Rune, bonus aux dégâts, dégâts de combat spirituel, vitesse de guérison,
  ENC maximum, rangs d'action de DEX et de TAI, déplacement en DÉP (8, soit 24 m) ;
- les **sept modificateurs de catégorie** ;
- les **six Runes élémentaires** et les **cinq paires** de Pouvoir et de Forme — chaque paire
  totalise 100, 50/50 au départ ;
- l'**Honneur** et **sept Passions** avec leur nature et leur sujet (Haine — Empire lunar), et la
  **Réputation** ;
- **deux cultes**, leur rang et leurs points de Rune ;
- les **compétences du livre**, à leur valeur de base (p. 61) ; celles qui se précisent — Monte,
  Langue étrangère, Connaissance du culte, Artisanat, Vénération — se lancent sous le nom saisi ;
- les **compétences d'armes** de la feuille (Dague, Épée large, Arc composite, boucliers, armes
  naturelles et lignes libres) et **quatre armes de mêlée, trois à distance et le bouclier** en
  main, avec dégâts, rang d'action, ENC, durabilité, portée et cadence ;
- les **sept localisations**, points de vie, armure et **dégâts reçus** — ces derniers n'existent
  que dans GM-OS, la feuille n'a pas de case pour eux ;
- les jauges de **points de vie**, **de magie** et **de Rune**, plafonnées par les maximums.

Les dérivés se **proposent** depuis les caractéristiques (carte « Attributs calculés »,
ci-dessous) ; on peut toujours garder une valeur saisie. Les points de vie maximum, le
déplacement et le rang d'action d'une arme à distance n'ont pas de case sur la feuille : ils
vivent dans GM-OS.

### Les attributs calculés

![Les attributs de Vasana, calculés depuis ses caractéristiques](captures/jeu-runequest-attributs.jpg)

Dans l'onglet **Lancer un test**, la carte **Attributs calculés** reprend les tables du livre
(p. 54-59) : points de vie (CON modifiée par la TAI et le POU), points de vie des sept zones
selon les PV totaux, points de magie (le POU), bonus aux dégâts (FOR + TAI), dégâts de combat
spirituel (POU + CHA), vitesse de guérison (CON), ENC maximum (moyenne de FOR et CON, sans
dépasser la FOR), rangs d'action de DEX et de TAI, et les sept modificateurs de catégorie. Les
modificateurs d'armes que la feuille imprime à part prennent celui de **Manipulation** : le
livre y range toutes les armes (p. 59).

Chaque ligne dit la valeur de la fiche, celle des tables, le **détail** et la page ;
**Appliquer** l'écrit, **Appliquer tout** écrit toutes celles qui diffèrent. Il faut que les
sept caractéristiques soient saisies, et la fiche sauvegardée.

- Un maximum qui change **garde les blessures** : 12 PV dont 3 perdus, passés à 14, en laissent
  11. Les dégâts reçus par les zones ne bougent pas ; seuls leurs maxima changent.
- Les **compétences ne bougent pas** quand un modificateur de catégorie change : leur score mêle
  base, culture, occupation et expérience. L'écart est seulement annoncé.
- Le livre ne dit pas comment arrondir l'ENC quand la moyenne tombe sur une demie : GM-OS
  l'arrondit au plus proche, et le détail le dit.

## Le thème

Le thème `runequest` (papier calcaire clair, encre charbon, titres cinabre, cadre vert-de-gris) s'applique quand il est activé dans la
campagne ; matière, ornements et icônes demandent les **personnalités** allumées dans les
Paramètres. Accepté par le validateur sans erreur ni avertissement.

## Le combat

Combat-OS range les combattants par **rang d'action**, du plus bas au plus haut, selon l'action
que chacun déclare (ci-dessous). La santé suivie est celle des
**points de vie totaux**, plafonnés par la fiche. Les portées sont les catégories de poursuite du
livre, de Côte à côte à Hors de portée (p. 152-153), sans modificateur : celui d'une arme à
distance dépend de sa portée (p. 213).

### Les rangs d'action

![Le panneau des rangs d'action : déclarations, RA composé, ordre du round](captures/jeu-runequest-rangs-d-action.jpg)

Dans la colonne de Combat-OS, le panneau **Rangs d'action** remplace le tirage d'initiative. Pour
chaque combattant, le meneur déclare l'**action** (p. 192, phase 1) :

| Action | Rang d'action | Exemple du livre |
| :--- | :--- | :--- |
| Mêlée | le **RA de l'arme** noté sur la fiche, qui comprend déjà DEX, TAI et allonge | Vasana, épée large : 7 |
| Tir | le RA de l'arme à distance, la **DEX seule** | son arc composite : 3 |
| Magie spirituelle | RA de DEX + 1 par point de magie au-delà du premier ; **+5** pour passer d'une arme au sort | Démoralisation (2 PM) : 4 |
| Magie runique | RA 1, +1 par point de renforcement au-delà du premier | — |
| Sorcellerie | un round complet, puis le RA de DEX du round suivant, **+2 par PM supplémentaire** | Damastol, 7 PM : RA 5, deux rounds plus tard |

S'y ajoutent les délais du round : **+5** par arme ou sort à préparer (dégainer, recharger), **+1**
par tranche de 3 m de déplacement, la **surprise** (+3 à moins de 3 m, +1 de 4 à 9 m), et un
ajustement libre (p. 192-195, 386). Sans RA d'arme sur la fiche — un adversaire —, on le saisit ;
à défaut, DEX + TAI, sans l'allonge, et c'est dit.

**Ordonner le round** range le plateau du RA 1 au RA 12 ; à égalité, la **DEX la plus haute**
d'abord ; à DEX égale, les deux actions sont **simultanées**, sans dé (p. 192). L'ordre va au
journal.

**Au-delà de 12, rien ne s'exécute dans le round** (p. 194) : la ligne passe en rouge et le
combattant reste en fin de plateau. Le meneur décide : **Reporter** l'action au round suivant
(RA réduit de 12), ou **Renoncer**. Un sort se poursuit : **Poursuivre** le place où il agit —
37 RA font trois rounds complets et un effet au RA 1 du quatrième. **Round suivant** garde les
intentions et efface les délais.

### Un adversaire attaque depuis Combat-OS — 23/11/2026

Sur la carte d'un adversaire, **Attaquer** ouvre son test contre la cible de la carte, avec le score de sa
**première arme chiffrée** (mêlée, puis tir, puis bouclier, dans l'ordre de la feuille). Après le jet, les
suites sont celles d'un personnage : les dégâts de l'arme et la défense, « Localiser le coup (1D20) », puis
**« Porter le coup », ouvert sur la cible de la carte** — et non sur celle du combattant dont c'est le rang —
par l'armure et la zone. Sans arme chiffrée, rien n'est proposé : le meneur compose le jet.

### Les coups localisés

![La carte de Vasana : 8 au bras gauche, 2 d'armure — 6 retenus, le double en un seul coup : neutralisée, en état de choc ; 6 PV sur 12](captures/jeu-runequest-coups-localises.jpg)

Sous la santé de chaque combattant — PJ, PNJ ou adversaire fabriqué —, les **sept zones** avec
leurs points de vie restants et leur armure (PA). La teinte dit l'état : entamée, hors d'usage,
au double.

1. **Choisir la zone** : **D20** sur la table du livre, ou un clic sur la zone.
2. **Saisir les dégâts** du jet, armure **non** retirée, puis **Encaisser**.

GM-OS fait le reste, d'après le livre (p. 146-148) :

- **l'armure** de la zone se retire ;
- **un membre** (bras, jambe) ne prend jamais plus du **double** de ses points de vie en un
  coup : l'excédent est perdu, total compris — un bras à 2 points touché pour 5 n'en perd que 4 ;
- la **zone** et le **total** perdent ce qui reste, la carte et la jauge suivent ;
- **l'effet** se dit, au message et au journal :

| La zone a perdu… | Membre | Tête, poitrine, abdomen |
| :--- | :--- | :--- |
| ses points de vie | hors d'usage : la jambe fait tomber, le bras lâche ce qu'il tient | abdomen : les jambes ; poitrine : ni agir ni se soigner ; tête : inconscient — tous mortels sans soin |
| le double | **en un seul coup** : neutralisé, en état de choc | **coups cumulés** : inconscient, −1 PV par round |
| le triple, **en un seul coup** | tranché, hors combat | mort sur le coup |

Au total, **1 ou 2 points** : inconscient ; **0 ou moins** : mort à la fin du round, sauf soin
(p. 146-147) — la carte l'écrit en rouge.

**Soigner** rend des points à la zone choisie **et** au total, jamais plus que la zone n'a perdu.

Les boutons **Dégâts** et **Soins** du panneau de santé restent ceux du **total seul** : un
poison, une chute, une hémorragie ne visent pas de zone (« sauf cas particuliers », p. 146).

### Les blessures qui durent — 05/12/2026

![La carte du broo, touché de 4 à l'abdomen au round 2 : au sol, et une hémorragie de l'abdomen — il meurt dans 47 rounds sans soin, au round 5](captures/jeu-runequest-blessures.jpg)

Un coup localisé porté **pendant le combat** ne s'arrête plus à l'effet dit sur le moment : sous
les zones, la section **Blessures qui durent** suit ce qui dure (p. 146-150). Un round dure
12 secondes : cinq minutes font 25 rounds, dix minutes 50 (p. 137).

| Ce que la carte montre | Quand | Ce qui se passe |
| :--- | :--- | :--- |
| **Hémorragie** et son décompte | abdomen ou poitrine hors d'usage (50 rounds), tête hors d'usage (25 rounds) | le décompte baisse d'un à chaque round ; à zéro, la mort s'annonce |
| la même ligne, **au double** | tête, poitrine ou abdomen au double | en plus, **1 PV** quitte le total à chaque round, sur la fiche, avec sa ligne au journal (p. 148) |
| **Au sol** | une jambe ou l'abdomen hors d'usage | voir le jet, ci-dessous |
| **Inconscient**, **Ne peut agir**, **Neutralisé**, **Hors combat** | total à 1 ou 2, tête hors d'usage, poitrine hors d'usage, membre au double ou au triple **en un seul coup** | chaque état dit sa raison et sa page ; aux **rangs d'action**, le combattant « n'agit pas » |

- **Le round** compte qu'il passe par « Round suivant » des rangs d'action ou par le tour
  suivant de Combat-OS ; revenir en arrière ne rend rien, et un second coup à la même zone ne
  relance pas un second décompte.
- **Hémorragie arrêtée** : des Premiers soins réussis (un round) ou un soin magique, dits à la
  table. Le décompte et la perte de PV de cette zone s'arrêtent, le journal note le round
  (p. 148-149). Un soin de zone qui la ramène sous ses PV l'arrête aussi.
- **La mort s'annonce, le meneur la confirme** : délai écoulé, ou total à 0 ou moins à la fin
  du round (p. 146-147) — un bandeau rouge sur la carte, avec **Mort** (le statut 💀, consigné)
  et **Écarter** (un soin est arrivé à temps). GM-OS ne pose jamais la mort seul.
- **À la fin du combat**, chaque hémorragie encore en cours s'écrit au journal, avec les rounds
  qui restaient ; la suite se joue à la table. Un combat garé avec sa scène garde ses blessures.
- **Hors combat**, un coup localisé n'ouvre pas de décompte : aucun round ne passe.

![Le jet du broo au sol : lance courte 50 %, puis ÷ 2 au sol — 25 %](captures/jeu-runequest-au-sol.jpg)

**Le jet au sol** (p. 147). Au jet d'attaque d'un combattant au sol, la ligne **Au sol** divise
ses chances **modifiées** par deux, après la situation, l'augmentation et l'inspiration, avant
l'opposition au-delà de 100 %. Une aptitude d'arme sert aussi à parer : la case **Parade (pas de
÷ 2)** retire la division. Quand la cible de sa carte est au sol, la ligne **Cible au sol** ajoute
**+40 %** à qui l'attaque. Le jet d'un adversaire le sait depuis sa carte (**Fiche** ou
**Attaquer**) ; celui d'un personnage, lancé depuis sa fiche, le sait aussi **tant qu'il est au
plateau de Combat-OS** — lui au sol d'après sa fiche, sa cible d'après sa carte.

![Le jet de Vasana depuis sa fiche, sa carte visant le broo au sol : épée large 65 % + 30 d'inspiration + 40 cible au sol — 135 %](captures/jeu-runequest-cible-au-sol.jpg)

### Le combat spirituel — 04/12/2026

![Le panneau du combat spirituel : l'Ombre du tumulus contre Vasana, résolue au RA 12 — Vasana l'emporte d'une spéciale, l'ombre perd deux fois 1D6+3 PM sur ses 20](captures/jeu-runequest-combat-spirituel.jpg)

Sous le bloc d'initiative de Combat-OS, le panneau **Combat spirituel** tient les combats entre
un esprit et un combattant, **chaque round au RA 12** (p. 368).

1. **Faire paraître un esprit** : nom, POU, CHA, Combat spirituel. Le champ propose POU×5, la
   règle des éditions précédentes : la 7e édition renvoie au *Bestiaire* (p. 366). Le bouton
   **Esprit ordinaire** tire POU 3D6+6 et CHA 3D6 (p. 365). Depuis le pilote 2.7.0, le menu
   **Esprit du livre** remplit ces champs depuis le *Bestiaire de Glorantha* (voir
   [plus bas](#les-esprits-du-livre--06122026)). L'esprit entre au plateau sans points de vie ni
   zones, avec des PM égaux à son POU. **Contre** l'engage aussitôt.
2. **Engager** : un esprit déjà au plateau contre une cible, PJ, PNJ de la Galerie ou autre
   esprit. Plusieurs esprits peuvent viser la même cible : chacun fait sa paire, et la cible
   un test par esprit (p. 366, 368).
3. Dans chaque paire, deux colonnes : l'**esprit** en lapis, l'**incarné** en jade. Chacune montre
   le Combat spirituel, les PM et leur jauge, les dégâts (le détail en infobulle) et l'**armure
   spirituelle**, à saisir. Le **statut chamanique** de l'incarné (assistant +1, chaman +3)
   s'ajoute aux dégâts lus sur sa fiche.
4. **Chaque D100** se saisit (« 00 » vaut 100), se lance au bouton, ou reste vide : GM-OS le
   lance. **Résoudre au RA 12** : une seule fois par round.

GM-OS applique le livre (p. 142 avec l'errata, p. 368-370) :

- l'opposition : le **meilleur niveau** l'emporte ; à même niveau, égalité, et deux critiques
  frappent chacun l'autre ;
- les **dégâts** retirent des PM sur la fiche du perdant, moins l'armure spirituelle ; une
  **spéciale** les double, une **critique** lance deux fois la formule et traverse l'armure ;
- sur une spéciale ou une critique, un incarné perd **1 PV par D6 lancé**, sur une zone tirée au
  D20, son armure physique ignorée ;
- les **échecs critiques** se tirent sur la table de la p. 370. Les PM perdus, les PV, les
  dégâts infligés à soi-même, la compétence **réduite de moitié** pendant deux rounds (en ocre)
  et la fin du combat s'appliquent ; le reste se dit ;
- **à 0 PM**, la paire se ferme : un bandeau mûre dit ce qu'il advient, jusqu'à **Compris** ;
- la **ligne d'issue** dit les deux jets, les dégâts et leur détail ; le journal la garde.

Pour sortir du combat : **Danse spirituelle** de la cible (un test réussi la désengage, sans
opposition ce round), ou **Désengagement annoncé** puis l'opposition gagnée (p. 370). Un esprit
qui s'en va de lui-même : **Fermer la paire**. **Clore le combat spirituel** vide toutes les
paires. Le joueur voit ses PM sur sa fiche : rien ne s'affiche sur les tablettes.

La règle est aussi au corpus de l'Oracle : `docs/systems/runequest/rules/combat-spirituel.md`.

### Les esprits du livre — 06/12/2026

![Faire paraître un esprit : le Wyter d'un clan choisi dans « Esprit du livre », ses aptitudes et sa page sous le menu, la compétence déduite en ocre ; « Tirer les dés » a donné POU 6D6+6 = 30 et CHA 4D6 = 16, la compétence propose 150 = POU×5](captures/jeu-runequest-esprits-du-livre.jpg)

Livrés avec le pilote **2.7.0** (RQ-A13, registre § 325). Le pilote porte les **douze esprits
désincarnés** du *Bestiaire de Glorantha* (« Les esprits », p. 164-187) et la table **Créer un
esprit** (p. 165). Dans **Faire paraître un esprit** :

1. **Esprit du livre** : choisir, par exemple, « Fantôme (p. 182) ». Le formulaire se remplit
   aux **moyennes du livre** : nom, POU 14, CHA 10, Combat spirituel 70 %, et les sorts quand le
   livre les donne (nymphe, Kogui, espèce de l'esprit animal). Sous le menu, la page, l'INT et
   les **aptitudes**, en texte : GM-OS **n'en joue aucune** (infection, soins, change-forme,
   points de Rune…).
2. **Un second menu** pour les esprits à variantes : la **taille** de la communauté du wyter
   (sept lignes, p. 185), la **phase de la lune** de Celle qui frappe de loin (POU 46, 31, 24
   ou 15), l'**espèce** et la **puissance** de l'esprit animal, la **puissance** de l'esprit
   végétal. La table de la p. 165 propose « au hasard (D100) ».
3. **Tirer les dés** lance les formules du POU et du CHA. Une ligne laissée au hasard se tire
   d'abord au D100. La ligne sous le bouton dit les dés (« D100 = 42 → … ; POU 3D6+6 = 18 »).
4. Tout se corrige encore à la main, puis **Paraître** : l'esprit est le même combattant
   qu'avant, PM = POU et dégâts de la table POU + CHA.

Ce que le livre ne donne pas se déduit **et se dit en ocre** : le CHA des esprits de maladie et
de soins (3D6, table de la p. 165), la compétence du wyter et des esprits « à bornes » (POU × 5 %,
« en cas de doute », p. 165) ; dans ce cas, le champ reste vide et propose POU×5. Deux écarts du
livre sont écrits dans les aptitudes : l'esprit de la nature imprime « PM 10–11 » pour un POU de
16 (ici PM = POU) ; la fille-serpent, une moyenne de CHA « 16–17 » pour 3D6+8.

Hors champ : les esprits incarnés (élémentaires, démons…), le spectre et l'âme tourbillonnante,
qui ont des PV. Un pilote sans liste (avant 2.7.0) montre le formulaire d'avant, sans menu. La
Forge contrôle la liste (identifiant, nom, page, formules, moyennes, plages du D100) et dit
chaque faute sans la réparer.

### Frapper un esprit, et le butin — 05/12/2026

![Sous le jet de l'épée large de Vasana, le bloc « Frapper l'esprit » : le Fantôme (Combat spirituel 40 %) rate son opposition, 1D8+1 sans bonus lui retire ses 7 PM, il est vaincu par Vasana](captures/jeu-runequest-frapper-un-esprit.jpg)

Un esprit engagé en combat spirituel se frappe aussi avec une **arme enchantée** ou un **sort**
(p. 369-370), au **rang d'action de l'attaquant**, pas au RA 12 (p. 368). Sous le jet d'arme ou
de sort, le bloc **Frapper l'esprit** paraît chez le meneur dès qu'un esprit est au plateau :

1. **Esprit** (avec son Combat spirituel et ses PM), **Nature** de l'attaque et **Par** (qui
   frappe ; le combattant du tour, par défaut). La règle de la nature s'affiche dessous :
   - **arme enchantée** : ses dégâts normaux, **sans le bonus de FOR+TAI** ; une spéciale ou un
     critique comptent, toujours sans bonus ;
   - **sort qui augmente les dégâts** (Arme de vérité) : **son seul bonus** ;
   - **sort offensif** (Disruption, Éclair) : ses dégâts ; il n'est **pas opposé** ;
   - **Vivelame, Lame de feu, métal non enchanté** : rien. La meneuse déclare si l'arme est
     enchantée : la fiche ne le dit pas.
2. **L'opposition** à l'arme et au sort qui augmente : le Combat spirituel de l'esprit, son
   **D100** saisi ou lancé. S'il l'emporte, il n'est pas touché. Ni parade ni esquive.
3. **Lancer les dégâts**, puis **PM retirés** (modifiable) et **Frapper l'esprit** : les PM
   s'ôtent sur sa fiche de plateau, le journal le garde. L'armure spirituelle ne compte pas.
4. **À 0 PM**, l'esprit bat en retraite : ses paires se ferment, le bandeau mûre nomme son
   vainqueur.

**Porter le coup** ne propose plus les esprits : ils n'ont pas de localisation.

![Le panneau du combat spirituel, section « Butin » : le Fantôme vaincu par Vasana, Soins 2 choisi, Vasana élève, sa Magie spirituelle et sa limite rappelées, et le Soins 1 qu'elle connaît déjà](captures/jeu-runequest-butin.jpg)

**Le butin** (p. 368) : « un aventurier ayant vaincu un esprit peut s'emparer de l'un des sorts
de magie spirituelle de celui-ci ». **Faire paraître un esprit** reçoit ses **Sorts** (séparés
par des virgules). Vaincu, l'esprit passe dans la section **Butin — esprits vaincus** du panneau :

- un **choix par sort** ; l'**Élève**, parmi les incarnés, est le vainqueur par défaut ;
- la Magie spirituelle de l'élève et sa **limite (CHA)**, **rappelées** : la fiche range ses
  sorts en texte libre, GM-OS ne les compte pas ; un sort **déjà connu** est signalé en ocre ;
- **Apprendre le sort** ajoute une ligne à la Magie spirituelle de l'élève (« Soins 2 (appris de
  Fantôme) »), sans rien effacer ; un sort variable garde ses points.

**Un seul sort par esprit vaincu** : la carte se grise. **Clore le combat spirituel** vide la
section.

### La possession et l'exorcisme — 05/12/2026

Livré le 05/12/2026 dans l'application, sans changer le pilote 2.5.0 (RQ-A10, registre § 319,
[spécification](../Planning/2026-12-05-runequest-possession-et-exorcisme.md)) ; **essayé par David
le jour même**.

![Le panneau du combat spirituel : l'Ombre du tumulus fait une critique, Vasana tombe à 0 PM ; dans la section « Vulnérable à la possession », sa carte propose Possession dominante, Possession secrète et Inconscient](captures/jeu-runequest-vulnerable.jpg)

**À 0 PM face à un esprit** (p. 368), un personnage incarné devient vulnérable à la possession.
La paire se ferme, et le panneau ouvre la section **Vulnérable à la possession**, avec une carte
par personnage. Rien n'est posé avant le choix de la meneuse :

- **Possession dominante** (p. 370) : l'identité de l'hôte est enfermée ; il ne guérit pas et
  ne récupère pas de PM ; le possesseur n'a que les **chances de base** — la meneuse les dit, la
  fiche n'est pas recalculée ;
- **Possession secrète** : l'esprit partage le corps sans l'influencer (esprits de maladie,
  émissaires, esprits de Passion, hantises) ;
- **Inconscient** : le statut 💤, sans durée ; la meneuse le retire quand le personnage a
  récupéré 1 PM.

La possession s'écrit sur la **fiche** de l'hôte : elle survit à la fin du combat, au
redémarrage, à l'export et à la sauvegarde. L'esprit **quitte le plateau**, avec ses PM, sa
compétence et ses sorts gardés pour l'exorcisme.

![La carte de combat de Vasana : sous les blessures, le bandeau « Possession dominante — Ombre du tumulus », ce que cela fait et les 10 PM gardés, puis « Qui affronte le possesseur ? » et Exorciser](captures/jeu-runequest-possession.jpg)

Sur la **carte de combat** de l'hôte, sous les blessures, le bandeau dit qui possède, ce que
cela fait et les PM gardés. **Exorciser** (p. 358) demande qui affronte le possesseur : tout
combattant du plateau sauf l'hôte — un chaman, incarné ou désincarné, ou un esprit adéquat ; la
Seconde vue se rappelle, GM-OS ne la vérifie pas. L'esprit **reparaît** avec ses PM gardés,
engagé contre l'exorciste, et le combat spirituel se joue comme d'habitude. Un seul exorcisme à
la fois par possédé.

![La même carte pendant l'exorcisme : « Exorcisme en cours : Vishi affronte Ombre du tumulus au combat spirituel. »](captures/jeu-runequest-exorcisme.jpg)

- L'esprit tombe à **0 PM** — au combat spirituel, ou frappé par une arme ou un sort :
  **exorcisme réussi**, il est renvoyé dans le monde des Esprits (p. 371), la possession
  s'efface de la fiche, **sans sort à apprendre**.
- La paire se défait autrement — l'exorciste tombe, se désengage, « Fermer la paire »,
  « Clore le combat spirituel » : **exorcisme manqué**, l'esprit **rentre** dans le corps avec
  les PM qu'il lui reste.

Le journal garde chaque geste.

![La carte « Magie et progression » de Vasana : le bandeau en tête, Repos de 6 h et Journée entière grisés, la raison en italique](captures/jeu-runequest-possession-fiche.jpg)

Sur la **fiche**, la carte **Magie et progression** porte le même bandeau. Pour une possession
**dominante**, **Repos de 6 h** et **Journée entière** sont grisés, avec la raison (p. 370) ; la
secrète ne bloque rien.

### La saison, entre les aventures — 05/12/2026

Livrée le 05/12/2026 avec le pilote **2.6.0** (RQ-A11, registre § 320, lot 1,
[spécification](../Planning/2026-12-05-runequest-la-saison.md)), sur le dessin choisi par David ;
réimportée et **essayée par David le 05/12**. Livre : « Entre les
aventures », p. 415-418.

![La carte « La saison » de Vasana : l'entraînement d'Esquive en cours, 30 L payés ; les coches de la saison — la Haine de l'aventure, Marchandage entre les aventures, le test de gain de POU à 30 %](captures/jeu-runequest-saison.jpg)

La carte **La saison**, sur la fiche, sous « Magie et progression » :

- **Activité de la saison** — une par saison : **Entraînement** (une compétence ou une Rune,
  1D6−1 ou +2 %, sans test), **Recherche** (un test d'expérience, puis 1D6−2 ou +1 % ; elle
  peut faire perdre 1 %), **Caractéristique** (FOR, CON, DEX ou CHA, deux saisons ;
  entraînement 1D3−1 pour 500 L, ou étude : (21 − valeur) × 5, puis 1D3−1 ou +1) ou **POU au
  temple** (500 L, le test de gain de POU à la fin de la saison). Au-dessus de 75 %, une
  aptitude ne s'entraîne ni ne s'étudie ; une Passion jamais ; INT et TAI par la magie seule.
- **Le coût** d'un entraînement se lit dans la table de la p. 417, selon le score et la
  catégorie — commune, professionnelle, rare —, à **moitié prix** pour une compétence de culte ;
  il se corrige (0 pour un service). **Commencer** le retire des **lunars** de la fiche, ou
  refuse en disant la somme qui manque. **Abandonner** ne le rend pas ; « Annuler » le dernier
  geste, si.
- **Coches de la saison** : celles de l'aventure, celles **entre les aventures** (quatre
  compétences d'occupation ou de culte au plus, marquées), le **test de gain de POU** (gagné en
  combat spirituel, par une opposition POU contre POU, un sort, la Vénération : la meneuse le
  coche), et « **Absent plus d'une demi-saison** », qui retire et ferme les coches entre les
  aventures. Chaque ligne annonce avant le lancer le **dé** ou le **gain fixe**.

![La fin de saison : la Haine rate, Marchandage réussit (+4 % → 9 %), le POU rate (51 contre 30 %), l'entraînement d'Esquive donne +3 % → 25 %, écrit](captures/jeu-runequest-fin-de-saison.jpg)

**Lancer la fin de saison** lance tout ensemble. Chaque ligne dit son jet, ce contre quoi il se
mesure, son issue et son gain ; **rien ne s'écrit sans « Confirmer »**, et le gain se calcule
sur la fiche du moment. Un POU ou une caractéristique qui change : la carte **Attributs
calculés** montre ce qu'il faut recalculer. **Saison suivante** efface les coches, clôt
l'activité, ou fait passer une caractéristique à sa seconde saison. Chaque geste va au journal.

GM-OS compte **21** pour toutes les espèces (un humain) et ne reconnaît pas une compétence
d'occupation ou de culte : la meneuse choisit. Avec un pilote 2.5.0, la carte marche, mais le
coût se retire à la main.

### Le Temps sacré — 06/12/2026

Livré le 06/12/2026 dans l'application (RQ-A12, registre § 320, lot 2,
[spécification](../Planning/2026-12-05-runequest-la-saison.md)), sur le dessin B choisi par
David ; il lit les champs de la saison du pilote **2.6.0**, rien à réimporter. Livre : « Entre les
aventures », p. 420-427 ; corpus `docs/systems/runequest/rules/temps-sacre.md`. **Pas encore
essayé par David à la table.**

Le Temps sacré clôt l'année de **toute la campagne**, au poste du meneur. Au cockpit, sur la
carte de la campagne, le bouton **Temps sacré** ; il n'apparaît que si le pilote déclare la
saison. La première fois, on choisit l'année, les **augures** de l'année (choisis ou tirés), les
récoltes de l'an passé et les aventuriers (les PJ seuls).

![Le Temps sacré de l'an 1625 : les sept phases en colonne, la Vénération de Vasana lancée — 51 contre 70 %, tous ses PR, 2 PM ; le test de gain de POU raté ; les cinq dés corrigeables, « Confirmer » et « Ignorer »](captures/jeu-runequest-temps-sacre.jpg)

Les sept phases s'affichent **en colonne**, dans l'ordre du livre, avec le résumé de chaque phase
faite ; la phase en cours est à droite. Une phase ne s'ouvre que lorsque chaque ligne de la
précédente est **confirmée** ou **ignorée**. **Lancer** (ou **Lancer pour tous**) tire les dés
et montre le résultat ; les dés restent **corrigeables** jusqu'à « Confirmer », pour un jet fait
à la table. **Seul « Confirmer » écrit la fiche**, et **Annuler le dernier geste** la rend.

1. **Vénération** — pour chaque culte de la fiche, le test de Vénération : tous les PR, ou 2D6
   (plafonnés), et 2 PM pour la cérémonie. Pour un initié et au-dessus, **un** test de gain de
   POU, qui vaut aussi la coche de POU de la saison (elle s'efface). Le point gratuit de magie
   spirituelle d'un Chantre, d'un Prêtre ou d'un Seigneur runique est annoncé.
2. **Quête héroïque** — un modificateur des récoltes et une note, ou « Pas de quête ».
3. **Récoltes** — les augures de l'an passé, les **raids** cochés, les récoltes précédentes et la
   quête s'additionnent ; un D100 donne le bilan et le modificateur des revenus.

![Les revenus de Vasana, guerrière : Bataille 51 contre 50 %, un échec, 30 L ; libre 60 L ; les lunars passent de 115 à 85](captures/jeu-runequest-temps-sacre-revenus.jpg)

4. **Revenus** — deux lignes par aventurier. L'**occupation** est lue sur la fiche et rapprochée
   des dix-sept de la p. 423, puis viennent la compétence (avec son score) et le revenu de base
   (celui de la fiche, sinon la table). Selon l'occupation : les carucates ou ateliers (un test
   chacun), le stock du marchand. Ensuite l'**absence** (−20 % par période de trois semaines au-delà
   de trois), la **dîme** (vide : 20 % pour un fermier, rien sinon), le **niveau de vie** et « au
   service d'un maître » pour le guerrier et le conducteur de char. « Confirmer » écrit les
   lunars, le niveau de vie et la rançon ; un indigent teste sa CON. Une dette qui dépasse les
   lunars reste au bilan.
5. **Vieillissement** — un an de plus (l'âge de la fiche, ou saisi) ; à 40 ans, l'année
   ajoutée, les dés de la p. 425. « Confirmer » écrit l'âge et les caractéristiques ; une
   caractéristique à 0 est annoncée, la meneuse décide.
6. **Famille** — le mariage s'il est demandé (CHA×5 ou Coutumes), les naissances (décochez
   « naissances » pour un célibataire qui veut le rester), la mortalité infantile de chaque enfant
   de moins de 15 ans, l'événement familial. **Rien sur la fiche** : les enfants se comptent avec
   la campagne, ceux d'avant l'écran se saisissent.

![Les augures de l'an prochain tirés (51, ordinaires) et le bilan de l'an 1625, six lignes ; « Clore l'année 1625 »](captures/jeu-runequest-temps-sacre-bilan.jpg)

7. **Augures** de l'an prochain, choisis ou tirés. Le **bilan de l'année** se relit au-dessus de
   **Clore l'année**, qui le garde avec la campagne (« Bilans des années passées », au pied de la
   colonne), reporte les augures et les récoltes, et propose l'an suivant. L'occupation, la
   compétence, les carucates, la dîme, le niveau de vie et « au service d'un maître » sont
   reproposés ; les semaines d'absence repartent de zéro.

Chaque ligne confirmée va au journal quand une séance enregistre. Le Temps sacré vit sur la
campagne : il survit au redémarrage et à l'export `.gmos`, et ne part pas vers les tablettes.

## Les portées — pilote 2.8.0, 12/12/2026

*À réimporter avec « Remplacer » : `Export Dirvers/corriges/RuneQuest-2.8.0.gmos-driver` (chantier « L’échelle des
cartes et les portées des pilotes », T21).* Ce jeu compte selon **la portée de l’arme** : au pupitre, on choisit l’arme du tireur, et les seuils viennent de sa portée. Au-delà de la dernière bande, le pupitre dit « hors de portée ».
Source : p. 159 (portée des projectiles) ; les portées divisent la compétence.

| Bande | Jusqu’à | Modificateur |
| :--- | :--- | :--- |
| Côte à côte (corps à corps) | 2 m | 0 |
| Portée effective : compétence entière | ×1 la portée de l’arme | 0 |
| Portée moyenne (1,5 fois l’effective) : compétence ÷ 2 | ×1,5 la portée de l’arme | 0 |
| Portée longue (2 fois l’effective) : compétence ÷ 4 | ×2 la portée de l’arme | 0 |

Le pupitre propose les armes de la fiche, avec leur portée (champs `tir{n}_nom` et `tir{n}_portee`).

Un modificateur de 0 suivi d’une règle dans le libellé (une difficulté, une compétence divisée…) : le
livre ne donne pas de nombre à ajouter au jet, le meneur applique la règle. Voir
[Les portées : comment chaque jeu compte](./53-Les-jeux-et-leurs-mecaniques.md#les-portées--comment-chaque-jeu-compte).

## Ce qui reste à la table

- **La saison** : le CHA qui change par les événements (p. 420), la DEX bornée à sa valeur de
  départ × 1,5, une espèce non humaine. **Le Temps sacré** : le point gratuit de magie
  spirituelle s'écrit à la main ; la quête héroïque elle-même, le commerce lointain des marchands,
  les sept classes de mariage et les noms de la famille se jouent à la table ; les PNJ n'ont pas
  de ligne ; un test de naissance par partenaire se lance à la main.
- **La durabilité des armes** et les **tables d'échecs critiques** : le bloc des dégâts les
  annonce, la meneuse les note (p. 198-200).
- **L'arme fichée** d'un empalement (la dégager, ½ dégâts par round en se déplaçant, p. 203-204)
  et les **attaques divisées** au-delà de 100 % (p. 202).
- **Les effets d'un sort**, sa portée et sa durée : GM-OS paie le sort, la meneuse dit ce qu'il
  fait (p. 254, 313-314). La limite de magie spirituelle (CHA) et l'INT libre se surveillent à la
  table.
- **Les blessures qui durent** hors de Combat-OS : la **guérison naturelle** à la semaine, les
  **membres amputés** et leur régénération (p. 149), les poisons et maladies ; la suite d'une
  hémorragie après la fin du combat.
- **Le combat spirituel** : les **chances de base** d'un possesseur, la **vision magique** de
  l'aura, les conditions de chaque possession secrète (*Bestiaire*), l'aptitude **Possession du
  chaman** (p. 360), le contrôle d'un esprit vaincu par un chaman, et les échecs critiques qui ne se chiffrent pas (actions perdues, hallucination,
  objet magique hors d’usage, séparation du corps) se jouent à la table. Contre un esprit, la
  meneuse déclare si l'arme est enchantée, le test de Concentration d'un sort se rappelle, et la
  limite de magie spirituelle se vérifie sur la fiche.
