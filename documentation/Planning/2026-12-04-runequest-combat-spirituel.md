---
title: "RuneQuest — le combat spirituel dans Combat-OS — spécification, 04/12/2026"
date: 2026-12-04
type: chantier
jeux: ["RuneQuest"]
modules: ["Combat-OS"]
---
# RuneQuest — le combat spirituel dans Combat-OS — spécification, 04/12/2026

> Demande de David (04/12) : « spécifie le combat spirituel », après la liste d'idées de modules
> RuneQuest du même jour, où il figurait en n° 1.
> État : **clos** — T1 à T9 faits le 04/12, T9 par David (« T9 est fait ») — registre § 315

Règles lues **en image** dans le livre de base français (Deadcrows, 7e éd., `DCRQK02`, PDF =
imprimée + 1, `docs/systems/runequest/livres.json`) : p. 365 (esprits, POU 3D6+6 et CHA 3D6),
p. 366 (engager, combattants, compétence), p. 368-369 (résolution, RA 12, dégâts, PM à 0,
dégâts physiques, armure spirituelle, armes et sorts), p. 370 (échecs critiques, désengagement,
possession), p. 371 (fin de la possession). **L'errata ne touche aucune de ces pages** (lu en
entier le 04/12). Le corpus `docs/systems/runequest/rules/` n'a **pas** de fiche sur le combat
spirituel : `magie-spirituelle.md` s'arrête au lancement des sorts.

## Ce qui existe déjà

- La compétence **Combat spirituel** (`combat_spirituel`, base 20 %) et les **dégâts de combat
  spirituel** (`degats_spirituels`) sont sur la fiche GM-OS, et la table POU + CHA → dégâts
  est déjà codée (`degatsDeCombatSpirituel`, carte « Attributs calculés », RQ-A5).
- Les **points de magie** (`points_de_magie`, plafonnés par `pm_max`) se débitent déjà au jet
  par le bloc Magie (RQ-A6), par la porte unique `ecrireLaFicheDuCombattant`.
- Le **jet en opposition** RuneQuest et son issue selon l'errata (meilleur niveau gagne,
  égalité, deux perdants) : `issueDeLOpposition`, `degreAdverse` (`dice/systemes/runequest.ts`).
- Les **coups localisés** (`porterUnCoupLocalise`) savent porter des PV sur une zone, armure
  retirée ou ignorée.
- Les **rangs d'action** (RQ-A4) : un panneau dans la colonne de Combat-OS, un magasin
  persistant réservé au meneur (`useRangsDActionStore`).

Rien ne joue aujourd'hui l'affrontement lui-même : la meneuse tient les PM des deux camps, les
tours et les dégâts sur papier.

## Le quoi

### Ce que dit le livre (résumé pour la table)

- Seul un être **désincarné** engage le combat ; un esprit qui attaque un vivant se rend
  visible le round d'avant (p. 366). Portée : le contact (p. 365).
- Le combat est une **opposition de Combat spirituel**, résolue au **RA 12** de chaque round,
  quoi que fassent les personnages (p. 368). Un combattant visé par plusieurs esprits fait
  **un test distinct contre chaque attaque**.
- Issue : **gagnant et perdant** → le gagnant inflige ses dégâts ; **égalité** (même niveau de
  réussite) → rien, sauf deux critiques : chacun inflige ses dégâts ; **deux perdants** → rien,
  sauf un échec critique (table, p. 370).
- Dégâts : la table POU + CHA (assistant chaman +1, chaman +3). Ils réduisent les **PM
  actuels**, moins l'**armure spirituelle**. Spéciale : **doublés**. Critique : « les dés de
  dégâts sont lancés deux fois et traversent une armure spirituelle ». Sur une spéciale ou une
  critique, la cible corporelle perd en plus **1 PV par D6 lancé**, sur une **localisation au
  hasard** (p. 368-369).
- **À 0 PM** : l'esprit est contrôlé par un chaman ou retourne au monde des Esprits ; le vivant
  est vulnérable à la **possession** ou tombe **inconscient** jusqu'à ce qu'il regagne 1 PM.
  Le vainqueur d'un esprit peut lui prendre un sort de magie spirituelle (p. 368-369).
- **Se désengager** : Danse spirituelle réussie (à tout moment, sans opposition ce round), ou
  annoncer le désengagement et gagner l'opposition du round (p. 370).
- Engagé, un vivant ne peut s'en prendre à une autre cible physique qu'après un **test d'INT×5** ;
  il peut frapper l'esprit avec une **arme enchantée** ou un **sort offensif**, opposés à la
  compétence de l'esprit, qui perd alors des PM (p. 366, 369-370).

### Parcours

1. **En séance, un esprit attaque un PJ.** Dans Combat-OS, la meneuse clique **« Faire
   paraître un esprit »** : nom, POU, CHA, compétence de Combat spirituel (Q1). L'esprit entre
   au plateau sans PV ni zones, ses PM égaux à son POU. Elle l'**engage** contre le PJ. Le panneau « Combat spirituel » montre la
   paire : compétences, PM actuels/maximum, dégâts, armure spirituelle.
