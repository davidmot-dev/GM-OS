---
title: "Karic Sites JDR — Traveller : bannière, pages et publication Cloudflare"
date: 2026-12-26
type: site
jeux: ["Traveller"]
modules: []
---

# Traveller sur Les Mondes de Karic

David invoque Karic Sites JDR avec la [vidéo](https://youtu.be/lshAgQaj1oo) et le [podcast](https://audiomack.com/davidmot/song/traveller-et-langoisse-de-la-dette-spatiale), et donne `docs/Reference/Traveller`. Il précise ensuite « crée une nouvelle image pour traveller », puis valide les aperçus pour publication : « ok c'est bon ».

## Le résultat

[Traveller](https://les-mondes-de-karic.be/jeux-de-role/traveller/) · [Découvrir](https://les-mondes-de-karic.be/jeux-de-role/traveller/decouvrir-le-monde/) · [Règles et aides](https://les-mondes-de-karic.be/jeux-de-role/traveller/regles/) · [Tablette Player](https://les-mondes-de-karic.be/jeux-de-role/traveller/tablette-player/) · [Guide](https://les-mondes-de-karic.be/guides/traveller/).

Version **19**, `f1e1109e-1634-445b-b19c-b2eab8e28b8e`, activée à 100 % ; déploiement `2436bf83-499d-4b24-902b-3dc97816e771`, relu par le MCP Cloudflare. L'état fait foi au [registre § 374](2026-08-23-chantiers-gares.md#374--traveller--sous-site-des-mondes-de-karic--26122026). [Livraison et reprise](../../output/sites/traveller/README.md).

Identité bleu prussien, ivoire et laiton, titres EB Garamond, corps Manrope ; 1120 px utiles, navigation du jeu avant le H1. Vidéo et podcast sur deux colonnes, une sur mobile, sans lecture automatique. Projet [Stitch](https://stitch.withgoogle.com/projects/575294947994970989), écran `25c0586621fd4c7c95a2d049a76d847d`. La nouvelle bannière originale est créée avec l'outil d'image intégré, 2172 × 724, opaque : cargo marchand, équipage et astroport orbital. [Image et prompt](../../output/sites/traveller/assets/banniere-astroport-v1.md). L'ancienne bannière GM-OS est conservée.

La tablette comporte le parcours réel, deux manuels complets repliables et quatre captures originales de Kathya, personnage de démonstration. Tests, préparation transmise par l'Arbitre, Effet et chaîne de tâches, psionique, vue de l'équipage en consultation et sortie. Dégâts, munitions et pupitre du bord restent à l'Arbitre, recoupés avec les manuels et le code. Ni application GM-OS lancée ni tablette physique essayée. Aucun pilote modifié.

## Fidélité et intégration

Le guide fourni est conservé dans le bundle approuvé sans changer ses 89 804 octets. Le générateur du site ajoute sa seule métadonnée favicon habituelle : 89 929 octets servis, corps, styles et scripts identiques. Trois exemples du simulateur de dés, onglets et volet essayés localement ; aucune relecture exhaustive des règles. Les PDF et le M4A ne sont pas redistribués.

`output/sites/traveller/projet-univers.json` et `preparer.mjs` portent les sources ; `publication-v2/` est enregistré dans `output/sites/cloudflare/migration/extensions-univers.json`. Une seconde reconstruction produit le même manifeste que la publication. La carte est clonée de Symbaroum avec ses classes de layout ; 18 cartes antérieures conservées, Traveller devient la 19e. L'entrée Science-fiction est ajoutée dans les menus des pages publiques et des cinq pages privées ; les autres corps restent identiques. Présentation NOC OneDrive, favicon, anciens guides et médias conservés.

Quatre modules serveur vérifiés contre les empreintes locales attendues ; seul `private-pages.js` change, par les cinq liens de navigation. Onze bindings, neuf secrets hérités et cinq préfixes `run_worker_first` conservés. Aucun mot de passe, clé, corps privé ou source publié comme asset.

## Vérifications et reprise

- Aperçu HTTPS puis domaine `.be` : **268 ressources publiques conformes**, sources et Contact en 404 ; cinq récits et quatre images privés conformes après connexion, refus anonymes et entre groupes, sans cache.
- Dix rendus Chromium à 1200/390 px : quatre pages et portail, H1, image, liens, manuels, menu mobile sans débordement ; géométrie de la carte comparée à Symbaroum. Image du portail et lecteurs YouTube/Audiomack observés après chargement effectif. Lecture intégrale, Safari et tablette physique non essayés.
- Contrôle statique : aucun fichier ni ancrage absent, 42 scripts syntaxiquement valides, aucune exposition des images privées en clair. Les deux images génériques manquantes de 2017 sont antérieures à ce chantier.
- Source complète : 82 pages et un article, 19 univers de guides/21 documents, 274 fichiers. [Livraison](../../output/sites/traveller/livraison.json), [preuve publique](../../output/sites/traveller/verification-production-public.json), [preuve privée](../../output/sites/traveller/verification-production-prive.json), [preuve navigateur](../../output/sites/traveller/verification-navigateur-les-mondes-de-karic.be.json).
- Sauvegarde : `output/sites/cloudflare/migration/historique/version-18-avant-traveller/`. Retour possible vers `b2bbd46f-3311-4a1a-99e6-74f571521fe7`, sans réinitialiser les secrets. Aucun Git d'écriture autorisé ou exécuté, aucun paquet ni service réseau local installé ou lancé ; données et sauvegardes personnelles intactes.

Related: [Traveller dans le cerveau](../Cerveau/Jeux/Traveller.md) · [note du jour](2026-12-26-etat-et-reprise.md).
