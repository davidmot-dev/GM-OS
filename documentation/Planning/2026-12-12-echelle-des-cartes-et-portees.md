---
title: "L'échelle des cartes et les portées des pilotes — spécification, 12/12/2026"
date: 2026-12-12
type: chantier
jeux: []
modules: ["Map-OS"]
---
# L'échelle des cartes et les portées des pilotes — spécification, 12/12/2026

> Demande de David (12/12) : « Il y a dans la majorité des pilotes des règles concernant les
> distances (Corps à corps, courte, moyenne, etc...), et il n'y a pas de notion d'échelle sur
> Map OS, comment gérer cela ? » puis « comment détermine-t-on la taille des cases ? une map
> n'a pas toujours la même échelle ? est-ce que le système peut proposer une échelle ? » et
> « oui, lance la spécification du chantier ».
>
> État : **livré, essai validé par David le 20/12/2026** — T1 à T22 faits le 12/12 (T21 : 24 pilotes **réimportés par David le 12/12**). `map/TacticalService.ts` retiré le 12/12 (Décisions, T16). Registre § 349.

## Ce qui existe déjà (lu dans le code le 12/12)

- **La grille de Map-OS** ne connaît que des pixels : `gridSize` (50 px par défaut), réglé par un
  curseur de 20 à 200 px **par pas de 10** (`MapControls.tsx`, panneau « Grille »). Une grille
  dessinée de 73 px ne peut donc pas être alignée. La grille part toujours du coin en haut à
  gauche (`MapCanvas.tsx`, `PlayerMapCanvas.tsx`) : il n'y a pas de décalage.
- **La grille est rangée avec les presets** de carte (`MapPreset`), mais **pas avec la carte** :
  charger une nouvelle image garde la grille de la précédente. Le brouillard, lui, est déjà
  rangé **par adresse de carte** (`fogDB`, IndexedDB, lu dans `setMap`) : c'est le modèle à
  suivre.
- **Cinq chemins chargent une carte**, tous par `setMap` : la médiathèque de Map-OS
  (`MapControls`, l'adresse est l'identifiant du média), le détail d'une carte de l'Atlas
  (`AtlasMapDetail`), l'écran de la scène en cours (`EcranDeLaSceneEnCours`), les lieux de la
  séance (`SessionWorkspace`), le storyboard (`useStoryboardStore`, `carteAvantLeMoment`).
- **Les cartes de l'Atlas ont déjà un genre** (`AtlasMap.type` : `battlemap`, `dungeon`, `city`,
  `region`, `world-map`) et partent dans l'export de campagne (`NexusService`, `atlasMaps`).
- **Les pilotes** déclarent `tactical.ranges` : cinq bandes (contact → extrême), chacune avec
  un libellé, un seuil `maxUnits` et un modificateur, plus `uniteDeDistance` facultatif
  (`types/drivers.ts`, `TacticalConfig`).
- **Trois lecteurs** convertissent la distance entre deux pions par `px ÷ gridSize` et la
  comparent aux seuils par `GridEngine.getRangeInfo` : le pupitre de dés (section tactique,
  `DiceBoard.tsx`), l'orchestrateur du Cortex (`useTacticalOrchestrator.ts`) et le rapport du
  Cortex (`TacticalNarrativeService.ts`, qui signale une grille éteinte comme « non calibrée »).
  `getRangeInfo` force le contact à au moins 1 unité : juste en cases, faux en kilomètres.
- **La Forge** dit au modèle d'écrire `uniteDeDistance` (`GroupesDeChamps.ts`, groupe des
  portées) et contrôle que les seuils ne décroissent pas (`controlesDuPilote.ts`).
- **La portée des armes** : seule la famille Alien déclare un champ de fiche pour elle
  (`jet.alien.equipement.portees`, `equiperLaFiche.ts`) ; Traveller lit `arme_<n>_portee`. Les
  catalogues d'équipement ont une colonne « portée », écrite différemment selon le jeu :
  « 3-10/25/40 » (Torg), « Courte » (Alien), « 50 m » (Traveller).
- **La carte vivante** (pions, brouillard, grille) s'affiche chez le meneur, au **Player Hub**
  et dans la **fenêtre de projection** (`PlayerMapCanvas`, champs `projected…` envoyés par
  `projectionDeLaCarte.ts`, relayés sous le type `map`). **La tablette n'a pas de carte
  vivante** : son onglet Atlas montre l'image fixe d'une carte (`HubAtlasViewer`), et elle reçoit
  la liste des cartes de l'Atlas dans les données de session du hub (`lectureDuHub.ts`).

### Ce que disent les 25 pilotes exportés (`Export Dirvers/`, lus le 12/12)

| Façon de compter | Pilotes | Ce que le calcul en fait aujourd'hui |
|---|---|---|
| **Distance fixe** (mètres) | COC, Traveller, Crime, Pendragon, RuneQuest, Argyropée, SR Anarchy | « ≤ 50 m » est lu comme 50 **cases** |
| **Relative à l'arme** (portée de base, ×2, ×4…, ou colonnes de l'arme) | Torg, Degenesis, BRP, Nephilim, Delta Green | Seuils 1-2-3-4-5 lus comme des cases |
| **Zones** | Alien, Star Trek, Blade Runner, Maléfice | Idem, sans rapport avec la carte |
| **Abstraite** (Proche / Loin…) | Pénombre, Cthulhu Hack, Barbarians, Rêve de Dragon | Idem |
| **Aucun bloc** | Dune, Symbaroum, Vampire, Within | Portées par défaut (celles d'Alien) |

Défauts de données relevés au passage : modificateurs `undefined` (Blade Runner, Star Trek,
Cthulhu Hack) ou en toutes lettres (« moins un », NOC) ; seuils `null` (Delta Green) ; bandes
« longue » et « extrême » interverties (Rêve de Dragon) ; le bloc de Maléfice est une copie
mot pour mot de celui d'Alien. *Ces exports peuvent être antérieurs aux dernières corrections :
le classement de chaque jeu et ses défauts se revérifient sur l'export frais et le livre (T21).*

## Le quoi

### Parcours

1. **Préparer une carte (atelier).** David charge une image dans Map-OS, depuis la médiathèque
   ou l'Atlas. Map-OS cherche une échelle et l'affiche sous forme de proposition, grille posée
   par-dessus l'image : « Grille repérée : 70 px, décalée de 12 px · carte de combat → 1 case =
   1,5 m (supposé) ». David **accepte**, **corrige** (taille au pixel, décalage, valeur d'une
   case), ou choisit **« carte sans échelle »**. Si rien n'a été trouvé, il peut **caler** : il
   trace un trait sur la barre d'échelle dessinée (ou sur un objet connu) et tape « 50 m ».
2. **Importer une carte Dungeondraft.** David range un fichier `.dd2vtt` ou `.uvtt` dans la
   médiathèque : l'image y entre comme une carte, avec son échelle exacte déjà posée.
3. **Revenir à une carte.** Quand une carte déjà calée est rechargée, quel que soit le chemin
   (médiathèque, Atlas, scène, lieux, storyboard), elle reprend **son** échelle. Une carte jamais
   vue n'hérite pas de celle de la précédente.
4. **Mesurer en séance (table).** David prend la règle et tire d'un point à un autre (ou d'un
   pion à un autre) : « 34 m — Moyenne (−2) », dans l'unité et avec les mots du jeu. Si
   l'échelle est seulement supposée : « environ 34 m ». Si la carte est sans échelle : « 23
   cases », sans portée. La règle se voit aussi sur le Player Hub et la projection.
5. **Lancer un jet à distance.** Au pupitre, la section tactique (tireur, cible) donne la même
   distance et la même portée que la règle, et propose le modificateur. Le Cortex écrit la même
   chose dans son rapport.
   - Jeu **à portée relative à l'arme** : on choisit l'arme parmi celles de la fiche du tireur ;
     sa portée est lue sur la fiche. Si elle ne se lit pas, David tape la portée de base.
   - Jeu **à zones ou abstrait** : la carte ne prétend pas calculer ; le pupitre propose de
     choisir la bande parmi celles du jeu, avec son modificateur.
6. **Voir les portées autour d'un pion.** David affiche, autour du pion choisi, les cercles des
   bandes du jeu (jeu à distance fixe, ou à portée d'arme une fois l'arme choisie), sur une
   carte qui a une échelle. Les cercles se voient aussi sur le Player Hub et la projection.
7. **Mesurer depuis la tablette.** Un joueur ouvre une carte de l'Atlas sur sa tablette ; si
   elle a une échelle, il touche deux points et lit la distance et la bande **du jeu de son
   personnage**. Pas de pions ni de brouillard sur la tablette.

### Critères d'acceptation

**Échelle de la carte**

- C1 · Une image dont le nom porte des dimensions en cases (`taverne_30x20.jpg`,
  `crypte 24x18.png`) fait proposer une case de `largeur ÷ 30` px — essai.
- C2 · Une image qui porte une grille dessinée fait proposer la taille de case **et** le
  décalage, à 2 px près, sur des images d'essai fabriquées (grilles de 40 à 150 px, décalées,
  bruitées) — essai ; sur les vraies cartes de David — à l'écran par David.
- C3 · Le calage : un trait de N px déclaré long de L mètres donne `valeur d'une case =
  L × taille de case ÷ N` — essai.
- C4 · Une carte de l'Atlas reçoit, à défaut de mieux, la valeur d'une case de son genre
  (valeurs dans **Décisions**) — essai.
- C5 · Rien ne s'applique sans l'accord de David : la proposition se voit (grille par-dessus
  l'image) et attend « Accepter » ; « carte sans échelle » est toujours offert — essai du
  magasin + à l'écran par David.
- C6 · La taille de case se règle **au pixel près** (plus de pas de 10) et la grille se décale,
  chez le meneur comme sur la carte projetée — essai + à l'écran par David.
- C7 · Chaque carte garde son échelle : charger A, calée, puis B, puis A, retrouve celle de A ;
  B, jamais vue, n'a pas celle de A ; cela vaut par les cinq chemins de chargement — essai.
- C8 · L'échelle d'une carte survit au redémarrage, voyage avec les presets, et part dans
  l'export `.gmos` avec les cartes de l'Atlas ; l'import la rend — essai. Un preset ancien,
  sans échelle, se charge sans erreur et se déclare « valeur d'une case inconnue » — essai.
- C9 · Chaque échelle dit sa provenance (fichier VTT, nom, grille repérée, calée, genre, à la
  main) ; la règle et le Cortex écrivent « environ » quand elle n'est que supposée — essai.
- C19 · Un fichier `.dd2vtt` / `.uvtt` rangé dans la médiathèque y entre comme une image, avec
  son échelle (`pixels_per_grid`, 1 case = 5 pieds sauf mention contraire) — essai de la
  lecture + à l'écran par David.

**Distances et portées**

- C10 · La règle de mesure affiche la distance dans l'unité du jeu, le nom de la bande du
  pilote et son modificateur ; sur une carte sans échelle, des cases et aucune portée — essai
  de la fonction + à l'écran par David.
- C11 · Le pupitre, l'orchestrateur et le rapport du Cortex obtiennent **la même** distance et
  la même bande que la règle pour deux mêmes pions — essai (prolonge celui des trois appelants
  de `GridLogic.test.ts`).
- C12 · Un pilote à distance fixe : COC, deux pions à 60 m sur une carte à 1,5 m la case →
  « Moyenne » ; à 40 m → « Courte » ; un jeu en pieds convertit ; un jeu qui compte en cases
  n'a pas besoin de la valeur d'une case — essai.
- C13 · Un pilote à zones ou abstrait : aucune bande calculée par la distance ; le pupitre
  offre le choix de la bande, avec son modificateur — essai + à l'écran par David.
- C14 · Un pilote qui ne dit pas comment il compte garde le comportement d'aujourd'hui, et la
  règle le signale (« ce jeu ne dit pas comment il compte ») — essai.
- C15 · Les cercles de portée d'un pion suivent les bandes du jeu et l'échelle de la carte ;
  ils ne s'affichent pas si la carte est sans échelle ou le jeu à zones — à l'écran par David.
- C20 · Un pilote à portée relative à l'arme : BRP, arme de portée de base 50 m, cible à 80 m →
  la bande « jusqu'au double » ; Torg, arme « 3-10/25/40 », cible à 30 m → « Longue » ; une
  portée illisible fait demander la portée de base au meneur ; sans arme choisie, pas de bande —
  essai + à l'écran par David.

**Joueurs**

- C21 · Sur la tablette, une carte de l'Atlas qui a une échelle se mesure entre deux points :
  distance, bande et modificateur du jeu du personnage ; sans échelle, la règle n'est pas
  offerte — essai de la fonction + à la table par David (vraie tablette, contexte non sûr).
- C22 · La règle et les cercles tracés par le meneur apparaissent sur le Player Hub et la
  projection, et en disparaissent quand il les retire ; une tablette ou le Player Hub ne peut
  pas écraser l'échelle d'une carte — essai (relais) + à l'écran par David.

**Pilotes et documentation**

- C16 · La Forge demande la façon de compter, et refuse un modificateur non numérique, un seuil
  vide dans un pilote à distance fixe, ou une unité qu'on ne sait pas convertir — essai
  (`controlesDuPilote`).
- C17 · Les pilotes de David reçoivent leur façon de compter et la correction de leurs
  portées, livrés dans `Export Dirvers/corriges/` avec le lien vers `AGENTS.md`, sans erreur
  aux contrôles de la Forge — essai des contrôles + réimport par David.
- C18 · Le guide de Map-OS (`22-Map-OS-le-plateau.md`), le manuel des jeux (53, et la page de
  chaque jeu concerné), la synthèse des pilotes et le registre sont à jour — garde
  `electron/manuelDesJeux.test.ts`.

### Hors champ

- Les grilles hexagonales et le décompte « case par case » des diagonales (1-2-1) : la
  distance reste à vol d'oiseau.
- La lecture d'une barre d'échelle par un modèle de vision : pas assez fiable.
- Les lignes de vue, les obstacles, le mouvement par tour.
- Pour les jeux à zones : compter les zones traversées sur la carte (la bande se choisit).
- La carte vivante sur la tablette (pions, brouillard) : la tablette mesure sur l'image fixe
  de l'Atlas (décision du 12/12).
- La règle des joueurs envoyée au meneur ou aux autres joueurs : elle reste sur la tablette
  qui l'a tracée.
- Le détecteur de mouvement d'Alien branché sur la carte (piste notée dans
  `2026-10-13-integration-foundry-vtt.md`).

