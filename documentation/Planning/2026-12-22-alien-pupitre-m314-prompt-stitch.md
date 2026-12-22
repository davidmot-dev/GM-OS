---
title: "Pupitre du détecteur M314 — réagencement, prompt Stitch"
date: 2026-12-22
type: maquette
jeux: ["Alien"]
modules: ["Modules-du-jeu", "Interface"]
---

# Pupitre du détecteur M314 — réagencement, prompt Stitch, 22/12/2026

> Demande de David (22/12/2026), une fois le Cheiron chargé : « ça marche, je vois le Cheiron, par
> contre on perd énormément de place, je voudrais que tu réagence le tout pour optimiser l'espace et
> la visibilité ». À la disposition en trois bandes que je proposais, il préfère **« Passer d'abord
> par Stitch »** (consigne du 02/11). GM-OS fermé. Chantier : registre § 373.

## Le constat, mesuré

Capture Playwright du pupitre réel, dans un GM-OS jetable, avec le Cheiron rappelé, trois pions,
le raccord et le porteur. Le pupitre fait **1 044 px de large sur 5 460 px de haut**. La colonne
de gauche (radar, orientation, bips, lecture du scan) s'arrête vers 900 px. Tout le reste s'empile
dans une colonne de droite de 270 px environ : poste meneur, mise en scène (cinq champs pleine
largeur), mode discret, plan privé écrasé, porteur et batterie, une carte haute par pion,
préréglages, échange de fichiers, remise à zéro.

## Le prompt envoyé à Stitch

Projet Stitch neuf, un seul écran, bureau. Aucune donnée personnelle ni campagne : des libellés de
l'interface et les noms de salles du plan du Cheiron (*Heart of Darkness*).

```text
GM-OS — existing Alien "M314" motion tracker, French GAME MASTER control panel. Create ONE DESKTOP screen, 1100px wide, that REARRANGES the existing panel to waste no space and keep everything visible during a live session. Same visual identity: very dark green #080e0c background, pale green #c5ebd0 monospace text, secondary text #9abbab, thin #344b3f borders, simple 8-12px rounded panels, 15px body text, 13px for help text, controls at least 40px high. No illustrations, no photos, no navigation menu, no external fonts.

Today everything is stacked in one narrow 270px right column, 5400px tall, while the left column is empty below the radar. Use the full width. Group by use: what the game master needs IN PLAY at the top, PREPARATION below, PRESETS last. Several cards side by side, form fields 2-3 per row, one compact line per token.

Content to KEEP, with these exact French labels (nothing else):
1. Header on ONE line: tiny "INSTRUMENT PORTATIF · MODÈLE M314", title "Détecteur de mouvement", subtitle "M314 · échos du dernier scan de jeu."
2. Instrument: square circular radar (top bar "WEYLAND-YUTANI" / "VEILLE", center "EN ATTENTE DU SCAN", bottom "ÉCHOS : 0" / "LIAISON ÉTABLIE"); buttons "Démarrer le scan" and "Faux écho · 9 s"; panel "Orientation" with "Cap : Nord · 0°", "Champ : 360°", buttons "↶ 15°" "15° ↷", slider "Cap du détecteur", select "Ouverture du cône" (360° — toutes directions); button "Activer les bips ici"; reading "Mode discret · Tour 1", "Énergie du M314 : 5", "Aucun scan pour ce Tour."
3. PRIVATE plan "Plan privé de Maman — zones et pions cachés": a node graph of 32 numbered circles joined by lines (a spaceship deck, taller than wide), and next to it or below it a 2-column legend "1. Sas A — sas principal et casiers · 1 pion(s)", "2. Coquerie ouverte · 0 pion(s)", "3. Salle de conférence · 1 pion(s)" … "30. Relais du réacteur · 1 pion(s)", "32. Galerie de maintenance — arrière · 0 pion(s)".
4. "Déplacements — Tour 1", help "Déplace d'abord les PJ, puis les ennemis en secret." Three token rows, each on ONE line: name + zone + budget ("Rye · Sas A — sas principal et casiers · 0/2 zones", "Davis · Salle de conférence · 0/2 zones", "Xénomorphe · Relais du réacteur · 0/3 zones"), a toggle button "Immobile", a select "Destination", buttons "Déplacer d'une zone" and "Examiner pendant ce Tour". Then "Scanner ce Tour et tester l'Énergie" and "Valider le Tour suivant".
5. "Mise en scène": number fields "Contacts" 3, "Proximité (0 loin · 100 près)" 45, "Intensité" 25, "Volume des bips" 25, "Parasites" 10; checkboxes "Effet CRT", "Effets parasites"; button "Enregistrer les réglages".
6. "Mode discret — M314": checkbox "Raccorder le détecteur au plan et à sa batterie" (checked); selects "Porteur du M314" (Rye), "Terrain du scan" (Intérieur ou terrain obstrué : quatre zones, 100 m), number "Réserve propre à la batterie du M314" 5, button "Confirmer porteur et batterie"; select "Joueur qui oriente le M314" (Meneur seul).
7. Two COLLAPSED disclosures "Préparer les zones du plan" and "Préparer les pions cachés".
8. "Préréglages": select "Préréglage" (Cheiron), field "Nom du préréglage", checkbox "Confirmer l'écrasement de ce préréglage", button "Remplacer par la préparation actuelle", checkbox "Confirmer le remplacement de la préparation actuelle", button "Rappeler ce préréglage", checkbox "Confirmer la suppression du préréglage", button "Supprimer le préréglage".
9. "Échanger un préréglage": select "Préréglage à exporter", buttons "Exporter ce préréglage" and "Importer un préréglage".
10. "Remise à zéro": checkbox "Confirmer la réinitialisation", button "Réinitialiser le détecteur".

That is ALL. Add nothing: no new feature, no statistics, no tabs hiding content, no player names, no icons beyond the arrows given.
```

## La maquette

Projet Stitch privé `8069514239521582303`, écran généré le 22/12. Images et relecture :
[visuels/alien-pupitre-m314-2026-12-22](visuels/alien-pupitre-m314-2026-12-22/README.md).

## Intégration, 22/12/2026

David, devant la maquette : « oui intègre avec les deux corrections, GM-OS est fermé ». Les deux
corrections : les **déplacements sous le plan**, dans la colonne de droite à côté du radar, et le
**budget d'un pion jamais tronqué**.

- `vues.mjs` : un `PupitreMJ` à trois bandes. En jeu : l'instrument à gauche (radar, scan, orientation,
  bips, lecture), la table à droite (plan privé, légende, déplacements, Scanner et Valider). Préparation :
  mise en scène, mode discret, zones et pions repliés. Préréglages : trois cartes.
- `discret-vues.mjs` : l'ancien bloc du mode discret se partage en `DiscretPreparation`,
  `PreparationsDuPlan` et `DiscretTable` ; la région « Mode discret du détecteur » garde son nom.
- `style.css` : cartes, grilles de champs, requêtes de conteneur pour la table (légende à côté du plan
  dès 540 px, sur deux colonnes dès 900 px), une colonne sous 900 px de fenêtre.
- Libellés, gestes, commandes et données inchangés ; la vue joueur aussi.

Mesure, même capture qu'au constat : **1 044 × 2 915 px** au lieu de 5 460
([après](visuels/alien-pupitre-m314-2026-12-22/pupitre-apres.jpg)). Vérifié : 626 essais des modules
du jeu, `tsc -b`, lint, vérification du module, e2e `modulesDuJeuAlien` et `prereglagesAlien` (16 verts).
Essai de David à l'écran attendu.
