---
title: "Karic Sites JDR — Cthulhu Hack, 14 décembre 2026"
date: 2026-12-14
type: site
jeux: ["Cthulhu Hack"]
modules: []
---
# Karic Sites JDR — Cthulhu Hack, 14 décembre 2026

Demande de David : Karic Sites JDR pour Cthulhu Hack, vidéo `jMbVbyVWegw`, podcast `cthulhu_hack_et_la_mecanique_d` et références `docs/Reference/CH`. Après la maquette et la confirmation de la partie Tablette, David : **« ok publie »**. L’autorisation couvre les quatre pages WordPress, le guide externe et les commandes Git nécessaires dans son dépôt séparé.

## Livré et publié

- [Accueil Cthulhu Hack](https://davidmot.wordpress.com/jeux-de-role/cthulhu-hack/) : page 204.
- Découverte 205, règles 206, Tablette Player 207, toutes publiées sous 204.
- Modèle `pub/twentytwentyfive//univers-cthulhu-hack`, olive, ivoire et laiton ; illustration originale 202, capture 203.
- Portail 27 : quatrième carte, contenu précédent et liens conservés. Menu central 119 : Cthulhu Hack ajouté.
- [Guide original](https://cthulhu-hack-guide-karic.olivecondor64.chatgpt.site), Site `appgprj_6b2055cd4ee881918bfdfabd7c854764`, public, version 1.

Détails et preuves : [LISEZ-MOI](../../output/sites/cthulhu-hack/LISEZ-MOI.md). Les générateurs du sous-site et du portail sont synchronisés avec l’état publié. Le dossier `output/` est ignoré par Git ; le présent compte rendu est dans le dépôt, non commité.

## Vérifié

Cinq pages WordPress HTTP 200, menu et liens du guide présents, H1 uniques, aucun lien local ou d’aperçu, partage et J’aime masqués. Vidéo et podcast identifiés par oEmbed et présents ; podcast compact 81 px, sans autoplay. Images locales et publiques identiques par empreinte. Guide public identique octet pour octet à son original, hors script Cloudflare identifié. Accueil, tablette et portail relus visuellement à 1200 et 390 px. Lecture audiovisuelle complète et ouverture de l’overlay mobile non testées.

L’écart de Fortune du guide est consigné dans `audit-guide.md`, sans réécriture silencieuse : le document décrit une réserve reçue/dépensée, alors que le corpus relu et le manuel décrivent des jetons placés par le joueur après échec, plafonnés à deux, défaussés ensuite par le meneur. Conserver le document à l’identique n’équivaut pas à valider ses règles ou ses simulateurs.

La page Tablette s’appuie sur les deux manuels et `JetsDeLaFiche.tsx` : la tablette demande, le meneur lance. Capture du suivi de conséquences déjà disponible dans le manuel, sans lancement de GM-OS.

## Limites et reprise

Le contrôle automatique a refusé une retouche supplémentaire d’alignement du portail, en raison du remplacement de toute sa section d’accueil pour un réglage de style. Cette retouche n’a pas été appliquée. La version déjà publiée avec les quatre univers est conservée. Le générateur produit exactement son SHA-1 : `34cf831406c215b09d9fba26882f535257f32b4e`.

Le helper Sites officiel a effectué commit/push et empaquetage dans `C:/Users/david/AppData/Local/Temp/karic-ch-appgprj-6b2055cd`, commit `c40a76b49058982c3c15bc00da50716dc51e0b34`. Première tentative réseau bloquée dans le bac à sable ; reprise avec accès réseau et `safe.directory` limité à ce processus et à ce dépôt temporaire, sans modification Git globale. Identité Sites conservée.

Les fichiers déjà modifiés par d’autres travaux, dont le registre et la note du 13 décembre, sont laissés intacts. Aucun changement dans `src/`, `electron/`, les pilotes, les références ni les données personnelles. Aucun commit ni push de GM-OS. Aucun paquet installé, aucun service réseau lancé.


## Suite — jeux regroupés par trois sur l’accueil

David : « dans la homepage je voudrais que tu regroupes les jeux par trois sur la même ligne, après tu passes à la ligne suivante ». Changement publié sur la page 27 le 14 décembre 2026. La grille native WordPress place Blade Runner, Rêve de Dragon et Dune sur la première ligne, Cthulhu Hack au début de la suivante. Conteneur existant limité à 1120 px, pistes de 20 rem : trois cartes à 1200 px, une à 390 px. Les quatre contenus de carte sont conservés octet pour octet ; titres, liens, images, ordre et contenu hors grille inchangés.

Preuves et sauvegarde : `output/sites/accueil-proposition/trois-par-ligne/`. `verification-rendu.json` mesure trois positions verticales identiques puis la quatrième plus basse, alignée à gauche avec la même largeur ; à 390 px, les quatre cartes sont empilées sans débordement. `verification-preparation.json` contrôle la conservation des contenus. Générateurs du portail et du sous-site synchronisés, SHA-1 courant `72bd8a404a2b02acff2bf0d62abe7f8f78d7fe71`. La modification est maintenant explicitement demandée et a été acceptée ; le refus de la retouche facultative précédente reste un fait historique, distinct de ce regroupement.
