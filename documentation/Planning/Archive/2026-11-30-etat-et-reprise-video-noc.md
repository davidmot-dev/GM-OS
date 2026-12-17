---
title: "Vidéo des quatre modules NOC — état et reprise, 30/11/2026"
date: 2026-11-30
type: note-du-jour
jeux: ["NOC"]
modules: []
---
# Vidéo des quatre modules NOC — état et reprise, 30/11/2026

**Suite du 03/12 :** David demande le commit NOC/Traveller/campagnes. Le correctif, son test et
la livraison finale sont réunis avec les sources de reproduction ; prises brutes et montages
intermédiaires restent locaux. La mention « non commités » plus bas décrit l’état avant cette demande.

**Livré :** [MP4 de 19 min 08 s](../../../output/videos-explicatives/noc/2026-11-29-r1/livraison/NOC-Les-quatre-modules.mp4),
[chapitres, SRT, transcription et campagne](../../../output/videos-explicatives/noc/2026-11-29-r1/livraison/LIRE-MOI.md).
Quatre modules, six chapitres, 28 séquences, 56 cartes françaises sans voix. H.264 1440 × 1000,
27 509 189 octets, sans audio. SHA-256 :
`fab42119c0036147ffe9a919bb73f1d79107b46a1829a73b47b3208f114a42b2`.

David demande le 29/11 « des modules du jeu NOC » avec le plugin GM-OS Vidéos explicatives.
Le 30/11, il autorise l’instance jetable et ses ports locaux (« ok vas-y »), puis confirme
avant correction de src/ : « non cela ne tourne pas ». Aucune donnée personnelle lue,
aucune installation, aucun git d’écriture ni publication externe.

## Ce qui a changé

Le vrai parcours Electron révèle que Sources cherche `menace` en minuscules alors que NOC
2.4.0 déclare `Menace`. **Corrigé dans** `src/modules/modulesDuJeu/sourcesNoc/raccordNatifDesSourcesNoc.ts` :
suivre la destination du débordement du Fiel déclarée dans le pilote, refuser une destination
absente. Test permanent dans `raccordNatifDesSourcesNoc.test.ts`. **19 tests ciblés réussis**
(16 Sources + 3 sur l’archive réelle), types, lint ciblé et build réussis. Pilote **2.4.0 inchangé**,
toujours disponible dans [corriges](../../../Export%20Dirvers/corriges/NOC-2.4.0.gmos-driver).
La correction concerne le code de l’application, pas une nouvelle archive de pilote.

Copie de tournage de « Le neuvième timbre », trois Héros, douze PNJ et 39 médias, importée avec
les fonctions Nexus en mémoire puis chargée par le chemin natif de semence. Santé, équipements
et Cabale conservés. Exemples annoncés : Soren Artisanat/Ingénierie 6 et Progression 4, Daria
Rang 1/Bureau 3, Menace 2 avant la prise. La campagne livrée est l’état de départ préparé.

## Ce que montre et prouve le film

- Bureau : effets coûtant 3 niveaux, délai 7 h, validité 98 h, délivrance 7 et expiration 105.
- Sources : Cube déjà compris, Fichier 2 conservé, Marqué +3 avec Menace 2, Petite Faveur de
  Nora 2 → 1 et Traque d’Administration 3 → 1 ; écriture et reçu sur la Cabale native.
- Archives : dossier, image de cladogramme originale, v1 figée, correction privée v2,
  transmission ciblée et retrait de v1 conservant v2.
- Éveil : illumination historique, jalon, référence Artisanat, Prodige financé par Progression
  4 → 2 avec un seul reçu, réalisation à l’intermède puis transmission ; rechargement contrôlé.

Répétition complète réussie (`repetition-r6`). Prise normale : les 27 premières séquences
sont achevées ; une course de rendu interrompt la navigation du dernier contrôle après
rechargement. **Le dernier chapitre est repris sur une nouvelle instance identique**, préparée
par les 27 mêmes gestes d’interface ; sa préparation rapide est exclue du montage.
Les horodatages originaux sont retrouvés depuis les attentes et leurs fins réelles dans
la trace, pas depuis des durées supposées. La trace, les captures et les preuves restent dans
`prises-r1/` ; la reprise et ses preuves dans `reprise-persistance-r1/`.

Calage mesuré sur chaque mire et images de début/milieu/fin examinées. Quelques accents perdus
à l’encodage Windows sont restaurés dans une copie de montage : cartes et durées strictement
identiques, empreintes avant/après et preuve conservées. La marge grise du screencast est
retirée après contrôle de luminance de 21 649 images ; proportions et interface entière
conservées. Les 28 703 images et la durée sont identiques avant/après recadrage.

**Vérifié :** décodage intégral, flux sans audio, piste optionnelle inactive, six chapitres,
56 cartes et 28 résultats extraits du **MP4 final** examinés, avec les vues principales en grand.
[Rapport final et limites](../../../output/videos-explicatives/noc/2026-11-29-r1/controle-final.json).
**Non exécuté :** visionnage humain continu à vitesse normale ; les planches et les temps de
lecture ne le remplacent pas. Vrai Hub/tablettes, redémarrage du processus, reprise sur panne
et export/import final par interface non filmés. Aucun essai de David déduit de ces contrôles.

## Reprendre sans repayer

Le film livré vient de `montage-r3/`. Conserver les bruts, la trace et les versions précédentes.
Les scripts `tourner-reproductible.spec.ts` / `playwright-reproduction.config.mts` utilisent les
textes finaux, attendent le rendu réel après rechargement et écrivent un checkpoint après
chaque séquence. Leur découverte Playwright est vérifiée ; cette nouvelle variante entière
n’a pas été refilmée une seconde fois. Aucun service supplémentaire requis pour le montage.

Electron et FFmpeg installés échouent sous le confinement de cette session ; leur exécution
hors confinement a réussi avec les mêmes protections du helper officiel. Aucun paquet installé.
L’écriture de certains grands documents a aussi exigé l’exécution hors confinement ; contenus
précédents et changements étrangers conservés.

Manuels 53/54, synthèse NOC (vue d’ensemble et section) et registre § 294/ligne 230 actualisés.
**Deux fichiers applicatifs créés/modifiés et documentation/artefacts non commités.** Aucun
commit ni push demandé pour cette livraison. Les exports étrangers et autres travaux sont préservés.
