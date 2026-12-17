---
title: "Les icônes des notions de jeu (santé mentale, humanité, promotion) — spécification, 06/12/2026"
date: 2026-12-06
type: chantier
jeux: []
modules: []
---
# Les icônes des notions de jeu (santé mentale, humanité, promotion) — spécification, 06/12/2026

> Demande de David (06/12), en traitant la ligne 12 du registre (refonte de l'interface, « À trancher
> par David : les noms d'icônes absents du contrat, santé mentale (Cthulhu Hack), humanité et
> promotion (Blade Runner) ») : il choisit **« Les trois noms propres aux jeux »**.
> État : clos — T1 à T7 faits le 06/12, T8 (réimport et essai à l'écran) fait par David le 06/12 — registre § 322

## Ce que GM-OS fait déjà

- Un thème de jeu remplace des icônes de GM-OS parmi une **liste gelée de noms** (contrat v1.7,
  § 9 du cahier des charges ; `NOMS_D_ICONES`, `src/theme/contratDuTheme.ts`) : trente noms, les
  modules puis huit notions de jeu (PJ, santé, initiative, indice, butin, lieu, scène, Oracle). Un
  nom hors de la liste est écarté et dit (`chargerLesIcones`, `src/theme/icones.ts`).
- Le composant `Icone` (`src/components/socle/Icone.tsx`) montre le dessin du jeu s'il existe, sinon
  l'icône de GM-OS (`repli`) : **une icône a toujours un repli**.
- La santé seule a une place : le bloc « État de santé » (`EtatDeSante.tsx`, `<Icone nom="sante">`).
- **Cthulhu Hack** : la santé mentale est une jauge suivie par le pilote 1.2.0
  (`statsToTrack` : `mentalHealth`, « Santé Mentale », ressource à dé d'usure). Elle s'affiche sur la
  carte de combat et dans la fiche, **sans icône**.
- **Blade Runner** : `pointsHumanite` (« Points d'Humanité ») et `pointsPromotion` (« Points de
  Promotion ») sont deux champs de la fiche du pilote 2.1.0 ; ils ne paraissent que dans l'éditeur
  de fiche. Le 10/10 (§ 134), les dix icônes du thème Blade Runner ont été dessinées ; `humanite` et
  `promotion`, absents de la liste, ont été « signalés, jamais inventés ».

## Le quoi

### Parcours

1. David ouvre une campagne **Cthulhu Hack** : sur la carte de combat d'un investigateur, la jauge
   « Santé Mentale » porte une icône de santé mentale, dessinée dans le style du thème Cthulhu Hack ;
   la même icône précède le champ dans la fiche.
2. David ouvre une campagne **Blade Runner** : dans la fiche d'un enquêteur, « Points d'Humanité » et
   « Points de Promotion » portent chacun leur icône, dans le style du thème Blade Runner.
3. Un autre jeu, sans ces icônes dans son thème, dont le pilote déclare l'un de ces noms sur un champ :
   l'icône de GM-OS (le repli) s'affiche au même endroit.
4. RPG Theme Builder (ChatGPT) apprend les trois noms par le cahier des charges v1.8 et peut les
   dessiner pour un nouveau thème.

### Critères d'acceptation

- C1 · Le contrat porte trois noms neufs, `sante-mentale`, `humanite`, `promotion`, avec ce qu'ils
  désignent ; la version passe à 1.8 ; un thème v1.7 reste valide. — essai (`validationDuTheme`,
  `icones`)
- C2 · Un champ de la fiche d'un pilote peut déclarer `icone: '<nom>'` (un nom du § 9). — essai
- C3 · Partout où GM-OS affiche le libellé d'un champ qui déclare une icône, l'icône le précède :
  carte de combat (jauges suivies, jauges du pilote, dés de ressource), bloc « État de santé »,
  éditeur de fiche, et les autres lecteurs trouvés à T1. — essai par lecteur
- C4 · Sans dessin du thème, l'icône de GM-OS (repli) s'affiche ; avec le dessin, il la remplace. — essai
- C5 · Un nom d'icône inconnu sur un champ n'affiche rien et ne casse rien ; la Forge le signale. — essai
- C6 · Trois SVG originaux : `sante-mentale` dans le thème de Cthulhu Hack, `humanite` et `promotion`
  dans celui de Blade Runner, dans le style des icônes existantes du thème, conformes au § 8
  (`currentColor`, sans script, moins de 20 Ko). — essai (`validationDuTheme`) et planche à montrer
  à David avant de livrer
- C7 · Pilotes Cthulhu Hack 1.3.0 et Blade Runner 2.2.0 : seuls changements, l'icône sur les trois
  champs ; livrés dans `Export Dirvers/corriges/`. — essai (lecture du pilote) ; réimport par David
- C8 · Cahier des charges v1.8 (dépôt et copie de RPG Theme Builder), manuels 53 et 54 des deux
  jeux, synthèse des pilotes. — relecture
- C9 · À l'écran : les trois icônes, à leur place, dans les deux jeux. — à l'écran par David

### Hors champ

- Toute autre notion de jeu (stress, Choc, Sang-froid, Humanité de Vampire…) : la règle C2 le
  permettra, mais sans nom neuf au contrat cette fois.
- Une case « Points » neuve pour Blade Runner hors de la fiche (écartée par David, 06/12).
- Deviner l'icône au nom du champ (écarté par David, 06/12 : « le pilote le déclare »).

### Ce que David garde

- Rien de neuf à sauvegarder : l'icône voyage dans le pilote (`sheetTemplate`) et le dessin dans le
  thème (`docs/systems/<jeu>/theme/`), tous deux déjà exportés et sauvegardés.

## Décisions

- 06/12 — David : « Les trois noms propres aux jeux » → `sante-mentale`, `humanite`, `promotion`
  entrent au contrat (v1.8).
- 06/12 — David : « Partout où le champ s'affiche » → l'icône suit le champ, pas un écran.
- 06/12 — David : « Le pilote le déclare » → `icone` sur le champ de la fiche du pilote ; deux
  pilotes à réimporter.
- 06/12 — David : « Moi, dans le style du thème » → je dessine les trois SVG, planche montrée avant.
- 06/12 — David : « Oui je valide » (le plan et les replis de GM-OS : `Brain` pour la santé
  mentale, `HeartHandshake` pour l'humanité, `Award` pour la promotion), « gm os est ferme ».

## Le comment

### Fichiers et réutilisation

- `src/theme/contratDuTheme.ts` : trois entrées à `NOMS_D_ICONES` (bloc « notions de jeu »),
  `VERSION_DU_CONTRAT` 1.8. `icones.ts` et `validationDuTheme.ts` lisent la liste : rien d'autre.
- `src/data/defaultSheetTemplates.ts` : `SheetField.icone?: string`.
- Un petit composant ou une fonction `IconeDuChamp` (champ → `<Icone nom repli>` ou rien), qui porte
  la table des replis ; réutilise `Icone`.
- Les lecteurs du libellé (T1 les recense) : `CombatCard.tsx` (jauges suivies l. ~886, jauges du
  pilote, `deDeRessource`), `EtatDeSante.tsx`, le rendu d'un champ dans `CharacterSheetEditor.tsx`.
- `src/modules/forge/rules/controlesDuPilote.ts` : un `icone` hors du § 9 est signalé.
- `docs/systems/cthulhu hack/theme/icones.json` et `icones/sante-mentale.svg` ;
  `docs/systems/blade-runner/theme/icones.json`, `icones/humanite.svg`, `icones/promotion.svg`.
- `documentation/Architecture/Cahier-des-charges-theme-de-jeu.md` § 9 et historique (v1.8), et sa
  copie `outils/rpg-theme-builder/skills/instructions/references/`.
- Pilotes : `corriges/Cthulhu-Hack-1.2.0` → 1.3.0, `corriges/Blade-Runner-2.1.0` → 2.2.0.

### Données : qui lit, qui écrit

- `SheetField.icone` : écrit par le pilote (import), par la Forge (si elle reforge une fiche) ; lu par
  les seuls rendus de libellé. Aucun magasin neuf, aucune écriture neuve.
- Le thème : lu par `chargerLesIcones` ; rien ne l'écrit dans GM-OS (l'atelier de thème ne touche pas
  aux icônes).

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : rien n'est écrit, lecture seule.
- [x] Chemin de données : rien dans `electron/`.
- [x] Tablettes : la fiche du Hub (`HubCharacterSheet.tsx`) est un lecteur ; l'apparence envoyée aux
      tablettes porte les icônes du thème (`apparenceTablettes.ts`, champ `icones`, posé par
      `useThemeDuJeu.ts`), donc les mêmes variables CSS — vérifié dans le code le 06/12.
- [x] Deux ports : sans objet.
- [x] Textes : aucun texte neuf affiché (l'icône est `aria-hidden`) ; tailles reprises du libellé.
- [x] Échap et surcouches : sans objet.

### Écran : prompt Stitch

Sans objet : aucun écran ni section neuf, une icône devant des libellés existants (décision « partout
où le champ s'affiche »). La planche des trois SVG tient lieu de dessin à valider (C6).

### Essais

`npx vitest run --maxWorkers=4` sur `src/theme`, `src/components/socle`, `src/modules/combat`, les
composants de la fiche touchés et `src/modules/forge/rules` ; `npx tsc -b` ; eslint ; capture des
deux jeux (`e2e/capturesDesJeux.spec.ts`, `--grep` sur chaque jeu) pour les manuels.

## Tâches

- [x] T1 · Recenser les lecteurs du libellé d'un champ (carte de combat, santé, fiche, Hub, tablette
      du meneur) — couvre C3 · essai : liste écrite ici · lecture seule
      **Fait le 06/12** : la fiche du meneur (`SheetFields.tsx` : nombre, jauge, texte, case, liste,
      zone de texte, échelle ; `CharacterSheetEditor.tsx` : formule ; `ChampDuReferentiel.tsx`), la
      fiche d'un PNJ (`NpcDetail.tsx`, six rendus), la fiche sur la tablette (`HubCharacterSheet.tsx`),
      la carte de combat (`CombatCard.tsx` : dé de ressource, jauges du pilote en trois styles, jauges
      suivies) et la fiche du combattant (`FicheDuCombattant.tsx`). Le bloc « État de santé » ne montre
      que la santé principale, qui a déjà son icône `sante` : inchangé. Écartés : les menus (`<option>`
      ne porte pas d'icône), les éditeurs de gabarit et de pilote, la revue de la Forge.
- [x] T2 · Contrat v1.8 : trois noms, version ; `SheetField.icone` ; `IconeDuChamp` et ses replis —
      couvre C1, C2, C4 · essais : `icones.test.ts`, `validationDuTheme.test.ts`, test du composant
      · touche src/ ⛔
      **Fait le 06/12** : `NOMS_D_ICONES` + `sante-mentale`, `humanite`, `promotion`, `VERSION_DU_CONTRAT`
      1.8 ; `SheetField.icone` ; `theme/iconesDesChamps.ts` (`iconeValide`, `iconeDuChampDuGabarit`) ;
      `components/socle/IconeDuChamp.tsx`. Essai `IconeDuChamp.test.tsx` (6 cas).
- [x] T3 · L'icône devant le libellé, chez chaque lecteur de T1 — couvre C3 · essai par lecteur ·
      touche src/ ⛔
      **Fait le 06/12** chez chaque lecteur de T1. Essais : `combat/components/iconeDesJauges.test.tsx`
      (6 cas : trois styles, jauge suivie, dé d'usure, champ sans icône),
      `session/components/fields/iconeDesChamps.test.tsx` (14 cas : sept rendus, avec et sans icône),
      un cas dans `FicheDuCombattant.test.tsx`. `NpcDetail`, `HubCharacterSheet`, `ChampDuReferentiel`
      et la formule posent le même composant, sans essai propre (vérifiés par `tsc -b`).
- [x] T4 · La Forge signale un `icone` inconnu — couvre C5 · essai `controlesDuPilote.test.ts` ·
      touche src/ ⛔
      **Fait le 06/12** : avertissement « absente du § 9 », avec les noms possibles ; un cas dans
      `controlesDuPilote.test.ts`. La Forge ne propose pas l'icône au modèle : elle se déclare à la main
      dans le pilote. **Vérifié (T2 à T4)** : `src/modules/combat`, `session`, `forge`, `src/components`,
      `src/theme` 4 853/4 853 (484 fichiers) ; `npx tsc -b` 0 ; eslint 0.
- [x] T5 · Trois SVG dessinés, planche montrée à David — couvre C6 · essai `validationDuTheme` sur les
      deux thèmes
      **Dessiné le 06/12** : `docs/systems/cthulhu hack/theme/icones/sante-mentale.svg` (une tête de
      profil, une spirale à la place de la pensée), `docs/systems/blade-runner/theme/icones/humanite.svg`
      (une empreinte digitale) et `promotion.svg` (deux chevrons de grade), ces deux-là dans les coins en
      équerre des icônes Blade Runner ; `icones.json` des deux thèmes. `npm run theme:valider` :
      ACCEPTÉ, contrat v1.8, 0 erreur (les 4 avertissements de Cthulhu Hack sont ses couleurs,
      antérieurs). Planche : `visuels/icones-des-notions-2026-12-06/planche.png`. **Validée par David le
      06/12** : « Oui je valide finis le travail ».
- [x] T6 · Pilotes Cthulhu Hack 1.3.0 et Blade Runner 2.2.0 dans `corriges/` — couvre C7 · essai :
      relecture du `state.json`
      **Fait le 06/12** par `outils/icones-des-notions/poser_les_icones.py <jeu> <export> <sortie>`, sur
      les exports de David : `Export Dirvers/corriges/Cthulhu-Hack-1.3.0.gmos-driver` (depuis
      `CH_driver_gmos_1794393275061`, 1.2.0 ; `mentalHealth` → `sante-mentale`) et
      `Export Dirvers/corriges/Blade-Runner-2.2.0.gmos-driver` (depuis
      `Blade Runner_driver_gmos_1794393351317`, 2.1.0 ; `pointsHumanite` → `humanite`,
      `pointsPromotion` → `promotion`). Écart des `state.json` relu : la version et les clés `icone`, rien
      d'autre.
- [x] T7 · Cahier des charges v1.8 (et sa copie), manuels 53 et 54, captures, synthèse des pilotes —
      couvre C8
      **Fait le 06/12** : `Architecture/Cahier-des-charges-theme-de-jeu.md` v1.8 (en-tête, trois lignes
      au § 9 et leur paragraphe, squelette, historique), copie identique dans
      `outils/rpg-theme-builder/skills/instructions/references/` ; `54-Jeu-Blade-Runner.md` (pilote
      2.2.0, section « Les icônes de l'Humanité et de la Promotion ») ; `54-Jeu-Cthulhu-Hack.md` (pilote
      1.3.0, section « L'icône de la Santé mentale ») ; une ligne au 53 (« Le reste ») ; synthèse des
      pilotes (sections et vue d'ensemble des deux jeux). `e2e/capturesDesJeux.spec.ts` photographie
      tout champ qui déclare une icône (onglet « Formulaire ») : e2e Blade Runner 1/1, Cthulhu Hack 1/1,
      avec chacun son seul pilote corrigé ; trois captures `jeu-blade-runner-icone-humanite.jpg`,
      `…-promotion.jpg`, `jeu-cthulhu-hack-icone-sante-mentale.jpg` dans `User Guides/captures/`.
- [x] T8 · Réimport des deux pilotes et vue des trois icônes — couvre C9 · à essayer par David
      David, le 06/12 : « Je vais reimporter plus tard ».

## Analyse

- 06/12 — relecture croisée :
  - chaque critère a sa tâche : C1, C2, C4 par T2 ; C3 par T1 et T3 ; C5 par T4 ; C6 par T5 ; C7 par
    T6 ; C8 par T7 ; C9 par T8 (à l'écran par David) ;
  - aucune tâche sans critère ;
  - aucune contradiction avec AGENTS.md : rien dans `electron/`, pilotes livrés dans
    `Export Dirvers/corriges/` avec un lien vers AGENTS.md dans les consignes de réimport, le thème
    reste une sortie de RPG Theme Builder dont seul le cahier change (les trois SVG sont un ajout au
    paquet existant, comme les dix de Blade Runner le 10/10) ;
  - `[À TRANCHER]` de périmètre : aucun ; un détail à valider, les trois replis ;
  - `git status` : aucun fichier du plan n'est modifié par un autre agent (06/12).
