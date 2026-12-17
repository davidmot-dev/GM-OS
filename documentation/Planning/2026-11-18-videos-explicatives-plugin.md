---
title: "GM-OS Vidéos explicatives — plugin livré le 18/11/2026"
date: 2026-11-18
type: chantier
jeux: []
modules: []
---
# GM-OS Vidéos explicatives — plugin livré le 18/11/2026

David demande un plugin pour des vidéos par pilote : spécificités du système, comment faire
un jet, comment jouer un combat et éventuellement le module externe. **La durée peut être
nécessairement longue, le rythme ne doit pas être rapide et le film doit utiliser une campagne
de test.** Choix complémentaires explicites : **voix française et sous-titres**, **plugin privé
et ZIP**, le 18/11/2026.

## Livraison

- [GM-OS Vidéos explicatives — plugin privé](https://chatgpt.com/plugins/plugins_6afdfc25e07081918d4caa54207db788), **0.1.0**, créé et relu par Plugin Creator.
- [ZIP à conserver/importer](../../output/plugins/gmos-videos-0.1.0.zip), **27 487 octets**.
- [Mode d'emploi et reproduction](../../outils/gmos-videos/README.md).
- [Méthode complète incluse](../../outils/gmos-videos/plugin/gmos-videos/skills/video-explicative/SKILL.md).

Le plugin comprend un skill, les contrats pédagogique/technique, un modèle de plan, l'outil
Python standard d'inspection/voix/montage, un helper Playwright et le script Windows SAPI.
Aucun serveur ajouté ; accès local au dépôt et aux outils requis. La création du plugin ne
prouve pas une installation locale automatique ni un tournage dans GM-OS. Aucun film de pilote
n'a été demandé ni tourné dans cette livraison.

La méthode impose les chapitres repères, spécificités, jet, combat complet, module compatible
si présent, récapitulatif. Le spectateur voit les valeurs avant, le geste et les conséquences,
avec une réponse adverse et l'état final du combat. Les fonctions manuelles/absentes sont
distinguées des automatismes. Les modules doivent être vérifiés au catalogue courant.

La voix est préparée avant de filmer, les WAV sont mesurés et les prises attendent ces durées.
Pauses minimales : 1,2 seconde avant le geste après l'explication et 2,5 secondes de lecture
après le commentaire du résultat ; augmenter devant des chiffres ou un résultat complexe.
Aucune durée maximum et aucune accélération finale. Sous-titres dans une bande ajoutée sous
l'interface, piste sélectionnable, SRT, transcription et chapitres. Les groupes de mots sont
minutés dans chaque WAV ; ce n'est pas un alignement phonétique et leur synchronisation se relit.

## Vérifications exécutées

- Archive finale réouverte : **12 fichiers**, un seul plugin, manifestes JSON et YAML valides,
  un skill, références locales présentes, icône 256 × 256 relue, sous-titre de 24 caractères.
- Plugin privé créé, **13 fichiers distants** listés (le service ajoute son manifeste de
  compatibilité `.codex-plugin/plugin.json`), version/release/visibilité relues ; skill distant
  **identique** à la source locale.
- Inspection réelle du pilote **Vampire 2.2.0** : ID conservé, gabarit de 157 champs ; campagne
  « Le registre des absents » identifiée. Ce relevé structurel n'actualise pas le lot historique
  2.0.0. La méthode exige une copie de tournage adaptée avant de montrer les fonctions actuelles.
- Test complet de la chaîne sur une mire portant **TEST TECHNIQUE — PAS GM-OS** : voix
  **Microsoft Hortense Desktop — French, fr-FR**, dix WAV, MP4 **53,24 secondes** H.264/AAC,
  sous-titres incrustés et sélectionnables, cinq chapitres effectivement relus par FFprobe,
  décodage intégral image/son réussi. Images du MP4 final relues ; aucune écoute humaine
  revendiquée ni règle de pilote testée par cette mire.
- **Six refus vérifiés** : mode rapide, calage absent, mauvais plan, résultat non vérifié,
  voix coupée et plan incomplet. Syntaxe JavaScript vérifiée ; scripts Python exécutés.
- Aucun démarrage GM-OS, service réseau ou matériel, aucune donnée personnelle, aucune
  modification de `src/` ou `electron/`, aucune installation de paquet et aucun git d'écriture.

[Rapport technique du test](../../output/plugins/gmos-videos-test-technique-20261118-r3/verification-chaine.json),
[rapport de paquet](../../output/plugins/gmos-videos-0.1.0-verification.json),
[identifiants du plugin](../../outils/gmos-videos/plugin-compte.json).

La mire est uniquement un contrôle du montage ; **elle ne se livre pas comme tutoriel de GM-OS**.
Les bruts et les essais précédents restent séparés ; la tentative r1 avait refusé le format
pixel de l'image et r2 précédait le contrôle des chapitres dans le MP4. r3 est le contrôle final.

## Utiliser et reprendre

Invoquer le plugin et demander, par exemple :

> Fais une vidéo explicative pour Vampire, sur sa campagne de test, avec voix française et
> sous-titres. Montre les particularités, un jet et un échange de combat complet ; prends le
> temps d'expliquer chaque action et ajoute le module externe s'il existe.

Vérifier les autorisations locales avant de lancer l'instance/les services nécessaires. Le
plugin prépare le scénario et les voix avant cette étape. Tourner seulement dans l'instance
jetable de `e2e/lancerGmOs.ts`, avec campagne de test compatible et assertions réelles.
Écouter la voix avant le film final et contrôler la synchronisation sur le MP4 complet.

Reconstruire : `node outils/gmos-videos/construire-plugin.mjs`. Le test se lance par
`verifier-plugin.mjs`, puis `verifier-chaine.py <nouveau-dossier>` avec les chemins FFmpeg/FFprobe
disponibles dans `GMOS_FFMPEG`/`GMOS_FFPROBE`. Aucun téléchargement. L'alias Python WindowsApps
ne fonctionne pas ici ; utiliser l'exécutable réel indiqué dans la référence des outils.
La voix utilise Windows Script Host/SAPI, sans modifier la politique PowerShell.

SHA-256 du ZIP : `5a33f54d73f3a31755ef35a4af1864f1ebc6eea3b2c98f55dfeda431cca6a426`.

## Coordination du dépôt

Le registre, la synthèse, la note du 17/11 et le manuel Vampire étaient déjà modifiés au début
du travail : **ils n'ont pas été retouchés**. Cette note conserve la demande, la décision et les
preuves pour leur prochain report, sans écraser les essais de David consignés par l'autre agent.
Sources et artefacts de ce lot non commités ; aucune nouvelle demande de commit/push.
