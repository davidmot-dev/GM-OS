---
title: "État et reprise Codex — vidéo Warhammer"
date: 2027-01-01
type: note-du-jour
jeux: ["Warhammer"]
modules: []
---

# État et reprise Codex — vidéo Warhammer

## Produit

[Vidéo Warhammer livrée](2027-01-01-video-explicative-warhammer.md), [registre § 390](2026-08-23-chantiers-gares.md#390--warhammer--vidéo-explicative--01012027) : pilote 2.2.0 et campagne révisée du 01/01, copie distincte et semence native, 40 séquences en huit chapitres, 80 cartes françaises sans voix. Quatre contrôles hors application et compilation réussis. Script dans `e2e/videoExplicativeWarhammer.spec.ts`, sources dans `outils/gmos-videos/`.

**David autorise le tournage le 01/01/2027 : « oui ».** Répétition puis prise normale complètes réussies (40 séquences, zéro erreur de page), profil jetable, ports 4100/4101 ; instance fermée. MP4 livré : 33 min 13 s, huit chapitres, 80 cartes, H.264 sans piste audio. Décodage intégral et images des 80 cartes/40 états contrôlés. Lecteur hors ligne essayé dans Edge à 1600 et 390 px. Aucun code applicatif, profil personnel, paquet ou Git d'écriture touché. Les sorties restent dans `output/`, hors dépôt.

## Reprendre

> **Clos le 01/01/2027** : David a essayé la vidéo, « les essais sont bons » (registre § 390). Ce qui suit date d'avant son essai.

Ouvrir le lecteur lié dans la note pour regarder le film et juger le confort en lecture continue, non évalué humainement. La réalisation locale est terminée ; aucun blocage de permission. Le script exige `GMOS_WARHAMMER_TOURNAGE_AUTORISE=1` et un build dont les empreintes correspondent ; une répétition rapide ne peut servir au film final. Le film a ses propres preuves, distinctes des 101 cas de recette déjà joués par Claude Code et des essais du pilote confirmés par David.

David demande ensuite **« commit »** : un commit local sur `production` pour les 17 fichiers de scripts, test et documentation de cette vidéo. Le MP4, les bruts et les preuves restent dans `output/`, hors Git. Les autres changements du dossier partagé restent hors de ce commit ; aucun push demandé pour ce lot.

## Ne pas repayer

Python : `-X utf8 -I -B`, car `-I` neutralise la variable d'encodage. Les textes du film sont dans `textes-r3/`. Pour le Test, viser le champ « Dé déjà lancé » de Préparer. Ne pas régénérer la recette historique pour le film ; ne pas présenter une injection de magasin comme un geste filmé. Calage mesuré à 440 ms, trois repères et trois états vérifiés ; nettoyage de 640 ms au seul démarrage documenté sans accélération. Le visionnage humain continu reste distinct du décodage et de la revue en images.
