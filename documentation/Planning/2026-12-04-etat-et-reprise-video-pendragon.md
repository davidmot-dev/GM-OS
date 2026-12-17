---
title: "Pendragon — état et reprise, 04/12/2026"
date: 2026-12-04
type: note-du-jour
jeux: ["Pendragon"]
modules: []
---
# Pendragon — état et reprise, 04/12/2026

Vidéo demandée par David avec GM-OS Vidéos explicatives, instance jetable autorisée. [Livraison et bilan](2026-12-04-video-explicative-pendragon.md). Film : `output/videos-explicatives/pendragon/2026-12-04-r1/livraison/Pendragon-et-ses-modules.mp4`, 26 min 32 s, 12 chapitres, sans audio. SRT, transcription, sources, rapports, pilote et copie initiale de campagne joints.

Correction du blocage commun des pupitres dans `src/modules/modulesDuJeu/pendragon/PupitrePendragon.tsx` : comparer les valeurs par `isDeepEqual`, pas l’ordre des propriétés JSON. Deux tests dans `PupitrePendragon.test.tsx`, 123 essais ciblés réussis, types/lint/build validés ; deux prises Electron réussies et rechargement vérifié. David avait confirmé GM-OS fermé avant la modification. Aucune autre modification produit requise pour le film.

Non commité : correction, son test, synthèse et notes de ce travail. `output/` est exclu de Git ; y garder les livrables et les bruts. Le registre consolidé avait des modifications d’un autre travail et n’a pas été modifié ici. Ne pas embarquer les autres exports, déplacements de livres ou travaux présents avant cette demande.

Reprise éventuelle : essai de David de la correction et visionnage humain intégral du MP4, non déclarés accomplis. Le fichier est décodé intégralement, sans audio ; calage des deux sources contrôlé, 13 images du MP4 examinées. Les limites du profil d’essai, de l’hiver aménagé et de la vue MJ sont détaillées dans le LIRE-MOI livré. Avant toute nouvelle modification produit après ces essais, redemander si GM-OS tourne. Aucun commit ni push demandé.
