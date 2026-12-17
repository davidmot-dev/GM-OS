---
title: "L'écurie de Pendragon — spécification, 02/12/2026"
date: 2026-12-02
type: chantier
jeux: ["Pendragon"]
modules: []
---
# L'écurie de Pendragon — spécification, 02/12/2026

> Demande de David (02/12) : « commit et fait l'écurie », à la suite de « passe aux chevaux » et des
> points de vie du destrier (registre § 306, § 308). Proposition d'origine : module **PDR-M4 « Écurie
> et combat monté »** (Codex, synthèse des pilotes, section « Pendragon — modules proposés »).
> État : clos — livré le 02/12, essayé par David le 03/12 (« tout est essayé »), C7 compris — registre § 309

Livre du joueur (PDF = imprimée + 4) : chevaux de départ (table 3.8, p. 57), chapitre 10 (p. 180-189 :
chevaux entraînés ou non, étalons et Équitation 15, épuisement table 10.1, types tables 10.2 à 10.4 lues
en image le 02/12, pansage table 10.6, premiers soins d'un cheval, armures table 10.7), cheval blessé
(p. 181), « trop gros pour son cheval » (p. 150-151).

## Ce qui existe déjà (lu dans le code et la fiche le 02/12)

- **La fiche porte cinq chevaux** : le **destrier** (TAI, DEX, FOR, CON, armure, mouvement, dommages,
  points de vie), la **meilleure monture** (nom, type, valeur, mouvement, CON, PV), le **cheval de
  l'écuyer** et **deux autres chevaux** (type, valeur, mouvement), plus des notes d'équitation.
- **Le combat monté lit le destrier** : « À cheval », limite d'Équitation, hauteur, Contrôler sa
  monture, Piétiner, Chute contrôlée (§ 306) ; la charge lit « Destrier — Dommages ».
- **Le destrier blessé** (§ 308) : quatre champs simples sur la fiche du cavalier
  (`destrier_pv_perdus`, `destrier_perdus_round`, `destrier_round`, `destrier_calme`) et un bloc
  « Destrier » sur la carte du combattant ; remise à zéro à la main ; pas de guérison.
- **Les modules du jeu** (`src/modules/modulesDuJeu/`) : un vrai module a son atelier, ses canaux
  meneur/joueur, sa sauvegarde et son catalogue — un écran neuf, donc un prompt **Stitch** d'abord
  (consigne du 02/11).

## Le quoi

### Parcours

1. **En séance, avant un combat** : le meneur dit sur quel cheval monte le chevalier — son destrier,
   ou son roncin s'il a été surpris en voyage. Le combat monté lit alors **ce cheval-là** : un cheval
   non entraîné impose Contrôler sa monture à −5 chaque tour ; on ne charge ni ne piétine sans cheval
   de guerre (p. 139-141, 181).
2. **Après une longue chevauchée ou un galop forcé** : le meneur lance l'**épuisement** du cheval
   (test de CON, table 10.1) ; l'écurie retient « fatigué » (récupère au repos), « épuisé » (ne galope
   plus jamais) ou « mort ».
3. **Après le combat** : le cheval blessé reçoit ses **premiers soins** (Équitation 15 ou plus, une
   tentative par blessure) ou un **pansage** (test d'Équitation, table 10.6 : −5 ou −10 aux tests
   d'Équitation jusqu'au maréchal-ferrant) ; chaque semaine, il **guérit** de CON/5.
4. **À la création ou à l'achat** : choisir un type de cheval des tables 10.2 à 10.4 remplit sa ligne
   (mouvement, armure, TAI, DEX, FOR, CON, PV, dégâts).

### Critères d'acceptation

- C1 · Le meneur choisit la monture du jour parmi les chevaux de la fiche ; Contrôler sa monture,
  Piétiner, la charge et la limite d'Équitation lisent ce cheval — essai
- C2 · Une monture qui n'est pas un cheval de guerre : Contrôler à −5 proposé d'office ; Piétiner et la
  charge rappellent qu'il faut un cheval entraîné — essai
- C3 · L'épuisement (table 10.1) se lance contre la CON du cheval et s'inscrit sur sa ligne — essai
- C4 · Premiers soins d'un cheval (Équitation ≥ 15) et guérison hebdomadaire de CON/5 font baisser ses
  points perdus — essai
