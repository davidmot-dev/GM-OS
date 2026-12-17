---
title: "RuneQuest — possession et exorcisme — spécification, 05/12/2026"
date: 2026-12-05
type: chantier
jeux: ["RuneQuest"]
modules: []
---
# RuneQuest — possession et exorcisme — spécification, 05/12/2026

> Demande de David (05/12) : « On continue les modules RuneQuest ? », puis « Possession,
> exorcisme » parmi quatre propositions (soins et guérison ; armes, casse et échecs ; la saison).
> État : **clos** — Q1 à Q4 tranchées et lectures L1 à L5 validées par David le 05/12 ; T1 à T6 faits le 05/12 ; T7 essayé par David le 05/12 (« T7 est fait, commit et pousse »)
> (« ok pour L1 à L5 ») ; registre § 319.

Suite du combat spirituel (§ 315, RQ-A7) et de « frapper un esprit » (§ 316, RQ-A8). Livre :
p. 368 (0 PM), 370-371 (possession), 358 (exorcisme par le chaman), 360 (aptitude Possession du
chaman, hors champ). Livre de base français, PDF = imprimée + 1, relu le 05/12.

## Ce que dit le livre

- **À 0 PM**, un être incarné « devient vulnérable à la possession (si tel est le but de l'esprit)
  ou tombe inconscient jusqu'à ce qu'il récupère 1 point de magie » (p. 368). « Quand un esprit
  réduit les points de magie d'une entité corporelle à 0, il peut la posséder » (p. 370).
- **Possession dominante** (p. 370) : l'identité de l'hôte (INT et POU) est enfermée, incapable
  de communiquer ou d'agir ; le possédé **ne guérit pas naturellement et ne récupère pas de PM** ;
  le possesseur contrôle le corps et **ne dispose que des chances de base** de chaque compétence.
- **Possession secrète** (p. 370) : l'esprit partage le corps sans influencer l'hôte (esprits de
  maladie, émissaires, esprits de Passion, hantises) ; ses conditions sont au *Bestiaire*.
- **Ni l'une ni l'autre ne cesse seule** : « Le possédé ne peut pas expulser le possesseur, même
  lorsque sa réserve de points de magie est revenue à son maximum. Il ne peut être qu'exorcisé
  (cf. page 358) par un autre esprit ou un chaman » (p. 371).
- **Exorcisme** (p. 358) : grâce à la Seconde vue, le chaman voit l'esprit ; avec un esprit
  adéquat ou désincarné, il engage un combat spirituel ; « s'il le remporte, le chaman chasse
  l'esprit hostile et libère la victime ».
- **Le possesseur vaincu** « est immédiatement renvoyé vers le monde des Esprits. Le chaman ne
  peut pas décider de l'enfermer dans son esprit totem » (p. 371).

## Ce qui existe

Quand un esprit fait tomber un incarné à 0 PM, la paire se ferme et le panneau du combat
spirituel écrit « inconscient, ou vulnérable à la possession (p. 369) » — rien d'autre ; le bandeau
d'une paire défaite vit dans l'état local du panneau et disparaît à son démontage.

## Le quoi

### Parcours

1. **La possession, en combat.** Une Ombre engage Vasana et la fait tomber à 0 PM. Dans le panneau
   du combat spirituel, une section **Vulnérable à la possession** paraît : « Vasana — 0 PM face à
   l'Ombre (p. 368, 370) », avec **Possession dominante**, **Possession secrète** et
   **Inconscient**. David clique **Possession dominante** : l'Ombre quitte le plateau (elle est
   dans le corps de Vasana), la carte de Vasana porte un bandeau « Possédée par l'Ombre —
   dominante : chances de base seulement ; ne guérit pas, ne récupère pas de PM (p. 370) », avec
   **Exorciser** ; le journal le consigne.
2. **Entre deux séances.** Le combat se ferme, GM-OS redémarre : sur la fiche de Vasana, la carte
   « Magie et progression » porte le même bandeau ; « Repos de 6 h » et « Journée entière » sont
   grisés, avec la raison.
