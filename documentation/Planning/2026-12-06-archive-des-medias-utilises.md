---
title: "L'archive des médias prend ce que la campagne utilise — spécification, 06/12/2026"
date: 2026-12-06
type: chantier
jeux: []
modules: []
---
# L'archive des médias prend ce que la campagne utilise — spécification, 06/12/2026

> Demande de David (06/12), ligne 78 du registre : à la question « que doit prendre l'archive des
> médias ? », réponse « **Ajouter ce qu'elle utilise** ».
> Origine : la question ouverte du [chantier des archives](2026-10-18-chantier-archives-de-campagne.md)
> après le second essai de David, le 19/10 : « un portrait de PNJ non étiqueté part dans le `.gmos`
> mais pas dans le `.gmos-medias`. Proposé : y ajouter tout ce que la campagne utilise. »
> État : clos — T1 à T4 faits le 06/12, T5 essayé par David le 06/12 — registre § 323

## Le quoi

### Parcours

1. **Emporter les médias d'une campagne.** David, dans la bibliothèque des campagnes, choisit
   « Exporter les médias » sous la carte de « À la claire fontaine ». L'archive `.gmos-medias` emporte
   les médias étiquetés pour la campagne, comme aujourd'hui, **et aussi** ceux que la campagne
   désigne sans les étiqueter : le fond de la campagne, les portraits des PNJ, les portraits et
   jetons des personnages, les cartes de l'Atlas, les images du wiki, les médias des indices. Le
   bilan de l'export dit combien sont partis parce que la campagne les utilise.
2. **Les retrouver dans une autre campagne du même univers.** David importe l'archive dans une
   nouvelle campagne. Les portraits et cartes y entrent, étiquetés pour elle, sous leur
   identifiant. Un média déjà présent sur le poste reçoit seulement l'étiquette : pas de doublon.

### Critères d'acceptation

- C1 · Un média du Media Hub que la campagne désigne sans l'étiqueter part dans l'archive des
  médias. Cela vaut pour chaque usage que l'archive de campagne connaît déjà : fond de la campagne,
  portrait de PNJ, portrait et jeton de personnage, carte de l'Atlas, image du wiki, média
  d'indice — essai.
- C2 · Un média ni étiqueté, ni désigné par la campagne, ne part pas : un portrait utilisé par une
  autre campagne reste sur le poste — essai.
- C3 · L'archive des médias et l'archive de campagne lisent **la même liste** de ce que la campagne
  utilise : un usage ajouté plus tard à l'une l'est à l'autre — essai (même ensemble de références
  sur un état d'essai).
- C4 · Le bilan de l'export compte les médias partis **sans étiquette** (« dont N utilisés sans
  étiquette »). Un média désigné mais absent du Media Hub est compté parmi les introuvables, avec
  son usage (« portraits de PNJ ») — essai.
- C5 · À l'import dans une autre campagne, un média entré ainsi garde son identifiant et reçoit
  l'étiquette de la campagne choisie ; déjà présent, il n'est pas doublé — essai.
- C6 · Sur une campagne de David, un portrait de PNJ non étiqueté part dans le `.gmos-medias` et
  revient dans une autre campagne — à l'écran par David.

### Hors champ

- **Les fichiers du disque** désignés par la campagne (un portrait posé par un chemin, pas par le
  Media Hub) : l'archive des médias ne copie que les fichiers des sons et des musiques, que leurs
  pads retrouvent à l'import. Un portrait copié n'aurait rien qui pointe vers lui dans la campagne
  d'arrivée. Il continue de partir avec l'archive de campagne `.gmos`.
- Les liens distants (`http`, `data:`) : ni l'une ni l'autre archive ne les copie.
- Image-OS : sa règle du 19/10 ne change pas (moments, diaporamas, images étiquetées).
- Ce qui ne s'archive pas, par décision de David du 19/10 : cartes de Map-OS hors Atlas, tables,
  calendriers, paquets de cartes, ambiances et playlists sans étiquette.
- Aucun écran neuf : l'export et l'import gardent leurs fenêtres ; seul le texte du bilan change.

### Ce que David garde

- L'export **lit** seulement : il n'étiquette rien dans la campagne d'origine.
- L'import ajoute l'étiquette de la campagne choisie, comme aujourd'hui ; rien n'est retiré à une
  autre campagne. La sauvegarde avant import (lot E4) reste en place.

## Décisions

- 19/10 — David : Image-OS entre dans l'archive des médias pour « ce que la campagne utilise »
  (option 2) ; cartes, tables, calendriers et bibliothèque commune ne s'archivent pas. Non rouvert.
- 06/12 — David : « Ajouter ce qu'elle utilise » → l'archive des médias prend aussi les médias
  désignés sans étiquette ; à l'import, ils reçoivent l'étiquette de la campagne cible.
- 06/12 — périmètre lu dans le code, sans question restante : « ce qu'elle utilise » = la liste de
  l'archive de campagne (`collectAssetPaths`), réduite aux médias du Media Hub (voir Hors champ). Il
  n'existe pas de champ « image » dans les fiches (`SheetFieldType`) : les « images des fiches » sont
  les portraits et jetons.

## Le comment

### Fichiers et réutilisation

- `src/modules/system/archive/archiveDesMedias.ts` — `rassemblerLesMedias` reçoit en plus
  `designesParLaCampagne` (références et usages). Ses références `m-…` rejoignent `designes`, qui
  sert déjà aux sons et à Image-OS : elles partent dans `medias`, et les absentes dans
  `introuvables`, avec leur usage. La fonction rend aussi le nombre de médias partis sans étiquette.
  Elle reste pure.