- C5 · Le pansage (table 10.6) inscrit son malus d'Équitation, effacé à la main (maréchal-ferrant) — essai
- C6 · Un type choisi dans les tables 10.2 à 10.4 remplit les caractéristiques du cheval — essai
- C7 · Tout ce qui est retenu survit au redémarrage, à l'export `.gmos` et passe par l'écrivain de la
  fiche — essai + à l'écran par David

### Hors champ

- Les joutes, les tournois (PDR-M6), la Phase d'hiver et le « test de Survie de Monture » (PDR-M1) : le
  malus du pansage s'y reporte à la main.
- L'élevage, la personnalité des chevaux (table 10.5), le harnachement et les armures pour chevaux
  (table 10.7) au-delà d'un rappel.
- Le cheval comme combattant autonome de Combat-OS.

### Ce que David garde

- L'état de chaque cheval (points perdus, fatigue, épuisement, malus de pansage, monture du jour) sur
  la **fiche du personnage** — exportée dans le `.gmos`, couverte par la sauvegarde automatique.

## Décisions

- 02/12 — David : « Bloc dans l'existant » → un bloc « Écurie » sur la carte du combattant (il remplace
  le bloc « Destrier » du § 308) et la monture du jour lue par « Préparer » ; **pas d'écran neuf, donc
  pas de passage par Stitch** (dit dans l'option choisie).
- 02/12 — David : « Les 5 de la fiche » → destrier, meilleure monture, cheval de l'écuyer, deux autres
  chevaux ; rien à ajouter à la fiche HTML. En conséquence, les états se gardent en **champs simples**
  sur la fiche du cavalier, comme le destrier (§ 308) ; pas de clé réservée.
- 02/12 — David : « Déduits du type » → le type écrit sur la ligne donne les caractéristiques d'après
  les tables 10.2 à 10.4 ; le pilote ne change pas. Le destrier garde ses caractéristiques de la fiche ;
  la meilleure monture garde sa CON et ses PV de la fiche quand ils sont saisis.
- 02/12 — David : « Garder 10, le signaler » → le petit destrier a FOR 10, et l'écurie dit la valeur
  douteuse.

## Le comment

### Fichiers et réutilisation

- `src/modules/combat/logic/ecurieDePendragon.ts` (neuf) : `TABLE_DES_CHEVAUX` (tables 10.2 à 10.4 :
  dégâts normaux et de charge, mouvement, armure, TAI, DEX, FOR, CON, PV, entraîné au combat,
  commentaire), `typeDeCheval` (le type écrit → la ligne : « Roncin » seul = roncin normal, « Destrier »
  = destrier normal), `EMPLACEMENTS` (`war`, `best`, `squire`, `other_0`, `other_1`), `lireLeCheval`
  (la fiche, puis le type), `epuisement` (table 10.1), `pansage` (table 10.6).
- `destrierDePendragon.ts` : les champs d'état **par emplacement** — le destrier garde `destrier_*`
  (compatibilité avec le § 308), les autres `ecurie_<emplacement>_perdus`, `_perdus_round`, `_round`,
  `_calme`, `_etat` (fatigué, épuisé, mort), `_pansage` (0, −5, −10) ; `ecurie_monture` = la monture
  du jour. `blesserLeDestrier` sert pour tout cheval.
- **Réutilisés** : `premiersSoins` (`soinsDePendragon.ts`) pour les premiers soins d'un cheval (taux de
  guérison = CON/5) ; `jugerPendragon` pour les tests de CON et d'Équitation ; `ecrireLaFicheDuCombattant`
  pour toute écriture ; `degatsNormauxDuCheval` et `lireLesDegats('Charge du cheval')` deviennent des
  lecteurs de la monture du jour.
- `destrierDuCombattant.ts` : `blesserLeDestrierDu` blesse la **monture du jour**.
- `DestrierDePendragon.tsx` → bloc **Écurie** : les cinq chevaux, la monture du jour, et pour le cheval
  choisi Blesser, Premiers soins, Pansage, Épuisement, Semaine, Remettre à zéro ; type à choisir dans
  les tables (le destrier : ses caractéristiques écrites sur la fiche).
- `PanneauDeJet.tsx`, `PendragonAuJet.tsx` : la monture du jour lue sur la fiche (nom, entraînée) ;
  Contrôler à −5 proposé d'office pour un cheval non entraîné ; le malus de pansage ajouté aux tests
  d'Équitation ; rappels de Piétiner et de la charge sans cheval de guerre.
- `TourDeCombatDePendragon.tsx`, `montureDePendragon.ts` : les dégâts normaux et de charge, et la TAI et
  la DEX du cheval qui tombe, lus sur la monture du jour.