3. **L'exorcisme.** Plus tard, Vishi, chaman, veut libérer Vasana. Au plateau, sur la carte de
   Vasana, **Exorciser** demande qui affronte le possesseur (« un chaman, ou un esprit adéquat,
   p. 358 ») : Vishi. L'Ombre reparaît, avec ses PM gardés, engagée contre Vishi. Le combat
   spirituel se joue comme d'habitude. L'Ombre tombe à 0 PM : elle est renvoyée (p. 371), Vasana
   est libérée, le bandeau disparaît ; **pas de butin**. Si c'est Vishi qui tombe, ou si la paire se
   défait autrement, l'Ombre rentre dans le corps de Vasana : la possession reste, avec les PM
   qu'il reste à l'esprit.
4. **Inconscient.** À la place de la possession, David clique **Inconscient** : la carte reçoit
   le statut « Inconscient » (💤), le journal écrit « jusqu'à ce qu'il récupère 1 PM (p. 368) ».

### Critères d'acceptation

- C1 · Un incarné tombé à 0 PM **par un esprit** (combat spirituel, échec critique compris) entre
  dans **Vulnérable à la possession**, une fois, avec le nom de l'esprit ; la section survit au
  démontage du panneau et au redémarrage, jusqu'au choix ou à la fermeture du combat. Un esprit
  tombé à 0 PM n'y entre pas. — essai
- C2 · **Posséder** (dominante ou secrète) écrit la possession sur la fiche de l'hôte (genre, esprit,
  ses caractéristiques et ses PM, date), retire l'esprit du plateau en fermant ses paires, consigne
  au journal ; rien n'est posé sans le clic du meneur. — essai
- C3 · La possession **survit** à la fermeture du combat, au redémarrage, à l'export `.gmos` et à
  la sauvegarde : elle vit sur la fiche. Une écriture de fiche qui l'ignore ne l'efface pas. — essai
- C4 · **Dominante** : un bandeau sur la carte de combat et sur la carte « Magie et progression »
  de la fiche dit qui possède et ce que cela fait (chances de base, ni guérison ni PM, p. 370) ;
  « Repos de 6 h » et « Journée entière » ne rendent plus de PM. Le jet n'est pas recalculé. — essai
- C5 · **Secrète** : le même bandeau, sans blocage (« partage le corps sans l'influencer »). — essai
- C6 · **Exorciser** fait reparaître le possesseur (mêmes POU, CHA, Combat spirituel, dégâts, sorts,
  PM gardés) engagé contre l'exorciste choisi ; une seule exorcisation à la fois par possédé. — essai
- C7 · Le possesseur tombé à 0 PM — combat spirituel ou arme enchantée / sort — **libère** l'hôte :
  la possession s'efface de la fiche, l'esprit quitte le plateau, **sans butin** (p. 371) ; le
  journal le dit. — essai
- C8 · La paire d'exorcisme défaite sans que le possesseur tombe : il **rentre** dans l'hôte, la
  possession reste, avec ses PM du moment ; le journal le dit. — essai
- C9 · **Inconscient** pose le statut « Inconscient » sur la carte et le consigne. — essai
- C10 · Les dessins (section du panneau, bandeau de la carte et de la fiche) sont choisis par David
  sur Stitch avant le code. — à l'écran par David
- C11 · Une possession jouée à la table, puis un exorcisme réussi. — **à essayer par David**

### Hors champ

- L'aptitude **Possession du chaman** (p. 360 : un chaman qui possède un corps), **Guérir les
  maladies** (p. 360) et les esprits de maladie, les conditions de la possession secrète propres à
  chaque esprit (*Bestiaire*), la **vision magique** de l'aura (p. 370).
- Les **chances de base** du possesseur : le jet n'est pas recalculé (la fiche ne garde pas les
  bases ; Q3) — le meneur les règle par la situation.
- Le **contrôle du corps** par le possesseur au-delà du bandeau : la carte de l'hôte reste au
  plateau, jouée par le meneur.
- La **tablette** du joueur possédé : rien de neuf n'y paraît.
- Le **combattant autonome** (sans fiche de campagne) possédé : sa possession vit sur le plateau et
  disparaît avec lui — dit, pas corrigé.

### Ce que David garde

- La possession vit sur la **fiche** de l'hôte (PJ ou PNJ de la Galerie) : campagne, export
  `.gmos`, sauvegarde automatique (Q2). L'esprit y est gardé en entier pour l'exorcisme.
- « Vulnérable à la possession » vit avec le combat spirituel en cours (déjà persisté) et se vide à
  sa fermeture : un choix non fait ne survit pas au combat.

## Décisions

