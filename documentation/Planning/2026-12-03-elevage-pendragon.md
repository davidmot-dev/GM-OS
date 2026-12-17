---
title: "L'élevage des chevaux de Pendragon — spécification, 03/12/2026"
date: 2026-12-03
type: chantier
jeux: ["Pendragon"]
modules: []
---
# L'élevage des chevaux de Pendragon — spécification, 03/12/2026

> Demande de David (03/12) : « ok fait l'élevage », après « tout est testé » (§§ 310-311) ; c'était l'un
> des trois restes 🔴 de la synthèse (élevage, personnalité table 10.5, armures table 10.7).
> État : clos — livré et essayé par David le 03/12 (« c'est testé »), C6 compris — registre § 312

## Ce que dit le livre (lu le 03/12)

Livre du joueur, chapitre 10 (PDF = imprimée + 4) ; le **Livre du Maître n'en dit rien** (texte entier
cherché le 03/12 : ni élevage, ni poulain, ni haras).

- **Dressage** (p. 184) : dressage léger à 3 ans, complet à 4 ; un an pour la monte, deux pour le
  combat ; un cheval de guerre culmine vers 8 ans, décline vers 15, est exempté de travaux lourds à 20.
- **Élevage** (p. 184) : « les destriers ne peuvent être engendrés que par des destriers », les chevaux
  à l'amble que par des chevaux à l'amble ; « un coursier d'exception peut se révéler un destrier
  correct ». **Aucune règle de fécondité ni de naissance.**
- **Dressage unique** (p. 185) : six tours (s'approcher à l'appel, s'asseoir, se cabrer, roulade, danse,
  compter du sabot) ; +25 % du prix par tour.
- **Robes** (p. 185-186) : alezan, bai, blanc, crème, dun, gris, noir, palomino. **Gloire passive** une
  fois par an et par couleur possédée : blanc 50, gris 25, alezan 15, palomino 5 ; coûts comparés
  (gris +25 £, alezan +15 £, palomino +5 £ ; blanc jamais à vendre).
- **Personnalité** (table 10.5, p. 186-187) : sans effet mécanique, optionnelle ; 1D3 traits tirés au
  1D20 ; **un poulain hérite de chaque trait d'un parent sur 1D6 de 1 à 3**.
- La **survie annuelle** d'une monture (table 14.7) est déjà dans la Phase d'hiver (PDR-M1, Codex).

## Ce qui existe déjà

- Les cinq chevaux de la fiche et leurs champs simples (écurie, § 309) ; le bloc Écurie de Combat-OS ;
  le **pupitre Écurie** (PDR-M4, Codex, § 311) sur les mêmes champs, avec sa sauvegarde privée de module
  et son reçu durable ; la Phase d'hiver (PDR-M1) et sa Gloire.

## Le quoi

### Parcours

1. **Donner vie à un cheval** : tirer sa personnalité (1D3 traits, table 10.5), choisir sa robe, noter
   son âge et ses tours ; la fiche du cavalier les garde.
2. **Un poulain naît** : le meneur choisit les deux parents ; le poulain prend le type permis par
   leur famille (destriers de destriers…), hérite de leurs traits (1D6 de 1 à 3 par trait), reçoit
   une robe et un âge de 0 an.
3. **Les années passent** : l'âge dit où en est le cheval — trop jeune pour le dressage, dressage
   léger, prêt pour la monte, prêt pour le combat, à son sommet, en déclin, à la retraite.
4. **La Phase d'hiver** : la Gloire passive des robes possédées (une fois par couleur).

### Critères d'acceptation

- C1 · La personnalité se tire (1D3 traits au 1D20, table 10.5) et reste sur la fiche — essai
- C2 · Robe, âge et tours d'un cheval se notent et restent — essai
- C3 · Un poulain naît de deux parents : type de leur famille, traits hérités (1D6 de 1 à 3), âge 0 — essai
- C4 · L'âge dit l'étape du dressage et de la carrière (3, 4, 5, 6, 8, 15, 20 ans) — essai
- C5 · La Gloire passive des robes se calcule une fois par couleur — essai
- C6 · Tout survit au redémarrage et à l'export `.gmos` — essai + à l'écran par David

