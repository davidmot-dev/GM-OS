---
title: "Karic Sites JDR — intégration des présentations PPTX"
date: 2027-01-02
type: plugin
jeux: []
modules: []
---

# Karic Sites JDR — présentations PPTX

David demande : « peux-tu modifier le plugin Karic Sites JDR pour y inclure les présentation PPTX ». Le parcours reprend les choix de [NOC](2026-12-22-presentations-powerpoint-mondes-de-karic.md) et des [23 autres univers](2026-12-28-karic-presentations-tous-les-univers.md) ; il ne modifie pas le site.

**Version privée 0.3.0 enregistrée**, même [plugin Karic Sites JDR](https://chatgpt.com/plugins/plugins_6b1f0432200c81918f919a936392c02c), audience USER/PRIVATE et connexion conservées. Release `splugrel_6b38cb9ace888191ab5f8331ba961470`, précédente `splugrel_6b2991dd7580819182724de306d1ce08`. Les 47 fichiers distants ont été relus et comparés aux sources ; tous les anciens fichiers sont conservés. Version, mots clés et parcours/support PPTX changent ; identité, descriptions, interface, invites de niveau plugin et App sont inchangées.

## Ce qui est ajouté

Neuvième skill [Intégrer les PPTX](../../outils/karic-sites/plugin/karic-sites/skills/integrer-presentations-pptx/SKILL.md) et sa [référence](../../outils/karic-sites/plugin/karic-sites/references/presentations-pptx.md) : URL ou iframe officiel OneDrive, fichier et sujet, accès anonyme, lot de liens, placement réel, palette du jeu, absence de titre visible ajouté par défaut, titre accessible, commandes et plein écran du cadre, lien vers un nouvel onglet. Un PPTX local ou un lien de partage sans lecteur confirmé nécessite l'accès ou le code manquant, sans conversion inventée ni changement de partage.

Sixième script [presentations-pptx.mjs](../../outils/karic-sites/plugin/karic-sites/scripts/presentations-pptx.mjs) : préparation locale sans réseau, source officielle validée, HTML reconstruit, styles responsives, insertion idempotente et retrait fidèle hors bloc. Le préparateur Cloudflare accepte `media.presentation`, crée Découvrir si le PPTX est le seul média, permet l'accueil et dérive la palette ; le parcours WordPress explicite produit le bloc à vérifier contre son filtrage réel. Les déclarations du site central gardent leur schéma existant.

## Vérifications

- Construction : neuf skills, six scripts, quatre modèles, 47 fichiers ; références Markdown, JSON/YAML, compatibilité, archive et empreintes relues. [Rapport](../../output/plugins/karic-sites-0.3.0-verification.json).
- Six groupes de contrôles existants passent : Cloudflare/WordPress, médias, copies, refus privé/secrets, carte et Tablette Player. [Essais](../../output/plugins/karic-sites-0.3.0-essais.json).
- Cinq groupes PPTX passent : sources et refus, insertion/retrait, génération Cloudflare/WordPress/CLI et empreintes, validation des 24 déclarations historiques, Edge hors ligne 1200/390 px (cadre, clavier, plein écran/sortie, aucune erreur du site ni débordement). Microsoft est bloqué dans ce test. [Essais PPTX et captures](../../output/plugins/karic-sites-0.3.0-essais-pptx.json).
- Comparaison avec la release précédente : interface/invites/App inchangées ; 43 fichiers conservés, quatre ajoutés. [Comparaison](../../output/plugins/karic-sites-0.3.0-comparaison.json).
- Publication privée et relecture : [résultat](../../output/plugins/karic-sites-0.3.0-publication.json), [contrôle des 47 fichiers](../../output/plugins/karic-sites-0.3.0-verification-distante.json). ESLint du vérificateur PPTX : zéro erreur.

## Reprendre et limites

Le nouveau parcours a ensuite été chargé et exercé dans l'invocation Warhammer du 02/01/2027 : [proposition et essais réels du lecteur](2027-01-02-karic-warhammer.md). L'enregistrement seul ne certifiait pas ce chargement ; l'utilisation est désormais constatée dans cette session. Les interactions Microsoft réelles et le dessin des diapositives sont à tester pour chaque nouvelle intégration ; l'essai hors ligne du cadre ne les certifie pas. Safari réel et appareil physique non essayés. Aucun redéploiement du site, modification de partage, accès à GM-OS personnel, installation, service réseau ou Git d'écriture. Les sources sont dans [outils/karic-sites](../../outils/karic-sites/README.md), les identifiants sans secret dans `plugin-compte.json`.

[État et reprise Codex](2027-01-02-etat-et-reprise-codex-karic-pptx.md) · [Registre § 391](2026-08-23-chantiers-gares.md#391--karic-sites-jdr--présentations-pptx-dans-le-plugin--02012027).