- 05/12 — David, Q1 « À 0 PM » : « Le meneur, au bandeau » → la section propose Possession
  dominante, Possession secrète, Inconscient ; rien n'est posé sans clic.
- 05/12 — David, Q2 « Où elle vit » : « Sur la fiche du possédé » → elle survit au combat, à
  l'export et à la sauvegarde ; l'esprit y est gardé pour l'exorcisme.
- 05/12 — David, Q3 « Dominante » : « Dire, et bloquer ses gestes » → bandeau sur la carte et la
  fiche ; repos de 6 h et journée entière bloqués ; jet non recalculé.
- 05/12 — David, T3 : « Les deux, titre neutre » → les deux dessins Stitch sont retenus tels quels ;
  le bandeau titre « Possession dominante — Ombre du tumulus » (`bandeauDeLaPossession`), pas
  « Possédée par… » : la fiche ne dit pas le genre du personnage.
- 05/12 — David, Q4 « Exorcisme » : « Bouton, sans butin, secrète comprise » → Exorciser fait
  reparaître le possesseur contre l'exorciste choisi ; vaincu, il est renvoyé sans sort à
  apprendre ; la secrète se note et s'exorcise de même.

**Lectures, validées par David le 05/12** (« ok pour L1 à L5 » ; le livre ne tranche pas) :

- 05/12 — validée par David. L1 · Le choix se propose quand l'adversaire qui fait tomber l'incarné à 0 PM est
  **un esprit** de la paire ; un échec critique qui le fait tomber seul (61-75, « disperse ses
  énergies ») compte aussi, l'esprit de la paire étant le candidat.
- 05/12 — validée par David. L2 · Le possesseur quitte le plateau : il est **dans** le corps. Ses PM, sa
  compétence, ses dégâts et ses sorts sont gardés tels quels sur la fiche de l'hôte.
- 05/12 — validée par David. L3 · Exorciste : **tout combattant du plateau** autre que l'hôte (chaman incarné,
  chaman désincarné, esprit lié) ; GM-OS rappelle la p. 358 sans vérifier la Seconde vue.
- 05/12 — validée par David. L4 · Exorcisme raté : le possesseur rentre avec **les PM qu'il lui reste** (pas de
  récupération) ; plateau fermé pendant l'exorcisme : la possession reste, l'esprit s'en va avec le
  plateau.
- 05/12 — validée par David. L5 · « Inconscient » pose un statut 💤 **sans durée**, que le meneur retire quand le
  personnage a récupéré 1 PM ; GM-OS ne le retire pas seul.

## Le comment

### Fichiers et réutilisation

