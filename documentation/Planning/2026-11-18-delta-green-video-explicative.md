---
title: "Delta Green — vidéo explicative : préparation du 18/11/2026"
date: 2026-11-18
type: video
jeux: ["Delta Green"]
modules: []
---
# Delta Green — vidéo explicative : préparation du 18/11/2026

Demande de David : **« [@GM-OS Vidéos explicatives] sur Delta Green »**.
Méthode appliquée : plugin `gmos-videos` 0.1.0, français parlé et sous-titres français,
rythme posé, vraie application sur campagne de test. **Livrée : vidéo de 17 min 21 s**,
[MP4 final](../../output/videos-explicatives/delta-green/2026-11-18-r1/livraison/Delta-Green-GM-OS-2.1.0.mp4),
[fichiers et rapport](../../output/videos-explicatives/delta-green/2026-11-18-r1/livraison/LIRE-MOI.md).
Les sections de préparation ci-dessous conservent l'état antérieur au tournage.

[Dossier et reprise](../../output/videos-explicatives/delta-green/2026-11-18-r1/LIRE-MOI.md),
[scénario](../../output/videos-explicatives/delta-green/2026-11-18-r1/scenario.md),
[plan](../../output/videos-explicatives/delta-green/2026-11-18-r1/plan.json),
[copie de campagne](../../output/videos-explicatives/delta-green/2026-11-18-r1/Delta-Green-Les-dossiers-de-la-pluie-TOURNAGE.gmos).

## Acquis vérifiés

- Pilote réel **Delta Green 2.1.0**, `custom-1794500163201`, gabarit `tpl-1794500163202`,
  **213 champs**. Le lot historique ciblait 2.0.1 et 164 champs. Identité et SHA-256 relevés.
- Une **copie de tournage** du lot « Les dossiers de la pluie », fiction et IDs conservés,
  49 champs ajoutés par les valeurs de naissance du moteur, santé recalculée par les vrais
  constructeurs. Les trois PJ de fiction gardent chaque valeur existante. Le profil hors fiction
  JET reçoit les valeurs de démonstration et un opposant synthétique est ajouté pour l'exercice.
  Les 26 médias sont conservés et comparés par empreinte. Aucun lot historique régénéré.
- **Nexus en mémoire** : manifeste valide, injection par l'importeur existant, dépendances 2.1.0
  présentes, trois joueurs et onze PNJ, sauvegarde produite puis validée pour la semence jetable.
  Les médias portables sont remappés par la fonction Nexus. Test ciblé réussi ; ceci ne constitue
  pas une preuve d'import Electron ou de persistance réelle.
- **26 séquences**, cinq chapitres : repères, fiche et jauges, test et opposition, combat complet,
  SAN/amélioration/récapitulatif. Exemple prévu : DEX13/10, critique33/50, dégâts3×2=6,
  réponse25/40 et dégâts4, PJ12→8PV, adversaire12→6PV ; SAN50→40, SR40→30, expérience50→53.
  Chaque séquence décrit le geste et les assertions, sans déclarer l'attendu déjà observé.
- **Aucun module externe compatible** : catalogue et références de pilote vérifiés au moteur.
  Suites du jet et conséquences de combat sont natives. Les armes sont des profils pédagogiques,
  pas une validation du catalogue officiel ; létalité/couvert non démontrés dans cet échange.
- **52 WAV français** Microsoft Hortense, Windows SAPI local, vitesse −1 : **704 secondes**
  de narration ; **878,2 secondes minimum** avec les marges et pauses avant les gestes.
  Empreintes, décodage WAV standard, durée et signal non nul vérifiés. Débits 97,2–143,9 mots/minute.
  **Écoute, prononciation et adéquation humaine du débit non exécutées.**
- Script Playwright préparé, import syntaxique et inventaire `--list` réussis. Il utilise
  `e2e/lancerGmOs.ts`, protège les données, montre les clics, borne puis restaure le hasard,
  conserve les observations et refuse de partir sans la variable correspondant à l'accord de David.
  Aucune répétition ni prise n'a été lancée : les locators restent à éprouver réellement.
- `npm.cmd run build` **réussi**, types compris. Avertissements de découpage Vite et base
  Browserslist ancienne conservés, aucune installation. Pas de modification dans `src/` ou `electron/`.

## Dépendance avant le tournage

`AGENTS.md` : **« N'installe aucun paquet et ne lance aucun service réseau sans demande. »**
Le lanceur de test démarre les services sur **4100 et 4101**. L'invocation du plugin demande
la vidéo mais ne donne pas encore l'accord explicite sur ces services, que le skill exige de
vérifier avant lancement. La préparation est terminée sans démarrer GM-OS ni ces services.
Demander l'accord précis pour l'instance jetable et ces deux ports, puis seulement tourner.

Après cet accord : écouter un extrait français, répétition marquée rapide (jamais montée comme
film final), corriger les locators si nécessaire, tourner à vitesse normale, caler le WebM sur
son repère visible, vérifier début/milieu/fin puis monter. Le MP4 final devra être décodé et relu
entièrement, avec voix, SRT, transcription et chapitres. Aucun film muet ni diaporama de substitution.

