---
title: "Arkeos — vidéo explicative livrée et reprise"
date: 2026-12-18
type: video
jeux: [Arkeos Adventures]
modules: [Dice-OS, Combat-OS, Fiches-de-personnage, Session-OS]
---
# Vidéo Arkeos — Miser et affronter

**Livrée le 18/12/2026 :** [MP4 H.264, 17 min 41 s](../../output/videos-explicatives/arkeos/2026-12-18-r1/livraison/Arkeos-Miser-et-affronter.mp4),
41 826 224 octets, 1440 × 1228 à 25 images/s. Sans voix ni piste audio, sans accélération.
Six chapitres, 24 séquences et 48 cartes françaises sous l’interface réelle de GM-OS.
Le [dossier de livraison](../../output/videos-explicatives/arkeos/2026-12-18-r1/livraison/LIRE-MOI.md)
contient SRT UTF-8, transcription, chapitres, scénario, plan, sources, rapports, campagne
de tournage et pilote 2.1.0 inchangé. Bruts et scripts conservés dans le dossier parent.

SHA-256 du MP4 : `dd9e3ebc1d843ddb7f97b69e4730e0ec284e23647a0581405b0da214550773c1`.

## Accord et isolation

David invoque GM-OS Vidéos explicatives pour Arkéos, puis répond **« Oui, lance le tournage isolé »**
à la demande visant l’instance jetable et ses services locaux **4100/4101**. Le tournage utilise
`e2e/lancerGmOs.ts` : profil, USERPROFILE, sauvegardes, corpus et coffre isolés, appareils
désactivés ; requêtes HTTP/S externes bloquées. Aucun profil personnel ou campagne de David
utilisé, aucun paquet installé, aucun code `src/` ou `electron/` modifié par ce travail.
La demande ne vaut pas publication externe ; aucune publication du film. Le tournage et la
livraison locale n’ont exécuté aucune commande Git en écriture. Ensuite, David demande
explicitement **« commit et pousse ce qu'il te reste »** : versionner le script de préparation
et les documents de suivi sur `production`, puis pousser avec les contrôles du dépôt. Le MP4,
les bruts et les preuves restent locaux sous `output/`, ignoré par Git selon la décision du 04/12.

## Contenu et résultat réellement observé

Pilote **2.1.0**, copie de **La Boussole des marées** avec les personnages et PNJ de recette.
Import Nexus en mémoire et semence validée : six personnages, neuf PNJ, 42 médias conservés.

- Formulaire d’Idris, choix Le balèze qui propose **2/0/0**, puis annulation ; fiche HTML
  originale reliée et seconde page. Le geste filmé montre les Traits ; la carte après explique
  leur annulation, sans faire passer le chargement de la fiche pour la preuve des valeurs.
- Mise 6 + Action 1 + Atout 2 + Ressource de démonstration 2 : **11 contre 10**, marge +1,
  Audace 12 conservée. Le Souvenir paie **Intrigue héros 3 → 2**, puis se décoche.
- Fortune **préparée et annoncée**, bornée au geste : d6 5/d10 3, Maladresse et échec ; aléatoire
  restauré ensuite. Réminiscience 3 : mise 3 sûre, mise 4 risquée ; score non dépensé.
  Baraka gagnée reportée à titre d’exemple, sans prétendre tirer une pièce dans le logiciel.
- Combat-OS : **9 contre Danger 8**, une Touche appliquée (**Danger 8 → 7**). Réponse du Danger :
  **total 3 contre 7**, quatre Touches encaissées, **Audace 12 → 8**, double application refusée.
  L’adversaire est un Danger : aucun jet du MJ ni initiative numérique ajoutés. Mise suivante
  5 risquée, 4 sûre ; fin du combat sans soin et sans déclarer l’opposition vaincue.
- Rechargement local : **Audace 8 et Intrigue héros 2 retrouvées** ; acte des dix ateliers
  rejoint dans la Trame. Aucun module externe compatible déclaré, outils natifs identifiés.

## Vérifications et limites

Build tsc/Vite **code 0**, préparation native réussie, répétitions rapides r2 à r4 passées,
prise normale **24/24**, Playwright **1 passé en 17,9 min**. La répétition r1 sous bac à sable
a échoué sur les DLL GPU Windows (`-1073741515`) ; elle est conservée. L’exécution élevée
a permis les prises isolées et l’usage des FFmpeg/FFprobe 9.0.2 déjà installés, sans installation.

Mire du WebM détectée : **décalage 360 ms**, résolution 40 ms ; 24 témoins examinés sur sept
planches, quatre résultats critiques relus en pleine taille. Montage : attentes et empreintes
validées, **48 images du MP4 final examinées**, plus **dix images finales en pleine taille**
dont les Traits 2/0/0 durant le geste, début/milieu/fin, Fortune, combat et persistance.
MP4 décodé intégralement ; six chapitres et leurs bornes, dimensions, absence d’audio et piste
de textes optionnelle inactive par défaut vérifiées. **19 fichiers sources/construits à
empreinte inchangée** au moment de la livraison.

**Visionnage humain continu à vitesse normale NON EXÉCUTÉ ; confort humain NON ÉVALUÉ.**
Les images et le décodage ne le remplacent pas. Certains moments avant action gardent une
marge grise de capture/redimensionnement ; l’application reste dans le cadre. Les champs
natifs denses se lisent mieux en pleine taille. Ni tablette physique, ni transport Hub, ni
71 cas humains de la campagne certifiés par ce film. Soins, suites différées de Fortune et
cartes cachées restent à la table.

Preuves : [contrôle final](../../output/videos-explicatives/arkeos/2026-12-18-r1/verification-finale.json),
[calage](../../output/videos-explicatives/arkeos/2026-12-18-r1/prises-r1/verification-calage.json),
[rapport technique](../../output/videos-explicatives/arkeos/2026-12-18-r1/montage-r1/rapport-technique.json).

## Reprise

Ouvrir le MP4 livré et ses [chapitres](../../output/videos-explicatives/arkeos/2026-12-18-r1/livraison/chapitres.md).
Le premier travail restant est le visionnage humain continu et les retours de lecture, pas un
nouveau tournage par défaut. Ne pas confondre les répétitions rapides avec la prise finale.

Pour refaire une prise après accord applicable : dossier neuf, build figé et empreintes,
script Playwright relu, calage réel du WebM puis montage à vitesse normale ; ne pas écraser
les bruts ni les prises ratées. Le helper refuse une répétition rapide comme livraison.
Tout est sous `output/videos-explicatives/arkeos/2026-12-18-r1/`. La prise et ses services de
test ont été fermés par le lanceur isolé ; état et reprise dans `etat-tournage.json`.
