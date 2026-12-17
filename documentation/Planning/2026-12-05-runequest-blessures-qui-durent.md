---
title: "RuneQuest — les blessures qui durent — spécification, 05/12/2026"
date: 2026-12-05
type: chantier
jeux: ["RuneQuest"]
modules: []
---
# RuneQuest — les blessures qui durent — spécification, 05/12/2026

> Demande de David (05/12) : « On continue les modules Runequest ? », puis, parmi quatre
> propositions, « Blessures qui durent ».
> État : **clos** — Q1 à Q5 tranchées et lectures L1 à L6 validées par David le 05/12 ; T1 à T7
> faits le 05/12 (dessins Stitch choisis par David) ; T8 essayé par David le 05/12 (« T8 est fait,
> commit et pousse ») — registre § 317.

Livre de base français (7e éd., DCRQK02), PDF = imprimée + 1, relu le 05/12 :
- p. 137 : un round de mêlée dure environ 12 secondes ; un tour complet dure 5 minutes, soit
  **25 rounds de mêlée** ;
- p. 146-147 : total à 1 ou 2 PV, inconscient ; à 0 ou moins, mort **à la fin du round** sauf
  soin ;
- p. 147-148 : les effets par zone, au-delà des PV, du double et du triple ;
- p. 149 : Premiers soins (un round pour arrêter une hémorragie, une fois par blessure).

## Ce qui existe

- Les **coups localisés** (§ 187, RQ-A3) retirent les dégâts de la zone et du total, et
  **disent** l'effet du livre (`coupsDeRuneQuest.ts`, `EFFETS_HORS_D_USAGE`). Rien ne s'applique
  ensuite : ni décompte, ni PV perdu au round, ni malus au sol. La synthèse des pilotes le range
  en « Après ces lots : organiser les effets temporisés de blessures ».
