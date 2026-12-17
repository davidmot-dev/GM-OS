---
title: "RuneQuest — la saison, entre les aventures — spécification, 05/12/2026"
date: 2026-12-05
type: chantier
jeux: ["RuneQuest"]
modules: []
---
# RuneQuest — la saison, entre les aventures — spécification, 05/12/2026

> Demande de David (05/12) : « On va faire saison », après la possession (§ 319) ; la saison était
> l'une des propositions faites depuis le § 317 (« un module du jeu, la saison »).
> Lot 2 (05/12) : « On passe au lot 2, le Temps sacré » ; Q5 à Q8 tranchées le 05/12.
> État : **lot 1 clos, essayé par David le 05/12 (T6)** ; **lot 2 clos, essayé par David le 06/12 (T13)** ; blocage de « Lancer la fin de saison » poussé (`96c9dbbb`) — Q1 à Q4 tranchées par David le 05/12 ; L1 à L5 et D1 à D3
> validés le 05/12 (« Oui vas y ») ; D4 tranché au dessin (A) ; lot 1 au registre § 320, clos (T1 à T5 faits le 05/12, T6 essayé par David le 05/12).

Suite des modules RuneQuest (§ 315 à § 319). Livre de base français, chapitre « Entre les
aventures », p. 415-427 (PDF = imprimée + 1), lu le 05/12 en texte ; les tables des p. 417 (coût de
l'entraînement) et 421 (augures, récoltes) relues **en image** le même jour.

## Ce que GM-OS fait déjà

- **Tests d'expérience de fin de saison** (RQ-A6, 03/11, `progressionDeRuneQuest.ts`, carte
  « Magie et progression ») : coches nommées (depuis la fiche ou depuis le jet), « Lancer les
  tests », 1D100 + modificateur de catégorie, +1D6 % ou +3 % annoncé avant, Runes opposées,
  « Confirmer » par gain, « Effacer les coches » (p. 415-416).
- **Jour saint** (`magieDeRuneQuest.ts`) : le test de Vénération et les PR regagnés, dont
  l'importance « Temps sacré » (tout sur une réussite, 2D6 sinon) — p. 315, confirmé p. 420.
- **Attributs calculés** (RQ-A5) : un POU ou une caractéristique qui change fait apparaître
  l'écart des modificateurs, des PV, des dégâts spirituels — rien à refaire ici.
- **Sur la fiche** : `occupation`, `niveau_de_vie`, `age`, `annee_naissance`, `rancon`,
  `revenu_de_base`, `richesse_roues` / `_lunars` / `_clacks` / `_bolgs` / `_biens`. La famille,
  les propriétés et les récoltes restent sur la fiche HTML, sans champ du pilote
  (`docs/systems/runequest/fiche/correspondance.json`).
- **Le corpus** n'a aucune fiche sur la saison ni le Temps sacré.

## Ce que dit le livre

### À la fin de chaque saison (p. 415-420)

- **Test d'expérience** (déjà fait) ; **au-delà de 100 %**, il faut 100 ou plus (p. 416) — déjà
  vrai dans `testDExperience`.
- **Expérience entre les aventures** (p. 416) : « À la fin de chaque saison, un aventurier peut
  choisir jusqu'à quatre compétences d'occupation et de culte, et les cocher. Ces tests
  d'expérience sont résolus en même temps que les autres. Si une compétence a déjà été cochée
  cette saison, il n'est plus possible de la sélectionner par cette méthode. » Aucune « s'il a été
  tenu éloigné par ses aventures pendant plus d'une demi-saison ».
- **Entraînement** (p. 416-417) : une compétence ou une Rune (la Rune au temple), avec un
  instructeur au score supérieur, toute la saison « sans pouvoir faire grand-chose d'autre » ;
  **1D6−1** ou **+2 %** annoncé avant ; aucun test, « l'entraînement porte toujours ses fruits » ;
  « aucune aptitude […] avec un score supérieur à 75 % et une case d'expérience ne peut
  bénéficier de cette démarche ». Coût d'une saison (p. 417, relu en image) :

  | Score actuel | Commune | Professionnelle | Rare |
  | --- | --- | --- | --- |
  | 1-25 % | 10 L | 30 L | 50 L |
  | 26-50 % | 20 L | 60 L | 100 L |
  | 51-75 % | 40 L | 120 L | 200 L |
  | 76-100 %* | — | 250 L | 500 L |

  \* « Si l'aptitude peut bénéficier d'un entraînement au-dessus de 75 %. » Compétences de culte
  au temple : « en général, le prix standard en est divisé par deux, et certains les enseignent
  même gratuitement (mais demandent souvent un service en échange) ». Exemples de catégories :
  communes (Agriculture, Élevage, Escalade, Pistage), professionnelles (Artisanat, Chant,
  Éloquence, Langue, Lecture/Écriture, la plupart des armes), rares (la Magie).
- **Recherches** (étude seule, p. 417) : « Un aventurier peut étudier une compétence ou une Rune
  par saison » ; **test d'expérience** « exactement comme s'il s'améliorait par l'expérience »,
  puis **1D6−2** (Vasana obtient 1 : −1 %) ou **+1 %** annoncé avant ; même borne de 75 %.