- `src/modules/system/archive/NexusService.ts` — `exportMediasBundle` appelle
  `collectAssetPaths(this.scrapeCampaignData(campaignId), usages)` (lecture seule, déjà utilisée par
  l'export `.gmos`, ligne ~812) et passe le résultat. Le bilan ajoute « dont N utilisés sans
  étiquette ».
- **Réutilisé sans changement** : `collectAssetPaths` (la liste de l'archive de campagne, C3),
  `planifierLImportDesMedias` et `restaurerUnMedia` (identifiant gardé, étiquette ajoutée, C5),
  `direLesIntrouvables` (le bilan par usage).
- `documentation/User Guides/90-Nexus-OS-emporter-une-campagne.md` — une ligne au tableau
  « L'archive des médias » (ligne ~180).

### Données : qui lit, qui écrit

- L'export **lit** `useSessionOSStore` (campagne, PNJ, joueurs, Atlas, wiki, indices), `useMediaStore`,
  `useSoundStore`, `useMusicStore`, `useLightStore`, `useImageStore`, `useStoryboardStore`. Il
  n'écrit dans aucun magasin.
- L'import écrit `useMediaStore` (étiquettes, médias restaurés) par le chemin existant, sans
  changement. Pas d'écrivain nouveau.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : l'export et l'import se font dans la fenêtre du meneur ; rien de neuf.
- [x] Chemin de données : rien dans `electron/` (le pont `nexus` reçoit déjà les médias `m-…`).
- [x] Tablettes : sans objet.
- [x] Deux ports : sans objet.
- [x] Textes : le bilan est écrit en français dans le code, comme ses lignes actuelles ; aucune clé
      i18n neuve.
- [x] Échap et surcouches : sans objet.

### Écran : prompt Stitch

Sans objet : aucun écran neuf ni aucune section neuve.

### Essais

- `npx vitest run --maxWorkers=4 src/modules/system/archive`
- `npx tsc -b`, `npx eslint` sur les fichiers touchés.

## Tâches

- [x] T1 · `rassemblerLesMedias` prend les médias désignés par la campagne et compte ceux partis
      sans étiquette — `archiveDesMedias.ts` · couvre C1, C2, C4 · essai :
      `archiveDesMedias.test.ts` (nouveaux cas : six usages, un média d'une autre campagne, un
      introuvable avec son usage) · touche src/ ⛔
      **Fait le 06/12** (GM-OS fermé, David) : option `utilisesParLaCampagne` (référence → usage),
      seules les références `m-…` rejoignent `designes` ; `sansEtiquette` rendu. Douze cas neufs : les
      sept usages de `collectAssetPaths`, un média d'une autre campagne, un
      portrait par chemin de fichier non copié, le compte, un introuvable avec son usage, sans liste.
- [x] T2 · L'export des médias lit la liste de l'archive de campagne ; le bilan le dit —
      `NexusService.ts` · couvre C3, C4 · essai : `NexusService.test.ts` (même ensemble de références
      que `collectAssetPaths` ; texte du bilan) · touche src/ ⛔
      **Fait le 06/12** : `exportMediasBundle` appelle `collectAssetPaths(scrapeCampaignData(id), usages)` ;
      ligne de bilan « Dont N média(s) sans l'étiquette de la campagne, partis parce qu'elle les
      utilise. » Essais placés dans `importDesMedias.test.ts`, qui porte déjà l'export des médias et ses
      magasins simulés : portrait de PNJ, portrait de personnage et carte de l'Atlas partent, la carte
      d'une autre campagne non ; même liste que `collectAssetPaths` ; texte du bilan.
- [x] T3 · Import : un portrait entré par l'archive des médias reçoit l'étiquette de la cible, sans
      doublon · couvre C5 · essai : `importDesMedias.test.ts` (nouveau cas) · touche src/ ⛔
      **Fait le 06/12**, sans changer l'import (le chemin existant suffisait) : un portrait absent est
      restauré sous son identifiant avec l'étiquette de la cible, un portrait présent est seulement
      étiqueté, une seule fois.
      **Vérifié (T1 à T3)** : `npx vitest run --maxWorkers=4 src/modules/system/archive` 187/187
      (19 fichiers) ; `npx tsc -b` 0 ; eslint 0 sur les quatre fichiers.
- [x] T4 · Manuel 90, chantier des archives (question ouverte close), registre — documentation.
      **Fait le 06/12** : une ligne au tableau « Ce qui part » du manuel 90 ; la question ouverte du
      chantier des archives porte la décision ; registre § 323, lignes 259 et 78.
- [x] T5 · Export puis import d'une campagne avec un portrait non étiqueté — couvre C6 · à essayer
      par David

## Analyse

- 06/12 — relecture croisée :
  - chaque critère a sa tâche et son essai : C1, C2 par T1 ; C3 par T2 ; C4 par T1 et T2 ; C5 par
    T3 ; C6 par T5 (à l'écran par David) ;
  - aucune tâche sans critère (T4 est la documentation exigée par AGENTS.md) ;
  - aucune contradiction avec les décisions du 19/10 (Image-OS inchangé, rien de « non lié » ne
    s'archive) ni avec AGENTS.md (rien dans `electron/`, aucun paquet) ;
  - aucun `[À TRANCHER]` ;
  - `git status` : `src/modules/system/archive/`, le manuel 90 et le chantier des archives ne sont en
    cours chez personne.
  - **Écarts trouvés : aucun.**
