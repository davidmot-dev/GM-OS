---
title: "Karic Sites JDR — Vampire : bannière et proposition de sous-site"
date: 2026-12-27
type: site
jeux: ["Vampire La Mascarade V5"]
modules: []
---

# Vampire — proposition pour Les Mondes de Karic

## Publication du 27/12/2026

**Publié et vérifié**, après « ok c’est bon » de David en réponse aux aperçus et à la question de publication. [Vampire](https://les-mondes-de-karic.be/jeux-de-role/vampire/) · [Découvrir](https://les-mondes-de-karic.be/jeux-de-role/vampire/decouvrir-le-monde/) · [Règles](https://les-mondes-de-karic.be/jeux-de-role/vampire/regles/) · [Tablette Player](https://les-mondes-de-karic.be/jeux-de-role/vampire/tablette-player/) · [Guide](https://les-mondes-de-karic.be/guides/vampire/).

Version **21**, `b4961db7-32d3-4778-bdd9-9f6451d5d527`, déploiement `23803ae4-05eb-49f4-b4a5-f586c453cf9a` à 100 %, relu par le MCP Cloudflare. Bundle approuvé `publication-v3/`, inscrit au registre central ; comparé à la proposition `publication-v2/`, seuls les quatre marqueurs robots de brouillon sont retirés. Une seconde reconstruction produit le même manifeste. 90 pages et un article, 21 univers de guides/23 documents, 297 fichiers. Aperçu puis domaine principal : **291 ressources publiques conformes, cinq récits et quatre images privés conformes** ; dix rendus Chromium à 1200/390 px. Bannière et lecteurs chargés et inspectés, liens, menus, deux manuels et quatre captures conformes. Lecture intégrale, Safari et tablette physique non essayés ; erreurs externes Audiomack/CMP distinguées, zéro erreur du site.

La 21e carte reprend Symbaroum ; les vingt anciennes sont identiques. Les anciens contenus ne changent que par la navigation, y compris les cinq pages privées. Onze bindings, neuf secrets hérités et cinq préfixes privés conservés. Original du guide intact ; trois calculs corrigés pour le minimum d’un dé et icônes locales dans la copie, puis favicon habituel. Deux formulations corrigées seulement dans le manuel intégré. [Livraison](../../output/sites/vampire/livraison.json), [preuve publique](../../output/sites/vampire/verification-production-public.json), [preuve privée](../../output/sites/vampire/verification-production-prive.json), [preuve navigateur](../../output/sites/vampire/verification-navigateur-les-mondes-de-karic.be.json). Sauvegarde `output/sites/cloudflare/migration/historique/version-20-avant-vampire/`, retour possible vers la version 20 sans réinitialiser les secrets. Aucun Git d’écriture ni code GM-OS modifié.

Les paragraphes suivants retracent la préparation avant validation ; pour reprendre, utiliser [le dossier de livraison](../../output/sites/vampire/README.md) et la [note du jour](2026-12-27-etat-et-reprise.md).

David invoque Karic Sites JDR avec la [vidéo](https://youtu.be/r3U9EGFXkYc), le [podcast](https://audiomack.com/davidmot/song/lhorreur-intime-de-vampire-v5), `docs/Reference/Vampire`, puis demande « Refais la bannière de Vampire dans le style du jeu ». L’état et la validation se suivent au [registre § 376](2026-08-23-chantiers-gares.md#376--vampire--bannière-et-proposition-de-sous-site--27122026).

## Proposition préparée

Quatre pages sous `/jeux-de-role/vampire/` : accueil, Découvrir le monde, Règles et aides, Tablette Player ; guide sous `/guides/vampire/`. Classement Mystères & horreur. Charbon, ivoire et rouge sang ; titres Barlow Condensed, texte Manrope ; contenu 1120 px, menu avant le H1, deux colonnes de médias puis une sur mobile. [Dossier de livraison et aperçus](../../output/sites/vampire/README.md).

Bannière originale 2172 × 724, opaque et sans texte, créée avec l’outil d’image intégré : une vampire dans un club nocturne, son reflet, la ville sous la pluie et les intrigues au second plan. [Image et prompt](../../output/sites/vampire/assets/banniere-nuits-urbaines-v1.md). Ancienne bannière GM-OS conservée. Projet [Stitch](https://stitch.withgoogle.com/projects/16230466092548434677), écran `59bc7e9530df4134bf52418de332bbea`, HTML archivé et capture téléchargée/inspectée ; le rendu local remplace son illustration provisoire par l’image originale.

La tablette rassemble un parcours, deux manuels complets et quatre captures de Nadia, personnage de démonstration. Groupements de d10, dés de Soif, critiques, Volonté, Exaltation, régénération et Compulsion sont expliqués. Lecture des gardes dans `PanneauDeJet.tsx` et `VampireAuJet.tsx` : préparation et suites accessibles sur tablette ; « Début de partie : Volonté » accessible si écriture de fiche et piste présente. Deux formulations rectifiées dans la copie du manuel seulement : accès à cette récupération et distinction Santé/Volonté pleine d’aggravés. Le manuel original n’est pas modifié ; aucune application lancée ni campagne personnelle touchée.

## Guide et vérification

Original fourni conservé : 98 853 octets, SHA-256 `07359a06617a7192b763670c0f17358f415dd3352c290166f9d843f1ed357b60`. Dans la copie préparée, trois calculs bornent le groupement à un dé minimum et la bibliothèque d’icônes est servie localement avec le fichier déjà disponible dans le site. Aucun autre calcul modifié. Critique normal à cinq réussites, triomphe brutal, échec bestial et minimum d’un dé essayés ; pas de relecture exhaustive des règles.

Douze rendus Chromium 1200/390 px : quatre pages, guide, carte. Liens/ancres, empreintes, images, menus, ouverture des manuels et absence de débordement conformes. 21e carte clonée avec les fonctions réelles du portail, géométrie comparée à Symbaroum ; vingt cartes antérieures identiques. [Rapport](../../output/sites/vampire/verification-locale.json), [ordinateur](../../output/sites/vampire/controles-visuels/accueil-1200.png), [mobile](../../output/sites/vampire/controles-visuels/accueil-390.png). Les captures locales utilisent les polices de repli ; lecteurs présents, mais chargement/lecture réels restant à vérifier en HTTPS. Safari et tablette physique non essayés.

Lors de cette préparation, les sources sont dans `output/sites/vampire/`, bundle complet **`publication-v2/`** ; `publication/` est une sortie intermédiaire incomplète à ne pas publier. Aperçu isolé, registre central des extensions inchangé à ce stade. Production Pénombre version 20 relue et conservée : `fbfb9d96-fe21-41f5-9065-ef194eb6e99f`, déploiement `6ca41954-ed22-4860-ad2d-6e6baa3352c7`. Aucun appel de mutation Cloudflare avant validation. Publication après validation selon le skill `dessiner-avec-stitch` : « Une proposition reste une proposition tant que l’intégration n’est pas autorisée. » La livraison approuvée est désormais `publication-v3/`, décrite en tête.

Aucun Git d’écriture, installation, service, pilote, code GM-OS ou source de référence modifié. Les changements préexistants étrangers à cette session restent intacts.

Related: [Vampire dans le cerveau](../Cerveau/Jeux/Vampire.md) · [note du jour](2026-12-27-etat-et-reprise.md).