### Données : qui lit, qui écrit

- Les champs `horses_*` : la fiche GM-OS, la fiche HTML (par la correspondance), et désormais l'écurie
  (type et caractéristiques du destrier choisis dans les tables) — toujours par `ecrireLaFicheDuCombattant`.
- Les champs `destrier_*` et `ecurie_*` : seuls l'écurie, le tir, la lance plantée et le panneau
  (cheval calmé) les écrivent, tous par l'écrivain de la fiche ; aucun autre lecteur.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : le bloc vit dans Combat-OS, chez le meneur seulement.
- [x] Chemin de données : aucun code dans `electron/`.
- [x] Tablettes : rien sur la tablette.
- [x] Ports : sans objet.
- [x] Textes : en français dans les composants de Pendragon, comme les blocs voisins (pas de clé i18n).
- [x] Échap et surcouches : aucune surcouche neuve.

### Écran : prompt Stitch

- Sans objet (décision du 02/12 : un bloc dans l'existant).

### Essais

- `npx vitest run --maxWorkers=4` sur `ecurieDePendragon.test.ts` (neuf), `destrierDePendragon.test.ts`,
  `JetDuCombattant.pendragon.test.tsx`, `PanneauDeJet.pendragon.test.tsx` ; `npx tsc -b` ; eslint ; le
  large passage combat, dés, session ; l'essai du manuel.

## Tâches

- [x] T1 · La table des chevaux et la lecture du type — `ecurieDePendragon.ts` · couvre C6, C2 · essai :
      `ecurieDePendragon.test.ts` · touche src/ ⛔
- [x] T2 · L'état par cheval, la monture du jour — `destrierDePendragon.ts`, `ecurieDePendragon.ts` ·
      couvre C1, C7 · essai : `destrierDePendragon.test.ts` · touche src/ ⛔
- [x] T3 · Épuisement, pansage, premiers soins, semaine — `ecurieDePendragon.ts` · couvre C3, C4, C5 ·
      essai : `ecurieDePendragon.test.ts` · touche src/ ⛔
- [x] T4 · Le combat lit la monture du jour (Contrôler, Piétiner, charge, chute, tir, lance plantée,
      malus de pansage) — panneau, tour, écrivain · couvre C1, C2, C5 · essais : panneau et combattant ·
      touche src/ ⛔
- [x] T5 · Le bloc Écurie sur la carte du combattant — `DestrierDePendragon.tsx` · couvre C1 à C6 ·
      essai : `JetDuCombattant.pendragon.test.tsx` · touche src/ ⛔ · à essayer par David
- [x] T6 · Manuels 53 et 54, synthèse, registre — couvre C7 (à l'écran par David)

## Réalisation (02/12)

- T1 à T5 vérifiés par `npx tsc -b`, `npx eslint` et `npx vitest run --maxWorkers=4
  src/modules/combat/logic/ecurieDePendragon.test.ts src/modules/combat/logic/destrierDePendragon.test.ts
  src/modules/combat/components/JetDuCombattant.pendragon.test.tsx
  src/modules/session/components/fields/PanneauDeJet.pendragon.test.tsx` (57 essais, dont 15 neufs ou
  réécrits), puis le large passage combat, dés, session, Forge, types ; T6 : manuels, synthèse, registre.
- **Défaut trouvé par un essai, corrigé** : le bloc écrivait avec le combattant reçu, pas celui du
  magasin ; deux gestes à la suite sur un combattant autonome, le second effaçait le premier.
- **Choix de réalisation, à dire à David** : les points perdus d'un cheval forment **une seule
  blessure** pour les premiers soins (le livre en permet une tentative par blessure ; l'écurie ne
  distingue pas les coups) ; l'échec critique des soins ôte 1D3, sans « Affaibli » pour un cheval.
- C7 (survie au redémarrage et à l'export) : les états sont des champs de la fiche, écrits par son
  écrivain ; **à l'écran par David**.

## Analyse

- 02/12 — **aucun écart** : C1 à C7 couverts chacun par une tâche et un essai (C7 aussi à l'écran par
  David) ; aucune tâche sans critère ; aucune contradiction avec les décisions (§ 306 : cases « À
  cheval » non retenues — la monture du jour, elle, est retenue sur la fiche, à la demande de la
  spécification ; § 308 : champs simples, remise à zéro à la main) ni avec AGENTS.md ; plus aucun
  [À TRANCHER] ; `git status` : aucun des fichiers du plan n'est en cours chez Codex.
