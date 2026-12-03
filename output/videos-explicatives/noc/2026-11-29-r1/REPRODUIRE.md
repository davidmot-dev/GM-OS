# NOC — reproduire la vidéo des quatre modules

**Film livré le 30/11/2026**, 19 min 08 s : `livraison/NOC-Les-quatre-modules.mp4`.
Les fichiers à regarder et les gestes à refaire sont dans `livraison/LIRE-MOI.md`.
La campagne fournie est l’état de départ du tournage, pilote 2.4.0, exemples préparés annoncés.

## Sources et vérifications

`sources.json` recense pilote/campagne, code, build, scripts et empreintes. Le manuel source
avant ajout du lien du film est conservé dans `reference-manuel-au-tournage.md` avec son SHA.
`controle-final.json` distingue assertions, contrôle des images et visionnage humain non exécuté.
Le raccord Menace a été corrigé dans le code ; le seul réimport du pilote ne corrige pas un ancien build.

`prises-r1/` contient les 27 séquences normales originales et la trace qui en donne les temps
réels. `reprise-persistance-r1/` contient le dernier contrôle normal après préparation identique
par les gestes réels. Aucune préparation rapide n’est montée. Les mires donnent 240 ms pour la
première source et 35 640 ms pour la reprise. La copie de montage répare seulement des accents,
avec mêmes cartes et durées (`compatibilite-typographique.json`). Le film final est dans
`montage-r3/` ; la marge grise y est retirée sans rogner l’interface ni modifier le temps.

## Nouvelle prise

Utiliser `tourner-reproductible.spec.ts`, configuration `playwright-reproduction.config.mts`.
Cette variante reprend le parcours éprouvé, les textes finaux, attend le rendu après rechargement
et écrit `prises-checkpoint.json` après chaque séquence. Sa découverte Playwright passe ; elle
n’a pas été enregistrée intégralement une seconde fois. Les scripts historiques restent conservés.

Depuis la racine du dépôt, après l’autorisation applicable de lancer une instance jetable :

```powershell
$env:GMOS_NOC_TOURNAGE_AUTORISE='OUI'
$env:GMOS_NOC_REPETITION='1'
$env:GMOS_NOC_PRISE='repetition-reproduction-r1'
npx.cmd --no-install playwright test --config output/videos-explicatives/noc/2026-11-29-r1/playwright-reproduction.config.mts
```

Pour une prise normale : retirer `GMOS_NOC_REPETITION`, choisir un dossier neuf, puis relancer.
Si le code/build a changé, préparer une nouvelle révision avec empreintes adaptées avant la prise.
Ne pas réécrire les références des prises historiques pour leur faire accepter un autre code.
Le helper officiel isole profil, sauvegardes, corpus, coffre et appareils ; aucune sauvegarde
personnelle n’est une source. Ports locaux 4100/4101 ; HTTP(S) externe filtré.

Python : `C:/Users/david/AppData/Local/Python/bin/python.exe`.
FFmpeg/FFprobe 9.0.2 sont déjà installés sous
`C:/Users/david/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/`.
Définir `GMOS_FFMPEG` et `GMOS_FFPROBE` pour le montage. Aucune installation automatique.
L’exécution hors confinement a été nécessaire dans cette session.

## Limites

Le film montre le poste MJ et les écritures natives. Réception Hub et appareils physiques,
redémarrage du processus, panne et export/import final par interface ne sont pas démontrés.
Les 56 cartes et les 28 images de résultats finales ont été examinées ; le visionnage humain
continu à vitesse normale n’a pas été exécuté. Aucun essai de David n’est déduit du film.
