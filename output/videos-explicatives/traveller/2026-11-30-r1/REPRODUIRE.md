# Refaire le tournage Traveller

Le dépôt doit déjà disposer de ses dépendances et d’un build actuel (`npm run build`). Aucun paquet n’est installé par ces scripts. Respecter AGENTS.md ; ne toucher à aucune donnée personnelle et ne démarrer Electron et les ports locaux 4100/4101 qu’avec l’autorisation applicable. Dans cette session, le même dispositif jetable a déjà été autorisé pour les vidéos.

Le dossier contient la campagne de départ, la semence validée par Nexus, les sources et leurs empreintes, le plan v2, les textes finaux dans `textes-r6/` et les scripts. Les fichiers d’origine de recette restent intacts. Le pilote historique 2.0.0 est remplacé par le 2.3.0 dans la seule copie ; les six personnages, santé, consommations et équipements restent identiques.

Depuis la racine du dépôt, en PowerShell :

```powershell
npx.cmd --no-install vitest run --maxWorkers=4 --config output/videos-explicatives/traveller/2026-11-30-r1/vitest.config.mts
$env:GMOS_TRV_REPETITION='1'
$env:GMOS_TRV_PRISE='repetition-nouvelle'
npx.cmd --no-install playwright test --config output/videos-explicatives/traveller/2026-11-30-r1/playwright.config.mts
```

La répétition rapide ne peut pas être montée. Pour une nouvelle prise normale, enlever `GMOS_TRV_REPETITION` de l’environnement et choisir un dossier neuf dans `GMOS_TRV_PRISE`. Ne pas supprimer les prises existantes. Chaque séquence écrit son checkpoint avant les captures ; les échecs conservent le diagnostic.

Le helper officiel `e2e/lancerGmOs.ts` impose un profil, des sauvegardes, un corpus et un coffre jetables et désactive les appareils. Le script bloque le réseau externe ; le Hub n’est que local. Les dés sont préparés à quatre dans le seul processus principal jetable, après l’hydratation et avant les gestes, puis la fonction aléatoire originale est restaurée dans `finally`. Les actions filmées sont des clics, saisies, choix et touches réels ; les évaluations de magasins servent uniquement à lire et vérifier les résultats.

La prise conserve le cadrage 1440 × 1000, sans accélération. `caler.py <dossier-prise>` détecte la mire et extrait les états ; examiner ses images avant de marquer le candidat `calageVerifie: true`. Le script du plugin `atelier_video.py monter` demande le plan, `textes-r6/lecture.json`, les prises validées et un dossier neuf. Les variables `GMOS_FFMPEG` et `GMOS_FFPROBE` pointent vers les binaires installés. Aucun service requis pour le montage.

L’application et FFmpeg ont dû être exécutés hors confinement dans cette session ; les protections d’isolation restent celles du helper. Les empreintes fixent les sources et le build observés : si un fichier a changé, ne pas contourner le refus. Préparer une nouvelle révision avec ses propres sources et refaire les vérifications.

Le film ne certifie pas un visionnage humain continu, une vraie tablette ou une reprise après panne. Le détour par la prochaine destination après l’arrivée et le retrait de baie au clavier reflètent les limites réellement rencontrées dans ce cadrage.

