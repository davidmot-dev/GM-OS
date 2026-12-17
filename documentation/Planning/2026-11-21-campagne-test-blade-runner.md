---
title: "Blade Runner — campagne de test Les Cendres d’Aurora"
date: 2026-11-21
type: recette
jeux: ["Blade Runner"]
modules: []
---
# Blade Runner — campagne de test Les Cendres d’Aurora

Livraison du 21 novembre 2026, demandée avec le plugin GM-OS Campagnes de test. Statut **PRÉPARÉ** : aucune recette humaine ou partie jouée déclarée.

## Livraison

- [ZIP complet](../../output/campagnes-tests/blade-runner/Blade-Runner-Les-Cendres-d-Aurora-Campagne-de-test.zip), 8 112 334 octets, 91 fichiers, 90 empreintes internes vérifiées.
- [Guide d’import](../../output/campagnes-tests/blade-runner/LIRE-MOI.md), scénario du meneur, cahier, matrice, résultats CSV et rapports dans le même dossier et le ZIP.
- Un seul `.gmos` : douze séances, quatre actes narratifs, 36 scènes de fiction et dix ateliers dans un acte hors fiction ; trois héros liés aux trois joueurs du relevé autorisé, trois profils RECETTE, treize PNJ, dix plans, vingt-six indices, trois rencontres et 43 médias.
- Soixante cas humains **NON TESTÉ**, observations et preuves laissées vides.

Empreinte SHA-256 du ZIP : `a068a7279bdd0e3d0bdde34ed22994397d885dc7754c6db45a3c3327e8c54f47`.

Empreinte du `.gmos` : `18cd4fb5b08851ef7e2a0e76f920da582c6ca72621e37aceb3feae3b273905f3`.

## Pilote et préparation

Copie inchangée de [Blade-Runner-2.1.0.gmos-driver](../../Export%20Dirvers/corriges/Blade-Runner-2.1.0.gmos-driver), SHA-256 `48b981e8ef99555069efbc4679c5f1eb3e5c9af0b87b4dda078426b16ece8954`, identifiants existants conservés. Les données décodées du pilote et du gabarit embarqués sont identiques à cette source. Le pilote a le même contenu de données que l’export courant lors de la préparation.

Le générateur utilise la naissance native puis l’alignement natif de Santé depuis la fiche : la naissance générique seule laisse ici une valeur par défaut inadaptée. Le suivi de blessures passe par les fonctions natives. La plaie RECETTE du profil BLESSE est synthétique et signalée comme telle. Les autres profils du bestiaire ne reçoivent pas de Sang-froid inventé ; Noé N-9 est une adaptation explicitement décrite.

Aucun module indépendant compatible déclaré. Le pilote n’emporte pas ses quatre tables critiques : vérifier leur installation Table-OS par `DEPENDANCES-TABLE-OS.md` avant les tirages. Aucun contenu de table officiel fabriqué. Quarts, Pause, progression, Promotion, Humanité et décisions V-K/référentiel restent au livre et au MJ.

## Vérifications réalisées

**133 contrôles automatisés réussis, zéro échec**, avec Vitest limité à quatre workers. Ils couvrent le lot, l’import Nexus en mémoire et sa sauvegarde, les dés échelonnés et le forçage, le suivi de blessures, l’initiative, les attaques adverses et la charge destinée aux joueurs. Restauration locale de champs d’essai vérifiée ; Nexus Remplacer ne constitue jamais un reset d’atelier.

Le vérificateur portable du plugin valide le bundle. Les 43 médias sont décodés et rendus hors ligne avec Edge, puis examinés sur onze planches contact. La bannière est existante ; les plans sont schématiques, les pièces et cartouches sont typographiques, sans portraits illustrés ni son. La pièce intitulée Photographie de scellé est une aide textuelle.

Relecture IA des voies d’enquête, douze séances et quatre fins : preuves médicales, de transport et financières indépendantes, séances 4 et 5 interchangeables, échéances annoncées, aucun combat ou retrait imposé de Noé. Les blessures de recette restent hors fiction.

Réouverture indépendante du ZIP par Python : CRC, 90 empreintes, unicité du `.gmos`, pilote inchangé, égalité des données pilote/gabarit, CSV et liaison des 133 résultats au SHA du lot vérifiés. Les sources techniques liées à la préparation n’ont pas changé lors du contrôle final.

Restent **NON EXÉCUTÉS** : import par la fenêtre Electron, parcours réel de fiche/Combat-OS, tables critiques sur le poste, Hub physique/tablettes, reprise après redémarrage et recette humaine. Aucun essai réseau ou contrôle global de confidentialité prétendu.

## Reprise et périmètre

Sources reproductibles : `outils/campagnes-de-recette/blade-runner*.mjs`, test et setup dédiés, `vitest-blade-runner.config.mts` dans le même dossier ; commandes dans `REPRODUIRE.md` livré. Le lot est sous `output/campagnes-tests/blade-runner/`.

Aucune modification applicative dans `src/` ou `electron/`, aucun pilote amélioré, aucune donnée utilisateur touchée, aucun commit. Les fichiers et exports d’autres travaux ont été laissés intacts. Le registre partagé, déjà occupé au début de cette tâche, n’a pas été modifié ; cette note porte la reprise de la campagne. Aucune mise à jour de synthèse des améliorations de pilotes nécessaire : seul un lot de recette a été créé.