### Ce que David garde

- L'échelle de chaque carte (taille, décalage, valeur d'une case, unité, provenance) :
  redémarrage, presets, export `.gmos` des cartes de l'Atlas, sauvegarde automatique.
- Les presets existants se chargent tels quels (leur `gridSize` est conservé).
- Les pilotes non corrigés continuent de marcher comme aujourd'hui (C14).
- La règle et les cercles ne se gardent pas : ce sont des gestes de séance.

## Décisions

- 12/12 — David : **« Les trois façons »** de compter (distance fixe, relative à l'arme, zones
  et abstraite) entrent dans ce chantier → C20, T9, T16.
- 12/12 — David : l'échelle vit **« par carte, voyage avec l'Atlas »** → registre par adresse de
  carte dans Map-OS, comme le brouillard ; l'export `.gmos` emporte celles des cartes de
  l'Atlas de la campagne → T6, T7.
- 12/12 — David : les **quatre sources** de proposition — nom du fichier, grille dessinée dans
  l'image, genre de la carte de l'Atlas, fichiers Dungeondraft / VTT ; le calage à la main est
  toujours offert → T2 à T5, T20.
- 12/12 — David : la règle et les cercles pour **« Meneur, projection et tablettes »**, précisé
  le même jour, la tablette n'ayant pas de carte vivante : **« Règle sur l'image de l'Atlas »**
  → C21, C22, T18, T19.
- 12/12 — David : la correction des pilotes **« Oui, en fin de chantier »** → C17, T21.
- 12/12 — David : la portée de l'arme se lit **« Fiche, avec saisie de secours »** → C20, T9.
- 12/12 — *mes choix par défaut, que David peut corriger à la relecture* :
  - Valeurs par genre de carte : `battlemap` et `dungeon` 1,5 m ; `city` 10 m ; `region` 1 km ;
    `world-map` 50 km. Toujours affichées comme « supposées ».
  - L'ordre des sources : fichier VTT, puis nom du fichier, puis grille repérée, puis genre ; le
    calage manuel l'emporte toujours.
  - Une carte vidéo : pas de grille repérée (on ne lit pas d'image) ; nom, genre et calage
    restent offerts.
  - Le nom du champ du pilote : `tactical.mesure`, valeurs `distance`, `arme`, `zones`,
    `abstraite` ; absent = comportement d'aujourd'hui (C14).
- 12/12 — *décidé en T1* : l'échelle porte **deux provenances**, celle de la taille de case
  (`fichier-vtt`, `nom-du-fichier`, `grille-reperee`, `calee`, `a-la-main`, `ancien-preset`) et
  celle de la valeur d'une case (`calee`, `a-la-main`, `genre`, `convention`, `inconnue`). Une
  grille repérée dans l'image donne une taille sûre et le genre de carte une valeur supposée :
  une seule provenance aurait obligé à mentir sur l'une des deux. Seule la provenance de la
  valeur décide du « environ » (`genre` et `convention`). Les unités se reconnaissent par
  correspondance exacte (« bande de portée de l'arme » n'est pas une longueur).
- 12/12 — David, sur les trois dessins Stitch de T11 : **« Je garde les trois dessins »** →
  le panneau « Échelle de la carte », la règle, les cercles et le groupe « Mesure » (T12 à
  T15) suivent `stitch-1-map-os.jpg` ; la section tactique du pupitre (T16),
  `stitch-2-pupitre.jpg` ; la règle de la tablette (T19), `stitch-3-tablette.jpg`. Seuls les
  ajouts comptent : ce que Stitch a réinventé de l'existant ne se reprend pas.
- 12/12 — David, pendant T21 : les armes rangées en **champs numérotés** (Delta Green, Degenesis,
  Traveller, RuneQuest : `arme1`, `arme1_portee`…) — **« Étendre le code »** → `tactical.armes`
  accepte un motif à numéro, `{"noms":"arme{n}","portees":"arme{n}_portee"}`.
- 12/12 — David, pendant T21 : quand le livre ne donne pas un modificateur à ajouter au jet (une
  difficulté, une compétence divisée, un niveau requis, un Désavantage) — **« 0, le libellé le
  dit »** → « Portée moyenne : compétence ÷ 2 », « Zone adjacente : +1 à la Difficulté ».
- 12/12 — *décidé en T21* (choix par défaut, que David peut corriger) :
  - **Le classement se lit dans la fiche « distances et portées » du corpus**, relue contre le
    livre, et corrige le tableau du 12/12 lu sur les exports : **Cthulhu Hack** compte en mètres
    (1,5 / 20 / 40 m), pas en bandes abstraites ; **Crimes, RuneQuest, Traveller, Maléfices, Rêve
    de Dragon, Barbarians, Argyropée et Vampire** comptent selon l'arme (les seuils des exports
    étaient des catégories d'armes, des distances de poursuite ou des zones de rencontre) ;
    **Dune** compte en zones, **Symbaroum** en bandes abstraites ; **Within** n'est pas touché
    (ni corpus ni livre dans le dépôt).
  - **Un jeu « distance » déclare les cinq bandes** : une bande absente retomberait sur le défaut
    d'Alien, en cases. Un jeu à quatre bandes donne à la longue le seuil de la moyenne (jamais
    atteinte, pas de cercle) et met sa dernière bande dans l'extrême, qui ramasse tout au-delà.
    Au-delà du dernier seuil du livre, l'extrême le dit (« Au-delà de 200 m : hors de portée des
    armes de jet », Pendragon).
  - **« Au contact » sans distance dans le livre vaut 2 m** (COC, Crimes, RuneQuest, Vampire…) :
    deux pions voisins, diagonale comprise, sur une carte à 1,5 m la case.
  - **Un jeu à l'arme dont le livre interdit le tir au-delà** n'a pas d'extrême (Nephilim : au-delà
    du double ; RuneQuest : au-delà de deux fois l'effective ; Crimes : au-delà de la portée
    maximale) : le pupitre dit « hors de portée ». **Un livre qui ne fixe pas de limite** garde
    une extrême sans facteur, qui le dit (BRP, Delta Green, Torg, Barbarians, Argyropée).
  - **Barbarians a sept facteurs de portée** pour cinq bandes : les trois derniers (×5 −4,
    ×6 −6, ×7 −8) tiennent dans l'extrême, à −4, et son libellé les écrit.
  - **Les pilotes partent de la dernière version livrée** (export du 21/11 au 09/12, ou corrigé
    déjà réimporté), pas d'exports frais : la consigne de réimport dit à David d'exporter d'abord
    un pilote modifié depuis, et le script repart de cet export en quelques secondes.
  - **Version mineure + 1** (Alien 1.12.0 → 1.13.0) ; seul le bloc `tactical` change, ce que le
    script vérifie à chaque pilote.
  - ⚠️ Les scripts `finir_<jeu>` qui repartent d'un export (RuneQuest, Traveller…) réécriraient
    l'ancien bloc s'ils étaient relancés sur un export d'avant ce réimport.

- 12/12 — *décidé en T20* (choix par défaut, que David peut corriger) :
  - **L'échelle d'un export VTT importé est acceptée** : ranger le fichier est le geste du
    meneur, et la taille de case y est exacte (`pixels_per_grid`, décalage nul). La carte se
    charge donc grille posée, sans proposition ni « Accepter » (parcours 2). La valeur d'une
    case reste **supposée** (5 pieds, provenance `convention`) : règle et Cortex disent
    « environ » tant que David ne la corrige pas.
  - **Seule l'image entre dans la médiathèque**, sous le nom de l'export (`La taverne
    30x20.dd2vtt` → `La taverne 30x20.png`) ; murs, portes et lumières du fichier sont
    ignorés. L'échelle se range sous l'identifiant du nouveau média, celui que Map-OS charge.
  - **Le doublon se juge sur l'image** qui entrerait (nom et taille), pas sur l'export.
  - **Un export illisible est un échec nommé**, comme un refus de la base, et n'arrête pas les
    suivants. Une image refusée par la base ne range pas d'échelle.
  - Chaque export se lit **juste avant d'être rangé** : une carte Dungeondraft pèse souvent
    des dizaines de mégaoctets, on n'en garde qu'une en mémoire. La question du doublon se pose
    donc au fil de l'import, et non plus toutes avant.
  - Le sélecteur de fichiers montre les `.dd2vtt`, `.df2vtt` et `.uvtt` là où il prend des
    images ; `filtreDeSelection` ne change pas.

- 12/12 — *décidé en T19* (choix par défaut, que David peut corriger) :
  - **La règle est offerte** quand la carte a une échelle avec une valeur d'une case, ou quand
    le jeu du personnage compte en cases ; sinon, pas de bouton « Mesurer ».
  - **Deux touchers, un troisième recommence** ; pas de glisser, plus sûr au doigt. Échap (ou
    « Mesurer » de nouveau) range la règle sans fermer la carte.
  - **Le jeu est celui du personnage de la tablette** (`piloteDuPersonnage`, la règle de la
    fiche) ; sans personnage, les portées par défaut, et le bandeau le dit.
  - **L'échelle voyage dans la carte de l'Atlas envoyée** (`AtlasMap.echelle`), lue sous
    l'adresse d'origine ; l'Atlas du meneur n'est pas touché. Une échelle corrigée repart avec
    la séance.
  - ⚠️ **Hypothèse** : la taille de case rangée vaut pour l'image en taille réelle — c'est ce
    que lit Map-OS, et l'image part vers la tablette sans être réduite (`resolveToSendableUrl`
    dépose le fichier tel quel). Une image réduite en chemin fausserait la règle.
  - Pour un jeu à zones ou à portée d'arme, la tablette dit la distance et la note du meneur
    (« … au pupitre ») : c'est lui qui tranche la portée.
- 12/12 — *décidé en T18* (choix par défaut, que David peut corriger) :
  - **Ce qui part vers la table est déjà calculé** : le texte de la règle tel que le meneur le
    lit (dans sa langue) et le rayon de chaque cercle. La table n'a ni pilote ni échelle à
    relire, et ne peut donc pas dire autre chose que le meneur.
  - **La règle et les cercles partent tant que la carte est projetée** (Player Hub ou
    moniteur) ; quand il ne projette pas, rien ne part. Map-OS quitté, ils disparaissent de la
    table.
  - **L'explication « pas de cercles » reste chez le meneur** : la table ne voit que ce qui se
    dessine.
  - **Au-dessus du brouillard**, comme les pings : ⚠️ une règle tirée jusqu'à un pion caché
    montre aux joueurs où elle s'arrête. C'est le meneur qui choisit de la montrer ; à revoir
    si David préfère la placer sous le brouillard.
  - Un Player Hub d'avant T18 ignore le champ.
