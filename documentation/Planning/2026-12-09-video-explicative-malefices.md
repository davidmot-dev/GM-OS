---
title: "Vidéo explicative Maléfices — préparation du 09/12, livraison du 10/12/2026"
date: 2026-12-09
type: video
jeux: ["Maléfices"]
modules: []
---
# Vidéo explicative Maléfices — préparation du 09/12, livraison du 10/12/2026

## Livraison finale

[Vidéo MP4](../../output/videos-explicatives/malefices/2026-12-09-r2/livraison/Malefices-GM-OS-Jets-combat-et-Grand-Art.mp4) : **22 min 32 s**, sept chapitres, 27 séquences réelles, 55 textes français sous l’interface, sans voix ni piste audio et sans accélération. Le [dossier de livraison](../../output/videos-explicatives/malefices/2026-12-09-r2/livraison/LIRE-MOI.md) joint les chapitres, transcription, SRT, campagnes avant/après, pilote 2.2.0, dépendances et rapports avec empreintes.

Vérifications : build types/Vite passé, **123 contrôles ciblés passés**, archive finale reconstruite et validée via Nexus natif depuis l’état réel après tournage ; héros narratifs inchangés. Calage mesuré à 400 ms, contrôlé au début/milieu/fin et sur les calculs. Décodage intégral réussi. Lecture du MP4 entier à vitesse 1 jusqu’à 1352,04 s, 33 801 images, aucune image perdue déclarée ; inspection visuelle des 55 cartes et états clés consignée séparément. **Aucun visionnage humain continu n’est attesté.** Aucun essai de tablette physique.

Anomalie observée : les dommages PNJ abaissent la jauge principale à 13/15, mais Constitution reste à 15 dans sa fiche. Le film et `ANOMALIES-CONSTATEES.md` l’expliquent ; aucune correction du moteur dans ce chantier. Jets PNJ libres dans Dice-OS, seuil/degré et dommages manuels. Les gains du rituel et la confrontation propre au disciple PJ sont montrés ; les conséquences de fiction et la confrontation du disciple PNJ restent au MJ.

Instance jetable fermée, services 4100/4101 arrêtés après la prise, aucun profil personnel utilisé. Aucune modification de `src/` ou `electron/`, aucune écriture git. Les registres partagés et la synthèse des pilotes sont en cours d’édition par l’autre agent : cette note séparée conserve la livraison à y reporter lorsqu’ils seront libres.

## Reprise après accord de David — historique avant montage

David répond « ok c’est bien » à la demande de lancement de l’instance jetable et des services 4100/4101 : accord reçu, sans nouveau périmètre applicatif. La révision active est [r2](../../output/videos-explicatives/malefices/2026-12-09-r2/scenario.md), avec le Grand Art à plusieurs dans le code courant : **27 séquences, sept chapitres, 55 cartes**. **123 contrôles ciblés passent**, build types/Vite passé. Répétition complète `repetition-r5` passée ; cadrage agrandi à 115 %, valeurs finales réellement cadrées et comparées après rechargement.

**Prise finale normale en cours** sous `prises-r1` ; ne pas annoncer un MP4 livré avant montage et contrôle. Les jets du PJ passent par sa fiche. Le catalogue des combats n’ouvre pas le panneau du PNJ pour Maléfices : la défense et l’attaque du Garde sont donc des d20 libres dans Dice-OS (Mode système désactivé), seuil et degré comparés manuellement. Cette limite est expliquée dans les textes. Le Grand Art montre le gain propre au disciple PJ et sa confrontation, en plus du meneur du rituel.

La première tentative confinée échouait dans les processus graphiques d’Electron ; la répétition autorisée hors confinement utilise toujours le lanceur officiel et son profil jetable. Les essais suivants ont corrigé le script de tournage, pas le produit. Les bruts et constats sont conservés par tentative.

## Préparation historique r1

Demande de David : « GM-OS Vidéos explicatives — Maléfices ». Skill du plugin 0.2.0 appliqué : vrais gestes dans l’application, textes français sous l’interface, aucune voix ni piste audio.

Dossier : [préparation et reprise](../../output/videos-explicatives/malefices/2026-12-09-r1/REPRENDRE.md). Pilote 2.2.0 corrigé, campagne de test *La Treizième Minute*. Sept chapitres, 25 séquences, fiche/Constitution, d20 et relance payée, échange complet de combat avec défense et réponse adverse, Confrontation et Grand Art, persistance et limites. Aucun module externe compatible dans le catalogue actuel.

Réalisé : copie de campagne distincte, semence via les vrais imports Nexus en mémoire et constructeur de sauvegarde ; sources/empreintes, scénario, plan v2, 50 cartes de lecture, script de tournage et verrou explicite de lancement ; build types/Vite ; 120 contrôles ciblés passés ; préparation Nexus passée. Le script est chargé avec `playwright --list`, sans démarrage d’Electron. FFmpeg/FFprobe installés vérifiés en version 9.0.2, sans installation.

PRV-02 est corrigé dans le code courant (`2243b3f3`) et passe au nouveau contrôle ciblé. Le rapport historique de la campagne reste intact. Ce nouveau résultat ne vaut pas essai réseau de tablette.

**NON EXÉCUTÉ :** répétition dans Electron, cadrage réel, prises, montage, décodage et relecture finale. Aucun MP4 livré. Avant le démarrage, accord requis pour l’instance jetable et ses services Sync/Fiches 4100 et 4101, qui écoutent actuellement sur `0.0.0.0`. Cette exigence vient d’AGENTS.md (« N’installe aucun paquet et ne lance aucun service réseau sans demande ») et du skill vidéo § 4, qui demande de préparer les scripts puis de vérifier l’autorisation des ports.

Aucune modification de `src/` ou `electron/`, aucune commande git d’écriture, aucun service et aucun profil personnel utilisés. Les fichiers partagés de registre/synthèse sont modifiés par l’autre agent : ne pas les éditer. Reporter le présent travail dans ces registres à la livraison lorsqu’ils seront libres.