| Fichier | Ce qui change |
| :--- | :--- |
| `src/modules/combat/logic/possessionDeRuneQuest.ts` (neuf) | la règle pure : lire et écrire la possession sur des valeurs de fiche (clé réservée), le libellé et l'effet de chaque genre, ce que bloque la dominante |
| `src/types/donneesDeFiche.ts` | la clé réservée `_gmos_possession_runequest` (un seul écrivain ; `suivisConserves` la protège, C3) |
| `src/modules/combat/useCombatSpirituelStore.ts` | `vulnerables` (incarné → esprit, round) et `possesseurs` (esprit au plateau → hôte, pendant un exorcisme) ; posés, retirés, vidés par `clore` ; ajoutés au `partialize` |
| `src/modules/combat/combatSpirituel.ts` | à 0 PM : noter le vulnérable (L1) ; `posseder`, `laisserInconscient`, `exorciser` ; à 0 PM d'un possesseur (`resoudreLaPaire` et `frapperUnEsprit`) : libérer l'hôte, sans `noterLeVaincu` (C7) ; paire d'exorcisme fermée autrement : le possesseur rentre (C8). Réutilise `faireParaitreUnEsprit`, `engager`, `ecrireLaFicheDuCombattant`, `consigner` |
| `src/modules/combat/components/PanneauDuCombatSpirituel.tsx` | la section « Vulnérable à la possession » (dessin Stitch) |
| `src/modules/combat/components/PossessionDuCombattant.tsx` (neuf), monté dans `CombatCard.tsx` | le bandeau de la carte et **Exorciser** (choix de l'exorciste) |
| `src/modules/session/components/fields/CartesRuneQuest.tsx` | le bandeau sur « Magie et progression » ; repos et journée grisés pour la dominante (C4) |
| `docs/systems/runequest/rules/combat-spirituel.md` | la possession et l'exorcisme dans GM-OS, relus p. 358, 368, 370-371 |
| manuels 53 et 54, `e2e/capturesDesJeux.spec.ts`, synthèse (RQ-A10), registre | la passation |

### Données : qui lit, qui écrit

- `_gmos_possession_runequest` (fiche) : **un écrivain**, `combatSpirituel.ts`, par
  `ecrireLaFicheDuCombattant` ; lecteurs : la carte de combat, la carte « Magie et progression »,
  l'exorcisme. Clé distincte de `_gmos_runequest` (inspiration, coches) pour ne pas dépendre de ses
  quatre écrivains.
- `useCombatSpirituelStore` : un écrivain, le module du combat spirituel (déjà le cas) ; les deux
  gardes (`nomsSansEcrivainNiLecteur`, `registreComplet`) se relancent.
- Le plateau (`useCombatStore`) : `removeCombatant` pour l'esprit qui entre dans le corps ou qui est
  renvoyé ; `addStatus` pour Inconscient.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : `useCombatSpirituelStore` est déjà en `stockageLocalDuMJ` ; la fiche
  s'écrit par la porte habituelle.
- [x] Chemin de données : rien dans `electron/`.
- [x] Tablettes : hors champ.
- [x] Les deux ports : sans objet.
- [x] Textes : écrits en français dans les composants, comme le reste du combat spirituel ; tailles
  `text-ui-*` des deux régimes.
- [x] Échap : le choix de l'exorciste est un menu dans la carte, pas une surcouche.

### Écran : prompts Stitch (T3)

Deux projets neufs, à partir de captures de l'existant (le panneau du combat spirituel, la carte de
Vasana) :

1. *Panneau du combat spirituel de GM-OS (thème RuneQuest, parchemin, mûre et ocre) : sous les
   paires, une section « Vulnérable à la possession » — une ligne par incarné tombé à 0 PM : nom,
   « 0 PM face à l'Ombre (p. 368, 370) », trois boutons « Possession dominante », « Possession
   secrète », « Inconscient ».*
2. *Carte d'un combattant de Combat-OS (même thème) : sous les blessures, un bandeau « Possédée
   par l'Ombre — dominante : chances de base seulement ; ne guérit pas, ne récupère pas de PM
   (p. 370) », bouton « Exorciser » qui ouvre un choix « Qui affronte le possesseur ? » ; et la
   même ligne sur une carte « Magie et progression » dont les boutons de repos sont grisés.*

### Essais

`possessionDeRuneQuest.test.ts` (neuf) ; `combatSpirituel.test.ts` et
`useCombatSpirituelStore.test.ts` (cas neufs) ; tests des composants ; les deux gardes ;
`entitySlice.suivisConserves.test.ts` ; `npx tsc -b` ; eslint ; `npm run build` et la capture e2e
de RuneQuest.

## Tâches

- [x] T1 · La règle pure et la clé réservée — `possessionDeRuneQuest.ts`, `donneesDeFiche.ts` ·
      couvre C2, C3, C4, C5 · essai : `possessionDeRuneQuest.test.ts`, `suivisConserves` · touche src/ ⛔
      — **Fait le 05/12.** `src/modules/combat/logic/possessionDeRuneQuest.ts` :
      `CLE_POSSESSION_RUNEQUEST = '_gmos_possession_runequest'` (ajoutée à
      `CLES_RESERVEES_DE_LA_FICHE`), `lireLaPossession` (une valeur abîmée se lit comme absente),
      `ecrireLaPossession` (`null` efface), `espritPossesseur` (saisie relue sur la fiche de plateau,
      PM = POU par défaut), `nouvellePossession`, `apresUnExorcismeRate`, `bandeauDeLaPossession`,
      `bloqueLaRecuperation` (dominante seulement), `raisonDuBlocage`. Vérifié :
      `npx vitest run --maxWorkers=4 src/modules/combat/logic/possessionDeRuneQuest.test.ts
      src/types/clesReserveesDeLaFiche.test.ts src/modules/session/store/entitySlice.suivisConserves.test.ts`
      (3 fichiers, 15 essais), `npx tsc -b`, `npx eslint` sur les trois fichiers : rien à signaler.