2. **Chaque round, au RA 12**, elle lance l'opposition : deux D100, ou un D100 saisi pour le
   joueur qui lance ses propres dés. GM-OS dit l'issue et les niveaux, lance les dégâts,
   les retire des PM du perdant **sur sa fiche**, porte les PV d'une spéciale ou d'une
   critique sur une zone tirée au D20, et le dit au journal.
3. **Plusieurs esprits contre un PJ** : une ligne par attaque ; le PJ fait un test par ligne.
4. **Un échec critique** : le D100 de la table p. 370 se lance, l'effet se dit ; les effets
   chiffrés (1D6 PM, 1D3 PV sur une zone, ses propres dégâts) s'appliquent (Q2).
5. **À 0 PM**, la ligne le dit : retraite de l'esprit, ou inconscience / possession possible du
   vivant ; la paire se ferme.
6. **Désengagement** : Danse spirituelle (un test, sans opposition), ou désengagement annoncé
   puis gagné : la paire se ferme, l'esprit ne peut revenir qu'après un round visible.
7. **Fin du combat** : « Clore » vide le panneau ; les PM perdus restent sur les fiches.

### Critères d'acceptation

- C1 · L'issue de l'opposition suit p. 368 et l'errata (meilleur niveau gagne, égalité, deux
  perdants) sur les chances de Combat spirituel de chacun — essai.
- C2 · Les dégâts du gagnant se lisent sur la table POU + CHA, +1 assistant chaman, +3 chaman ;
  la valeur saisie sur la fiche (`degats_spirituels`) fait foi si elle existe — essai.
- C3 · Spéciale : dégâts doublés (exemple du livre : 1D6+6 donne 8, doublé 16) ; critique :
  la formule lancée **deux fois** et additionnée, 1D6+3 → (1D6+3) + (1D6+3) (Q3) — essai,
  avec l'exemple de Vishi Dunn.
- C4 · L'armure spirituelle saisie retire ses points ; une critique la traverse — essai.
- C5 · Les PM perdus s'écrivent sur la fiche du perdant (PJ, PNJ de la Galerie ou combattant
  autonome) par la porte unique ; jamais sous 0 — essai.
- C6 · Spéciale ou critique contre une cible corporelle : 1 PV par D6 lancé (1D6+3 → 1 ;
  2D6 → 2 ; une critique à 1D6+3 lance 2 D6 → 2), sur une zone tirée au D20 et portée par
  les coups localisés, le plafond d'un membre gardé ; armure selon Q4, 1D3 selon Q6 — essai.
- C7 · Égalité de deux critiques : chacun inflige ses dégâts ; autre égalité : rien — essai.
- C8 · Deux perdants dont un échec critique : la table p. 370 se tire, l'effet se dit ;
  les effets chiffrés (1D6 PM, 1D3 PV sur une zone, ses propres dégâts) s'appliquent selon Q2 —
  essai.
- C9 · À 0 PM : l'esprit « retourne au monde des Esprits ou se fait lier », le vivant
  « inconscient jusqu'à 1 PM, ou possédé » — dit à l'écran et au journal ; la paire se ferme —
  essai.
- C10 · Plusieurs esprits contre une cible : une opposition par attaque, PM débités à chaque
  fois — essai.
- C11 · Désengagement par Danse spirituelle ou par opposition gagnée — essai.
- C12 · Les paires engagées survivent au redémarrage de GM-OS, et le hub ou le projecteur ne
  les écrasent pas — essai (`persistanceEntreFenetres`).
- C13 · Le panneau n'apparaît que pour un pilote qui le déclare (RuneQuest 2.4.0) — essai.
- C14 · Le panneau se lit dans les deux régimes (atelier et table), sans clé i18n absente —
  **à l'écran par David**.
- C15 · Une séance d'essai : un esprit contre Vasana, trois rounds, une spéciale, un 0 PM —
  **à l'écran par David**.
- C16 · « Faire paraître un esprit » crée un combattant du plateau : PM = POU, dégâts lus sur
  la table POU + CHA, compétence saisie (la suggestion POU×5 des anciennes éditions, p. 366,
  est proposée et dite comme telle) ; **ni jauge de PV ni coups localisés** sur sa carte — essai.
- C17 · Dans les rangs d'action, un esprit se range au **RA 12**, sans arme ni RA de DEX
  inventés (p. 368) — essai.
- C18 · Une paire ne se résout **qu'une fois par round** ; « Round suivant » la rouvre — essai.
- C19 · La règle entre au corpus : fiche `docs/systems/runequest/rules/combat-spirituel.md`
  relue contre les p. 365-371, pages citées — essai (format du corpus) et **l'Oracle à l'écran
  par David**.

### Hors champ (cette fois)

- **La possession elle-même** (dominante ou secrète, exorcisme p. 358) : annoncée, pas jouée.
- **Prendre un sort** à l'esprit vaincu : annoncé, pas écrit sur la fiche.
- **Les esprits liés**, matrices, cristaux et **Enchantement de lien** (p. 249, 366).
- **Voyage spirituel**, le monde des Esprits, le sort **Désincarnation** (p. 326) et la
  négociation (p. 365).