- **Caractéristiques** (p. 417-418) : maximum de l'espèce = maximum aux dés + nombre de dés
  (« les humains ne peuvent normalement pas posséder de caractéristiques supérieures à 21 »).
  - **Test de gain de POU** (p. 418) : (maximum + minimum de l'espèce − POU) × 5, sous 1D100
    (Yanioth, POU 15 : 30 %) ; réussi : **1D3−1**, ou **+1** choisi avant. Il se gagne par un sort
    ou une attaque / parade réussie en combat spirituel, une opposition POU contre POU gagnée
    (« les sorts dont les chances de succès sont supérieures à 95 % […] ne génèrent pas assez de
    stress »), la Vénération d'un officiant le jour saint, ou **l'entraînement** : 500 L au temple
    et un jour et une nuit par semaine de méditation, test à la fin de la saison. Il se lance
    « en même temps que les autres tests d'expérience ».
  - **FOR, CON, DEX, CHA** (p. 418) : « chaque essai demande deux saisons complètes de travail,
    pendant lesquelles aucun autre entraînement ou étude ne peuvent être entrepris ».
    Entraînement : **1D3−1**, « en général 500 L de frais ». Étude : le même test que le POU, puis
    1D3−1, « de la même manière que le gain de POU ». DEX ≤ DEX de départ × 1,5. « Seuls des
    moyens magiques permettent d'accroître INT et TAI. » Tout point au-delà du maximum est perdu.
- **CHA** (p. 420) : +1 pour des objets magiques visibles (une fois), pour devenir maître des
  Runes ou chaman, pour une expédition victorieuse ; un échec catastrophique de commandement :
  test de CHA×1 ou −1D3.

### Le Temps sacré, une fois l'an (p. 420-427) — lot 2

Deux semaines, sept phases dans l'ordre :

1. **Vénération** : tous les PR sur un test réussi, 2D6 sinon (déjà fait) ; **test de gain de POU**
   pour tout initié et au-dessus ; 1 point gratuit de magie spirituelle du culte aux Chantres
   sacrés, Prêtres et Seigneurs runiques.
2. **Quête héroïque** (s'il y a lieu) : une aventure, qui peut modifier les récoltes.
3. **Récoltes** (p. 421, relu en image) : 1D100 + augures de l'an passé (malédiction −25, mauvais
   présages −10, ordinaires 0, bons +10, bénédiction +25) + raids (limité −10, conséquent −20,
   invasion majeure −40 ; trolls ou monteurs de sangliers −10, broos ou hommes-scorpions −20) +
   récoltes précédentes (famine −10, excellentes +10, exceptionnelles +15) + quête héroïque → 1-10
   famine (revenus −60 %), 11-40 mauvaises (−30 %), 41-60 bonnes (0), 61-95 excellentes (+30 %),
   95-00 exceptionnelles (+75 %). **Le livre imprime bien « 61-95 » puis « 95-00 »** : lecture L6.
4. **Revenus** (p. 422-424) : test de la compétence d'occupation (table p. 423 : dix-sept occupations,
   leur compétence, leur revenu de base, et si les récoltes s'y appliquent), modifié par les
   récoltes et **−20 % par tranche de trois semaines d'absence au-delà de trois** ; critique ×2,
   spéciale ×1,5, réussite ×1, échec ×½, échec critique : rien et une dette de la moitié.
   Fermier, noble, prêtre : un test **par carucate**. Puis la **dîme** du culte, puis le **niveau
   de vie** (indigent 0 L, pauvre 15, libre 60, noble 200, roitelet 600, avec ses effets sur la
   rançon et la famille) ; le reste s'ajoute à la fortune. Armes réparées, objets à PM rechargés.
5. **Vieillissement** (p. 425) : +1 an ; dès 40 ans, 2D6 → nombre de caractéristiques touchées,
   puis 1D10 chacune (TAI, DEX, FOR, CON −1, ou rien) ; TAI pas sous 8 ; une caractéristique à 0
   tue.
6. **Tests familiaux** (p. 425-427) : mariage (CHA×5 ou Coutumes), naissances (Rune de Fertilité
   ou de la Mort), mortalité infantile de chaque enfant de moins de 15 ans (modifiée par le niveau
   de vie), événements familiaux → membre de la famille, bénédictions, scandales.
7. **Augures** de l'année suivante (p. 427) : choisis par la meneuse ou tirés.

## Le quoi — lot 1, la fin de saison

### Parcours

1. **Pendant l'aventure** (inchangé) : la meneuse coche une aptitude depuis le jet ou la fiche.
   Nouveau : elle coche aussi **« Test de gain de POU »** quand l'aventurier a gagné une
   opposition POU contre POU ou réussi en combat spirituel.
2. **Début de saison** : sur la fiche, carte « La saison », la meneuse choisit l'**activité de la
   saison** — rien, entraînement, recherche, caractéristique, ou POU au temple — et son aptitude.
   Pour un entraînement, GM-OS propose le coût de la table (catégorie commune / professionnelle /
   rare, moitié prix pour une compétence de culte), modifiable (0 pour un service) ; « Commencer »
   retire le coût des lunars de la fiche, après confirmation.
3. **Fin de saison** : la meneuse coche jusqu'à **quatre compétences « entre les aventures »**
   (ou coche « absent plus d'une demi-saison », qui les ferme), annonce pour chaque ligne le dé ou
   le gain fixe, puis **« Lancer la fin de saison »** : les tests d'expérience, le test de gain de
   POU, la recherche et l'entraînement se lancent ensemble, chacun sur sa ligne.
4. Chaque gain se **confirme** ou s'ignore, comme aujourd'hui ; ce qui est confirmé s'écrit sur la
   fiche et au journal ; les coches s'effacent ; l'activité finie se clôt (une caractéristique
   passe de 1 / 2 à 2 / 2 avant de se lancer).

### Critères d'acceptation

- C1 · Jusqu'à quatre coches « entre les aventures », marquées comme telles dans la liste ; une
  aptitude déjà cochée n'est pas proposée ; une cinquième est refusée avec la règle (p. 416) —
  essai.
- C2 · « Absent plus d'une demi-saison » ferme les coches « entre les aventures » de la saison et
  dit pourquoi (p. 416) — essai.
- C3 · Une seule activité par saison : entraînement, recherche, caractéristique ou POU au temple
  (p. 416-418) — essai.
- C4 · Entraînement : une compétence ou une Rune ; le coût proposé suit la table de la p. 417
  selon le score et la catégorie, moitié prix pour une compétence de culte, modifiable ;
  « Commencer » retire le coût des lunars ; sans assez de lunars, refus avec la somme manquante —
  essai.
- C5 · Entraînement et recherche refusés au-dessus de 75 %, avec la raison (p. 416-417) — essai.
- C6 · Fin d'un entraînement : 1D6−1, ou +2 % annoncé avant ; aucun test ; une Rune d'une paire
  plafonne à 99 % et l'opposée baisse d'autant, comme l'expérience — essai.
- C7 · Fin d'une recherche : test d'expérience avec le modificateur de catégorie, puis 1D6−2 (peut
  faire perdre 1 %) ou +1 % annoncé avant ; raté, rien ne change — essai.
- C8 · Test de gain de POU : (21 − POU) × 5 sous 1D100 ; réussi, 1D3−1 ou +1 annoncé avant ; le
  POU ne dépasse pas 21 ; la ligne du journal renvoie aux attributs calculés (p. 418) — essai.
- C9 · POU au temple : 500 L retirés à « Commencer », le test de gain de POU se lance à la fin de
  la saison, même sans coche (p. 418) — essai.
- C10 · Caractéristique (FOR, CON, DEX, CHA ; INT et TAI refusées, « seulement par la magie ») :
  deux saisons, compteur gardé sur la fiche ; à la seconde, entraînement 1D3−1 (500 L à
  « Commencer ») ou étude (même test que le POU, puis 1D3−1) ; plafond 21 ; la DEX rappelle la
  borne de départ × 1,5 sans la calculer (p. 418) — essai.
- C11 · Un seul « Lancer la fin de saison » ; rien ne s'écrit sans « Confirmer » ; chaque écriture
  va au journal ; « Annuler » le dernier geste, comme la carte voisine — essai.
- C12 · L'activité, son compteur et les coches survivent au redémarrage et à l'export `.gmos`
  (sur la fiche) ; le jet et la carte voisine qui écrivent le même état ne l'effacent pas — essai.
- C13 · Pilote 2.6.0 : `jet.runequest.saison` nomme les champs de la fiche ; la Forge contrôle
  qu'ils existent ; un pilote 2.5.0 garde la carte, sans écrire l'argent (il le dit) — essai.
- C14 · La carte dans la fiche, aux deux régimes (atelier, table), au thème RuneQuest — à l'écran
  par David.

### Hors champ du lot 1

- Le CHA qui change par les événements (p. 420) : la meneuse corrige la fiche, à la main.
- La coche de POU posée seule par Combat-OS ou par un sort : elle se pose à la main.
- Les espèces non humaines : 21 pour toutes (D1) ; la meneuse corrige un non-humain à la main.
- La DEX de départ (aucun champ) : rappelée, pas calculée.
- Reconnaître une compétence d'occupation ou de culte : la meneuse choisit.

## Le quoi — lot 2, le Temps sacré

Spécifié le 05/12, après « On passe au lot 2, le Temps sacré ». Livre relu le même jour, p. 420-427,
en texte et **en image** (les tables des p. 421, 423, 425, 426 et 427 ; la p. 424 n'a que
l'Intendance et l'exemple de Vasana, le reste est une illustration).

### Ce que le livre ajoute au résumé ci-dessus

- **Revenus** (p. 422-424) : un test **par carucate** pour le noble et le prêtre (Intendance),
  le fermier (Agriculture pour la première, Intendance pour les suivantes) ; l'artisan teste
  Intendance pour chaque atelier au-delà du premier. Exemple de Vasana : 5 carucates de noble,
  Intendance 50 % − 30 % (mauvaises récoltes) = 20 % ; 81, 39, 50, 36, 09 → un succès : 40 + 4 × 20
  = 120 L. Les récoltes ne s'appliquent pas au conducteur de char, au scribe ni au guerrier ; le
  bandit n'a aucun revenu ; le marchand gagne 10 % de la valeur de son stock (p. 425). Le
  conducteur de char et le guerrier **au service d'un maître** ne paient pas leur niveau de vie.
  Le fermier reverse 20 % au culte d'Ernalda, qui compte pour sa dîme ; noble et prêtre ne paient
  pas de dîme sur des terres allouées par le temple.
- **Absence** (p. 422) : −20 % cumulatif par période de trois semaines au-delà de trois ; absent
  toute l'année, aucun test (il lui faut un intendant ou un métayer).
- **Niveau de vie** (p. 422) : indigent (0 L : mortalité infantile −75 %, aucun enfant né, test de
  CON×5 ou −1 CON définitif, rançon 0) ; pauvre (15 L : −15 %, rançon 250 L) ; libre (60 L : aucun
  effet, rançon 500 L) ; noble (200 L : +5 %, +15 % pour une naissance) ; roitelet (600 L : +15 %,
  +25 % pour une naissance). Le reste du revenu va à la fortune ; s'il ne suffit pas, l'aventurier
  puise dans sa réserve. Armes et boucliers réparés, objets à PM rechargés.
- **Vieillissement** (p. 425, en image) : 2D6 → 2 : 4, 3 : 3, 4 : 2, 5 : 1, 6-8 : 0, 9 : 1, 10 : 2,
  11 : 3, 12 : 4 caractéristiques ; 1D10 chacune → 1-2 TAI, 3-4 DEX, 5-6 FOR, 7-8 CON (−1),
  9-10 aucune perte. TAI pas sous 8 (relancer) ; une caractéristique à 0 tue.
- **Famille** (p. 425-427, en image) : mariage, si la meneuse l'accorde, sur CHA×5 ou Coutumes
  (locales) ; **Naissances** (D100, une fois par an, marié ou non) 1-45 aucun enfant, 46-49 mort-né,
  50-95 un enfant, 96-00 des jumeaux, 1D6 par nouveau-né (impair fille, pair garçon) ; Rune de
  Fertilité ou de la Mort au gré du joueur ; **Mortalité infantile** (D100 pour chaque enfant de
  moins de 15 ans) 1-5 meurt, 6-50 malade mais survit, 51-00 vit ; **Événements familiaux** (D100)
  1-10 décès, 11-40 mariage, 41-60 naissance, 61-75 bénédiction, 76-90 rien, 91-00 scandale, puis
  **Membre de la famille** (père 1-15, mère 16-30, frère 31-45, sœur 46-60, oncle paternel 61-65,
  oncle maternel 66-70, tante paternelle 71-75, tante maternelle 76-80, cousin(e) 81-95,
  grand-parent 96-00), **Bénédictions** (neuf tranches) et **Scandales** (onze tranches, 97-00 :
  « relancez, mais l'événement s'avère cette fois vrai »). Relancer ce qui paraît absurde.
- **Augures** (p. 421, 427) : la première année, choisis par la meneuse ou tirés (1-10 malédiction,
  11-30 mauvais présages, 31-70 ordinaires, 71-90 bons, 91-00 bénédiction) ; ensuite, annoncés à
  la fin de chaque Temps sacré pour l'année suivante.

### Parcours

1. **Ouvrir** : au cockpit, sur la carte de la campagne, le bouton **« Temps sacré »** (seulement
   si le pilote RuneQuest déclare la saison). L'écran montre l'année (saisie la première fois), les
   aventuriers de la campagne, une ligne chacun, et les sept phases dans l'ordre ; la phase en
   cours est ouverte, les suivantes fermées.
2. **Vénération** : pour chaque aventurier et chacun de ses cultes, le rang lu sur la fiche, le
   test de Vénération, les PR regagnés (tous, ou 2D6) et les 2 PM de la cérémonie ; pour un
   initié et au-dessus, le **test de gain de POU** ; pour un Chantre sacré, un Prêtre ou un
   Seigneur runique, le point gratuit de magie spirituelle, annoncé.
3. **Quête héroïque** : un modificateur de récolte et une ligne de note, ou « aucune ».
4. **Récoltes** : les modificateurs (augures de l'an passé, raids cochés, récoltes précédentes,
   quête) s'additionnent ; **un** D100 pour la région → le bilan et le modificateur de revenus.
5. **Revenus** : pour chaque aventurier, l'occupation lue sur la fiche, la compétence proposée
   par la table (au choix de la meneuse) et son score, le revenu de base, les carucates, les
   semaines d'absence ; le ou les tests ; puis la dîme, le niveau de vie et le reste.
   **« Confirmer »** écrit les lunars, le niveau de vie et la rançon.
6. **Vieillissement** : +1 an pour tous ; à 40 ans et plus, les dés de la p. 425 ;
   « Confirmer » écrit l'âge et les caractéristiques.
7. **Famille** : mariage (si demandé), naissances, mortalité infantile, événement familial ; tout
   va au bilan, rien sur la fiche (Q3).
8. **Augures** de l'année suivante : choisis ou tirés. **« Clore l'année »** garde le bilan,
   retient les augures et les récoltes pour l'an prochain, et passe à l'année suivante.

À chaque phase : chaque ligne se **confirme** ou s'**ignore**, et « Annuler » rend la fiche
d'avant le dernier geste, comme la carte « La saison ».

### Critères d'acceptation — lot 2

- C15 · Le bouton « Temps sacré » paraît sur la carte de la campagne au cockpit quand le pilote
  RuneQuest déclare `jet.runequest.saison`, et seulement alors ; la vue montre l'année et une ligne
  par personnage de la campagne — essai.
- C16 · Les sept phases se déroulent dans l'ordre ; une phase ne s'ouvre que lorsque chaque ligne
  de la précédente est confirmée ou ignorée ; après un redémarrage, l'écran rouvre la phase en
  cours avec ses résultats — essai.
- C17 · Vénération : par culte, le test, tous les PR ou 2D6 (plafond du culte), 2 PM (jour saint,
  p. 315) ; initié et au-dessus : test de gain de POU (21 − POU) × 5, 1D3−1 ou +1, plafond 21 ;
  une coche de POU déjà posée dans la saison ne donne pas un second test (L7) ; le point de magie
  spirituelle des maîtres est annoncé — essai.
- C18 · Quête héroïque : un modificateur et une note, repris aux récoltes — essai.
- C19 · Récoltes : augures de l'an passé (la première année : choisis ou tirés), raids cumulables
  (limité −10, conséquent −20, invasion −40 ; trolls ou sangliers −10 ; broos ou hommes-scorpions
  −20), récoltes précédentes (famine −10, excellentes +10, exceptionnelles +15), quête ; un D100 →
  table de la p. 421 (L6) et son modificateur de revenus — essai.
- C20 · Revenus : l'occupation de la fiche rapprochée des dix-sept de la p. 423 (ou choisie), la
  compétence proposée et son score lu sur la fiche ; récoltes sauf pour les occupations exemptées ;
  absence (L13) ; un test par carucate ou atelier (L14) ; critique ×2, spéciale ×1,5, réussite ×1,
  échec ×½, échec critique : rien et une dette de la moitié — essai.
- C21 · Dîme saisie ; niveau de vie choisi (la fiche par défaut) et payé, sauf « au service d'un
  maître » ; le reste va aux lunars, un manque se prend dans la réserve ; indigent : test de CON×5
  ou −1 CON ; rançon selon L8 — essai.
- C22 · Rien ne s'écrit sur une fiche sans « Confirmer » ; ce qui s'écrit (lunars, niveau de vie,
  rançon, CON, PR, PM, POU, âge, caractéristiques) s'annule par « Annuler » ; une fiche ouverte avec
  des saisies non sauvegardées refuse l'écriture et le dit — essai.
- C23 · Vieillissement : +1 an pour tous ; à 40 ans et plus (L9), 2D6 puis 1D10 par
  caractéristique touchée ; TAI pas sous 8 (relance) ; une caractéristique à 0 est annoncée,
  la meneuse décide — essai.
- C24 · Famille : mariage sur CHA×5 ou Coutumes s'il est demandé ; naissances avec le niveau de vie
  (L10), aucune pour un indigent, jumeaux, 1D6 du sexe ; mortalité infantile pour chaque enfant de
  moins de 15 ans (L11) ; événement familial, membre, bénédiction ou scandale (97-00 : relance,
  « cette fois vrai ») — essai.
- C25 · Augures de l'année suivante choisis ou tirés ; ils et les récoltes de l'année reviennent
  l'an prochain comme modificateurs — essai.
- C26 · Le bilan de chaque année est gardé avec la campagne et relisible dans l'écran ; il va aussi
  au journal quand une séance enregistre (Q7) — essai.
- C27 · Par aventurier, la compétence d'occupation retenue, les carucates, la dîme, « au service
  d'un maître » et les enfants de moins de 15 ans (D5) sont retenus et proposés l'année suivante ;
  les semaines d'absence repartent de zéro (Q8) — essai.
- C28 · L'état du Temps sacré survit au redémarrage et à l'export `.gmos` (sur la campagne) ; il ne
  part pas vers les tablettes des joueurs — essai.
- C29 · L'écran aux deux régimes (atelier, table), au thème RuneQuest, sur le dessin choisi par
  David — à l'écran par David.
- C30 · Corpus : le Temps sacré ajouté au corpus RuneQuest, relu contre les p. 420-427 ; manuels 53
  et 54 et leurs captures — essai (corpus) et relecture.

### Hors champ du lot 2

- La quête héroïque elle-même (une aventure) : seulement son modificateur.
- Le commerce lointain des marchands (p. 425) : une aventure ; seul le revenu local (10 % du stock,
  saisi).
- Les sept classes de mariage (p. 427) : du récit.
- Les PNJ de la campagne : seuls ses personnages joueurs ont une ligne (D8).
- Les tablettes : le Temps sacré ne s'y montre pas (Q5).
- Le point gratuit de magie spirituelle : annoncé, écrit à la main (D9).
- Un registre de la famille : ni noms ni liens ; seulement les années de naissance des enfants nés
  par l'écran (D5).

## Ce que David garde

**Lot 2** (Q7, Q8) : sur la **campagne**, un champ neuf `tempsSacreRuneQuest` — l'année, la phase
en cours et ses résultats non confirmés, les augures et les récoltes retenus, les données retenues
par aventurier, et les **bilans** des années closes. Il suit la campagne dans l'export `.gmos` et
la sauvegarde automatique, comme `suiviShadowrun` ou `rddAstrologie`. Les gains confirmés sont des
champs ordinaires des fiches.

**Lot 1** : l'activité de la saison, son compteur et les coches vivent sur la fiche, dans l'état RuneQuest
déjà réservé (`_gmos_runequest`) : ils suivent la fiche dans l'export `.gmos`, la sauvegarde
automatique et la purge, comme les coches d'aujourd'hui. Les gains confirmés sont des champs
ordinaires de la fiche. Rien de neuf hors de la fiche au lot 1.

## Décisions

- 05/12 — David, Q1 : « Les deux, en deux lots » → lot 1 la fin de saison (§ 320), lot 2 le Temps
  sacré, chacun son essai à la table.
- 05/12 — David, Q2 : « Un écran pour le groupe » → le Temps sacré se déroule une fois pour la
  campagne, une ligne par aventurier ; augures et récoltes gardés (lot 2).
- 05/12 — David, Q3 : « Tirer les tables, écrire au journal » → pas de registre des enfants ; la
  famille reste sur la fiche HTML (lot 2).
- 05/12 — David, Q4 : « Oui, après « Confirmer » » → GM-OS écrit la richesse (lunars) après
  confirmation ; au lot 1, le coût d'un entraînement.
- 05/12 — David, lecture L1 validée (« Oui vas y ») · « supérieur à 75 % » : 75 % s'entraîne encore, 76 % non.
- 05/12 — David, lecture L2 validée (« Oui vas y ») · L'étude d'une caractéristique garde le « +1 choisi avant » du POU
  (« de la même manière ») ; l'entraînement d'une caractéristique, non (1D3−1 seul).
- 05/12 — David, lecture L3 validée (« Oui vas y ») · Une Rune s'entraîne au temple au coût de la table, catégorie choisie
  par la meneuse (le livre ne la classe pas).
- 05/12 — David, lecture L4 validée (« Oui vas y ») · Le test de gain de POU et l'étude d'une caractéristique comptent sur
  21 (18 + 3) pour un humain ; le plafond est aussi 21.
- 05/12 — David, lecture L5 validée (« Oui vas y ») · Le POU au temple (500 L) occupe l'activité de la saison : pas
  d'entraînement ni de recherche en même temps.
- [Lot 2] L6 · Récoltes : « 95-00 » se lit 96-00 (95 reste excellentes).
- 05/12 — David, détail D1 validé (« Oui vas y ») · Espèce humaine pour tous (21).
- 05/12 — David, détail D2 validé (« Oui vas y ») · Le coût se paie à « Commencer », pas à la fin de la saison.
- 05/12 — David, détail D3 validé (« Oui vas y ») · Le pilote 2.6.0 nomme d'un coup tout le bloc `saison` (richesse,
  occupation, niveau de vie, âge, revenu de base, rançon) : un seul réimport pour les deux lots.
- 05/12 — David, au dessin : « A, tout dans la carte » → D4 tranché : oui · Le cadre « Fin de saison » de « Magie et progression »
  passe dans la carte « La saison » ; les coches restent visibles dans la carte voisine.
  Conséquence : « Magie et progression » garde la liste des coches et « Cocher » (utiles pendant
  l'aventure) ; son cadre « Fin de saison » est remplacé par une ligne qui renvoie à « La saison ».

- 05/12 — David, Q5 : « Vue du meneur » → un écran du poste du meneur, ouvert depuis la carte
  de la campagne au cockpit ; pas de module du jeu, rien dans `electron/`, pas de tablettes.
- 05/12 — David, Q6 : « Les sept » → la Vénération comprise (elle reprend le jour saint et le test
  de gain de POU du lot 1) ; la quête héroïque réduite à son modificateur.
- 05/12 — David, Q7 : « Bilan gardé avec la campagne » → constat du 05/12 : le journal refuse tout
  jet hors d'une séance qui enregistre (`useJournalStore.addEvent`), et le Temps sacré se joue entre
  deux séances. Chaque année garde son bilan sur la campagne, et l'envoie aussi au journal quand
  une séance enregistre. Q3 (« écrire au journal ») en est précisée, pas renversée.
- 05/12 — David, Q8 : « Saisis, puis retenus » → ce que la fiche n'a pas se saisit à l'écran et
  se retient d'une année sur l'autre, sur la campagne ; pas de pilote 2.7.0.
- 05/12 — David, L7 validé (« Oui vas y ») · Le test de gain de POU de la Vénération se lance dans l'écran ; si la
  fiche porte déjà la coche de POU de la saison (lot 1), c'est le même test : la coche s'efface. La
  cérémonie coûte 2 PM, comme tout jour saint (p. 315).
- 05/12 — David, L8 validé (« Oui vas y ») · Rançon : indigent 0, pauvre 250 L, libre 500 L s'écrivent ; noble et
  roitelet, que le livre ne chiffre pas, gardent la rançon de la fiche.
- 05/12 — David, L9 validé (« Oui vas y ») · Le vieillissement se lance quand l'âge, l'année ajoutée, vaut 40 ou plus.
- 05/12 — David, L10 validé (« Oui vas y ») · Naissance : le niveau de vie ajoute son bonus au D100 (noble +15,
  roitelet +25) ; la Rune de Fertilité ou de la Mort (« diminuer le lancer du montant d'une
  amélioration réussie ») devient un modificateur saisi par la meneuse.
- 05/12 — David, L11 validé (« Oui vas y ») · Mortalité infantile : un D100 pour chaque enfant de moins de 15 ans,
  nouveau-nés compris ; le modificateur du niveau de vie s'ajoute au dé, et 5 ou moins, l'enfant
  meurt.
- 05/12 — David, L12 validé (« Oui vas y ») · Dette d'un échec critique (la moitié du revenu de base) : retirée des
  lunars ; ce qui manque reste une dette, écrite au bilan.
- 05/12 — David, L13 validé (« Oui vas y ») · Absence : −20 % par période de trois semaines commencée au-delà des trois
  premières (4 semaines : −20 % ; 7 : −40 %) ; absent toute l'année, aucun test.
- 05/12 — David, L14 validé (« Oui vas y ») · Un test par carucate ou par atelier, chacun avec son multiplicateur sur
  le revenu de base d'une carucate ; l'occupation choisit la compétence de chaque test (fermier :
  Agriculture puis Intendance ; artisan : Artisanat puis Intendance).
- 05/12 — David, D5 validé (« Oui vas y ») · Les enfants : un nombre saisi pour ceux d'avant, et l'année de naissance
  de ceux nés par l'écran ; ceux qui atteignent 15 ans sortent du compte d'eux-mêmes. Aucun nom.
- 05/12 — David, D6 validé (« Oui vas y ») · Le revenu de base : celui de la fiche s'il est rempli, sinon celui de la
  table pour l'occupation ; modifiable à l'écran.
- 05/12 — David, D7 validé (« Oui vas y ») · Les dés : lancés par GM-OS, comme au lot 1, le résultat modifiable avant
  « Confirmer » pour un dé lancé à la table.
- 05/12 — David, D8 validé (« Oui vas y ») · Une ligne par personnage joueur de la campagne ; les PNJ n'en ont pas.
- 05/12 — David, D9 validé (« Oui vas y ») · Le point gratuit de magie spirituelle des maîtres : annoncé au bilan, la
  meneuse l'écrit sur la fiche.
- 06/12 — David, sur le lot 1, question 1 : « non » · Hors d'une séance qui enregistre, les lignes
  de la carte « La saison » ne vont pas au journal ; le comportement actuel (`consignerLeJet`) reste.
- 06/12 — David, sur le lot 1, question 2 : « oui » · Un second clic sur « Lancer la fin de saison »
  est bloqué : le bouton reste grisé tant que les lignes de la fin de saison sont affichées, jusqu'à
  « Saison suivante » (C11). **Fait le 06/12** : `SaisonRuneQuest.tsx`, un cas neuf dans
  `SaisonRuneQuest.test.tsx` (17/17) ; à essayer par David.

## Le comment — lot 1

### Fichiers et réutilisation

- **Neuf** `src/modules/dice/systemes/saisonDeRuneQuest.ts` (règle pure) : `coutDeLEntrainement`,
  `refusDeLActivite` (75 %, INT / TAI, une activité), `finDeLEntrainement` (1D6−1 / +2),
  `finDeLaRecherche` (réutilise `testDExperience`, puis 1D6−2 / +1), `testDeGainDeCaracteristique`
  ((21 − v) × 5, 1D3−1 / +1, plafond 21), `cochesEntreLesAventures` (quatre, pas en double,
  absence), `commencer` / `avancer` / `clore` l'activité. Réutilise `appliquerLExperience` pour
  les Runes opposées.
- **`progressionDeRuneQuest.ts`** : l'état gagne des champs **optionnels** (`entreLesAventures`,
  `absentDemiSaison`, `pouACocher`, `activite`) ; `version` reste 1 (`lireLEtat` les garde déjà
  par `...e`).
- **`runequest.ts`** : `RegleDeRuneQuest.saison?` (`richesse`, `occupation`, `niveauDeVie`, `age`,
  `revenuDeBase`, `rancon`) ; les caractéristiques se lisent dans `derives.caracteristiques`.
- **Neuf** `src/modules/session/components/fields/SaisonRuneQuest.tsx` : la carte ; montée dans
  `CharacterSheetEditor.tsx` après « Magie et progression », avec les mêmes `appliquer` /
  `consigner` ; réutilise `aptitudesDeLaFiche`, `libelleDuChamp`, les classes `BOUTON_RQ`… de
  `runequestALaFiche.ts`.
- **`CartesRuneQuest.tsx`** : selon D4, le cadre « Fin de saison » s'y retire.
- **Pilote 2.6.0** : `drivers.ts` (type), `controlesDuPilote.ts` (champs existants),
  `outils/runequest/finir_runequest.py`, `outils/runequest/pilote.test.ts` ; livré dans
  `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver` (consigne de réimport : AGENTS.md).
- **Corpus** neuf `docs/systems/runequest/rules/entre-les-aventures.md` (la fin de saison et le
  geste dans GM-OS ; le Temps sacré ajouté au lot 2), relu contre p. 415-420 ; manuels 53 et 54 ;
  scène e2e RQ-A11 dans `e2e/capturesDesJeux.spec.ts` ; synthèse des pilotes.

### Données : qui lit, qui écrit

- **`_gmos_runequest` sur la fiche** : écrit aujourd'hui par la carte « Magie et progression »
  (coches, inspiration) et par le jet (`RuneQuestAuJet.tsx` : inspiration, « Cocher ») ; lu par
  `DescripteurDeJet.ts` (ajustements). Tous écrivent l'état entier depuis `lireLEtat`, qui
  recopie les champs inconnus : les champs neufs survivent. Essai dédié (C12) : un « Cocher »
  depuis le jet garde l'activité.
- **Les lunars** (`richesse_lunars`) : écrits seulement par la saisie de la fiche aujourd'hui ;
  la carte les écrit par `appliquer`, qui refuse si la fiche a des saisies non sauvegardées.
- Aucun magasin neuf : pas de garde `nomsSansEcrivainNiLecteur` / `registreComplet` à nourrir.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : la carte vit dans l'éditeur du meneur ; le hub et le projecteur ne
  l'ont pas.
- [x] Chemin de données : aucun code dans `electron/`.
- [x] Tablettes : sans objet (fiche du meneur).
- [x] Deux ports : sans objet.
- [x] Textes : en français dans le composant, comme les cartes voisines (pas de clé i18n) ; tailles
  `text-ui-*` des deux régimes.
- [x] Échap : aucune surcouche neuve.
- [x] Clé réservée : `_gmos_runequest` déjà déclarée (`clesReserveesDeLaFiche`) ; aucune clé neuve.

### Écran : prompt Stitch (T3)

Depuis le code : une carte de la fiche (`CarteDuJeu`) au thème RuneQuest (fond #f3eee3,
texte #272923, accent mûre #8d2029, bordure #877750, Grenze et Source Serif 4), sous « Magie et
progression ». Trois blocs : **Activité de la saison** (choix rien / entraînement / recherche /
caractéristique / POU au temple, l'aptitude, la catégorie et le coût proposé, « Commencer », le
compteur 1 / 2 d'une caractéristique) ; **Coches** (celles de l'aventure, les quatre « entre les
aventures » marquées, « Test de gain de POU », la case « absent plus d'une demi-saison », le choix
dé / fixe par ligne) ; **Fin de saison** (« Lancer la fin de saison », un tableau par ligne :
1D100 + mod., score, issue, gain, Confirmer / Ignorer). Captures Playwright de départ : la carte
« Magie et progression » de Vasana.

### Essais

- `npx vitest run --maxWorkers=4 src/modules/dice/systemes/saisonDeRuneQuest.test.ts
  src/modules/dice/systemes/progressionDeRuneQuest.test.ts
  src/modules/session/components/fields/SaisonRuneQuest.test.tsx
  src/modules/session/components/fields/CartesRuneQuest*.test.tsx`
- `npx vitest run --maxWorkers=4 --config outils/runequest/vitest.config.mts` (pilote 2.6.0) et
  `src/modules/forge/rules` ; `corpusDerivable.test.ts`.
- `npx tsc -b` ; `npx eslint <fichiers>` ; `npm run build` puis la capture RuneQuest.

## Tâches — lot 1

- [x] T1 · La règle pure de la saison et l'état étendu — `saisonDeRuneQuest.ts`,
      `progressionDeRuneQuest.ts` · couvre C1, C2, C3, C5, C6, C7, C8, C10 (règle), C12 (état) ·
      essai : `saisonDeRuneQuest.test.ts` (neuf), `progressionDeRuneQuest.test.ts` · touche src/ ⛔
      — **fait le 05/12** (« Oui vas y », GM-OS fermé) : `saisonDeRuneQuest.ts` (coût, paiement,
      refus, coches entre les aventures, absence, entraînement, recherche, gain de caractéristique,
      saison suivante) ; l'état gagne `entreLesAventures`, `absentDemiSaison`, `testDePou`,
      `activite` (optionnels, `version` 1) ; `decocher` et `effacerLesCoches` retirent la marque ;
      `appliquerLExperience` écrit un gain négatif (« −1 % ») et garde une Rune opposée entre 1 et
      99 %. **Vérifié** : `saisonDeRuneQuest.test.ts` 25 cas neufs et `progressionDeRuneQuest.test.ts`,
      36/36 ; `src/modules/dice/systemes` et `src/modules/session/components/fields`, 112 fichiers,
      1 359/1 359 ; `npx tsc -b` 0 ; eslint 0.
- [x] T2 · Le pilote 2.6.0 et son contrôle — `runequest.ts`, `drivers.ts`, `controlesDuPilote.ts`,
      `finir_runequest.py`, livré dans `Export Dirvers/corriges/` · couvre C13 · essai :
      `outils/runequest` (config dédiée), `src/modules/forge/rules` · touche src/ ⛔
      — **fait le 05/12** (« lance T2, gm os est fermé ») : `jet.runequest.saison` (`RegleDeLaSaison`
      dans `saisonDeRuneQuest.ts`, `runequest.ts`) nomme `richesse_lunars`, `occupation`,
      `niveau_de_vie`, `age`, `revenu_de_base`, `rancon` ; la Forge refuse un champ absent
      (`controlesDuPilote.ts`) ; `finir_runequest.py` produit la 2.6.0 depuis l'export de David du
      21/11, livrée dans `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver` (320 champs, la
      fiche ne change pas). **Vérifié** : `outils/runequest` 22 essais (2 sautés, propres à la 2.6.0
      pour l'export 2.3.0) ; `src/modules/forge/rules` et `src/modules/dice/systemes`, 105 fichiers,
      1 702/1 702 ; `npx tsc -b` 0 ; eslint 0. **Réimport par David** (avec T6) : Forge, importer le
      pilote, « Remplacer » (consignes : [AGENTS.md](../../AGENTS.md)) ; rien à ressaisir.
- [x] T3 · Le dessin Stitch de la carte « La saison », choisi par David (D4 tranché au dessin) ·
      couvre C14 (préparation) · pas de src/
      — **fait le 05/12** (« lance T3 ») : deux dessins, un projet Stitch neuf chacun
      (`5910608689222074759`, `12226454651218625497`) ; David a choisi **A** (« A, tout dans la
      carte ») : `documentation/Planning/stitch/runequest-saison/saison-A-tout-dans-la-carte.jpg` ;
      le dessin B écarté est gardé à côté.
- [x] T4 · La carte `SaisonRuneQuest.tsx`, montée dans la fiche ; le cadre « Fin de saison »
      selon D4 ; le coût retiré des lunars · couvre C1 à C12 à l'écran (C4, C9, C11, C12 de bout
      en bout) · essai : `SaisonRuneQuest.test.tsx` (neuf), essais des cartes voisines et du jet ·
      touche src/ ⛔
      — **fait le 05/12** (« lance T4, gm os est fermé ») : `SaisonRuneQuest.tsx` sur le dessin A
      (activité et coût, lunars, « Commencer » / « Abandonner » ; coches de la saison avec la marque
      « entre les aventures », le compteur sur 4, l'absence, le test de POU ; « Lancer la fin de
      saison », « Confirmer » / « Ignorer » calculés sur la fiche du moment, « Saison suivante »,
      « Annuler ») ; montée dans `CharacterSheetEditor.tsx` (carte « La saison ») ; « Magie et
      progression » perd ses choix de gain et son cadre « Fin de saison » pour une ligne de renvoi
      (D4) ; l'ancien essai de fin de saison a déménagé. **Vérifié** : `SaisonRuneQuest.test.tsx`
      16 cas neufs ; `src/modules/session`, `src/modules/dice`, `src/modules/forge/rules`,
      `src/modules/combat`, 508 fichiers, 5 337/5 337 ; `src/store`, `src/modules/session/data` et
      `clesReserveesDeLaFiche.test.ts` ; `npx tsc -b` 0 ; eslint 0. À l'écran : T6.
- [x] T5 · Corpus `entre-les-aventures.md` relu, manuels 53 et 54, scène et captures e2e RQ-A11,
      synthèse des pilotes · couvre C14 (doc) · essai : `corpusDerivable.test.ts`, la capture
      RuneQuest · touche src/ ⛔ (aucun) — e2e seulement
      — **fait le 05/12** (« lance T5 ») : corpus `docs/systems/runequest/rules/entre-les-aventures.md`
      (règle, tables, geste dans GM-OS, neuf cas limites ; relu p. 415-420, table p. 417 en image) ;
      manuel 54 (en-tête 2.6.0, « Magie et progression » renvoie à la saison, section « La saison,
      entre les aventures », reste à la table) et manuel 53 (ligne RuneQuest, mécanique du jet) ;
      scène e2e (Vasana a 145 lunars ; Esquive entraînée, 30 L ; Marchandage entre les aventures ;
      POU ; dés à la moitié) et captures `jeu-runequest-saison`, `jeu-runequest-fin-de-saison`,
      `jeu-runequest-progression` (refaite) copiées dans `documentation/User Guides/captures/` ;
      synthèse des pilotes (RQ-A11, vue d'ensemble, compte 🟢 corrigé à 19, corpus 19/19).
      **Vérifié** : `corpusDerivable.test.ts` 188/188 et six essais de lecture du corpus 72/72 ;
      `npm run build` puis `npx playwright test e2e/capturesDesJeux.spec.ts --grep runequest`
      1/1 avec le seul pilote 2.6.0, images relues ; `npx tsc -b` 0 ; eslint 0.
- [x] T6 · Réimport du pilote 2.6.0 et une fin de saison jouée à la table · couvre C13, C14 · à
      essayer par David — **fait par David le 05/12** : pilote 2.6.0 réimporté, une saison jouée
      dans la carte (« T6 est fait, commit et pousse »).

## Analyse

- 05/12 — relecture croisée du lot 1 :
  - chaque critère a sa tâche et son essai : C1-C3, C5-C8, C10 par T1 et T4 ; C4, C9, C11, C12 par
    T4 (de bout en bout) ; C13 par T2 et T6 ; C14 à l'écran par David (T6) ;
  - aucune tâche sans critère (T5 sert C14 et la consigne des manuels, AGENTS.md) ;
  - aucune contradiction trouvée avec les décisions des § 315 à 319 ni avec AGENTS.md : rien dans
    `electron/`, pas de branche, le pilote livré dans `Export Dirvers/corriges/` ;
  - `[À TRANCHER]` de périmètre : aucun ; restent cinq lectures (L1-L5) et quatre détails (D1-D4)
    à valider, D4 au dessin ;
  - `git status` : aucun fichier du plan n'est modifié par un autre agent (vérifié le 05/12 ;
    `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver` est modifié mais c'est le mien,
    jamais commité).

## Le comment — lot 2

### Fichiers et réutilisation

- **Neuf** `src/modules/dice/systemes/tempsSacreDeRuneQuest.ts` (règle pure, aucun magasin) :
  `AUGURES`, `RECOLTES` (L6), `RAIDS`, `OCCUPATIONS` (les dix-sept de la p. 423 : compétences, revenu
  de base, récoltes appliquées, au service, dîme comprise), `NIVEAUX_DE_VIE` (coût, rançon,
  mortalité, naissance) ; `modificateurDeRecolte`, `bilanDesRecoltes`, `occupationDeLaFiche`,
  `malusDAbsence` (L13), `revenuDeLOccupation` (L14, cinq niveaux), `depensesDeLAnnee` (dîme,
  niveau de vie, reste, dette L12), `vieillissement` (2D6, 1D10, TAI ≥ 8), `naissances`,
  `mortaliteInfantile`, `evenementFamilial` (membre, bénédiction, scandale, relance « vrai »),
  `tirerLesAugures`. Les tests en cinq niveaux réutilisent `degreAdverse` (D100 contre des chances, par `echelleDeRuneQuest`) et `niveauDeRuneQuest` de `runequest.ts` ; la Vénération
  réutilise `jourSaint`, `statutDuRang` (`magieDeRuneQuest.ts`) ; le POU, `testDeGainDeCaracteristique`
  et `cocherLeTestDePou` (`saisonDeRuneQuest.ts`).
- **Neuf** `src/modules/session/logic/tempsSacreDeLaCampagne.ts` : l'état sur la campagne
  (`lireLeTempsSacre` tolérant, `version: 1`), l'avancée des phases, la clôture de l'année, les
  données retenues (C27), les enfants (D5).
- **`src/types/campaign.types.ts`** : `Campaign.tempsSacreRuneQuest?` ; **`CurrentView`** gagne
  `'temps-sacre'`.
- **Neuf** `src/modules/session/components/TempsSacreRuneQuest.tsx` (la vue) et ses phases ; montée
  dans `SessionViewRegistry.tsx` ; titre dans `SessionHeader.tsx` ; affinité `'les-deux'` dans
  `affiniteDesVues.ts` (la carte complète, garde `AFFINITE_DES_VUES`) ; bouton sur la carte de la
  campagne dans `CampaignCockpit.tsx`, à côté de « Fiche du groupe ». Réutilise `BOUTON_RQ`,
  `CHAMP_RQ`, `aptitudesDeLaFiche`, `libelleDuChamp` (`runequestALaFiche.ts`).
- **`src/modules/remote/logic/caviardageDesJoueurs.ts`** : retirer `tempsSacreRuneQuest` des
  campagnes qui partent vers les joueurs (C28) ; ce fichier est dans `src/`, appelé par
  `electron/SyncServer.ts` et `electron/main.ts`, qui ne changent pas.
- **Pilote** : aucun changement ; la 2.6.0 nomme déjà la saison (`richesse`, `occupation`,
  `niveauDeVie`, `age`, `revenuDeBase`, `rancon`), la magie (`cultes` avec `rang`, `pr`, `prMax`,
  `veneration` ; `pm`, `pou`) et les caractéristiques (`derives.caracteristiques`). La compétence
  d'occupation, Coutumes et Intendance se trouvent par leur libellé dans les sections de la fiche,
  comme au lot 1.
- **Corpus** : une fiche neuve `docs/systems/runequest/rules/temps-sacre.md`, relue contre les
  p. 420-427, et le renvoi de « Non couvert » d'`entre-les-aventures.md` ; manuels 53 et 54 ; scène
  e2e RQ-A12 ; synthèse des pilotes.

### Données : qui lit, qui écrit

- **`Campaign.tempsSacreRuneQuest`** : un seul écrivain, la vue, par `updateCampaign` du magasin des
  séances ; lecteurs : la vue, l'export de campagne (qui emporte la campagne entière : aucun code
  d'export ne nomme `suiviShadowrun`, grep du 05/12), la synchronisation vers les tablettes
  (caviardée, C28). Pas de magasin neuf, donc pas de garde `nomsSansEcrivainNiLecteur` /
  `registreComplet` à nourrir.
- **Les fiches** : la vue écrit par `updateCharacter`, le même chemin que les cartes RuneQuest
  (`avecOrigine('jet', …)`). Autres écrivains des mêmes champs : la saisie de la fiche, les cartes
  « Magie et progression » et « La saison », le jet. Garde : si la fiche est ouverte dans l'éditeur
  avec des saisies non sauvegardées, la vue refuse et le dit (C22). **Lu en T10 (06/12)** : l'éditeur
  (`CharacterSheetEditor`, qui expose `aDesChangements`) n'est monté que dans la vue des joueurs
  (`PlayerManagement`), et `SessionViewRegistry` ne rend qu'une vue à la fois : quand le Temps sacré
  est ouvert, aucune saisie non sauvegardée ne peut l'être. Ce volet de C22 est donc tenu par
  construction, sans garde dans la vue.
- **`_gmos_runequest`** : la Vénération efface la coche de POU de la saison (L7) par `lireLEtat` /
  `ecrireLEtat`, qui recopient les champs inconnus.
- **Le journal** : `consignerLeJet` seulement quand une séance enregistre ; le bilan sur la campagne
  ne dépend pas du journal.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : la vue vit dans la fenêtre du meneur ; le magasin des séances est
  persisté par `PersistenceService` (`session/store/index.ts`) ; vérifier en T9 que l'écriture
  d'un champ neuf de la campagne y suit la même garde que `suiviShadowrun`.
- [x] Chemin de données : rien dans `electron/`.
- [x] Tablettes : le Temps sacré n'y paraît pas, et son état est retiré du flux (C28).
- [x] Deux ports : sans objet.
- [x] Textes : en français dans le composant, comme les cartes RuneQuest ; tailles `text-ui-*` des
  deux régimes ; titre de la vue dans `SessionHeader.tsx`.
- [x] Échap et surcouches : une vue, pas une surcouche ; aucun registre à toucher.
- [x] Affinité des vues : une `CurrentView` neuve doit entrer dans `AFFINITE_DES_VUES`, sinon
  `useLayoutManager` la renvoie au cockpit (le piège du storyboard, 12/09).

### Écran : prompt Stitch (T7)

Depuis le code : une vue plein écran du poste du meneur, au thème RuneQuest (fond #f3eee3, texte
#272923, accent mûre #8d2029, bordure #877750, Grenze et Source Serif 4), sous l'en-tête des vues
(bouton « Cockpit » à gauche). En tête : « Temps sacré de l'an 1625 », les augures de l'an passé et
les récoltes précédentes. Une **frise des sept phases** (Vénération, Quête héroïque, Récoltes,
Revenus, Vieillissement, Famille, Augures), la phase en cours marquée, les faites cochées. Dessous,
la phase en cours : **un tableau, une ligne par aventurier** (Vasana, Harmast, Yanioth) ; pour les
Revenus : occupation, compétence et score, revenu de base, carucates, absence, tests, revenu, dîme,
niveau de vie, reste, et **Confirmer / Ignorer** ; les Récoltes, une seule ligne pour la région
avec ses modificateurs. Au pied : « Phase suivante », « Annuler » le dernier geste, et le lien
« Bilans des années passées ». Deux variantes : A, la frise horizontale au-dessus du tableau ;
B, les phases en colonne à gauche. Captures Playwright de départ : le cockpit d'une campagne
RuneQuest et la carte « La saison ».

### Essais

- `npx vitest run --maxWorkers=4 src/modules/dice/systemes/tempsSacreDeRuneQuest.test.ts
  src/modules/session/logic/tempsSacreDeLaCampagne.test.ts
  src/modules/session/components/TempsSacreRuneQuest.test.tsx
  src/modules/remote/logic/caviardageDesJoueurs.test.ts src/modules/session/affiniteDesVues.test.ts`
- Voisins : `src/modules/dice/systemes`, `src/modules/session` ; `corpusDerivable.test.ts`.
- `npx tsc -b` ; `npx eslint <fichiers>` ; `npm run build` puis la capture RuneQuest.

## Tâches — lot 2

- [x] T7 · Le dessin : prompt Stitch ci-dessus, deux variantes, un projet neuf chacune ; David
      choisit · couvre C29 · aucun code. **Dessins faits le 05/12** :
      `documentation/Planning/stitch/runequest-temps-sacre/temps-sacre-A-frise-horizontale.jpg`
      (projet Stitch 913542575176965599) et `temps-sacre-B-phases-en-colonne.jpg`
      (15619021975193346448). Défaut commun : le tableau des revenus, à douze colonnes, déborde (le
      niveau de vie, le reste et les boutons sortent à droite) ; au code, chaque aventurier tiendra
      sur deux lignes, boutons visibles. La barre en anglais ajoutée par Stitch en haut de A n'est pas
      à reprendre. **05/12 — David : « B, phases en colonne »** → les sept phases en colonne à
      gauche avec le résumé de chaque phase faite, « Bilans des années passées » au pied ; la phase en
      cours à droite, chaque aventurier sur deux lignes.
- [x] T8 · La règle pure du Temps sacré — `tempsSacreDeRuneQuest.ts` · couvre C17 à C21, C23 à
      C25 (règles) · essai : `tempsSacreDeRuneQuest.test.ts` (exemples du livre : Harmast, récoltes
      22 − 10 = 12 mauvaises ; Vasana, 120 L) · touche src/ ⛔ — **fait le 05/12** (GM-OS fermé) :
      tables des p. 421-427 (augures, récoltes L6, raids, dix-sept occupations, niveaux de vie,
      vieillissement, naissances, mortalité, événements, membres, bénédictions, scandales) ;
      `aDroitAuTestDePou`, `recoitUnPointDeMagieSpirituelle` (D9), `modificateursDeRecolte`,
      `bilanDesRecoltes`, `occupationDeLaFiche`, `revenuDeBaseDeLOccupation` (D6),
      `competencesDesTests` (L14), `malusDAbsence` (L13), `testDeRevenu` (cinq niveaux par
      `degreAdverse`), `revenuDeLAnnee`, `dimeProposee`, `depensesDeLAnnee` (L8, L12),
      `testDeConDeLIndigent`, `vieillissement` (L9, TAI ≥ 8 relancée), `testDeMariage`,
      `naissances` (L10), `mortaliteInfantile` (L11), `evenementFamilial` (97-00 relancé, vrai).
      La Vénération et le POU réutiliseront `jourSaint` et `testDeGainDeCaracteristique` en T10.
      **Vérifié** : `npx vitest run --maxWorkers=4 src/modules/dice/systemes` 991/991 (dont 32 cas
      neufs) ; `npx tsc -b` 0 ; eslint 0.
- [x] T9 · L'état sur la campagne et le caviardage — `tempsSacreDeLaCampagne.ts`,
      `campaign.types.ts`, `caviardageDesJoueurs.ts` · couvre C16 (reprise), C25 à C28 · essais :
      `tempsSacreDeLaCampagne.test.ts`, `caviardageDesJoueurs.test.ts` · touche src/ ⛔ — **fait le
      05/12** (GM-OS fermé) : `Campaign.tempsSacreRuneQuest` ; `lireLeTempsSacre` (tolérant),
      `ouvrirLAnnee`, `poserLeResultat` (le résultat tiré survit au redémarrage),
      `confirmerLaLigne` (la phrase entre au bilan), `ignorerLaLigne`, `phaseTerminee`,
      `phaseSuivante` (résumé de la phase pour la colonne du dessin B), `noterLAnnee`, `cloreLAnnee`
      (augures et récoltes reportés, bilan gardé), `retenir`, les enfants (D5 :
      `fixerLesEnfantsAnterieurs`, `naitre`, `retirerLEnfant`, `enfantsDeMoinsDe15`). Caviardage :
      `ETATS_DU_MENEUR` retire `tempsSacreRuneQuest` à toute profondeur. Garde vérifiée dans le code :
      `updateCampaign` fusionne le champ sans liste blanche, aucun code d'export ni de sauvegarde ne
      nomme les champs de la campagne (comme `suiviShadowrun`, `recusCoc`). **Vérifié** : 41/41
      (dont 10 cas neufs et le cas du caviardage), voisins `src/modules/remote`
      `src/modules/session/logic` 1 389/1 389 ; `npx tsc -b` 0 ; eslint 0.
- [x] T10 · La vue, son entrée au cockpit et les phases 1 à 4 (Vénération, quête, récoltes,
      revenus) — `TempsSacreRuneQuest.tsx`, `SessionViewRegistry.tsx`, `SessionHeader.tsx`,
      `affiniteDesVues.ts`, `CampaignCockpit.tsx` · couvre C15 à C22 · essai :
      `TempsSacreRuneQuest.test.tsx` · touche src/ ⛔ — **fait le 06/12** (GM-OS fermé, redemandé
      après une reprise de contexte) :
      - les calculs sur une fiche, purs : `src/modules/session/logic/phasesDuTempsSacre.ts`
        (`venerationDeLAventurier`, `revenusDeLAventurier`, `scoreDeLaCompetence`, `enregistrer` et
        `rejouer` pour les dés gardés) ;
      - la vue `TempsSacreRuneQuest.tsx`, dessin B : ouverture de l'année (augures de la première
        année choisis ou tirés, récoltes de l'an passé, aventuriers cochés), phases en colonne avec
        résumé, bilans des années passées au pied, phase en cours à droite, « Lancer pour tous »,
        « Annuler le dernier geste », « Phase suivante » ; les phases 5 à 7 n'ont qu'« Ignorer »
        jusqu'à T11 ;
      - entrée : `CurrentView` `'temps-sacre'`, `SessionViewRegistry`, titre « Temps sacré »,
        affinité `les-deux`, bouton « Temps sacré » sur la carte de la campagne quand le pilote
        déclare `jet.runequest.saison` ; `portesDuCockpit.test.ts` passe de neuf à dix vues ;
      - **choix faits en chemin** : chaque culte tire toujours son D100 **et** les 2D6 d'un échec, et
        les revenus tirent toujours le D100 de CON en dernier, pour qu'un dé corrigé (D7) ne décale
        pas les suivants ; une dîme laissée vide vaut celle de l'occupation (fermier, 20 %), sinon
        rien ; changer une saisie après « Lancer » refait le calcul sur les mêmes dés ; le score d'une
        compétence est la valeur de la fiche, sans le modificateur de catégorie (qui ne sert qu'à
        l'expérience) ; le volet « saisies non sauvegardées » de C22 est tenu par construction (voir
        « Données ») ;
      - **Vérifié** : `phasesDuTempsSacre.test.ts` 16/16, `TempsSacreRuneQuest.test.tsx` 17/17
        (branché sur le vrai magasin, cockpit compris) ; `src/modules/session`, `src/modules/remote`,
        `src/modules/dice/systemes` 3 364/3 365, puis la garde des portes corrigée (dix vues) :
        `portesDuCockpit.test.ts` et `affiniteDesVues.test.ts` 24/24 ; `npx tsc -b` 0 ; eslint 0.
        À l'écran : rien encore (T13).
- [x] T11 · Les phases 5 à 7, le bilan et la clôture de l'année · couvre C23 à C27 · essai :
      `TempsSacreRuneQuest.test.tsx` · touche src/ ⛔ — **fait le 06/12** (GM-OS fermé) :
      - calculs dans `phasesDuTempsSacre.ts` : `vieillissementDeLAventurier` (âge de la fiche,
        `saison.age`, sinon saisi ; à 40 ans l'année ajoutée, 2D6 et quatre D10 tirés d'avance ;
        âge et caractéristiques écrits à « Confirmer » ; un champ que le pilote ne nomme pas se dit
        « à corriger à la main » ; une caractéristique à 0 laisse décider la meneuse) et
        `familleDeLAventurier` (mariage sur CHA×5 ou Coutumes s'il est demandé, naissances avec le
        niveau de vie et le modificateur de Rune, mortalité infantile de chaque enfant de moins de
        15 ans, nouveau-nés compris, événement familial ; rien sur la fiche, la liste des enfants
        retenue sur la campagne, D5) ; ordre fixe des dés de la famille : mariage, naissance, deux
        D6, trois D100 de l'événement, deux D100 des nouveau-nés, puis un par enfant d'avant ;
      - la vue : lignes du vieillissement (âge à saisir si la fiche ne le porte pas) et de la famille
        (mariage, niveau de vie, Rune, enfants d'avant ; deux lignes par aventurier) ; augures de
        l'an prochain choisis ou tirés, le D100 affiché ; « Bilan de l'an N » relisible avant la
        clôture ; « Clore l'année N » au pied, qui garde le bilan, reporte augures et récoltes,
        propose l'an N + 1 et écrit une ligne de clôture au journal (si une séance enregistre) ;
      - **Vérifié** : `phasesDuTempsSacre.test.ts` 23/23 (7 cas neufs), `TempsSacreRuneQuest.test.tsx`
        22/22 (5 neufs : vieillissement, âge saisi, famille, augures et clôture, données retenues
        l'année suivante) ; `src/modules/session`, `src/modules/remote`, `src/modules/dice/systemes`
        3 377/3 377 ; `npx tsc -b` 0 ; eslint 0. À l'écran : rien encore (T13).
- [x] T12 · Corpus `temps-sacre.md` relu, manuels 53 et 54, scène e2e et captures RQ-A12, synthèse
      des pilotes · couvre C30 · essais : `corpusDerivable.test.ts`, capture RuneQuest.
      **Fait le 06/12** (« gm os est fermé ») :
      - corpus `docs/systems/runequest/rules/temps-sacre.md` écrit et relu contre le livre
        (p. 420-427, `relu: true`, 20/20 fiches relues) ; « Non couvert » d'`entre-les-aventures.md`
        renvoie à la fiche neuve ;
      - la relecture a trouvé deux écarts, corrigés dans `phasesDuTempsSacre.ts` et la vue : le
        noble choisit Éloquence ou Intendance pour ses revenus (p. 423) ; un célibataire peut
        laisser les naissances de côté (p. 425), les dés restent tirés dans le même ordre ;
        hors champ noté dans la fiche : un test par partenaire, le point de magie de l'esprit
        libre, les classes du mariage ;
      - scène `sceneDuTempsSacre` dans `e2e/capturesDesJeux.spec.ts` (gardée par
        `jet.runequest.saison`, fiche restaurée après) ; captures `jeu-runequest-temps-sacre`,
        `-revenus`, `-bilan` dans `documentation/User Guides/captures/` ;
      - manuels : section « Le Temps sacré » de `54-Jeu-RuneQuest.md`, ligne RuneQuest du 53 ;
        synthèse des pilotes : ligne RQ-A12 et vue d'ensemble ;
      - **Vérifié** : `phasesDuTempsSacre.test.ts` 24/24 et `TempsSacreRuneQuest.test.tsx` 23/23
        (47/47) ; suites du corpus 896/896, `corpusDerivable.test.ts` 188/188 ; capture RuneQuest
        1/1 (pilote 2.6.0 seul) ; `npx tsc -b` 0 ; eslint 0.
- [x] T13 · Un Temps sacré joué à la table · couvre C29 et le parcours entier · à essayer par David
      **Validé par David le 06/12** : « tous les points qui restent ouvert sont testé et correct »
      (registre § 321), le blocage de « Lancer la fin de saison » compris.

## Analyse — lot 2

- 05/12 — relecture croisée :
  - chaque critère a sa tâche et son essai : C15, C16, C22 par T10 ; C17 à C21 par T8 et T10 ;
    C23 à C25 par T8 et T11 ; C26 à C28 par T9 et T11 ; C29 au dessin (T7) et à l'écran (T13) ;
    C30 par T12 ;
  - aucune tâche sans critère ;
  - aucune contradiction avec Q1 à Q8 ni avec AGENTS.md : rien dans `electron/`, pas de branche,
    pas de pilote neuf ; Q3 (« écrire au journal ») est précisée par Q7, après le constat du
    journal ;
  - `[À TRANCHER]` de périmètre : aucun ; L7-L14 et D5-D9 validés par David le 05/12 (« Oui vas y ») ;
    dessin B choisi par David le 05/12 (T7) ;
  - `git status` : aucun fichier du plan n'est modifié par un autre agent (05/12) ;
  - **constat hors lot 2, sur le lot 1** : la carte « La saison » consigne ses lignes par
    `consignerLeJet` ; hors d'une séance qui enregistre, elles ne laissent aucune trace au journal
    (le gain, lui, est bien écrit sur la fiche). Question posée à David le 05/12 ; réponse le 06/12 :
    « non », rien ne change (voir **Décisions**).
