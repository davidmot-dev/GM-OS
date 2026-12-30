---
title: "Warhammer — panneau de jet, prompts Stitch"
date: 2026-12-30
type: maquette
jeux: ["Warhammer"]
modules: ["Dice-OS", "Combat-OS", "Interface"]
---

# Warhammer — panneau de jet, prompts Stitch, 30/12/2026

> Demande de David (30/12/2026) : « oui, commite T4 et lance les maquettes ». Tâche T5 de la
> [spécification](2026-12-30-warhammer-jet-et-combat.md), registre § 386. Images et relecture :
> [visuels/warhammer-jet-2026-12-30](visuels/warhammer-jet-2026-12-30/README.md).

Point de départ : le panneau réel, en étapes numérotées
([RuneQuest](../User%20Guides/captures/jeu-runequest-jet.jpg),
[Traveller](../User%20Guides/captures/jeu-traveller-jet-lance.jpg)). Trois projets Stitch neufs et privés, un dessin
chacun. Les couleurs sont provisoires : Warhammer n'a pas encore de thème, et ce sont ses jetons qui compteront.

A et B sont deux dessins du même écran ; C se combine avec l'un ou l'autre. David a pris **A avec C** le 30/12.

## A — difficultés en sept boutons (projet `8367860946041438032`)

```text
French desktop app for a tabletop role-playing game (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x1000, no page scroll: a design sheet showing the SAME dice-roll panel in two states, side by side, two columns of 680px each with a 24px gap. Aged-paper theme: page background #e4dcc8, panels #efe8d6, fields #e2d9c1, 1px borders #8f7a4a, ink #2b2118, muted ink #6f6350, blood red #8b1a1a for the primary button and failures, brass #9a6f1e for step numbers and selected controls, green #3f6b35 for successes. Fonts: a bookish serif (Source Serif) for everything, monospace for numbers. 2px corners, no shadow, no gradients, no parchment texture, no illustration. Body 14px, smallest text 12px, controls at least 40px high.

Each state is a vertical stack of framed panels; each panel has a small square with its step number, then its title in small capitals.

LEFT COLUMN, small caption above it "Avant de lancer":
1. Panel "1 COMPOSER": label "Test", a select with value "Athlétisme". Below a thin rule: "Agilité 30 + 4 Augmentations = 34".
2. Panel "2 PRÉPARER": label "Difficulté", then SEVEN toggle buttons in one row, each with the name on top and the number below: "Très Facile +60", "Facile +40", "Accessible +20" (SELECTED, brass fill), "Intermédiaire +0", "Complexe −10", "Difficile −20", "Très Difficile −30". Under it, on one row, two steppers with minus and plus buttons: "Avantage" value 0, "Soutien" value 0 with the help text "+10 par personnage qui aide".
3. A wide result line framed in brass: "34 + 20 = 54" with 54 very large, and the text "à ne pas dépasser".
4. Panel "3 LANCER LES DÉS": a small switch "Jet caché", at the right an outlined button "Demander à Molli" and a large solid red button "Lancer".

RIGHT COLUMN, small caption above it "Après le lancer":
1. One collapsed panel line: "Athlétisme 34 · Accessible +20 · 54" with a small link "Modifier".
2. Panel "4 RÉSULTAT", the hero: on the left a large die square showing "21" with "contre 54" under it; in the centre, huge green text "DR +3" and under it "Succès" in green; on the right a vertical scale of the eight result levels of the rule book, one per line: "Succès Stupéfiant +6", "Succès Impressionnant +4", "Succès +2" (HIGHLIGHTED in green), "Succès Minime +0", "Échec Minime −0", "Échec −2", "Échec Impressionnant −4", "Échec Stupéfiant −6".
3. Under it one row: text "Chance : 2 points" and an outlined button "+1 DR pour 1 point", then at the right a ghost button "Nouveau Test".

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```

## B — réglages compacts, sur une ligne (projet `16435403568901265529`)