- **Un bestiaire d'esprits** (chapitre « Les esprits » du *Bestiaire de Glorantha*, DCRQK03).
- **Les armes enchantées et les sorts contre l'esprit** (p. 369-370) : attaque ordinaire, PM
  de l'esprit retirés à la main sur sa carte (Q2).
- **Le test d'INT×5** pour changer de cible physique (p. 366) : dit sur la ligne, pas imposé.
- **La tablette du joueur** : rien de neuf ; il voit ses PM baisser sur sa fiche (Q5).
- **Annuler une résolution** : on corrige les PM sur la fiche et on « Soigne » la zone, comme
  aujourd'hui.

### Ce que David garde

- Les **PM** perdus ou repris sont sur la **fiche** : ils suivent la campagne, la sauvegarde
  automatique et l'export `.gmos`, comme le paiement d'un sort.
- Les **paires engagées**, le statut chamanique et l'armure spirituelle du combat en cours
  vivent sur le plateau, réservés au meneur, comme les rangs d'action : ils survivent au
  redémarrage et se vident à « Clore ».
- Un **esprit** entré au plateau vit avec le plateau (`gmos-combat-storage`) selon Q1.

## Décisions

- 04/12 — David, Q1 : « Bouton du panneau » → « Faire paraître un esprit » dans le panneau
  (nom, POU, CHA, compétence ; PM = POU), un combattant du plateau sans PV ni zones. Pas de
  PNJ ni d'adversaire de l'atelier pour un esprit dans ce lot.
- 04/12 — David, Q2 : « Cœur + critiques + armure » → la table des échecs critiques p. 370
  (effets chiffrés appliqués, les autres dits) et l'armure spirituelle saisie sont dans le
  lot ; les armes enchantées et les sorts contre l'esprit n'y sont pas.
- 04/12 — David, Q5 : « Non, meneur seul » → aucun écran tablette ; le joueur voit ses PM sur
  sa fiche.
- 04/12 — David, Q3 : « La formule deux fois » → une critique lance la formule entière deux
  fois et additionne, armure spirituelle traversée ; elle lance donc deux fois plus de D6.
- 04/12 — David, Q4 : « ok pour Q4 » → l'armure physique de la zone est **ignorée** sur les PV
  perdus d'une spéciale ou d'une critique (chemin `sansArmure` des coups critiques), le plafond
  du membre gardé. Le livre n'en dit rien.
- 04/12 — David, Q6 : « ok pour […] Q6 » → un esprit à **1D3** ne lance aucun D6 : sa spéciale
  ne coûte **aucun PV**, et la ligne le dit.
- 04/12 — **Lectures faites en T2, validées par David le même jour** (« ok pour L1 à L3 » ; le
  livre ne tranche pas) :
  - L1 · un échec critique renvoie à la table p. 370 **quelle que soit l'issue**, et pas
    seulement quand il y a deux perdants : le paragraphe de la table dit « quand un échec
    critique survient au cours d'un combat spirituel » ;
  - L2 · les dégâts **saisis** sur la fiche sont la base de la feuille : le +1 ou le +3 du
    statut chamanique s'y **ajoute** (sinon un chaman qui aurait saisi 1D6+6 compterait +3 deux
    fois ; la ligne de détail montre l'addition) ;
  - L3 · un chaman qui retombe sur 96-98 en relançant relance encore, **trois niveaux au plus**.
  - La ligne 76-79 (compétence divisée par deux pendant deux rounds) est codée comme effet
    `competence-moitie` ; l'appliquer dans le panneau se décide en T6.
- 04/12 — **Lectures faites en T6, validées par David le même jour** (« ok pour L4 à L6 » ; le livre ne tranche pas) :
  - L4 · l'échec 76-79 est **appliqué** : la compétence est réduite de moitié (arrondie au-dessus)
    aux deux rounds qui suivent l'échec, et la colonne l'affiche en ocre ;
  - L5 · le 1D3 PV de l'échec 80-89 ignore lui aussi l'armure physique, comme les PV d'une
    spéciale (Q4) : ce sont des énergies spirituelles, pas un coup ; un esprit n'en perd aucun ;
  - L6 · « Danse spirituelle » et « Désengagement annoncé » valent pour **la cible**, celle qui veut
    sortir. Un esprit qui veut partir : « Fermer la paire ». Sans retraite imposée, car c'est la
    meneuse qui le décide ; une Danse réussie ou un désengagement gagné, eux, l'imposent (p. 370).
- 04/12 — David : « je ne vois pas le combat spirituel dans les modules de jeu », puis
  « laisse-le dans Combat-OS, j'ai réimporté le pilote ». Le combat spirituel reste une
  mécanique du pilote (`combat.combatSpirituel`) dans **Combat-OS**, et **pas** un module du
  catalogue « Modules du jeu » (`modulesDuJeu/catalogue.ts`, manifestes). La liste d'idées du
  matin disait « modules » dans les deux sens : un module du jeu RuneQuest serait un chantier
  à part, à spécifier comme tel.

## Le comment

### Fichiers et réutilisation