- 12/12 — *décidé en T17* (plan approuvé par David : « vas-y pour T17 comme tu l'as décrit ») :
  - **Le rapport envoyé au modèle garde le mot du pilote** (« mètres », « zones ») et ajoute
    « environ » devant la distance quand la valeur d'une case est supposée ; le conseil de
    l'orchestrateur, lu par le meneur, écrit la distance comme la règle (« environ 60 m »).
  - **Sans portée calculée, une seule ligne** dit pourquoi et laisse le meneur juger ; les
    neutres n'y comptent pas.
  - **L'échelle rangée fait foi** : une échelle sûre ne laisse aucun doute, même grille
    éteinte ; une échelle supposée se dit une fois ; sans échelle rangée, l'avertissement de la
    grille éteinte reste, comme avant.
  - **L'orchestrateur ne donne toujours aucun conseil sans bande calculée** (décision de T8).
  - Constaté : depuis T16, `map/TacticalService.ts` (`tacticalService.getRangeInfo`) n'est plus
    lu que par l'essai C11 de `GridLogic.test.ts` — le pupitre passe par `porteeEntre`
    directement. Laissé en place ; à retirer avec son essai en T22 si David le veut. **Retiré le
    12/12, après T22** — David : « Retires les s'il peut y avoir confusion ». `TacticalService.ts`
    et son essai supprimés ; les cas de `GridLogic.test.ts` lisent `porteeEntre` (le pupitre a
    son essai dans `dice/SectionTactique.test.tsx`). Vérifié : 29 fichiers voisins, 348 essais,
    `tsc -b` 0, eslint 0, suite complète verte (1 103 fichiers, 12 996 essais : l’essai retiré en moins).
- 12/12 — *décidé en T16* (choix par défaut, que David peut corriger) :
  - **Le modificateur ne s'applique au jet que par son bouton** ; rien n'est posé d'office,
    même quand la bande est calculée.
  - **Un autre tireur ou une autre cible efface la bande choisie** ; un autre tireur efface
    aussi l'arme et la portée tapée — même si l'on revient au premier.
  - **La portée tapée l'emporte sur celle de la fiche** (décision de T9) ; elle se propose
    d'office quand la portée est illisible ou que la fiche n'a pas d'arme, et à la demande
    (« Taper la portée… ») sinon.
  - **Au-delà de ce que l'arme porte**, le pupitre l'écrit et ne propose aucun modificateur.
  - Les clés `dice.tactical.distance` et `range_category` ne sont plus lues ; laissées en place.
- 12/12 — *décidé en T15* (choix par défaut, que David peut corriger) :
  - **Les cercles entourent le pion choisi** (celui qu'on a cliqué avec l'outil des pions) ;
    sans pion choisi, rien. Un bouton « Cercles » à côté de la règle les montre et les retire,
    Échap aussi.
  - **Un cercle par seuil** (contact, courte, moyenne, longue), nommé dans son anneau ; le nom
    de l'extrême se lit au-delà du dernier cercle. Les seuils sont ceux de `getRangeInfo`, repli
    par défaut et plancher du contact compris.
  - **Jeu à portée d'arme : pas de cercles** sur la carte — ils dépendent de l'arme, qui se
    choisit au pupitre (T16). Le pion dit pourquoi, comme pour une carte sans échelle ou un jeu
    à zones.
  - **Constaté en écrivant l'essai** : la règle, le pupitre et le Cortex arrondissent la
    distance au dixième de l'unité du jeu (décision de T8) — 100 m pour un jeu en kilomètres.
    Un seuil plus fin que ce pas (contact à 0,1 km) ne se distingue pas. Sans conséquence pour
    les pilotes lus le 12/12 ; à revoir si un jeu en kilomètres déclare des seuils fins.
- 12/12 — *décidé en T14* (choix par défaut, que David peut corriger) :
  - **La règle se prend et se pose** (bouton « Règle » du groupe « Mesure ») : elle passe
    par-dessus l'outil en cours sans le remplacer ; le clic du milieu déplace toujours la vue.
    Prendre la règle arrête un calage en cours.
  - **Le trait reste affiché** après qu'on a relâché, jusqu'au trait suivant ou jusqu'à ce que
    la règle soit posée (bouton ou Échap).
  - **Un bout posé sur un pion s'aimante à son centre** (dans le rayon du pion affiché).
  - **Sans bande calculée, la règle dit pourquoi** en clair : carte sans échelle, jeu à zones
    ou abstrait (la bande se choisit au pupitre, T16), jeu à portée d'arme (l'arme se choisit
    au pupitre), unité du jeu illisible. Un jeu muet garde le calcul d'avant, en cases, et
    l'écrit.
  - Le modificateur s'écrit avec son signe : « (−2) », « (0) », « (+1) ».
- 12/12 — *décidé en T13* (choix par défaut, que David peut corriger) :
  - **Le décalage dessiné est celui de l'échelle de la carte quand sa taille est celle de la
    grille** ; sinon (taille réglée sans carte, état incohérent) la grille part de zéro. Un
    décalage pensé pour une autre case ne se reporte pas.
  - **La grille proposée se voit même grille éteinte**, par-dessus l'image, en couleur
    d'accent : c'est elle que le meneur juge avant « Accepter ». La grille en place reste
    dessinée dessous avec ses réglages.
  - **Le décalage projeté appartient au meneur** : retiré des échos des fenêtres secondaires,
    comme la cible et le moniteur. *La taille, la couleur et l'opacité projetées ne le sont pas
    encore* (comportement d'avant, hors de ce chantier) ; le meneur les rediffuse 50 ms après
    tout écho.
  - Un Player Hub d'avant T13 ignore le champ ; un meneur d'avant T13 ne l'envoie pas : la
    grille part de zéro, comme avant.
- 12/12 — *décidé en T12* (choix par défaut, que David peut corriger) :
  - **Une correction est l'accord du meneur** : taille, décalage, valeur et unité tapés
    s'appliquent et se rangent au fil de la frappe, pour que la grille se pose sous ses yeux ;
    seule une proposition attend « Accepter ». Corriger une proposition l'accepte, corrigée.
  - **« Plus tard »** écarte une proposition sans rien ranger (le « refuser n'écrit rien » de
    T12) : elle reviendra au prochain chargement. « Sans échelle » reste la décision rangée.
  - **On ne cherche une proposition** que pour une carte jamais vue, ou dont l'échelle vient
    d'un ancien preset jamais revu (taille « ancien preset », valeur inconnue) : sans cela, les
    cartes de David, toutes passées en « ancien preset » en T6, n'auraient jamais rien reçu.
    « Sans échelle » sur un ancien preset range sa taille « à la main », pour que la
    proposition ne revienne pas.
  - **Le genre** vient de la carte de l'Atlas dont l'image est celle qu'on charge (quel que
    soit le chemin de chargement) ; une carte de la médiathèque n'en a pas.
  - **Le repérage** lit une copie réduite à 1 600 px de côté au plus : une case de moins de
    16 px sur une très grande image peut échapper. Une image qu'on ne peut pas lire (autre
    origine sans CORS) donne ses dimensions sans grille. Une vidéo n'est pas lue.
  - **Le calage** garde la taille de case et sa provenance, et range la valeur « calée » dans
    l'unité du trait. Le trait est un état en mémoire (pas persisté) ; Échap l'abandonne, par
    le registre des surcouches.
  - **Le décalage se replie dans une case** (−1 revient à « taille − 1 »).
  - **La grille proposée par-dessus l'image** (C5) et le décalage de la grille dessinée
    viennent avec T13 : c'est le même dessin (`MapCanvas`, carte projetée).
- 12/12 — *décidé en T6* (choix par défaut, que David peut corriger) :
  - **Une carte jamais vue repart sur la grille par défaut (50 px)** au lieu d'hériter de la
    précédente. La couleur, l'opacité et l'affichage de la grille restent des préférences
    communes.
  - **« Carte sans échelle » est une échelle rangée dont la valeur est inconnue** : la grille
    reste (on mesure en cases), aucune portée, et la proposition ne revient pas.
  - **Le curseur de grille actuel range sa taille pour la carte chargée** (« à la main », la
    valeur déjà connue est gardée) : une grille réglée hier se retrouve avant même le panneau
    de T12.
  - **Rien de ce que David avait réglé ne se perd** : au premier démarrage, la carte en cours
    puis chaque preset reçoivent leur taille de grille d'alors (« ancien preset », valeur
    inconnue). Pas de changement de `version` du magasin : sans fonction de migration,
    zustand aurait refusé de réhydrater l'ancien état ; la reprise se fait dans `merge`.
  - **Un preset ne remplace jamais l'échelle déjà rangée pour sa carte** ; à taille égale,
    c'est l'échelle rangée (avec sa valeur) qui s'applique.
  - Une adresse de plus de 512 caractères (image en « data: ») est rangée sous son empreinte,
    pour ne pas mettre toute l'image dans le `localStorage`.
  - **L'écho du Player Hub** : le contrat entre fenêtres (`contratsEntreFenetres.ts`) ne lit
    que les champs qu'il nomme, et n'en nomme aucun de l'échelle — un écho ne peut pas
    l'écraser sans toucher à `CrossWindowEventService`. Un essai garde cette propriété.
- 12/12 — *décidé en T8* (choix par défaut, que David peut corriger) :
  - **Le pupitre, sans bande calculée** (jeu à zones, case sans valeur, unité illisible),
    n'affiche que la distance, avec la clé existante ; le choix de la bande par le meneur est
    T16.
  - **L'orchestrateur du Cortex ne donne aucun conseil de portée sans bande calculée** : il ne
    l'invente pas.
  - **Le rapport du Cortex** dit la distance dans l'unité du jeu quand la bande est calculée,
    sinon dans celle de la carte (ou en cases) ; sans bande, il n'écrit pas « [Portée …] ». La
    formulation finale (« environ », bande à juger) est T17.
  - **Le flanquement reste jugé sur la grille** (1,5 case), quelle que soit l'unité du jeu.
  - **Le plancher « au moins une unité pour le contact »** de `GridEngine.getRangeInfo` ne vaut
    plus qu'en cases : en kilomètres, il avalait toute la courte portée.
  - Les distances comparées aux seuils sont arrondies au dixième, comme celles qu'on affiche.
- 12/12 — *décidé en T9* (choix par défaut, que David peut corriger) :
  - **Une bande d'un jeu à portée d'arme porte `multipleDeLaPortee` (N fois la portée de
    base) ou `rangDansLaPortee` (le N-ième segment écrit)** ; sans l'un ni l'autre, elle garde
    son seuil fixe `maxUnits` — le corps à corps. `maxUnits` reste obligatoire dans le type
    (huit lecteurs le lisent), ignoré pour une bande à facteur.
  - **La portée écrite se lit par segments séparés par « / », dernier nombre de chacun** ;
    tout mot qui n'est pas une unité connue la rend illisible (« Courte », « PUI+2 »,
    « Force × 3 m ») : c'est au meneur de taper la portée. Des segments qui reculent ou deux
    unités différentes : illisible aussi.
  - **La saisie du meneur, quand elle n'est pas vide, remplace la fiche**, même lisible ; elle
    se lit comme la fiche (« 50 », « 3-10/25/40 »).
  - **L'unité comparée** : celle écrite sur l'arme, sinon celle du pilote ; aucune des deux
    lisible → pas de portée.
  - **Au-delà de la dernière bande, l'arme ne porte plus** (raison `hors-de-portee`) quand la
    bande extrême a un facteur ou que le jeu n'en déclare pas ; une extrême sans facteur
    (Torg) ramasse tout ce qui est au-delà. Un rang que l'arme n'écrit pas rend sa bande
    inatteignable.
  - **Où la fiche écrit les armes** : `tactical.armes` (noms et portées, lignes appariées
    comme Alien), sinon les champs d'équipement de la famille Alien s'ils ont une portée.
- 12/12 — *décidé en T10* (choix par défaut, que David peut corriger) :
  - **Une façon de compter absente n'est pas un constat de la Forge** : la consigne la demande,
    et c'est la règle, à l'écran, qui signale le calcul d'avant (C14). Un avertissement aurait
    frappé les 25 pilotes avant leur correction (T21) — il faisait échouer six essais de
    `electron/` (pilotes COC et Shadowrun fabriqués par les scripts de `outils/`). Il pourra
    être posé une fois T21 livré.
  - **Erreurs** : façon de compter inconnue ; modificateur qui n'est pas un nombre (toutes
    façons de compter) ; à distance fixe, seuil vide, unité absente ou non convertible ; à
    portée d'arme, bande à la fois à multiple et à rang, multiple non positif ou qui recule,
    rang qui n'est pas un entier à partir de 1 ou qui recule, aucune bande qui dépende de
    l'arme, bande sans facteur ni seuil fixe, unité écrite non convertible (son absence est
    permise : l'arme peut l'écrire), champs `tactical.armes` absents de la fiche.
    **Avertissement** : un jeu à portée d'arme sans champs d'armes (le meneur tapera chaque
    portée). Les zones et l'abstraite n'ont besoin ni de seuils, ni d'unité convertible.
  - L'ordre des seuils (« une bande plus lointaine ne porte pas moins loin ») ne se contrôle
    plus sur `maxUnits` dans un jeu à portée d'arme, où il se contrôle sur les multiples et
    les rangs.