### Hors champ

- Toute règle de fécondité, de gestation ou de vente inventée : le livre n'en donne pas.
- Les armures pour chevaux (table 10.7), autre reste 🔴.
- Le coût des chevaux (barème p. 208) au-delà du rappel des suppléments de robe et de tours.

### Ce que David garde

- L'état des chevaux sur la fiche du cavalier (export `.gmos`, sauvegarde automatique) ; les jeunes
  chevaux et poulains là où la décision ci-dessous les range.

## Décisions

- 03/12 — David : « Pupitre Écurie » → l'élevage vit dans le module Écurie (PDR-M4, Codex), entre les
  séances ; le bloc Écurie de Combat-OS reste au combat. Même cadre visuel Pendragon : **pas d'écran
  neuf, donc pas de Stitch**.
- 03/12 — David : « Liste du module » → les poulains et jeunes chevaux vivent dans l'état privé du
  module, sans limite, jusqu'à ce que le meneur en **place** un sur l'une des cinq lignes de la fiche.
- 03/12 — David : « Proposée à l'hiver » → l'étape « Décompte de Gloire » de la Phase d'hiver pré-remplit
  la Gloire passive avec celle des robes des chevaux de la fiche ; le meneur la confirme au bilan.
- 03/12 — David : « Choisie par le meneur » → la robe d'un poulain se choisit, celles des parents
  proposées ; aucune règle d'hérédité inventée.
- Conséquences tirées de la spécification (pas des questions) : le type d'un poulain est **choisi** par
  le meneur, et le module **refuse** ce que le livre interdit (un destrier sans deux parents destriers ;
  un cheval à l'amble sans deux parents à l'amble, p. 184). La personnalité tire 1D3 traits **distincts**
  (un doublon se relance). Les poulains ne comptent pas dans la Gloire des robes tant qu'ils ne sont pas
  sur la fiche (la Phase d'hiver ne lit que la fiche).

## Le comment

### Fichiers et réutilisation

- `src/modules/combat/logic/elevageDePendragon.ts` (neuf, logique pure) : `TABLE_10_5`, `tirerLaPersonnalite`,
  `heriterLaPersonnalite` (1D6 de 1 à 3 par trait), `ROBES` (Gloire passive, supplément de prix),
  `gloireDesRobes` (une fois par couleur), `TOURS` (six, +25 % chacun), `etapeDeLAge`, `familleDuType`
  et `typeDuPoulainPermis`.
- `src/modules/combat/logic/ecurieDePendragon.ts` : `champsDEtat` gagne `robe`, `age`, `personnalite`,
  `tours` — ils deviennent d'office lisibles par le reflet et inscriptibles par le module Écurie
  (`CHAMPS_ECURIE`, `raccordPendragon.ts`).
- `outils/pendragon/modules/ecurie.ts` : l'état gagne `poulains` (défaut `[]`, donc les sauvegardes
  existantes restent valides) et `placement` ; nouvelles opérations `personnalite`, `robe`, `age`,
  `tours` (écritures de fiche par reçu, comme les autres) ; commande `elevage` pour `naissance`,
  `annee` (un an de plus aux poulains), `placer` (écrit la ligne de fiche par reçu ; le poulain ne quitte
  la liste qu'une fois l'écriture appliquée, dans `terminerEcriture`).
- `src/modules/modulesDuJeu/pendragon/VueEcurie.tsx` : robe, âge et étape, personnalité et tours sur
  chaque carte ; Gloire passive des robes ; rubrique « Poulains et jeunes chevaux » ; formulaires
  d'élevage au poste MJ. Le joueur voit les chevaux et poulains de son seul chevalier.
- `src/modules/modulesDuJeu/pendragon/VueHiver.tsx` : étape 8, « Gloire passive » pré-remplie.
- Manifeste de l'Écurie : la commande `elevage` (rôle MJ).

