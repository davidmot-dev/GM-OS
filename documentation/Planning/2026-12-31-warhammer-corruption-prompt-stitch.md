---
title: "Warhammer — carte Corruption, prompts Stitch"
date: 2026-12-31
type: maquette
jeux: ["Warhammer"]
modules: ["Dice-OS", "Interface"]
---

# Warhammer — carte Corruption, prompts Stitch, 31/12/2026

> Demande de David (31/12/2026) : « oui, commite T2 et lance les maquettes ». Tâche T3 de la
> [spécification](2026-12-31-warhammer-magie-prieres-corruption.md), registre § 389. Images et relecture :
> [visuels/warhammer-corruption-2026-12-31](visuels/warhammer-corruption-2026-12-31/README.md).

Point de départ : le panneau réel, avec le thème du jeu ([un Test lancé](../User%20Guides/captures/jeu-warhammer-jet-lance.jpg),
[les réserves](../User%20Guides/captures/jeu-warhammer-reserves.jpg)). La carte vient à la suite de celle des réserves.
Trois projets Stitch neufs et privés, un dessin chacun.

A et B sont deux dessins du même écran, au poste. C est la tablette du joueur ; il va avec A ou B. David a pris **A avec C** le 31/12.

**L'exemple est le même partout, et il est juste.** Greta Holz, humaine : Force Mentale 42, Endurance 35, Résistance 40.
Seuil 4 + 3 = 7. Elle a 7 points. Exposition Modérée, dé 38 contre 40 : DR +1, donc 1 point. À 8, elle dépasse le
seuil. Test de Résistance, dé 72 contre 40 : DR −3, échec. Elle perd 4 points et en garde 4. Un 34 dit « corps »
(humain, 01-50), un 33 donne « Bouche supplémentaire » (31-35, p. 184).

## Le style, commun aux trois

```text
Theme "old printed rulebook": page background #e4dcc7, panels #ede4cf, inner cards #e6dfc8, 1px borders #8a7a5d, ink #29271f, muted ink #645e50, slate blue #384f59 for the primary button and selected controls (white text), red #9c2926 for failures and danger, green #237b36 for successes. Font: Georgia serif for everything, old-style figures. 2px corners, no shadow, no gradient, no parchment texture, no illustration, no skull. Buttons: outlined, small capitals with letter spacing, at least 44px high. Body 14px, smallest text 12px.
```

## A — le pas à pas (projet `10122032115699662331`)

```text
French desktop app for a tabletop role-playing GAME MASTER (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x1100, no page scroll: a design sheet showing the SAME card in two states, side by side, two columns of 680px each with a 24px gap. [STYLE]

The card tracks a character's Corruption and guides the game master ONE STEP AT A TIME: only the current step is open, finished steps shrink to one line.

LEFT COLUMN, small caption above it "Au repos":
One framed card titled "CORRUPTION — GRETA HOLZ".
1. Top row: "Points de Corruption" with a huge "7"; next to it "Seuil 7", with muted text "Bonus de Force Mentale 4 + Bonus d'Endurance 3"; at the right a small neutral tag "Au seuil : le prochain point demandera un Test".
2. Section "EXPOSITION": three equal choice buttons in one row, name on top and rule below: "Mineure" / "échec : 1", "Modérée" (SELECTED, slate blue) / "échec : 2 · DR 0-1 : 1", "Majeure" / "échec : 3 · DR 0-1 : 2 · DR 2-3 : 1". Under it, label "Test" with two toggle buttons "Résistance 40" (SELECTED) and "Calme 47". At the right a solid slate blue button "Lancer le Test".
3. Section "RETIRER UN POINT": two outlined buttons "Sombres murmures : −1" and "Absolution…", muted text "Au choix du meneur, quand l'acte est joué."
4. Section "MUTATIONS": two short lines "Corps 0 / 3" and "Esprit 0 / 4", and muted text "Aucune mutation."

RIGHT COLUMN, small caption above it "Pendant une exposition":
The same card, same title.
1. Finished steps, each a single line with a green or red mark at the left: "1 Exposition Modérée, Résistance — 38 contre 40, DR +1 : 1 point, 7 → 8"; "2 Au-dessus du seuil : Résistance — 72 contre 40, DR −3 : échec".
2. The OPEN step, larger, with a slate blue left border, titled "3 LA MUTATION": first a choice row: an outlined button "Je te renie ! (1 Résilience)" with muted text "Pas de mutation, et les 8 points restent"; then the result block: a die square "34" with the text "Humaine : 01-50, le corps", a second die square "33" with the text "Corruption physique, p. 184". Under them a framed result: title "Bouche supplémentaire", text "Une seconde bouche s'ouvre dans la chair.", and "Effet : tirer sa place sur le Tableau des Localisations."
3. A ledger line "Points de Corruption 8 − 4 = 4".
4. Buttons at the right: ghost "Ne rien inscrire", solid slate blue "Inscrire sur la fiche".

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```

