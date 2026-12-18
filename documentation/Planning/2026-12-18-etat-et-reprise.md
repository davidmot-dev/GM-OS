---
title: "État et reprise — 18/12/2026"
date: 2026-12-18
type: note-du-jour
jeux: ["Arkeos Adventures"]
modules: ["Combat-OS", "Dice-OS", "Fiches-de-personnage"]
---
# État et reprise — 18/12/2026

## Arkeos 2.1.0 : Combat-OS, Archétype, Souvenir, « Miser »

David : « on va faire les captures du jeu et on continuera la suite (combat os, archetype, souvenir,
après) », puis « GM-OS est fermé, fais la suite et renomme en Miser ». Le détail est au registre,
§ 361.

**Ce que la session a produit** (commité le 18/12 à la demande de David : « mets à jour le Cerveau, aussi les tableaux, Commit et pousse ») :

- **« Affronter » dans Combat-OS** (`src/modules/combat/components/AffrontementDArkeos.tsx` et son
  essai). L'adversaire est un Danger porté par sa jauge, et le héros qu'il vise mise depuis sa fiche.
  - « Encaisser » écrit l'Audace du héros.
  - « Infliger » retire les Touches du Danger.
  - Les branchements sont dans `jetDuCombattant.ts`, `FicheDuCombattant.tsx` et `CombatCard.tsx`.
  - L'info-bulle est dans les deux `modules.json`.
- **L'Archétype pose les Traits.**
  - Le champ `remplit` est ajouté à `SheetField`.
  - Il est lu par `src/modules/session/logic/choixQuiRemplit.ts`, dans `useCharacterEditor` et `NpcDetail`.
- **Le Souvenir utile retire son point d'Intrigue.**
  - Le champ est `jet.arkeos.intrigue`.
  - Le code est dans `PanneauDeJet.tsx` et `ArkeosAuJet.tsx`.
- **« Miser »** remplace « Lancer les dés » à l'étape 3 sur Arkeos.
- **LIM-01** (une mise au-delà de l'Audace disponible n'était pas refusée) : corrigé au panneau et dans Combat-OS.
- **Gardes de `controlerLePilote`** pour `remplit` et `intrigue`.
- **Le pilote 2.1.0** : `Export Dirvers/corriges/Arkeos-2.1.0.gmos-driver`, produit par `outils/arkeos/finir_arkeos.py` et contrôlé par `verifier_pilote.mjs`.
- **Les captures du jeu et de la tablette** ont été refaites, et deux sont neuves (`jeu-arkeos-archetype`, `jeu-arkeos-affrontement`).
- **La documentation** a été mise à jour dans la même livraison :
  - les pages 54 et 53 ;
  - le guide des joueurs et son index ;
  - la synthèse des pilotes ;
  - le cerveau ;
  - le registre.

Le commit `062d1a59` (corpus d'Arkeos) part avec ce lot. Le cerveau a été mis à jour dans un second commit : accueil (note du jour, ligne d'Arkeos), tableau « Notes par jeu », pages Combat-OS, Dice-OS et Fiches, leçon « Chercher qui lit un fichier avant de l'effacer ».

## Par quoi reprendre

1. David réimporte `Export Dirvers/corriges/Arkeos-2.1.0.gmos-driver` dans la Forge, avec « Remplacer ».
2. Il fait ensuite trois gestes :
   - choisir « Le balèze » dans l'Archétype (onglet Formulaire), ce qui doit poser 2/0/0 ;
   - miser avec un Souvenir utile, ce qui doit faire perdre un point à la jauge d'Intrigue des héros ;
   - dans Combat-OS, cliquer « Affronter » sur un adversaire qui vise un héros.
3. Codex fait passer `outils/campagnes-de-recette/arkeos-limites.test.tsx` de « Lancer » à « Miser ». C'est son fichier, et LIM-01 doit y passer désormais.

## Ce qu'il ne faut pas repayer

- **Ne pas effacer un pilote de `corriges/` qu'une recette lit.**
  - La recette de Codex lit `Arkeos-2.0.0.gmos-driver`, et `provenance.json` garde son empreinte.
  - Je l'avais effacé. Je l'ai rétabli à l'identique depuis `output/campagnes-tests/arkeos/`.
  - Avant d'effacer un fichier, chercher qui le lit, par exemple avec `grep -r "Arkeos-2.0.0" outils output`.
