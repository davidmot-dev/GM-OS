---
title: "Pénombre — campagne de test : Le Dernier Accord de Bellombre"
date: 2026-11-22
type: recette
jeux: ["Pénombre"]
modules: []
---
# Pénombre — campagne de test : Le Dernier Accord de Bellombre

Livraison du 22/11/2026 par Codex, via GM-OS Campagnes de test. **LOT PRÉPARÉ**, pas de recette humaine ou de manipulation des données de David.

## Livrables

- ZIP : `output/campagnes-tests/penombre/Penombre-Le-Dernier-Accord-de-Bellombre-Campagne-de-test.zip` — 4 584 106 octets, 91 fichiers, 90 empreintes internes contrôlées.
- SHA-256 ZIP : `6426b965022181112529f5dacb34567c554314863648ec88614ee2f9a0b3d708`.
- Unique archive : `01-Penombre-Le-Dernier-Accord-de-Bellombre.gmos`, SHA-256 `71a1014e5b253b0c8f51ac6bf52c195e4a9f1b4b5eb2ace11f257640b12e4b37`.
- Pilote corrigé **2.0.0** inchangé, depuis `Export Dirvers/corriges/Penombre_driver_gmos_2.0.0.gmos-driver`, SHA-256 `871cb9fa05047a9f8a5ef566b17ff31b1503895b7ea95408d53ec7e8db9a827f`. Premier export forgé 1.0.0 écarté, pas modifié.
- Guide d’import, campagne du meneur, matrice, cahier de 67 cas, CSV, états de référence, limites, rapports et sources de reproduction joints. Fiche HTML et correspondance courantes copiées sans modification.

## Campagne

Douze séances préparées, quatre actes et 36 scènes narratives, plus dix ateliers hors fiction dans un cinquième acte. Trois héros nouveaux pour les joueurs autorisés p-1/p-2/p-3, trois profils synthétiques RECETTE, treize PNJ, dix lieux, 26 indices, quatre rencontres et quatre fins.

Fiction originale d’Urguemand : carillon de Bellombre, récits prêtés et anciennes promesses de réparation. Trois voies de preuve ; visites des séances 4/5 interchangeables ; témoignages volontaires ; combat et opéra facultatifs. L’opéra n’offre ni guérison définitive de dissonance ni guérison de peste.

43 médias embarqués : bannière Pénombre existante, dix plans schématiques sans échelle, 24 aides textuelles de pièces, six cartouches de personnages et deux pièces de recette. Décodage/rendu hors ligne, onze planches examinées par IA. Pas de portrait illustré ou de son nouvellement créé.

## Vérifications

**126 contrôles ciblés réussis, zéro échec**, sur le SHA final. Moteur et panneau natifs, coûts, D20, relance, conséquences conservées, partition, timbre, magie, conscience, ressources de table ; structure, liens, joueurs, naissance/alignement, correspondance HTML 69 clés pour 70 champs, caviardage de marqueurs fictifs, import Nexus en mémoire et sauvegarde valide.

Restauration locale éprouvée : réserve commune réellement notée à 6, dépense à 4, retour à 6 ; ACTIF 2→1→2 ; dé D12 d’Alix et TEMOIN_FICTION conservés après sérialisation. Ne pas remettre systématiquement la réserve à 10. **Nexus Remplacer concerne toute la campagne**, jamais un reset d’atelier.

Second lecteur indépendant Python : CRC ZIP et .gmos, toutes les empreintes, pilote/gabarit embarqués exacts, une seule campagne, 67 lignes NON TESTÉ avec preuves et observations vides, sources courantes inchangées. Rapports externes `verification-emballage.json` et `verification-independante.json`. ESLint : zéro erreur sur test/setup ; configuration .mts ignorée avec un avertissement, exécutée avec succès par Vitest.

Livre enregistré consulté aux pages 50–75 et 102–103 ; pages 53/64/66/67 relues en image pour les budgets et pouvoirs de naissance. Empreinte du PDF `dbfc44ab615617f8e8cbb1ed9224672e3057bf7cee40b34d518c087157d57c86`. Copie temporaire intégrale supprimée après contrôle, aucun PDF dans le ZIP. Le relevé de consultation est conservé dans les sources, sans prétendre relire le livre à chaque génération. Corpus existant de 19 fiches relues pris comme source ; pas de nouvelle relecture intégrale.

## Reprise

Importer le seul .gmos en Tel quel sur une instance de recette. Lire LIRE-MOI et ANOMALIES-CONNUES. Vérifier la disponibilité du moteur Pénombre et du modèle penombre-standard-fr du chantier voisin ; l’archive n’installe pas le code applicatif. Aucun module indépendant compatible ni table Table-OS requis par ce pilote.

Restent NON EXÉCUTÉS : Electron, import/sauvegarde/réouverture en fenêtre réelle, fiche HTML réelle, transport/droits effectifs, Hub 360/768/1180 et appareils physiques, matériel, audio, IA/TTS et partie humaine. Les 67 cas humains du CSV restent NON TESTÉ.

Sources propres : `outils/campagnes-de-recette/penombre*` et `vitest-penombre.config.mts`. Commandes dans REPRODUIRE.md. Aucun fichier applicatif, pilote, corpus ou donnée privée modifié par ce chantier. Les registres partagés et la synthèse des pilotes, déjà modifiés par le chantier voisin, n’ont pas été réécrits. Aucun commit ni push pour cette campagne sans nouvelle demande explicite.
