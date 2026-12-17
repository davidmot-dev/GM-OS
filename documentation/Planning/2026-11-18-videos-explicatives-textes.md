---
title: "GM-OS Vidéos explicatives 0.2.0 — textes à lire"
date: 2026-11-18
type: chantier
jeux: []
modules: []
---
# GM-OS Vidéos explicatives 0.2.0 — textes à lire

David : **« modifie le plugin GM-OS vidéo explicatives, en remplaçant la voix par des texte
à l'écran, mais règle la vitesse pour avoir le temps de lire »**. Ce choix du 18/11/2026 remplace
la voix française de la 0.1.0. La demande porte sur le plugin ; le film Delta Green déjà livré
reste distinct.

[Plugin privé 0.2.0](https://chatgpt.com/plugins/plugins_6afdfc25e07081918d4caa54207db788),
[ZIP](../../output/plugins/gmos-videos-0.2.0.zip),
[source et reproduction](../../outils/gmos-videos/README.md).

## Lecture et gestes

- Explications françaises avant/après le geste, dans une bande sous l’interface ; aucune voix.
- Trois lignes de 46 caractères maximum, phrases conservées ensemble lorsque possible.
- Lecture = maximum entre 6 secondes, mots à 110 mots/minute et caractères à 12 caractères/s ;
  puis 1,2 seconde d’installation + 1,5 seconde de marge. Minimum réel : 8,7 secondes par carte.
- Pause de 1,8 seconde avant le geste ; 1 seconde après le résultat rendu, puis les cartes
  du résultat, puis 4,5 secondes de pause. Ajouter 4 secondes par carte ou davantage sur un calcul.
- Plan v2, commande `textes`, manifeste `lecture.json` et export `textes.md`. Le helper attend
  chaque carte et horodate son début/sa fin. Le monteur refuse les lectures coupées et le geste
  trop tôt, les textes périmés, les anciennes prises vocales, le mode rapide ou le mauvais calage.
- MP4 H.264 sans piste audio, textes incrustés, SRT et piste sélectionnable inactive par défaut,
  transcription et chapitres. Le script `voix-fr.vbs` est supprimé du paquet et du compte.

## Vérifié

Archive de 12 fichiers réouverte, un skill, JSON/YAML et références valides. Identité, auteur,
logo, catégorie, visibilité privée et autres métadonnées conservés. Le premier exemple de prompt
qui demandait une voix est adapté à la demande explicite ; les deux autres prompts restent identiques.

Mire technique **PAS GM-OS** : cartes multiples, supplément de lecture, **13 cas invalides
refusés**, montage de 168,68 secondes sans audio, cinq chapitres exacts, décodage intégral réussi.
Trois images du MP4 relues : phrases complètes, police et bande. Test du helper : **5 gestes et
28 attentes contrôlés par promesses**, aucun geste avant toutes les lectures et la pause.
Aucun tournage GM-OS ni règle de pilote revendiqué par ces essais. Le confort humain doit encore
être relu sur chaque futur film, à sa vitesse normale.

Release **pluginrel_6afe286d9e2881918e9abd5ac7b8e224**, même plugin USER/PRIVATE. Inventaire de
12 fichiers relu, script vocal absent : 11 contenus identiques au paquet et manifeste de
compatibilité JSON équivalent. Nouveau chargement du skill dans le client non exécuté ; cette
limite est distincte de la sauvegarde et de la relecture de source réussies.

Preuves : `output/plugins/gmos-videos-textes-0.2.0-test-r2/`, rapports du compte et du ZIP dans
`output/plugins/`, snapshots de source dans `outils/gmos-videos/`. La mire historique 0.1.0 est
conservée par empreinte ; la nouvelle mire a son propre nom.

SHA-256 du ZIP : `3090c7a800bfb0df100f2fb39a97d93db29309b51f3ddea2dbd95865d24de3da`.

## Reprise

Les prochaines vidéos avec cette version suivent les textes à l’écran. Pour refaire un ancien
film vocal, convertir le plan et refaire les prises trop courtes, sur demande de ce film.
Aucun service GM-OS, paquet ou modification de src/electron pour cette mise à jour. Le registre,
la synthèse et la note du 17/11 avaient d’autres changements : conservés, raccord à consolider
par leurs auteurs. Aucun pilote déclaré testé par David, aucun git d’écriture demandé.
