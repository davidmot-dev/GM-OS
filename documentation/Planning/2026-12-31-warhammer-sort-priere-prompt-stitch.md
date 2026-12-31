---
title: "Warhammer — Sort ou prière, prompts Stitch"
date: 2026-12-31
type: maquette
jeux: ["Warhammer"]
modules: ["Dice-OS", "Interface"]
---

# Warhammer — Sort ou prière, prompts Stitch, 31/12/2026

> Demande de David (31/12/2026) : « oui, commite T5 et lance les maquettes ». Tâche T6 de la
> [spécification](2026-12-31-warhammer-magie-prieres-corruption.md), registre § 389. Images et relecture :
> [visuels/warhammer-sort-priere-2026-12-31](visuels/warhammer-sort-priere-2026-12-31/README.md).

Point de départ : le panneau réel, avec le thème du jeu ([un Test lancé](../User%20Guides/captures/jeu-warhammer-jet-lance.jpg),
[une mutation](../User%20Guides/captures/jeu-warhammer-mutation.jpg)). Trois projets Stitch neufs et privés, un dessin chacun.
A et B sont deux dessins du même écran, au poste. C est la tablette du joueur ; il va avec A ou B.
David a pris A avec le tableau des améliorations et la jauge du NI de B, et C, le 31/12.

**Les exemples sont justes.** Une prêtresse, Prière 62, 2 Points de Péché : dé 41, DR +2, une amélioration pour la
Guérison (p. 220). Le 1 des unités appelle la Colère : 35 + 20 = 55, « Ressentez ma colère » (p. 219). Un sorcier, Langue
(Magick) 74, Force Mentale 45 : dé 13, DR +6 contre un Carreau à NI 4 (p. 243), donc une amélioration. Zone 31, bras
droit ; Dégâts 4 + 6 + 4 = 14 (p. 236). Focalisation 58 pour un NI 8 (p. 248) : 24 puis 37, soit 3 + 2 = 5 (p. 237).

## Le style, commun aux trois

```text
Theme "old printed rulebook": page background #e4dcc7, panels #ede4cf, inner cards #e6dfc8, 1px borders #8a7a5d, ink #29271f, muted ink #645e50, slate blue #384f59 for the primary button and selected controls (white text), red #9c2926 for failures and danger, green #237b36 for successes. Font: Georgia serif for everything, old-style figures. 2px corners, no shadow, no gradient, no parchment texture, no illustration, no skull. Buttons: outlined, small capitals with letter spacing, at least 44px high. Body 14px, smallest text 12px.
```

La tablette prend un texte de 16 px et des boutons de 48 px.

## A — dans les étapes du panneau (projet `12643900389596127862`)

```text
French desktop app for a tabletop role-playing GAME MASTER (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x1400, no page scroll: a design sheet showing the SAME dice panel in two situations, side by side, two columns of 680px each with a 24px gap. [STYLE]

Idea: the spell or prayer lives INSIDE the numbered steps the panel already has. After the roll, finished lines stay one line each, only the current step is open, with a slate blue left border.

LEFT COLUMN, small caption above it "Une prière":
Framed step "1 COMPOSER": a select "Prière (62)" and beside it a select "Bénédiction de Guérison"; under them one line of facts "Portée Contact · Cible 1 · Durée Instantanée"; at the right "Péché" with a small stepper "−  2  +" and muted text "Unités 1 ou 2 : Colère des dieux".
Framed step "4 RÉSULTAT": a die square "41" with "contre 62" under it; in the centre a large green "DR +2" and under it "La prière est exaucée".
Inside it, an open block titled "1 AMÉLIORATION AU CHOIX": three equal choice buttons in one row, name on top and result below: "Portée" / "6 mètres", "Cibles" (SELECTED, slate blue) / "2", "Durée" (disabled, greyed) / "instantanée".
Then a block with a red left border titled "COLÈRE DES DIEUX", text "Le 1 des unités ne dépasse pas les 2 Points de Péché."; a die square "35" with the text "35 + 20 = 55, tableau p. 219"; a framed result with title "Ressentez ma colère", text "Un coup venu de nulle part." and "Effet, à appliquer à la main : perte de 1d10 + 2 Points de Blessure. Test de Résistance Intermédiaire (+0) ; échec : 1 État Sonné."; a line "Points de Péché 2 − 1 = 1"; at the right buttons: outlined "Tirer à nouveau", solid slate blue "Retirer 1 Péché".

RIGHT COLUMN, small caption above it "Un Sort":
Framed step "1 COMPOSER": a select "Langue (Magick) (74)" and beside it a select "Carreau"; under them one line of facts "NI 4 · Portée 45 mètres · Cible 1 · Projectile magique, Dégâts +4"; then a row of two toggle buttons "Lancer maintenant, NI 4" (SELECTED) and "Focaliser d'abord, 0 / 4"; then a row of three checkboxes "Composant (4 pistoles)", "Depuis le grimoire (NI × 2)", "Influence corruptrice proche"; at the right a small stepper labelled "Pénalité de DR" "−  0  +" with muted text "Armure 0 PA".
Framed step "4 RÉSULTAT": a die square "13" with "contre 74" under it; in the centre a large green "DR +6" and under it "Sort lancé : 2 DR de mieux que le NI 4".
Inside it, an open block titled "1 AMÉLIORATION AU CHOIX": three equal choice buttons: "Portée" (SELECTED, slate blue) / "90 mètres", "Cibles" / "2", "Durée" (disabled, greyed) / "instantanée".
Then a block titled "PROJECTILE MAGIQUE": text "13 renversé, 31 : bras droit"; a line "Dégâts 4 + DR 6 + Bonus de Force Mentale 4 = 14"; muted text "Le Bonus d'Endurance et l'armure du bras se retirent."; at the right a select "Cible : Brigand" and a solid slate blue button "Porter le coup".

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```

