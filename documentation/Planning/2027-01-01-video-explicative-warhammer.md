---
title: "Warhammer — réalisation de la vidéo explicative"
date: 2027-01-01
type: chantier
jeux: ["Warhammer"]
modules: []
---

# Warhammer — vidéo explicative

David invoque **GM-OS Vidéos explicatives : Warhammer**. [Registre § 390](2026-08-23-chantiers-gares.md#390--warhammer--vidéo-explicative--01012027).

## Préparation

Pilote courant **2.2.0**, `custom-1798673679997`, gabarit `tpl-1798673679998`, 332 champs ; la campagne révisée du 01/01/2027 lui correspond exactement. Le lot historique 2.0.0 du 31/12 est conservé.

[Dossier de tournage](../../output/videos-explicatives/warhammer/2027-01-01-r1/LIRE-MOI.md) ; [scénario](../../output/videos-explicatives/warhammer/2027-01-01-r1/scenario.md), [plan](../../output/videos-explicatives/warhammer/2027-01-01-r1/plan.json), [80 cartes](../../output/videos-explicatives/warhammer/2027-01-01-r1/textes-r3/textes.md), [couverture](../../output/videos-explicatives/warhammer/2027-01-01-r1/couverture.md), [rapport](../../output/videos-explicatives/warhammer/2027-01-01-r1/RAPPORT-PREPARATION.md).

**40 séquences, huit chapitres**, sans voix ni piste audio : repères, fiche et Augmentations, Test et coût de Chance, combat complet puis Empoignade/monture/silhouette, Corruption et Sombre Pacte, Prière et Colère, catalogue/Incantation/Focalisation/Projectile, persistance et reprise. Aucun module externe compatible trouvé dans le catalogue et les manifestes actuels ; les outils montrés sont natifs. Les effets à arbitrer manuellement sont dits dans les textes.

Copie distincte : profils et santé inchangés, première séance active ; la rencontre Projectile vise un garde préexistant sain, distinct de la cible blessée pendant le premier échange. Semence produite par Nexus et le schéma natifs, 48 médias remappés. Les dés saisis sont annoncés comme exemples préparés ; le Sombre Pacte relance réellement. Aucun remplacement global ne restaure un atelier.

Sources : `outils/gmos-videos/preparer-warhammer.mjs`, `warhammer-preparation.test.ts`, `warhammer.vitest.config.mts` ; gestes : [videoExplicativeWarhammer.spec.ts](../../e2e/videoExplicativeWarhammer.spec.ts). Helper du plugin copié avec son empreinte. Aucun `src/` ou `electron/` modifié.

## Contrôles effectués

Plan v2 accepté par `atelier_video.py verifier-plan` ; 80 cartes conformes à trois lignes et 46 caractères. Temps minimaux : environ **23 minutes hors gestes**, lecture à 110 mots/minute et 12 caractères/seconde, installation, marge et pauses incluses. Ce n'est pas la durée d'un film fini ni une certification de confort humain.

**Quatre tests de préparation réussis** : sources et copie concordantes, import en mémoire/semence validée, modules absents, calculs des coups et correspondance des 40 actions au plan. `npm.cmd run build` réussi ; artefacts et journal empreintés dans `verification-build.json`. Lint ciblé : zéro erreur, avertissements sur les types JSON des scripts de test.

FFmpeg et FFprobe **9.0.2** existent via WinGet. Leur répertoire est inaccessible sous confinement ; versions constatées en lecture seule avec élévation. Aucune installation. Sorties sous `output/`, hors Git ; aucun service avant accord, aucune donnée personnelle consultée.

## Autorisation et tournage

**Autorisé par David le 01/01/2027 : « oui ».** Une répétition rapide complète de 40 séquences réussit, sans erreur de page ; les cadrages du WebM sont examinés. La prise normale de 40 séquences est terminée, sans erreur de page. Le MP4 final est livré ci-dessous. Périmètre autorisé : instance Electron par `lancerGmOs`, ports du worker 0 **4100 et 4101**, profil, sauvegardes, corpus, coffre et USERPROFILE jetables, appareils coupés et réseau externe bloqué. Règle : [AGENTS.md](../../AGENTS.md), « ne lance aucun service réseau sans demande » ; le skill demande de vérifier cet accord avant de lancer.

Après accord : `GMOS_WARHAMMER_TOURNAGE_AUTORISE=1`, répétition distincte avec `GMOS_WARHAMMER_REPETITION=1`, puis prise normale dans un autre dossier neuf. Commande : `npx.cmd playwright test e2e/videoExplicativeWarhammer.spec.ts --workers=1 --reporter=list`, avec une sortie isolée. Le monteur refuse une répétition rapide. Vérifier sources et build avant chaque prise ; ne pas corriger le produit pour contourner un défaut rencontré.

Après fermeture : calage mesuré sur trois repères et contrôlé sur trois états. Montage avec `atelier_video.py monter`, décodage intégral et examen des images du MP4 final effectués. Visionnage humain continu et confort de lecture humain non évalués.

## Pièges

Python `-I` ignore `PYTHONIOENCODING` : ajouter **`-X utf8`**, puis `-I -B`, pour afficher « − » sans erreur de console. La commande réussie a produit `textes-valides/`. Pour le Test, viser le « Dé déjà lancé » de la région **Préparer** ; la Corruption a un autre champ. Un changement du plan impose de régénérer les textes et de refaire les prises devenues trop courtes ; préserver les rapports historiques.

La répétition a précisé le script : attendre la création de fiche ; respecter les résultats opposés et l’arme proposée au PNJ sans Atout ; utiliser TOUR SUIVANT sans sensibilité à la casse ; distinguer Fin de combat et Reset Combat. Le gros plan natif 130 % de la réponse adverse a été vérifié dans le WebM, avec retour à 100 %. Aucun correctif applicatif.

## Livraison du 01/01/2027

**[Vidéo H.264 de 33 min 13 s](../../output/videos-explicatives/warhammer/2027-01-01-r1/montage-r1/video.mp4)**, 1600 × 1350, sans piste audio. [Lecteur local avec huit chapitres](../../output/videos-explicatives/warhammer/2027-01-01-r1/LECTEUR.html), [SRT](../../output/videos-explicatives/warhammer/2027-01-01-r1/montage-r1/sous-titres.srt), [transcription](../../output/videos-explicatives/warhammer/2027-01-01-r1/montage-r1/transcription.md), [rapport et limites](../../output/videos-explicatives/warhammer/2027-01-01-r1/RAPPORT-DE-LIVRAISON.md), [empreintes de livraison](../../output/videos-explicatives/warhammer/2027-01-01-r1/fichiers-livraison.json). Sorties conservées hors Git, bruts et répétitions compris.

40 séquences normales, 80 cartes ; aucun geste accéléré. Décalage réel de 440 ms, contrôlé début/milieu/fin, dérive maximale mesurée 40 ms. Le résidu technique initial est remplacé par le maintien de la première image réelle suivante pendant 16 images (640 ms), avant tout geste : durée totale, lecture et actions conservées, provenance consignée dans prises-r2/intro-provenance.json. Les sources au tournage et celles de la postproduction sont relevées séparément.

Le MP4 a été décodé intégralement ; les 80 cartes et 40 états après action ont été examinés en images, avec gros plans du combat, de la Prière et du Projectile. Textes entièrement dans la bande ajoutée ; piste de textes optionnelle inactive. Après rechargement : Chance JET 1, Corruption 2, Péché 1 et cible 2 ; énergie de Focalisation dépensée. Fin de combat consigne le bilan, Reset Combat vide ensuite le plateau ; les fiches du premier échange gardent 4 Blessures.

Le lecteur hors ligne fonctionne dans Edge, profil éphémère : huit accès aux chapitres, métadonnées et vidéo chargées, aucun débordement à 1600 et 390 px, aucune erreur de page ni requête réseau. **Essayée par David le 01/01/2027** : « les essais sont bons ». À la livraison, le visionnage continu et le confort n'étaient pas évalués ; elle ne remplaçait ni les onze cas de recette à la table, ni une tablette physique, ni les essais de David déjà consignés ailleurs.
