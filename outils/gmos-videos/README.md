# GM-OS Vidéos explicatives — 0.2.0

[Plugin privé mis à jour](https://chatgpt.com/plugins/plugins_6afdfc25e07081918d4caa54207db788),
[ZIP à conserver](../../output/plugins/gmos-videos-0.2.0.zip).

David demande le 18/11/2026 de **remplacer la voix par des textes à l’écran**, et de laisser
le temps de lire. La version 0.2.0 applique ce choix à la méthode, aux exemples, au plan,
au helper Playwright et au montage. Aucune synthèse vocale, aucun WAV ni SAPI requis.

## Rythme

- Explications avant et après le geste, en français, dans une bande ajoutée sous l’interface.
- Trois lignes de 46 caractères maximum par carte ; phrases conservées ensemble si possible.
- Lecture au plus à 110 mots/minute et 12 caractères/seconde, minimum 6 secondes par carte,
  plus 1,2 seconde d’installation et 1,5 seconde de marge. Les réglages peuvent ralentir encore.
- 1,8 seconde avant le geste ; 1 seconde après le résultat rendu ; 4,5 secondes après la
  dernière carte de résultat. Ajouter 4 secondes par carte ou davantage pour un calcul dense.
- Aucun raccourcissement des gestes. Le monteur refuse les attentes écourtées, les cartes
  désordonnées, les anciennes prises vocales et les répétitions rapides.

## Parcours local

Lire [la méthode](plugin/gmos-videos/skills/video-explicative/SKILL.md) et ses références.
Depuis un plan v2 rempli : commande `textes` pour obtenir `lecture.json` et `textes.md`,
helper `Realisation` pour les prises, puis `monter --lecture ...` pour le MP4 H.264 sans audio,
textes incrustés, SRT, piste optionnelle, transcription, chapitres et contrôles.

Les chapitres et preuves de jeu restent obligatoires : spécificités, jet, échange complet
avec réponse adverse et conséquences, module compatible si présent. Une mise à jour de ce
plugin ne lance aucun service ni GM-OS et ne refait pas automatiquement une vidéo ancienne.
La source et l’archive 0.1.0 restent conservées pour l’historique ; ne pas modifier ces anciens
rapports pour les présenter comme des essais de la version à textes.

## Construire et vérifier

```powershell
node outils/gmos-videos/construire-plugin.mjs
node outils/gmos-videos/verifier-plugin.mjs
```

Avec Python réel et les chemins FFmpeg/FFprobe déjà installés dans `GMOS_FFMPEG`/`GMOS_FFPROBE` :
`verifier-chaine.py <dossier neuf>`, puis `node outils/gmos-videos/verifier-attentes.mjs <dossier>`.
Aucune installation ni serveur. Le test utilise une mire explicitement **PAS GM-OS** ; il ne
valide pas un pilote. Il contrôle les cartes multiples, les durées et marges, 13 rejets, le
montage sans piste audio, les chapitres et le décodage intégral. Le test du helper bloque le
geste par des promesses jusqu’à la fin de toutes les lectures et pauses.

Source : `plugin/gmos-videos/` ; compte : `plugin-compte.json`. Les deux snapshots de source
conservent les releases du compte. Le script vocal a été retiré explicitement de la release.
La source distante 0.2.0 et sa visibilité privée ont été relues ; le rechargement effectif
du skill dans le client demeure distinct de cette vérification. Aucun git d’écriture demandé.