## B — une carte à part, le livre du personnage (projet `14533967300506812984`)

```text
French desktop app for a tabletop role-playing GAME MASTER (fantasy, percentile dice). Create ONE DESKTOP screen, 1440x1200, no page scroll: a design sheet showing the SAME separate card in two situations, side by side, two columns of 680px each with a 24px gap. [STYLE]

Idea: one card of its own, like an open page of a spell book. At the left a narrow list of what the character knows, at the right the chosen one, with everything visible at once, even before rolling. Dense and quiet.

LEFT COLUMN, small caption above it "Une prière":
One framed card titled "PRIÈRES — SŒUR ADELHEID".
1. Narrow left list, 190px, thin rules between rows: "Guérison" (SELECTED, slate blue), "Convalescence", "Protection", "Souffle", "Ténacité". Under the list, "PÉCHÉ" with a row of 10 small squares, the first 2 filled in red, and two small square buttons "−" and "+".
2. Right page: title "Bénédiction de Guérison", text "La cible regagne 1 Point de Blessure."; a solid slate blue button "Prier, 62".
3. A result band: die square "41", large green "DR +2", text "Exaucée".
4. A small table titled "AMÉLIORATIONS : 1 À PLACER, 0 RESTANTE" with thin rules, columns "", "De base", "", "Obtenu". Rows: "Portée" / "Contact" / a small stepper "− 0 +" / "Contact"; "Cibles" / "1" / stepper "− 1 +" / bold "2"; "Durée" / "Instantanée" / a dash / "Instantanée".
5. A band with a red left border, titled "COLÈRE DES DIEUX": left "Unités 1, Péché 2"; a die "35", "+ 20 = 55", in bold "Ressentez ma colère", with the text "Perte de 1d10 + 2 Points de Blessure. Test de Résistance Intermédiaire (+0) ; échec : 1 État Sonné."; one last row: muted "Péché 2 − 1 = 1" and a solid slate blue button "Appliqué, retirer 1 Péché".

RIGHT COLUMN, small caption above it "Un Sort":
The same card, titled "SORTS — KONRAD VOGT".
1. Narrow left list with the NI at the right of each name: "Carreau 4" (SELECTED, slate blue), "Chute 1", "Explosion 4", "Fléchette 0", "Téléportation 5".
2. Right page: title "Carreau", text "Projectile magique, Dégâts +4."; two buttons side by side: solid slate blue "Lancer, 74" and outlined "Focaliser, 58"; under them three small checkboxes "Composant", "Grimoire", "Influence corruptrice", and "Pénalité de DR 0".
3. A result band: die square "13", large green "DR +6", text "Sort lancé"; beside it a gauge of 8 small square cells: cells 1 to 4 dark ink, a vertical mark after cell 4 labelled "NI 4", cells 5 and 6 green, cells 7 and 8 empty.
4. The same small table titled "AMÉLIORATIONS : 1 À PLACER, 0 RESTANTE". Rows: "Portée" / "45 mètres" / stepper "− 1 +" / bold "90 mètres"; "Cibles" / "1" / stepper "− 0 +" / "1"; "Durée" / "Instantanée" / a dash / "Instantanée".
5. A band with a slate blue left border, titled "PROJECTILE MAGIQUE": left "13 renversé, 31 : bras droit"; centre bold "4 + 6 + 4 = 14 Dégâts"; right a select "Brigand" and a solid slate blue button "Porter le coup".

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```

## C — la tablette du joueur (projet `14770317120163259662`)

```text
French tablet app for a PLAYER of a tabletop role-playing game (fantasy, percentile dice). Create ONE TABLET screen, landscape, 1280x900, no page scroll: a design sheet with two panels side by side, 600px each with a 24px gap. [STYLE]

LEFT PANEL, small caption above it "Après une prière":
Panel titled "BÉNÉDICTION DE GUÉRISON": a die square "41" with "contre 62" under it; in the centre a huge green "DR +2" and under it "Votre prière est exaucée". Below a thin rule, a block titled "CHOISISSEZ 1 AMÉLIORATION": three equal large buttons, name on top and result below: "Portée" / "6 mètres", "Cibles" (SELECTED, slate blue) / "2", "Durée" (disabled, greyed) / "instantanée". Then a framed block with a dark red border titled "COLÈRE DES DIEUX", text "Le 1 des unités ne dépasse pas vos 2 Points de Péché. Le meneur tire le tableau." No button in this block.

RIGHT PANEL, small caption above it "Pendant une focalisation":
Panel titled "L'ÉPÉE ARDENTE DE RHUIN", with "NI 8" at the right of the title. A large "5 / 8" and a row of 8 square cells, 5 filled in slate blue, 3 empty; muted text "Encore 3 DR avant de pouvoir lancer le Sort." Then two finished lines: "Round 1 — 24 contre 58, DR +3" and "Round 2 — 37 contre 58, DR +2". Then a muted warning text "Un double raté, ou un raté finissant par 0, fait une Incantation Imparfaite Majeure." At the bottom a row of two buttons: outlined "Abandonner", solid slate blue "Focaliser encore, 58". Under them muted text "Interrompu ? Le meneur vous demandera un Test de Calme."

That is ALL. Add nothing: no navigation menu, no header bar, no logo, no avatar, no statistics, no history, no extra buttons, no English text.
```
