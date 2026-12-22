---
title: "État et reprise — 22/12/2026"
date: 2026-12-22
type: note-du-jour
jeux: ["Alien", "NOC"]
modules: ["Modules-du-jeu", "Interface"]
---
# État et reprise — 22/12/2026

## Ce que la session a produit

Deux commits, **poussés** sur `production` (validation complète passée, `git ls-remote` = `ff1f99ec`) :

- **`965c38ae` — détecteur M314 d'Alien** (registre § 373, ligne 308).
  - Plans en fichier : un préréglage complet s'exporte et s'importe en `.m314.json` (format
    `gmos-alien-detecteur-prereglage` v1). L'import crée toujours un nouveau préréglage, et la
    faute d'un plan refusé est nommée. Module 0.6.0, sans réimport du pilote. Fichiers :
    `outils/alien/modules/detecteur/fichier.mjs`, `echange-vues.mjs`, commande
    `importer-prereglage` dans `moteur.mjs`.
  - Après le premier essai de David, écraser un préréglage demande une confirmation (panneau
    commun `outils/alien/modules/prereglages-vues.mjs`). Les plans serrés se dessinent en
    numéros, avec une légende (`PlanSerre` dans `discret-vues.mjs`).
  - Le pupitre du meneur est réagencé d'après une maquette Stitch, validée par David avec deux
    corrections ([note](2026-12-22-alien-pupitre-m314-prompt-stitch.md)). À 1 044 px de large,
    il passe de 5 460 à 2 915 px de haut. David a essayé : « ça marche ».
  - Le relevé du Cheiron (*Heart of Darkness*, p. 48), 32 zones et 35 passages, est hors du
    dépôt : `output/alien/plans-m314/` (`cheiron.py`, `cheiron.m314.json`).
- **`ff1f99ec` — sites des Mondes de Karic** : plugin Karic Sites JDR, notes des sous-sites, de
  la migration Cloudflare, du favicon et du briefing NOC. La version 18 a été publiée par Codex
  (registre §§ 365 à 372).

Vérifié avant le push : 626 essais des modules du jeu, `tsc -b`, lint, `verification.mjs` du
détecteur, e2e `modulesDuJeuAlien` et `prereglagesAlien` (16 sur 16), cerveau 0 / 0.

## Par quoi reprendre

- Alien : exporter le Cheiron depuis le pupitre (**Échanger un préréglage › Exporter ce
  préréglage**), puis le réimporter dans une autre campagne. C'est le seul geste du § 373 que
  David n'a pas encore fait à l'écran.
- Laissés hors des commits, à la demande de David (« non » au commit de `docs/Reference/`) :
  - `Export Dirvers/` : pilotes modifiés et nouveaux ;
  - `docs/Reference/` : 240 suppressions et des dossiers « + » avec vidéos et sons, un
    rangement de David ;
  - `tmp/`.

  Ne pas les commiter sans sa demande.
- La note Clock-OS du 05/12 apparaît modifiée, mais seules ses fins de ligne changent : rien
  à commiter.

## Ce qu'il ne faut pas repayer

- **Le bouton qui écrase passait pour un chargement.** « Remplacer par la préparation actuelle »,
  à côté d'un préréglage choisi, a remplacé le Cheiron importé par le plan affiché. Pire, je
  l'avais conseillé à David. Remède posé : une case de confirmation. Pour charger un préréglage,
  c'est **Rappeler**. Leçon au [cerveau](../Cerveau/Lecons/Interface-et-Stitch.md).
- **Les fichiers du détecteur sont en CRLF** (`vues.mjs`, `style.css`). Un remplacement écrit
  avec `\n` échoue en silence ou s'arrête sur une assertion : détecter la fin de ligne avant de
  remplacer.
- **Capturer un pupitre entier** : une spec Playwright hors du dépôt, copiée le temps de la
  capture dans `e2e/`, puis retirée (`zz-capture-pupitre.spec.ts`, variable `CAPTURE_PUPITRE`).
  `npm run build` d'abord, sinon l'Electron jetable sert l'ancien CSS.
- **Le téléchargement natif dans un e2e** : `session.defaultSession.once('will-download', …)`,
  puis `setSavePath`, évite la boîte d'enregistrement de Windows.
- **Stitch** : `download_file` rend un JSON dont le champ `image` est en base64. Le décoder ;
  `curl` sur la vignette rend du HTML.
