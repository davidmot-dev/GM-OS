---
title: "État et reprise — 14/12/2026"
date: 2026-12-14
type: note-du-jour
jeux: []
modules: []
---
# État et reprise — 14/12/2026

## Ce que la session a produit

**Les guides des joueurs** (registre § 354), à la demande de David : un dossier neuf,
`documentation/Player Guides/`.

- `00-Index.md` : les 24 jeux, leur pilote, ce que la tablette a en propre ; « Tenir ces guides à
  jour ».
- `01-La-tablette-du-joueur.md` : le guide commun aux joueurs.
- `10-Jeu-<Jeu>.md` : une page par pilote (Within retiré : pas de page).
- La consigne durable de David (« à chaque nouveau module qui peut avoir une influence sur la
  tablette des joueurs tu mettras la documentation à jours ») est posée dans `AGENTS.md`, le skill
  `finir-un-pilote` (§ 7, point 4), le manuel 53 (« Tenir ce manuel à jour », point 5), l'index
  des guides et le guide 61.

Documentation seule : ni `src/` ni `electron/`. Rien de commité.

## Par quoi reprendre

Donner à un joueur la page de son jeu, avec une tablette connectée, et noter chaque écart entre la
page et l'écran. Aucune page n'a été relue sur une tablette réelle.

## Ce qu'il ne faut pas repayer

- **« Au meneur » se lit dans la garde du code, pas dans la page 54.** Deux erreurs ont été
  corrigées en écrivant : Blade Runner compte en zones (pas en mètres) ; à Maléfices, le menu
  Affrontement **est** sur la tablette (seul `MaleficesDuMeneur` est caché). Chercher
  `pourLesJoueurs`, `meneur={!pourLesJoueurs}` et `joueur=` dans `PanneauDeJet.tsx`.
- **Les cartes de `CharacterSheetEditor.tsx` n'existent pas sur la tablette** : Magie et
  progression et La saison (RuneQuest), Blessures/Planification/Rigging (Shadowrun), Atouts
  (Torg). Seul ce qui est rendu dans `PanneauDeJet` (ou le Hub) y paraît.
- **Une réserve `horsDuBandeau` ne s'affiche pas aux joueurs**, même `visibleAuxJoueurs` : la
  survie d'Alien, la taille de la réserve collégiale de Pénombre (`PanneauDesRessources.tsx`).
- Les vues joueur des modules se trouvent par `src/modules/modulesDuJeu/vuesDuRegistre.tsx` ; celles
  d'Alien vivent dans `outils/alien/modules/*/vues.mjs`.
