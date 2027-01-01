# 🎲 Les jeux et leurs mécaniques

Chaque jeu entre dans GM-OS par son **pilote** : le fichier, forgé ou écrit à la main, qui dit
comment on lance les dés, quelles réserves la table partage, comment on encaisse les coups. Le même
écran change donc de visage selon le jeu de la campagne ouverte. Cette page explique **chaque
mécanique une fois**, et dit **où la voir**. Une page par jeu dit ensuite ce que *son* pilote en
fait.

**Anciennes fiches et variantes, 03/11/2026 :** le meneur dispose du
[diagnostic et de la reprise de fiche PJ](./63-Fiche-de-personnage-HTML.md#reprendre-une-ancienne-fiche) :
référence installée, correspondances choisies, aperçu, sauvegarde JSON et restauration protégée.
L'import d'une campagne signale les dépendances locales différentes qu'il conserve. Les six essais
applicatifs des droits, reprises et variantes COC 3d6/Shadowrun alternatif passent le 03/11 ;
validation globale de David reçue le même jour.


**Dune, 25/10/2026 :** `dune` sur le descripteur de jet ouvre les maximes, la Détermination,
l'assistance, les oppositions et le bilan d'Impulsion du test. `repriseDune` sur l'initiative
permet de rejouer le même personnage, avec +1 difficulté, et fait payer les PNJ ennemis en
Menace. Le module **Dune : conflits et Maison** tient les zones et les atouts ; voir
[le guide Dune](./54-Jeu-Dune.md).

**Cthulhu Hack, 23/10/2026 :** le pilote 1.1.0 ajoute le suivi persistant des pertes du Hors Jeu,
la protection perdue par l'usure, la défausse de Fortune du MJ, les durées dans la fiction et
la variante Pulp activée explicitement. Voir [le guide du jeu](./54-Jeu-Cthulhu-Hack.md).
Le fonctionnement générique de `horsJeu` décrit ci-dessous reste celui des pilotes sans ce suivi.

> **Mis à jour le 2026-10-13**, sur les pilotes exportés ce jour-là ; **le 2026-10-14** pour Alien et Blade Runner (forcer le jet, Panique), Star Trek (spécialisation) et Torg (cosms). Un pilote nouveau ou amélioré
> se reporte ici. La marche à suivre est en bas de page, sous « Tenir ce manuel à jour ». Les captures
> sont celles des pilotes **corrigés** le même soir (`Export Dirvers/corriges/`).

---

## Les jeux

| Jeu | Ce qui le distingue dans GM-OS | Page |
| :--- | :--- | :--- |
| 🌌 **NOC** | Dés de destin sur un Domaine. **Fiel** qui déborde en **Menace**. La **Cabale**, fiche commune où l'on puise au jet. Modules **Bureau de l’Administration**, **Sources et factions** (Faveurs natives), **Archives et cladogrammes** (versions et images privées) et **Éveil et Transcendance** (parcours individuels, Talents 6–7, créations à 2 Progression sur la fiche ; pilote 2.4.0). Vidéo des quatre modules et raccord à la Menace corrigé le 30/11 | [NOC](./54-Jeu-NOC.md) |
| 🏜️ **Dune** | 2d20 sous un seuil. **Impulsion** et **Menace**. Dés achetés, ordre du tour **alterné**, **défaite** en tâche étendue | [Dune](./54-Jeu-Dune.md) |
| 🖖 **Star Trek** | 2d20 sous un seuil. **Impulsion** et **Menace** (deux par personnage au départ). Dés achetés ; **marge de complication**, **opposition**, **assistants** et **aide du vaisseau**, **Détermination** ; Stress et blessures, Réputation de fin de mission ; camps qui alternent ; module **Bataille spatiale et tâches étendues**, à côté de LCARS | [Star Trek](./54-Jeu-Star-Trek.md) |
| 👽 **Alien** | Réserve de d6 et **dés de Stress**, qui déclenchent la **Panique** | [Alien](./54-Jeu-Alien.md) |
| 🌃 **Blade Runner** | **Dés échelonnés** : un dé par attribut et par compétence, de D6 à D12 | [Blade Runner](./54-Jeu-Blade-Runner.md) |
| 🐙 **Cthulhu Hack** | **Sauvegardes** au d20 sous la caractéristique, **dés d'usure** (Torche, Bagou…) | [Cthulhu Hack](./54-Jeu-Cthulhu-Hack.md) |
| 🌑 **Symbaroum** | Un **test** au d20 sous l'un des huit attributs, opposition et Avantage tactique ; **attaque et Défense** avec dégâts et protection lancés par le joueur, valeurs fixes des PNJ ; **agonie** et Test de mort ; **Corruption**, Stigmates et Ombre ; création, progression, bourse, voyages, règles optionnelles de la table ; fiche HTML reliée | [Symbaroum](./54-Jeu-Symbaroum.md) |
| 🕯️ **Crimes** | **Potentiel GARDE Compétence** : des d10, on en garde autant que la compétence, les 1 d'office ; seuil 9, 8 ou 7 avec une spécialisation ; quatre bilans et la Névrose dite | [Crimes](./54-Jeu-Crimes.md) |
| 🐉 **Rêves de Dragons** | d100 sous un **pourcentage**, degrés ; **Livret du voyageur HTML de cinq pages**, dont l'Archétype, relié au formulaire ; **round en sept phases, initiative par arme** ; fatigue, blessures, ouvrages, repos et Château Dormant avec **famine et potions** ; **stress/XP/Archétype, entraînement et apprentissage**, **chance/destinée/moral**, **astrologie privée liée à Clock-OS** ; **Haut-Rêve** (rencontres, sorts, réserves, queues, souffles et têtes) ; carte TMR | [Rêves de Dragons](./54-Jeu-Reves-de-Dragons.md) |
| ⚡️ **Torg Eternity** | Un d20 qui **explose**, converti par la **Table des Bonus**, contre un **Niveau de Difficulté** ; **Possibilité**, « Un de plus ! » et relance favorisée après le premier dé ; **Annulation des dommages** | [Torg](./54-Jeu-Torg.md) |
| 🌴 **Barbarians of Lemuria** | **2d6 additionnés** à un attribut et à une carrière ou une aptitude de combat, contre **9** ; difficulté du livre et Défense de la cible ; **dés de bonus et de malus** ; double 6 héroïque, double 1 automatique ; **points d'héroïsme** (Faveur divine, succès héroïque et légendaire) ; jet de réaction ; fiche HTML reliée | [Barbarians of Lemuria](./54-Jeu-Barbarians-of-Lemuria.md) |
| 🏰 **Argyropée** | **Un d10 lu de 0 à 9** additionné à la compétence et au **métier choisi au jet**, lu sur cinq **paliers** (0 ou moins, 1-7, 8-9, 10-14, 15+) ; modificateur et **entraide** ; **action complexe** sur la moyenne des compétences, **test en opposition** jusqu'à 5 succès ; **Panache** dépensé après le tirage, jusqu'à 9 au dé ; **Faveur divine**, réveil et repas, **Exubérance**, **magie** et silenciada au panneau ; **test de PNJ** (1d6 de compétence) et **Guigne** au pupitre ; fiche HTML reliée, bestiaire de 163 profils | [Argyropée](./54-Jeu-Argyropee.md) |
| 🏺 **RuneQuest** | D100 sous une **aptitude** — compétence, Rune, Passion, caractéristique — en **cinq niveaux** lus sur les chances modifiées ; 01-05 et 96-00 ; **test de caractéristique** ×5 à ×0,5, **table de résistance**, **augmentation**, nouvelle tentative, **opposition** selon l'errata ; **localisation** au D20 et **coups localisés** dans Combat-OS (armure, zone, total, effets du livre) ; **blessures qui durent** (hémorragie et son délai en rounds, PV perdu par round au double, au sol ÷ 2 et +40 %, incapacités aux rangs d'action, mort annoncée que le meneur confirme) ; **dégâts de l'attaque** (arme, bonus, spéciaux, parade et esquive, critique sans armure) ; **rangs d'action selon l'action** (arme, tir, sort, délais, limite de 12) ; **attributs calculés** depuis les caractéristiques ; **sort payé** selon le niveau du jet et le culte ; **inspiration** pour la situation ; **la saison** sur la fiche (tests d'expérience, quatre coches entre les aventures, entraînement payé en lunars, recherche, gain de POU, caractéristiques en deux saisons, un seul « Lancer la fin de saison ») ; **le Temps sacré** de la campagne (Vénération, quête, récoltes, revenus, vieillissement, famille, augures, bilan gardé) ; **combat spirituel** au RA 12 dans Combat-OS (esprit au plateau, PM et PV sur la fiche, échecs critiques, désengagement ; les **esprits du livre**, douze désincarnés du *Bestiaire de Glorantha* et la table de la p. 165, à la moyenne ou aux dés) ; **frapper un esprit** sous le jet (arme enchantée sans bonus, sort, opposition au Combat spirituel) et **butin** de l'esprit vaincu (un sort appris) ; **possession** à 0 PM (dominante, secrète ou inconscience, sur la fiche de l'hôte, repos bloqués) et **exorcisme** ; fiche HTML reliée | [RuneQuest](./54-Jeu-RuneQuest.md) |
| 🍄 **Degenesis** | Une **réserve de d6** (attribut + compétence), chaque **4+** un succès, contre une difficulté en **succès requis** ; les **6 déclencheurs** sur une réussite, l'**échec critique** quand les 1 dépassent les succès, le surplus au-delà de **12 dés** en succès d'office ; **modificateurs en dés**, −1D par **Traumatisme**, **Égo** dépensé ; santé en **deux pistes** (Blessures superficielles puis Traumatismes), attaque mentale sur l'Égo ; **round** : Égo payé une fois à l'initiative, en succès de PSY+Réactivité, puis rendu à la première action, actions comptées ; **attaque** jusqu'aux dégâts nets — défense passive ou active (une action), arme et F, une seule armure, Mortel, Pénétration, Étourdissement, sonique ; **jets liés** — aide (difficulté +1, déclencheurs en dés pour l'aidé), combinaison, confrontation, action complexe ; **maxima** calculés selon la branche (Concentration ou Pulsions, Foi ou Volonté) ; **Sporulation** permanente, test du Germe, exposition et EX ; **Brûlure** et stimulation proposée aux jets ; Potentiel choisi au jet ; **adversaires sans fiche** préparés à deux pistes ; fiche HTML reliée | [Degenesis](./54-Jeu-Degenesis.md) |
| 🎭 **Chroniques Oubliées Contemporain** | **d20 + une caractéristique** (ou une attaque, ou l'arme) contre une **difficulté** de 5 à 25 ou la **DEF** de la cible ; **20 naturel** réussite critique, **1 naturel** échec critique, plages élargies ; **dé bonus et dé malus** ; conditions, aides, états préjudiciables, prendre son temps ; **échelle de santé** en 20 cases noircies (RD, mort instantanée, malus d'état aux actions physiques et à l'initiative) ; **une échelle d'évolution**, héros ou blues ; option du **3d6** ; fiche HTML reliée ; **COC-A1/A2/A3 (2.1.0)** : DM de l’arme, FOR et critique fixe, cible et RD unique ; DEF effective et conséquences confirmées, action perdue et durées persistantes ; rôles PNJ, Pulp explicite et bandes sans DM ; **2.2.0** : héroïsme hors test et Légende, événements/chocs/séquelles persistants, cinq capacités de Voies contextuelles, même calcul au Hub | [Chroniques Oubliées Contemporain](./54-Jeu-COC.md) |
| 🕶️ **Shadowrun : Anarchy 2.0** | Une **réserve de d6** (compétence + attribut, **+2** de spécialisation), chaque **5+** un succès — **4+** sous avantage, **6** seul sous désavantage — contre un **seuil** de 2 à 8 ; des **dés de risque** pris dans la réserve, leurs succès **doublés** et leurs 1 en **complication** mineure, critique ou **désastre**, la **RR** lue sur la ligne de la compétence ; **points d'Anarchy** pour l'avantage et la **relance**, gagnés sur une complication critique ou un désastre ; **moniteur d'état** (légères, grave, incapacitante) contre les seuils de la fiche ; fiche HTML reliée | [Shadowrun : Anarchy 2.0](./54-Jeu-Shadowrun-Anarchy.md) |
| ✨ **Nephilim Légende** | d100 sous une cible en **degrés × 10** (Vécu ou Art occulte + Ka d'approche), **doubles** critiques ou maladresses et leurs **suites** (Khaïba, Ombre, Sapience), **marge** sur les dizaines ; **Traque** plafonnée au **Seuil RK** du lieu ; **155 Vécus** et **31 époques** reliés à la fiche | [Nephilim](./54-Jeu-Nephilim.md) |
| 🟩 **Delta Green** | Un **d100 sous les chances** : une compétence, ou une **caractéristique × 5** ; bonus ou malus de −40 à +40 %, chances de 1 à 99 % ; **réussite critique sur 01 ou un double réussi, échec critique sur 00 ou un double raté** ; une compétence à 0 % ne se tente pas. PV, Volonté et SAN en jauges ; fiche d’Agent HTML reliée | [Delta Green](./54-Jeu-Delta-Green.md) |
| 🧛 **Vampire : la Mascarade (V5)** | Une **réserve de d10** (attribut + compétence, second attribut ou discipline), chaque **6+** une réussite, **chaque paire de 10 en vaut quatre**, contre une difficulté en **réussites requises** (Anodine 1 … Presque impossible 7) ; les **dés de Soif** remplacent autant de dés ordinaires : **triomphe brutal** (victoire critique avec un 10 de Soif), **échec bestial** (échec avec un 1 de Soif) et sa **Compulsion** tirée au tableau ; **spécialité** +1 dé, dés du conteur ; **jet de jauge** (Volonté, Humanité) sans Soif ; la **Volonté** relance jusqu'à trois dés ordinaires ; **test d'Exaltation** qui monte la Soif ; Santé = Vigueur + 3, Volonté = Résolution + Sang-froid, en **cases « / » et « X »** (superficiels divisés par deux, **Affaibli** −2 dés, torpeur), régénérées par test d'Exaltation ; bestiaire du livre jouable (groupements nommés des antagonistes simplifiés) et catalogue p. 304, 378-381 ; initiative Sang-froid + Vigilance ; fiche HTML reliée | [Vampire](./54-Jeu-Vampire.md) |
| 🎭 **Pénombre** | **Un dé harmonique** (D4 à D12, celui de l'harmonique de l'action) ou le **D20 merveilleux**, plus **autant de D6 que le niveau d'un atout** ; **chaque dé lu à part, un succès par tranche de 4**, contre une difficulté de 1 à 20 ; **jetons** de conscience (actifs, inactifs, perdus) et **réserve collégiale** ; réussite mitigée, prolongation ou échec ; fausse note, envolée, incident magique et **merveille** (partition et timbre) ; effet magique et action collégiale ; **« Affronter »** dans Combat-OS (résilience, action adverse, dissonance, opéra) ; fiche HTML reliée | [Pénombre](./54-Jeu-Penombre.md) |
| 🚀 **Traveller** | **2D + le MD de la caractéristique** (lu sur son niveau, table p. 9) **+ le niveau de compétence**, ou **MD−3** sans elle (réduit par **Polyvalent**), contre le **nombre cible** de l'Arbitre, de Simple 2+ à Impossible 16+ ; l'**Effet** lu sur six résultats ; **Coup de pouce** et **Coup du sort** (3D, les deux meilleurs ou les deux pires) ; durée, actions simultanées, **chaîne de tâches** ; pas de points de vie : les dégâts frappent l'**END**, puis la **FOR ou la DEX**, puis la dernière, et la fiche le reporte seule ; fiche HTML reliée | [Traveller](./54-Jeu-Traveller.md) |
| 🛡️ **Pendragon** | **Un d20 contre la valeur modifiée** d'un Attribut — caractéristique, trait, passion ou compétence ; **critique quand le dé égale la valeur**, échec critique sur 20, **bonus de critique** au-delà de 20, échec automatique à zéro ou moins ; **opposition** contre une valeur fixe ou un adversaire, en cinq issues ; **la case d'expérience** cochée par le test, **le test de Gloire**, **le second test du trait opposé** et **le conflit intérieur** ; **les actions de combat** (outrance, défense, esquive, désengagement, désarmement, coups retenus, charge) et **la rixe** (mains nues, Percuter, Saisir et la table 7.3, Se libérer) ; **les chevaux** (à cheval, limite d'Équitation, avantage de hauteur, Contrôler sa monture, Piétiner, Chute contrôlée) ; **Planter sa lance** et **Harponner** ; **le tir à distance** (volée, zigzag), **le destrier blessé**, **l'écurie** et **l'élevage** ; **les traits dirigés et les Obsessions** ; **l'Inspiration** des passions ; **le tour de combat** (table 7.1 : le défenseur aussi peut frapper, +4D6 sur un critique, Chute, armure, bouclier ou parade sur un succès partiel) ; **chaque coup est une blessure** notée à part — majeure, mortelle, Inconscience, Affaibli — ; Premiers soins, aggravation, la semaine ; fiche HTML reliée (452 clés) | [Pendragon](./54-Jeu-Pendragon.md) |
| 🃏 **Maléfices** | **Un d20 sous le seuil ajusté** : la capacité (Aptitudes physiques, Habileté, Perception, Culture générale), plus la **biographie** et les **circonstances**, de −3 à +3 chacune ; **réussite particulière** au tiers du seuil, **1 critique** et **20 échec critique** toujours, sauf la **Chance** et la **Mort** lues en tête des lames du Destin ; **relance par un point de Destin** ; les **Aptitudes physiques baissent sous une Constitution de 9**, au jet comme à l'initiative ; initiative à la moyenne arrondie à l'inférieur, **égalités au d20** ; **attaque au contact** (moyenne des Aptitudes physiques et de l'Habileté) et **défense** selon l'Habileté de l'attaquant, reportée sur l'attaque ; chez le meneur seul, la **confrontation** par tirage d'une lame du Grand Jeu (image du paquet) et le **Grand Art** ; fiche HTML **reliée** ; **la Fiche du meneur** (Fluide, lame secrète, magie) **réservée au meneur** ; neuf armes au catalogue, **treize PNJ** au bestiaire | [Maléfices](./54-Jeu-Malefices.md) |
| 🎬 **Arkeos Adventures** | **Aucun dé pour agir** : une **mise d'Audace** (1 à 12) plus le bonus d'**Archétype** du Trait et les bonus (Atout, Ressource, fétiche, Vécu, Souvenir) contre un **Danger** de 4 à 24 ; la **Fortune** (d6 puis d10) tirée seulement au-delà de la moitié de l'Audace disponible, la Mauvaise fait échouer ; **marge** en Touches modulées par l'Amplitude, **Baraka** sur l'égalité ; jauges d'**Intrigue** (le Souvenir y prend son point) et carte **Cliffhanger** ; l'**Archétype** pose les Traits ; **« Affronter »** dans Combat-OS, le héros visé misant contre le Danger de l'adversaire ; fiche HTML reliée | [Arkeos](./54-Jeu-Arkeos.md) |
| 🐀 **Warhammer (4e édition)** | **Un d100 sous la valeur** : une Caractéristique, ou une Compétence et ses Augmentations ; sept **difficultés** qui se combinent, l'**Avantage** et le Soutien ; **DR**, dizaine de la valeur moins dizaine du dé ; **Test opposé** au plus haut DR ; **coup** localisé par le dé inversé, selon la **silhouette** de la créature, Atouts et Défauts d'arme, Blessure critique et Oups ! ; **Empoignade** et **combat monté** ; États et fin du Round au plateau ; **Chance, Destin, Détermination, Résilience** ; **Corruption**, mutations et Sombre Pacte ; **prières**, améliorations et Colère des dieux ; **Sorts**, NI, Focalisation, Contre-sort, Incantations Imparfaites et Projectile magique jusqu'au coup ; **catalogue** de 214 Sorts et prières, qui remplit la fiche ; fiche HTML reliée | [Warhammer](./54-Jeu-Warhammer.md) |

---

## Où regarder

| Écran | Ce qu'on y trouve |
| :--- | :--- |
| **Le bandeau des réserves**, en tête de Session-OS | Les réserves de table (Impulsion, Menace, Fiel…), leurs boutons + / −, et les gestes « Fin de scène », « Début de séance », « Nouveau scénario » — et, si le jeu les déclare, « Moment de calme », « Effets du … » et « Bonne nuit » |
| **L'onglet « Lancer un test »** de la fiche d'un personnage, chez vous (à côté de « Formulaire » et « Fiche du jeu ») et sur la tablette (à côté de « Vue synthétique » et « Ma fiche ») | Le jet du jeu : ce qu'on retient sur la fiche, les dés achetés, ce qu'on puise dans le groupe, le résultat, puis les blocs du jeu |
| **La carte de campagne**, dans le cockpit | Le bouton de la **fiche du groupe** (la Cabale), quand le jeu en a une |
| **La tablette d'un joueur** | Les mêmes réserves et le même jet, et l'onglet du groupe à côté de « Ma fiche » |
| **Combat-OS** | L'ordre du tour, la santé, la défaite — voir [Combat-OS](./30-Combat-OS.md) |
| **Dice-OS** | Le pupitre, et les dés d'usure — voir [Dice-OS](./34-Dice-OS-le-pupitre.md) |

---

## Les modules du jeu (`modulesDuJeu`)

Dans **Bibliothèque des modèles › pilote du jeu › Modules du jeu**, le meneur choisit les outils
proposés pour ce pilote. Le choix s’enregistre automatiquement et accompagne les exports/imports
du pilote et de campagne. Une référence absente du catalogue est signalée au meneur et conservée
à l’export ; elle peut être retirée explicitement.

Les anciens pilotes Alien proposent **MU/TH/UR 6000**, le **Détecteur de mouvement**, le **Combat spatial** et, depuis le 06/12/2026, **La colonie** par défaut ; le pilote 1.12.0 les liste tous les quatre.
Tout décocher enregistre une liste vide : la proposition par défaut ne revient pas à la reprise.
Star Trek propose **LCARS — Passerelle**, à sélectionner explicitement dans son pilote.

Rêve de Dragon propose **Terres Médianes du Rêve**, à sélectionner dans son pilote. Sa carte
officielle en couleur et son carnet restent dans le module ; rêve et fatigue se dépensent sur
la fiche après validation du MJ. Le pupitre tire le d7, la rencontre et sa force selon la case ;
la maîtrise se résout dans la carte « Haut-Rêve » de la fiche. Voir le [guide Rêves de Dragons](54-Jeu-Reves-de-Dragons.md).
Traveller propose **Vaisseau, sauts, commerce, combat, atlas et flottes** (pilote 2.3.0, TRV-M1 à TRV-M5) : le vaisseau de
l'équipage — un des 21 vaisseaux communs du livre ou le sien —, ses postes, le saut (l'Effet de
l'Astrogation puis de l'Ingénieur, saisi par le meneur ; carburant, durée, saut dysfonctionnel), le
ravitaillement et la période de maintenance (coûts et maintenance omise) ; et, dans l'onglet
Commerce, la caisse du bord, l'escale (profil du monde, amarrage), les passagers, le fret, le
courrier et le commerce spéculatif, marché noir compris ; et, dans l'onglet Combat, le combat
spatial (Initiative, portées, tirs, coups critiques, missiles, réparations, abordages), avec
l'armement de *Garde Haute* (baies, spinales, munitions, batteries, écrans, escadrons) ; et, dans
l'onglet Atlas, la carte du sous-secteur, ses mondes saisis ou générés selon le livre, les distances
et les routes ; et, dans l'onglet Flotte, la bataille entre flottes de *Garde Haute* (fiches
calculées, tirs sans jet, salves, critiques, moral). La tablette le lit sans le modifier. Voir le
[guide Traveller](54-Jeu-Traveller.md).
Pendragon 2.4.0 propose six entrées : **Phase d’hiver**, **Passions et afflictions**,
**Honneur et faveurs**, **Écurie et combat monté**, **Famille et succession**, **Tournois et vie de cour**.
Préparations par chevalier, calculs annuels, usages et durées, dettes, cinq chevaux natifs, leur élevage (robe, âge, personnalité de la table 10.5, tours, poulains et naissances, Gloire des robes proposée à l’hiver) et leur armure (table 10.7, ajoutée à l’armure naturelle ; FOR minimum avertie sans refuser), lignée
et nouvelle fiche d’héritier, joutes et festins ; seuls les bilans confirmés au poste MJ modifient
une fiche. Les faits secrets restent au meneur. Voir le [guide Pendragon](54-Jeu-Pendragon.md#écurie-famille-et-vie-de-cour-240).
Ces modules sont livrés le 03/12 ; essai dans l’application par David encore attendu.
Les autres jeux attendent leurs modules compatibles.

Dans **Cockpit › Modules du jeu**, **Ouvrir le pupitre** prépare l’outil. Pendant une séance,
coche les personnages dans **Accès des personnages** : leur Tablet Hub reçoit la carte du module.
Décocher un personnage lui retire l’accès immédiatement. **Fermer tous les accès et couper les
effets** conserve la préparation et les dialogues. **Tout couper** ferme tous les modules et leurs
effets à la fois, même si le disque est indisponible (l’erreur de sauvegarde reste visible).
MU/TH/UR et le détecteur Alien sont disponibles avec des accès indépendants. Le détecteur permet
un scan partagé entre les PJ choisis, des contacts aléatoires dans la proximité retenue et un faux
écho de neuf secondes. Chaque appareil active localement ses bips. Aucun Stress n’est modifié.
Le MJ peut classer/supprimer les dossiers MU/TH/UR et traiter plusieurs demandes privées par PJ.
Le **Combat spatial** d'Alien mène un affrontement entre vaisseaux : postes tenus par les PJ, ordres
secrets donnés depuis la tablette, résolution dans l'ordre d'initiative, dés lancés au poste du MJ
(voir le [guide Alien](54-Jeu-Alien.md)).
**La colonie** d'Alien (pilote 1.12.0, 06/12/2026) tient la colonie de *Building Better Worlds* :
fondation en cinq étapes (mission, sponsors, D3+1, initiatives dans les quotas, équipe), fiche à six
attributs et niveau de développement, et fin de Cycle en quatre phases confirmées — incidents, tests
des officiers dont la réserve se lit sur la fiche du PJ titulaire, évolution, initiatives. Les dés
tirés survivent à une fermeture ; la tablette lit la fiche sans rien commander. Voir le
[guide Alien](54-Jeu-Alien.md#la-colonie--module-du-06122026). Essai à la table par David attendu.
Les trois premiers modules Alien gardent leur préparation complète sous un nom (**préréglages**) et ont une
**remise à zéro** qui conserve ces préréglages ; le détecteur arrive avec un plan d'exemple.
Le détecteur propose des préréglages nommés par campagne : les charger arrête le scan, qui se
relance volontairement. Voir le [guide Alien](54-Jeu-Alien.md).

**Alien A8 :** le détecteur propose aussi un mode discret optionnel, avec plan privé de
zones, déplacements par Tour et batterie propre au M314. Un scan par Tour teste l'Énergie
et ne transmet que les zones des mouvements à portée. L'onglet **Actes** de MU/TH/UR garde
les brouillons de dossiers au MJ jusqu'à publication et remet chaque objectif au seul
opérateur, une fois par acte. Les conséquences narratives et l'entrée en combat restent
arbitrées par Maman ; le suivi A7 conserve les gains de Récit.

**Alien A11 :** en mode discret, Maman choisit un cône de détection et peut en partager
l'orientation manuelle avec le joueur porteur. La rotation explore le dernier scan payé,
sans nouveau jet d'Énergie ; seuls les échos du champ courant sont transmis. La commande
rapide **Immobile / En mouvement** sur les pions privés agit au prochain scan.

LCARS propose sept consoles attribuées aux personnages réels de la campagne. Les affectations
se préparent au pupitre ; l’accès au module s’ouvre séparément pendant la séance. Ses 19 actions
arrivent dans une file arbitrée par le MJ, avec réponses privées, partage autorisé, publications
ciblées et ordres avec accusés. Préparation, préréglages et échanges sont sauvegardés par campagne.
Les pièces jointes privées suivent les destinataires du rapport et voyagent dans les sauvegardes.
Les alertes et décomptes suivent le serveur ; un appareil choisi par le MJ diffuse sirène,
voix et son des médias après activation locale. Il doit garder LCARS ouvert. Voir le
[guide Star Trek](54-Jeu-Star-Trek.md).

Chaque joueur reçoit uniquement sa vue autorisée. Sans accès, l’onglet dit **« Aucun module
ouvert par le meneur. »** Changer de campagne, terminer la séance ou redémarrer ferme les accès
et arrête les effets. Les codes, dossiers et dialogues restent sauvegardés ; les sauvegardes
complètes et exports de campagne les emportent, à garder entre meneurs.

---

## Le jet (`jet`)

Le panneau « Lancer un test » lit sur la fiche ce que le jeu demande, et ne lance que quand chaque
choix est fait. *Depuis le 22/10/2026*, il a son propre onglet sur la fiche, et il se lit en étapes
numérotées :

1. **Composer** : les valeurs que l'on retient sur la fiche, puis le calcul — d'où sortent le seuil
   et la réserve. Ce qui manque s'écrit dessous.
2. **Préparer**, seulement si le jeu y a quelque chose : la difficulté, les réserves où puiser, la
   préparation d'Alien, la spécialisation…
3. **Lancer les dés** : les dés achetés, le tirage, et le bouton **Lancer**.
4. **Résultat**, après le lancer : le verdict à droite du titre, les dés — nommés sous chacun quand
   le code sait ce qu'ils sont (Stress, Panique, Écarté, Critique, Complication ; Succès sur une
   réserve sans seuil) —, puis les gestes qui suivent (forcer, dépenser, Fortune, Possibilités…).

Les blocs propres à un jeu suivent, en **cartes repliables** : une carte refermée le reste sur cet
appareil. Un pilote décrit son jet avec une ou plusieurs de ces pièces :

| Pièce | Ce que c'est | Exemple |
| :--- | :--- | :--- |
| **Seuil** (`seuil`) | Des valeurs de la fiche **additionnées** : chaque dé sous le seuil (ou au-dessus, selon le `sens`) réussit | Dune : Compétence + Principe |
| **Réserve** (`reserve`) | Un nombre de dés : une base, plus des valeurs de la fiche, jusqu'à un plafond ; `sansPlafond` conserve les bonus lorsque le système ne fixe aucune limite au jet équipé | Alien : Attribut + Compétence ; NOC : le Domaine |
| **Jets Alien** (`alien`) | Bonus de l'arme reliée à la fiche HTML, outil/talent, situation signée et aide (maximum trois) ; le malus épuise la base puis le Stress. Opposition par annulation des réussites, défenseur sans forçage, actions d'éclat de la compétence avec budget et choix conservés | Alien A2 : préparer le test, résoudre l'opposition, dépenser les excédents ; les conséquences et les dégâts sont validés par Maman |
| **Combat Alien** (`combat.alien`, `jet.alien.combat`) | Tir, protection, soins et Trépas humains ; avaries et réparations synthétiques ; `survie` : réserves, privations, Rads et charge ; `actions` : lente/rapide, réactions, cartes multiples et Santé commune des xénomorphes, attaques et critiques propres, sang acide XX121 ; `progression` : objectifs remis par messagerie privée, Récit Cinéma, neuf questions de PX Campagne, achats, Camarade/Rival et fétiche par période | Alien A3–A7 : Maman valide les circonstances, résultats et temps de jeu ; les échéances et reçus survivent à la fermeture. Les objectifs secrets sont retirés des flux publics |
| **Dés achetés** (`cout`, `ressource`) | Des dés de plus, payés sur une réserve de table, à un prix qui monte | Dune : 1, 2 puis 3 points d'Impulsion |
| **Seconde réserve** (`secondaire`) | Des dés lancés avec les autres mais **comptés à part** : un 1 y déclenche quelque chose | Alien : les dés de Stress, et la **Panique** |
| **Dés échelonnés** (`desEchelonnes`) | **Un dé par valeur**, dont la taille se lit sur la fiche. Avantage : un dé du type du plus faible ; désavantage : le plus faible s'en va. Le menu **Soutien** ajoute le dé d'un allié (sa lettre de compétence). Au plus deux D12 selon le SRD, **sans plafond** si le pilote déclare `plafondDesD12: 0` | Blade Runner : A = D12 … D = D6, trois D12 permis |
| **Cible en pourcentage** (`cible`) | Un d100 sous un pourcentage que le jeu **calcule** : lu dans la table de résolution (`reves-de-dragons`), ou degrés × 10 avec doubles critiques et marge sur les dizaines (`nephilim`) | Rêves de Dragons, Nephilim |
| **Table des Bonus** (`tableDeBonus`) | Le dé se convertit en **bonus** par la table du jeu, s'ajoute au **niveau** (le seuil additionné) et se compare à la difficulté | Torg : un d20 qui explose sur 10 et 20 |
| **Jet gardé** (`garde`) | On lance autant de d10 que la réserve (le **Potentiel**) et l'on en **garde** autant que la **compétence** retenue — un seul sans elle. Chaque dé gardé réussit au `seuil`, moins `competent` si le personnage a la compétence, moins `specialise` à la place avec la **spécialisation** choisie à l'étape « Préparer » (seules celles que la fiche coche, par `specialisations.parCompetence`). **Tous les 1 sont gardés.** Le résultat nomme l'un des **quatre bilans** du livre — échec critique, échec, réussite mitigée, réussite (« succès important » à trois réussites gardées) — et dit ce que le jet fait à la Névrose. On peut **changer sa garde** en cliquant un dé (pas un 1), puis « Consigner cette garde ». Avec `atteintes`, le jet lance le Potentiel **actuel** — la valeur de départ moins la fatigue, l'épuisement et les blessures, lus sur la fiche —, et la carte **« Potentiels et atteintes »** pose ces marques ; avec `depassement`, la case **« Se dépasser »** (à Préparer, avant le jet) permet de garder des réussites en plus, une fatigue chacune, une fois par scène ; avec `armes` (`crimes`, une table transcrite du livre), Préparer propose l'**arme**, la **distance** d'un tir, les **réussites adverses**, la **cible** (un combattant) et sa **protection**, et le résultat dit le calcul des dégâts — succès excédentaires + arme − Physique de la cible − protection, au moins 1 — et **« Infliger »** les marques sur sa fiche ; la **manœuvre** (viser une localisation, assommer, déséquilibrer, immobiliser, feinter) change la marge et la localisation, et `munitions` (un champ) ajoute « −1 munition » et « Recharger ». Avec `circonstances`, Préparer ajoute ce qui **décale le seuil** d'un dé (distance, mobilité, taille, angoisse du tireur — `circonstances.angoisse` lit le champ) et la case du **seuil de base imposé** ; avec `hermetiques` (des cases de spécialisation), une **action hermétique** sans sa spécialisation ne se lance pas. Avec `psychologie` (angoisse, névrose, seuil, psychose, Mental, inclinaison, Innocence), la carte **« Psychologie »** tient ces jauges, lance le **test psychotique** et propose de noter la Névrose du jet ; avec `contacts` (nom, loyauté, appels, influence), la carte **« Contacts et fortune »** du meneur compte les **appels** du scénario sans toucher la loyauté de base, et `fortune` (niveau, jauge, seuil) y tient la fortune, montrée aussi au joueur ; avec `creation` (potentiels, choix de Jung, âge, points de développement), la carte **« Création et progression »** reporte le **tempérament**, vérifie les règles de création et dépense les points de développement | Crimes : Physique 5, Sport 2 → 5 dés, 2 gardés à 8 ; `[1, 3, 4, 6, 8]` garde 1 et 8 : réussite mitigée |
| **Réglages de Torg** (`torg`) | Le champ des **Blessures** (−1 au total d'action chacune, jusqu'à −3), celui des **Possibilités** (dépensées après le premier dé), et le test de Réalité de l'**Annulation des dommages** | Torg |
| **Provoquer le destin** (`destin`) | Le **niveau** (le seuil : le Talent) contre la difficulté ; on lance de zéro au **plafond** (la réserve : le Domaine) de dés à dix faces, chaque 8 et plus élève le niveau, un 10 fait lancer un dé de plus, **chaque 1 verse une goutte dans la réserve de table** déclarée. Des **jauges de péril** retirent au Domaine et au Talent selon leurs seuils, cumulés | NOC |
| **Réserves du personnage** (`reservesDuPersonnage`) | Ce que le personnage puise dans **ses** réserves, sur **sa** fiche, au moment du jet — même forme que les apports du groupe | NOC : Vécu, Espoir, Singularité · Nephilim : Stase, Effet Mnémos |
| **Forcer le jet** (`forcer`) | Après avoir vu les dés — sur la fiche, ou au **pupitre** et à la **télécommande** pour le dernier jet, qui annoncent le prix au lieu de l'écrire —, le bouton **« Forcer le jet »** relance ceux qui n’ont pas réussi — les 1 restent aussi, si le jeu le dit — et **fait payer** : la seconde réserve monte avant la relance (et gagne son dé), ou chaque 1 coûte un point sur la fiche. Combien de fois, qui ne force jamais, ce qui l’interdit : le bouton grisé **dit pourquoi**. Avec `relancerUneReussite`, des cases désignent les D10 et D12 à **une seule réussite** à relancer aussi, au risque de la perdre | Alien : +1 Stress ; Blade Runner : un point de Santé ou de Sang-froid par 1 |
| **Panique** (`panique`) | Un 1 sur la seconde réserve fait paraître **« Test de Panique »** : un dé, plus la valeur de cette réserve, lu dans la table du jeu. Avec les **suites** françaises d'Alien (`panique.suites`), le résultat de compétence reste provisoire, une Panique 10+ annule l'action malgré les six et le Point de Récit. Les effets, demandes, contagions choisies par Maman et rappels de traumatisme se conservent sur la fiche. Le cumul français monte d'un cran pour un résultat **inférieur** ; une égalité garde son effet | Alien : 1D6 + Niveau de Stress ; panneau **Stress et Panique** |
| **Brisé** (`brise`) | Quand forcer met un champ à zéro (Santé, Sang-froid), le panneau dit l'état ; s'il a un effet critique, **« Lancer l'effet critique »** jette le dé de la fiche (l'Empathie), lu dans la table du jeu ; sur un 1, le maximum perd un point **à vie**. Le même geste paraît **sur la carte de combat** quand ce champ tombe à zéro sous le stress, hors forçage ; l'effet tiré peut s'écrire sur la fiche (`noterDans`) | Blade Runner : Brisé par les dégâts, Brisé par le stress |
| **Stress subi** (`stressSubi`) | Un geste **« Encaisser »**, au meneur, sur la carte de combat et sous le panneau de jet : il choisit le **facteur** (1 à 3), le bouton lance les dés de la fiche nommés (l'Empathie et la Psychologie), **chaque réussite retire un point**, le reste se retire du champ (le Sang-froid). À zéro, Brisé par le stress | Blade Runner |
| **Fortune** (`fortune`) | Sous un jet **raté**, le joueur **place** des jetons sur sa fiche : un pour **relancer**, deux pour **réussir**, jamais plus que le maximum. Au panneau et au **pupitre** sur un jet de fiche ; une ressource sauvée retrouve son dé. Avec le suivi Cthulhu Hack 1.1.0, le MJ défausse les jetons par un effet choisi | Cthulhu Hack : 2 jetons au plus |
| **Suivi Blade Runner** (`bladeRunner`) | Les blessures critiques suivies une à une, sur la carte de combat et la fiche : tirage (avant zéro aussi) avec **critiques aggravés**, **sauvegarde contre la mort** (Endurance, forçable hors Brisé), **stabilisation** et **soins** (Assistance médicale, échéance Clock-OS), **premiers secours** et **main secourable** d'un Brisé, **objet fétiche** ; au panneau de jet, le **souvenir clé** (une fois par séance). La tablette lit, le meneur traite | [Blade Runner 2.0.0](./54-Jeu-Blade-Runner.md) |
| **Suivi Cthulhu Hack** (`cthulhuHack`) | Pertes permanentes avec aperçu et confirmation unique, PA liés au dé d'armure, Fortune MJ, durées persistantes en Moments/minutes/heures ; mode Pulp explicitement activé. La tablette lit les conséquences ; le MJ les applique | [Cthulhu Hack 1.1.0](./54-Jeu-Cthulhu-Hack.md) |
| **Réussite dépensée** (`reussiteDepensee`) | Après le lancer, un bouton dépense **un point de la fiche** pour ajouter **un dé réussi** au jet | Alien : le Point de Récit donne un 6 |
| **Suites des critiques** (`suitesDesCritiques`) | Sur une **maladresse** ou un **critique**, selon ce qui a été lancé (section ou champ de la fiche), une carte rappelle la règle et propose **un bouton** qui ajoute un degré à une jauge de la fiche — ou au champ retenu au jet — ; jamais écrit sans le meneur | Nephilim : +1 Khaïba (Art occulte), +1 Ombre (Vécu contemporain), +1 Sapience (critique en Science occulte), −1 au Ka du construct |
| **Composante facultative** (`facultative`) | Un choix qu'on peut laisser vide sans bloquer le jet | Torg : la compétence, absente d'un test non entraîné |
| **Composante retirée** (`soustraire`, `motif`) | La valeur retenue se **retire** de la cible au lieu de s'y ajouter ; `motif` ne propose que les champs dont l'identifiant y répond | Nephilim : le degré d'une formule d'Alchimie, et seulement lui |
| **Consommation** (`consommation`) | Au lancer, le jet **retire seul** de la fiche ce qu'il consomme — la quantité lue sur une composante, dans la jauge de l'élément lu sur la même ligne (et d'un second élément, `elementSecondSur`) —, sauf sur un critique | Nephilim : les Materiae Primae d'une transmutation, les deux éléments de l'Œuvre au blanc |
| **Nephilim jusqu'au bout** (`nephilim`) | Avec la cible `nephilim` : malus des Conséquences (physiques sur une action physique, magiques sur les Arts), lieu magique et conjonction lus au bandeau, métamorphe exprimé, Impressionner, Effet Mnémos en tant que Vécu, Sacrifice, interdits du Khaïba au jet ; après le lancer, jeton de Traque, pacte de Kabbale, sort à retenter, Chute soignée par le critique ; cartes Santé (encaisser sur des cases nommées), Chutes, Stase et Expérience. Voir le [guide Nephilim](54-Jeu-Nephilim.md) | Nephilim |
| **Somme contre 9** (`barbarians`) | Les dés ne se comptent pas un à un : les **deux gardés** s'additionnent au seuil composé, plus la difficulté choisie à l'étape « Préparer », moins la Défense ou l'Initiative adverse ; réussi à `cible` (9). Dés de bonus et de malus qui s'annulent, doubles 6 et 1, et sous le résultat les points d'héroïsme de la fiche (`heroisme`). Voir le [guide Barbarians of Lemuria](54-Jeu-Barbarians-of-Lemuria.md) | Barbarians of Lemuria : Vigueur 3 + Barbare 2, Ardue → 2d6 + 4 |
| **La mise contre le Danger** (`arkeos`) | Aucun dé ne se lance pour agir : le seuil composé donne le **bonus d'Archétype** du Trait, l'étape « Préparer » la **mise** d'Audace, le **Danger** et les bonus ; la somme se compare au Danger, la **marge** se lit en clair. Miser plus de la moitié de l'Audace disponible (`audace` moins `immobilises`), ou plus que la Réminiscience (`reminiscience`) sur une technologie antédiluvienne, tire la **Fortune** : d6 puis d10. L'étape 3 s'appelle **« Miser »**, et une mise au-delà de l'Audace disponible ne se résout pas. Un **Souvenir** coché prend 1 point à la jauge d'Intrigue nommée par `intrigue` (18/12). Sous le résultat, les **Touches** s'encaissent sur l'Audace d'un clic, la **Baraka** se joue sur l'égalité. Voir le [guide Arkeos](54-Jeu-Arkeos.md) | Arkeos : mise 6 + Action 1 + Atout 2 + Ressource 2 = 11 contre 10, « Ouf ! De justesse », sans dé |
| **Le dé qui égale la valeur** (`pendragon`) | Un seul d20 contre la valeur **modifiée** de l'Attribut (le modificateur commun, de −20 à +20, s'y applique, jamais au dé). Le dé qui **égale** la valeur est un succès critique — un 1 n'a rien de particulier ; un 20 est un échec critique tant que la valeur reste sous 20 ; au-delà de 20, l'excédent est un **bonus de critique** ajouté au dé ; à zéro ou moins, l'échec est automatique et l'échec critique s'élargit. À l'étape « Préparer » : l'**opposition** (aucune, une valeur fixe, un adversaire dont le d20 se lance avec celui du personnage) et ses cinq issues — victoire, succès partiel, égalité, défaite, échec mutuel —, et la règle optionnelle qui réduit deux bonus de critique opposés. Les champs nommés dans `caracteristiques` n'ont ni effet critique ni croix d'expérience. **La case d'expérience** (`experience`, Attribut → case) se coche d'office sur un critique, sur un succès d'une passion (`passions`), et sur le trait opposé (`opposes`) après un échec critique de trait ; un succès ou l'échec critique d'une compétence la proposent au meneur. **Le test de Gloire** (`gloire`) : une case de « Préparer », contre Gloire / 1000 arrondie, sans Attribut. **Traits face aux passions** : un trait raté, ou qui perd une opposition, fait lancer aussitôt son opposé (`opposes`), qui décide de la conduite et de la case ; l'opposition « Conflit intérieur » oppose un trait à une passion du même personnage, et la passion ne se coche en opposition que si elle l'emporte. **Les actions de combat**, contre un adversaire : deux menus à « Préparer » (Attaquer, à outrance, Se défendre, Esquiver, Se désengager, Désarmer, Retenir ses coups, Charge montée) ; leurs modificateurs s'appliquent au jet (+10 en défense, +5 contre l'outrance, l'une annulant l'autre), Esquiver et Se désengager se lancent contre le Mouvement de la fiche, et la carte du tour de combat en tire qui frappe, avec quels dés, avec ou sans bouclier, et les suites (au sol, désengagé, désarmé, lance brisée). **La rixe** (p. 144-147) : Attaquer à mains nues, Percuter, Saisir et Se libérer se lancent avec la Rixe de la fiche, même ouverts depuis une arme, et cochent sa case ; à mains nues, les dégâts de Rixe (gifle : la moitié, +2D6 sur un critique) ; percuter juge la chute sur les dégâts lancés et blesse des dégâts de Rixe ; Saisir gagné ouvre une carte de la table 7.3 (valeur de la cible à dépasser, dégâts de Rixe sans armure au double, chute sans armure) ; Se libérer à −10/+10, contre la FOR de qui tient. **Les chevaux** (p. 139-150) : « À cheval » plafonne la valeur de base d'une arme à l'Équitation (p. 149) et, avec « Adversaire à cheval », applique l'avantage de hauteur (+5/−5) ; « Contrôler sa monture » est un test d'Équitation sans opposition (−5 monture non entraînée, moins les points perdus par le cheval) qui dit ce que le tour permet ; Piétiner se lance avec l'Équitation, l'adversaire à −5, et frappe des dégâts normaux du cheval (déduits de ses dégâts de charge, table 10.2) ; un cavalier qui tombe fait sa Chute contrôlée (table 7.4), dégâts de chute sans armure. **Planter sa lance** (p. 142) se lance avec la Lance, ne vaut que contre une Charge montée (sinon, une attaque ordinaire) et, gagnée, lance les dégâts du chargeur ou de sa monture (+2D6 à deux mains, sans bouclier) dans le cavalier ou dans le cheval, dont le surplus mortel passe au cavalier ; **Harponner** (p. 141), gagné, ne blesse pas mais lance la FOR du harponneur : réussie, la cible tombe, avec 1D6 de chute sans armure si elle était à cheval. **Le tir à distance** (p. 151-153) est un test sans opposition, avec portée, bouclier de la cible (table 9.4), couvert, vent, zigzag de la cible, cible immobile et surprise ; une volée tire deux fois à la moitié de la compétence ; la carte Tir lance les dégâts de l'arme de jet (« Personnage –1D6, Maximum 5D6 » enfin lu), l'armure seule les arrête, et une cible montée est localisée au 1D6 (1 à 4, le cheval) ; **Se mouvoir en zigzag** se lance au Mouvement (+5 sans armure). **Le destrier blessé** (p. 181) : un bloc de la carte du combattant suit ses points perdus sur la fiche du cavalier, rappelle à 5 points dans un round ses blessures et le contrôle du tour suivant à −(points perdus), et pré-remplit Contrôler sa monture ; le tir et la lance plantée y écrivent. **L'écurie** (p. 180-189) étend ce bloc aux cinq chevaux de la fiche, chacun complété par son type (tables 10.2 à 10.4) : la monture du jour, retenue sur la fiche, est celle que lit le combat monté (non entraînée : Contrôler à −5 d'office) ; premiers soins (Équitation 15 ou plus, CON/5), pansage (table 10.6 : −5 ou −10 aux tests d'Équitation jusqu'au maréchal-ferrant), épuisement (table 10.1) et la semaine. **Traits dirigés et Obsessions** : les lignes « Trait dirigé » de la fiche (« *Méfiant (roi Marc) » +5, « Peur (dragon) » +9) se relient à leur trait ; « Face à … » ajoute le modificateur au trait et l'ôte à l'opposé, et rappelle les effets d'une Obsession ; l'Honneur affronte une Obsession en conflit intérieur, et la table 4.1 récrit la ligne ; sous l'échec critique de Généreux, Confiant, Valeureux ou d'une Adoration, la carte « Naissance d'une Obsession » teste le trait opposé et, sur un succès, inscrit l'Obsession sur la première ligne libre. **L'Inspiration** : un test de passion réussi la fait naître (+5, +10 Enflammé ou pour l'Adoration), retenue sur la fiche ; liée au premier Attribut qui la reçoit (une compétence ou un trait), elle s'y applique ensuite, l'opposé d'un trait baissant d'autant ; « Fin de l'Inspiration » l'efface. Jamais lu comme une Sauvegarde : la tablette ouvre le panneau de jet | Pendragon : Charge 17, un 17 → succès critique ; Épée 20 (+4), un 16 → 20, critique |
| **Le tiers du seuil** (`malefices`) | Un seul d20 **sous ou égal** au seuil ajusté : la capacité composée, plus le modificateur commun (les **circonstances**, de −3 à +3), plus la **biographie** que règle la carte « Préparer » (`biographie`, −3 à +3). Une réussite à **un tiers du seuil ou moins**, arrondi à l'inférieur, est **particulière** — aucune sous un seuil de 6 ; un **1** est toujours une **réussite critique**, un **20** toujours un **échec critique** ; il n'y a pas d'échec particulier. Les lames du Destin de la fiche (`lames`) sont lues **en tête de la case** — l'orientation qui suit ne compte pas : la **Chance** change le 20 en échec normal, la **Mort** le 1 en réussite particulière, les deux ensemble s'annulent ; le meneur décoche la Chance quand elle a sauvé le personnage d'un grand danger. Sous le résultat, **« Relancer — 1 point de Destin »** dépense un point (`destin`) et relance une seule fois. Avec `constitution` et `aptitudesPhysiques` (pilote 2.1.0), un jet sur les Aptitudes physiques perd 1 à 8 points de seuil sous une Constitution de 9, jamais sous zéro (p. 230) ; la carte affiche « Constitution −N ». Depuis la tablette, la capacité se lance telle quelle et se juge de même. Le menu **Affrontement** (pilote 2.2.0, `habilete`) : l'**attaque au contact** se jette sous la moyenne des Aptitudes physiques (baissées par la Constitution) et de l'Habileté, arrondie à l'inférieur ; la **défense de la cible** s'y reporte (réussie −3, critique −6, échec critique +3), à distance aussi ; la **défense** se corrige selon l'Habileté de l'attaquant (+3 à 5 et moins … −3 à 15 et plus) et n'a pas de réussite particulière (p. 225-227) | Maléfices : Annette, Culture générale 12, ignare −3 → seuil 9 ; un 7, réussite ; un 3, particulière (p. 224). Antonin : défense 15 − 2 = 13, un 10 la réussit ; l'attaque passe à 13 + 1 − 3 = 11 (p. 226) |
| **La lame sous la caractéristique** (`malefices` : `spiritualite`, `rationalite`, `lameSecrete`, `fluide`, `mpmb`, `mpmn`, `grandJeu`) | Pas de dé : une **lame du Grand Jeu**, tirée par le panneau ou saisie telle que le joueur l'a tirée, vaut son chiffre romain à l'endroit, 23 moins lui à l'envers. La **confrontation** la compare à la Spiritualité ou la Rationalité moins le degré (0 à 5), plus l'ajustement du meneur (−1 à +1) : réussie, + degré ÷ 2 arrondi au supérieur (la valeur 1 en ajoute un) ; perdue, − degré. Un arcane majeur des lames du Destin (lame cachée comprise) ajoute son effet, secret pour le Fluide et les modificateurs de pratique. Le **Grand Art** additionne le Fluide, le modificateur de la magie, le bonus des participants et des supports contre le Seuil de pratique ; une lame d'effet secondaire par participant ; « Préparer la confrontation » en règle le degré. **Chez le meneur seul** : ces cartes ne paraissent pas sur la tablette | Maléfices : Bastien, Spiritualité 12, degré 2, la Lune Noire à l'endroit (18) : −2 ; Odette, le Grand Livre à l'envers (3) sous 7 : +1 et +1 Fluide secret (p. 238-239) ; l'amulette de Bastien, 7 contre 11 (p. 246-247) |
| **Succès par tranche de 4** (`penombre`) | Les deux composantes du seuil désignent l'**harmonique** (un champ qui vaut « D8 ») et l'**atout** gratuit (son niveau) ; elles ne s'additionnent pas. Chaque dé, de tailles différentes, donne un succès par tranche de 4, comparés à la difficulté réglée à l'étape « Préparer » (avantages, désavantages, effet magique). Les jetons du lancer (atout de plus, D20 merveilleux, action collégiale, effet magique) se paient sur la conscience (`conscience.actifs`) ou la réserve collégiale (`reserveCollegiale`) ; sous le résultat : relance, issues, fausse note, envolée et merveille (`partition`, `timbre`). Voir le [guide Pénombre](54-Jeu-Penombre.md) | Pénombre : Âme D8 + un atout de niveau 2 → 1D8 + 2D6 |
| **Somme contre le nombre cible, et l'Effet** (`traveller`) | Les deux composantes du seuil désignent la **caractéristique** (son niveau donne le MD, table p. 9) et la **compétence**, facultative : son niveau, **0 par une autre spécialité** du même domaine (sauf Profession), ou **MD−3** sans formation, réduit d'un point par niveau de **Polyvalent**. Un niveau de compétence est un **texte** : une case vide (non formé) n'est pas un 0. L'étape « Préparer » règle la difficulté, le **Coup de pouce** ou le **Coup du sort** (trois dés, on garde les deux meilleurs ou les deux pires), la durée (±2), les actions simultanées (+2 à la cible chacune), la chaîne de tâches et les autres MD ; sous le résultat, l'**Effet**, son sens et le MD qu'il donne au test suivant, que « Reporter » porte au prochain jet. Voir le [guide Traveller](54-Jeu-Traveller.md) | Traveller : DEX 10 et Furtivité 0 → 2D + 1, 8+ |
| **Somme sur des paliers** (`argyropee`) | Un **d10 lu de 0 à 9** (le 10 du dé est son zéro) s'additionne à la compétence ; l'étape « Préparer » choisit le **métier** dont relève la compétence (aucun par défaut : son bonus, 0 à +5, ne s'ajoute que s'il est choisi), le **modificateur** du Conteur (−5 à +5 par source, cumulées sans plafond) et les **aidants** (+1 chacun, +5 au plus). Le total se lit sur cinq paliers fixes : 0 ou moins échec critique, 1-7 échec, 8-9 réussite partielle, 10-14 réussite, 15 et plus réussite critique. Sous le résultat, le **Panache** de la fiche (`panache`) s'ajoute au dé, point par point, jusqu'à 9 ; les boutons disent ce que chaque palier coûte. Les métiers proposés sont ceux de la fiche (`metiers`) qui portent un nom ou un bonus. **Action complexe** : d'autres compétences de la même section, cochées à « Préparer », donnent leur moyenne arrondie à l'inférieur ; un échec se relit avec la seule meilleure (8 ou plus : partiellement ratée). **Test en opposition** : le score de l'adversaire, un d10 pour lui à chaque lancer, 1 succès par réussite (2 sur un critique), le premier à 5 l'emporte, égalité si les deux y arrivent ensemble ; « Adversaire PNJ » tire son degré au d6 à chaque manche. **Faveur divine** (`faveur`) : cochée avant le jet, deux d10, le meilleur gardé, une prière comptée sur Sciences religieuses. **La journée** : Réveil (1d10 + 10 + `panacheBonus`, + l'offrande de la Guigne), repas +3, collation +1, **Exubérance** (tout le Panache, 3 au moins, `sante` à 0 ou plus, second clic). **Magie** (`magie`) : un sort de la fiche, 1 point avec lueur, 2 sans, 1 pour une double humeur ; au sort qui porte le Panache magique du combat à 7, un d100 ≤ 20 coche la silenciada. Au pupitre, le mode **Argyropée — test de PNJ** tire 1d6 (÷ 2 hors compétence privilégiée) + carrière + d10, et la carte **La Guigne** (`guigne`) montre le Panache dépensé aux tests depuis le réveil et offre 3 points au prochain réveil | Argyropée : dé 7 + Serrurerie 3 + Malandrin 2 = 12, réussite ; Commerce 3, dé 1 + 4 Panache = 8, réussite partielle (livre 2, p. 44-45, 85) ; PNJ, compétence non privilégiée, d6 = 5 → 2, d10 = 0 : échec (p. 185) |
| **D100 et doubles** (`deltaGreen`) | Un **d100 sous les chances**. Le menu du jet propose les compétences (la spécialité à la suite du nom : `libelleEnPrecision`), les caractéristiques et la SAN ; une caractéristique déclarée dans `caracteristiques` se multiplie par 5 avant le bonus ou le malus. Les chances modifiées restent entre **1 et 99 %** (le panneau dit quand il les ramène). **Réussite critique** sur 01 ou un double (11, 22… 99) sous les chances ; **échec critique** sur 00 ou un double au-dessus ; le résultat se dit avec ces mots. Une compétence à **0 %** ne se tente pas : le bouton reste gris. Au pupitre, le mode « seuil » s’ouvre sous 50 % et lit le dé sur la même échelle | Delta Green : Armes à feu 50 %, dé 33 → réussite critique, 55 → échec critique ; FOR 15 → 75 %, − 20 % → 55 % (*Manuel de l’Agent*, p. 18, 43-44) |
| **D100 et Degrés de Réussite** (`warhammer`) | Un **d100 sous la valeur** : une Caractéristique, ou une Compétence, qui y ajoute ses Augmentations. Une ligne libre de la fiche dit la sienne par son nom : « Projectiles (Arc) », la Capacité de Tir. Une Compétence **de Base** vide se teste sur sa Caractéristique ; une **Avancée** sans Augmentation ne se propose pas. **01-05 réussit toujours, 96-00 échoue toujours.** Le résultat dit la ligne du livre et les **DR** : dizaine de la valeur moins dizaine du dé. Au pupitre, le modificateur est la difficulté : il s’ajoute à la valeur. Au panneau, sept boutons pour la difficulté (ils se combinent), l’Avantage, le Soutien et un réglage libre. Chez le meneur, **« Test opposé à »** lance aussi le dé de l’adversaire : le plus haut DR l’emporte, même si les deux échouent. Le dé d’un autre personnage de joueur attend : « Lancer sa défense » ou « Saisir le dé ». Au poste, **« Dé déjà lancé »** prend un dé jeté sur la table. Pendant un combat, l’Avantage et les États du personnage se lisent sur le plateau : le malus général est coché d’office, celui qui ne touche que la vue, l’ouïe ou le déplacement se coche, et seul le pire compte. Sous le résultat, au poste comme sur la tablette, un point de **Chance** relance un échec (une fois par Test) ou ajoute +1 DR, tant que le coup n’est pas porté. La carte **« Chance, Destin, Détermination, Résilience »** compte les points et nomme ce qu’ils achètent ; les effets se jouent à la table. Un point de Destin ou de Résilience est perdu pour de bon : GM-OS demande confirmation. « Début de séance », dans le bandeau, remonte la Chance au Destin | Warhammer (4e édition) : Athlétisme 34, + 20 au pupitre, dé 21 → « Succès, DR +3 » (livre de base, p. 118, 149-155, 170-172) |
| **SAN, rupture, accoutumance, opposition et amélioration** (`deltaGreen`) | Dans la carte des suites du jet : perte réussite/échec, minimum/maximum critiques, nouveau SR = SAN − POU, rappels des folies et des troubles, trois coches d’accoutumance avec coût permanent. Opposition sur deux jets ; échec de compétence coché (hors Inconcevable), puis 1D4 et décoche après la partie. À 1–2 PV, inconscient ; à 0, mort. Sur la carte de combat, les sept armes de la fiche portent dégâts, létalité et critiques ; couvert et protection finale sont confirmés par le meneur. Complications au choix, application unique. Les mots du livre suivent le résultat au journal et à la table. Voir [Delta Green](54-Jeu-Delta-Green.md) | SAN 50, SR 40, POU 10, perte de 10 → SAN 40, SR 30 et un trouble ; létalité 15 %, dé 80 → 8 + 10 = 18 dégâts ; critique à l’attaque → 30 % et dégâts 36 en cas d’échec |
| **Réserve à succès et déclencheurs** (`degenesis`) | La réserve (attribut + compétence, `reserve.composantes`) réussit chaque dé sur `dice.successThreshold` (4). L'étape « Préparer » choisit la difficulté du livre en succès requis, ajoute les **modificateurs en dés** (portée, déplacement, obscurité…) et l'**Égo dépensé** (`ego`, retiré de la fiche au lancer) ; chaque Traumatisme de `traumatismes` retire un dé ; au-delà de 12 dés, le surplus devient des succès d'office. Le résultat dit la réussite et ses **déclencheurs** (bien … légendaire), ou l'**échec critique**. **`combat`** (pilote 2.1.0) : pour une compétence d'`attaques`, l'arme de la fiche (`armes` : dégâts, maniabilité ajoutée aux dés, propriétés), puis au résultat la cible, sa défense passive ou active (`defenses`, lancée depuis sa fiche, une action du round), et les dégâts nets — F (`force`), déclencheurs, Potentiels, une seule des `armures` — portés aux pistes. En combat, le jet dépense une action du round et la première reçoit l'Égo de l'initiative. **`maxima`** (pilote 2.2.0) : la carte « Maxima » de la fiche — branches exclusives d'Égo et de Sporulation (`branches`, déduites ou déclarées), Égo maximal écrit dans `ego.champ` sans remplir la jauge, les autres maxima comparés aux jauges de `combat.statsToTrack`. **`reserves`** (pilote 2.2.0) : les compétences de chaque attribut, pour lancer la réserve d'un adversaire en **confrontation** ; l'aide, la combinaison de tests et l'action complexe n'ont besoin d'aucune clé. **`contamination`** (pilote 2.3.0) : la carte « Sporulation et Brûlure » — jauge `sporulations` (permanentes sous la clé cachée de la fiche), test du Germe sur la branche des maxima, exposition sur `resistance`, EX, Brûlure (`ego`, `egoMax`) ; la stimulation se propose aux jets selon `sens` (Muse), `social` (Unité), `mental` et `physique` (Gloire), `resistance` (Bion), `attributs` (Discordia, dans l'ordre du d6) ; `potentiels` (nom et niveau) se choisissent au jet. Voir le [guide Degenesis](54-Jeu-Degenesis.md) | Degenesis : INS 2 + Dressage 1 → 3 dés, difficulté 2 |
| **Réserve à paires de 10 et dés de Soif** (`vampire`) | La réserve (attribut + compétence, `reserve.composantes` ; la compétence est facultative, et le second trait peut être un attribut ou une discipline, nommée par `libelleSur`) se lance en d10, chaque **6+** réussit et **chaque paire de 10 vaut quatre réussites**. La Soif de la fiche (`soif`) **remplace** autant de dés ordinaires par des dés de Soif. L'étape « Préparer » choisit la difficulté du livre en réussites requises, la **spécialité** (+1 dé, son texte rappelé), les **dés du conteur** et le **jet de jauge** — coché, ou reconnu quand un champ de `jauges` (Volonté, Humanité) est retenu : aucun dé de Soif. Le **test d'Exaltation** s'y lance aussi (un dé, ou deux en gardant le meilleur) et monte la Soif sur un échec. Le résultat dit **victoire, victoire critique, triomphe brutal, échec, échec bestial ou échec total**, la marge et la victoire à la Pyrrhus possible ; un échec bestial tire sa **Compulsion**. La **Volonté** (`volonte`) relance jusqu'à trois dés ordinaires choisis, une fois, et se décompte de la fiche. **Les dégâts case par case** (`degats`, 17/11) : deux champs de marques « X » puis « / », reliés aux cases de la fiche HTML ; la porte des dégâts lit le type du coup (superficiels divisés par deux, aggravés, Volonté), une jauge pleine rend **Affaibli** (−2 dés aux familles de `groupes`) et change chaque nouveau niveau en « X » ; la Santé et la Volonté comptent les cases sans « X », et la relance coche un « / ». « Régénérer » efface des « / » par test d'Exaltation selon `puissance` ; « Début de partie » efface ceux de la Volonté (`recuperationDeVolonte`). **« Appliquer à [cible] »** (06/12) : sur un coup aggravé de lame ou de balle, l'**armure** de la cible (la plus forte protection du catalogue dans son Sac à dos, corrigeable) change autant d'aggravés en superficiels divisés par deux (p. 304) ; un coup qui tombe sur une Santé déjà pleine propose la **blessure incapacitante**, 1d10 + les « X », au tableau p. 303. Voir le [guide Vampire](54-Jeu-Vampire.md) | Vampire : Dextérité 3 + Mêlée 2, Soif 2 → 5 dés dont 2 de Soif, difficulté 3 |
| **d20 + caractéristique contre la difficulté** (`coc`) | Une composante, choisie parmi les caractéristiques, les attaques et les armes nommées (`motif`). L'étape « Préparer » règle la **difficulté** du livre ou la **DEF** de la cible (`attaques`), les **conditions** (±2, ±5, ±10), les **aides** (+2), le **dé bonus** ou **malus** (deux d20, le meilleur ou le pire), le pire **état préjudiciable**, les **plages critiques**, *prendre son temps* (10) ou le mode *rapide et furieux* ; l'état de l'**échelle de santé** (`sante`) retire son malus aux actions physiques (`physiques`), le **blues** joue sur la VOL et les interactions (`evolution`). Après : l'**échelle du héros** (+2, +5, Légende +10) et l'échelon gagné sur un critique. `des: '3d6'` passe à l'option du 3d6. `dommages` ajoute les DM de l’arme, la FOR et le critique fixe puis transfère le coup à une cible, RD retirée une fois ; `suivi` affiche la DEF effective et propose les conséquences CON/action perdue/inconscience, persistantes et confirmées par le meneur ; `pnj` prépare les rôles, leurs budgets, Pulp explicite 4/12/24 et les bandes (une touche retire un membre sans DM, surnombre en conditions). `heroisme` propose Init./DEF/DM/mouvement et Légende, avec un débit et une expiration ; `psychisme` prépare l’événement de VOL, son choc et sa séquelle, avec confirmation du meneur, sans seconde jauge ; `voies` relie les rangs enregistrés à un premier ensemble officiel de capacités, choisies pour le contexte du test, source/page et aperçu visibles sur PC et Hub. Voir le [guide COC](54-Jeu-COC.md) | COC : AGI 3, 8 au dé → 11 contre 10, réussi |
| **Réserve et dés de risque** (`shadowrun`) | La réserve (compétence + attribut, `reserve.composantes`) ne change jamais, sauf les deux dés de la **spécialisation**. L'étape « Préparer » règle le **seuil** du livre, les **dés de risque** — la table « Combien prendre de dés de risque ? » en raccourcis, l'action **normale** par défaut —, la **RR** (proposée d'après `rrDesCompetences`), la **situation** (avantage, désavantage), l'**avantage payé** d'un point d'Anarchy (`anarchy`), la **blessure légère récente** et le **test de magie** (l'`essence` annule des succès) ; une blessure grave (`blessures`) impose le désavantage, une incapacitante interdit le test. Le résultat dit les **succès nets**, la **complication** et l'Anarchy qu'elle rapporte ; **Relancer** coûte un point et garde la complication du premier jet. `risqueAlternatif` passe aux dés spéciaux de la p. 72. Voir le [guide Shadowrun](54-Jeu-Shadowrun-Anarchy.md) | Shadowrun : Armes à distance 7 + Agilité 4 → 11 dés, 7 de risque, RR 1 |
| **Drain, dérivés et Matrice** (`shadowrun.suivi`, `derives`, `matrice`) | Drain confirmé après le jet et son éventuelle relance : origine conservée après aggravation, soins interdits au drain, repos et fin de narration explicites. Réserves/seuils proposés avec dérogation, protections déclarées, Anarchy sans plafond, suites d’Essence confirmées. Piratage : cible, Firewall, accès, backdoor et mode ; risque minimum et surveillance persistante, redémarrage +1 h hors ligne pour les malus. Hot-sim : avantage en cybercombat et biofeedback mental létal. [Guide Shadowrun](54-Jeu-Shadowrun-Anarchy.md) | Aucun → Administrateur : Firewall +2 avant backdoor ; Anarchy 99 → 100 |
| **Planification, opposition et rigging** (`shadowrun.table`, `opposition`, `rigging`) | Crédit des succès et flashback personnel/collectif confirmés par le meneur, reçus persistants contre le double débit. En narration totale, +1 Menace par utilisation d’Anarchy, désastre confirmé sur dépassement strict. Opposition générale à égalité sans vainqueur, départage par initiateur si nécessaire, règles de tir et mêlée ; moyenne des seconds rôles et profils à la volée. Véhicule et rigger séparés, priorité des modes, équipement, hot-sim en Pilotage, Autopilote seul et biofeedback selon la case cochée. [Guide Shadowrun](54-Jeu-Shadowrun-Anarchy.md) | Planification 4 − flashback 2 = 2 ; 4 contre 4 indécis ; Structure 4 + Blindage 2 → 6/10/14 |
| **Cinq niveaux sur les chances modifiées** (`runequest`) | Un d100 sous l'aptitude retenue (une seule composante). L'étape « Préparer » règle la situation, l'augmentation, la nouvelle tentative (−25) et l'aptitude adverse — au-delà de 100 %, l'excédent se retire aux deux camps. Une caractéristique nommée dans `caracteristiques` se teste ×5 à ×0,5 ou sur la table de résistance. Critique et spéciale au vingtième et au cinquième, échec critique dans les 5 % des chances d'échec, 01-05 et 96-00 toujours ; le résultat se nomme comme le livre. Après : trancher l'opposition, localiser le coup (au meneur, les PV maximum de la zone lus sur la fiche de la cible choisie, via `localisations`), servir le jet d'augmentation. Une attaque avec une arme que le pilote nomme dans `armes` prépare ses **dégâts** : l'arme et le `bonusAuxDegats` (moitié pour une arme lancée, aucun pour un arc), les dégâts spéciaux d'une spéciale, le maximum sans armure d'une critique, et la case de la table des parades ou des esquives ; le coup porté reçoit ce qui passe. Avec `magie`, le jet **paie un sort** selon son niveau (PM, ou PR du culte du sort ; rien sur un critique runique) ; avec `progression`, une Rune ou une Passion **inspire** une aptitude pour toute la situation (+50/+30/+20, malus proposés sur un échec) et une réussite **coche l'expérience**. `derives` propose les **attributs calculés** à côté du test, et `progression` la carte **La saison** : la fin de saison (1D100 + catégorie, +1D6 ou +3, « Confirmer »), l'entraînement, la recherche, le gain de POU et des caractéristiques ; avec `saison` (2.6.0), un entraînement se paie sur les lunars de la fiche, et le cockpit ouvre le **Temps sacré** de la campagne : sept phases dans l'ordre du livre (p. 420-427), chaque ligne lancée puis confirmée, lunars, niveau de vie, rançon, âge et caractéristiques écrits, bilan de l'année gardé avec la campagne. Voir le [guide RuneQuest](54-Jeu-RuneQuest.md) | RuneQuest : Épée large 65 %, +20, −10 → 75 % (critique 01-04, spéciale 01-15) |
| **Symbaroum jusqu'au bout** (`symbaroum`) | Sur un d20 sous un Attribut : la **nature du test** (Test, Attaque, Défense — la Défense se jette sur sa valeur secondaire). Après une attaque réussie, **les dégâts** de l'arme de la fiche (Avantage +1D4, Attaque parfaite +1D6) moins la protection fixe du PNJ, et la Résistance à la douleur ; après une Défense ratée, **encaisser** : les dégâts fixes du PNJ moins la protection lancée, retirés de l'Endurance — à 0, mourant. Le 1 et le 20 n'ont **pas de critique de base**. Cartes **Endurance et agonie** (Test de mort, soins, Medicus par rang), **Corruption et Stigmates** (sources, Stigmates du Tableau 24, Ombre), **Le tour de combat**, **Bourse** (thalers, shillings, ortegs), et au meneur **Valeurs dérivées**, **Création et progression**, **Voyage** (Tableau 26) et **Règles optionnelles**, retenues sur la campagne : Mort subite, dégâts critiques, attaques parfaites (confirmées ou non), relances contre l'Expérience ou la Corruption. Voir le [guide Symbaroum](54-Jeu-Symbaroum.md) | Symbaroum |
| **Star Trek jusqu'au bout** (`starTrek`) | À l'étape « Préparer » : la **nature** de la tâche (Tâche, attaque au corps à corps — Audace + Sécurité, difficulté 1 —, à distance — Maîtrise + Sécurité, difficulté 2), la **marge de complication** (20 à 16–20), la tâche **en opposition** (les réussites du réactif font la difficulté), les **assistants** (un d20 chacun, à leur seuil, comptés si le personnage réussit ; le deuxième et les suivants coûtent 1 Impulsion), l'**aide du vaisseau** (système + fonction, lue dans le module Bataille spatiale, ou saisie), l'**Occasion parfaite** (1 Détermination : un dé vaut 1). Après : **repousser une complication** (+2 Menace), la **réussite mitigée** (au meneur), l'**Éclair d'inspiration** et **Viser** (relances), l'Impulsion du réactif, la **blessure** infligée (gravité, +2 Impulsion par point, létale +1 Menace). Cartes **Stress et blessures**, **Le tour de conflit**, et au meneur **Réputation de fin de mission** et **Création et progression**. Voir le [guide Star Trek](54-Jeu-Star-Trek.md) | Star Trek |
| **Critique, complication** (`critique`, `complication`) | Les faces qui comptent double, ou qui compliquent | 2d20 : 1 et 20 |
| **Spécialisation** (`specialisation`) | Une case au jet : cochée, **chaque dé inférieur ou égal** à la composante nommée (la Fonction) compte double, comme le critique. C’est le joueur qui sait si la tâche entre dans une de ses spécialisations | Star Trek : le Focus de l’édition anglaise |
| **Difficulté** (`difficulte`) | Le nombre de réussites à atteindre, réglable avant de lancer. **Jamais sur un jet d'un seul dé** : à 0 tout réussirait, à 2 tout échouerait — la revue de la Forge le refuse | Dune : de 0 à 5 |
| **Modificateur du seuil** (`modificateurDuSeuil`) | Sur un seuil qu'on jette **dessous**, à l'étape « Préparer » : un curseur **Modificateur** qui s'ajoute au seuil, et avec `opposition` une case pour la **valeur adverse**, retirée de la référence. Les deux s'additionnent, et le calcul se lit sous « Seuil » ; le journal les redit avec le jet. Avec `avantage`, une case **Avantage tactique** ajoute au seuil et rappelle ses dégâts après le lancer, **sans second dé** ; le sélecteur « Tirage » s'appelle alors « Deux dés, le meilleur / le pire » | Symbaroum : de −5 à +5, et 10 moins l'Attribut adverse — `12 + (10 − 13) = 9` ; Avantage tactique +2 et +1D4 aux dégâts |
| **Sens** (`sens`) | Réussir **sous** le seuil, ou **au-dessus** | Cthulhu Hack : sous ; NOC : au-dessus |

**Avantage / Désavantage** n'apparaît que là où un seul dé décide : sur une réserve, il n'y a pas
de « meilleur dé ».

**Le résultat** dit le nombre de réussites sur une réserve, et **le calcul** sur un jet qui se
tranche d'un seul dé (Sauvegarde, pourcentage, Table des Bonus).

**L'excédent** d'un jet réussi alimente la réserve qui paie les dés (l'Impulsion de Dune). Ce que
la réserve, **pleine**, ne peut pas garder reste sur le test : « **Dépenser un point** » sur ce test,
ou « **Verser à la réserve** » quand elle a fait de la place — sinon il est perdu, et c'est dit.

### Demander un jet au joueur, lancer en caché — 11/11/2026

Deux gestes de meneur, **communs à tous les jeux** : aucun pilote n'a rien à déclarer. Ils
vivent dans l'étape **3 · Lancer les dés** de la fiche, chez le meneur seulement.

![« Demander à Wilson », « Jet caché » et la liste des demandes, chez le meneur](./captures/jet-demande-au-joueur.jpg)

**« Demander à (personnage) ».** Le meneur compose le jet comme s'il allait le lancer — les
valeurs retenues, la difficulté, le modificateur —, puis le **demande** au lieu de le lancer.
La tablette du personnage, **et elle seule**, affiche alors « Le meneur te demande un jet » avec
le jet en grand et un bouton **Lancer** ; fiche fermée, la bannière paraît en haut du Hub.
« Lancer » ouvre l'onglet « Lancer un test » **déjà composé** : le joueur peut encore ajouter
ce que son jeu lui permet (dés achetés, avantage…), puis lance lui-même. Le résultat revient
au meneur comme tout jet de tablette, et la demande passe à **« lancé »**.

- **Le résultat, sous vos yeux** (11/11) : une carte **« Jet demandé »** paraît en haut à droite
  de l'écran du meneur, dans la colonne des alertes de message — le personnage, le jet, le
  verdict en couleur et le détail des dés — et s'efface seule **au bout de 5 secondes** (le « ✕ »
  la ferme avant). Seuls les jets **demandés** l'ouvrent, et seulement chez le meneur.
- **Un jet dû, rappelé par une jauge** (11/11) : une jauge de Clock-OS peut porter « au bout,
  rappeler : … » ; arrivée au bout, le rappel paraît au cockpit — voir
  [Clock-OS](./36-Clock-OS-horloges-et-jauges.md), « Au bout, rappeler ». On y répond en demandant le
  jet ici, puis **Fait**.
- **Demandes en cours**, sous les boutons : celles qui attendent, avec **Annuler** (la bannière
  disparaît de la tablette), puis les trois dernières closes.
- **Un jeu à Sauvegarde** (Cthulhu Hack) : la tablette n'a pas de test à composer ; le meneur
  demande donc **la Sauvegarde** retenue, avec l'avantage choisi. Sur la tablette, son bouton
  porte la mention « demandée », et c'est toujours le meneur qui la résout.
- La demande voyage **dans le fil des messages** : elle revient à une tablette rechargée, et
  reste ouverte après un redémarrage de GM-OS tant qu'elle n'est ni lancée ni annulée. La
  messagerie, chez le meneur comme chez le joueur, garde la trace avec **le résultat** :
  « ✓ Jet reçu : Agilité — Réussite partielle — dé 8 + compétence 0 = 8 » ; ou « Demande annulée ».
- Grisé tant que le jet n'est pas composé, et quand **Jet caché** est allumé : le joueur
  verrait son propre résultat.

**« Jet caché ».** L'interrupteur transforme « Lancer » en **« Lancer en caché »** : le résultat
s'affiche chez le meneur, s'inscrit au journal sous « Jet caché : … », et **rien ne part à la
table** — ni tablette, ni Player Hub, ni projection ; rien ne dit qu'un jet a eu lieu. Il reste
une simple trace du journal, même sur une réussite particulière : il n'entre pas dans le récit
que résume l'IA, sauf si le meneur l'y remonte à la revue de séance. Ce que le jet **écrit** sur
une fiche ou sur une réserve de table (l'Impulsion de Dune) s'écrit quand même : la réserve est
commune. Au pupitre de dés, le même interrupteur : voir [Dice-OS](./34-Dice-OS-le-pupitre.md),
« Le jet caché ».

Le panneau du Voyageur de Rêve de Dragon porte les mêmes trois éléments.

---

## Les réserves de table (`ressourcesDeTable`)

Des réserves qui appartiennent **à la table**, pas à un personnage : six joueurs n'ont pas six
Impulsions. Elles vivent **campagne par campagne**, s'affichent dans le **bandeau des réserves**, et
chaque mouvement s'inscrit au journal de séance avec ce qui l'a causé.

| Réglage | Ce qu'il change |
| :--- | :--- |
| **Propriétaire** (`proprietaire`) | Les joueurs (icône 👥) ou le meneur (icône 👑). Il décide aussi, par défaut, qui la voit et qui la manipule |
| **Visible aux joueurs** (`visibleAuxJoueurs`) | La réserve apparaît sur les tablettes. Une Menace peut être publique sans être aux joueurs |
| **Manipulable par les joueurs** (`manipulableParLesJoueurs`) | Les joueurs la font bouger eux-mêmes, depuis leur tablette |
| **Plafond** (`max`) | Absent : sans plafond (la Menace). Présent : la réserve se dessine en segments |
| **Fin de scène** (`erosionFinDeScene`) | Ce qu'elle perd quand vous appuyez sur **« Fin de scène »** |
| **Début de séance** (`erosionDebutDeSeance`) | Ce qu'elle perd quand vous appuyez sur **« Début de séance »** — la soirée de jeu, pas le temps du récit |
| **Nouveau scénario** (`remiseAuDepartParScenario`) | Elle revient à son départ quand vous appuyez sur **« Nouveau scénario »** (une confirmation dit ce qui sera remis) |
| **Départ par personnage** (`departParPersonnage`) | « Nouveau scénario » remet la réserve à ce nombre **fois les personnages joueurs** de la campagne, et la confirmation dit le calcul. Star Trek : 2 Menace par personnage (p. 264) |
| **Report du manque** (`reportSurEpuisement`) | Ce qu'elle ne peut pas payer **alimente une autre réserve** : à zéro d'Impulsion, un dé acheté se paie en Menace |
| **Paiement au choix** (`paiementAuChoix`) | Avec un report : à l'étape « Lancer les dés », **« dont en Menace »** fait payer tout ou partie des dés achetés sur le report, même quand la réserve suffirait. À zéro, la règle d'avant. Le journal dit « payés en Menace par choix » |
| **Une valeur nommée** (`libelles`) | Chaque valeur, de `min` à `max`, a un nom que le bandeau affiche à la place des segments ; les boutons − et + passent d'un nom au suivant | Nephilim : Lieu magique (Plexus de Feu… Nexus), Conjonction et son intensité |
| **Plafond lu sur une autre réserve** (`maxSur`) | Le plafond est la valeur courante d'une autre réserve de table : la Jauge de Traque de Nephilim plafonne au **Seuil RK** du lieu, que le meneur règle au bandeau en changeant de lieu |
| **Débordement** (`debordement`) | À son plafond, elle **se vide** et une autre réserve monte : à cinq gouttes, le Fiel passe en Menace. Le reste d'un gain continue de remplir la jauge vidée |

**Rien ne devine quand une scène finit ou qu'une séance commence** : ces trois gestes sont des
boutons, au meneur. Ils n'apparaissent que si une réserve du jeu en déclare l'effet.

---

## La fiche du groupe (`ficheDeGroupe`)

Certains jeux ont **un personnage de plus, commun à toute la table** : la Cabale de NOC. Sa fiche
vit sur la **campagne**, pas chez un joueur. Il n'entre donc ni dans l'initiative ni dans le
panneau de jet, mais chacun le voit et le remplit.

- **Chez vous :** la carte de campagne du cockpit porte un bouton **« Fiche du groupe »**. Il ouvre
  la fiche HTML du groupe, branchée comme celle d'un personnage (« Relier » ou « Créer une fiche »).
- **Sur une tablette :** un onglet au nom du groupe, à côté de « Ma fiche ». Ce que le joueur y
  écrit remonte chez vous.
- **Son nom** est celui qu'on écrit dans le champ « Nom » de sa feuille.

### Puiser dans le groupe au jet (`apports`)

Un pilote peut dire ce que le groupe **apporte aux jets** des personnages. Le panneau « Lancer un
test » montre alors une section **« Puiser dans la … »**, une ligne par apport :

| Réglage | Ce qu'il change |
| :--- | :--- |
| **Effet** (`effet`) | Des **dés** de plus dans la réserve, un **bonus** ajouté au résultat, des **1 annulés** après le lancer (`annuleLesUns` : seuls ceux qui servent se dépensent), ou des **degrés** ajoutés à la cible avant le ×10 (`degres` : la Stase et l'Effet Mnémos de Nephilim, dépensés quel que soit le résultat) |
| **Par point** (`parPoint`) | Ce que rapporte un point : trois dés pour un point d'Espoir de la Cabale |
| **Selon le Talent** (`parPointSelon`) | NOC : à partir de Ferveur 4, chaque point d'Espoir personnel donne autant de dés que la Ferveur ; l'Espoir de la Cabale garde son rendement propre |
| **Épuisement** (`epuisement`) | `piste` : la piste de la feuille du groupe descend (l'Espoir). `scenario` : une réserve rechargée par **« Nouveau scénario »** (les dés d'un Domaine) |
| **Stocks** (`stocks`) | Où se lit chaque stock sur la feuille du groupe |
| **Composante** (`composante`) | Le stock suit ce que le personnage a retenu : le Domaine du Héros choisit le Domaine de la Cabale |
| **Par jet** (`maxParJet`) | Combien de points au plus sur un même jet — un seul point d'Atout ou de Vécu chez NOC |
| **Seulement pour** (`si`) | La réserve ne se propose que si le champ retenu au jet vient de ces sections, ou est l'un de ces champs : la Stase de Nephilim au lancer d'un sort de Magie, l'Effet Mnémos à un test de Vécu |
| **Stock libéré** (`horsPlafondSi`, sur un stock) | Ce stock échappe à la limite par jet quand le personnage retient un champ précis : l'**Atout Capital** de NOC se dépense sans limite, mais seulement sur le Talent **Fortune** |

Rien ne se dépense avant **Lancer**, et l'on ne peut pas engager plus qu'il ne reste. Un bonus se
dit à côté des réussites (« 3 réussites (dont +1 Cabale) »).

**La recharge du groupe** (`nouveauScenario`, sur la fiche du groupe) : ce que sa feuille regagne à
**« Nouveau scénario »**, avec les mêmes mouvements que ceux des Héros — chez NOC, l'Espoir revient
au niveau de l'Atout Credo, le Vécu aux Légendes, la Singularité à l'Observatoire. La confirmation
du scénario le nomme.

---

## Les gestes sur chaque Héros (`gestesDesHeros`)

Certains gestes de table **écrivent sur la fiche de chaque Héros** de la campagne d'un seul clic.
Le bandeau des réserves les propose au meneur — et il paraît pour eux seuls, même dans un jeu
sans réserve de table ; les plus lourds ouvrent d'abord un **aperçu, Héros par Héros** (« Trauma 3 → 6 (+3, folie 1) »), puis **« Appliquer »**. Seules les fiches qui
changent sont écrites.

| Geste | Ce qu'il fait | Exemple |
| :--- | :--- | :--- |
| **Moment de calme** (`momentDeCalme`) | Un bouton au bandeau. Des réserves de table bougent, chaque Héros récupère dans l'ordre déclaré, des cases se décochent (`leve`). Une **récupération amputée** (`amputation`) se dit sans s'appliquer : le joueur choisit où la reprendre | NOC : −1 Fiel, Espoir +1 + Extase, −1 à chaque jauge de péril, Fatigué prend fin ; le Soupçon dit les 2, 4 ou 6 points à reprendre |
| **Fin de scène** (`finDeScene`) | Le bouton « Fin de scène » ouvre un **aperçu**, puis écrit chaque fiche ; les réserves qui s'érodent en fin de scène s'érodent avec | Symbaroum : la Corruption temporaire revient à 0, la permanente reste |
| **Bonne nuit** (`bonneNuit`) | Le bouton « Bonne nuit » du bandeau ouvre le même **aperçu**, Héros par Héros, puis écrit chaque fiche | Crimes : une croix d'épuisement de moins par Potentiel, la fatigue et le dépassement de la scène rendus |
| **Début de séance**, **Nouveau scénario** (`debutDeSeance`, `nouveauScenario`) | Les boutons existants rendent aussi quelque chose à chaque fiche ; la confirmation du scénario le nomme | NOC : Vécu +1 par séance, plein à chaque scénario · Crimes : les appels aux contacts effacés à chaque scénario |
| **Effets du débordement** (`effetsDuDebordement`) | Un bouton « Effets du … » au bandeau. Quand la réserve déborde, la Loi choisit **autant d'effets que vaut l'autre réserve** (la Menace), le même plusieurs fois si elle veut ; le compte est rappelé, pas imposé | NOC : Bouleversement administratif, Intervention de l'Artefact, Tension, Traque, Fatigue |

Ce qu'un mouvement sait dire (`MouvementDeFiche`) : un gain ou une perte, un champ **ajouté**
(l'Extase), un Talent de **résistance** qui réduit (la Folie contre la Tension — à −1 il
aggrave), un **plafond** fixe ou lu sur la fiche (l'Espoir : 2 × Ferveur + 3, au plus 10), un retour
**« plein »** au plafond, **« vide »** au plancher ou **« moitie »** (la moitié, arrondie en dessous), un **plancher** de séquelles, et la case qui se **coche** quand la réserve est déjà vide (l'Espoir à
zéro → Fatigué). **Un même effet choisi deux fois cumule ses pertes avant la résistance** : deux
Tensions avec Folie 1 donnent 4 − 1 = 3 points de Trauma.

### Le dossier d'enquête (`enquete`)

Un jeu qui déclare ses **styles d'enquêteur** — Crimes : Condé, Limier, Illuminé, Mentaliste,
Fouineur — ouvre, en tête des **Indices**, un **dossier d'enquête** au meneur : les points de chaque
enquêteur dans chaque style, à distribuer d'un clic quand une routine fait avancer l'affaire ; les
**indices à portée**, ceux dont un enquêteur atteint le seuil ; **« Révéler à … »**, qui ne l'envoie
qu'à **sa** tablette, avec son origine ; puis **« Partager à la table »**. L'éditeur d'un indice
gagne ses **seuils** (« Limier 3 ») et ses **gains**. Après un jet, le panneau propose au meneur les
points du jet dans les styles que l'enquêteur possède.

| Réglage | Ce qu'il change | Exemple |
| :--- | :--- | :--- |
| **Styles d'enquêteur** (`enquete`) | Chaque style : un identifiant, son nom, le champ de son **niveau** (on ne gagne de points que dans un style qu'on possède) et celui de ses **points** de l'affaire ; « Nouvelle affaire » ramène les points au niveau | Crimes : `conde` et `compteur_conde`, … ; la larve de bombyx s'obtient à Limier 3 ou Fouineur 4 |

### Les seuils qui laissent une trace (`franchissements`)

Quand une jauge de la fiche **atteint un seuil**, une ligne paraît sous le bandeau : « Ilya Vorn —
Blessures 8 : Blessure lourde ». **« Noter »** écrit ce que le pilote déclare (la séquelle +1, avec
le même vocabulaire de mouvements) et le consigne au journal ; **« Écarter »** le laisse de côté.
Dans les deux cas **la fiche s'en souvient** : ni un rechargement, ni une tablette qui se
reconnecte ne le reproposent. Redescendue sous le seuil, la jauge le **réarme** — le passage
suivant se propose de nouveau. Rien ne s'écrit sans le meneur.

| Réglage | Ce qu'il change | Exemple |
| :--- | :--- | :--- |
| **Seuils** (`franchissements`) | Un identifiant stable, la jauge (`champ`) et ce qui s'y ajoute (`ajouter`), le seuil (`aPartirDe` : un nombre, ou lu sur la fiche — `fois × champ`, arrondi au-dessus ; lu à zéro, jamais franchi), le rappel du livre, les mouvements de « Noter », un **dé** lancé au geste (`jet`), et des **variantes** au choix du meneur (`variantes` : un bouton par issue, chacun ses mouvements, à la place de « Noter »). Sans mouvement ni dé, « Noter » consigne le rappel | Crimes : au Seuil de névrose, +1 Psychose et la Névrose « à la moitié (p. 409) » ou « à zéro (p. 418) » · NOC : à 8 sur Blessures, Trauma, Traque ou Noirceur, séquelle +1 · Symbaroum : Corruption totale à la moitié de la Volonté, Stigmate et 1D4 permanent ; à la Volonté, l'Abomination |

Une case cochée compte comme **un point de jauge de péril** : Fatigué (−1 aux Talents) se déclare
comme une jauge à un seuil. Un seuil peut ne valoir **que pour un champ retenu** (`seulementSi`) :
le Bouleversement retire 1 aux Talents, mais seulement sur un jet du Domaine Statut.

**Le jet d'un Rouage, au pupitre.** Le pupitre ne sait pas qui lance. Après un jet de d10 qui
fait des 1, sur un jeu qui verse du Fiel, deux boutons demandent **« Un Héros »** (les gouttes
entrent dans le Fiel) ou **« Un Rouage hostile »** (elles en sortent ; Fiel déjà vide : un Héros
désigné par la Loi gagne la Singularité qui reste). Une seule fois par jet.

---

## Les Cartes du Destin (`cartesDuDestin`)

Une **main de cartes** par personnage, tirée d'un paquet de Deck-OS marqué **Rôle : Paquet du
Destin**. Le pilote en dit la **taille** (`taille` : 4 chez Torg). Dans le lecteur de Deck-OS, trois
gestes : **Fin du combat** (la Réserve revient en main), **Fin de scène** (chacun complète sa main ;
qui en a trop doit défausser, GM-OS ne choisit pas pour lui) et **Fin d'Acte** (nouvelles mains).
Une carte peut être **posée en Réserve d'Action** — publique, toute la table la voit — et le
**Moment critique** pose toute la main en Réserve, une fois par Acte ; les deux se font aussi depuis
la tablette du joueur. Sur la carte de combat d'un héros, **l'Action approuvée** de la carte du
round lui fait piocher une carte. Pour les **Atouts** qui touchent aux cartes, deux gestes sous ceux
du paquet : **piocher une à trois cartes et en garder une**, les autres défaussées, et **chercher une
carte** dans la défausse ou la pioche, en vignettes. Depuis le 07/11/2026, les gestes de Torg
vérifient la possession des Atouts, leurs coûts et leurs usages par scène, combat ou Acte.
Les échanges sont **une pour une**, de main à main hors rounds et de Réserve à Réserve en rounds,
avec choix de la contrepartie sur le Hub aussi. **Désorientés** bloque le jeu d’une carte de Réserve.
Voir [Torg](./54-Jeu-Torg.md).

**Atouts et capacités de Torg (`torg`, sur le pilote)** : les correspondances `atouts`, `capacites`
et `etats` désignent des cases à cocher de la fiche ; `raison` et `sciencesHumaines` nomment les
champs des tests d’Atouts. Un vilain n’a pas **Sbires** par défaut. Le transfert se prépare sur sa
carte : laquais choisi et proximité confirmée, test de Réalité, puis application unique du coup
contre la Résistance de la cible finale. La capacité spéciale **Horde** se lit également sur la
fiche ; elle se distingue du simple regroupement de sbires.

---

## Les cosms et leurs Lois (`cosms`)

Un jeu dont la réalité change selon le lieu (Torg) déclare ses **cosms**, chacun avec ses **Lois du
Monde** : un nom et ce qu'elle dit. Le cosm se choisit **sur la scène** (Trame, champ « Cosm »),
avec un défaut sur la **campagne** (cockpit) ; deux cosms font une **zone mixte**, où les Lois des
deux s'appliquent. Les Lois s'affichent en rappel sur l'écran de la scène et dans Combat-OS ; celles
qui nomment une `mecanique` sont prises en charge par GM-OS (marque **GM-OS**) :

| Mécanique | Ce que fait GM-OS |
| :--- | :--- |
| `heroisme` | La main de Cartes du Destin compte **une carte de plus** |
| `action` | Après une Possibilité, **une seconde** : la meilleure des deux compte |
| `perseverance` | L'Annulation des dommages **annule moins** (Simple : le Choc seul ; Supérieur : une Blessure) |
| `magie` | Au jet d'une compétence magique (`competences`), du **Choc volontaire** donne +1 par point, jusqu'aux rangs, et s'écrit sur la fiche |
| `tenacite` | Après le coup qui met KO : bouton pour encaisser une Blessure et effacer le Choc ; un reçu empêche le double paiement, le dernier tour avant Défaite est signalé |
| `souffrance` | Après une Blessure : choisir l’auteur de l’action, lui rendre un Choc ; une seule récupération pour ce reçu d’action |
| `domination` | Intimidation approuvée réussie : proposer deux Cartes du Destin, une gardée |

La tablette reçoit le cosm courant du meneur.

**Les Cartes de Cosm** : un paquet par cosm, marqué **Rôle : Paquet de Cosm** dans la bibliothèque
de Deck-OS, puis rattaché à son cosm. Dans le lecteur d'un tel paquet, **Début d'Acte** (chacun
défausse sa carte non jouée, le paquet du cosm courant est remélangé, une carte chacun) et
**Changement de cosm** (la carte d'un cosm quitté s'échange, sauf pour qui a déjà joué la sienne
cet Acte). La carte tient à part de la main du Destin et se joue depuis la tablette. Voir
[Torg](./54-Jeu-Torg.md).

---

## Les dés d'usure (`desDUsure`)

Une ressource qui **est un dé** : on la lance quand on la sollicite, et un 1 ou un 2 la fait
descendre d'un cran (d20 → d12 → d10 → … → d4 → épuisée). Le dé courant s'écrit **sur la fiche** (« d8 ») ; le
pupitre le lit, le lance et y réécrit le dé qu'il devient. Sans déclaration, GM-OS reconnaît les
ressources suivies en combat dont le champ contient un dé. Voir [Cthulhu Hack](./54-Jeu-Cthulhu-Hack.md).

| Réglage | Ce qu'il change |
| :--- | :--- |
| **Plafond** (`plafond`) | Le plus gros dé que la ressource atteint : d12, ou d20 pour le Matériel |
| **Nom sur la fiche** (`nomSur`) | Un **emplacement** dont le nom s'écrit sur la fiche (« Lampe-torche ») : c'est le Matériel. Vide, il ne se propose pas |
| **Suite du déclin** (`auDeclin`) | Quand la ressource descend, le **pupitre** propose un bouton par table — la **Folie passagère** ou le **Choc** de la Santé mentale — tirée dans Table-OS et écrite à l'historique |

---

## L'ordre du tour, la santé, la défaite (`combat`)

| Réglage | Ce qu'il change |
| :--- | :--- |
| **Initiative par formule** (`initiativeFormula`, `initiativeSort`) | Une valeur de la fiche ou un jet, triés dans un sens ou dans l'autre |
| **Diviser dans une formule** (depuis le 09/12/2026) | `* / ( )` se calculent, et **chaque division s'arrondit à l'inférieur** (`//` fait de même dans la santé d'un combattant, où `/` garde ses décimales : Points de Blessure de Warhammer) : `(aptitudes_physiques + habilete) / 2` donne 13 pour 14 et 13 (Maléfices, p. 225). Avant, la division était ignorée en silence (27). **`min(…)` et `max(…)`** aussi : l'initiative de Maléfices 2.1.0 y baisse les Aptitudes physiques selon la Constitution ; la Forge ne les prend pas pour des champs |
| **Départages** (`departages`) | Deux initiatives égales se départagent par ces valeurs de la fiche, dans l'ordre, la plus haute d'abord ; restés ex aequo, un d20 se relance entre eux jusqu'à ce que l'un l'emporte. L'ordre tiré tient au retri ; glisser un combattant plus bas pour retarder son action (Symbaroum : la Vigilance, p. 161) |
| **Cartes d'initiative** (`initiativeCards`) | Un paquet de cartes numérotées, une par combattant (Alien, Blade Runner). Hors Alien, qui tient ses cartes : **Surprise** donne la carte 1 avant le tirage, et le combattant actif peut **échanger sa carte** avec un autre qui n'a pas joué, lequel agit aussitôt (Blade Runner, p. 65) |
| **Ordre alterné** (`initiative`) | Pas d'initiative individuelle : le tour **alterne** entre les camps, garder la main ou l'ouvrir coûte une réserve (Dune) |
| **Limites de Blessures** (`limitesDeBlessures`) | Sur la santé d'un **adversaire**, un choix « Type… » : combien de Blessures il encaisse avant d'être vaincu (sbire, aguerri…). Les cases du jeu se recoupent (Torg) |
| **Phases du round** (`initiative` en mode `phases`) | Le round se joue en **sept phases** — déclaration, magie, tirs, lancers, mêlée, mouvements, santé. Le panneau note pour chacun son action et son **arme** (lue sur la fiche du Voyageur, ou saisie pour un adversaire) ; « Tirer l'initiative » lance un d6 par combattant et range le plateau phase par phase : **facteur de l'arme + 1d6 + état général**, l'arme la plus longue d'abord au round d'engagement, le demi-surpris toujours après. Aide-mémoire des conditions, des particulières, des maladresses (2d10) et de la difficulté d'un tir (Rêves de Dragons) |
| **Paquet d'Action** (`initiative` en mode `paquet`) | Chaque round, une **carte d'Action** dit quel camp commence ; il joue tous ses tours, puis l'autre. La carte porte aussi une Ligne de Conflit (avantages, désavantages) et des Actions approuvées. Le paquet se marque **« Paquet d'Action »** dans Deck-OS (**Rôle**), et chaque carte s'y décrit une fois (Torg) |
| **Modèle de santé** (`defaultHealthType`) | Points de vie, horloges, anatomie, blessures ou cases — la carte du combattant change d'aspect |
| **Santé de départ** (`santeDeDepart`) | Le maximum se lit sur la fiche (Alien : la Force) |
| **Cases de santé** (`casesDeSante`) | Pour le modèle « cases » : leur **nombre**, leurs **seuils** nommés (« Choqué » à 5) et l'état que chacun déclenche, le **libellé** de la jauge, et le **champ** de la fiche qui la suit (NOC : dix cases Blessures). Sans elles, cinq cases (Léger, Grave, Critique) |
| **Hors Jeu** (`horsJeu`) | À zéro de santé, un panneau sur la carte du combattant. Cthulhu Hack : **« Tirer les conséquences »** dans la table du jeu (Table-OS), puis **« S'il survit : récupérer 1d4 PV »**, qui passe par la santé comme un soin — vous choisissez le moment, la règle dit « une fois le danger écarté ». Blade Runner (**Brisé par les dégâts**) : le **rappel** de l'état, des **tables au choix** (Percutant, Perforant), le **dé au choix** (le dé de critique de l'arme, D6 à D12), chaque blessure **notée sur la fiche**, et **répétable** — chaque nouveau coup à zéro en est une autre, adversaires compris. Avec le suivi `bladeRunner`, le tirage passe dans le bloc « Blessures critiques », qui suit ensuite chaque blessure |
| **Protection** (`protection`) | Un bouton sur la carte : **deux dés du niveau** écrit sur la fiche (A à D), chaque réussite retire un point de dégâts, des dégâts ramenés à zéro annulent la blessure critique. Vous saisissez ensuite les dégâts restants. Jamais contre les dégâts d'un forçage (Blade Runner) |
| **Tâche de défaite** (`tacheDeDefaite`) | Vaincre un adversaire est une tâche étendue, pas une jauge qui tombe à zéro (Dune) |
| **Ressources suivies** (`statsToTrack`) | Les jauges que Combat-OS montre sur chaque carte ; leur **maximum** peut se lire sur la fiche par une formule (`max` : le Choc de Torg plafonne à l'Esprit). Chaque jauge a ses boutons **−** et **+** ; la règle peut y ajouter ses **gestes** (`gestes` : « Récupérer −2 », « Reprendre son souffle » qui remet à 0) |
| **Dommages selon la règle** (`dommages`) | La valeur saisie dans « Dégâts » devient un **total de dommages** : GM-OS lit la Résistance de la cible et applique la table du jeu — Blessures cochées, Choc ajouté et plafonné, KO annoncé (Torg) |
| **Rangs d'action** (`initiative` en mode `rangs-d-action`, `rangsDAction`) | Le meneur déclare l'action de chacun — mêlée ou tir avec une arme de la fiche, sort de magie spirituelle, runique ou de sorcellerie — et ses délais : préparer (+5), se déplacer (+1 par 3 m), surprise. Le rang d'action se compose selon l'action (le RA de l'arme, la DEX seule au tir, les PM d'un sort) ; « Ordonner le round » range le plateau du 1 au 12, la DEX la plus haute à égalité, simultané à DEX égale. Au-delà de 12, rien ne s'exécute dans le round : le meneur reporte ou renonce, un sort se poursuit (RuneQuest) |
| **Coups localisés** (`coupsLocalises`) | Sur la carte du combattant, les **sept zones** avec armure et points de vie restants : un coup reçu se localise au D20 ou d'un clic, l'armure de la zone se retire, un membre ne prend jamais plus du double de ses PV en un coup, la zone et le total perdent ce qui reste, et l'effet du livre se dit — hors d'usage, double, triple. Le panneau de jet porte le coup localisé à la cible ; un coup critique y ignore l'armure. En combat, ce qui **dure** se suit sous les zones : l'hémorragie et son décompte (50 ou 25 rounds), 1 PV perdu par round au double, les états et leur raison (au sol, inconscient, ne peut agir, neutralisé, hors combat), **Hémorragie arrêtée**, la mort **annoncée** que le meneur confirme ; au sol, l'attaque est divisée par deux et +40 % vont à qui attaque une cible au sol — au jet d'un adversaire comme à celui d'un personnage au plateau ; à la fin du combat, les hémorragies en cours s'écrivent au journal (RuneQuest) |
| **Combat spirituel** (`combatSpirituel`) | Un panneau sous l'initiative : **faire paraître un esprit** (POU, CHA, compétence ; un combattant sans PV ni zones) et l'**engager** contre une cible. Avec `esprits`, le menu **Esprit du livre** remplit le formulaire aux moyennes du livre, une variante au besoin (taille, phase, espèce, puissance), et **Tirer les dés** lance les formules ; les aptitudes se lisent, aucune n'est jouée ; ce qui est déduit se dit. Chaque round, au **RA 12**, une opposition de Combat spirituel par paire : les dégâts retirent des **PM sur la fiche** du perdant, moins l'armure spirituelle ; une spéciale ou une critique coûte en plus des **PV** à un incarné, sur une zone tirée au D20 ; la table des **échecs critiques** se tire et ses effets chiffrés s'appliquent ; à 0 PM, la paire se ferme. **Danse spirituelle** et **désengagement annoncé** pour sortir. Sous le jet, **Frapper l'esprit** : une arme enchantée ou un sort retirent des PM à l'esprit, au RA de l'attaquant ; avec `sorts` et `limite`, l'esprit paraît avec ses sorts et, vaincu, en **enseigne un** à son vainqueur ; un incarné tombé à 0 PM face à un esprit est **vulnérable à la possession** — le meneur choisit possession dominante, secrète ou inconscience ; la possession vit sur la **fiche** de l'hôte (bandeau sur la carte et la fiche, repos bloqués pour la dominante) et **Exorciser** fait reparaître l'esprit contre l'exorciste : à 0 PM il libère l'hôte, sinon il y rentre (RuneQuest) |
| **Deux pistes de santé** (`pistesDeSante`) | Les dégâts saisis (armure déjà retirée) cochent d'abord les **Blessures superficielles** jusqu'à leur maximum, puis le reste devient des **Traumatismes** ; la santé principale est ce qui reste sur les deux et tombe à zéro quand les Traumatismes sont pleins. Un soin efface les Blessures superficielles ; un dégât de type « mental » se retire de l'**Égo**, un dégât « mortel » va droit aux Traumatismes (Degenesis). Un adversaire du plateau sans fiche de campagne se **prépare** au panneau du round (les champs des maxima et l'Égo) et passe ensuite par la même porte ; non préparé, ses coups restent en PV |
| **Les caractéristiques physiques encaissent** (`physiqueTraveller`) | Pas de points de vie : un coup frappe l'**END**, puis la **FOR ou la DEX** selon le choix porté par la fiche (`excedent`), puis la dernière ; FOR ou DEX à 0, **inconscient** ; les trois, **tué**. Une arme **Incapacitante** ne touche que l'END. Les **MD** (`md`) sont réécrits ; un soin se répartit également, jusqu'aux niveaux **sans blessure** (`maximum`). La santé principale est le total END + FOR + DEX ; la fiche est réalignée (MD, total, maxima) par **tous** ses écrivains — éditeur, tablette, fiche HTML, jauges de la carte (TRV-A3, 27/11/2026). La **PSI** (`psi`) se dépense : son maximum est la PSI sans dépense, relevée comme les autres. Un coup Incapacitant qui met l'END à 0 pose l'état « Neutralisé » pour l'excédent en rounds, et s'ajoute à `incapacitants`, que « Une heure de repos » rend (TRV-A6). La carte de combat offre aussi Recharger, Récupérer la PSI et le Test de réveil ; le panneau de jet, la carte « Pouvoir psionique » et le décompte des munitions (« 26/30 »). Une créature sans ces trois champs garde ses PdV | Traveller : 10 dégâts sur END 7, FOR 6 → END 0, FOR 3 |
| **Les blessures de Pendragon** (`blessuresPendragon`) | Chaque coup encaissé s'inscrit dans la première des **cases** « Blessure » libres (les Premiers soins se donnent blessure par blessure) ; les points de vie baissent comme partout. Un coup au moins égal à la **Blessure majeure** (la CON) : inconscient, **Affaibli** coché, un 1D6 sur la table 11.1 dit quelle caractéristique perd un point — à reporter à la main ; au moins égal au **total** des points de vie : Blessure mortelle, Premiers soins dans l'heure ; sous l'**Inconscience** : inconscient, Affaibli ; à zéro : mort imminente. Une perte « Aggravation », « Détérioration » ou « Sans blessure » ne prend pas de case, l'aggravation s'ajoute à sa ligne. La carte du combattant blessé offre **Premiers soins** (le test du soigneur, −10 sur soi-même, la case s'efface quel que soit le résultat), **Aggravation** (1 à 3) et **Dimanche midi** (Chirurgie d'un Affaibli, détérioration, guérison naturelle). Un test opposé d'arme ouvre la carte **Tour de combat** (table 7.1) : qui frappe qui, les dégâts (+4D6 sur un critique), la Chute sur la TAI, l'armure, le bouclier ou la parade, puis « Appliquer » au perdant. Exemple : Hunwulf, CON 9, prend 9 → Blessure majeure, 27 → 18 PV, inconscient, Affaibli |
| **Le coup de Warhammer** (`blessuresWarhammer`) | Après une attaque, le panneau montre **la zone** (le dé d’attaque inversé ; un Coup Critique tire un nouveau d100), l’arme, puis le compte : Dégâts de l’arme + DR, moins le Bonus d’Endurance, moins l’armure de la zone, 1 Point de Blessure perdu au moins. **Rien ne s’écrit avant « Porter le coup »**. La zone et l’arme se changent, « Ne rien appliquer » laisse la fiche intacte. À 0, la cible est À Terre et GM-OS tire la Blessure critique ; il affiche aussi la ligne d’une Maladresse (Oups !). **L’Avantage** se tient sur la carte : +1 à qui l’emporte, 0 à qui perd, est blessé ou subit un État ; − et + le corrigent. Au Round suivant, « Fin du Round » propose qui en perd un et rappelle les États qui agissent. Les effets des Critiques restent à appliquer à la main. **Les Atouts et Défauts d’arme** se lisent sur la fiche : l’arme se choisit avant de lancer, chez le meneur et sur la tablette, car certains changent le Test (Précise, Pointue, Imprécise, Défensive) ; les autres comptent dans le coup (Dévastatrice, Percutante, Perforante, Empaleuse, Inoffensive, et Épuisante, qui attend la case « a Chargé ce Tour »). Une case retire les Atouts d’un personnage sans Augmentation dans le Groupe de l’arme. Contre Perforante, « PA sans métal » dit la part de cuir. Un Atout que GM-OS ne compte pas (Taille, Assommante…) se rappelle sous le calcul. **L’Empoignade** se choisit avant de lancer, à la place des Dégâts ; au tour suivant, rompre ou opposer les Forces ; un tiers a + 20 ou + 10 pour toucher un Empoigné. **Le combat monté** part de « À cheval », sur la carte : + 20 contre plus petit que la monture, − 10 pour viser le cavalier depuis le sol, − 20 à son Esquive, et la Force de la monture en Charge | Warhammer (4e édition) : dé 23 → 32, bras droit ; épée 7 + DR 5 = 12, − 3 (Endurance) − 1 (armure) = 8 (livre de base, p. 159-160, 163-164, 167-169, 172 ; Atouts et Défauts, p. 296-299) |
| **La dose de radiations** (`radiationsTraveller`) | Les **Rads** sont une dose cumulée, sans maximum : la carte de combat montre la dose, la conséquence cumulée (−1 à −4 END permanent au-delà de 150, 300, 500, 800 rads) et le prochain seuil. « **Exposition** » ajoute une dose, rappelle ses conséquences immédiates (1D à 8D de dégâts, à lancer et appliquer) et, un seuil franchi, retire l'END permanente de l'END et de son maximum (`endurance`, `maximum`). Voir le [guide Traveller](54-Jeu-Traveller.md) | Traveller : 95 rads + 160 → 255 rads, 2D de dégâts, −1 END permanent |
| **Initiative en réserve** (`initiativeEnReserve`) | Le panneau « Round de Degenesis » de Combat-OS : avant l'initiative, l'Égo de chacun (0 à 3, rien s'il est surpris) ; la formule d'initiative donne le **nombre de d6**, plus l'Égo, moins un dé par Traumatisme ; le score est le **nombre de succès**, l'Égo se débite une fois et revient à la première action ; une action de plus par paire de déclencheurs, dépensées par le panneau de jet, la défense active ou « Action utilisée » ; à égalité, les joueurs avant un PNJ ; une stimulation d'**Argus** ajoute ses dés et interdit la surprise (Degenesis : PSY+Réactivité, p. 100-101, 190) |
| **Encaissement de COC** (`encaissement`) | Les DM noircissent les `casesDeSante` : la **RD** de la protection (`rd`) s'en retire — sauf un dégât « sans protection » (chute, feu, poison) —, plus de **20 + CON** en une fois noircissent tout (mort instantanée), un coup sur un mourant appelle le **coup de grâce** ; le journal dit chaque état franchi et ses effets. L'état de santé retire aussi son malus à l'**initiative**. Un personnage né sous une autre santé reçoit les cases du pilote, et des cases en retard sur la fiche la rejoignent avant le coup (COC) |
| **Moniteur d'état** (`moniteurDEtat`) | La valeur saisie est la **VD** : elle se compare aux **seuils** de la fiche (armure principale, secondaire, sans armure, mental — selon le type de dégâts), ou à la Force ou la Volonté seule s'ils sont vides ; il faut les **dépasser**, et un coup ne fait qu'une blessure. Elle coche une case **légère**, **grave** ou **incapacitante** ; une case pleine passe au **degré supérieur**. Les cases de santé montrent la pire blessure ; le pilote 2.1.0 conserve l’origine de chaque case, refuse les soins interdits au drain et distingue soins choisis et repos par gravité (Shadowrun : Anarchy) |
| **Types de dégâts** (`damageTypes`) | Proposés au calculateur de dégâts |

Le détail est dans [Combat-OS](./30-Combat-OS.md) et
[les cartes de combattant](./31-Combat-OS-cartes-de-combattant.md).

---

## Les portées : comment chaque jeu compte

*Chantier « L'échelle des cartes et les portées des pilotes », livré le 2026-12-12 ; pilotes à
réimporter depuis `Export Dirvers/corriges/` (consigne `LISEZ-MOI-portees.md`).* Le bloc des
portées (`tactical`) dit **comment le jeu compte** (`mesure`), et c'est ce que lisent la règle de
Map-OS, les cercles de portée, le pupitre de dés, le Cortex et la règle de la tablette — voir
[Map-OS, l'échelle, la règle et les cercles](./22-Map-OS-le-plateau.md#-léchelle-la-règle-et-les-cercles).

| Façon de compter | Ce que fait GM-OS | Jeux |
| :--- | :--- | :--- |
| **Distance fixe** (`"distance"`) | Des seuils dans une longueur (`uniteDeDistance` : mètres, km, pieds, yards, cases). La carte convertit grâce à son échelle : deux pions à 60 m donnent la bande de 60 m | COC, Pendragon, Shadowrun Anarchy, NOC, Cthulhu Hack |
| **Relative à l'arme** (`"arme"`) | Les seuils viennent de la portée écrite sur l'arme : chaque bande va jusqu'à N fois la portée de base (`multipleDeLaPortee` : BRP ×1, ×2, ×4) ou jusqu'au N-ième segment d'une portée écrite « 10/25/40 » (`rangDansLaPortee` : Torg). Au pupitre, on choisit l'arme sur la fiche ou on tape sa portée. Une bande sans facteur garde un seuil fixe (le corps à corps) ; sans extrême, au-delà de la dernière bande, l'arme ne porte plus | BRP, Delta Green, Nephilim, Torg, Degenesis, Traveller, RuneQuest, Crimes, Maléfices, Rêve de Dragon, Barbarians, Argyropée, Vampire |
| **Zones** (`"zones"`) | La distance se montre, la bande se choisit au pupitre parmi celles du jeu | Alien, Blade Runner, Star Trek, Dune |
| **Abstraite** (`"abstraite"`) | Des bandes nommées sans longueur, choisies au pupitre | Pénombre, Symbaroum |
| *(non dit)* | Le calcul d'avant : des cases comparées aux seuils, et la règle l'écrit (« ce jeu ne dit pas comment il compte ») | Within, et tout pilote pas encore réimporté |

**Où la fiche écrit les armes** (`armes`) : deux champs à lignes appariées, comme Alien (la
ligne N des noms va avec la ligne N des portées), ou, quand chaque arme a ses propres champs
numérotés, un motif à numéro `{n}` : `{"noms":"arme{n}","portees":"arme{n}_portee"}` (Delta
Green, Degenesis), `arme_{n}` (Traveller), `tir{n}_nom` (RuneQuest). Sans ce réglage, le meneur
tape la portée au pupitre.

**Le modificateur** (`modifier`) est un nombre ajouté au jet par le bouton « Appliquer » du
pupitre, jamais d'office. Quand le livre ne donne pas un nombre à ajouter — une Difficulté (Dune,
Star Trek), une compétence divisée (RuneQuest), un niveau requis (NOC), un Désavantage (Cthulhu
Hack), une réussite retirée (Crimes) —, il vaut 0 et **le libellé dit la règle** : « Portée
moyenne : compétence ÷ 2 ». Décision de David du 2026-12-12.

La Forge demande la façon de compter et refuse une façon inconnue, un modificateur qui n'est pas
un nombre, un seuil vide ou une unité inconnue dans un jeu à distance fixe, une bande à la fois à
multiple et à rang, et des champs d'armes absents de la fiche.

---

## Le reste

| Réglage | Ce qu'il change |
| :--- | :--- |
| **Portées** (`tactical`) | Les bandes de distance et la façon de compter : voir [Les portées : comment chaque jeu compte](#les-portées--comment-chaque-jeu-compte) |
| **Butin** (`lootTables`, `vocabulaireDuButin`) | Les tables de butin du jeu et ses mots (monnaie, rareté) — voir [Loot-OS](./42-Butin-ecrire-les-tables.md) |
| **Catalogue d'équipement** (`catalogue`) | Les **armes, protections, véhicules et le matériel** du jeu, chacun avec les colonnes que le jeu déclare (Alien : Bonus, Dégâts, Portée), ses propriétés, son poids, son coût et sa source (livre, page). Un objet peut en **emporter** d'autres, choisis dans le catalogue (la CCC5 et son AK-104S). Le matériel porte des **effets**, rappelés au jet et jamais appliqués d'office. Se règle dans la section « Équipement » de l'éditeur du pilote ; le contrôle du pilote refuse un objet emporté introuvable ou une valeur hors des colonnes, et avertit d'un texte dans une colonne de nombres (« Puissance 9 »). Se **remplit depuis le corpus** : les tableaux des fiches relues, sans carnet, sans rien remplacer (Alien : 89 objets du livre de base, 66 de *Colonial Marines*). Sur la fiche, **« Prendre dans le catalogue »** écrit une arme ou une protection dans les champs que le jet lit, et range le matériel au Sac à dos ; au jet, **« Équipement porté »** rappelle les effets qui visent la compétence, cases décochées. Livré et essayé le 02/11 pour Alien (registre § 203 ; [manuel d'Alien](./54-Jeu-Alien.md#prendre-une-arme-ou-une-protection-dans-le-catalogue--02112026)) ; les autres jeux ne déclarent pas encore leurs champs |
| **Bestiaire du pilote** (`bestiaire`) | Les **créatures du livre** et des suppléments, rangées dans le pilote (décision de David, 05/11/2026) : les colonnes que le jeu déclare (Alien : Vitesse, Santé, Mobilité, Observation, Protection, acide), chacune reliée au **champ de la fiche** qu'elle remplit quand la créature entre en jeu ; catégorie, étiquettes, particularités (« Protection 4 contre le feu »), attaques — une table du jeu tirée au dé ou les lignes du livre — et source (livre, page, fiche relue). Le contrôle du pilote refuse une colonne qui remplit un champ absent de la fiche, une valeur hors des colonnes, deux créatures du même identifiant ; il avertit d'un texte dans une colonne de nombres. Se règle dans la section « Bestiaire » de l'éditeur du pilote ; se **remplit depuis le corpus** : les tableaux de profil (première colonne « Créature ») et les tables « D6 | Attaque » des fiches relues, sans carnet, sans rien remplacer (Alien : trois créatures de *Colonial Marines*). L'onglet **Livre** de l'atelier des adversaires pose les créatures (fiche de plateau remplie par les colonnes, le reste en notes) et les **décline** en variantes du bestiaire du meneur ; les rencontres préparées comptent des lignes « créature du livre » (§ 210, étape D). Une colonne peut aussi jouer un **rôle** (`role`) dans une mécanique du jeu — Alien : Vitesse, Santé maximale, Protection, Acide, Compétence du profil xénomorphe —, proposé d'après le libellé au remplissage ; posée sur le plateau, la créature d'Alien arrive déclarée xénomorphe, ses attaques propres tirées au D6 (étape E). Le bestiaire du meneur (gabarits de l'atelier des adversaires) ne change pas |
| **Identité visuelle** (`identiteVisuelle`) | Le style des **images générées** pour ce jeu (médium, palette, lumière, à éviter), en anglais, **ajouté d'office** à chaque génération. Une campagne le complète ou le remplace. **Le portrait d'un personnage prend le style de son jeu à lui**, pas celui de la campagne ouverte (depuis le 11/12/2026) ; sa campagne ne le complète que si elle est du même jeu. Se règle par « Identité visuelle… » dans l'éditeur du pilote et sur la carte de la campagne ; la fenêtre d'invite le montre et peut le suspendre. **Une à quatre images d'exemple** (réduites à 512 pixels) : « Proposer depuis ces images » en fait rédiger le style par un modèle de vision de Cloudflare (Llama 3.2 Vision, licence de Meta à accepter une fois), et un modèle **FLUX.2** (Réglages IA → Génération d'image) les reçoit avec chaque image comme guide de style. Pour en discuter : le GPT `outils/rpg-visual-identity-builder/` |
| **Thème** (`ui_config`) | La couleur et les jauges de l'interface ; la peau complète vient du thème du jeu — voir [Créer un thème](./95-Creer-un-theme-de-jeu.md). Exemple livré le 31/10 : [thème COC, Chroniques Oubliées Contemporain 2](../../docs/systems/coc/theme/intention.md), à activer et juger dans une campagne ; cela ne vaut pas audit de ses règles |
| **Icône d'une notion** (`icone` d'un champ de la fiche) | Un champ de la fiche déclare l'icône de la notion qu'il porte, un nom du § 9 du contrat des thèmes : elle précède son libellé **partout où il s'affiche** — fiche, fiche d'un PNJ, tablette, carte de combat (jauges et dés d'usure), fiche du combattant. Le thème du jeu fournit le dessin, sinon GM-OS met le sien ; un nom inconnu n'affiche rien et le contrôle du pilote l'avertit. Livré le 06/12 (registre § 322, contrat v1.8) : **Cthulhu Hack** 1.3.0 (Santé mentale, `sante-mentale`), **Blade Runner** 2.2.0 (Points d'Humanité et de Promotion, `humanite`, `promotion`) |
| **Section réservée au meneur** (`reserveeAuMJ` d'une section de la fiche) | La section ne s'affiche pas sur la **tablette du joueur** ; chez le meneur, son titre porte « 🔒 MJ seul ». La case se coche dans l'éditeur de modèles de fiche. Ses valeurs restent dans la fiche et se calculent. Maléfices : la Fiche du meneur (Fluide, lame secrète, modificateurs de magie), 09/12/2026 |
| **Instrument de Clock-OS** (d'après le jeu, aucun champ du pilote) | L'horloge et le minuteur prennent la **famille d'instrument du jeu** de la campagne ouverte — terminal, console, mécanique moderne, gousset, cadran solaire, sablier, astrolabe, neutre —, aux couleurs de son thème, chez le meneur, sur les tablettes et le Player Hub ; le meneur peut en choisir une autre, instrument par instrument. La table jeu → famille est dans `src/modules/clock/instruments/familleDuJeu.ts` : un jeu nouveau s'y ajoute en une ligne, sinon il prend le neutre. Torg a ses variantes par Cosm, et « Automatique » y suit le Cosm en cours (08/12). Livré le 08/12 (registre § 331) — voir [Clock-OS](./36-Clock-OS-horloges-et-jauges.md) |
| **Personnalités de l'IA** (`aiPersonas`, `aiInstructions`) | Ce que l'Oracle et les assistants savent du ton du jeu |
| **Fiche HTML** (`templateId`) | Le gabarit de fiche du jeu — voir [Fiche de personnage HTML](./63-Fiche-de-personnage-HTML.md). [COC2 autonome, livrée le 31/10](../../docs/fiches/COC/coc2-fiche-personnage-interactive.html) : deux pages, import en moteur jetable vérifié ; intégration permanente et correspondance avec le pilote encore à faire |

---

## Tenir ce manuel à jour

Un pilote **nouveau ou amélioré** se reporte ici, dans le même mouvement :

1. **Exporter** le pilote depuis la Forge dans `Export Dirvers/` (hors commit, sauf demande
   explicite du meneur ; David demande le 19/10 de versionner les exports locaux déjà présents).
2. **Reprendre la page du jeu** (`54-Jeu-….md`) — ou en créer une, sur le modèle des autres — et
   mettre à jour sa ligne « Pilote décrit ».
3. **Reprendre les captures** : `npm run build`, puis `npx playwright test e2e/capturesDesJeux.spec.ts`.
   Le scénario lit les pilotes exportés, les charge dans une instance jetable avec des campagnes
   fictives, et range les images dans `captures/` (préfixe `jeu-`). Un jeu nouveau s'y ajoute en une ligne
   (`MISES_EN_SCENE`).
4. **Une mécanique nouvelle dans le code** doit avoir sa ligne sur cette page : le test
   `electron/manuelDesJeux.test.ts` échoue tant qu'elle n'y est pas.
5. **Reprendre le guide des joueurs** du jeu,
   [`../Player Guides/10-Jeu-….md`](../Player%20Guides/00-Index.md), dès que la tablette change :
   un bloc du jet montré ou caché aux joueurs, une réserve, un module du jeu et sa vue joueur, une
   carte. Un nouveau pilote y reçoit sa page et sa ligne d'index (consigne de David du 14/12/2026).

*Relu le 2026-10-15 : les deux modules Alien, leurs accès indépendants et la coupure générale,
puis six parcours sur le vrai transport Electron/Edge du PC. Appareils physiques à éprouver.*

*Relu le 2026-10-16 : dossiers, file de demandes privées et préréglages nommés Alien.*

*Complément LCARS : sept consoles, 19 actions arbitrées, médias privés et diffuseur unique ;
recette automatique à six formats, appareils physiques encore à essayer.*

*Relu le 2026-10-19 : livret HTML RdD relié au pilote étendu, page Archétype et module TMR ;
les niveaux du livret restent distincts du potentiel déclaré au carnet R5.*

*Complété le 2026-10-22 : Alien A3–A7, tir, protection, critiques, soins, avaries,
survie ; actions, xénomorphes et acide ; objectifs privés, Récit, PX et apprentissage,
avec validation des circonstances, résultats et temps de jeu par Maman.*

*Complété le 2026-10-23 : Symbaroum jusqu'au bout (`symbaroum`) et les départages de l'initiative
(`departages`).*

*Complété le 2026-10-23 : Star Trek jusqu'au bout (`starTrek`) et le départ par personnage
(`departParPersonnage`) ; le module « Bataille spatiale et tâches étendues ».*