| Fichier | Ce qui change |
| :--- | :--- |
| `src/types/drivers.ts` | `combat.combatSpirituel?: { mecanique: 'runequest'; competence; pou; cha; pm; pmMax?; degats?; danse? }`, les **champs** de la fiche, comme `rangsDAction` |
| `src/modules/forge/rules/controlesDuPilote.ts` | contrôle du bloc : mécanique connue, champs déclarés présents sur la fiche (modèle de `coupsLocalises`, l. 2136) |
| `outils/runequest/finir_runequest.py` | pilote **2.4.0** : le bloc pointe `combat_spirituel`, `pou`, `cha`, `points_de_magie`, `pm_max`, `degats_spirituels`, `danse_spirituelle` ; même identifiant, même fiche (320 champs, rien à ressaisir) → `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver` |
| `src/modules/dice/systemes/combatSpirituelDeRuneQuest.ts` (neuf) | la règle, pure, `de` injecté : issue par `issueDeLOpposition` et `degreAdverse` (`runequest.ts`) ; formule par `degatsDeCombatSpirituel` (`derivesDeRuneQuest.ts`) + statut chamanique, ou `degats_spirituels` de la fiche s'il est saisi ; lecture par `lireLesDegats` (`degatsDeRuneQuest.ts`) ; spéciale ×2, critique deux tirages ; armure ; D6 lancés → PV ; table p. 370 ; textes de 0 PM |
| `src/modules/combat/useCombatSpirituelStore.ts` (neuf) | les paires, le statut chamanique, l'armure spirituelle, `resoluAuRound`, le désengagement annoncé ; `clore` ; persistant, `stockageLocalDuMJ()` — modèle de `useRangsDActionStore` |
| `src/modules/combat/types.ts` | `Combatant.desincarne?: true` : l'esprit, sans PV ni zones |
| `src/modules/combat/components/PanneauDuCombatSpirituel.tsx` (neuf) | le panneau ; monté dans `CombatControls.tsx` **sous** le panneau des rangs d'action (l. 378), si le pilote déclare `combat.combatSpirituel` |
| `src/modules/combat/components/CombatCard.tsx` | `CoupsLocalisesDuCombattant` et la jauge de PV **pas montés** pour un désincarné (`zonesDuCombattant` rend sept zones à 0/0 sans valeur, l. 45-55) |
| `src/modules/combat/components/PanneauDesRangsDAction.tsx` | un désincarné : « Combat spirituel — RA 12 », pas de déclaration d'arme |
| `docs/systems/runequest/rules/combat-spirituel.md` (neuf) | fiche du corpus, relue, pages citées |
| `e2e/capturesDesJeux.spec.ts` | capture `jeu-runequest-combat-spirituel` |
| `documentation/User Guides/54-Jeu-RuneQuest.md`, synthèse des pilotes, registre | la section « Le combat spirituel », RQ-A7, § 315 |

Écrire sur les fiches : **les PM** par `ecrireLaFicheDuCombattant` (`combat/ficheDesCombattants.ts`,
la porte unique : PJ, PNJ, combattant autonome) ; **les PV** par `porterUnCoupLocalise`
(`combat/coupsLocalises.ts`) avec `sansArmure` selon Q4. Journal : `useJournalStore.addEvent`,
type `COMBAT`. Dés : `DiceEngine.roll(faces)`, injecté dans la règle pour les essais.

### Données : qui lit, qui écrit

- **PM de la fiche** (`points_de_magie`) — écrivains déjà présents : le bloc Magie au jet
  (`RuneQuestAuJet.tsx`, paiement et annulation), la carte « Magie et progression » (repos,
  jour saint), l'éditeur de fiche, la tablette du joueur (`remoteEcrireLeGroupe`). Le panneau
  **n'en ajoute pas un de plus** : il passe par `ecrireLaFicheDuCombattant`, et **relit** la
  valeur juste avant d'écrire (`valeursDuCombattant`), jamais une copie gardée depuis
  l'ouverture du panneau.
- **PV et zones** — un seul chemin, `porterUnCoupLocalise` → `handleApplyImpact` (PJ, PNJ) ou
  plateau (autonome).
