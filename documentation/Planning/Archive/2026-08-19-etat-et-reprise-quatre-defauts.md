---
title: "État et reprise — la séance de test a tenu ses promesses, quatre fois"
date: 2026-08-19
type: note-du-jour
jeux: []
modules: []
---
# État et reprise — la séance de test a tenu ses promesses, quatre fois

**Date :** 2026-08-19, soirée
**Branche :** `feature/tablet-hub-pwa` — poussée, `19ffe88`
**Contrôles :** `tsc -b` propre, 1 698 tests au vert (+52), ESLint 498 contre 499 à la base
**Documents liés :** `2026-08-19-etat-et-reprise.md` (l'état du matin, dont le geste a été fait) ·
`2026-08-08-trame-narrative-cycle-seance.md` (**le plan de référence**, § 8 pour l'ordre de travail,
§ 9 pour le rattachement aux scènes)

**À quoi sert ce document.** Reprendre demain sans relire la session. Il dit le geste exact, ce qui a
changé, ce qui reste ouvert, et les décisions qu'on ne rouvre pas.

---

## 1. Le plan du 2026-08-20

**Décidé le 19/08 au soir : on attaque le plan.** L'ordre ci-dessous est convenu, et la raison de chaque
rang est écrite — un ordre sans motif se rediscute à chaque reprise.

L'inventaire complet des restes vit dans `2026-08-19-reconciliation-plans-aout.md`, § 5. Ce qui suit est
l'ordre dans lequel on l'attaque, pas une seconde copie.

### Étape 0 — le combat de test (~10 min, David)

**D'abord, parce que ça valide quatre correctifs d'un coup et que ça ne coûte rien.** Les correctifs du
19/08 portent sur ce qu'un combat *écrit* : regénérer un vieux résumé relit les événements sans les
réécrire, donc le journal du 19/08 porte encore le récit d'avant. Rien d'autre ne peut les confirmer.

1. **Rattacher le combat à une scène** avant de le lancer — le récit doit s'intituler
   « Combat : *nom de la scène* » et non « Combat : Résumé de fin ».
2. Encaisser des dégâts **par les deux portes** : le pupitre du tracker *et* le panneau de santé. Les
   deux doivent maintenant laisser une ligne dans le fil.
3. **Choisir un type de dégâts** dans le panneau. ⚠️ Les résistances s'y appliquent désormais : sur une
   fiche portant `res_physical`, 4 doivent faire 2.
4. **Soigner quelqu'un deux fois de suite.** Les points de vie doivent monter à chaque fois.
5. Mettre un combattant **à zéro**, puis « Fin de combat » : il doit apparaître dans les **Pertes**.
6. Écrire des **notes de séance**, clore, et regarder si elles sont dans le résumé.

*Si quelque chose cloche, on corrige avant d'avancer* : un correctif non confirmé qu'on empile est un
correctif qu'on ne saura plus isoler.

### Étape 1 — P1, `saveFullSession` (code)

**Les PNJ et les indices ne sont dans aucune sauvegarde.** `SessionService.saveFullSession` omet
`entities` et `clues`. Signalé le 16/08, reporté trois fois.

Premier rang parce que c'est **le seul reste connu qui détruise du travail** au lieu de le dégrader, et
parce que le préjudice grandit avec le temps : chaque séance jouée d'ici là est une séance dont les PNJ
ne sont pas sauvegardés.

### Étape 2 — P2, le journal et la trame (code)

Le module vient d'être éprouvé deux soirs de suite ; c'est le moment de finir pendant qu'on le connaît.
Dans cet ordre, du court au structurant :

1. **La mort d'un PJ** — étape 2 de l'ordre de travail du 08/08, marquée *correction* et non
   fonctionnalité. Courte, et elle débloque le récit.
2. **L'événement d'ouverture de combat** — l'autre moitié de l'étape 8.
3. **`addEvent` dans un journal clos**, et **l'export en JSON brut** — deux gardes courtes.
4. **La revue des 37 émetteurs**, un par un.
5. **La curation scène par scène** (étape 6) — le cœur du § 4.1, et le plus gros morceau.

### Ce qu'on ne fait pas demain, et pourquoi

- **P3, le Cortex** — son propre document prévient de ne pas le traiter avant les axes A à C du plan
  d'accélération. A est fait, B et C ne le sont pas.
- **P4, le corpus** — de la justesse de réponse, pas de la fiabilité. Rien n'est bloqué. Et sa moitié
  code (le plafond RAG) **demande une mesure**, qui vaudra mieux une fois l'iGPU vu tourner en combat.
- **P6** — ce n'est pas une tâche, c'est une manière de travailler : chaque geste de la liste se
  vérifie en séance, pas en relisant du code. C'est ce qui a produit tous les défauts des 18 et 19.

---

## 2. Ce qui a changé ce soir

Le point de départ : la séance de test du matin, relue **événement par événement dans le magasin
persisté**. Quatre écarts, tous invisibles à la lecture du code.

### 2.1 Les notes de séance n'arrivaient pas

Le bouton « Terminer la séance » passe par `updateSession`, qui commet `status: 'done'` dans son `set`
puis planifie la clôture en `queueMicrotask`. La microtâche tournait donc **après** le commit, et
`releverLEtatDeFin` cherchait une séance `active` qu'elle ne trouvait plus.

Ce qui a désigné le coupable : dans `etatDeFin`, **les trois champs qui dépendent de la séance sortaient
vides** — notes, entités, checklist — pendant que `presentPCs`, seul champ qui ne passe pas par elle,
sortait rempli.

La clôture ne devine plus sa séance : l'appelant la lui passe. *Une clôture qui devine sa séance dépend
de l'ordre d'écriture de son appelant.*

Les tests ne pouvaient pas le voir : ils appelaient la clôture directement, sur un magasin où la séance
était `active` en dur. **Un test qui construit lui-même l'état que le code va lire ne teste pas le chemin
qui produit cet état.** Les nouveaux partent du slice.

### 2.2 La synchronisation n'allait que dans un sens

`syncCombatantToSession` pousse le combattant **vers** la fiche. Rien ne faisait le retour. Le panneau de
santé écrivait donc la fiche seul, le plateau gardait ses points de vie d'avant, et la prochaine
synchronisation — un statut posé, le bouton « Sync HP », « Fin de combat » — les réécrivait par-dessus.

*Une synchronisation à sens unique entre deux copies d'une même donnée n'est pas une synchronisation :
c'est un écrasement périodique.*

Trois symptômes du journal du matin, une seule cause :

| Symptôme | Ce qu'on lisait |
| --- | --- |
| Les soins annulés | `Récupère **1** — 1/4` trois fois de suite, sans jamais remonter |
| Le récit qui ment | « AL SIMPSON : 8/10 » quand le fil disait `0/10` |
| Les coups fantômes | 9/10 → 2/10 sans une seule ligne : **le pupitre n'écrivait pas de trace** |

Le retour est posé (`refleterLaFiche`), et le pupitre écrit désormais ses impacts, avec le type de dégâts
qu'il est seul à connaître.

### 2.3 Un combattant à zéro n'était pas une perte

`estTombe` ne regardait que l'étiquette « Mort », celle que le meneur pose à la main : le récit annonçait
« **Pertes :** Aucune » sur un combat où deux combattants étaient à zéro, et rangeait un personnage à
`0/4` parmi les **Survivants**.

`estHorsDeCombat` portait la bonne réponse depuis le 14/08, avec le bon ordre d'autorité. *Le module de
santé avait acquis un dixième lecteur dissident* — même reproche que celui fait à l'écriture des impacts
la veille.

### 2.4 Le résumé ne savait pas à quel jeu il jouait

L'invite ne portait que le fil et la note finale. Le modèle a donc intitulé une séance d'Alien
« **Chroniques des Terres Oubliées** » et l'a écrite en heroic-fantasy — ce qui est la seule chose
raisonnable à faire quand on ne vous dit rien. *Un modèle à qui l'on ne donne pas le cadre n'en fait pas
l'économie : il en invente un.*

**Vérifié en réel**, après régénération :

| | Avant | Après |
| --- | --- | --- |
| Titre | *Chroniques des Terres Oubliées* | **CHRONIQUES DE HADLEY HOPE : LES ÉCHOS DU VIDE** |
| Univers | heroic-fantasy inventée | Amériques-Unies, Union des Peuples Progressistes, horreur spatiale |
| Personnages | au hasard du fil | les quatre, tels quels |

Les factions ne pouvaient pas être inventées : elles viennent du pitch de la campagne.

### 2.5 Ce que ça a demandé au passage

- **`Journal.campaignId`** — la dette relevée le 18/08. `startJournal` prend maintenant `{ id, nom }` au
  lieu d'un `campaignName: string` : c'est le correctif de fond du bug des titres, où `launchSession`
  passait `session.campaignId` dans un paramètre nommé `campaignName` sans que le compilateur puisse rien
  dire. Les journaux archivés sont rattrapés par leur titre, **sans jamais trancher entre homonymes**.
- **Le `sceneId` devient un champ de premier ordre** (§ 9), et il est porté par *tout* ce que le combat
  émet, pas seulement le récit — sinon le fil serait groupable à moitié, selon la porte empruntée.
- **Le type de dégâts au panneau de santé** (décision de David) : `processResistances` sortait aussitôt
  faute de type, donc **les résistances et vulnérabilités y étaient purement ignorées**. La liste des
  types vivait en `const` privée du pupitre ; elle est partagée, et son repli ne se laisse plus avoir par
  un `[]`, qui est vrai en JavaScript.
- **`raconterLImpact` traduit** type et localisation : `physical` et `leftArm` atteignaient le journal
  tels quels — le même reproche que `scratched`.

### 2.6 Un contrôle qui ne contrôlait rien

**`tsc --noEmit` ne vérifie RIEN dans ce projet.** Le tsconfig racine porte `files: []` et trois
références : sans `-b`, aucun sous-projet n'est construit, et la commande sort en 0.

Je l'ai utilisée toute la journée en annonçant « `tsc` propre ». En lançant la vraie — `tsc -b`, celle de
`npm run build` — 21 erreurs sont apparues, **toutes dans les fichiers de test écrits ce soir**. La base
était saine ; tout est corrigé.

*Un contrôle qui se trompe est pire qu'un contrôle absent* — c'est écrit depuis le 16/08 à propos de la
Forge Système, et on y est retombé par un autre chemin : non pas un contrôle faux, mais un contrôle vide.

---

## 3. Ce qui reste ouvert

### 3.1 Sur le journal, par ordre d'importance

| Point | Où | Pourquoi ça compte |
| --- | --- | --- |
| **La mort d'un PJ n'émet aucun événement** | `useCombatStore.ts:1073`, gardé par `!c.isPlayer` | Étape **2** de l'ordre de travail du 08/08, signalée comme *correction* et non fonctionnalité. Et l'événement n'est émis que par `propagateStatusToSession`, donc au bouton d'export |
| **Aucun événement d'ouverture de combat** | le store n'émet que `Initiative` et le récit de fin | Étape 8 du § 8, moitié faite |
| **`addEvent` écrit dans un journal clos** | `useJournalStore.addEvent` | Hors enregistrement, un `SYSTEM` ou un `NOTE` atterrit dans le dernier journal sélectionné. Garde posé sur le changement de campagne seulement |
| **L'export télécharge du JSON brut** | `JournalDashboard.handleExport:118` | `rendreLeCompteRendu` existe et le bouton « Copier » l'utilise déjà |
| **La revue systématique des 37 émetteurs** | — | Un par un : part-il, porte-t-il la bonne nature, arrive-t-il quelque part. Toujours pas faite |

### 3.2 Sur la trame narrative — l'ordre de travail du 08/08

| # | Étape | État |
| --- | --- | --- |
| 1 | Corriger `summarizeSession` hors Gemini | ✅ 18/08 |
| 2 | **Décès universel et automatique** | ❌ **ouvert** — voir ci-dessus |
| 3 | Modèle actes / scènes + **rattachement automatique** des événements | 🟠 modèle fait ; rattachement fait pour le combat, pas pour les 37 émetteurs |
| 4 | Capture en un clic + marquages gratuits | ❌ ouvert |
| 5 | Axe `trace` / `chronique` | ✅ 18/08 |
| 6 | **Revue de fin de séance scène par scène** | ❌ ouvert — c'est l'étape 1 de la curation (§ 4.1) |
| 7 | Résumé sur l'ensemble curé | 🟠 le résumé tourne, la curation n'existe pas |
| 8 | Résumé de combat enrichi + événement d'ouverture | 🟠 enrichi ✅ ; ouverture ❌ |
| 9 | Trame générée par la Forge Chronique | ⛔ la Forge de chronique a été retirée le 17/08 |
| 10 | Trame injectée dans le contexte Oracle / Cortex | ❌ ouvert |

**Et trois questions jamais tranchées** (§ 10) : le décès d'un PJ mérite-t-il un type distinct ?
L'émission sémantique s'étend-elle tout de suite aux autres modules ? Une scène prévue jamais jouée
reste-t-elle dans la trame ou est-elle marquée abandonnée — *la réponse détermine si la trame est un plan
glissant ou un registre.*

### 3.3 Hors journal

**La liste consolidée vit dans `2026-08-19-reconciliation-plans-aout.md`, § 5**, et nulle part ailleurs.

*Pourquoi ce renvoi plutôt qu'une copie* : cette section en portait une, écrite quelques heures plus
tôt, et elle était **déjà fausse** — elle annonçait un doublon dans le corpus de Cthulhu Hack que la
réconciliation n'a pas retrouvé, et des ménages que David a faits le soir même. *Recopier un reste le
fait survivre à sa correction.*

Un seul mérite d'être répété ici, parce qu'il est d'une autre nature que tout le reste :

- ⚠️ **`SessionService.saveFullSession` omet `entities` et `clues`** — vérifié ce soir, toujours absent
  depuis le 16/08. **Les PNJ et les indices ne sont dans aucune sauvegarde.** C'est le seul reste connu
  qui détruit du travail au lieu de le dégrader.

### 3.4 Ce qui n'a jamais été vu tourner

Repris du 18/08, et **toujours vrai** — les tests couvrent les modèles, pas le rendu :

la trame en séance (deux scènes en parallèle, la scène improvisée) · la bascule de combat entre deux
scènes et **le retour des tokens à leur place** · l'aller-retour d'image d'une ambiance · le sélecteur de
tirage et le sens du dé retenu · **la consigne de langue** — on sait qu'elle part, pas que le modèle
l'applique.

---

## 4. Ce qu'on ne rouvre pas

- **Le type de dégâts du panneau de santé applique les résistances**, comme le pupitre. Une seule règle
  pour les deux portes ; les nombres encaissés par ce chemin ne sont plus ceux d'avant, et c'est voulu.
- **On stocke le jeton, on n'affiche que le mot** : `physical` reste en base, parce que c'est sur lui que
  `res_`/`vul_`/`imm_` se comparent.
- **Un journal qu'on ne sait pas rattacher reste sans campagne** plutôt que d'être rattaché au hasard.
- Et tout ce qui a été tranché les jours précédents : changer de campagne n'arrête pas une séance · une
  seule séance à la fois · le détail des coups n'entre pas dans le résumé, seulement leur agrégat · le
  résumé de combat reste mécanique · impacts et initiative restent des `trace` · le résumé vit sur
  `Journal.resumeIA`.

---

## 5. La leçon de la soirée

*Un module que personne ne regarde tourner accumule des défauts qu'aucune revue de code ne trouve* — écrit
le 17/08, redit le 18/08, et vérifié une troisième fois : **quatre défauts, tous réels, aucun visible à la
lecture, tous trouvés en relisant une séance jouée.**

Mais ce soir en ajoute une, plus désagréable : **il faut aussi regarder tourner ses propres contrôles.**
`tsc --noEmit` sortait en 0 sans rien vérifier, et je l'ai cru toute la journée. Un test qui construit
lui-même l'état qu'il vérifie, une commande qui ne compile rien : ce sont les mêmes. *Le geste qui rassure
n'est pas toujours le geste qui vérifie.*
