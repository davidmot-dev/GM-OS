---
title: "État et reprise — 26/12/2026"
date: 2026-12-26
type: note-du-jour
jeux: ["Traveller", "Pénombre"]
modules: []
---

# État et reprise — 26/12/2026

## Ce que la session a produit

Traveller est publié sur [Les Mondes de Karic](https://les-mondes-de-karic.be/jeux-de-role/traveller/) après la validation de David « ok c'est bon ». Quatre pages, nouvelle bannière originale demandée par David, vidéo et podcast fournis, guide fidèle et Tablette Player complète. Carte du portail et menu Science-fiction intégrés aux sources du générateur. [Note et preuves](2026-12-26-karic-sites-traveller.md) ; l'état vit au [registre § 374](2026-08-23-chantiers-gares.md#374--traveller--sous-site-des-mondes-de-karic--26122026).

Version 19 `f1e1109e-1634-445b-b19c-b2eab8e28b8e`, déploiement `2436bf83-499d-4b24-902b-3dc97816e771` à 100 %, confirmé par le MCP. Aperçu puis production : 268 ressources publiques, cinq récits et quatre images privés conformes. Rendus Chromium 1200/390, lecteurs vus, liens, image, menu, manuels et géométrie de la carte vérifiés ; lecture intégrale des médias, Safari et tablette physique non essayés. Seconde reconstruction identique au manifeste publié.

## Reprendre

**Pénombre a été préparé séparément**, après la demande de David de refaire sa bannière : quatre pages, guide corrigé dans une copie, tablette complète et proposition de 20e carte. David a ensuite validé la publication ; **suite du 27/12 : version 20 publiée et vérifiée**, voir la [nouvelle note du jour](2026-12-27-etat-et-reprise.md). [Note et preuves](2026-12-26-karic-sites-penombre.md), [registre § 375](2026-08-23-chantiers-gares.md#375--pénombre--bannière-et-proposition-de-sous-site--26122026), `output/sites/penombre/README.md`. Les contenus de Traveller sont conservés.

Lire `output/sites/traveller/README.md` et `livraison.json`, puis les sources actuelles de `output/sites/cloudflare/migration/`. Le bundle approuvé est `publication-v2/`, inscrit dans le registre d'extensions. Le dossier `publication/` et les aperçus locaux conservent la maquette antérieure. La sauvegarde avant publication est `historique/version-18-avant-traveller/` ; ne jamais réinitialiser les secrets pour une publication ordinaire.

Aucun Git d'écriture : les changements de documentation de cette session ne sont pas commités. Les modifications préexistantes de pilotes, suppressions de références et la note Clock-OS du 05/12 ne sont pas de cette session et n'ont pas été touchées. Aucun `src/`, `electron/`, pilote, guide de joueurs ni donnée personnelle modifié ; aucune application GM-OS lancée.

## Ce qu'il ne faut pas repayer

Une capture prise avant la fin du chargement paresseux peut montrer une carte ou un lecteur vide. Le contrôle complémentaire attend le décodage de l'image et le contenu du lecteur ; les nouvelles captures en font foi. Le guide original est inchangé dans le bundle, mais le site ajoute le favicon habituel dans son en-tête : ne pas annoncer une identité de tous les octets servis sans préciser cet ajout.