## Pièges et coordination

- SAPI énumère les voix sous confinement mais la génération n'y produit qu'un WAV de 46 octets.
  Première tentative `audio/` conservée ; `audio-r2/` est la génération complète après exécution
  hors confinement autorisée. Ce n'est pas une absence de voix installée.
- FFmpeg et FFprobe **sont installés** dans WinGet, mais le confinement refuse l'accès au sous-dossier.
  Le chemin exact est dans le LIRE-MOI ; ne pas installer un deuxième outil.
- PowerShell refuse `npm.ps1` : utiliser `npm.cmd`. Aucun changement de politique d'exécution.
- Le registre, la synthèse et la note du 17/11 étaient déjà modifiés par d'autres travaux :
  conservés intacts. Reporter ce lot à leur prochaine consolidation. Aucun pilote amélioré ici,
  aucun statut « testé par David » ajouté. Aucun commit ni push demandé pour ce lot.

Les preuves techniques sont dans le dossier de préparation. Pas de WebM, MP4 ou SRT final à
annoncer tant que le tournage n'a pas été autorisé et réellement exécuté.

## Autorisation et réalisation — suite

David répond **« oui vas-y »** à la demande précise d'instance jetable et de ports 4100/4101.
Cette autorisation couvre les répétitions, le tournage et le montage locaux de cette vidéo.
Le lancement Electron confiné échoue sur le GPU ; l'exécution hors confinement conserve toutes
les gardes du lanceur. La répétition r5 passe les 26 séquences et la persistance réelle.
Le cadrage des jauges et le zoom de fiche sont affinés avant la prise finale ; la première
prise normale r1 est arrêtée tôt et conservée, sans être présentée comme un film terminé.

## Livraison finale

- **Prise r2 réussie**, 26 séquences, environ 17 min 30 de brut ; aucun mode rapide final.
  **MP4 : 17 min 21,32 s**, 45 154 045 octets, H.264/AAC, 1600 × 1164, 25 images/s.
- **52 WAV français r3**, Microsoft Hortense, 717,7 secondes de narration. Une limite du
  formulaire est explicitée : PV/VOL s'affichent sur une échelle générique de 100, alors que
  les maxima réels du profil sont 12 et 10 (corrects dans Combat-OS). Aucun correctif applicatif.
- Repère de 2 secondes détecté et vu à 0,320 s ; images avant/après contrôlées début/milieu/fin.
  Seules les marges du screencast sont retirées ; interface intégrale agrandie proportionnellement,
  bande de sous-titres ajoutée dessous. Pas d'accélération.
- **138 blocs de sous-titres**, français incrusté et piste sélectionnable inactive par défaut,
  SRT séparé, transcription, cinq chapitres dont titres et bornes vérifiés dans le MP4.
- **Décodage intégral sans erreur**, comparaison des flux image/son avant/après le réglage du
  conteneur, empreintes identiques ; quatre planches des 26 séquences et huit vues pleine taille
  du **MP4 final** relues. Les 78 vues avant/geste/après restent dans `controle-final/`.
- **Écoute humaine, jugement sur le timbre et la prononciation, visionnage humain continu non
  exécutés.** Revue visuelle par images et contrôles techniques distingués dans le rapport.
- Campagne de tournage, pilote dépendant 2.1.0 identique, scénario, plan, sources, migration,
  rapports et manifeste d'empreintes réunis dans `livraison/` (**17 fichiers**). Bruts, prises
  et essais ratés conservés séparément. Aucune publication ni git d'écriture.

SHA-256 du MP4 livré : `fcc7a9e85d760de0ba74f041267b4c2ceec505f6be44ce07225c711ee50dfe39`.

### Ne pas repayer

- Le ciblage d'une carte de combattant passe par son **bouton de nom**, pas un texte qui se
  retrouve aussi dans les options de cible de la carte d'à côté.
- Le hasard préparé est borné à la pile du moteur de dés : les animations ne consomment plus
  la séquence prévue. Il est restauré après le clic, même sur erreur.
- Après rechargement, on revient au roster : cliquer **Fiche** du personnage, pas un bouton
  « Joueurs » déjà absent dans cette vue.
- La base de temps automatique du MP4 donnait des chapitres erronés sur cette durée :
  **`movie_timescale=1000`**, puis comparer les cinq titres et bornes. La première sortie et le
  premier remuxage raté sont conservés, jamais livrés.
- Malgré `-disposition:s:0 0`, la piste MP4 `sbtl` restait activée. Le script local retire
  uniquement son bit `track_enabled` ; FFprobe confirme `default=0`, et les empreintes des
  flux image/son restent identiques. Aucun paquet installé pour ce réglage.

Le registre et la synthèse restent inchangés : ils avaient déjà d'autres modifications. Ce film
ne crée aucune validation humaine du pilote supplémentaire et ne modifie pas les résultats de
la campagne historique. Le constat des maxima génériques est consigné pour un éventuel chantier
applicatif distinct, à reporter au registre § 1 bis lors de sa prochaine consolidation.