- [x] T2 · Le magasin et le moteur : vulnérable, posséder, inconscient, exorciser, libérer, rentrer —
      `useCombatSpirituelStore.ts`, `combatSpirituel.ts` · couvre C1, C2, C6, C7, C8, C9 · essai :
      `combatSpirituel.test.ts`, `useCombatSpirituelStore.test.ts`, les deux gardes · touche src/ ⛔
      — **Fait le 05/12.** Magasin : `vulnerables` (une fois par incarné, le premier esprit reste le
      candidat) et `possesseurs`, persistés, vidés par `clore` ; `vulnerablesAuPlateau`. Moteur
      (`combatSpirituel.ts`) : à 0 PM, `resoudreLaPaire` note le vulnérable si l'adversaire est un esprit
      qui n'est pas un possesseur ; `posseder`, `laisserInconscient`, `exorciser`, `possessionDuCombattant`,
      `exorcismeEnCours` ; un possesseur à 0 PM (combat spirituel ou `frapperUnEsprit`) libère l'hôte sans
      `noterLeVaincu` ; sa paire fermée autrement (résolution, Danse spirituelle, bouton « Fermer la
      paire » → `defaireLaPaire`, « Clore » → `cloreLeCombatSpirituel`), il rentre avec ses PM du moment.
      **Écart au plan** : les deux boutons du panneau (« Fermer la paire », « Clore ») passent désormais
      par le moteur, sans quoi un exorcisme défait à la main laissait l'esprit au plateau (C8, L4) — une
      ligne chacun dans `PanneauDuCombatSpirituel.tsx`, avant T4. L'essai neuf est
      `combatSpirituel.possession.test.ts` (14 cas) plutôt que des cas ajoutés aux deux fichiers
      existants. Vérifié : `npx vitest run --maxWorkers=4` sur ce fichier, `combatSpirituel.test.ts`,
      `useCombatSpirituelStore.test.ts` et `src/modules/combat/components` (57 fichiers, 328 essais),
      puis `nomsSansEcrivainNiLecteur.test.ts`, `registreComplet.test.ts`, `clesReserveesDeLaFiche.test.ts` ;
      `npx tsc -b` ; eslint sur les quatre fichiers : rien à signaler.
- [x] T3 · Les dessins Stitch — couvre C10 · **à choisir par David** — **Fait le 05/12**, choisis par
      David (« Les deux, titre neutre »). Deux projets Stitch neufs, un par dessin (« GM-OS RQ-A10 —
      Vulnérable à la possession (panneau) », `8780242280315273057` ; « … — Bandeau de possession
      (carte et fiche) », `2355238955472438774`), sur les prompts ci-dessus, couleurs et polices du
      thème RuneQuest nommées. Retenus : `documentation/Planning/stitch/combat/runequest-possession-panneau.jpg`
      (une carte bordée par incarné : nom, pastille « 0 PM », phrase p. 368, 370, trois boutons
      empilés — dominante pleine mûre, secrète bordée mûre, 💤 Inconscient bordé discret —, rappel en
      italique) et `…/runequest-possession-bandeau.jpg` (sur la carte, sous « Blessures qui durent » :
      petit titre « Possession (p. 370) », bandeau à filet mûre à gauche, fond teinté, titre en gras,
      effet en discret, « N PM gardés » à droite ; « Qui affronte le possesseur ? » + liste + Exorciser ;
      pendant l'exorcisme, la ligne d'action devient « Exorcisme en cours : … » en avertissement ; sur
      « Magie et progression », le même bandeau en tête, repos et journée grisés, la raison en italique).
