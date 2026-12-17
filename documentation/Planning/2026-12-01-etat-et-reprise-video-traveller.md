---
title: "Vidéo Traveller — état et reprise, 01/12/2026"
date: 2026-12-01
type: note-du-jour
jeux: ["Traveller"]
modules: []
---
# Vidéo Traveller — état et reprise, 01/12/2026

**Suite du 03/12 :** David demande le commit NOC/Traveller/campagnes. La livraison finale et ses
sources de reproduction sont réunies ; prises brutes et montages intermédiaires restent locaux.
Les mentions « non commité » ci-dessous décrivent l’état avant cette demande, sans push demandé.

**Livré :** [MP4 de 26 min 30 s](../../output/videos-explicatives/traveller/2026-11-30-r1/livraison/Traveller-Les-cinq-ateliers.mp4), [notice, chapitres et campagnes](../../output/videos-explicatives/traveller/2026-11-30-r1/livraison/LIRE-MOI.md).
Tournage le 30/11, livraison le 01/12/2026. Pilote **2.3.0**, module natif **5.0.0**, livre v2.2 et Garde Haute : cinq ateliers dans un même pupitre.
33 séquences, 69 cartes françaises, sept chapitres, H.264 sans audio ni accélération.
Taille 57918513 octets ; SHA-256 : `af4ef6ce98ff65d08925166a902eb8fb3616e8bf9e8f44817badce588066c2d8`.

David demande « GM-OS Vidéos explicatives — des modules du jeu Traveller ». Le même dispositif de tournage
isolé, déjà autorisé pour NOC dans cette session (« ok vas-y »), est réutilisé : profil, sauvegardes,
corpus, coffre et ports 4100/4101 jetables, appareils coupés et réseau externe bloqué.
Aucun git d’écriture, paquet installé, envoi externe ou changement du produit pour cette vidéo.
La correction NOC et les travaux étrangers sont conservés.

## Ce que montre le film

- Noctule, Franc-Marchand de démonstration ; Nora Pilote, Ilan Astrogateur et Ingénieur.
- Atlas : Sel, Relais des Absents, Veille générée puis gardée, route et voie ; les mondes sont fictifs.
- Commerce : avance 300 000 Cr, amarrage 4 000, passage 6 500, fret 4 t à 1 000 Cr/t,
  achat 13 000 puis vente 23 000 ; chaîne de saut de 172 h consommant 20 t ; ravitaillement
  de 10 000 Cr porté à la période de 219 529 Cr ; caisse finale **96 971 Cr**.
- Combat : tourelle laser pulsé, Vigie ; Initiative Noctule 14 contre Vigie 13 ; attaque infligeant
  6 dégâts après évitement/blindage, réponse adverse de 10 dégâts ; coque **70/80**, Propulseur-M 2
  et Poussée 0 conservés après clôture ; petite baie montrée puis retirée au clavier.
- Garde Haute : deux corvettes adaptées avec un faisceau de particules, fiche calculée, amiral,
  Initiative, tir de chaque camp, Moral tiré et Compétence alliée **+2 choisie par le meneur**,
  bataille laissée au round 2. Deux unités illustrent le calcul, sans prétendre une grande bataille.
- Rechargement réel : vaisseau, commerce, saut, périodes et bataille retrouvés à l’identique.

La campagne de recette historique 2.0.0 est intacte. Sa copie reçoit le pilote/gabarit 2.3.0
par Nexus en mémoire et la semence native validée. Les six personnages, santé, consommations,
équipements, PNJ et 49 médias sont conservés. Une archive de départ et une archive de fin sont
livrées ; la seconde reprend le stockage privé natif, comparé à la vue filmée et validé au moteur.
Son import/export par interface n’a pas été filmé.

**Exemples préparés annoncés :** dés du module à quatre dans le seul processus principal jetable,
fonction aléatoire restaurée dans finally ; effets de compétences saisis, aucun jet de compétence joué.
Pendant les séquences : vrais clics, saisies, choix et touches, aucune écriture directe au magasin.

## Vérifications et limites

**93 tests des modules existants réussis**, import de préparation et archive finale contrôlés séparément ;
build tsc -b/Vite **code 0**, journal build-verifie.log. La première redirection PowerShell a rapporté
un code 1 à cause du flux de l’avertissement Browserslist, malgré les bundles générés ; la reprise
avec capture native a confirmé le code 0, sans installation ni changement applicatif.
Répétition complète r6 réussie ; prise normale complète, checkpoint après chaque séquence.
Mire mesurée et contrôles début/milieu/fin ; décodage intégral, flux et chapitres vérifiés.
Les 69 cartes et 33 résultats extraits du MP4 final ont été examinés sur les planches, avec les vues principales en grand et contrôles début/milieu/fin. Ce contrôle par images ne remplace pas un visionnage humain continu.

- Visionnage humain continu à vitesse normale non exécuté ; les temps et planches ne certifient pas le confort humain.
- Vraie tablette, transport Hub physique, redémarrage du processus et export/import par interface non filmés.
- Le panneau des contrats est masqué sans prochaine destination ; le film choisit Veille après l’arrivée.
- La ligne de baie déborde dans ce cadrage : retrait réel au clavier par Tab puis Entrée sur ×.
- Les jets du module sont des exemples préparés à quatre ; les effets de compétences sont saisis, sans démonstration de leur jet.
- Deux unités illustrent les règles de flotte ; tous les armements, missiles, escadrons et abordages ne sont pas couverts.

Les limites de destination et de ligne de baie sont consignées, sans correction du produit.
Aucun essai supplémentaire de David n’est déduit du film. Pour reprendre : REPRODUIRE.md,
sources.json, plan.json, textes-r6, prises-r1 et montage-r1. Bruts et répétitions conservés.
Changements de documentation et artefacts non commités. Registre § 295/ligne 231 et synthèse
(vue d’ensemble et section Traveller) mis à jour avec cette livraison.

La copie complète des deux documents partagés a été refusée par le contrôle automatique, par précaution pour les changements existants. La livraison a finalement utilisé des insertions ciblées dans le registre et la synthèse. Leur contenu antérieur a été contrôlé conservé ; le résultat correspond exactement à la préparation vérifiée. Aucune approbation supplémentaire ni écrasement global n’a été utilisé.
