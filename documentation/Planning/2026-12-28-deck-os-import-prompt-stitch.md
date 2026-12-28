---
title: "Deck-OS — écran d'import de paquets, prompts Stitch"
date: 2026-12-28
type: maquette
jeux: []
modules: ["Deck-OS", "Interface"]
---

# Deck-OS — écran d'import de paquets, prompts Stitch, 28/12/2026

> Demande de David (28/12/2026) : « oui, commite T3 et T4 et lance les maquettes ». Tâche T5 de la
> [spécification](2026-12-28-deck-os-import-de-paquets.md), registre § 381. Images et relecture :
> [visuels/deck-os-import-2026-12-28](visuels/deck-os-import-2026-12-28/README.md).

Point de départ : la bibliothèque réelle ([capture](../User%20Guides/captures/session-deck.jpg)) et
`DeckLibrary.tsx`. Trois projets Stitch neufs et privés, un dessin chacun. Contenu inventé, aucune
donnée de campagne.

## A — étape Trier, outils à gauche (projet `1863214772230130384`)

```text
French desktop app for a tabletop role-playing GAME MASTER. Create ONE DESKTOP screen, 1440x900, no page scroll: the "sort the pages" step after importing a PDF of playing cards (one card per page). Dark theme: background #020617, panels #0f172a, raised #1e293b, 1px borders #17404d, text #f8fafc, muted text #898c95, cyan accent #00f0ff, gold #ffcc4d reserved for the primary button and the "//" sign, danger #ef4444. Fonts: Orbitron for titles, Inter for text, Space Mono for numbers. 6-8px corners, no glow, no gradients, body 14px, smallest text 12px, controls at least 40px high.

LAYOUT
1. Header bar: small link "< RETOUR À LA BIBLIOTHÈQUE", below it the title "Deck-OS // Importer un paquet". On the right, a 3-step indicator: "1 Choisir" (done), "2 Lire" (done), "3 Trier" (current, cyan).
2. Row under header: text field "Nom du paquet" with value "Cartes d'exploration", select "Jeu" with value "Générique".
3. LEFT column, 240px wide, title "Outil": three exclusive large tool buttons stacked, icon + label + one line of help: "Dos" (help "Touche la page qui sert de dos."), "Écarter" (SELECTED, cyan; help "Touche les pages à ne pas garder."), "Début de catégorie" (help "Touche la première carte, puis nomme-la."). Under a thin separator, a secondary button "Dos depuis un fichier".
4. CENTER, all remaining width: scrollable grid of portrait card thumbnails, 8 per row, about 120px wide, ratio 5:7, page number under each in Space Mono. Show pages 1 to 24, a third row cut by the bottom edge. Thumbnails are simple abstract placeholder cards (varied dark parchment tones with a plain geometric shape), no real artwork.
   - Page 1: gold outline and gold badge "DOS".
   - Pages 6 and 18: strongly dimmed, diagonal strike line, badge "ÉCARTÉE".
   - Category "Lieux" starts at page 2 and "Objets" at page 14: a thin colored ribbon runs along the top edge of every card in the category, continuing from card to card across rows; the category name is written on the ribbon only above its first card, with a small pencil and a small cross. Lieux is cyan, Objets is violet #a78bfa.
5. FIXED FOOTER: left, "48 cartes · 2 paquets · 2 écartées" and in muted text "Cartes d'exploration · Lieux — Cartes d'exploration · Objets". Right, ghost button "Annuler", gold solid button "Enregistrer".

That is ALL. Add nothing: no side navigation menu, no search, no filters, no zoom, no statistics, no user avatar, no extra buttons, no English text.
```

## B — étape Trier, panneau à droite (projet `7172510837419447725`)

