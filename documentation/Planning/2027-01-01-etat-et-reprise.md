---
title: "État et reprise — 01/01/2027"
date: 2027-01-01
type: note-du-jour
jeux: ["Warhammer"]
modules: ["Combat-OS", "Dice-OS", "Fiches-de-personnage"]
---

# État et reprise — 01/01/2027

## L'Empoignade de Warhammer (Claude Code)

T13 du [second chantier](2026-12-31-warhammer-magie-prieres-corruption.md), registre
[§ 389](2026-08-23-chantiers-gares.md#389--warhammer--magie-prières-corruption-et-combat-particulier-spécifiés--31122026), d'après les maquettes A et C choisies
par David le 31/12. Livré : la déclaration avant le jet, le tour d'un Empoigné (rompre, ou Force contre Force), les trois suites, le bonus
d'un tiers, la pastille et « Fin de l'Empoignade » sur la carte.

Règles : `src/modules/combat/logic/empoignadeDeWarhammer.ts`. Écran : `EmpoignadeWarhammer.tsx`. Le lien vit sur le combattant
(`warhammer.empoigneAvec`) et finit avec le combat.

## Le combat monté de Warhammer (Claude Code)

T14, d'après la maquette C. Livré : « À cheval » et la Force de la monture sur la carte ; au panneau, + 20, − 10 et − 20 au bon camp, « Viser » le
cavalier ou la monture, la Charge dans les Dégâts. Règles : `src/modules/combat/logic/combatMonteDeWarhammer.ts`. Écran : `CombatMonteWarhammer.tsx`,
`MontureDeWarhammer.tsx`.

## Le catalogue des Sorts et des prières de Warhammer (Claude Code)

T15, pilote **2.2.0**. 214 entrées dans `docs/systems/warhammer/sorts/catalogue.json`, relues contre le livre et l'errata. Le pilote dit quels champs un nom
remplit (`referentielRemplit`) ; règles dans `src/modules/session/logic/remplirParLeReferentiel.ts`. Un autre jeu peut s'en servir sans code.

## La recette de Warhammer, avec le pilote 2.2.0 (Claude Code)

T16, la dernière tâche du second chantier. 45 cas neufs, 112 en tout, dans une
[campagne révisée](2026-12-31-campagne-recette-warhammer.md#révision-du-01012027--pilote-220) ; 101 joués dans l'application, tous réussis. Les cas neufs sont joués par
`e2e/casDuSecondChantierWarhammer.ts`. Le lot du 31/12, avec la 2.0.0, reste en place et passe encore.

## L'Atelier des adversaires, pour tous les jeux (Claude Code)

Défaut du registre § 1 bis, corrigé à la demande de David. Un champ qui part de 0 y reste, sauf s'il est favorisé
(`fabriqueDAdversaire.ts`) ; l'adversaire naît avec toute sa santé (`santeALaNaissance`, `invocationDeRencontre.ts`), sur le plateau
comme dans la Galerie. Joué à l'écran par `e2e/adversairesFabriques.spec.ts`. Commit `4a12d54f`, poussé ; essayé par David le même jour.

## Le « / 10 » de la carte de combat, pour tous les jeux (Claude Code)

Une jauge dont le jeu ne fixe pas de maximum montre son chiffre seul (`maximumAffiche`, `SanteDuCombattant.ts` ; `CombatCard.tsx`). Détail et jeux
touchés au registre, § 1 bis. Joué à l'écran par `e2e/adversairesFabriques.spec.ts`. Commit `edff48da`, poussé ; essayé par David le même jour.

Ensuite, le maximum calculé à 0 : « Chance 0 / 0 » et non « 0 / 1 » chez un adversaire de Warhammer sans Destin. Seule la carte change, les règles gardent
leur plancher de 1. Commit `3a3a23e6`, poussé ; essayé par David le même jour.

## Essayé par David

David, le 01/01/2027 : « les essais sont bons ». Le second chantier Warhammer est clos (registre § 389) ; T16 est commitée (`aff28c62`) et poussée sur `production`.

Le soir, en réponse à la liste des trois essais Warhammer restants : « les essais sont bons, mets à jour le registre ». La vidéo de Codex (§ 390), le guide des
joueurs sur une vraie tablette et les onze cas à la main de la recette (§ 388) sont donc clos.

## Reprendre

Warhammer n'a plus rien d'ouvert. Reste un geste de David : **les gabarits rangés au bestiaire** avant le 01/01/2027 gardent leurs anciennes valeurs, à refaire.

## À ne pas repayer

- La carte Corruption a aussi un « Dé déjà lancé » : un essai vise celui de la région « Préparer ».
- Régénérer une archive de recette périme l'essai, les rapports et la revue des images, liés à son empreinte. Finir les textes d'abord.
- Un nom de liste peut en commencer un autre (« Purification », « Purification de l'eau ») : ce qui se remplit pendant la frappe doit pouvoir se remplacer.
- Dans un essai, un `Math.random` fixé donne le même identifiant à deux États posés de suite : en retirer un les retire tous. Le faire avancer.
- Une valeur fausse peut en cacher une autre : le plancher de 1 de l'Atelier tenait aussi en vie des adversaires dont la jauge de santé part de 0. Mesurer sur tous les pilotes avant d'enlever une borne commune.
- Un modificateur « pour toucher » est une difficulté chez Warhammer : il entre sous le plafond de + 60 (p. 162). Les États, non.
- `flex-1 basis-48` sur un bouton d'une colonne lui donne 12 rem de **hauteur**. Les essais passaient, la capture l'a montré.
