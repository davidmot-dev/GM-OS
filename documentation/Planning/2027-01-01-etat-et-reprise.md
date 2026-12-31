---
title: "État et reprise — 01/01/2027"
date: 2027-01-01
type: note-du-jour
jeux: ["Warhammer"]
modules: ["Combat-OS", "Dice-OS"]
---

# État et reprise — 01/01/2027

## L'Empoignade de Warhammer (Claude Code)

T13 du [second chantier](2026-12-31-warhammer-magie-prieres-corruption.md), registre
[§ 389](2026-08-23-chantiers-gares.md#389--warhammer--magie-prières-corruption-et-combat-particulier-spécifiés--31122026), d'après les maquettes A et C choisies
par David le 31/12. Livré : la déclaration avant le jet, le tour d'un Empoigné (rompre, ou Force contre Force), les trois suites, le bonus
d'un tiers, la pastille et « Fin de l'Empoignade » sur la carte.

Règles : `src/modules/combat/logic/empoignadeDeWarhammer.ts`. Écran : `EmpoignadeWarhammer.tsx`. Le lien vit sur le combattant
(`warhammer.empoigneAvec`) et finit avec le combat.

## Reprendre

1. **L'essai de David**, avec le pilote 2.1.0 (`Export Dirvers/corriges/Warhammer-2.1.0.gmos-driver`, « Remplacer ») : ceux de la
   [note du 31/12](2026-12-31-etat-et-reprise.md), puis empoigner un adversaire, faire Force contre Force, le frapper avec un troisième.
2. **T14, le combat monté** (C31, C32) : le dessin C est déjà pris. `ChoixDeWarhammer.situations` et `SituationWarhammer` sont là pour ses boutons.
   « À cheval » doit faire 44 px au moins, le dessin l'a fait trop petit. Puis T15, le catalogue, et T16, la recette.

## À ne pas repayer

- Dans un essai, un `Math.random` fixé donne le même identifiant à deux États posés de suite : en retirer un les retire tous. Le faire avancer.
- Un modificateur « pour toucher » est une difficulté chez Warhammer : il entre sous le plafond de + 60 (p. 162). Les États, non.
- `flex-1 basis-48` sur un bouton d'une colonne lui donne 12 rem de **hauteur**. Les essais passaient, la capture l'a montré.