- Les dégâts de chaque zone sont **sur la fiche** (`degats_<zone>`) : l'état d'une zone (touchée,
  hors d'usage, au double) se relit à tout moment.
- Combat-OS décompte des **statuts à durée** (`processStatusDurations`), mais seulement par le
  tour suivant générique. En RuneQuest, « Round suivant » des rangs d'action
  (`useRangsDActionStore.roundSuivant`) avance le round **sans** les décompter.

## Le quoi

### Parcours

1. **L'hémorragie** (séance). Un soldat lunar lacère Vishi à la poitrine pour 6, ses 6 PV de
   zone. La carte de Vishi montre « Hémorragie — poitrine : meurt dans 50 rounds » et « Ne peut ni
   agir ni se soigner ». À chaque round, le décompte baisse. Nathem réussit Premiers soins : le
   meneur clique **Hémorragie arrêtée** sur la carte ; le décompte disparaît, le journal le dit.
   Sans soin, au bout des 50 rounds, un bandeau sur la carte annonce « meurt d'hémorragie
   (p. 148) » avec un bouton **Mort** : le meneur confirme (Q2).
2. **Au double** (p. 148). Harmast prend 9 à la tête (4 PV) : inconscient, il perd **1 PV au
   total à chaque round**, écrit sur sa fiche, jusqu'aux Premiers soins ou à un soin magique.
3. **Au sol** (p. 147). Une jambe hors d'usage : le combattant tombe. Au jet de son attaque, ses
   chances sont **divisées par deux** ; qui l'attaque gagne **+40 %** ; sa parade ne change pas.
4. **Le total** (p. 146-147). Total à 0 ou moins : au passage au round suivant, s'il n'est pas
   remonté au-dessus de 0, le même bandeau annonce la mort ; le meneur confirme (Q2).
6. **La fin du combat**. Le meneur ferme le combat alors que Vishi saigne encore : le journal
   écrit « Vishi — hémorragie de la poitrine en cours, 38 rounds restaient (p. 148) » ; la suite se
   joue à la table (Q4).
5. **Neutralisé** (p. 148). Un membre au double en un seul coup : neutralisé et en état de choc
   jusqu'aux soins ; au triple : hors combat. La carte le dit tant que dure l'état.

### Critères d'acceptation

- C1 · L'abdomen ou la poitrine hors d'usage posent une **hémorragie de 50 rounds** (10 minutes,
  p. 137 et 148) ; la tête hors d'usage, **25 rounds** (5 minutes, un tour complet). — essai
- C2 · Le décompte baisse **d'un par round**, que le round passe par « Round suivant » des rangs
  d'action ou par le tour suivant de Combat-OS ; revenir en arrière ne le fait pas baisser. — essai
- C3 · Tête, poitrine ou abdomen **au double** : 1 PV retiré au total à chaque round, sur la
  fiche, par la porte des dégâts ; une ligne au journal cite la p. 148. — essai
- C4 · **Hémorragie arrêtée** (Premiers soins réussis, soin magique) arrête le décompte et la perte
  de PV de cette zone ; le journal le dit. Un soin qui ramène la zone sous le seuil l'arrête aussi.
  — essai
- C5 · Délai écoulé, ou total à 0 ou moins à la fin du round : un bandeau **annonce** la mort sur
  la carte, avec un bouton **Mort** ; rien n'est posé sans le meneur (Q2). — essai
- C6 · **Au sol** (jambe ou abdomen hors d'usage) : au jet d'attaque du combattant, chances
  divisées par deux ; contre lui, +40 % ; la parade inchangée ; la composition du jet le dit.
  — essai
- C7 · **Incapacité** : inconscient, ne peut agir, neutralisé, hors combat se lisent sur la carte
  tant que l'état dure ; aux rangs d'action, le combattant « n'agit pas », avec la raison. — essai
- C8 · Rien n'est compté deux fois : un second coup à la même zone ne relance pas un second
  décompte ; une hémorragie arrêtée ne revient pas au round suivant. — essai
- C9 · Le décompte survit au redémarrage de GM-OS, comme le plateau. — essai
- C10 · Le dessin de la carte (décompte, états, bouton) est choisi par David sur Stitch avant le
  code. — à l'écran par David
- C12 · À la fermeture du combat, chaque hémorragie encore en cours s'écrit au journal (qui,
  quelle zone, les rounds qui restaient), puis le décompte se vide (Q4). — essai
- C11 · Un combat joué à la table, dont une hémorragie arrêtée et une perte de PV au double. —
  **à essayer par David**

### Hors champ

- La **guérison naturelle** (p. 149, à la semaine), les **membres amputés** et leur régénération
  (Soins 6 dans les dix minutes, p. 149), les **poisons et maladies** (p. 151 et suivantes).
- L'**arme fichée** et les **attaques divisées** (p. 202-204), la **durabilité** des armes et les
  **échecs critiques de mêlée** (p. 198-200) : un autre chantier, proposé le 05/12.
- La tablette du joueur : il voit ses PV sur sa fiche, rien de plus.

### Ce que David garde

- Les décomptes et les hémorragies arrêtées vivent avec le plateau de Combat-OS, déjà sauvegardé
  (C9). Les PV perdus s'écrivent sur la fiche du personnage, donc dans la campagne, l'export
  `.gmos` et la sauvegarde automatique.
- Une hémorragie en cours à la fermeture du combat **ne survit pas** au combat : elle s'écrit au
  journal (C12), et la blessure de la zone, elle, reste sur la fiche.

## Décisions

- 05/12 — David : « Blessures qui durent » (parmi : possession et exorcisme ; un module du jeu,
  la saison ; armes, casse et échecs).
- 05/12 — David, Q1 « Périmètre » : « Hémorragies, 1 PV par round, Au sol, appliqué au jet,
  États sur la carte » → les quatre effets entrent dans le lot ; le malus au sol (ancienne Q5)
  s'**applique** au jet.
- 05/12 — David, Q2 « La mort » : « Annonce, tu confirmes » → un bandeau et un bouton **Mort** ;
  GM-OS ne pose jamais la mort seul.
- 05/12 — David, Q3 « Soins » : « Bouton sur la carte » → **Hémorragie arrêtée** sur la carte du
  blessé ; un soin de zone qui la ramène sous le seuil l'arrête aussi. Pas de raccord au jet de
  Premiers soins.
- 05/12 — David, Q4 « Fin combat » : « Rappel au journal » → pas de bouton « +1 tour complet ».

**Lectures, validées par David le 05/12** (« ok pour L1 à L6 » ; le livre ne tranche pas) :

- 05/12 — validée par David (« ok pour L1 à L6 »). L1 · Tête, poitrine ou abdomen **au double** : la perte de 1 PV par round **et** le
  délai de la zone hors d'usage courent tous deux ; « Hémorragie arrêtée » arrête les deux pour
  cette zone. (La perte de PV tue d'ordinaire avant le délai.)
- 05/12 — validée par David (« ok pour L1 à L6 »). L2 · **Au sol, ÷ 2** : sur les chances **modifiées** (après situation, augmentation
  et ajustements), arrondies comme le reste du jet ; avant l'opposition au-delà de 100 %.
- 05/12 — validée par David (« ok pour L1 à L6 »). L3 · Une aptitude d'arme sert à l'attaque **et** à la parade : au sol, le jet est une
  **attaque par défaut** ; une case « Parade » retire le ÷ 2.
- 05/12 — validée par David (« ok pour L1 à L6 »). L4 · Le **+40 %** se lit sur la **cible** du combattant au plateau (celle de Combat-OS),
  avant le jet ; sans cible au plateau, rien.
- 05/12 — validée par David (« ok pour L1 à L6 »). L5 · **Au sol** tant qu'une jambe ou l'abdomen est hors d'usage (dégâts ≥ PV de la
  zone) ; un soin qui les ramène sous le seuil le relève.
- 05/12 — validée par David (« ok pour L1 à L6 »). L6 · **N'agit pas** aux rangs d'action : inconscient (total à 1 ou 2, tête hors
  d'usage, tête, poitrine ou abdomen au double), poitrine hors d'usage, membre au double ou au
  triple en un seul coup. Une jambe ou un bras hors d'usage agit encore (au sol, ou de l'autre
  bras).

## Le comment

### Fichiers et réutilisation

| Fichier | Ce qui change |
|---|---|
| `src/modules/combat/logic/blessuresDeRuneQuest.ts` (neuf) | la règle, pure : les états d'un combattant lus sur ses zones et son total (au sol, inconscient, ne peut agir, neutralisé, hors combat ; L5, L6) ; les délais (50 et 25 rounds, p. 137) ; la perte au double ; ce qu'un round qui passe doit faire (L1) ; la mort à annoncer (C5) |
| `src/modules/combat/logic/coupsDeRuneQuest.ts` | `coupLocaliseSelonLeJeu` rend aussi le coup (`atteinte`, zone) : ce qui ne se lit que **sur un seul coup** (membre au double, au triple) ne se relit pas ensuite sur la fiche |
| `src/modules/combat/useBlessuresDeRuneQuestStore.ts` (neuf) | par combattant : les hémorragies (zone, round de début, durée, arrêtée), les atteintes d'un seul coup, la mort annoncée ; le dernier round traité ; persistant, `stockageLocalDuMJ()` — modèle de `useCombatSpirituelStore` |
| `src/modules/combat/coupsLocalises.ts` et `src/modules/session/store/entitySlice.ts` (l. 1027, la porte des dégâts) | les deux portes d'un coup localisé notent la blessure au magasin (`noterLaBlessure`) ; un soin de zone sous le seuil arrête l'hémorragie (C4) |
| `src/modules/combat/hooks/useBlessuresQuiDurent.ts` (neuf), monté dans `src/App.tsx` comme `useSuiviSanteVoyageur` (`isMainPC && isAppReady`) | s'abonne au **numéro du round** (C2 : « Round suivant » des rangs d'action pose `round + 1` sans passer par `nextTurn`) ; pour chaque round franchi une seule fois : 1 PV au total par la porte des dégâts (C3), décomptes, annonce de mort ; à la fermeture du combat (plateau qui se vide), le rappel au journal (C12) |
| `src/modules/combat/components/BlessuresDuCombattant.tsx` (neuf), monté sous `CoupsLocalisesDuCombattant` dans la carte | les états, le décompte, **Hémorragie arrêtée**, le bandeau de mort et **Mort** (statut existant de Combat-OS) |
| `src/modules/combat/components/PanneauDesRangsDAction.tsx` | un combattant qui n'agit pas (L6) : « n'agit pas — raison », comme l'esprit au RA 12 |
| `src/modules/dice/systemes/runequest.ts`, `src/modules/dice/DescripteurDeJet.ts` (l. 1355), `src/modules/session/components/fields/RuneQuestAuJet.tsx` | au sol : ÷ 2 dans la composition (L2), case « Parade » (L3) ; +40 % en ajustement si la cible est au sol (L4) |
| `docs/systems/runequest/rules/sante-et-blessures.md`, manuels 53 et 54, `e2e/capturesDesJeux.spec.ts`, synthèse (RQ-A9) | comme au § 316 |

