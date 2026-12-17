---
title: "Vidéo Nephilim — livraison et reprise"
date: 2026-11-20
type: video
jeux: ["Nephilim Légende"]
modules: []
---
# Vidéo Nephilim — livraison et reprise

**Livrée le 20 novembre 2026.** Aucun travail restant pour cette demande, aucun commit demandé ni exécuté.

[Film — 23 min 45 s](../../output/videos-explicatives/nephilim/2026-11-20-r1/livraison/Nephilim-Legende-GM-OS-2.0.0.mp4) · [Notice et limites](../../output/videos-explicatives/nephilim/2026-11-20-r1/livraison/LIRE-MOI.md).

Huit chapitres, 46 séquences et 92 cartes de 7 à 13,6 secondes. Textes français sans voix, 125 mots/min et 14 caractères/s maximum, gestes à vitesse réelle. MP4 H.264 1440×1228, sans audio, textes incrustés et piste sélectionnable inactive par défaut. SRT, transcription, chapitres, pilote 2.0.0, campagne de départ, scénario et contrôles joints. Les 17 fichiers du manifeste ont été vérifiés après copie.

Durée précise : 1424,52 s. SHA-256 du film : `4dc1bfcc9f4f28fc38add487bad7be97cef80263ca29f6da1f341bcd43ed4e8f`.

Préparation Vitest r2 passée, répétition R16 passée, prise définitive `prises-r1` passée avec 46 séquences. Mire calée à 9160 ms, résolution 40 ms ; images début/milieu/fin comparées. Décodage intégral et huit chapitres vérifiés. Les 16 planches des 92 cartes et les 12 planches des 46 résultats du MP4 final ont été relues, avec huit vues détaillées en pleine résolution. Revue IA d’images ; aucun visionnage humain continu, confort humain certifié ou essai attribué à David. La fiche HTML est montrée en vue d’ensemble ; les petits libellés demandent le plein écran ou le zoom.

Limites expliquées dans le film et la notice : initiative automatique 6/4 corrigée manuellement en 12/8, palier de Traque immédiat dans GM-OS contre l’aube selon l’errata, opposition préparée de deux PJ liés sans jet PNJ automatique, choix des approches et total des dommages au MJ. Le PS de Chute utilise son contrôle dédié. Aucun module externe Nephilim au catalogue.

946 fichiers de build stabilisés, 1030 sources/scripts/prises vérifiés, plus les empreintes des deux livres NAS. Les deux seules copies PDF temporaires ont été supprimées ; aucun PDF complet livré. Aucun changement de `src/` ou `electron/`, aucune installation, publication externe ou commande git d’écriture. Registre partagé et synthèse laissés au chantier parallèle. Bruts, scripts et preuves conservés dans le dossier parent.

## Historique de préparation — terminé

Les états « en cours » ci-dessous décrivent les étapes antérieures à la livraison ci-dessus.

Dossier : `output/videos-explicatives/nephilim/2026-11-20-r1/`. Plan de 46 séquences et huit chapitres, lecture `textes-r4/lecture.json`. Aucun changement de `src/` ou `electron/`, aucune installation. Autorisation antérieure dans cette conversation pour l’instance isolée et les ports 4100/4101 conservée. Réseau extérieur bloqué, appareils physiques désactivés, profils/sauvegardes/coffre/corpus jetables, protections du launcher officiel conservées.

## Sources et préparation

Pilote `Export Dirvers/Nephilim_driver_gmos_1794393288744.gmos-driver`, 2.0.0, ID `custom-1792235906697`, gabarit `tpl-1792235906698`. Pilote et gabarit identiques structurellement à ceux du lot de recette. Campagne autorisée `output/campagnes-tests/nephilim/01-Le-Meridien-de-verre.gmos`, Astérion/Ismérie/Nahal, joueurs p-1/p-2/p-3 déjà présents dans ce lot. Aucun ancien PJ ni sauvegarde personnelle relu.

Copie `Nephilim-Meridien-TOURNAGE.gmos`, importée avec Nexus puis complétée avec `ficheNeuve` et `HealthInterpreter`. Trois PJ et douze PNJ conservés. Pour le combat, deux Vécus « Soldat chaldéen » degré3 sont ajoutés à Astérion et Ismérie, avec l’époque canonique « L’empire divin de Babylone ». Opposition préparée entre deux PJ liés, pas une prise en charge inventée des jets PNJ Nephilim. Préparation Vitest r2 passée, sauvegarde revalidée après choix du module de départ.

