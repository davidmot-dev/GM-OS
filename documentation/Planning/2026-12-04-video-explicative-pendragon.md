---
title: "Pendragon — vidéo explicative du pilote et des six modules"
date: 2026-12-04
type: video
jeux: ["Pendragon"]
modules: []
---
# Pendragon — vidéo explicative du pilote et des six modules

Demande de David : « Pendragon et ses modules ». Instance jetable et services locaux 4100/4101 autorisés, puis GM-OS confirmé fermé avant la correction ci-dessous. Préparation et prises dans `output/videos-explicatives/pendragon/2026-12-04-r1/` (dossier de travail exclu de Git).

Sources : pilote 2.4.0, campagne de test des Trois Gués 2.2.0 copiée pour le tournage avec les dépendances 2.4.0, mêmes identifiants/gabarit/sections, personnages et médias conservés. L’import de la copie par Nexus en mémoire et la sauvegarde sont validés. Scénario de 33 séquences, textes français sans voix ni piste audio, six chapitres. Le film vise le poste MJ ; une tablette physique n’est pas démontrée.

## Défaut découvert pendant la répétition

Les formulaires des six registres restaient sur « Enregistrement en cours… ». `creerRefletPendragon` et le schéma validé produisent les mêmes valeurs, mais les clés `champs` et `libelles` sont dans un ordre différent. La comparaison par chaîne JSON du pupitre redemandait indéfiniment une relecture et bloquait les gestes.

Correction : comparaison des valeurs par `isDeepEqual`, utilitaire existant du dépôt, dans `PupitrePendragon.tsx`. Deux tests du pupitre vérifient l’absence de relecture pour un simple ordre différent, et la demande de relecture pour une vraie modification native. Diagnostic et preuves conservés dans le dossier du film, notamment `diagnostic-reflet.json` et `repetition-r4/`.

Vérifications de cette correction : lint ciblé, `npx tsc -b`, 8 fichiers/123 tests réussis, build terminé avec code 0. La répétition Electron corrigée passe les 33 séquences. Ces contrôles ne sont pas un nouvel essai de David.

## Livraison

**Film livré : [Pendragon et ses six modules — MP4](../../output/videos-explicatives/pendragon/2026-12-04-r1/livraison/Pendragon-et-ses-modules.mp4)**, 26 min 32 s, 1440 × 1228, H.264, sans audio. **12 chapitres, 33 séquences et 67 cartes françaises**. [Chapitres](../../output/videos-explicatives/pendragon/2026-12-04-r1/livraison/CHAPITRES.md), [transcription](../../output/videos-explicatives/pendragon/2026-12-04-r1/livraison/TRANSCRIPTION.md), [dossier et limites](../../output/videos-explicatives/pendragon/2026-12-04-r1/livraison/LIRE-MOI.md).

Deux prises Electron réussies (codes 0) : les 22 premières séquences du premier tournage, puis 11 reprises pour centrer les résultats du tournoi et de l’hiver. Préparation de la seconde instance par de vrais gestes hors montage ; les identifiants générés diffèrent, provenance jointe. Les deux repères sont détectés et les 33 états contrôlés en images. Le MP4 final est décodé intégralement, sans audio, avec chapitres et piste de textes facultative désactivée par défaut. Treize images du MP4 examinées, dont début/milieu/fin, jets, santé et six modules. **Visionnage humain intégral et confort de lecture humain non exécutés**, distincts des contrôles techniques.

État final du profil RECETTE : PV 21, Honneur 16, Épée 18, Gloire 3 804, croix d’Épée traitée ; héritière à 2 000 de Gloire, nouvelle fiche à compléter. Hiver de démonstration : suites narratives de l’événement personnel mises de côté par exception MJ explicite, sans présenter cela comme la règle standard. Destrier fictif aux caractéristiques partiellement non renseignées : les zéros montrés ne sont pas un profil canonique. Poste MJ seulement ; rechargement de fenêtre, sans prétendre au Hub physique ou au redémarrage du processus.

Sources, empreintes, pilote 2.4.0, campagne initiale de tournage, SRT et rapports joints. Les bruts et les échecs restent dans le dossier de travail. Aucun commit ni push demandé. Le registre consolidé avait déjà des modifications d’un autre travail : il n’est pas réécrit ; la synthèse et cette note consignent la livraison.