```text
French desktop app for a tabletop role-playing GAME MASTER. Create ONE DESKTOP screen, 1440x900, no page scroll: the "sort the pages" step after importing a PDF of playing cards (one card per page). Dark theme: background #020617, panels #0f172a, raised #1e293b, 1px borders #17404d, text #f8fafc, muted text #898c95, cyan accent #00f0ff, gold #ffcc4d reserved for the primary button and the "//" sign, danger #ef4444. Fonts: Orbitron for titles, Inter for text, Space Mono for numbers. 6-8px corners, no glow, no gradients, body 14px, smallest text 12px, controls at least 40px high.

LAYOUT
1. Header bar: small link "< RETOUR À LA BIBLIOTHÈQUE", below it the title "Deck-OS // Importer un paquet". On the right, a 3-step indicator: "1 Choisir" (done), "2 Lire" (done), "3 Trier" (current, cyan).
2. TOOLBAR directly under the header, one line: a segmented control of three exclusive tools with icons, "Dos", "Écarter", "Début de catégorie" (this one SELECTED, cyan), then one line of help text "Touche la première carte de la catégorie, puis donne-lui un nom."
3. CENTER-LEFT, about 1080px: scrollable board of portrait card thumbnails GROUPED BY CATEGORY into sections. 8 thumbnails per row, about 115px wide, ratio 5:7, page number under each in Space Mono. Thumbnails are simple abstract placeholder cards (varied dark parchment tones with a plain geometric shape), no real artwork.
   - First section, no category: page 1 only, gold outline and gold badge "DOS".
   - Section header "Lieux" with a cyan left bar and "12 cartes": pages 2 to 14, page 6 strongly dimmed with a diagonal strike line and badge "ÉCARTÉE".
   - Section header "Objets" with a violet #a78bfa left bar and "36 cartes": pages 15 and following, page 18 dimmed with badge "ÉCARTÉE", the last visible row cut by the bottom edge.
4. RIGHT settings panel, 320px wide, full height, title "Le paquet": text field "Nom du paquet" (value "Cartes d'exploration"); select "Jeu" (value "Générique"); block "Dos" with a small thumbnail, "Page 1" and a secondary button "Dos depuis un fichier"; block "Paquets créés" listing two rows, "Cartes d'exploration · Lieux" 12 cartes and "Cartes d'exploration · Objets" 36 cartes, each with a small cross to remove the category. At the bottom of the panel, pinned: "48 cartes · 2 paquets · 2 écartées", gold solid button "Enregistrer", ghost button "Annuler".

That is ALL. Add nothing: no side navigation menu, no search, no filters, no zoom, no statistics, no user avatar, no extra buttons, no English text.
```

## C — bibliothèque et étape Lire (projet `14568556547920622912`)

```text
French desktop app for a tabletop role-playing GAME MASTER. Create ONE DESKTOP screen, 1440x900: the EXISTING library of card decks, with two small additions (an import button and a reading-progress panel). Dark theme: background #020617, panels #0f172a, raised #1e293b, 1px borders #17404d, text #f8fafc, muted text #898c95, cyan accent #00f0ff, gold #ffcc4d reserved for the primary button and the "//" sign, green #10b981, amber #f59e0b. Fonts: Orbitron for titles, Inter for text, Space Mono for numbers. 6-8px corners, no glow, no gradients, body 14px, smallest text 12px, controls at least 40px high.

LAYOUT
1. Header bar: small link "< RETOUR AU COCKPIT", below it the title "Deck-OS // Bibliothèque de paquets", two small tags "SYSTÈME EN COURS : GÉNÉRIQUE" (cyan) and "3 PAQUETS". On the right two buttons side by side: outlined "Importer un PDF ou des images" (upload icon) and gold solid "+ Nouveau paquet".
2. Filter line: "Tout voir" (selected, cyan), "Système actif", a thin divider, "Générique 3".
3. Centered column, 1020px wide:
   a. READING PANEL with a cyan border: a 3-step indicator "1 Choisir" (done), "2 Lire" (current), "3 Trier"; text "Lecture de exploration.pdf"; a progress bar at two thirds; "34 / 51 pages" in Space Mono; a row of 8 small portrait card thumbnails, the most recently read pages; a ghost button "Annuler".
   b. Three deck rows, one compact panel each: a small portrait card back at left; tag "GÉNÉRIQUE" and "POKER — PORTRAIT"; the deck name in capitals; a state button; at the far right the card count, then two square icon buttons (settings, trash) and an outlined cyan button "Charger →".
      - "CARTES D'EXPLORATION · LIEUX", 12 CARTES, with an extra tag "IMPORTÉ" (violet #a78bfa outline) and amber state button with lock "MENEUR SEUL".
      - "CARTES D'EXPLORATION · OBJETS", 36 CARTES, same "IMPORTÉ" tag, amber "MENEUR SEUL".
      - "CARTES DE COMPLICATION", 6 CARTES, NO "IMPORTÉ" tag, green state button with people icon "OUVERT AUX JOUEURS".

That is ALL. Add nothing: no side navigation menu, no search, no statistics, no user avatar, no extra buttons, no English text.
```
