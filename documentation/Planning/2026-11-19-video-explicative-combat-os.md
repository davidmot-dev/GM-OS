---
title: "Combat-OS en détail — vidéo livrée le 19 novembre 2026"
date: 2026-11-19
type: video
jeux: []
modules: ["Combat-OS"]
---
# Combat-OS en détail — vidéo livrée le 19 novembre 2026

**Livrée :** [Combat-OS-en-detail.mp4](../../output/videos-explicatives/combat-os/2026-11-19-r1/livraison/Combat-OS-en-detail.mp4), **23 min 53 s**, 62 800 571 octets, 13 chapitres. [Consignes et limites](../../output/videos-explicatives/combat-os/2026-11-19-r1/livraison/LIRE-MOI.md). Textes français incrustés, aucune voix ni piste audio. Aucun commit demandé pour ce film.

Dossier de travail : `output/videos-explicatives/combat-os/2026-11-19-r1/`. Montage livré : `montage-r2/video.mp4`. SHA-256 : `b9b408fcf24622db78f11cec0c49dab0c1b9925d80f0bc0c0847bb45eb4d5719`.

## Ce qui a été réalisé

61 séquences. Parcours Alien 1.11.0 : rencontres et PJ liés, cartes/cibles/camps, ajout manuel, Atelier, bestiaire personnel, Livre, modèle de rencontre, initiative/actions, échange humain complet, Rôdeur et vraie table d’attaque, Protection et validation unique, ressources/statuts/soin, persistance, Player Hub natif, bilan dans Chroniques et reset. Trois contextes distincts expliquent Blade Runner 2.1.0, Cthulhu Hack 1.2.0 et Dune 2.0.0 ; les autres pilotes ne sont pas présentés comme testés.

Build existant du 19/11 à 17h34 copié dans `build-fixe/`, après le chantier Combat-OS §263 (`71627525`). Launcher officiel copié avec ses protections ; seuls racine du dépôt et chemin du build sont adaptés. Tables Alien incluses dans le snapshot. Autorisation de l’instance isolée et des ports 4100/4101 déjà donnée dans cette conversation ; réseau externe bloqué et appareils physiques désactivés. Aucun changement du produit, aucune installation ni donnée personnelle.

La préparation Vitest avec bride quatre a vérifié Nexus, `ficheNeuve`, Santé et sauvegardes des quatre campagnes. Alien reprend la recette autorisée d’Orphée et conserve les autres voyageurs. Rachel, Harvey et Duncan viennent de `e2e/combatDesAdversaires.spec.ts`. Chaque contexte possède une semence enregistrant sa campagne active avant le lancement. Les quatre campagnes `.gmos`, les quatre pilotes et les états finaux sont joints. Attention aux conflits d’identifiants lors d’un import de la copie Orphée.

## Contrôles et limites

R14 complète et R15 initiative passées avant tournage. Prise normale complète passée en 24,9 minutes, puis reprise normale des cinq séquences Cthulhu Hack en 2,4 minutes : le calcul critique reste ouvert pendant les textes et Escape est déplacé au geste suivant. `prises-montage-r2.json` conserve le montage des prises ; les textes du plan principal `textes-r5/lecture.json` sont inchangés. Les 56 autres segments sont réutilisés après égalité exacte des métadonnées de prise et vérification SHA-256 ; aucune garde de lecture ou de montage désactivée.

Cinq sources utilisées, chacune avec mire propre et revue de début/milieu/fin, précision 40 ms. Les 312 empreintes des sources sont conformes. Décodage intégral du MP4 final passé, piste optionnelle de textes inactive par défaut, aucun audio ni accélération. Revue IA des 21 planches de textes (122 cartes) et 16 planches de résultats (61 séquences), plus image pleine résolution du calcul critique. Les 27 fichiers du manifeste de livraison ont été revérifiés, vidéo comprise.

Rythme plus vif demandé par David : 125 mots/minute et 14 caractères/seconde maximum, sept secondes minimum par carte avec marges, pauses supplémentaires sur les calculs. Dés et cartes préparés annoncés, calculés au vrai moteur pendant les clics, puis hasard restauré. Cela ne teste pas une distribution aléatoire.

Les suites narratives d’Enlèvement restent en partie manuelles. L’interface dense se lit de préférence à sa définition native ; certaines jauges redeviennent visibles au retour en haut de carte. Le Hub hors ligne peut afficher des libellés d’icônes. Tablette physique, moniteur externe, synchronisation distante et conseil IA non exécutés. La revue IA d’images et le décodage ne valent pas visionnage humain continu, confort humain certifié ou essai de David.

## Reprise

Livraison terminée ; aucun processus de tournage ni montage à poursuivre. Conserver les bruts, répétitions et montages dans le dossier de travail. `controle-final.json`, `verification-pedagogique.md`, les relevés de calage et les empreintes décrivent les contrôles réels. Le lot livré contient le film, SRT, transcription, chapitres, sources et campagnes. Pas de commit automatique : l’autorisation précédente concernait la vidéo Map-OS.