## Le comment

### Fichiers et réutilisation

**Le socle, sans écran** (nouveau dossier `src/modules/map/echelle/`) :

- `echelle.ts` — le type `EchelleDeCarte` : `caseEnPixels`, `decalage {x, y}`, `valeurDUneCase`
  (nombre ou `null` = inconnue), `unite` (`m`, `km`, `pieds`, `cases`…), `provenance`
  (`fichier-vtt`, `nom-du-fichier`, `grille-reperee`, `calee`, `genre`, `a-la-main`,
  `ancien-preset`), `acceptee`. Les fonctions pures : distance réelle entre deux points
  (pixels → cases → unité du jeu, avec conversion m/km/pieds/yards), « supposée ou non »,
  calage par un trait.
- `propositionsDEchelle.ts` — lit le nom du fichier (`30x20`, `30 x 20`, `30×20`), le genre de
  la carte de l'Atlas ; ordonne les propositions.
- `grilleDeLImage.ts` — repère la période et le décalage d'une grille sur un tableau de
  luminance (gradients projetés sur les deux axes, autocorrélation, repliement de phase).
  Pur, sans canvas : le composant fournit les pixels d'une copie réduite de l'image.
- `fichierVtt.ts` — lit un `.dd2vtt` / `.uvtt` (JSON : `resolution.pixels_per_grid`,
  `map_size`, image en base64) → un `File` image et une échelle.
- `porteeEntre.ts` — **la seule fonction qui dit la portée** : distance réelle + pilote (+ arme)
  → bande, libellé, modificateur, ou « à choisir » (zones, abstraite, arme manquante). Elle
  s'appuie sur `GridEngine.getRangeInfo`, qui reçoit désormais une distance dans l'unité du
  jeu ; le plancher de contact à 1 ne s'applique qu'aux cases.
- `porteeDeLArme.ts` — lit une portée d'arme écrite (« 3-10/25/40 » → segments séparés par
  « / », dernier nombre de chacun ; « 50 m » ; « 50 » ; « Courte » → illisible).