- **`useCombatSpirituelStore`** — un seul écrivain, le panneau ; lecteurs : le panneau, la
  carte (badge « engagé »), les rangs d'action (désincarnés). « Clore » le vide ; un
  combattant retiré du plateau ferme ses paires (lu au rendu, comme les rangs d'action).
- **L'esprit** — `useCombatStore.addCombatant`, `sheetData` aux champs du pilote : la même
  fiche se lit et s'écrit comme celle d'un adversaire autonome.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : magasin neuf en `stockageLocalDuMJ()` ; ajouté à
  `persistanceEntreFenetres.test.ts`.
- [x] Chemin de données : rien dans `electron/`, aucun `app.getPath`.
- [x] Tablettes : aucun écran tablette (Q5).
- [x] Deux ports : rien de réseau.
- [x] Textes : français écrit dans le composant, comme les autres panneaux RuneQuest ; la
  seule clé i18n réutilisée, `modules:session.events.impact_title`, existe déjà.
- [x] Deux régimes : classes `text-ui-10` / `text-ui-11` des panneaux voisins ; essai à
  l'écran (C14).
- [x] Échap et surcouches : panneau en ligne, aucune surcouche.
- [x] Pertes : les PM écrits sont dans la campagne ; pas d'annulation (hors champ, dit).

### Écran : prompt Stitch

Nouvelle section de Combat-OS → **Stitch d'abord** (consigne du 02/11), dans
`stitch/runequest-combat-spirituel/`, comme `stitch/runequest-rangs/`. Captures Playwright de
départ : la colonne de Combat-OS avec le panneau des rangs d'action, et une carte de combattant
avec ses coups localisés. Prompt, écrit depuis le code :

> Panneau « Combat spirituel » de la colonne de contrôle de Combat-OS (application de meneur de
> jeu, thème RuneQuest : papier calcaire clair, encre charbon, titres cinabre, cadre
> vert-de-gris ; même grammaire que le panneau « Rangs d'action » joint). En tête : bouton
> « Faire paraître un esprit » qui déplie une ligne de saisie (nom, POU, CHA, compétence avec
> suggestion « POU×5 »). Puis une carte par paire engagée : à gauche l'esprit, à droite sa
> cible ; pour chacun, Combat spirituel %, PM actuels/maximum en jauge, dégâts (« 1D6+3 »),
> statut (aucun / assistant chaman / chaman), armure spirituelle. Sous la paire : deux D100
> (lancés, ou saisis pour le joueur), bouton « Résoudre au RA 12 », la ligne d'issue (niveaux,
> gagnant, dégâts, PM retirés, PV et zone), un état « déjà résolu ce round ». Actions :
> « Se désengager — Danse spirituelle », « Désengagement annoncé », « Fermer la paire ». Une
> ligne rouge pour 0 PM. En bas : « Clore le combat spirituel ». Dense, lisible à 1440×900.

### Essais

- `npx vitest run --maxWorkers=4 src/modules/dice/systemes/combatSpirituelDeRuneQuest.test.ts
  src/modules/combat/useCombatSpirituelStore.test.ts
  src/modules/combat/components/PanneauDuCombatSpirituel.test.tsx
  src/modules/combat/persistanceEntreFenetres.test.ts
  src/modules/combat/components/PanneauDesRangsDAction.test.tsx
  src/modules/forge/rules/controlesDuPilote.runequest.test.ts`, **depuis PowerShell en `C:\`** (mémoire :
  lettre de lecteur).
- `npx tsc -b`.
- `npm run build` puis l'e2e de capture (`GMOS_PILOTES_DES_JEUX` + `--grep runequest`).

## Tâches

- [x] T1 · Pilote 2.4.0 : type `combat.combatSpirituel`, contrôle de la Forge, générateur
      `finir_runequest.py`, export dans `Export Dirvers/corriges/` — couvre C13 · essai :
      `controlesDuPilote.runequest.test.ts` (nouveau cas) et contrôle du pilote exporté 0/0 · touche src/ ⛔
      **Fait le 04/12** (GM-OS fermé, dit par David). Entrée : le dernier export de David
      (`Runequest_driver_gmos_1794393408870`, 21/11), pour garder sa bannière et son identité
      visuelle ; écart avec le 2.3.0 livré : le bloc, la version, ces deux ajouts — rien d'autre.
      Vérifié : `npx vitest run --maxWorkers=4 src/modules/forge/rules/controlesDuPilote.runequest.test.ts
      src/modules/forge/rules/controlesDuPilote.test.ts` → 155/155 ;
      `npx vitest run --maxWorkers=4 --config outils/runequest/vitest.config.mts` (config posée ce
      jour : l'essai n'avait pas la sienne) → 21 passent, 1 sauté (le bloc, absent du 2.3.0), la
      Forge **0 constat** sur le 2.4.0 ; `npx tsc -b` → 0.
- [x] T2 · La règle pure `combatSpirituelDeRuneQuest.ts` — couvre C1, C2, C3, C4, C6 (calcul),
      C7, C8 (tirage), C9 (textes) · essai : `combatSpirituelDeRuneQuest.test.ts` — les deux
      exemples de Vishi Dunn (p. 368-369), table p. 370 bornes 15/16, 79/80, 90, 95/96, 98/99 ·
      touche src/ ⛔ · après Q6
      **Fait le 04/12** : `src/modules/dice/systemes/combatSpirituelDeRuneQuest.ts` —
      `formuleDuCombatSpirituel`, `roundDeCombatSpirituel`, `degatsSpirituels`, `pmApres`,
      `aZeroPointDeMagie`, `echecCritiqueSpirituel` (table p. 370 recopiée de l'image),
      `lancerLEffet` ; réutilise `issueDeLOpposition`, `echelleDeRuneQuest`,
      `degatsDeCombatSpirituel`, `lireLesDegats`. Vérifié : `npx vitest run --maxWorkers=4
      src/modules/dice/systemes/combatSpirituelDeRuneQuest.test.ts runequest.test.ts
      derivesDeRuneQuest.test.ts degatsDeRuneQuest.test.ts` → 109/109 (22 neufs, dont les deux
      exemples de Vishi Dunn et l'opposition au-delà de 100 %) ; `npx tsc -b` → 0. Mon premier
      essai de l'excédent attendait à tort une victoire : à 100 % contre 30 %, un 50 et un 08 sont
      deux réussites, donc une égalité ; l'essai a été corrigé, pas la règle.
- [x] T3 · Le magasin `useCombatSpirituelStore.ts` — couvre C12, C18 · essai : test du magasin,
      cas ajouté à `persistanceEntreFenetres.test.ts` · touche src/ ⛔
      **Fait le 04/12** : paires (attaquant, cible, `resolueAuRound`,
      désengagement annoncé), statut chamanique et armure spirituelle par combattant, `retraites`
      (un esprit retiré ne réengage pas le même round, p. 370) ; `peutSeResoudre`,
      `pairesAuPlateau` ; clé `gmos-combat-spirituel` en `stockageLocalDuMJ()`, aucune copie des
      PM. Vérifié : `npx vitest run --maxWorkers=4 src/modules/combat/useCombatSpirituelStore.test.ts
      src/modules/combat/persistanceEntreFenetres.test.ts src/utils/ecritureReserveeAuMJ.test.ts`
      → 23/23 (le MJ écrit sur le disque, puis le hub et le projecteur n'y changent rien) ;
      `npx tsc -b` → 0.
      - **Repris le 04/12** : Le push du 04/12 a été refusé : deux gardes de la suite complète accrochaient ce magasin, et je ne les avais pas lancées. `nomsSansEcrivainNiLecteur` refusait `ouverteAuRound`, écrit et jamais lu (supprimé), ainsi que `resolueAuRound` et `retraites`, lus seulement par le magasin (tolérés avec leur raison). `registreComplet` exigeait de classer le magasin pour la purge : déclaré hors périmètre, car c'est l'état du plateau, sans clé de campagne. Corrigé le 04/12 (GM-OS fermé, dit par David). Vérifié : les deux gardes, `src/services/purge` et `src/modules/combat` → 133 fichiers, 1 051/1 051 ; `tsc -b` 0 ; eslint 0.
- [x] T4 · L'esprit au plateau : `Combatant.desincarne`, fabrication (PM = POU, dégâts de la
      table), carte sans jauge de PV ni coups localisés, RA 12 dans les rangs d'action — couvre
      C16, C17 · essai : test de la fabrication, `PanneauDesRangsDAction.test.tsx`, test de la
      carte · touche src/ ⛔
      **Fait le 04/12** : `combat/logic/espritDeRuneQuest.ts` (`fabriquerUnEsprit`,
      `competenceSuggeree` = POU × 5 des éditions précédentes, `ESPRIT_ORDINAIRE` POU 3D6+6 /
      CHA 3D6 de la p. 365) ; `Combatant.desincarne` (`types.ts`) ; `CombatCard.tsx` : une ligne
      « Esprit désincarné » à la place de la console de santé, pas de coups localisés, les jauges
      sans valeur masquées (comme une créature du livre) — la jauge des PM reste ;
      `PanneauDesRangsDAction.tsx` : état `esprit`, RA 12, aucune déclaration d'arme. **Aucun
      changement de `addCombatant`** : l'essai montre que le plateau n'invente pas de santé à
      l'esprit, et un **témoin** (un broo à `pv_max` 12 reçoit ses 12 PV) prouve que le pilote est
      bien lu. Vérifié : `npx vitest run --maxWorkers=4 src/modules/combat` → 128 fichiers,
      954/954 (dont `espritDeRuneQuest.test.ts` 6, `espritSurLaCarte.test.tsx` 2 avec un témoin
      broo, un cas neuf aux rangs d'action) ; `npx tsc -b` → 0.
- [x] T5 · Stitch : captures Playwright de départ, prompt ci-dessus, dessin choisi par David —
      couvre C14 (dessin) · rien dans src/ · **à choisir par David**
      **Fait le 04/12 : David retient la version colorée** (« ok pour la version colorée »). Captures de départ :
      `jeu-runequest-rangs-d-action.jpg` et `jeu-runequest-coups-localises.jpg` (19/11), et la
      vignette `stitch/runequest-rangs/`. Le projet RQ-A3/A4 (18 écrans) a dépassé le délai sans
      rien produire ; un projet neuf « GM-OS RuneQuest — combat spirituel (§ 315) »
      (`projects/16498756317383719309`) a livré l'écran **en vignette seulement** (pas encore
      dans `list_screens`, donc pas de `code.html`) →
      `stitch/runequest-combat-spirituel/vignette-stitch.png`. Le prompt envoyé reprend celui
      ci-dessus, avec la colonne à 260 px et les couleurs du dessin des rangs (#ebe3d8, #3a2e24,
      #8b1e2b, #8a7f5a, Cinzel et EB Garamond). Écarts relevés, à corriger au codage (T6) :
      les deux D100 n'ont pas de nom (seule la colonne dit à qui ils sont) ; « Désengagement
      annoncé » est dessiné en lien alors que c'est un état, il faut une case ou une pastille ;
      le statut chamanique ne sert que du côté de la cible incarnée, on ne le montre pas pour
      l'esprit.
      **Version colorée, 04/12, à la demande de David** (« colore plus l'interface avec le thème de
      Runequest ») → `stitch/runequest-combat-spirituel/vignette-stitch-coloree.png` (projet neuf
      `10306442193125481353`). Elle prend ses couleurs dans les jetons du thème de jeu
      `docs/systems/runequest/theme/theme.css`, chaque couleur portant un sens :
      - bandeau vert-de-gris `--rpg-frame-bg` #243f37, texte crème et sceau solaire bronze #dfc18a ;
      - lapis #244d96 pour l'esprit et les jauges de PM ;
      - jade #276347 pour l'incarné et le gagnant ;
      - ocre #7c6310 pour « Désengagement annoncé » et « déjà résolu ce round » ;
      - mûre #a02d65 pour 0 PM ;
      - cinabre #8d2029 pour les actions ;
      - frise de méandres sur la carte de la paire.

      Les trois écarts de la première version y sont corrigés. Deux restent à reprendre au codage :
      - écrire « Armure spir. » et non « Armure », pour ne pas la confondre avec l'armure physique ;
      - mettre la ligne 0 PM en mûre plein, pas en rose pâle, pour que le texte crème se lise.

      Au codage, on prend les variables `--rpg-*` du thème, jamais de couleurs en dur : le panneau
      suivra le thème actif.
      Une seconde génération dans le projet `16498756317383719309` n'a pas été récupérable : l'outil
      ne montre que le premier écran d'un projet. Il faut un projet neuf par dessin.
- [x] T6 · Le panneau `PanneauDuCombatSpirituel.tsx` monté dans `CombatControls` : engager,
      résoudre (D100 lancé ou saisi), PM par la porte unique, PV par les coups localisés,
      journal, 0 PM, désengagement, échecs critiques appliqués, armure, statut, clore — couvre
      C5, C6, C8, C9, C10, C11 · essai : `PanneauDuCombatSpirituel.test.tsx` (PJ, PNJ, autonome ;
      deux esprits contre un PJ) · touche src/ ⛔ · après T5 et Q4
      **Fait le 04/12** (GM-OS fermé, dit par David).
      - `combat/combatSpirituel.ts` (neuf) : `lireLaCote`, `resoudreLaPaire`, `danseSpirituelle`,
        `faireParaitreUnEsprit`. La seule porte du panneau. Elle relit les fiches à l'instant,
        écrit les PM par `ecrireLaFicheDuCombattant` et les PV par `porterUnCoupLocalise(…,
        sansArmure)` sur une zone tirée au D20, ferme ou marque la paire, et consigne au
        journal ; un 0 PM fait aussi un toast.
      - `PanneauDuCombatSpirituel.tsx` (neuf), monté sous le bloc d'initiative de
        `CombatControls.tsx` si le pilote déclare `combat.combatSpirituel` :
        - « Faire paraître un esprit » (avec « Esprit ordinaire » 3D6+6 / 3D6 et « Contre ») ;
        - « Engager » ;
        - une carte par paire : colonnes esprit et incarné, D100 nommés à saisir ou à lancer
          (vide = lancé à la résolution, « 00 » = 100), « Résoudre au RA 12 », ligne d'issue,
          bandeau 0 PM, case « Désengagement annoncé », « Danse spirituelle », « Fermer la paire » ;
        - les paires défaites restent affichées jusqu'à « Compris » ;
        - « Clore le combat spirituel ».
      - Couleurs du thème actif seulement : `--app-frame-*` pour le bandeau ; `accent`,
        `etat-info`, `etat-succes`, `etat-alerte` et `etat-danger` ; `Jauge`, `Etiquette` et
        `Separateur` du socle. Les deux retouches du dessin sont faites : « Arm. spir. » et le
        bandeau mûre plein.
      - Magasin : `moities` et `marquerLaMoitie` (échec 76-79).
      Vérifié :
      - `npx vitest run --maxWorkers=4 src/modules/combat src/modules/dice/systemes
        src/modules/forge/rules/controlesDuPilote.runequest.test.ts
        src/utils/ecritureReserveeAuMJ.test.ts` → 191 fichiers, 1 899/1 899, dont
        `PanneauDuCombatSpirituel.test.tsx` 12 (un dé lancé en trop fait échouer l'essai) et un
        cas neuf au magasin ;
      - `npx tsc -b` → 0 ; eslint → 0.
- [x] T7 · Fiche de corpus `combat-spirituel.md`, relue, pages citées — couvre C19 · essai :
      format du corpus (`relu: true`, gabarit v3) · rien dans src/
      - **Fait le 04/12** : `docs/systems/runequest/rules/combat-spirituel.md`, `genere_par:
        claude-code`, `hors_canevas: true`, sans empreinte (comme la fiche écrite à la main de
        Cthulhu Hack). Livre et errata relus p. 365-371, les deux tables rendues en image. L'errata
        ne touche pas ces pages, mais la p. 368 reprend la formule corrigée des tests en opposition
        (« meilleur résultat » → meilleur niveau, p. 142 et 144) : la fiche dit l'errata.
      - Les lectures de David (Q3, Q4, Q6, L1 à L6) sont en « Cas limites », annoncées comme
        telles (« Le livre ne tranche pas ces points ») ; la section « Règle » ne garde que le livre.
      - Le sujet « Combat spirituel » n'est dans aucun groupe de la Forge : aucun poids sur son
        invite. Corpus RuneQuest relu 18/18.
      - Vérifié : `npx vitest run --maxWorkers=4 src/modules/forge/rules/corpusDerivable.test.ts
        src/modules/ai/lacunes/ficheQuiRepond.test.ts
        src/modules/forge/campagne/reprendreLAtelier.test.ts
        src/modules/forge/rules/empreinteDeLaFiche.test.ts` → 4 fichiers, 221/221.
- [x] T8 · Capture `jeu-runequest-combat-spirituel`, manuel 54, synthèse des pilotes (RQ-A7),
      registre — couvre C14 (capture) · essai : e2e de capture après `npm run build` ·
      touche e2e/
      - **Fait le 04/12** : scène ajoutée à la fin de `scenesDeRuneQuest`
        (`e2e/capturesDesJeux.spec.ts`), qui saute si le pilote n'a pas le bloc. Une Ombre du
        tumulus (POU 20, CHA 12, 50 %) paraît contre Vasana (75 %, 1D6+3) ; 64 contre 12 :
        Vasana l'emporte d'une spéciale, l'ombre perd deux fois 1D6+3 PM sur ses 20 (le dé est lancé : 4 au premier passage, 6 au second), sans bandeau 0 PM.
      - La scène de la fiche HTML attendait 15 s un moteur de 53 Mo : délai porté à 60 s, comme
        Pendragon (échec constaté au premier passage, avant la scène neuve).
      - Lancé avec le seul pilote 2.4.0 (`GMOS_PILOTES_DES_JEUX`) et une sortie dans le
        scratchpad (`GMOS_SORTIE_CAPTURES_JEUX`), après `npm run build` : 1/1 en 46 s. Seule
        `jeu-runequest-combat-spirituel.jpg` est copiée dans `documentation/User Guides/captures/` ;
        les autres captures RuneQuest ne sont pas réécrites.
      - Manuel 54 (en-tête 2.4.0, § « Le combat spirituel », reste à la table), manuel 53 (ligne
        RuneQuest, ligne `combatSpirituel`), synthèse des pilotes (RQ-A7, 🟢 15).
      - **Constaté puis corrigé le 04/12** (GM-OS fermé, dit par David) : le panneau vit dans la colonne de Combat-OS, **~215 px** (comme les rangs d'action) ; le titre de la paire et les noms se coupaient (« Ombre du tum… ») et l'étiquette « résolu ce round » passait sur trois lignes. Les noms et le titre passent désormais à la ligne, l'étiquette tient sur la sienne, et les deux listes d'« Engager » s'empilent (« contre »). Vérifié : `src/modules/combat` 129 fichiers, 967/967 ; `tsc -b` 0 ; eslint 0 ; capture refaite, 1/1.
- [x] T9 · Réimporter le pilote 2.4.0 avec **Remplacer** et jouer un esprit contre Vasana —
      couvre C14, C15, C19 (Oracle) · **à essayer par David**
      - **04/12 : pilote 2.4.0 réimporté par David** (« j'ai réimporté le pilote »). Reste à
        jouer un esprit contre Vasana dans Combat-OS, sous le bloc d'initiative, et à
        interroger l'Oracle sur le combat spirituel.
      - **Fait par David le 04/12** : « T9 est fait ». C14, C15 et C19 vérifiés à l'écran.

## Analyse

- 04/12 — relecture croisée :
  1. Chaque critère a sa tâche et son essai : C1-C4, C7 → T2 ; C5, C10, C11 → T6 ; C6, C8,
     C9 → T2 (calcul) et T6 (application) ; C12, C18 → T3 ; C13 → T1 ; C14 → T5, T8, T9 ;
     C15 → T9 ; C16, C17 → T4 ; C19 → T7, T9.
  2. Aucune tâche sans critère.
  3. Aucune contradiction trouvée : pas de branche ni de commit prévu ; Stitch avant l'écran ;
     pilote livré dans `corriges/` ; manuel et synthèse dans la même livraison ; les décisions
     de RQ-A3 (durabilité et échecs critiques **des armes** annoncés, non écrits) ne
     concernent pas la table du combat spirituel, que David a voulue appliquée (Q2).
  4. Plus aucune question de périmètre ouverte ; deux questions de **détail** restent, Q4
     (avant T6) et Q6 (avant T2).
  5. `git status` : aucun des fichiers du plan n'a de modification en cours (vérifié le 04/12 :
     `types.ts`, `CombatControls.tsx`, `controlesDuPilote.ts`, `capturesDesJeux.spec.ts`,
     `54-Jeu-RuneQuest.md`, la synthèse, le registre, `outils/runequest/`). Les pilotes
     modifiés de `Export Dirvers/` ne sont pas ceux du plan (le plan écrit dans `corriges/`).
- **Écart trouvé et corrigé dans le plan** : sans valeurs, `zonesDuCombattant` rend sept zones
  à 0/0 ; une carte d'esprit aurait montré des coups localisés vides. T4 ne monte pas ce
  panneau pour un désincarné.
