---
title: "Karic Sites JDR — Pénombre : bannière et préparation du sous-site"
date: 2026-12-26
type: site
jeux: ["Pénombre"]
modules: []
---

# Pénombre — préparation des Mondes de Karic

## Publication du 27/12/2026

**Publié et vérifié**, après validation de la proposition par David (« ok c'est bon ») puis demande de poursuivre. [Pénombre](https://les-mondes-de-karic.be/jeux-de-role/penombre/) · [Découvrir](https://les-mondes-de-karic.be/jeux-de-role/penombre/decouvrir-le-monde/) · [Règles](https://les-mondes-de-karic.be/jeux-de-role/penombre/regles/) · [Tablette Player](https://les-mondes-de-karic.be/jeux-de-role/penombre/tablette-player/) · [Guide](https://les-mondes-de-karic.be/guides/penombre/).

Version **20**, `fbfb9d96-fe21-41f5-9065-ef194eb6e99f`, déploiement `6ca41954-ed22-4860-ad2d-6e6baa3352c7` à 100 %, relu par le MCP. Bundle approuvé `publication-v2/` intégré au registre central ; seconde reconstruction identique. 86 pages et un article, 20 univers de guides/22 documents, 285 fichiers. Aperçu puis `.be` : **279 ressources publiques conformes, cinq récits et quatre images privés conformes**. Dix rendus Chromium 1200/390, menus, liens, manuels, carte et image vérifiés ; lecteurs YouTube et Audiomack observés après chargement, sans lecture intégrale. Les 19 cartes précédentes restent intactes, seule la navigation change dans les contenus anciens ; onze bindings, neuf secrets hérités et cinq préfixes privés conservés. Le guide original reste intact ; quatre formulations déclarées sont corrigées dans une copie, puis le favicon habituel est ajouté au document servi. Lecture intégrale, Safari et tablette physique non essayés.

La première lecture de production a observé des réponses de la version précédente ; la suivante est entièrement conforme sans nouvelle modification. [Livraison](../../output/sites/penombre/livraison.json), [preuve publique](../../output/sites/penombre/verification-production-public.json), [preuve privée](../../output/sites/penombre/verification-production-prive.json), [preuve navigateur](../../output/sites/penombre/verification-navigateur-les-mondes-de-karic.be.json). Sauvegarde `output/sites/cloudflare/migration/historique/version-19-avant-penombre/`, retour possible vers la version 19 sans réinitialiser les secrets. Aucun Git d'écriture ni code GM-OS modifié. Les paragraphes suivants décrivent la préparation du 26/12 ; voir la [note du 27/12](2026-12-27-etat-et-reprise.md) pour reprendre.

David invoque Karic Sites JDR avec la [vidéo](https://youtu.be/_PoHcqs94Yc), le [podcast](https://audiomack.com/davidmot/song/pnombre-et-la-dissonance-de-lharmonde) et `docs/Reference/Pénombre`, puis précise « refais la bannière ». L'état et la validation se suivent au [registre § 375](2026-08-23-chantiers-gares.md#375--pénombre--bannière-et-proposition-de-sous-site--26122026).

## La proposition

Quatre pages sous `/jeux-de-role/penombre/` : accueil, Découvrir, Règles et aides, Tablette Player. Guide sous `/guides/penombre/`, classement Fantasy. Identité vert profond, ivoire, or ancien et touches de prune ; titres Cormorant Garamond, corps Manrope ; contenu 1120 px, menu avant le H1, deux colonnes de médias puis une sur mobile. [Dossier de reprise et aperçu local](../../output/sites/penombre/README.md).

Nouvelle illustration originale avec l’outil d’image intégré, 2172 × 724, opaque, sans texte : Éminences grises en discussion dans une loggia Renaissance, lumière merveilleuse, ville-palais et arbre immense. [Image et prompt](../../output/sites/penombre/assets/banniere-loggia-v1.md). Ancienne bannière conservée. Projet [Stitch](https://stitch.withgoogle.com/projects/9646614616771148852), écran `44534d62586c4d40b3c444e1d96a4cb8` ; HTML original archivé. L’intégration locale remplace ses visuels provisoires et ses emplacements de captures par la nouvelle bannière et les quatre vues réelles de Lancine, dans la page tablette.

La tablette explique les tests et leurs suites, la conscience et les jetons, la réserve collégiale manipulable, la partition, le timbre et la sortie. Deux manuels complets et quatre captures de démonstration ; aucun module dédié inventé. Le plafond de la réserve n'est pas montré sur tablette et son recompte reste au Psycholune : garde `!pourLesJoueurs` vérifiée dans `PanneauDeJet.tsx`. Ni application GM-OS lancée ni campagne personnelle touchée.

## La copie du guide

Le fichier fourni reste intact : 88 203 octets, SHA-256 `a8c4a0ec01ed264cfe38c945bca31e2c2bc20a8da719dea7bad8a0bae85742e8`. Quatre corrections de formulation sont appliquées uniquement à la copie préparée, dans `corrections-guide.json` : trois occurrences ajoutaient à tort une complication automatique à la perte d'un jeton d'une fausse note ; une autre précise que la merveille ne donne pas de succès en plus des cinq déjà comptés pour un 20. Calculs conservés. Manuel joueur, manuel meneur et moteur recoupés ; aucune relecture exhaustive des règles ou du quiz.

Douze rendus locaux Chromium à 1200/390 px : quatre pages, guide et carte du portail ; fichiers et ancres, menus Fantasy, image, manuels et absence de débordement vérifiés. Barème du guide aux onze bornes utiles, préréglage, dépense/perte de jetons et étape de combat essayés. Carte clonée de Symbaroum avec ses classes, marges/paddings/boutons comparés ; 19 cartes antérieures conservées, 20e carte proposée. [Rapport](../../output/sites/penombre/verification-locale.json), [aperçu ordinateur](../../output/sites/penombre/controles-visuels/accueil-1200.png), [mobile](../../output/sites/penombre/controles-visuels/accueil-390.png).

`projet-univers.json`, `preparer.mjs`, `theme-complement.css` et `publication/integration.json` portent les sources et empreintes. L'extension n'est pas ajoutée au registre central ; aucun appel de mutation Cloudflare. La production version 19 de Traveller est relue via le MCP et conservée. Vidéo et podcast intégrés aux adresses fournies, mais lecture réelle non essayée dans l'aperçu local ; l'outil de recherche n'a pas pu lire les deux pages externes. Aucun PDF ni MP4/M4A redistribué, aucun Git d'écriture ni code GM-OS modifié.

Related: [Pénombre dans le cerveau](../Cerveau/Jeux/Penombre.md) · [note du jour](2026-12-26-etat-et-reprise.md).