**Réutilisé tel quel** : le modèle du brouillard rangé par adresse (`fogDB`, `setMap`) ;
l'import groupé de la médiathèque (`importerPlusieursMedias.ts`, contexte `ajouter(File)`) ;
`piloteDuPersonnage` (le jeu d'un personnage, pour la tablette) ; le relais `map` déjà
autorisé au Player Hub et au projecteur ; `HubLecture` sous `HubAtlasViewer`.

**Modifiés** (tous dans `src/` ⛔) :

| Fichier | Ce qui change |
|---|---|
| `types/drivers.ts` | `TacticalConfig.mesure` ; une bande peut porter `multipleDeLaPortee` ou `rangDansLaPortee` au lieu de `maxUnits` ; `tactical.armes` (champs de fiche `noms` et `portees`, lignes appariées comme Alien) |
| `map/types.ts`, `map/useMapStore.ts` | `echellesDesCartes` (adresse → échelle), `echelle` courante, proposition en attente ; `setMap` applique celle de la carte ou aucune ; presets portent l'échelle ; persistance (`partialize`) ; règle et cercles en cours (non persistés) |
| `map/projectionDeLaCarte.ts`, `remote/lectureDuHub.ts`, `remote/types/donneesDuHub.ts` | champs projetés : décalage de grille, règle, cercles ; données de session du hub : échelles des cartes de l'Atlas |
| `map/components/MapControls.tsx` | panneau « Échelle » (proposition, accepter, corriger, sans échelle, calage), taille au pixel ; outils « règle » et « cercles » |
| `map/components/MapCanvas.tsx`, `PlayerMapCanvas.tsx` | grille décalée ; dessin de la règle et des cercles |
| `map/TacticalService.ts`, `tactical-ai/logic/GridEngine.ts` | passent par `porteeEntre` |
| `dice/DiceBoard.tsx` | section tactique : distance réelle, choix de la bande (zones, abstraite), choix de l'arme (arme) |
| `tactical-ai/hooks/useTacticalOrchestrator.ts`, `tactical-ai/logic/TacticalNarrativeService.ts` | distance réelle, unité, « environ » à la place du seul signal « grille éteinte » |
| `system/archive/NexusService.ts` | exporte et réimporte les échelles des cartes de l'Atlas de la campagne |
| `components/hub/HubAtlasViewer.tsx` (+ `HubLecture` si besoin) | règle à deux points sur l'image |
| `components/media/…` (import) | un `.dd2vtt` / `.uvtt` passe par `fichierVtt.ts` avant `ajouter` |
| `forge/rules/GroupesDeChamps.ts`, `forge/rules/controlesDuPilote.ts` | consigne : la façon de compter, les bandes à multiple ; contrôles de C16 |
| `services/purge/…` | les échelles des cartes purgées partent avec elles (si la carte est un détenteur enregistré) |
| fichiers i18n de Map-OS, du pupitre, du hub | libellés neufs |

### Données : qui lit, qui écrit

| Donnée | Écrit par | Lu par |
|---|---|---|
| `echellesDesCartes` (`useMapStore`) | **le meneur seul** : panneau Échelle, import VTT, import `.gmos` | `setMap`, la règle, les cercles, `porteeEntre` (pupitre, Cortex), l'export, les données du hub |
| `echelle` courante | `setMap`, le panneau Échelle | les mêmes, `projectionDeLaCarte` (taille et décalage de grille) |
| règle et cercles du meneur | le meneur (outils de Map-OS) | `MapCanvas`, `projectionDeLaCarte` → Player Hub, projection |
| règle d'une tablette | la tablette, en mémoire locale | la tablette seule |
| `tactical.mesure`, bandes, `tactical.armes` | la Forge, le réimport du pilote | `porteeEntre`, le pupitre, le hub |

⚠️ **Plusieurs écrivains pour une même donnée** (le motif récurrent) : le Player Hub
**republie** l'état de la carte (positions de pions) sous le type `map`, et le meneur l'assainit.
L'assainissement doit **ignorer** `echellesDesCartes`, `echelle`, la règle et les cercles venus
d'une fenêtre secondaire — sinon un écho du hub remettrait une échelle périmée (C22). À
vérifier dans `CrossWindowEventService` avant T6 (skill `auditer-un-parcours`).

### Risques GM-OS (cochés)

- [x] **Fenêtres multiples** : hub et projecteur n'écrivent pas l'échelle (garde
  `ecritureReserveeAuMJ` du magasin de cartes à vérifier, assainissement ci-dessus).
- [x] **Chemin de données** : aucun changement dans `electron/main.ts` ni accès à `userData` :
  tout se passe dans le rendu (localStorage du magasin, IndexedDB si l'on suit `fogDB`).
- [x] **Tablettes** : contexte **non sûr** en `http://192.168…` — pas de `crypto.randomUUID` ni
  d'API `[SecureContext]` dans la règle de la tablette ; rechargées par Vite en `npm run dev` :
  la règle est un état local, la perdre ne coûte rien. Essai sur vraie tablette (C21).
- [x] **Les deux ports** : l'image de l'Atlas arrive déjà à la tablette par le SyncServer
  (`mediaPort`) ; la règle mesure sur la taille réelle de l'image, pas sur sa taille affichée.
- [x] **Textes** : clés i18n créées et vérifiées présentes ; tailles dans les deux régimes
  (atelier pour le panneau Échelle, table pour la règle).
- [x] **Échap et surcouches** : les modes « calage » et « règle » sortent par Échap via le
  registre unique des surcouches.
- [x] **Pas de magasin neuf** (champs ajoutés à `useMapStore`). Si un magasin naît malgré tout :
  gardes `nomsSansEcrivainNiLecteur` et `registreComplet`, qui ne tournent que dans la suite
  complète.
- [x] **Sauvegarde automatique** : vérifier qu'elle couvre le localStorage du magasin de cartes
  (ou l'IndexedDB si l'on y range les échelles) — T6.

### Écran : prompt Stitch

Consigne de David du 02/11 : captures Playwright de départ, puis un prompt Stitch tiré du code ;
on ne code aucune interface avant que David ait choisi le dessin (T11).

**Captures de départ** (12/12, `e2e/capturesEchelleDesCartes.spec.ts`, campagne de démonstration
dans une instance jetable) : [`2026-12-12-echelle-des-cartes/`](2026-12-12-echelle-des-cartes/) —
`depart-map-os.jpg` (la carte, la grille, la colonne de droite), `depart-map-os-grille.jpg` (le
panneau « Grille tactique » : taille par pas de 10, opacité, couleur), `depart-pupitre.jpg` et
`depart-pupitre-tactique.jpg` (« Conseil Tactique » : attaquant, cible, « Portée : Longue ·
15.3 cases (765px) », modificateur −2), `depart-tablette-lieux.jpg` et
`depart-tablette-lieu-ouvert.jpg` (l'Atlas de la tablette et la lecture d'un lieu).

**Trois prompts, un projet Stitch neuf chacun** (un projet ne montre que son premier dessin). La
palette et les polices sont celles du thème affiché (`themeDeLInterface.ts`, « cyberpunk ») ;
les libellés sont ceux de l'interface, en français.

**Prompt 1 — Map-OS, le panneau « Échelle », la règle et les cercles (meneur, 1440 × 900)**

> Desktop app screen, 1440 × 900, dark UI for a tabletop RPG game master. Colors: background
> #020617, panels #0f172a, raised panels #1b2235, borders #1e293b, text #f8fafc, muted text
> #90a1b9, accent cyan #06b6d4, warning amber #fe9a00, danger #fb2c36. Titles in uppercase
> "Orbitron", body "Inter", numbers "JetBrains Mono". Thin 1 px borders, small radius, no
> gradients, no drop shadows.
> Layout (keep it): a left navigation column (220 px, module list, "Cartographie" selected); a
> header "CARTOGRAPHIE" with buttons "CORTEX TACTIQUE", "RECADRER LA VUE", "PROJETER LA
> CARTE"; two toolbars (fog of war tools, token tools); a large battle map canvas (a top-down
> sci-fi station plan with rooms, a faint square grid drawn over it, three round tokens "Nel
> Varga", "Teo Marsh", "L'Écho"); a right sidebar 300 px wide of stacked panels.
> Design these additions only:
> 1. In the right sidebar, a panel "ÉCHELLE DE LA CARTE" at the top, in its "proposal" state:
>    a card reading "Grille repérée : 70 px, décalée de 12 px" and "Carte de combat → 1 case =
>    1,5 m" with a small amber badge "supposé"; a provenance line "Source : grille repérée ·
>    genre de carte"; three buttons "ACCEPTER" (accent, filled), "CORRIGER", "SANS ÉCHELLE".
>    Below, the "correct" fields shown expanded: "Taille de case" number input with − / +
>    (value "70 px"), "Décalage X" and "Décalage Y" ("12 px", "0 px"), "1 case =" number
>    ("1,5") with a unit select ("m"), and a secondary button "CALER PAR UN TRAIT".
> 2. On the map, the proposed grid drawn in accent cyan at 40 % opacity over the image.
> 3. A ruler measured on the map from "Nel Varga" to "L'Écho": a straight dashed accent line
>    with end dots and a label chip at its middle "34 m — Moyenne (−2)".
> 4. Range rings around "Teo Marsh": four concentric thin circles, each labelled at its top
>    with the game's band name ("Courte", "Moyenne", "Longue", "Extrême"), very low fill.
> 5. A small map toolbar group "MESURE" with two toggle buttons "RÈGLE" (active) and "CERCLES".
> That's ALL. Do not add any other panel, chart, avatar, menu or text.

**Prompt 2 — le pupitre, la section « Conseil Tactique » dans ses trois cas (meneur)**

> Desktop app panel, three variants side by side on a 1440 × 900 canvas, each 360 px wide, dark
> UI. Same colors and fonts: background #020617, panel #0f172a, raised #1b2235, borders
> #1e293b, text #f8fafc, muted #90a1b9, accent #06b6d4, amber #fe9a00; titles uppercase
> "Orbitron", body "Inter", numbers "JetBrains Mono". Each variant is the dice roller's section
> "CONSEIL TACTIQUE" (target icon), with two selects "ATTAQUANT" ("Nel Varga") and "CIBLE"
> ("L'Écho"), then a result box:
> A. Fixed-distance game: "34 m" big in mono, "Portée : Moyenne" in accent, and on the right
>    "MODIFICATEUR" with a button "−2" that applies it to the roll.
> B. Weapon-relative game: a select "ARME" ("Fusil de chasse"), a line "Portée lue sur la
>    fiche : 50 m", then "80 m", "Portée : jusqu'au double", modifier button "−20". Below, in
>    a second smaller state, the fallback: "Portée illisible sur la fiche" in amber and a number
>    input "Portée de base" with unit "m".
> C. Zone game: "Distance sur la carte : 3 cases" in muted text, the note "Ce jeu compte en
>    zones : choisissez la portée", and a row of five selectable chips "Même zone 0",
>    "Adjacente +1", "Éloignée +2", "Hors de portée +3", one selected, then the modifier button.
> That's ALL. No dice, no history, no extra panel.

**Prompt 3 — la tablette, la règle sur l'image d'un lieu de l'Atlas (joueur)**

> Tablet screen, 1280 × 800 landscape, touch UI, dark. Colors: background #020617, panel
> #0f172a, borders #1e293b, text #f8fafc, muted #90a1b9, accent cyan #00e5ff, danger #fb2c36;
> bold uppercase sans-serif titles, body "Inter". Keep: a modal "Station Varn" over the dimmed
> "Atlas des Lieux Visités" page, with a "FERMER" button top right, two tags "LIEU VISITÉ",
> "BATTLEMAP", the description "Le pont C, entre le sas et le relais.", and a bottom navigation
> of large tabs (DIRECT, ARCHIVES, PNJ, LIEUX active, INVENTAIRE, CARTES, MODULES DU JEU /
> FICHE, NOTES, MESSAGES, QUITTER).
> Design these additions only: the location image enlarged to most of the modal; a large touch
> toggle "MESURER" (ruler icon) above it; two touch points placed on the map with a dashed
> accent line between them and a label chip "34 m — Moyenne (−2)"; a hint line "Touchez deux
> points de la carte"; a small note "Selon le jeu de Nel Varga". Touch targets at least 48 px.
> That's ALL. No tokens, no fog, no other controls.

### Essais

- Unitaires : `npx vitest run --maxWorkers=4 src/modules/map src/modules/tactical-ai
  src/modules/dice src/modules/forge src/modules/remote src/modules/system/archive` (depuis
  PowerShell en `C:\`, voir la mémoire « vitest et la lettre du lecteur »).
- Types : `npx tsc -b`.
- e2e : un parcours qui traverse les fenêtres (règle du meneur visible au Player Hub) —
  `npm run build` d'abord.
- Gardes du dépôt : suite complète avant tout push (gardes de `electron/`, `manuelDesJeux`,
  `registreComplet`).

## Tâches

**Le socle, sans écran**

- [x] T1 · Type `EchelleDeCarte`, distance réelle, conversions, calage par un trait,
      « supposée » — `map/echelle/echelle.ts` · couvre C3, C9, C12 (conversion) · essai :
      `echelle.test.ts` · touche src/ ⛔
      — **fait le 12/12** (GM-OS fermé, dit par David) : `lireUniteDuJeu`, `convertir`,
      `distanceEntre`, `calerParUnTrait`, `valeurEstSupposee`, `echelleDUnAncienPreset`,
      `lireEchelle`. Vérifié : `npx vitest run --maxWorkers=4
      src/modules/map/echelle/echelle.test.ts` (20 essais verts, après un premier passage
      rouge sans le module) ; `npx tsc -b` et `npx eslint src/modules/map/echelle/` propres.
- [x] T2 · Proposition par le nom du fichier — `propositionsDEchelle.ts` · couvre C1 · essai :
      `propositionsDEchelle.test.ts` · touche src/ ⛔
      — **fait le 12/12** (GM-OS fermé, dit par David) : `dimensionsDansLeNom` (`30x20`,
      `30 x 20`, `30×20`, `30X20`, au bout d'un chemin ou d'une adresse encodée ; résolutions
      au-delà de 200 écartées) et `propositionParLeNom` (largeur ÷ colonnes si la hauteur
      concorde à 2 % près, nom lu dans l'autre sens que l'image, case bornée entre 16 et
      600 px, repli sur « 140ppi »). Vérifié : 15 essais verts (35 pour le dossier) ; les
      essais écrits avant le code mais lancés après lui, d'où une contre-épreuve : borne des
      résolutions et concordance cassées exprès → 3 échecs, puis fichier restauré à
      l'identique ; `npx tsc -b` et eslint propres.
- [x] T3 · Repérage de la grille dans l'image — `grilleDeLImage.ts` · couvre C2 · essai :
      images fabriquées (40 à 150 px, décalées, bruitées, sans grille) · touche src/ ⛔
      *Fait le 12/12* : `repererLaGrille(luminance, largeur, hauteur, { echelle })` rend
      `{ caseEnPixels, decalage, confiance }` en pixels de l'image d'origine, ou `null`. Écarts
      plafonnés, autocorrélation, plus petite période qui tient, affinage sur un multiple
      lointain, repliement pour le décalage (barycentre du trait), deux axes et case carrée
      exigés (un parquet n'est pas une grille). Deux défauts trouvés en route et corrigés :
      l'échantillon du plafond pris à pas fixe tombait en phase avec la grille ; une case non
      entière (89,49 px) faisait proposer deux cases — profil adouci, essai ajouté, vu échouer
      sans la correction. Sonde temporaire de 120 grilles tirées au hasard (40 à 150 px,
      traits de 1 à 3 px, bruit, taches) : 120 trouvées, case à 0,1 px près, décalage à
      1,15 px près, confiance ≥ 0,66 (seuil 0,3) ; 0 grille inventée sur 60 cartes sans
      grille. Vérifié : `npx vitest run --maxWorkers=4 src/modules/map/echelle` → 3 fichiers,
      50 essais verts ; `npx tsc -b` et eslint propres. Sur les vraies cartes de David : à
      l'écran, une fois le panneau fait (T12). Grilles hexagonales : non repérées.
- [x] T4 · Proposition par le genre de la carte de l'Atlas, ordre des sources —
      `propositionsDEchelle.ts` · couvre C4 · essai : même fichier · touche src/ ⛔
      *Fait le 12/12* : `valeurParLeGenre(genre)` (valeurs des Décisions ; genre inconnu ou
      absent → rien) et `composerLaProposition({ existante, fichierVtt, nom, grille, genre })`.
      Taille et valeur se choisissent chacune de leur côté — taille : meneur (`calee`,
      `a-la-main`), VTT, nom, grille repérée, puis la taille déjà rangée (ancien preset) ;
      valeur : meneur, VTT, genre, puis la valeur déjà rangée. Le décalage suit la taille
      (zéro pour un VTT, celui de la grille quand elle concorde à 2 % avec le nom). `null`
      sans aucune taille (le genre seul ne donne pas de pixels) ; l'échelle existante revient
      telle quelle quand rien ne change, sinon proposition `acceptee: false`. Le type
      `PropositionDuFichierVtt` attend la lecture de T5. Vérifié : 11 essais ajoutés, vus
      rouges avant le code ; `npx vitest run --maxWorkers=4 src/modules/map/echelle` →
      3 fichiers, 61 essais verts ; `npx tsc -b` et eslint propres.
- [x] T5 · Lecture d'un `.dd2vtt` / `.uvtt` — `fichierVtt.ts` · couvre C19 (lecture) · essai :
      petit fichier fabriqué · touche src/ ⛔
      *Fait le 12/12* : `estUnFichierVtt(nom)` (`.dd2vtt`, `.df2vtt`, `.uvtt`),
      `lireUnFichierVtt(texte)` → image (octets jamais décodés ; PNG, WebP ou JPEG reconnus
      à leurs premiers octets ; base64 avec ou sans « data: », sauts de ligne tolérés),
      `echelle` au format `PropositionDuFichierVtt` (`pixels_per_grid`, 5 pieds,
      `convention`), cases et pixels de `map_size` (facultatifs) ; `null` sans taille de case
      ou sans image reconnue. `versUnFichierImage(lue, nom)` → `File` nommé comme l'export
      (`La taverne 30x20.dd2vtt` → `La taverne 30x20.png`, les cases du nom restent
      lisibles). Murs, portes et lumières : non lus (hors champ). Vérifié : 11 essais sur
      des fichiers fabriqués, vus rouges avant le code ; `npx vitest run --maxWorkers=4
      src/modules/map/echelle` → 4 fichiers, 72 essais verts ; `npx tsc -b` et eslint
      propres. Pas encore essayé sur un vrai export de Dungeondraft : avec T20.
- [x] T6 · Le magasin : registre par adresse, `setMap` sans héritage, presets, ancien preset,
      persistance, proposition en attente ; vérifier l'assainissement des échos du hub et la
      sauvegarde automatique — `useMapStore.ts`, `types.ts` · couvre C5 (magasin), C7, C8
      (redémarrage, presets), C22 (écrasement) · essai : `useMapStore` (cinq chemins simulés,
      écho du hub) · touche src/ ⛔
      *Fait le 12/12.* **Audit d'abord** : (1) l'écho du Player Hub — le contrat entre
      fenêtres ne lit que les champs qu'il nomme (`lireChamps`), aucun de l'échelle n'y est :
      C22 tient sans toucher à `CrossWindowEventService` ; essai ajouté qui le garde ;
      (2) la sauvegarde automatique (`construireLaSauvegarde`) n'emportait du magasin de
      cartes que les presets et les modèles de zones : le registre y est ajouté, avec le schéma
      et la restauration. **Fichiers** : `echelle/registreDesEchelles.ts` (nouveau, pur : clé
      ou empreinte, lecture défensive, échelle à la main, sans valeur, reprise de l'état
      d'avant, fusion d'une restauration) ; `useMapStore.ts` (`echellesDesCartes`, `echelle`,
      `propositionDEchelle`, `proposerUneEchelle`, `accepterLEchelle`, `carteSansEchelle` ;
      `setMap` reprend l'échelle de la carte ou la grille par défaut ; `setGridSize` range la
      taille ; presets ; `partialize` ; `merge`) ; `types.ts` (`MapPreset.echelle`) ;
      `SessionService.ts` et `schemas.ts` (sauvegarde) ; `nomsSansEcrivainNiLecteur.test.ts`
      (les quatre noms attendus par T12, tolérés avec leur raison). Les cinq chemins passent
      tous par `setMap` (vérifié : aucun n'écrit `mapUrl` autrement). Choix faits : voir
      **Décisions**, « décidé en T6 ». **Vérifié** : `registreDesEchelles.test.ts` (14),
      `useMapStore.echelle.test.ts` (19, dont 17 vus rouges avant le code),
      `lesEchellesDesCartesSontSauvegardees.test.ts` (5, 4 vus rouges), un essai C22 dans
      `CrossWindowEventService.test.ts` ; le registre a été écrit avant d'être essayé, d'où une
      contre-épreuve : fusion inversée, contrat élargi à l'échelle, héritage de la grille
      rétabli → 5 essais rouges, chacun vu, fichiers restaurés à l'identique.
      `npx vitest run --maxWorkers=4` (suite complète) : 1 089 fichiers verts, un seul rouge,
      la garde `nomsSansEcrivainNiLecteur` (noms attendus par T12) — tolérés, la garde est revenue au vert ;
      `npx tsc -b` et eslint propres.
- [x] T7 · Export et import `.gmos` des échelles des cartes de l'Atlas ; purge —
      `NexusService.ts`, purge · couvre C8 (export) · essai : aller-retour d'une campagne ;
      `registreComplet` dans la suite complète · touche src/ ⛔
      *Fait le 12/12.* L'archive porte `echellesDesCartes` (facultatif, absent si aucune carte
      n'a d'échelle), rangé sous l'**identifiant** de chaque carte de l'Atlas et non sous
      l'adresse de l'image : l'adresse change à l'import (médias recopiés, `remapPaths`),
      l'identifiant au clonage (`clonerLaCampagne`, qui ne réécrit que les champs qu'il nomme :
      une ligne ajoutée). À l'import (`injectState`), chaque échelle lisible est rangée sous
      l'adresse recopiée de son image, remplace celle de la même image, laisse les autres ; la
      carte chargée reprend la sienne. Fonctions pures `echellesAEmporter` et
      `registreApresImport` dans `registreDesEchelles.ts`. **Purge** : décidé de ne rien retirer
      — les échelles sont rangées par image, pas par campagne (une image sert à plusieurs
      campagnes ou revient par la médiathèque) ; la raison écrite pour `useMapStore` dans
      `registreComplet.test.ts` le dit. Vérifié : `echellesDansLArchive.test.ts` (7 essais, 5
      vus rouges avant le code ; contre-épreuve : sans la ligne du clonage, l'essai de la copie
      échoue) ; `npx vitest run --maxWorkers=4` (suite complète) → 1 091 fichiers, 12 763
      essais verts ; `npx tsc -b` et eslint propres.
- [x] T8 · `tactical.mesure` et `porteeEntre` ; les trois lecteurs passent par elle —
      `drivers.ts`, `porteeEntre.ts`, `GridEngine.ts`, `TacticalService.ts` · couvre C11, C12,
      C13 (calcul), C14 · essai : `porteeEntre.test.ts`, `GridLogic.test.ts` prolongé ·
      touche src/ ⛔
      *Fait le 12/12.* `TacticalConfig.mesure` (`distance`, `arme`, `zones`, `abstraite` ;
      absent = calcul d'avant). `map/echelle/porteeEntre.ts` est la seule fonction qui dit la
      portée entre deux points : distance dans l'unité du jeu, bande du pilote, ou la raison
      de ne pas en calculer (`zones`, `abstraite`, `arme`, `sans-valeur`, `unite-inconnue`) avec
      les bandes du jeu à choisir. `GridEngine.getRangeInfo` reçoit `plancherDeContact`.
      Lecteurs : `TacticalService.getRangeInfo` (le pupitre, qui passe l'échelle de la carte ;
      catégorie et modificateur nuls sans bande), `DiceBoard.tsx` (distance seule sans bande),
      `useTacticalOrchestrator.ts` (pas de conseil sans bande), `TacticalNarrativeService.ts`
      et `useTacticalAIStore.ts` (le rapport reçoit l'échelle). Choix faits : **Décisions**,
      « décidé en T8 ». **Vérifié** : `porteeEntre.test.ts` (15 ; écrits après le code, seul
      l'essai des kilomètres était rouge avant la retouche du plancher) ; `GridLogic.test.ts`
      prolongé de 4 essais C11/C13 — pupitre, orchestrateur (rendu du crochet) et rapport
      confrontés à `porteeEntre` sur une carte calée à 70 px quand la grille affichée est à
      50 px. Contre-épreuve par mutation : rapport, orchestrateur, pupitre privés de l'échelle,
      plancher toujours appliqué, zones calculées → 4, 2, 2, 1 et 4 essais rouges, fichiers
      restaurés. `npx vitest run --maxWorkers=4` (suite complète) → 1 092 fichiers, 12 782
      essais verts (1 fichier et 4 essais sautés, comme avant) ; `npx tsc -b` et eslint propres.
- [x] T9 · Portée relative à l'arme : bandes à multiple ou à rang, `tactical.armes`, lecture de
      la portée écrite, saisie de secours — `porteeDeLArme.ts`, `porteeEntre.ts` · couvre C20
      (calcul) · essai : BRP et Torg de C20, portée illisible · touche src/ ⛔
      *Fait le 12/12.* `types/drivers.ts` : `TacticalRangeThreshold.multipleDeLaPortee` et
      `rangDansLaPortee`, `TacticalConfig.armes`. Nouveau `map/echelle/porteeDeLArme.ts` :
      `lireLaPorteeDeLArme`, `seuilsDeLArme` (les cinq bandes aux seuils de l'arme, et où
      l'arme cesse de porter), `armesDeLaFiche` (lignes appariées), `champsDesArmes` (le bloc
      tactique, sinon l'équipement façon Alien, par `champsDEquipement`). `porteeEntre` reçoit
      l'arme choisie (`arme`, avec `porteeSaisie`) et rend `porteeDeLArme` ; nouvelles raisons
      `portee-illisible` et `hors-de-portee`. Les lecteurs (pupitre, Cortex) ne passent pas
      encore d'arme : sans arme, pas de bande, comme en T8 — le choix de l'arme est T16.
      Choix faits : **Décisions**, « décidé en T9 ». **Vérifié** : `porteeDeLArme.test.ts`
      (15) et 9 essais C20 dans `porteeEntre.test.ts`, écrits avant le code et vus rouges
      (8 rouges ; « sans arme choisie » était déjà vert depuis T8) ; dossier de l'échelle :
      7 fichiers, 125 essais verts ; `npx vitest run --maxWorkers=4` (suite complète) →
      1 093 fichiers, 12 806 essais verts ; `npx tsc -b` et eslint propres.
- [x] T10 · La Forge : consigne de la façon de compter et contrôles —
      `GroupesDeChamps.ts`, `controlesDuPilote.ts` · couvre C16 · essai :
      `controlesDuPilote.test.ts` · touche src/ ⛔
      *Fait le 12/12.* La consigne du groupe « Distances et portées » demande
      `tactical.mesure` et ses quatre valeurs, l'unité obligatoire à distance fixe, les bandes à
      `multipleDeLaPortee` ou `rangDansLaPortee`, `tactical.armes`, et des modificateurs
      numériques ; son exemple dit `"mesure":"zones"`. `controlesDuPilote.ts` :
      `controlerLaFaconDeCompter` (constats listés dans **Décisions**, « décidé en T10 »).
      **Vérifié** : 16 essais C16 dans `controlesDuPilote.test.ts` (14 vus rouges avant le
      code ; les deux autres disent ce qui doit rester muet), 3 dans `GroupesDeChamps.test.ts`
      (vus rouges ; l'exemple passe les contrôles). Premier passage de la suite complète :
      six essais de `electron/cocAvance.test.ts` et `shadowrunAvance.test.ts` rouges, par
      l'avertissement sur la façon de compter absente — retiré (voir Décisions). Puis
      `npx vitest run --maxWorkers=4` (suite complète) → 1 093 fichiers, 12 825 essais verts ;
      `npx tsc -b` et eslint propres.

**Les écrans** (après le choix du dessin par David)

- [x] T11 · Captures Playwright de départ (Map-OS, pupitre, Atlas de la tablette) ; prompt
      Stitch ; David choisit — `documentation/Planning/` seulement · couvre C5, C6, C10, C13,
      C15, C20, C21 (dessin) · essai : aucun, choix de David
      *En cours le 12/12* : captures faites (`e2e/capturesEchelleDesCartes.spec.ts`, 3 scénarios
      verts après `npm run build`), six images dans `2026-12-12-echelle-des-cartes/` ; trois
      prompts écrits (§ « Écran : prompt Stitch »). Dessins générés le 12/12 (un projet Stitch
      neuf par prompt : `15965890770749959766`, `8925040294817271663`, `17779870801763666789`),
      rangés en `stitch-1-map-os.jpg`, `stitch-2-pupitre.jpg`, `stitch-3-tablette.jpg`. Seuls
      les ajouts comptent : Stitch a réinventé ce qui existe (colonne de gauche de Map-OS,
      barre d'onglets de la tablette), qu'on garde tel quel. **Choisi par David le 12/12** :
      « Je garde les trois dessins » (voir **Décisions**).
- [x] T12 · Panneau « Échelle » : proposition, accepter, corriger au pixel, sans échelle,
      calage par un trait — `MapControls.tsx` · couvre C3, C5, C6 · essai : composant (accepter
      écrit l'échelle, refuser n'écrit rien) · touche src/ ⛔ · **essai validé par David le 20/12/2026** ·
      ⚠️ retirer de `TOLERES` (`src/stores/nomsSansEcrivainNiLecteur.test.ts`) les quatre noms
      posés en T6 : `propositionDEchelle`, `proposerUneEchelle`, `accepterLEchelle`,
      `carteSansEchelle`.
      *Fait le 12/12* (GM-OS fermé, redemandé après la reprise de contexte). **Fichiers** :
      `components/PanneauDeLEchelle.tsx` (nouveau, en tête de la colonne de droite de Map-OS,
      d'après `stitch-1-map-os.jpg` : la proposition et « supposé », la source, « Accepter »,
      « Corriger », « Sans échelle », « Plus tard » ; les champs taille au pixel avec − / +,
      décalage X / Y, « 1 case = » et l'unité ; « Caler par un trait ») ;
      `echelle/correctionDeLEchelle.ts` (nouveau, pur : `echelleCorrigee`, `echelleCalee`,
      `doitProposer`, `propositionPourLaCarte`) ; `echelle/lectureDeLImage.ts` (nouveau :
      dimensions et grille repérée sur une copie réduite à 1 600 px) ;
      `hooks/usePropositionDEchelle.ts` (nouveau : au chargement d'une carte, nom du fichier,
      grille et genre de la carte de l'Atlas → `proposerUneEchelle`) ; `useMapUIStore.ts`
      (`calageEnCours`, `traitDeCalage`, en mémoire seulement) ; `MapCanvas.tsx` (le trait du
      calage se tire bouton enfoncé et se dessine) ; `MapControls.tsx` (le panneau monté, le
      curseur de grille au pixel) ; `registreDesEchelles.ts` (« sans échelle » sur un ancien
      preset) ; libellés `map.sidebar.echelle` en français et en anglais ; les quatre noms
      retirés de `TOLERES`, avec leur commentaire. Choix faits : voir **Décisions**, « décidé
      en T12 ». **Vérifié** : `PanneauDeLEchelle.test.tsx` (12 essais : la proposition ne range
      rien, « Accepter » range et pose la grille, « Plus tard » ne range rien, « Sans échelle »
      se range, ± un pixel, champs tapés à la française, taille vide ou nulle refusée, calage
      350 px = 7,5 m → 1,5 m, Échap abandonne le calage, proposition par le nom au chargement,
      rien cherché sur une échelle décidée) ; `correctionDeLEchelle.test.ts` (20) ; un essai
      ajouté à `registreDesEchelles.test.ts`. Les essais ont été écrits avec le code, d'où une
      contre-épreuve : « Plus tard » qui range « sans échelle », proposition cherchée malgré une
      échelle décidée, « sans échelle » qui garde « ancien preset », calage rangé « à la main »
      → 5 essais rouges, chacun là où on l'attendait, fichiers restaurés. `npx vitest run
      --maxWorkers=4 src/modules/map/echelle src/modules/map/components/PanneauDeLEchelle.test.tsx`
      vert ; `npx tsc -b` 0 ; eslint 0 ; suite complète : 1 095 fichiers, 12 858 essais verts
      (1 fichier et 4 essais sautés, comme avant). **À essayer par David** : le panneau sur ses
      vraies cartes (la grille repérée de T3 s'y essaie enfin), le calage, la correction au
      pixel. La grille dessinée ne suit pas encore le décalage : c'est T13.
- [x] T13 · Grille décalée chez le meneur et sur la carte projetée — `MapCanvas.tsx`,
      `PlayerMapCanvas.tsx`, `projectionDeLaCarte.ts`, `lectureDuHub.ts` · couvre C6 · essai :
      champs projetés acceptés par `lectureDuHub` · touche src/ ⛔ · **essai validé par David le 20/12/2026**
      *Fait le 12/12* (GM-OS fermé). **Fichiers** : `echelle/grilleDessinee.ts` (nouveau :
      `lignesDeLaGrille`, `tracerLaGrille` — les traits partent du décalage replié dans une case,
      par multiplication pour qu'une case de 70,5 px ne dérive pas, rien pour une taille nulle
      au lieu d'une boucle sans fin) ; `useMapStore.ts` (`projectedGridDecalage`,
      `decalageDeLaGrille`, envoyé par `syncToPlayers`) ; `projectionDeLaCarte.ts` (projection
      sur moniteur) ; `donneesDuHub.ts` et `lectureDuHub.ts` (le champ lu par le Player Hub,
      `point`) ; `useNexusSynchronizer.ts` (les deux envois au hub) ;
      `CrossWindowEventService.ts` (le décalage déclenche l'envoi, part avec la taille et dans
      l'état qui fait autorité ; retiré des échos des fenêtres secondaires, comme la cible) ;
      `MapCanvas.tsx` (grille décalée ; **la grille proposée par-dessus l'image**, en couleur
      d'accent à 40 %, tant qu'elle attend « Accepter » — C5) ; `PlayerMapCanvas.tsx` (grille
      décalée au Player Hub et à la projection). Choix faits : voir **Décisions**, « décidé en
      T13 ». **Vérifié** : `grilleDessinee.test.ts` (9 essais, dont les 3 du lecteur du hub : les
      2 qui portent sur le champ vus rouges avant le code) ; 2 essais ajoutés à
      `useMapStore.echelle.test.ts` et 1 à `CrossWindowEventService.test.ts` ; contre-épreuve :
      décalage toujours nul → 2 rouges, écho non retiré → 1 rouge, fichiers restaurés à
      l'identique ; `npx vitest run --maxWorkers=4 src/modules/map src/services/CrossWindowEventService.test.ts src/modules/remote`
      → 51 fichiers, 566 essais verts ; `npx tsc -b` 0 ; eslint 0 ; suite complète : 1 096 fichiers,
      12 870 essais verts (1 fichier et 4 essais sautés, comme avant). **À essayer par David** : la grille posée sur une grille dessinée, chez lui, au
      Player Hub et sur un moniteur ; la grille proposée qui se voit avant « Accepter ».
- [x] T14 · La règle de mesure du meneur — `MapCanvas.tsx`, `MapControls.tsx` · couvre C10 ·
      essai : libellé produit par `porteeEntre` (cases, « environ », bande) · touche src/ ⛔ ·
      **essai validé par David le 20/12/2026**
      *Fait le 12/12* (GM-OS fermé). **Fichiers** : `echelle/libelleDeLaMesure.ts` (nouveau :
      « 36 m — Moyenne (−2) », « environ » quand la valeur est supposée, « 24 cases · carte sans
      échelle : aucune portée », jeu à zones ou à portée d'arme : la portée se choisit au
      pupitre, jeu muet : « ce jeu ne dit pas comment il compte » ; décimales de la langue) ;
      `echelle/regleDeMesure.ts` (nouveau : `aimanterAuPion`, un bout posé sur un pion prend son
      centre) ; `useMapUIStore.ts` (`regleActive`, `traitDeLaRegle`, en mémoire) ;
      `MapCanvas.tsx` (la règle se tire par la capture des événements de pointeur — elle ne
      déplace pas le pion sous elle et le brouillard ne se peint pas ; le trait, ses bouts et
      l'étiquette au milieu, à taille constante quel que soit le zoom ; la bande vient de
      `porteeEntre` avec le pilote actif, comme au pupitre ; Échap pose la règle) ;
      `MapControls.tsx` (le groupe « Mesure » et le bouton « Règle » dans la barre « En jeu ») ;
      libellés `map.regle` en français et en anglais. Choix faits : voir **Décisions**, « décidé
      en T14 ». **Vérifié** : `libelleDeLaMesure.test.ts` (12 essais, dont les 10 du libellé vus
      rouges avant les libellés) ; `RegleDeMesure.test.tsx` (6 : libellé sur la carte calée et
      sans échelle, geste aimanté au pion, rien sans la règle en main, Échap, bouton) ;
      contre-épreuve : règle sans le pilote du jeu, règle sans aimantation → 3 rouges, fichier
      restauré à l'identique ; `npx tsc -b` 0 ; eslint 0 ; suite complète : 1 098 fichiers,
      12 888 essais verts (1 fichier et 4 essais sautés, comme avant).
      **À essayer par David** : prendre la règle, mesurer d'un pion à l'autre, lire la bande ;
      la règle au Player Hub et à la projection, c'est T18.
- [x] T15 · Les cercles de portée — `MapCanvas.tsx` · couvre C15 · essai : rayons calculés par
      bande · touche src/ ⛔ · **essai validé par David le 20/12/2026**
      *Fait le 12/12* (GM-OS fermé). **Fichiers** : `echelle/cerclesDePortee.ts` (nouveau : un
      cercle au seuil de chaque bande — contact, courte, moyenne, longue ; l'extrême est
      au-delà —, en pixels tirés de l'échelle de la carte et de l'unité du jeu ; mêmes seuils
      que `getRangeInfo`, repli par défaut et plancher du contact compris ; rien et la raison
      pour une carte sans échelle, un jeu à zones, abstrait ou à portée d'arme, une unité
      illisible ; un cercle qui ne s'éloigne pas du précédent ne se trace pas) ;
      `GridEngine.ts` (`PORTEES_PAR_DEFAUT` exporté, lu par `getRangeInfo` et par les cercles) ;
      `useMapUIStore.ts` (`cerclesActifs`, en mémoire) ; `MapCanvas.tsx` (les cercles autour du
      pion choisi, nommés dans leur anneau, l'extrême au-delà ; sinon une étiquette qui dit
      pourquoi ; Échap les retire) ; `MapControls.tsx` (bouton « Cercles » dans le groupe
      « Mesure ») ; libellés `map.cercles`. Choix faits : voir **Décisions**, « décidé en
      T15 ». **Vérifié** : `cerclesDePortee.test.ts` (13 essais, dont un qui pose un point juste
      en deçà et juste au-delà de chaque cercle et demande la bande à `porteeEntre` : les cercles
      et la règle disent la même chose) ; 5 essais ajoutés à `RegleDeMesure.test.tsx` (rayons
      et noms à l'écran, sans pion choisi, carte sans échelle, jeu à zones, bouton et Échap) ;
      contre-épreuve : plancher du contact retiré, conversion inversée → 5 rouges, fichier
      restauré à l'identique ; `npx tsc -b` 0 ; eslint 0 ; suite complète : 1 099 fichiers,
      12 906 essais verts (1 fichier et 4 essais sautés, comme avant).
      **À essayer par David** : choisir un pion, prendre « Cercles », vérifier les rayons contre
      la règle.
- [x] T16 · Le pupitre : distance réelle, choix de la bande, choix de l'arme et saisie de
      secours — `DiceBoard.tsx` · couvre C11, C13, C20 · essai : composant de la section
      tactique · touche src/ ⛔ · **essai validé par David le 20/12/2026**
      *Fait le 12/12* (GM-OS fermé). **Fichiers** : `dice/SectionTactique.tsx` (nouveau : la
      section « Conseil tactique » sortie de `DiceBoard.tsx` pour s'essayer seule, d'après
      `stitch-2-pupitre.jpg` ; la portée vient de `porteeEntre`, le libellé de
      `libelleDeLaMesure` — distance réelle dans l'unité du jeu, « environ » si supposée, bande
      et modificateur ; pour un jeu à zones, abstrait ou à portée d'arme sans arme choisie, les
      bandes du jeu à choisir ; pour un jeu à portée d'arme, la liste des armes de la fiche du
      tireur, la portée lue, la saisie de secours quand elle est illisible ou qu'il n'y a pas
      d'arme, « hors de portée » au-delà) ; `map/echelle/armesDuPion.ts` (nouveau : la fiche
      derrière un pion — combattant lié, puis personnage ou entité — et ses armes) ;
      `DiceBoard.tsx` (rend la section, imports nettoyés) ; libellés `dice.tactical.*` (fr, en).
      Choix faits : voir **Décisions**, « décidé en T16 ». **Vérifié** :
      `SectionTactique.test.tsx` (10 essais : 36 m « Moyenne » et −2 au seul clic ; même bande
      que `porteeEntre` à huit distances ; bandes à choisir d'un jeu à zones, choix effacé par
      une autre cible ; armes lues sur la fiche du personnage, portée lisible, illisible puis
      tapée, hors de portée, fiche sans arme, arme effacée par un autre tireur) ;
      contre-épreuves : bouton à 0, saisie perdue, fiche non lue → 6 rouges ; saisie perdue
      seule → 1 rouge ; remises à zéro retirées → 2 rouges ; fichiers restaurés à l'identique ;
      `npx tsc -b` 0 ; eslint 0 ; suite complète : 1 100 fichiers, 12 916 essais verts
      (1 fichier et 4 essais sautés, comme avant).
      **À essayer par David** : au pupitre, deux pions sur une carte calée ; un jeu à zones
      (choisir la bande) ; un jeu à portée d'arme (choisir l'arme, taper une portée).
- [x] T17 · Le Cortex : distance réelle, unité, « environ » — `useTacticalOrchestrator.ts`,
      `TacticalNarrativeService.ts` · couvre C9, C11 · essai : `TacticalNarrativeService.test.ts`
      · touche src/ ⛔
      *Fait le 12/12* (GM-OS fermé, plan approuvé par David). **Fichiers** :
      `TacticalNarrativeService.ts` (chaque distance porte « environ » quand la valeur d'une
      case n'est que supposée ; sans portée calculée, une ligne « Portées non calculées » dit
      pourquoi — zones, abstraite, arme, carte sans échelle, unité illisible — et demande au
      modèle de n'affirmer ni portée ni modificateur ; la fiabilité lit l'échelle rangée : sûre,
      rien à dire même grille éteinte ; supposée, dit une fois ; sans échelle rangée, la grille
      éteinte reste le seul signal) ; `useTacticalOrchestrator.ts` (le conseil de portée écrit
      la distance comme la règle et le pupitre, par `libelleDeLaMesure` : « … est à PORTÉE
      MOYENNE de B — environ 60 m (Mod. -1) »). Choix faits : voir **Décisions**, « décidé en
      T17 ». **Vérifié** : 7 essais ajoutés à `TacticalNarrativeService.test.ts` et 2 à l'essai
      C11 de `GridLogic.test.ts` (7 rouges avant le code) ; contre-épreuve : « environ » retiré,
      grille éteinte lue malgré l'échelle, ligne des portées retirée, distance du conseil brute
      → 7 rouges, fichiers restaurés à l'identique ; `npx tsc -b` 0 ; eslint 0 ; suite
      complète : 1 100 fichiers, 12 925 essais verts (1 fichier et 4 essais sautés, comme
      avant).
- [x] T18 · Règle et cercles du meneur au Player Hub et à la projection —
      `projectionDeLaCarte.ts`, `lectureDuHub.ts`, `PlayerMapCanvas.tsx` · couvre C22 · essai :
      relais + e2e (règle visible au Player Hub, retirée ensuite) · touche src/ ⛔ · **à
      essayer par David**
      *Fait le 12/12* (GM-OS fermé). **Fichiers** : `echelle/mesureProjetee.ts` (nouveau : la
      règle — deux points et son texte déjà écrit — et les cercles — centre, rayons en pixels,
      nom de l'au-delà —, leur comparaison et leur relecture à la frontière du transport) ;
      `components/CoucheDeMesure.tsx` (nouveau : **un seul dessin** de la règle et des cercles,
      repris par `MapCanvas` et par `PlayerMapCanvas`) ; `useMapStore.ts` (`projectedMesure`, en
      mémoire, jamais rangé) ; `MapCanvas.tsx` (écrit ce qu'il montre tant que la carte est
      projetée, `null` sinon, et au départ de Map-OS) ; `PlayerMapCanvas.tsx` (dessine la mesure
      reçue, au-dessus du brouillard comme les pings) ; `donneesDuHub.ts`, `lectureDuHub.ts`
      (le champ lu par le Player Hub ; une mesure abîmée fait refuser la carte) ;
      `useNexusSynchronizer.ts` (les deux envois de la carte) ; `CrossWindowEventService.ts`
      (envoyée quand elle change et dans l'état qui fait autorité ; **retirée des échos** des
      fenêtres secondaires, comme la cible et le décalage). `projectionDeLaCarte.ts` n'a pas
      changé : la mesure suit `projectionTarget`, quel que soit l'écran. Choix faits : voir
      **Décisions**, « décidé en T18 ». **Vérifié** : `mesureProjetee.test.ts` (7 essais, dont
      la lecture du Player Hub) ; 5 essais ajoutés à `RegleDeMesure.test.tsx` (règle et cercles
      envoyés carte projetée, retirés à Échap, rien sans projection puis envoyés à la
      projection, retirés au départ de Map-OS, dessinés par la table puis effacés) ; 3 essais
      ajoutés à `CrossWindowEventService.test.ts` (écho refusé, envoi, fenêtre secondaire qui
      dessine) ; e2e `relaisEntreFenetres.spec.ts` (après `npm run build`) : la règle du
      meneur se lit au Player Hub, une copie en retard du Hub ne la remplace pas, elle
      disparaît quand le meneur la pose — 2 essais verts ; contre-épreuve : projection ignorée,
      nettoyage au départ retiré, écho non retiré, table qui ne dessine pas, relecture qui
      laisse tout passer → 6 rouges, fichiers restaurés à l'identique ; `npx tsc -b` 0 ;
      eslint 0 ; suite complète : 1 101 fichiers, 12 940 essais verts (1 fichier et 4 essais
      sautés, comme avant).
      **À essayer par David** : projeter la carte au Player Hub, prendre la règle et les cercles
      dans Map-OS, les voir à la table, les poser.
- [x] T19 · La règle de la tablette sur l'image de l'Atlas — `donneesDuHub.ts`,
      `lectureDuHub.ts`, `HubAtlasViewer.tsx` · couvre C21 · essai : fonction de la règle, sans
      API de contexte sûr · touche src/ ⛔ · **essai validé par David le 20/12/2026**
      *Fait le 12/12* (GM-OS fermé), d'après `stitch-3-tablette.jpg`. **Fichiers** :
      `echelle/regleDeLaTablette.ts` (nouveau : l'échelle reçue relue, la règle offerte ou non,
      les deux touchers, le point sous le doigt ramené à la taille réelle de l'image, le libellé
      par `porteeEntre` et `libelleDeLaMesure`) ; `remote/cartesDeLAtlasPourLaTable.ts`
      (nouveau : chaque carte de l'Atlas part vers les tablettes avec l'échelle rangée sous son
      adresse d'origine) ; `useNexusSynchronizer.ts` (l'emploie ; une échelle rangée ou
      corrigée relance la synchronisation de la séance) ; `chronicle.types.ts` (`AtlasMap.echelle`,
      facultatif, seulement dans la copie envoyée) ; `hub/HubRegleDeLAtlas.tsx` (nouveau : la
      vue de mesure, image en grand, deux touchers, la règle et son libellé, Échap la range) ;
      `hub/HubAtlasViewer.tsx` (le bandeau « Mesurer · Touchez deux points de la carte · Selon
      le jeu de … », le jeu du personnage par `piloteDuPersonnage`) ; `hub/HubLecture.tsx`
      (bandeau et contenu facultatifs) ; `TabletHub.tsx` (passe le personnage) ; libellés
      `map.regle.tablette` (fr, en). `donneesDuHub.ts` et `lectureDuHub.ts` n'ont pas changé :
      l'échelle voyage dans la carte de l'Atlas, relue par la tablette. Choix faits : voir
      **Décisions**, « décidé en T19 ». **Vérifié** : `regleDeLaTablette.test.ts` (9 essais),
      `cartesDeLAtlasPourLaTable.test.ts` (3), `HubAtlasViewer.test.tsx` (4, contexte déclaré
      non sûr et `crypto.randomUUID` qui lève : deux touchers donnent « 36 m — Moyenne (−2) »
      dans le jeu du personnage, un troisième recommence, Échap range la règle sans fermer la
      carte, pas de règle sans échelle ou avec une échelle abîmée, portées par défaut sans
      personnage) ; contre-épreuve : règle toujours offerte, point non ramené à la taille
      réelle, échelle lue sous l'adresse envoyable, jeu du personnage ignoré, Échap retiré →
      5 rouges, puis le jeu ignoré seul → 1 rouge ; fichiers restaurés à l'identique ;
      `npx tsc -b` 0 ; eslint 0 ; suite complète : 1 104 fichiers, 12 956 essais verts
      (1 fichier et 4 essais sautés, comme avant).
      **À essayer par David sur une vraie tablette** : ouvrir une carte calée de l'Atlas,
      « Mesurer », toucher deux points.
- [x] T20 · Import d'un fichier Dungeondraft dans la médiathèque — import groupé, `fichierVtt.ts`
      · couvre C19 · essai : `importerPlusieursMedias.test.ts` prolongé · touche src/ ⛔ · **à
      essayer par David**
      *Fait le 12/12* : `components/media/importerPlusieursMedias.ts` — un export
      (`estUnFichierVtt`) est lu juste avant d'être rangé (`lireUnFichierVtt`), entre comme
      son image (`versUnFichierImage`), et son échelle (`composerLaProposition({ fichierVtt })`,
      acceptée) part au nouveau contexte `rangerLEchelle(adresse, echelle)` sous l'identifiant
      rendu par `ajouter` ; export illisible = échec nommé ; doublon jugé sur l'image ;
      `filtreAvecLesCartesVtt` pour le sélecteur. `modules/map/useMapStore.ts` — action
      `rangerLEchelleDUneCarte(adresse, echelle)` : range sous l'adresse sans toucher à la
      carte chargée, ou la pose aussitôt si c'est elle (et la rediffuse si elle est projetée).
      `components/MediaBrowser.tsx` branche les deux. Décisions : « décidé en T20 ».
      **Vérifié** : `importerPlusieursMedias.test.ts` (+8 essais), `useMapStore.echelle.test.ts`
      (+4), 10 rouges avant le code ; contre-épreuve : 6 défauts injectés un à un (échelle non
      acceptée, échelle jamais rangée, doublon jugé sur l'export, export illisible pris tel
      quel, filtre inchangé, échelle posée sur la carte chargée), chacun attrapé (1 rouge
      chacun), code restauré à l'identique ; essais voisins (`media`, `MediaBrowser`,
      `modules/map`) : 31 fichiers, 380 essais verts ; `npx tsc -b` 0 ; eslint 0 ; suite
      complète : 1 104 fichiers, 12 968 essais verts (1 fichier et 4 essais
      sautés, comme avant).
      **À essayer par David** : ranger un `.dd2vtt` dans la médiathèque, le charger dans
      Map-OS : la grille doit se poser sur les cases de Dungeondraft, « fichier VTT · 1 case =
      5 pieds (supposé) ».

**Pilotes et documentation**

- [x] T21 · Lot des pilotes : export frais de chacun, classement vérifié au livre, `mesure`,
      bandes et armes, défauts corrigés ; livraison dans `Export Dirvers/corriges/` avec le
      lien vers `AGENTS.md` — couvre C17 · essai : contrôles de la Forge sans erreur · **réimport
      par David**
      *Fait le 12/12* (« Fermé », redemandé ; deux questions posées à David, voir Décisions) :
      `outils/portees/finir_les_portees.mjs` écrit 24 pilotes dans `Export Dirvers/corriges/`
      (`Alien-1.13.0` … `Vampire-2.3.0`), consigne `corriges/LISEZ-MOI-portees.md` avec le lien
      vers `AGENTS.md`. Code : `tactical.armes` à motif (`map/echelle/porteeDeLArme.ts` :
      `NUMERO_DE_L_ARME`, `estUnMotifDArmes`, `numerosDuMotif`, `armesDeLaFiche` ;
      `forge/rules/controlesDuPilote.ts` : motif d'un seul côté refusé, motif qui ne trouve aucun
      champ refusé ; consigne de `GroupesDeChamps.ts` ; `types/drivers.ts`). Défauts corrigés :
      bandes aux noms que GM-OS ne lit pas (Pendragon `melee`, Pénombre, Traveller, Barbarians),
      bandes inventées (RuneQuest : distances de poursuite ; Rêve de Dragon : « longue »),
      modificateurs en toutes lettres (NOC) ou vides (Blade Runner, Star Trek, Cthulhu Hack),
      seuils vides (Delta Green), bloc de Maléfices copié d'Alien, quatre jeux sans bloc.
      **Vérifié** : contrôles de la Forge sans constat sur les portées (sauf l'avertissement
      voulu « pas de champ des armes », onze jeux), aucune erreur nouvelle (BRP garde une erreur
      d'avant, hors des portées : `dice.logic`) ; le script vérifie que seul `tactical` et la
      version changent ; `outils/portees/portees.test.ts` (17 cas du livre par `porteeEntre` :
      COC 60 m → Moyenne (C12), Traveller ¼ / ×2 / ×4, RuneQuest ÷ 2, Torg « 3-10/25/40 »,
      Nephilim hors de portée…, armes lues par motif) ; essais du code : 7 neufs (3 dans
      `porteeDeLArme.test.ts`, 4 dans `controlesDuPilote.test.ts`), une assertion de plus dans
      `GroupesDeChamps.test.ts`, 6 rouges avant le code ; contre-épreuve du code : 6 défauts, tous attrapés après deux essais
      resserrés (motif non ancré, exemple de la consigne) ; contre-épreuve du lot : 5 défauts dans
      le script (seuil COC, extrême de Traveller sans facteur, armes de RuneQuest retirées,
      modificateur de Torg, extrême ajoutée à Nephilim), 5 attrapés, lot régénéré ; essais voisins
      58 fichiers, 999 essais ; `npx tsc -b` 0 ; eslint 0 ; suite complète verte (1 104 fichiers, 12 999 essais).
      **Réimportés par David le 12/12** (« J'ai réimporté les pilotes, je testerais plus tard »).
      **À faire par David** : essayer un jeu par
      façon de compter au pupitre (COC, Alien, Traveller avec une arme de la fiche).
- [x] T22 · Guide de Map-OS, manuel des jeux (53 et pages 54), captures, synthèse des pilotes,
      registre — couvre C18 · essai : `electron/manuelDesJeux.test.ts`, suite complète
      **Fait le 12/12.** Guide `22-Map-OS-le-plateau.md` : premier plateau (export VTT, bloc
      d'échelle), section « 📐 L'échelle, la règle et les cercles » (échelle, règle, cercles, table
      et tablettes, pupitre) et ce qui part à la table ; quatre captures neuves
      (`captures/map-os-echelle-proposee.jpg`, `map-os-regle.jpg`, `map-os-cercles.jpg`,
      `pupitre-portee.jpg`) prises par `e2e/capturesDuGuideMapOs.spec.ts` (profil jetable,
      campagne de démonstration, pilote Pendragon 2.5.0 du lot T21 posé dans ce profil seulement ;
      l'essai vérifie l'échelle rangée, « 45,9 m » et « Moyenne » à la règle et au pupitre). Manuel
      des jeux : section « Les portées : comment chaque jeu compte » au 53 et section « Les portées
      — pilote X.Y.Z » sur 23 pages 54 (BRP n'a pas de page). Synthèse des pilotes : une entrée 🟠
      dans les 23 sections, leurs lignes de la vue d'ensemble recomptées, une ligne commune.
      Défaut d'e2e trouvé en chemin, pas de l'application : la proposition du repérage arrive après
      un temps et remplace une proposition posée trop tôt, d'où l'attente dans l'essai.
      **Vérifié** : `electron/manuelDesJeux.test.ts` et `electron/guidesDuManuel.test.ts` (43
      essais), liens de la synthèse vers les pages 54, e2e 4/4 après `npm run build`, images
      relues, `npx tsc -b` 0, eslint 0 ; suite complète : verte (1 104 fichiers, 12 999 essais).
      **À faire par David** : essayer règle, cercles, pupitre et tablette (pilotes réimportés
      le 12/12).

## Analyse

- 12/12 — relecture croisée du quoi, des décisions, du plan et des tâches :
  1. **Couverture** : C1 T2 · C2 T3 · C3 T1, T12 · C4 T4 · C5 T6, T12 · C6 T12, T13 · C7 T6 ·
     C8 T6, T7 · C9 T1, T17 · C10 T14 · C11 T8, T16, T17 · C12 T1, T8 · C13 T8, T16 · C14 T8 ·
     C15 T15 · C16 T10 · C17 T21 · C18 T22 · C19 T5, T20 · C20 T9, T16 · C21 T19 · C22 T6, T18.
     Chaque critère a au moins une tâche et un essai, ou est marqué « à l'écran par David ».
  2. **Aucune tâche sans critère** : T11 (le dessin) couvre les critères d'écran ; aucune autre
     tâche n'ajoute de fonction hors des critères.
  3. **Décisions et AGENTS.md** : rien sur une branche, aucune commande git qui écrit ; pilotes
     livrés dans `Export Dirvers/corriges/` (consigne du 04/11) ; Stitch avant l'interface
     (consigne du 02/11) ; manuel des jeux et synthèse des pilotes tenus (T22, consigne du
     20/10). Pas de contradiction trouvée.
  4. **Aucune question de périmètre ouverte.** Restent trois choix par défaut, nommés dans
     Décisions (valeurs par genre, ordre des sources, nom du champ), que David peut corriger à
     la relecture sans changer le plan.
  5. **`git status`** : aucun fichier du code concerné (`src/modules/map`, `dice`,
     `tactical-ai`, `forge`, `types/drivers.ts`) n'est en cours. Dans `Export Dirvers/`, les
     exports et `corriges/RQ_driver_gmos_finir.gmos-driver` sont modifiés sans être de moi : T21
     repartira d'exports frais demandés à David et n'écrira pas sur ces fichiers.
- **Écarts trouvés et corrigés pendant l'analyse** : SR Anarchy reclassé en distance fixe (ses
  libellés donnent des mètres) ; la règle de la tablette ramenée à l'image de l'Atlas après la
  découverte qu'il n'y a pas de carte vivante sur la tablette (question reposée à David) ; le
  plancher de contact de `getRangeInfo`, juste en cases et faux en kilomètres, rattaché à T8.
- **Risque principal** : l'écho du Player Hub sur le type `map` (voir « Données »). C'est lui
  qui décide si T6 suffit ou s'il faut toucher à `CrossWindowEventService` : à auditer en tête
  de T6.
