---
title: "État et reprise — vidéo ALIEN — 19/11/2026"
date: 2026-11-19
type: note-du-jour
jeux: ["Alien"]
modules: []
---
# État et reprise — vidéo ALIEN — 19/11/2026

Livraison terminée. [Vidéo 10 min 36 s et fichiers](../../../output/videos-explicatives/alien/2026-11-19-r1/livraison/LIRE-MOI.md). Détail et limites dans [la note de livraison](../2026-11-19-video-explicative-alien.md). Ne pas relancer un tournage pour retrouver le livrable.

Dossier de travail : `output/videos-explicatives/alien/2026-11-19-r1/`. Prise principale `prises-r1/`, reprise retenue `reprise-rencontre-r2/`, manifeste final `prises-montage-r2.json`, textes définitifs `textes-r6/lecture.json`, montage définitif `montage-r2/`, livraison `livraison/`. `montage-r1` et `reprise-rencontre-r1` sont des intermédiaires, conservés sans les livrer. Les fichiers d'origine avant correction éditoriale vivent dans `edition-tournee/` ; leur filiation figure dans `revision-editoriale.json`. La reprise de rencontre/initiative est tracée dans `reprise-partielle.json`.

Les trois sources vidéo ont trois décalages distincts, même pour les deux prises MJ : ne jamais copier le calage d'un client vers l'autre. Scripts de finition : `caler.py`, `caler-reprise.py`, `valider-calage.py`, `integrer-reprise.py`, `atelier_video.py`, `planches-finales.py`, `preuves-finales.py`, `livrer.py`. Les scripts qui créent un dossier refusent un dossier déjà présent. Pour refaire, partir d'une révision neuve et respecter l'autorisation locale de ports.

Pièges résolus : le constructeur de recette enveloppait le détecteur en version de données 4 alors que le manifeste et les données actuelles sont en version 5 ; seul le générateur local de cette copie a été adapté. Attendre la véritable campagne importée, pas seulement l'hydratation de l'état d'usine. L'arme doit porter la propriété `munitions` pour que le panneau du chargeur apparaisse. Ouvrir la carte `dernier-test-alien` pour dépenser l'éclat ; fermer la fenêtre de scène après invocation et viser `[data-file-initiatives-alien]` pour les deux cartes. Les accès des modules sont asynchrones : attendre chaque case cochée.

Un autre agent construisait le produit pendant la préparation. Le garde d'empreintes a arrêté un lancement ; build de 12h03 inspecté puis réutilisé, aucune construction de notre part. Quatorze sources/build contrôlés identiques à la fin. Une répétition a rencontré brièvement un Hub de test Dune concurrent sur les mêmes ports ; aucun échange de module n'a été effectué avec cette instance. Les prises retenues utilisent bien Orphée/Eli, vérifiés avant les actions. Vérifier la disponibilité de 4100/4101 avant toute reprise, sans fermer une instance appartenant à un autre agent.

Les contraintes du dépôt restent applicables : pas de git d'écriture ; demander « GM-OS tourne-t-il ? » avant toute modification de `src/` ou `electron/` ; ne jamais toucher aux données personnelles. Aucun changement du produit n'est nécessaire pour consulter ou livrer ce film. Les fichiers modifiés par les autres chantiers ne sont pas à nous.