```text
French desktop app for a tabletop role-playing game (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x900, no page scroll: a design sheet showing the SAME compact dice-roll panel in two states, side by side, two columns of 680px each with a 24px gap. Aged-paper theme: page background #e4dcc8, panels #efe8d6, fields #e2d9c1, 1px borders #8f7a4a, ink #2b2118, muted ink #6f6350, blood red #8b1a1a for the primary button and failures, brass #9a6f1e for step numbers, green #3f6b35 for successes. Fonts: a bookish serif (Source Serif) for everything, monospace for numbers. 2px corners, no shadow, no gradients, no parchment texture, no illustration. Body 14px, smallest text 12px, controls at least 40px high.

Each state is a vertical stack of framed panels; each panel has a small square with its step number, then its title in small capitals. The look is dense and quiet: short rows of labelled fields.

LEFT COLUMN, small caption above it "Avant de lancer":
1. Panel "1 COMPOSER": label "Test", a select with value "Athlétisme (34)"; under a thin rule, "Seuil 54 = 34 + 20 (Accessible)" with 54 in large red monospace.
2. Panel "2 PRÉPARER", ONE single row of compact fields with their label at the left: "Difficulté" select with value "Accessible (+20)", then a small square button "+" to combine a second difficulty; "Avantage" number field 0; "Soutien" number field 0; "Autre" number field 0. Under the row, muted text: "Le Soutien ajoute 10 par personnage, 30 au plus."
3. Panel "3 LANCER LES DÉS": a small switch "Jet caché" at the left; at the right an outlined button "Demander à Molli" and a solid red button "Lancer".

RIGHT COLUMN, small caption above it "Après le lancer": the same three panels unchanged, then
4. Panel "4 RÉSULTAT": the word "SUCCÈS" in green at the top right of the panel title line. Below, one horizontal band: a square die showing "21", then "DR +3" in very large green type, then the sentence "Succès, DR +3 — 21 contre 54". Under it a thin horizontal ruler graduated from −6 to +6 with a marker on +3, "échec" written at the left end and "succès" at the right end. Last row: "Chance : 2 points", an outlined button "+1 DR pour 1 point".

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```

## C — le Test opposé et le coup (projet `1740789589001931130`)

```text
French desktop app for a tabletop role-playing GAME MASTER (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x1000, no page scroll: a design sheet with two columns of 680px each and a 24px gap: at left an opposed attack test, at right the blow it leads to. Aged-paper theme: page background #e4dcc8, panels #efe8d6, fields #e2d9c1, 1px borders #8f7a4a, ink #2b2118, muted ink #6f6350, blood red #8b1a1a for the primary button and failures, brass #9a6f1e for step numbers and selected controls, green #3f6b35 for successes. Fonts: a bookish serif (Source Serif) for everything, monospace for numbers. 2px corners, no shadow, no gradients, no parchment texture, no illustration. Body 14px, smallest text 12px, controls at least 40px high. Panels are framed, each with a title in small capitals.

LEFT COLUMN, caption "Le Test opposé":
1. Panel "4 RÉSULTAT": two equal cards facing each other, with "contre" between them.
   - Left card "Salundra — Corps à corps": die square "23", "contre 55", large green "DR +3", "Succès".
   - Right card "Garde — Corps à corps": die square "61", "contre 40", large red "DR −2", "Échec". Two small ghost buttons in this card: "Relancer" and "Saisir le dé".
2. Under them a full-width band with a green border: "Salundra l'emporte" and, very large, "DR final 5". Muted line below: "Le plus haut DR gagne, même quand les deux Tests échouent."
3. Row: small tag "Avantage", text "Salundra 1 → 2 · Garde 1 → 0".

RIGHT COLUMN, caption "Le coup":
1. Panel "5 PORTER LE COUP":
   - Top row: at left a simple flat line silhouette of a standing human body divided into six zones, only the RIGHT ARM filled in blood red; at right the text "Bras droit" in large type, "23 se lit 32" in muted monospace, and a select "Changer la zone".
   - A calculation shown as a vertical ledger, label at left, monospace number at right, thin rules between lines: "Épée (Bonus de Force 3 + 4)" 7; "DR final" + 5; "Dégâts" 12 in bold; "Bonus d'Endurance du garde" − 3; "Armure du bras droit" − 1; last line, larger, in red: "Points de Blessure perdus" 8.
   - A gauge line "Garde : 11 → 3 Points de Blessure", a horizontal bar with the lost part hatched in red.
   - At the right a large solid red button "Porter le coup", and beside it a ghost button "Ne rien appliquer".
2. A small framed example under it, caption "Quand le dé est un double": tag "Coup Critique" in red, text "22 : lancer le tableau des Critiques", outlined button "Tirer la Blessure critique".

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```
