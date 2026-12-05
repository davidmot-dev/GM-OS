# RuneQuest — la saison, entre les aventures — spécification, 05/12/2026

> Demande de David (05/12) : « On va faire saison », après la possession (§ 319) ; la saison était
> l'une des propositions faites depuis le § 317 (« un module du jeu, la saison »).
> État : **lot 1 clos, essayé par David le 05/12 (T6)** ; lot 2 (le Temps sacré) garé — Q1 à Q4 tranchées par David le 05/12 ; L1 à L5 et D1 à D3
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
4. **Revenus** (p. 422-424) : test de la compétence d'occupation (table p. 423 : seize occupations,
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

## Le quoi — lot 2, le Temps sacré (garé, à spécifier au début du lot)

Retenu par David le 05/12 : **un écran pour le groupe** (Q2), la famille **tirée et écrite au
journal** (Q3), la richesse **écrite après « Confirmer »** (Q4). Pressenti : les sept phases dans
l'ordre, une ligne par aventurier de la campagne ; les augures et les récoltes de l'année gardés
pour l'an suivant ; la Vénération et le gain de POU repris du lot 1 et du jour saint ; les revenus
lus dans l'occupation de la fiche (table p. 423) ; le vieillissement écrit l'âge et les
caractéristiques après confirmation ; dessin Stitch d'abord. Hors champ pressenti : la quête
héroïque (une aventure), le commerce lointain des marchands (p. 425), les classes de mariage.

## Ce que David garde

L'activité de la saison, son compteur et les coches vivent sur la fiche, dans l'état RuneQuest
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