Build existant copié dans `build-fixe/` (dist 20/11 00h08, main 09h03). La fiche HTML et son moteur sont aussi copiés dans `build-fixe/docs/fiches/`, car le protocole natif `gmos://media/docs/...` les lit sous APP_ROOT. Les versions dans le corpus jetable servent au serveur HTTP ; elles ne suffisent pas pour la fenêtre Electron.

Quintessence et errata V1.3 lus depuis une copie temporaire autorisée : `C:/Users/david/AppData/Local/Temp/gmos-nephilim-video-f14411b1ae8f4036b18602bdcbf931bb/`. Les pages pertinentes sont extraites dans le dossier de travail, pas dans la livraison. PDF complets à retirer du temporaire après vérification, jamais à livrer. Livre imprimé p.123 : opposition de deux succès ordinaires, plus haut tirage. P.136 : une seule case par coup, ou Conséquences et une case pour le reste. Comparaisons du film 42/32 puis62/42 cohérentes avec cette table.

## Pièges déjà payés

- `global.activeModule='session'` est invalide : la semence est refusée et l’application demeure sur « The Eternal Quest ». Employer `dashboard`, puis `validateSession` après toute adaptation. Le script attend maintenant explicitement la campagne attendue avant la mire.
- Onglet desktop : **Fiche du jeu**, pas « Ma fiche » (tablette).
- Profil vierge : **Créer une fiche pour Astérion** avant de lire les champs de l’iframe.
- Le moteur HTML canonique est `docs/fiches/Character_Sheet_Manager.html` (41 Mo), la fiche dans `docs/fiches/Nephilim/`. Leur absence sous APP_ROOT provoque le refus « hello en 15 s ».
- Nexus injectState utilisé en préparation ne remet pas automatiquement le magasin séparé des réserves de table. Le script règle la Traque à1 par un vrai clic avant la mire, conformément à la recette ; il vérifie ce départ. Défauts du pilote : RK5, Intensité1, pas de lieu/conjonction.
- Le garde shell a refusé une commande de préparation parce qu’elle mentionnait des chemins source alors qu’elle n’écrivait que dans output. Fichiers de réalisation créés par apply_patch aux chemins explicites ; aucune garde du produit désactivée.

Répétition R16 en cours, session terminal 65838. R14 a validé les trois Sciences occultes, Traque, initiative corrigée, opposition complète, Santé, malus, repos, transfert et Chute ; il a révélé que les PS de Chute utilisent leur bouton dédié. Le texte a été corrigé et le geste engage désormais ce contrôle. Les d100 ont aussi une assertion sur le nombre réellement affiché. Le cadrage horizontal est ramené à gauche après le défilement pour ne pas couper les identités sous la barre latérale.

Le bouton Jet Système renvoie ici Ka-Eau seul6/4 et non12/8 : divergence gardée visible, correction manuelle des deux champs ajoutée au film, aucune modification du produit. Après deux succès ordinaires, plus haut tirage selon p.123, pas une comparaison universelle des marges.

Les dépendances HTML et l'ensemble thème/fiche/Vécus sont maintenant inclus dans les empreintes : 946 fichiers de build stabilisé, 1021 sources contrôlées au total. Aucun tournage normal à ce stade. Reprendre R16, puis prise normale `prises-r1`, calage avec `caler.py`, montage, images finales et livraison. Ne jamais livrer les répétitions rapides. Les scripts de contrôle et de livraison sont déjà adaptés.

R16 : **46 séquences passées** (Playwright, 4,9 min de gestes rapides). Prise normale `prises-r1` lancée avec lecture `textes-r4`, aucune accélération. Ne pas prendre les répétitions comme film final.

Prise définitive : **46 séquences passées**, 24,1 min Playwright. `prises-r1/prises.json` calé à9160ms sur mire unique, résolution40ms ; images 01/06/23/24/27/45/46 observées. La zone64px mélangeait le bouton et le fond ; zone8px, toléranceRGB10 documentée, une mire52images. Montage `montage-r1` en cours (session22547), texte `textes-r4`. Deux seules copies PDF temporaires supprimées ; livres NAS conservés. À faire : revue des92cartes et46résultats du MP4 final, contrôles et livraison.