Aucun champ neuf dans le pilote : les zones (`combat.coupsLocalises`) et le total suffisent. Pas
de réimport.

### Données : qui lit, qui écrit

- **Dégâts des zones et total** (fiche) : écrits par la porte des dégâts seule (coups, soins, et
  désormais la perte de 1 PV par round) — pas d'écrivain neuf.
- **`useBlessuresDeRuneQuestStore`** (neuf, persisté, du meneur) : écrit par les deux portes
  (`noterLaBlessure`), le crochet du round et la carte (« Hémorragie arrêtée », « Mort ») ; lu par la
  carte, les rangs d'action et le jet. ⛔ Magasin persisté neuf : les deux gardes
  (`nomsSansEcrivainNiLecteur`, `src/services/purge`) dès T2.
- **Statut « Mort »** du combattant : écrit par le bouton, avec l'action existante de Combat-OS.
- **Le round** (`useCombatStore.round`) : lu seulement. Trois écrivains (`nextTurn`, les rangs
  d'action, Degenesis et le Voyageur dans leurs jeux) : le crochet ne dépend d'aucun.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : le crochet ne tourne que dans la fenêtre du meneur ; le magasin est
  `stockageLocalDuMJ`. Sinon le hub retirerait un second PV.
- [x] Redémarrage : le dernier round traité est gardé ; une relecture du plateau ne retire pas de
  PV (C9).
- [x] Chemin de données : rien dans `electron/`.
- [x] Tablettes : rien ne part vers le hub.
- [x] Deux ports : non concerné.
- [x] Textes : en français dans les composants de RuneQuest, comme les blocs voisins ; colonne de
  Combat-OS étroite → `break-words`.
- [x] Échap : aucune surcouche.

### Écran : prompt Stitch (T4)

Deux ajouts, un projet Stitch neuf chacun, captures Playwright de départ
(`jeu-runequest-coups-localises.jpg`, `jeu-runequest-rangs-d-action.jpg`, `jeu-runequest-preparation.jpg`) :
1. **La carte du combattant** : sous les coups localisés, les états (pastilles), le décompte de
   l'hémorragie par zone, **Hémorragie arrêtée**, le bandeau de mort et **Mort**.
2. **Le jet** : la ligne « Au sol » de la composition (÷ 2, case Parade) et le +40 % contre une
   cible au sol.

**Dessins du 05/12** (un projet neuf par dessin ; vignettes dans `Stitch/`, hors du dépôt) :
1. **La carte** (projet `6987592684985560626`), 912 px, couleurs du thème RuneQuest. Sous
   « Coups localisés », un bloc « Blessures qui durent » :
   - les pastilles d'état et leur raison (« Ne peut agir » en mûre, « Au sol » en ocre) ;
   - une ligne par hémorragie, avec sa jauge qui se vide, « meurt dans 38 rounds sans soin » et le
     bouton « Hémorragie arrêtée » ; une hémorragie arrêtée est estompée, sans bouton ;
   - le bandeau rouge sang « Mort annoncée — … » avec les boutons **Mort** et **Écarter**.

   → `Stitch/runequest-blessures-carte/vignette-stitch.png`.

   Écarts à ne pas reprendre : « ÉCUSSON » écrit en toutes lettres (c'est une icône), et
   « Jambe gauche 5/5 » alors qu'elle est hors d'usage (erreur du prompt).
2. **Le jet** (projet `5228982860571433764`), 763 px. Dans « Préparer », sous les champs :
   - la ligne ocre « AU SOL — Vasana est au sol — jambe gauche hors d'usage : ses chances sont
     divisées par deux (p. 147) », avec la case « Parade (pas de ÷ 2) » ;
   - la ligne bleue « CIBLE AU SOL — Le Broo est au sol : +40 % pour qui l'attaque (p. 147) » ;
   - la composition « Épée large 65 % ÷ 2 au sol = 33 % · + 40 cible au sol = 73 % · … ».

   → `Stitch/runequest-jet-au-sol/vignette-stitch.png`.

   Écart à ne pas reprendre : « Aptitude adverse » dessinée en liste ; c'est un champ numérique.
   L'arrondi de 32,5 suit celui du jet (33). **L'ordre de la composition dessinée est faux** (÷ 2
   puis +40) : L2, validée, divise les chances **modifiées**, +40 compris — (65 + 40) ÷ 2 = 53 %.
   Erreur du prompt ; le code suit L2 (T6).
- **Le bouton Écarter** du bandeau de mort n'était pas dans C5 : il est dessiné sur la vignette
  retenue. Sans lui, une annonce devenue fausse (un soin arrivé à temps) resterait jusqu'à la fin du
  combat. David a validé les deux vignettes le 05/12 (« ok pour les vignettes stitch ») : Écarter
  entre en T5.

### Essais

`npx vitest run --maxWorkers=4` (PowerShell, `C:\`) : `blessuresDeRuneQuest.test.ts`,
`coupsDeRuneQuest.test.ts`, `useBlessuresDeRuneQuestStore.test.ts`, `useBlessuresQuiDurent.test.ts`,
`BlessuresDuCombattant.test.tsx`, `runequest.test.ts`, l'essai du panneau de jet ; puis
`src/modules/combat`, `src/modules/dice`, `src/modules/session`, `src/stores/nomsSansEcrivainNiLecteur.test.ts`,
`src/services/purge` ; `npx tsc -b` ; eslint ; `npm run build` et la capture e2e de RuneQuest.

## Tâches

- [x] T1 · Règle pure — `blessuresDeRuneQuest.ts`, `coupsDeRuneQuest.ts` · couvre C1, C3, C5, C6,
      C7, C8 (règle) · essai : `blessuresDeRuneQuest.test.ts` (neuf, exemples du livre : Vishi,
      Harmast), `coupsDeRuneQuest.test.ts` · touche src/ ⛔
      *Fait le 05/12* : `blessuresDeRuneQuest.ts` (`blessureDuCoup`, `apresLeSoin`,
      `arreterLHemorragie`, `etatsDuCombattant`, `nAgitPas`, `estAuSol`, `auPassageDuRound`) ;
      `coupLocaliseSelonLeJeu` rend aussi le `coup` lu (pas pour un soin). Vérifié :
      `npx vitest run --maxWorkers=4` sur les deux essais (44 passés), puis `src/modules/combat` et
      `src/modules/session` (358 fichiers, 3 011 essais passés) ; `npx tsc -b` et eslint propres.
- [x] T2 · Le magasin et les deux portes — `useBlessuresDeRuneQuestStore.ts`, `coupsLocalises.ts`,
      `entitySlice.ts` · couvre C1, C4 (soin), C8, C9 · essai : test du magasin, des portes, les deux
      gardes · touche src/ ⛔
      *Fait le 05/12* : `useBlessuresDeRuneQuestStore.ts` (persisté `gmos-blessures-runequest`,
      `stockageLocalDuMJ` ; `noterLeCoup`, `noterLeSoin`, `arreterLHemorragie`, `clore` ; une atteinte
      par membre, la pire ; la tête, la poitrine ou l'abdomen au triple notent `mortAnnoncee`) ;
      `blessuresQuiDurent.ts` (`noterLaBlessure`, `cleDesBlessures`, `blessuresDe`), appelé par
      `handleApplyImpact` (dans `selonLeJeu`, `entitySlice.ts`) et par la branche du combattant
      autonome de `porterUnCoupLocalise`. Clé : la fiche (PJ, PNJ de la Galerie), sinon le combattant.
      **Choix d'exécution** : hors combat (plateau vide), un coup ne note rien, faute de round qui
      passe ; un soin arrête toujours. `mortAnnoncee` a été toléré par `nomsSansEcrivainNiLecteur`
      le temps de T2 ; le crochet de T3 le lit, la ligne est partie. Vérifié : `npx vitest run
      --maxWorkers=4` sur `useBlessuresDeRuneQuestStore.test.ts` (neuf), `coupsLocalises.test.ts`, les
      deux gardes (96 passés), puis `src/modules/combat` et `src/modules/session` (359 fichiers,
      3 027 essais) ; `npx tsc -b` et eslint propres.
- [x] T3 · Le round qui passe et la fermeture du combat — `useBlessuresQuiDurent.ts`, `App.tsx` ·
      couvre C2, C3, C5, C12 · essai : `useBlessuresQuiDurent.test.ts` (les deux chemins du round, le
      retour en arrière, le redémarrage) · touche src/ ⛔
      *Fait le 05/12* : `src/modules/combat/hooks/useBlessuresQuiDurent.ts` (`suivreLesBlessures`,
      monté dans `App.tsx` au poste du meneur) suit le numéro du round ; le magasin garde
      `dernierRoundTraite` (persisté) et `annoncerLaMort` (la première raison reste). Un retour en
      arrière ne traite rien et ne baisse pas le dernier round traité ; un round qui repart à 1 ou une
      autre scène le recalent. Par round franchi et par combattant non marqué « Mort » : annonce (total
      ≤ 0, hémorragie échue) avec une notification, puis 1 PV par zone vitale au double, par
      `perdreAuTotal` (`coupsLocalises.ts`, même porte que les coups ; le chemin du plateau est
      désormais partagé, `appliquerSurLePlateau`), et une ligne au journal (p. 148). Le plateau qui se
      vide sans être garé écrit les hémorragies en cours au journal et vide le magasin ; un plateau
      garé par `basculerVersLaScene` garde ses blessures. Vérifié : `useBlessuresQuiDurent.test.ts`
      (neuf, 13 essais ; sonde : traiter le round courant deux fois au lieu de chaque round une fois
      fait tomber 5 essais), le magasin, `coupsLocalises.test.ts`, les deux gardes ; `src/modules/combat`
      et `src/modules/session` (3 116 essais passés, la seule chute était la garde demandant de
      retirer la tolérance de `mortAnnoncee`, retirée) ; `npx tsc -b` et eslint propres.
- [x] T4 · Stitch : la carte et le jet ; David choisit — couvre C10 · à l'écran par David
- [x] T5 · La carte et les rangs d'action — `BlessuresDuCombattant.tsx`, `PanneauDesRangsDAction.tsx`
      · couvre C4, C5, C7 · essai : test du composant, test des rangs · touche src/ ⛔
      *Fait le 05/12* : `BlessuresDuCombattant.tsx` (neuf), monté dans `CombatCard.tsx` sous
      `CoupsLocalisesDuCombattant` : pastilles d'état et raisons, une ligne par hémorragie (jauge,
      « meurt dans N rounds sans soin », **Hémorragie arrêtée** au round en cours, avec sa ligne au
      journal), une hémorragie arrêtée estompée « arrêtée au round N », le bandeau **Mort annoncée**
      avec **Mort** (statut `dead` 💀 de la carte, consigné) et **Écarter**. Le round d'arrêt est
      gardé (`arreteeAuRound`, aussi pour un soin en combat). `PanneauDesRangsDAction.tsx` : l'état
      « n'agit pas » (L6) remplace la déclaration, sort de l'ordre du round (« — n'agit pas ») et
      s'écrit au journal de « Ordonner le round ». Aides partagées dans `blessuresQuiDurent.ts`
      (`etatsDesBlessures`, `totalDuCombattant`). Le crochet du round reconnaît le mort à son nom
      (`dead`/`mort`), plus à l'icône 💀 que « maudit » porte aussi (§ 1 bis). Vérifié :
      `BlessuresDuCombattant.test.tsx` (neuf, 8 essais) et `PanneauDesRangsDAction.test.tsx` (3 essais
      neufs) ; `src/modules/combat`, `src/modules/session` et les deux gardes, 3 128 essais ;
      `npx tsc -b` et eslint propres. **Pas encore vu à l'écran** : la capture vient en T7.
- [x] T6 · Le jet au sol — `runequest.ts`, `DescripteurDeJet.ts`, `RuneQuestAuJet.tsx` · couvre C6 ·
      essai : `runequest.test.ts`, test du panneau · touche src/ ⛔
      *Fait le 05/12* : `calculerRuneQuest` (`runequest.ts`) reçoit `auSol`, `cibleAuSol` et
      `parade` ; une aptitude d'arme de la feuille (`arme`, posé par `DescripteurDeJet.ts`) est une
      attaque sauf « Parade » : +40 contre une cible au sol, puis ÷ 2 au sol sur les chances
      modifiées, arrondies comme le jet, avant l'opposition au-delà de 100 %. `JetDuCombattant.tsx`
      lit au sol le lanceur et la cible de la carte (`raisonDEtreAuSol`, `blessuresQuiDurent.ts`) et
      les passe par `runequestDuCombattant` ; `RuneQuestAuJet.tsx` montre les lignes « Au sol »
      (avec la case « Parade (pas de ÷ 2) ») et « Cible au sol ». Vérifié : `runequest.test.ts`
      (7 essais neufs) et `JetDuCombattant.runequest.test.tsx` (3 neufs) ; `src/modules/combat`,
      `src/modules/session`, `src/modules/dice` et les deux gardes, 4 587 essais ; `npx tsc -b` et
      eslint propres. Le jet ouvert depuis une fiche hors de Combat-OS ne sait pas qui est au sol :
      rien n'y change.
- [x] T7 · Corpus, manuels 53 et 54, capture e2e, synthèse (RQ-A9), registre — passation · essai :
      `corpusDerivable.test.ts`, scène e2e
      *Fait le 05/12* : `sante-et-blessures.md` complété (combat au sol p. 147, délais en rounds
      p. 137, note de relecture, `empreinte` intacte) ; manuels 53 et 54 (« Les blessures qui
      durent ») ; scène RQ-A9 de `e2e/capturesDesJeux.spec.ts` — un broo touché de 4 à l'abdomen :
      au sol, 47 rounds au round 5, sa lance à 50 % ÷ 2 = 25 % ; Vasana, neutralisée par son bras
      au double, est soignée avant les rangs d'action. Captures `jeu-runequest-blessures`,
      `jeu-runequest-au-sol`, `jeu-runequest-coups-localises` (refaite, « Neutralisé ») ; synthèse
      RQ-A9 ; registre. Vérifié : `corpusDerivable.test.ts` 188/188, `npm run build`, capture e2e
      RuneQuest 1/1 (pilote 2.5.0), images relues. **Limite constatée** : le jet d'un personnage,
      lancé depuis sa fiche, ne savait pas qui est au sol (ni ÷ 2, ni +40 %).
      **Levée le 05/12** — David : « oui, fais-le pour la fiche du personnage ». `PanneauDeJet.tsx`
      lit lui-même, si aucune carte ne le lui dit et que le personnage est au plateau, lui au sol
      (sa fiche) et la cible de sa carte ; hors du plateau, rien. Vérifié :
      `PanneauDeJet.runequest-au-sol.test.tsx` (4 essais neufs), 4 571 essais de la séance, du
      combat, des dés et des gardes, `npx tsc -b` 0, eslint, capture `jeu-runequest-cible-au-sol`.
- [x] T8 · Un combat à la table — couvre C11 · **à essayer par David**
      *Fait par David le 05/12* : « T8 est fait, commit et pousse ».

## Analyse

- 05/12 — relecture croisée :
  1. Chaque critère a une tâche et un essai : C1 (T1, T2), C2 (T3), C3 (T1, T3), C4 (T2, T5), C5 (T1,
     T3, T5), C6 (T1, T6), C7 (T1, T5), C8 (T1, T2), C9 (T2, T3), C10 (T4), C11 (T8), C12 (T3).
  2. Aucune tâche sans critère : T7 sert la passation (consigne de David du 20/10).
  3. Aucune contradiction avec une décision de David : le combat reste dans Combat-OS ; la mort
     n'est jamais posée seule (Q2) ; aucun raccord au jet de Premiers soins (Q3).
  4. Aucune question de périmètre ouverte ; L1 à L6 sont des lectures de détail, à valider avant
     T1.
  5. `git status` : aucun fichier du plan n'a de changement en cours d'un autre agent.
- **Constaté en chemin, hors du chantier** (registre § 1 bis) : en RuneQuest, « Round suivant » des
  rangs d'action avance le round sans décompter les statuts à durée posés à la main ; Degenesis et
  le Voyageur font de même. Un statut de 3 rounds ne s'éteint pas.
