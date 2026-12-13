# Outils locaux — textes à l’écran

Python 3 standard, Node/Playwright pour les gestes, FFmpeg/FFprobe déjà installés. Aucune voix,
aucun WAV, TTS ou SAPI, aucune clé ni installation automatique. Ne pas lancer GM-OS pour la
seule préparation ou mise à jour du plugin.

Remplacer `SCRIPT` par le chemin réel de `scripts/atelier_video.py` :

```text
python -I -B SCRIPT outils
python -I -B SCRIPT inspecter --pilote pilote.gmos-driver --campagne recette.gmos --sortie inspection.json
python -I -B SCRIPT verifier-plan --plan plan.json
python -I -B SCRIPT textes --plan plan.json --sortie textes
python -I -B SCRIPT monter --plan plan.json --lecture textes/lecture.json --prises prises.json --sortie montage
```

Dans le dépôt de David, Python fonctionne avec
`C:/Users/david/AppData/Local/Python/bin/python.exe` ; les alias WindowsApps peuvent échouer.
`GMOS_FFMPEG` et `GMOS_FFPROBE` acceptent le chemin d’exécutables existants. L’accès refusé sous
confinement est distinct d’un outil absent : ne pas réinstaller. Aucun service requis ici.

## Plan et lecture

Le plan v2 contient `presentation: {mode: texte, langue: fr-FR}`, les réglages `lecture`, les
pauses `rythme`, les sources et séquences. Le modèle est volontairement invalide tant que ses
champs `A_REMPLIR` ne sont pas renseignés. Les anciens plans vocaux v1 sont refusés explicitement.
Les IDs, versions et empreintes du pilote/campagne sont comparés aux archives réelles.

`textes` produit `lecture.json` et `textes.md` dans un dossier neuf. Chaque phase est répartie
en cartes de trois lignes et 46 caractères maximum. Le manifeste compte mots/caractères et
consigne la durée minimale calculée ; il ne mesure aucune voix. `lectureSupplementaireMs`,
par séquence, allonge chaque carte avant/après pour les calculs et panneaux complexes.

Le monteur recalcule **tout le manifeste** depuis le plan : une durée raccourcie ou un texte
modifié à la main est refusé. Ralentir en modifiant les réglages du plan, régénérer les textes,
puis refaire les prises dont le temps était insuffisant. Ne pas truquer les horodatages.

## Prises

Le helper reçoit `lecture` et le chemin `lectureFichier`. Il attend chaque carte puis les
pauses, et inscrit `affichagesAvant` et `affichagesApres` avec IDs de cartes et temps réels.
Les gestes restent des fonctions Playwright écrites et relues ; aucun code du plan n’est exécuté.
Le début du WebM est calé sur le repère réellement observé, pas sur une estimation de sa durée.
`modeRapide: true` et `calageVerifie: false` sont refusés pour le film final.

## Montage et contrôle

Le monteur garde les prises à vitesse réelle, ajoute la bande sombre de textes, les cartes
incrustées, un SRT, une piste sélectionnable inactive par défaut et des chapitres. Le MP4 H.264
n’a **aucune piste audio**, y compris un éventuel son brut de l’application. Il produit aussi
`transcription.md`, `chapitres.md`, `rapport-technique.json` et une image par carte dans `controle/`.

La base de temps MP4 est fixée à 1000 pour des chapitres exacts sur les films longs. Le bit
`track_enabled` de la piste `sbtl` est désactivé si nécessaire pour éviter une deuxième couche
de textes automatique. Les textes incrustés restent présents et la piste reste sélectionnable.
Le décodage intégral et les titres/bornes de chapitre sont contrôlés.

Les captures de début/milieu/fin, calculs, santé et modules doivent venir du **MP4 final**.
Relire toutes les cartes à vitesse normale : trop dense = phrases plus courtes, plus de cartes
ou davantage de temps. Le rapport distingue contrôle technique et confort de lecture humain.
Les marges noires/grises d’un screencast peuvent être retirées si l’interface intégrale est
conservée et si le traitement est consigné ; ne pas étirer ou masquer une partie de l’application.

Chaque sortie doit être neuve. Conserver les bruts et les échecs. Les ZIP du plugin et les mires
techniques ne constituent pas une vidéo explicative d’un pilote.