- **Un PJ lié peut avoir une santé à 0/0 sur le plateau alors que sa fiche porte l'Audace.**
  - Un combattant lié se lit sur sa fiche (`sourcePlayerId` / `sourceEntityId`).
  - Un combattant du plateau seul se lit sur ses `hp`.
- **Dans l'e2e, l'Archétype est dans l'onglet « Formulaire » de la fiche.**
  - L'essai doit d'abord ouvrir cet onglet.
  - Quitter la fiche sans sauvegarder ouvre une boîte de dialogue : il faut cliquer « Ouvrir sans sauvegarder ».
- **« Miser » apparaît deux fois à l'écran** (titre de l'étape et bouton).
  - Le bouton se cherche avec `getByRole('button', { name: /^Miser$/ })`.
  - `ByRoleOptions` n'a pas d'option `exact`.
- **eslint `react-hooks/purity` refuse `Date.now()` dans un composant**, mais il accepte `new Date()` dans le gestionnaire.

## Suite : l'essai de David

David a réimporté `Arkeos-2.1.0` avec « Remplacer », puis : « c'est bon, les trois gestes marchent »
(Archétype dans le Formulaire, Souvenir utile au jet, « Affronter » dans Combat-OS). Consigné au
§ 361 du registre, à sa ligne 296 et dans la synthèse des pilotes (quatre lignes passées au vert).
Codex a refait la recette sur le 2.1.0 et passé son essai à « Miser » (§ 362).

**Reste à essayer :** une mise risquée (Fortune) et la fiche HTML (ligne 295), puis les ateliers de
la recette de Codex (ligne 297).

## Suite : nettoyage, Arkeos versionné, commit complet

David : « fait le nettoyage, versionne Arkéos (thème, etc), ensuite tu feras un commit et pousse
complet y compris la recette de codex ». Ses choix : « Renommages seuls » pour `docs/Reference`,
« Export Dirvers hors du dépôt ».

- **Nettoyage** (registre § 357, suite du 18/12) : `antigravity.skill` et `tablet_hub_icon.png`
  archivés dans `C:\Projet_David\GM-OS-archives\2026-12-18\` ; 62 renommages de `docs/Reference`
  commités ; 60 médias et livres neufs (860 Mo) nommés dans `docs/Reference/.gitignore`.
- **Arkeos** : thème `docs/systems/arkeos/theme/` (`npm run theme:valider -- arkeos` : ACCEPTÉ, 0/0)
  et bannière `Arkeos Band.jpg` versionnés.
- **La recette de Codex** (§ 362) commitée avec son générateur, ses essais et ses deux notes.
- **Vérifié avant le push** : `npm run lint` sur l'arbre de travail, 3 250 fichiers, 0 erreur.

**Ce qu'il ne faut pas repayer :** un dossier renommé à la main dans `docs/Reference` se voit dans
git comme des suppressions et des fichiers neufs. Comparer les empreintes des blobs
(`git rev-parse HEAD:<chemin>` contre le SHA-1 du fichier neuf) sépare les vrais déplacements des
ajouts, avant de décider quoi commiter.

## Suite : le relais de la carte projetée

Le push du 18/12 a d'abord été refusé par un essai instable,
`CrossWindowEventService.relay.test.ts`. David : « corrige l'essai instable du relais », puis
« corrige aussi le défaut du relais, pas seulement l'essai ». Le détail est au § 1 bis du registre.

- **Le défaut.** Un geste du joueur pas encore envoyé (ping ou jeton, envoi différé de 33 ms) était
  effacé par l'écho du meneur (50 ms), puis jamais envoyé.
- **La correction.** `src/services/changementsNonEnvoyes.ts` (et son essai) ; `CrossWindowEventService.ts`
  garde le geste en attente par-dessus la liste reçue.
- **Les essais.** Ceux qui dépendent de l'ordre des minuteurs tournent sur une horloge simulée.
- **Non commité.**

**Ce qu'il ne faut pas repayer :** un essai qui échoue seulement sous charge peut cacher une vraie
course entre deux minuteurs. Lire l'ordre des délais avant de conclure à un simple essai fragile, et
reproduire la course sur une horloge simulée.

Related: [registre](2026-08-23-chantiers-gares.md) · [note du 17/12](2026-12-17-etat-et-reprise.md) · [recette d'Arkeos (Codex)](2026-12-18-campagne-recette-arkeos.md) · [Arkeos au cerveau](../Cerveau/Jeux/Arkeos.md)