## B — tout sous les yeux, jauge et registre (projet `10971624961004786275`)

```text
French desktop app for a tabletop role-playing GAME MASTER (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x1000, no page scroll: a design sheet showing the SAME compact card in two states, side by side, two columns of 680px each with a 24px gap. [STYLE]

The card tracks a character's Corruption. Everything is visible at once: a gauge at the top, a small table of exposures, a table of mutations. Dense and quiet, like a page of a ledger.

LEFT COLUMN, small caption above it "Au repos":
One framed card titled "CORRUPTION — GRETA HOLZ".
1. A wide horizontal gauge made of 12 equal square cells: cells 1 to 7 filled in dark ink, cells 8 to 12 empty with a light red tint, and a vertical mark after cell 7 labelled "seuil 7". At its left a huge "7", at its right two small square buttons "−" and "+". Under it, muted text "Seuil : Bonus de Force Mentale 4 + Bonus d'Endurance 3. Au-delà, chaque point gagné demande un Test."
2. A table titled "EXPOSITION" with thin rules, columns "", "Échec", "DR 0-1", "DR 2-3", "DR 4 +", and at the right of each row two small outlined buttons "Résistance 40" and "Calme 47". Rows: "Mineure" 1, 0, 0, 0; "Modérée" 2, 1, 0, 0; "Majeure" 3, 2, 1, 0.
3. Two columns side by side, "CORPS 0 / 3" and "ESPRIT 0 / 4", each with muted text "Aucune mutation".
4. Last row, two outlined buttons: "Sombres murmures : −1", "Absolution…".

RIGHT COLUMN, small caption above it "Pendant une exposition":
The same card with the same gauge and table, plus a band.
1. The gauge now shows a huge "8": cells 1 to 7 dark ink, cell 8 solid red, past the threshold mark.
2. In the exposure table, the row "Modérée" is highlighted and its cell "DR 0-1 : 1" is circled in slate blue; at the right of the row the text "38 contre 40, DR +1".
3. A band with a red left border, titled "AU-DESSUS DU SEUIL": left part "Résistance : 72 contre 40" and in red "Échec, DR −3"; right part, a die "34" "le corps", a die "33" and in bold "Bouche supplémentaire", with the text "Tirer sa place sur le Tableau des Localisations." Under it one row: muted "8 − 4 = 4 points", an outlined button "Je te renie ! (1 Résilience)", a solid slate blue button "Inscrire la mutation".
4. The two columns "CORPS 0 / 3" and "ESPRIT 0 / 4", unchanged.

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```

## C — la tablette du joueur (projet `6264362410268986613`)

```text
French tablet app for a PLAYER of a tabletop role-playing game (fantasy, percentile dice). Create ONE TABLET screen, landscape, 1280x800, no page scroll: a design sheet with two panels side by side, 600px each with a 24px gap. [STYLE]

LEFT PANEL, small caption above it "Après un Test raté":
Panel titled "RÉSULTAT": a die square "71" with "contre 45" under it; in the centre a huge red "DR −3" and under it "Échec". Below a thin rule: text "Chance : 0". Then a framed block with a dark red border titled "SOMBRE PACTE", text "Relancer ce Test contre 1 Point de Corruption. Vous seul en décidez.", an outlined red button "Accepter le pacte". Under the button, muted text "Vous avez 7 points. À 8, vous dépassez votre seuil : le meneur vous demandera un Test de Résistance."

RIGHT PANEL, small caption above it "Votre Corruption":
Panel titled "CORRUPTION": a huge "7" with "seuil 7" beside it and muted text "Bonus de Force Mentale 4 + Bonus d'Endurance 3"; a thin row of 12 small squares, 7 filled in dark ink, a vertical mark after the seventh. Then section "VOS MUTATIONS" with one entry: small tag "Corps", title "Bouche supplémentaire", text "Une seconde bouche s'ouvre dans la chair." and a line "Corps 1 / 3 · Esprit 0 / 4". No button in this panel.

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```
