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

## Reprendre

1. **L'essai de David**, avec le pilote 2.2.0 (`Export Dirvers/corriges/Warhammer-2.2.0.gmos-driver`, « Remplacer ») : ceux de la
   [note du 31/12](2026-12-31-etat-et-reprise.md), puis empoigner un adversaire, faire Force contre Force, le frapper avec un troisième ; enfin mettre un PJ à cheval,
   charger, et faire viser sa monture ; et choisir un Sort dans la liste, au poste puis sur la tablette.
   La campagne révisée a un atelier pour chacun : l'importer par **Ajouter**, puis suivre son cahier.
2. **Une vraie tablette** : aucune n'a encore servi pour ce chantier.

## À ne pas repayer

- La carte Corruption a aussi un « Dé déjà lancé » : un essai vise celui de la région « Préparer ».
- Régénérer une archive de recette périme l'essai, les rapports et la revue des images, liés à son empreinte. Finir les textes d'abord.
- Un nom de liste peut en commencer un autre (« Purification », « Purification de l'eau ») : ce qui se remplit pendant la frappe doit pouvoir se remplacer.
- Dans un essai, un `Math.random` fixé donne le même identifiant à deux États posés de suite : en retirer un les retire tous. Le faire avancer.
- Un modificateur « pour toucher » est une difficulté chez Warhammer : il entre sous le plafond de + 60 (p. 162). Les États, non.
- `flex-1 basis-48` sur un bouton d'une colonne lui donne 12 rem de **hauteur**. Les essais passaient, la capture l'a montré.