- [x] T4 · La section du panneau, le bandeau de la carte et Exorciser —
      `PanneauDuCombatSpirituel.tsx`, `PossessionDuCombattant.tsx`, `CombatCard.tsx` · couvre C1, C4,
      C5, C6 · essai : tests des composants · touche src/ ⛔
      — **Fait le 05/12**, sur les dessins retenus en T3. Panneau : section « Vulnérable à la
      possession » (`CarteDuVulnerable`, lue par `vulnerablesAuPlateau`), sous les paires défaites et
      avant le butin ; « Clore » paraît aussi quand elle seule est ouverte. Carte : `PossessionDuCombattant`
      monté sous `BlessuresDuCombattant` (incarnés seulement), avec le bandeau exporté seul
      (`BandeauDePossession`, repris en T5) ; la liste des exorcistes exclut l'hôte et un possesseur déjà
      sorti ; pendant l'exorcisme, « Exorcisme en cours : … » remplace la ligne d'action. Textes neutres
      (« 0 PM face à … : l'esprit peut prendre possession de ce corps »). Vérifié :
      `PossessionDuCombattant.test.tsx` (8 cas : panneau et carte) ; l'essai du panneau remet à zéro les
      deux champs neufs ; `npx vitest run --maxWorkers=4 src/modules/combat` (138 fichiers, 1 095 essais),
      `npx tsc -b`, eslint sur les cinq fichiers : rien à signaler. Le rendu à l'écran se photographie en
      T6 (capture e2e).
- [x] T5 · La fiche : bandeau et repos bloqués — `CartesRuneQuest.tsx` · couvre C4, C5 · essai :
      test de la carte · touche src/ ⛔
      — **Fait le 05/12.** `MagieEtProgressionRuneQuest` lit la possession sur la fiche : le bandeau en
      tête de la carte ; pour la dominante, « Repos de 6 h » et « Journée entière » désactivés, la raison
      en infobulle et en italique sous les boutons. Le bandeau vit dans son propre fichier
      (`src/modules/combat/components/BandeauDePossession.tsx`, qui n'importe que la règle pure) :
      la fiche ne tire pas le moteur du combat spirituel. Vérifié : `CartesRuneQuest.possession.test.tsx`
      (3 cas : sans possession, dominante, secrète) ; `npx vitest run --maxWorkers=4
      src/modules/session/components src/modules/combat` (231 fichiers, 1 723 essais), `npx tsc -b`,
      eslint : rien à signaler.
- [x] T6 · Corpus, manuels 53 et 54, capture e2e, synthèse (RQ-A10), registre — passation · essai :
      `corpusDerivable.test.ts`, scène e2e — **Fait le 05/12.** Corpus `combat-spirituel.md` : la
      possession et l'exorcisme passent de « Non couvert » à la règle (p. 358, 368, 370-371, relues dans
      le livre), le geste dans GM-OS, décisions 15 à 20 ; restent non couverts la vision magique,
      les conditions de la possession secrète et l'aptitude Possession du chaman. Manuel 54 : section
      « La possession et l'exorcisme », quatre captures, « Ce qui reste à la table » ; manuel 53 : les
      deux lignes de RuneQuest. Synthèse : RQ-A10 et la ligne de RuneQuest. Scène e2e RQ-A10 dans
      `e2e/capturesDesJeux.spec.ts` (Vasana à 0 PM, possession dominante, Vishi exorcise, fiche) ;
      captures `jeu-runequest-vulnerable`, `-possession`, `-exorcisme`, `-possession-fiche`.
      **Correction en passant** : le message du 0 PM (`aZeroPointDeMagie`,
      `combatSpirituelDeRuneQuest.ts`) citait la p. 369 ; le livre met ces deux phrases p. 368
      (PDF 369), corrigé — c'est la ligne au-dessus de la nouvelle section. Vérifié :
      `corpusDerivable.test.ts` (188) et `src/modules/forge` (62 fichiers, 985 essais) ;
      `src/modules/dice/systemes` et `src/modules/combat` (198 fichiers, 2 029 essais) ;
      `npm run build`, puis `npx playwright test e2e/capturesDesJeux.spec.ts --grep runequest`
      (pilote 2.5.0, 1/1), captures regardées.
- [x] T7 · Une possession et un exorcisme à la table — couvre C11 · **à essayer par David** — **Essayé par
      David le 05/12** (« T7 est fait, commit et pousse »).

## Analyse

- 05/12 — relecture croisée : C1 à C9 couverts par T1, T2, T4, T5 et un essai chacun ; C10 par T3
  (David) ; C11 par T7 (David). Aucune tâche sans critère (T6 sert la passation, consigne du 20/10).
  Aucune contradiction avec les décisions du § 315 (Q1 à Q6, L1 à L6) ni du § 316 (D1 à D3) : le
  butin reste pour l'esprit vaincu ordinaire, le possesseur n'en a pas (p. 371, Q4). Périmètre
  tranché (Q1 à Q4) ; L1 à L5 sont des lectures de détail, à valider avant T2. `git status` : aucun
  fichier du plan n'est en cours chez un autre agent. **Aucun écart.**
