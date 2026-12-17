---
title: "La taille des chiffres et du code (`.font-mono`) — spécification, 13/12/2026"
date: 2026-12-13
type: chantier
jeux: []
modules: ["Interface"]
---
# La taille des chiffres et du code (`.font-mono`) — spécification, 13/12/2026

> Demande de David (13/12) : « Spécifie le chantier font-mono », après le point du registre où
> ce constat était le seul du § 1 bis encore ouvert.
> Constat d'origine : registre § 1 bis du 07/12/2026, trouvé pendant le § 331 (Clock-OS) :
> « `.font-mono` écrase la taille posée sur le même élément ». La note demandait de **décider
> avec David, captures avant et après**.
> État : **en cours** (T1 à T5 faits le 13/12 ; relu et accepté tel quel par David ; T4 sans retouche, régénération des références laissée de côté ; reste T6, l'essai de David) — registre § 353.

## Ce qu'on a trouvé en lisant le code (13/12)

1. **La règle.** Depuis le 05/09/2026 (`7dd541f3`, « quatre bandes de taille réglables »), une
   règle de `src/index.css` donne à tout texte en chasse fixe — `.font-mono`, `code`, `kbd`,
   `samp`, `pre` — la taille `calc(1em * var(--echelle-mono, 1))`. Elle sert le curseur
   **« Chiffres et code »** des Paramètres (bande `scale-mono` du thème).
2. **Le défaut.** La règle est écrite **hors de toute couche** CSS : elle passe devant les
   tailles de Tailwind (`text-ui-10`, `text-xs`, `text-5xl`…), rangées dans `@layer utilities`.
   Et `1em` se lit sur le **parent**. Un élément `font-mono text-5xl` s'affiche donc à la taille
   de son parent ; la taille écrite sur l'élément ne compte plus. Le commentaire de la règle dit
   qu'elle « compose avec le palier que l'élément porte déjà » : c'est faux.
3. **L'étendue.** Environ **345 lignes dans 145 fichiers** portent `font-mono` avec une taille à
   côté (recherche du 13/12) : la séance et le cockpit (56 fichiers), les composants communs
   (23), le combat (12), la Forge (8), Music-OS et Light-OS (5 chacun), et une vingtaine
   d'autres modules. Les tailles écrites sont surtout les petits paliers de l'interface
   (`text-ui-10`, `ui-11`, `ui-9`, `xs`), quelques tailles en pixels (`text-[14px]`…) et une poignée
   de grands chiffres (`text-2xl`, `text-5xl`). Aucune n'a de variante par largeur d'écran
   (`md:text-…`).
4. **Ce qui se voit aujourd'hui.** Un élément ne change d'aspect que si sa taille écrite diffère
   de celle de son parent : un `font-mono text-ui-10` dans un paragraphe `text-sm` s'affiche
   aujourd'hui en `text-sm`. Les écrans de la refonte (octobre) ont été dessinés et acceptés
   **avec** le défaut : corriger la règle change ce que David a déjà vu.
5. **Déjà contourné une fois.** Clock-OS (§ 331, 07/12) a déplacé la taille sur l'enveloppe
   pour que ses chiffres (gousset, minuteur cyberpunk) retrouvent leur taille. Nulle part
   ailleurs.
6. **De quoi comparer.** `e2e/ecransDeReference.spec.ts` capture **un écran par panneau**, sur la
   campagne témoin, l'heure figée, en 1440 × 900 ; les images sont versionnées. Une correction
   de la règle les fera diverger là où une taille change : c'est la comparaison avant/après.
7. **Les tablettes et le projecteur** lisent la même feuille de style : la correction les
   touche aussi.

## Le quoi

### Parcours

1. **En séance.** David regarde le cockpit, la fiche d'un personnage, le combat : les chiffres
   (points de vie, compteurs, durées, jets) ont la taille que l'écran a prévue pour eux — un
   grand compteur est grand, une étiquette est petite.
2. **Régler la taille des chiffres.** Dans les Paramètres, David bouge le curseur « Chiffres et
   code » : tous les chiffres en chasse fixe grossissent ou rapetissent ensemble, ceux qui ont
   une taille écrite compris.
3. **Relire avant d'accepter.** Avant que la correction soit commitée, David voit, écran par
   écran, ce qui a changé de taille : la liste des éléments qui changent et les captures avant
   et après.

### Critères d'acceptation

- C1 · Un élément en chasse fixe qui porte une taille l'affiche : `font-mono text-5xl` vaut
  `text-5xl`, `font-mono text-ui-10` vaut `text-ui-10`, quel que soit son parent. — essai (mesure
  dans la vraie application).
- C2 · Un élément en chasse fixe sans taille garde celle de son parent, comme aujourd'hui. — essai.
- C3 · Le curseur « Chiffres et code » multiplie la taille de **tout** le texte en chasse fixe,
  qu'il ait une taille écrite ou non : à 1,5, un `font-mono text-5xl` vaut 1,5 × `text-5xl`.
  Les sept tailles écrites en pixels à côté de `font-mono` (toutes sur la tablette et le Player
  Hub) s'affichent à leur taille, sans suivre le curseur (décision du 13/12 ci-dessous). — essai.
- C4 · `code`, `kbd`, `samp` et `pre` (les documents Markdown, le wiki, l'aide) suivent la même
  règle que `.font-mono`. — essai.
- C5 · Les autres bandes (interface, corps, titres) et « Échelle du texte » ne changent pas. — essai.
- C6 · **L'inventaire** : la liste des éléments en chasse fixe dont la taille change, écran par
  écran, avec l'ancienne et la nouvelle taille, est produite avant la correction et rendue à
  David. — essai (mesure) + relecture par David.
- C7 · Les captures de référence des panneaux sont régénérées après relecture ; leurs écarts
  correspondent à l'inventaire, et à rien d'autre. — essai + relecture par David.
- C8 · À l'écran par David : le cockpit en séance, une fiche, le combat, et le curseur « Chiffres
  et code ». — à l'écran par David.
- C9 · Les paliers redéclarés pour la chasse fixe ne s'écartent jamais des paliers d'origine :
  un palier ajouté ou changé sans son jumeau fait échouer un essai. — essai.
- C10 · Le guide 93 (Réglages et thème) dit ce que fait « Chiffres et code » et que les tailles
  écrites comptent. — relecture (gardes du manuel).

### Hors champ

- Le contournement de Clock-OS (taille sur l'enveloppe) reste tel quel : il ne gêne pas la règle
  corrigée.
- Les hauteurs de ligne du texte en chasse fixe ne suivent pas le curseur aujourd'hui ; elles
  ne le suivront pas davantage.
- Les autres règles écrites hors couche (l'anneau de focus) : voulues, elles restent.

### Ce que David garde

- **Rien de ses données n'est touché.** Le réglage du curseur « Chiffres et code » (dans le
  thème de l'interface) garde sa valeur ; seul ce qu'il produit à l'écran change.

## Décisions

- 13/12 — David, Q1 (périmètre) : « **Corriger la règle** (Recommandé) » → une seule règle
  corrigée, toutes les tailles écrites reprennent effet d'un coup ; inventaire mesuré et captures
  avant/après d'abord ; ce qui lui déplaît se retouche ensuite, élément par élément (T4).
- 13/12 — David, Q2 (le curseur) : « **Oui, tous les chiffres** (Recommandé) » → le curseur
  multiplie aussi les tailles écrites (C3) ; les paliers sont redéclarés pour la chasse fixe, et
  un essai les garde jumeaux des paliers d'origine (C9).
- 13/12 — David, Q3 (preuve) : « **Inventaire et captures** (Recommandé) » → l'inventaire est
  mesuré dans la vraie application, avant et après ; David relit la liste et les captures des
  panneaux qui divergent **avant** que les captures de référence soient régénérées et que le
  chantier soit commité (T3 s'arrête pour sa relecture).

- 13/12 — En T2, **mon choix, à confirmer par David** : les sept tailles en pixels écrites à côté
  de `font-mono` sont **toutes** dans la tablette et le Player Hub (`src/modules/remote`,
  `src/components/hub`), où les 159 tailles du module tablette sont écrites en pixels et ne
  suivent **aucune** bande. Les faire seules suivre le curseur rendrait la tablette incohérente :
  elles restent en pixels, s'affichent enfin à leur taille (C1) et ne suivent pas le curseur.
  Si David les veut sous le curseur, c'est une retouche de sept lignes.
- 13/12 — David, après relecture de l'inventaire et des vignettes : « **J'accepte tel quel**,
  enchaîne T4 » → aucune retouche : les étiquettes `ui-7` et `ui-8` gardent leur taille écrite
  (celle d'avant le 05/09), le minuteur de Clock-OS grandit ; le choix des sept tailles en pixels
  de la tablette, hors du curseur, est accepté avec le reste.

## Le comment

Lu dans le code et dans la feuille construite le 13/12.

### Ce que Tailwind écrit, et pourquoi la correction tient

- La feuille construite (`dist/assets/index-*.css`) déclare l'ordre des couches
  `@layer properties, theme, base, components, utilities;`. Une taille s'y écrit
  `.text-ui-10 { font-size: var(--text-ui-10); line-height: … }` : **elle lit la variable sur
  l'élément lui-même**. Une taille en pixels s'écrit en dur : `.text-\[14px\] { font-size: 14px }`.
- La règle fautive est la dernière ligne de `.font-mono, code, kbd, samp, pre { font-size:
  calc(1em * var(--echelle-mono, 1)) }`, hors couche.

### Fichiers et réutilisation

- **`src/index.css`** — le cœur :
  1. La règle `font-size: calc(1em * var(--echelle-mono, 1))` passe dans **`@layer base`** : le
     texte en chasse fixe **sans** taille écrite garde la taille de son parent multipliée par le
     curseur (C2) ; une taille écrite (couche `utilities`) l'emporte désormais (C1). Elle reste
     après `@import "tailwindcss"`, donc après le `font-size: 1em` que le préambule de Tailwind
     donne à `code, kbd, samp, pre` : même couche, même poids, la dernière gagne (C4).
  2. Dans la même couche, sur les mêmes sélecteurs, **les 19 paliers redéclarés** —
     `--text-ui-7` à `--text-ui-12`, `--text-xs`, `--text-sm`, `--text-base`, `--text-lg`,
     `--text-xl` à `--text-9xl` — chacun égal à son expression d'origine **multipliée par
     `var(--echelle-mono, 1)`**. Comme la taille de Tailwind lit la variable sur l'élément, elle
     lit le palier multiplié (C3). Les hauteurs de ligne ne sont pas redéclarées (hors champ).
  3. Le commentaire de la règle (il prétend « composer ») et la table des bandes (l. 75–81)
     sont réécrits.
- **Les tailles en pixels à côté de `font-mono`** : sept lignes relevées (`text-[14px]`,
  `text-[18px]`, `text-[12px]`…). Elles obéiront à leur taille (C1) ; pour suivre le curseur
  (C3), elles s'écrivent `text-[length:calc(14px*var(--echelle-mono,1))]` — même taille à 1.
  L'inventaire (T1) donne la liste exacte.
- **Un essai neuf `electron/paliersDeLaChasseFixe.test.ts`** (écrit d'abord pour `src/theme/` :
  `index.css` y est illisible — `?raw`, `node:fs` et `import.meta.glob` y ont échoué, dit
  `bandesDeTaille.test.ts` ; les gardes qui lisent le disque vivent dans `electron/`, comme
  `couleursBrutes.test.ts`) : il lit `index.css` et vérifie que chaque `--text-…` de `@theme` a son
  jumeau, égal à la même expression × `var(--echelle-mono, 1)` (C9).
- **Un e2e neuf `e2e/inventaireDesChiffres.spec.ts`** sur le modèle de
  `ecransDeReference.spec.ts` (même lanceur `lancerGmOs`, campagne témoin, heure figée,
  1440 × 900, les 20 panneaux de `LES_PANNEAUX`) : pour chaque panneau, chaque élément en chasse
  fixe — son chemin, ses classes, un extrait de son texte, sa taille calculée. Écrit dans un
  fichier JSON hors du dépôt (`GMOS_SORTIE_INVENTAIRE`, défaut dans `output/`). Une seconde
  partie mesure C1 à C5 sur des éléments témoins posés dans la page (`font-mono text-5xl` dans
  un parent `text-sm`, un `font-mono` sans taille, un `code`, le curseur porté à 1,5 par
  `--echelle-mono` sur la racine, les autres bandes inchangées).
- **`e2e/ecransDeReference.spec.ts`** : réutilisé tel quel — comparer après correction
  (C7), régénérer (`--update-snapshots`) seulement après la relecture de David.
- **Clock-OS** : son contournement (la taille sur l'enveloppe) n'est pas touché.
- **Guide `documentation/User Guides/93-Reglages-et-theme-du-jeu.md`**, table des bandes (C10).

### Données : qui lit, qui écrit

- **`--echelle-mono`** : écrite par le thème de l'interface (`themeDeLInterface.ts`,
  `BANDES_DE_TAILLE`, réglage `scale-mono`, statut « LU » au contrat du thème) sur la racine ;
  lue par la seule règle de `index.css`. Le chantier ne change ni l'écrivain ni le réglage
  enregistré : seulement ce que la feuille en fait.
- **Les paliers `--text-…`** : posés par `@theme` sur la racine, lus par les tailles de Tailwind
  et par quelques `var(--text-…)` écrits à la main. Les jumeaux sont posés sur le texte en chasse
  fixe et **hérités par ses descendants** : un enfant d'un élément `font-mono` qui porte sa propre
  taille suit aussi le curseur. C'est cohérent (la famille de caractères s'hérite de même) ; à 1,
  rien ne change.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : le Player Hub, le projecteur et les tablettes lisent la même feuille :
  ils changent de même. L'inventaire mesure la fenêtre du meneur ; les tablettes sont dans
  l'essai de David (C8) et dans les captures `e2e` existantes de la tablette, à relancer en T3.
- [x] Chemin de données : non concerné.
- [x] Textes affichés : aucun texte ni clé i18n neufs.
- [x] **Les deux régimes (atelier / table)** et la racine à 85 % : les paliers sont en `rem` et la
  règle en `em` ; la correction ne touche ni la racine ni les régimes. L'inventaire se mesure
  dans le régime par défaut ; le régime « table » est dans l'essai de David.
- [x] Double multiplication : un `font-mono` sans taille **dans** un `font-mono` se multiplie
  deux fois quand le curseur ≠ 1 — c'est déjà le cas aujourd'hui ; non changé, noté.
- [x] Échap et surcouches : non concernés.
- [x] Écran neuf : aucun, pas de prompt Stitch.

### Essais

- `npx vitest run --maxWorkers=4 src/theme` (dont l'essai des jumeaux), `npx tsc -b`, eslint.
- `npm run build`, puis `npx playwright test e2e/inventaireDesChiffres.spec.ts --reporter=list`
  avant et après la correction, et `npx playwright test e2e/ecransDeReference.spec.ts` (comparer,
  sans régénérer) — sous Bash, `unset ELECTRON_RUN_AS_NODE`.
- La suite complète après chaque tâche qui touche `src/`.

## Tâches

- [x] T1 · L'inventaire, avant — `e2e/inventaireDesChiffres.spec.ts` (partie inventaire) sur la
      construction d'aujourd'hui ; et `ecransDeReference.spec.ts` comparé, pour savoir si la
      référence est à jour **avant** de toucher quoi que ce soit (un écart préexistant serait
      noté, pas imputé au chantier)
      couvre C6 (moitié « avant ») · essai : les deux e2e · touche `e2e/` seulement
      **Fait le 13/12** (« Enchaîne T1, GM-OS est fermé », lancé après le push de `d6897428`, dont
      la validation venait de reconstruire `dist/` sur le code du jour). `e2e/inventaireDesChiffres.spec.ts`
      relève, sur les 20 panneaux, chaque texte en chasse fixe visible : taille mesurée, taille
      **écrite** (celle que sa classe donne à un témoin hors chasse fixe), taille du parent ; et
      la capture de chaque panneau. Sortie hors du dépôt : `output/inventaire-des-chiffres/avant.json`
      et `avant/*.png`. Deux passages, résultat identique. eslint vert.
      **Ce que dit le relevé** : **136** éléments en chasse fixe sur ces écrans, **103** avec une
      taille écrite, et **les 103** s'affichent à la taille de leur parent (13,6 px presque
      partout, la racine à 85 %), jamais à la leur. Tailles écrites : `text-ui-10` (35),
      `ui-7` (20), `ui-8` (17), `xs` (12), `ui-9` (8), `sm` (4), `lg` (3), `ui-11` (3), `3xl` (1).
      **La correction en fera donc rapetisser presque tous** — de 13,6 px à 7–10 px pour les
      étiquettes — et grandir un seul (`text-3xl`, 13,6 → 25,5 px). Ce sont leurs tailles
      **d'avant le 05/09** : le commit `7dd541f3` a converti `text-[7px] font-mono` en
      `text-ui-7 font-mono` à valeur identique **et** posé la règle le même jour ; avant lui, ces
      tailles s'affichaient. Le relevé ne couvre que les panneaux du meneur sur la campagne
      témoin (136 éléments pour ≈ 345 lignes de code) : la fiche, le combat en séance et la
      tablette restent à l'essai de David (C8).
      **Les captures de référence ne servent pas aujourd'hui** : `ecransDeReference.spec.ts`
      comparé → **40 échecs sur 40 avant toute modification**, toutes en 1 440 × 900 rendus pour
      1 441 × 901 attendus — l'écran principal n'est pas le Zenbook à 200 %, le cas que l'essai
      décrit lui-même. D'où la capture prise par l'inventaire : avant et après se comparent sur la
      même machine (T3). La régénération des références (T4) demandera l'écran du Zenbook en
      principal, ou sera laissée de côté — à dire à David.
- [x] T2 · La règle corrigée — `src/index.css` (couche `base`, 19 paliers jumeaux, commentaire et
      table des bandes) ; les tailles en pixels à côté de `font-mono` réécrites pour suivre le
      curseur ; `src/theme/paliersDeLaChasseFixe.test.ts` ; la partie « témoins » de l'e2e
      couvre C1, C2, C3, C4, C5, C9 · essais : l'essai des jumeaux (rouge d'abord : aucun
      jumeau), les témoins de l'e2e (rouges sur la construction d'aujourd'hui : `text-5xl` vaut
      la taille du parent) · touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T2, GM-OS est fermé »). `src/index.css` : la règle passe
      dans `@layer base`, avec les 19 paliers redéclarés × `var(--echelle-mono, 1)` (écrits par
      script depuis `@theme`, pour ne rien recopier à la main) ; commentaire réécrit, table des
      bandes complétée. La garde est `electron/paliersDeLaChasseFixe.test.ts` (23 essais : 21
      rouges avant, la règle introuvable et les 19 jumeaux absents). Les témoins de
      `e2e/inventaireDesChiffres.spec.ts` : rouges sur la construction d'avant (`font-mono
      text-5xl` = 11,9 px, la taille de son parent `text-sm`, au lieu de 40,8), verts après —
      taille écrite, taille héritée, `code` et `kbd`, curseur à 1,5 sur tous les chiffres, autres
      bandes immobiles. Les sept tailles en pixels de la tablette ne sont pas touchées (décision
      ci-dessus). Vérifié : `npx tsc -b`, eslint, contre-épreuve de la garde 5/5 et **dans
      l'application** 3/3 (une construction par mutation : sans jumeaux, règle hors couche, sans
      règle de base), `npm run build`, suite complète verte (1 116 fichiers, 13 165 essais).
- [x] T3 · L'inventaire, après — l'inventaire relancé sur la construction corrigée, la
      différence rendue en
      `documentation/Planning/2026-12-13-taille-des-chiffres-font-mono/inventaire.md` (par
      panneau : élément, taille avant, taille après) ; `ecransDeReference.spec.ts` comparé,
      les images des panneaux qui divergent rendues à David ; les captures de la tablette
      relancées
      couvre C6, C7 (moitié « avant relecture ») · **s'arrête pour la relecture de David**
      **Fait le 13/12** (« Enchaîne T3, GM-OS est fermé »), sur la construction corrigée de T2.
      Relevé « après » : 136 éléments, 103 avec une taille écrite, **0** affiché à une autre
      taille que la sienne ; les écrans se correspondent élément pour élément ; **les 103 changent
      et eux seuls** — aucun texte sans taille écrite ne bouge. Les captures diffèrent de 0,02 à
      1,7 % des pixels. Rendu à David : [`inventaire.md`](2026-12-13-taille-des-chiffres-font-mono/inventaire.md)
      (deux éléments communs à tous les panneaux — l'heure `--:--` de la barre latérale, 13,6 →
      7 px, et le volume `100%` de l'en-tête, 13,6 → 10 px —, puis panneau par panneau) et une
      planche de vignettes avant / après par panneau qui change en propre (13 `.jpg` dans le même
      dossier, les zones agrandies ×2). Les captures de référence ne sont pas comparées : elles
      échouaient toutes avant (T1). La tablette : `calendrierSurLaTablette` vert ;
      `accueilDeLaTablette` rouge **pour une raison sans lien** — deux liens « Changer de rôle »
      dans la page depuis le 25/11 (`4cb835d3`), noté au § 1 bis du registre. Pas de capture
      « avant » de la tablette : elle reste à l'essai de David (C8).
      **En attente de la relecture de David.** Ce qui saute aux yeux sur les vignettes : les
      étiquettes `ui-7` et `ui-8` (l'heure de la barre latérale, « SESSION SEULEMENT », les
      `PAD_01`… d'Effets Sonores) deviennent très petites — ce sont leurs tailles d'avant le
      05/09 ; le minuteur de Clock-OS grandit (13,6 → 25,5 px).
- [x] T4 · Après la relecture — les retouches qu'il demande, élément par élément (s'il en
      demande) ; puis les captures de référence régénérées (`--update-snapshots`) et relues
      couvre C7 · essai : `ecransDeReference.spec.ts` vert après régénération · touche src/ ⛔
      si retouche
      **Retouches : aucune** (13/12, « J'accepte tel quel, enchaîne T4 ») — rien n'est écrit
      dans `src/`. **La régénération attend l'écran** : le 13/12, l'écran principal est l'écran
      externe 1 920 × 1 080, pas le Zenbook à 200 % ; des références prises ainsi sortiraient en
      1 440 × 900 et échoueraient toutes dès le retour du Zenbook en principal. Et elles datent du
      **13/10** (`b4db92f5`) : 250 commits ont touché `src/` depuis. La régénération ne montrera
      donc pas le seul effet de ce chantier : elle pose une nouvelle base, à relire écran par
      écran (40 images). L'effet du chantier, lui, est déjà établi par l'inventaire (T3).
      **Régénération laissée de côté** (David, 13/12 : « Laisse la régénération de côté,
      enchaîne T5 ») : C7 est couvert par l'inventaire seul ; les références périmées depuis le
      13/10 sont notées au § 1 bis du registre.
      **Régénérées le 13/12, plus tard** (David a remis le Zenbook en écran principal) : 20
      écarts relus image par image, tous issus de changements livrés, dont les chiffres en
      chasse fixe de ce chantier ; `--update-snapshots` puis contrôle **40 sur 40** (registre,
      § 1 bis, entrée des captures périmées).
- [x] T5 · Le guide 93 (table des bandes : « Chiffres et code » multiplie toutes les tailles en
      chasse fixe ; le défaut corrigé, daté), le registre § 353 et cette spécification
      couvre C10 · essai : `electron/guidesDuManuel.test.ts` · documentation seulement
      **Fait le 13/12** (« Laisse la régénération de côté, enchaîne T5 »). Guide 93, « Les
      tailles de texte, bande par bande » : la ligne **Chiffres et code** dit que le curseur
      multiplie la taille que chaque chiffre a déjà ; un encadré daté dit le défaut du 05/09 au
      13/12, ce qui a rapetissé ou grandi, que c'est le curseur qu'on monte si les étiquettes
      sont trop petites, et l'exception de la tablette. Aucune autre mention du curseur dans le
      manuel ni dans `docs/`. Vérifié : `guidesDuManuel.test.ts` et `paliersDeLaChasseFixe.test.ts`
      verts (33 essais).
- [ ] T6 · Essai de David — le cockpit en séance, une fiche, le combat, une tablette ; le
      curseur « Chiffres et code » bougé puis remis — couvre C8 · **à essayer par David**

## Analyse

- 13/12 — relecture croisée du quoi, des décisions, du plan et des tâches :
  - Chaque critère a sa tâche et son essai : C1–C5, C9 → T2 ; C6 → T1 et T3 ; C7 → T3 et T4 ;
    C10 → T5 ; C8 → T6 (à l'écran par David).
  - Aucune tâche sans critère.
  - Aucune contradiction avec une décision de David : les bandes du 05/09 restent quatre et se
    multiplient toujours avec « Échelle du texte » ; le réglage enregistré n'est pas touché
    (AGENTS.md : aucune donnée de David). Les captures de référence ne sont régénérées qu'après
    sa relecture — la règle de `ecransDeReference.spec.ts` (« une capture qu'on régénère sans la
    lire ne teste plus rien »).
  - Aucun `[À TRANCHER]` restant.
  - `git status` du 13/12 : `src/index.css`, `e2e/`, le guide 93 et `src/theme/` sont propres ;
    aucun n'est chez Codex.
  - **Écart corrigé en écrivant** : le premier quoi ne disait rien des tailles en pixels écrites à
    côté de `font-mono` ; elles ne lisent pas de palier, le curseur ne les atteindrait pas. Elles
    entrent dans T2 (C3).
  - **Point de vigilance** : les jumeaux s'héritent ; un descendant d'un élément en chasse fixe qui
    porte sa propre taille suivra le curseur. Sans effet à 1 ; l'inventaire (T3) le montrerait
    s'il touchait un écran à une autre valeur.

## Revue du code (13/12)

Demande de David (13/12) : « Fais la revue du code de § 352 et § 353 », puis « Corrige les
points 1 à 3, GM-OS est fermé ».

- **Point 1 · Le code des documents Markdown ne suivait plus le curseur** (contraire à C4). Le
  greffon typographique écrit ses tailles de code — `.prose :where(code)` à 0,875 em, `pre`,
  `kbd`, le code des titres, pour six variantes — dans une couche Tailwind postérieure à
  `base`. Hors couche, l'ancienne règle les écrasait ; rangée dans `base` par T2, elle perdait.
  Les témoins de T2 ne mesuraient rien dans un `.prose` : ils ne l'ont pas vu. **Corrigé** dans
  `tailwind.config.js` : `theme.extend.typography` redonne au greffon chacune de ses tailles en
  `em`, **lue dans son propre fichier de styles** et multipliée par `--echelle-mono` — ses
  proportions restent les siennes, aucun nombre recopié ; le code d'un `pre` (`inherit`) ne
  compte qu'une fois. La fusion garde tous ses autres styles (vérifié dans la feuille construite).
- **Essais** : `electron/paliersDeLaChasseFixe.test.ts` compare chaque taille du greffon à celle
  de la configuration (30 cas, rouges avant) ; les témoins de `e2e/inventaireDesChiffres.spec.ts`
  mesurent du code, un `kbd` et un `pre` dans `.prose` et `.prose-sm` (rouges avant : le code
  restait à 11,9 px au curseur 1,5, au lieu de 17,85) — proportion du greffon gardée, ×1,5 au
  curseur, le code d'un `pre` égal au `pre`. Contre-épreuve dans l'application : sans la ligne
  `typography`, construction refaite, témoins rouges.
- **Constats écartés ou laissés** : les hauteurs de ligne ne suivent pas le curseur (hors champ
  décidé) ; un texte non mono dans un conteneur `font-mono` suit le curseur (l'inventaire n'en
  a trouvé aucun) ; hors `.prose`, un `code` dans un `pre` est multiplié deux fois par le curseur
  (depuis le 05/09, invisible au curseur 1) — noté au § 1 bis.
