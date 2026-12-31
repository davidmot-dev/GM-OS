---
title: "Warhammer — Empoignade et combat monté, prompts Stitch"
date: 2026-12-31
type: maquette
jeux: ["Warhammer"]
modules: ["Dice-OS", "Combat-OS", "Interface"]
---

# Warhammer — Empoignade et combat monté, prompts Stitch, 31/12/2026

> Demande de David (31/12/2026) : « oui, commite T12 et lance les maquettes ». Tâches T13 et T14 de la
> [spécification](2026-12-31-warhammer-magie-prieres-corruption.md), registre § 389. Images et relecture :
> [visuels/warhammer-empoignade-2026-12-31](visuels/warhammer-empoignade-2026-12-31/README.md).

Point de départ : le panneau réel, avec le thème du jeu ([le coup](../User%20Guides/captures/jeu-warhammer-coup.jpg)). Trois projets
Stitch neufs et privés, un dessin chacun. A et B sont deux dessins de la même règle. C montre ce qui change pour les autres
combattants, et le combat monté ; il va avec A ou B.

**Les exemples sont justes** (p. 163, 168). Déclaration : 23 contre 48, DR +2 ; 61 contre 40, DR −2 ; DR final 4. Test de Force : Greta 35 + 10
d'Avantage = 45, dé 18, DR +3 ; Pillard 30 − 10 (Empêtré) = 20, dé 47, DR −2 ; DR final 5. Dégâts 3 + 5 = 8, moins 3 d'Endurance : 12 → 7.
18 se lit 81, la jambe gauche.

## A — dans les étapes du panneau (projet `12075759478839708880`)

```text
French desktop app for a tabletop role-playing GAME MASTER (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x1300, no page scroll: a design sheet showing the SAME dice panel in two situations, side by side, two columns of 680px each with a 24px gap. Theme "old printed rulebook": page background #e4dcc7, panels #ede4cf, inner cards #e6dfc8, 1px borders #8a7a5d, ink #29271f, muted ink #645e50, slate blue #384f59 for the primary button and selected controls (white text), red #9c2926 for failures and danger, green #237b36 for successes. Font: Georgia serif for everything, old-style figures. 2px corners, no shadow, no gradient, no parchment texture, no illustration, no skull. Buttons: outlined, small capitals with letter spacing, at least 44px high. Body 14px, smallest text 12px.

Idea: grappling lives INSIDE the numbered steps the dice panel already has. Finished lines stay one line each.

LEFT COLUMN, small caption above it "Déclarer l'Empoignade":
Framed step "3 PRÉPARER": a row with a select labelled "Test opposé à" showing "Pillard" and a select labelled "Son Test" showing "Corps à corps (Base) (40)"; under it a row labelled "SI L'ATTAQUE TOUCHE" with two large toggle buttons side by side: "Blesser" / "Dégâts à mains nues", and "Empoigner" (SELECTED, slate blue) / "Aucun Dégât, la cible est Empêtrée"; a solid slate blue button "Lancer" at the right.
Framed step "4 RÉSULTAT": two facing cards. Left card "Greta Holz — Corps à corps (Bagarre)": a die square "23" with "contre 48", large green "DR +2". Right card "Pillard — Corps à corps (Base)": a die square "61" with "contre 40", large red "DR −2". Under them a green outlined band "Greta Holz l'emporte" and at the right "DR final 4". Then a block with a slate blue left border titled "EMPOIGNADE": three short lines "Aucun Dégât.", "Greta Holz et Pillard sont Empoignés.", "Pillard : Empêtré 0 → 1", and "Avantage : Greta Holz 0 → 1". At the right two buttons: outlined "Ne rien appliquer", solid slate blue "Empoigner".

RIGHT COLUMN, small caption above it "Au tour suivant de Greta":
Framed step "1 COMPOSER" with a slate blue left border, titled inside "EMPOIGNÉE AVEC PILLARD": one line of facts "Avantage 1 contre 0 · Pillard : Empêtré 1"; then two large choice buttons side by side: "Rompre l'Empoignade" / "Plus d'Avantage : aucun Test", and "Force contre Force" (SELECTED, slate blue) / "35 + 10 = 45, contre 30 − 10 = 20".
Framed step "4 RÉSULTAT": two facing cards. Left card "Greta Holz — Force": a die square "18" with "contre 45", large green "DR +3". Right card "Pillard — Force": a die square "47" with "contre 20", large red "DR −2". Under them a green outlined band "Greta Holz l'emporte" and at the right "DR final 5". Then a block titled "GRETA CHOISIT": three stacked radio rows, each with a bold title and one muted line: "Faire mal" (SELECTED) / "Bonus de Force 3 + DR 5 = 8 Dégâts, jambe gauche (81), sans armure"; "Empêtrer davantage" / "Pillard : Empêtré 1 → 2"; "Se défaire" (disabled, greyed) / "Greta Holz n'est pas Empêtrée". Then one line "8 − 3 d'Endurance = 5 · Pillard : 12 → 7 Points de Blessure" in bold red and at the right a solid slate blue button "Appliquer".

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```

## B — une carte commune sur le plateau (projet `16265901759395552008`)

