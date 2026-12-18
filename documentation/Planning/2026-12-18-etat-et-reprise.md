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

Related: [registre](2026-08-23-chantiers-gares.md) · [note du 17/12](2026-12-17-etat-et-reprise.md) · [recette d'Arkeos (Codex)](2026-12-18-campagne-recette-arkeos.md) · [Arkeos au cerveau](../Cerveau/Jeux/Arkeos.md)