### Données : qui lit, qui écrit

- Les champs simples `…_robe`, `…_age`, `…_personnalite`, `…_tours` de la fiche : écrits par le seul
  module Écurie (reçu durable) ; lus par le pupitre Écurie et la Phase d'hiver (reflet).
- `poulains` et `placement` : état privé du module Écurie, sauvegardé et exporté avec lui.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : les décisions restent au poste MJ (`exigerMJ`) ; la vue joueur est filtrée.
- [x] Chemin de données, ports : sans objet.
- [x] Tablettes : la vue joueur lit l'état reçu, sans état propre.
- [x] Sauvegarde du module : `poulains` par défaut vide, aucune migration ; une version plus ancienne de
      GM-OS refuserait un état qui en contient (schéma strict) — sans objet tant que le code avance.
- [x] Textes : français en dur, comme les vues Pendragon existantes.

### Essais

- `elevageDePendragon.test.ts` (neuf) ; `moteursM456.test.ts` (élevage du module) ;
  `VuesPendragon.test.tsx` (rubrique des poulains) ; `npx tsc -b`, eslint, large passage, manuel.

## Tâches

- [x] T1 · Les tables et règles de l'élevage — `elevageDePendragon.ts` · couvre C1, C3, C4, C5 · essai :
      `elevageDePendragon.test.ts` · touche src/ ⛔
- [x] T2 · Les champs de robe, âge, personnalité, tours — `ecurieDePendragon.ts` · couvre C2, C6 ·
      essai : `ecurieDePendragon.test.ts` · touche src/ ⛔
- [x] T3 · Le module Écurie : opérations d'élevage, poulains, placement par reçu — `ecurie.ts`,
      manifeste · couvre C1 à C4, C6 · essai : `moteursM456.test.ts` · touche src/ ⛔ (outils/ importé par src/)
- [x] T4 · La vue Écurie : cartes, poulains, formulaires — `VueEcurie.tsx` · couvre C1 à C5 · essai :
      `VuesPendragon.test.tsx` · touche src/ ⛔ · à essayer par David
- [x] T5 · La Gloire des robes proposée à l'hiver — `VueHiver.tsx` · couvre C5 · essai :
      `VuesPendragon.test.tsx` · touche src/ ⛔
- [x] T6 · Manuels 53 et 54, synthèse, registre — couvre C6 (à l'écran par David)

## Réalisation (03/12)

- T1 à T5 vérifiés par `npx tsc -b`, `npx eslint` et `npx vitest run --maxWorkers=4
  src/modules/combat/logic/elevageDePendragon.test.ts src/modules/modulesDuJeu/pendragon/elevage.test.ts
  src/modules/modulesDuJeu/pendragon/elevage.vues.test.tsx` (22 essais neufs), plus les essais existants
  du module (`moteursM456.test.ts`, `VuesPendragon.test.tsx`) et le large passage ; T6 : manuels, synthèse,
  registre.
- Essai des vues, `elevage.vues.test.tsx` (nouveau) plutôt que `VuesPendragon.test.tsx` : la Phase d'hiver
  validée jusqu'à l'étape 8 propose bien la Gloire des robes.
- Avant T1, la garde a refusé l'écriture : un serveur Vite répondait sur 5173 alors que GM-OS était dit
  fermé ; David l'a arrêté.
- C6 (redémarrage, `.gmos`) : **à l'écran par David**.

## Analyse

- 03/12 — **aucun écart** : C1 à C6 couverts chacun par une tâche et un essai (C6 aussi à l'écran) ;
  aucune tâche sans critère ; aucune contradiction avec les décisions des §§ 309 (champs simples,
  cinq chevaux) et 311 (reçu durable, écurie native) ni avec AGENTS.md ; plus aucun [À TRANCHER] ;
  `git status` : aucun fichier du plan en cours chez Codex (ses changements en cours portent sur NOC,
  Traveller et des campagnes de recette).