```text
French desktop app for a tabletop role-playing GAME MASTER (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x1100, no page scroll: a design sheet showing the SAME card of a combat board in two situations, side by side, two columns of 680px each with a 24px gap. Theme "old printed rulebook": page background #e4dcc7, panels #ede4cf, inner cards #e6dfc8, 1px borders #8a7a5d, ink #29271f, muted ink #645e50, slate blue #384f59 for the primary button and selected controls (white text), red #9c2926 for failures and danger, green #237b36 for successes. Georgia serif for everything. 2px corners, no shadow, no gradient, no illustration. Buttons: outlined, small capitals, at least 44px high. Body 14px, smallest text 12px.

Idea: once two fighters grapple, ONE shared card on the combat board links them, and stays there until the grapple ends. Symmetrical: one fighter at the left, the other at the right, a double line between them.

LEFT COLUMN, small caption above it "L'Empoignade en cours":
One framed card titled "EMPOIGNADE", with muted text at the right "Tour de Greta Holz".
1. Two facing halves joined by a double horizontal line with the word "Empoignés" in its centre. Left half, slate blue top border: bold "Greta Holz", "Blessures 14 / 14", "Avantage" with a stepper "− 1 +", "Empêtré" with a stepper "− 0 +", "Force 35 + 10 = 45". Right half: bold "Pillard", "Blessures 12 / 12", "Avantage" with a stepper "− 0 +", "Empêtré" with a stepper "− 1 +", "Force 30 − 10 = 20".
2. A thin rule, then a row of two buttons of equal width: outlined "Rompre sans Test" with muted text under it "Greta Holz a plus d'Avantage", and solid slate blue "Force contre Force" with muted text under it "Le Test de son Action".
3. A last muted line: "Un tiers qui les frappe : + 20 contre Pillard, + 10 contre Greta Holz." and at the far right a small outlined button "Fin de l'Empoignade".

RIGHT COLUMN, small caption above it "Après le Test de Force":
The same card. Left half shows a die square "18" with "contre 45" and a large green "DR +3"; right half shows a die square "47" with "contre 20" and a large red "DR −2". Between them, in the centre, bold green "Greta Holz l'emporte" and "DR final 5".
Under a thin rule, a title "GRETA HOLZ CHOISIT" and two equal framed panels side by side.
First panel, SELECTED with a slate blue border, titled "Faire mal": lines "Bonus de Force 3 + DR 5 = 8 Dégâts", "18 se lit 81 : jambe gauche", "Armure ignorée, Endurance − 3", bold red "Pillard : 12 → 7 Points de Blessure", then a solid slate blue button "Porter".
Second panel, titled "Empêtré": two rows, each with an outlined button: "Pillard : 1 → 2" with the button "Empêtrer", and "Greta Holz : 0" greyed with a disabled button "Se défaire".
A last muted line: "Avantage : Greta Holz 1 → 2".

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```

## C — les tiers et le combat monté (projet `17991850651299388019`)

```text
French desktop app for a tabletop role-playing GAME MASTER (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x1000, no page scroll: a design sheet showing the "prepare the roll" step of a dice panel in two situations, side by side, two columns of 680px each with a 24px gap. Theme "old printed rulebook": page background #e4dcc7, panels #ede4cf, inner cards #e6dfc8, 1px borders #8a7a5d, ink #29271f, muted ink #645e50, slate blue #384f59 for the primary button and selected controls (white text), red #9c2926 for failures and danger, green #237b36 for successes. Font: Georgia serif for everything, old-style figures. 2px corners, no shadow, no gradient, no parchment texture, no illustration, no skull. Buttons: outlined, small capitals with letter spacing, at least 44px high. Body 14px, smallest text 12px.

Idea: the app proposes the situation modifiers of the book as toggle buttons, already switched on when it knows they apply. The game master switches them off with one tap. The total is always written out.

LEFT COLUMN, small caption above it "Frapper dans une Empoignade":
Two small combat cards side by side, thin borders: "Greta Holz", "Avantage 1", with a small outlined badge "Empoignée avec Pillard"; and "Pillard", "Avantage 0", with two small outlined badges "Empoigné avec Greta Holz" and "Empêtré 1".
Framed step "3 PRÉPARER": a select "Test opposé à" showing "Pillard"; a block titled "SITUATION" with two toggle buttons: "Empoigné, le moins d'Avantage" with "+ 20" at its right (SELECTED, slate blue), and "Empoignée, le plus d'Avantage" with "+ 10" at its right (disabled, greyed); a line in bold "Lothar Brenn : 45 + 20 = 65 à ne pas dépasser"; at the right a solid slate blue button "Lancer".

RIGHT COLUMN, small caption above it "Combattre à cheval":
Two small combat cards side by side: "Capitaine Reiss", "Avantage 0", with a small outlined toggle badge "À cheval" (SELECTED, slate blue) and a small number field "Force de la monture" showing "45"; and "Greta Holz", "Avantage 0", with a small outlined toggle badge "À cheval" (not selected).
Framed step "3 PRÉPARER, LE CAVALIER ATTAQUE": a block titled "SITUATION" with two toggle buttons: "Cible plus petite que la monture" with "+ 20" (SELECTED, slate blue) and "Charge : Force de la monture dans les Dégâts" with "BF 4" (not selected); a line in bold "Capitaine Reiss : 52 + 20 = 72 à ne pas dépasser".
Framed step "3 PRÉPARER, GRETA ATTAQUE LE CAVALIER": a row of two large choice buttons "Viser" : "Le cavalier" with "− 10" (SELECTED, slate blue) and "La monture" with "+ 0"; a line in bold "Greta Holz : 51 − 10 = 41 à ne pas dépasser"; then a toggle button "Il esquive à cheval" with "− 20" (SELECTED, slate blue) and muted text "Sauf Acrobaties équestres"; a line in bold "Capitaine Reiss, Esquive : 40 − 20 = 20".

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```
