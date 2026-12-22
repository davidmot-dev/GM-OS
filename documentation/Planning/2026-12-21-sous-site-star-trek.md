---
title: "Sous-site Star Trek Adventures — maquette et aperçu Cloudflare"
date: 2026-12-21
type: chantier
jeux: ["Star Trek Adventures"]
modules: []
---

# Sous-site Star Trek Adventures

## Retours de David — plugin 0.2.1

David demande « prend note de toutes ces remarques et adapte le plugin en conséquence ». Les défauts observés (Tablette Player limitée à quatre étapes, carte construite séparément, puis marges perdues après retrait des classes générées) deviennent un contrat dans `references/retours-et-qualite.md` du plugin. Les parcours de création, publication, tablette et recette y renvoient ; géométrie commune, captures et limites de vérification sont explicites.

Le générateur Cloudflare expose un contrat de réutilisation de carte et refuse par défaut une tablette sans sections connexion/fiche/actions/meneur/sortie, deux manuels complets et captures de démonstration autorisées. Le nouveau helper standard Node.js prépare galeries, manuels repliables et empreintes ; les styles des menus sont limités à l’en-tête. Les adaptateurs avancés peuvent produire un squelette intermédiaire explicitement non publiable, uniquement pour le remplacer par leur contenu complet dans la même préparation. Le préparateur Star Trek fait ce remplacement, en vérifie les quatre captures et les deux manuels, puis consigne la complétude.

**Plugin privé 0.2.1 enregistré**, même identité et audience USER/PRIVATE, release `splugrel_6b2991dd7580819182724de306d1ce08`. 43 fichiers, huit skills, cinq scripts ; tous les fichiers distants relus et conformes aux sources, JSON de compatibilité équivalent. Invites, auteur, assets et connecteur conservés. [Publication](../../output/plugins/karic-sites-0.2.1-publication.json), [essais](../../output/plugins/karic-sites-0.2.1-essais.json), [sources](../../outils/karic-sites/README.md).

Essais hors ligne : refus des squelettes et des manuels/captures absents, statut incomplet non publiable, contenu complet et captures inchangées, séparation manuel/menu, compatibilité WordPress et protections existantes. Préparateur Star Trek exécuté dans `verification-plugin-0.2.1-complete/` : quatre pages et rubrique complète. Sa première tentative trouve le guide absent du dossier historique ; le corpus a été déplacé vers `Star Trek+`. Le préparateur retrouve désormais une source unique dans l’un des deux dossiers, sans modifier les références originales. Aucun site redéployé dans cette tâche, aucun Git d’écriture, paquet ni code GM-OS modifié. Le chargement de la nouvelle release dans un nouvel hôte et sa recette visuelle complète restent distincts des vérifications locales et de la relecture du plugin.

## Espacements de la carte — second retour de David

La capture de David montre que les textes et boutons restent trop serrés. Le premier correctif avait supprimé les classes générées `k…`, qui portent les règles `margin-block-start`, et gardait une structure imbriquée différente. L’intégrateur clone maintenant la carte Symbaroum avec ses classes de mise en page ; les couleurs, l’image et les textes Star Trek sont remplacés sans toucher à sa géométrie. [Comparaison de cascade CSS](../../output/sites/star-trek/verification-espacements.json) : mêmes marges de 24 px entre image/corps et entre blocs, mêmes paddings de 24 px, même écart de 14 px entre boutons. Ce contrôle ne prétend pas mesurer les pixels dans un navigateur.

**Version 15 publiée à 100 %**, `9a4484cc-6ad8-438f-a145-f7190032b585`, déploiement `47ffad53-a95d-49d7-9c32-d2b37721343b`, activation relue par le MCP. Seul `index.html` change par rapport à la version 14 ; tablette complète et tous les autres fichiers identiques. Aperçu puis production : 245 ressources conformes, cinq récits et quatre images privés conformes. Générateur et vérificateur de livraison corrigés ; aucun code GM-OS ni Git d’écriture. Les sections suivantes retracent les précédentes étapes.

## Correction après le retour de David

David signale que la rubrique Tablette Player est incomplète et que la carte Star Trek du portail ne suit pas les autres présentations. Le premier contenu tablette ne donnait que quatre étapes et un encart ; la carte avait été construite séparément avec une image 16/9 et de simples liens. Le correctif réutilise le véritable modèle de carte commun : image de 260 px, corps avec marges, surtitre et deux boutons, palette Star Trek conservée.

La rubrique tablette propose désormais le parcours connexion/fiche/test/réserves/consoles/sortie, le manuel Star Trek complet et le manuel commun repliables. Quatre captures existantes d’Enseigne T’Vael, personnage de démonstration, sont inspectées et copiées sans modification (synthèse, Ma fiche, test, résultat). Source et empreintes dans [la provenance](../../output/sites/star-trek/provenance-tablette.json). Le guide joueur et les gardes du panneau de jet sont les références ; aucune nouvelle fonction GM-OS inventée, aucune campagne ni application démarrée.

**Version 14 publiée à 100 %**, `a10a71a3-cc7a-4017-bbf5-460bdbf27b28`, déploiement `e02ab9d9-7d3a-4938-abc8-a612656f68a1`, activation confirmée par le MCP. Aperçu puis production : 245 ressources conformes, cinq récits et quatre images privés conformes. 75 documents publics, 39 scripts, aucun fichier/ancrage absent ; bandeau et guide des règles toujours identiques aux sources. La carte commune et les quatre captures sont désormais contrôlées par le vérificateur de livraison. Bundle `publication-v2/` maintenu dans le registre d’extensions. Nouvel essai du navigateur dédié : hôte toujours indisponible ; pas de contrôle visuel complet revendiqué. Aucun Git d’écriture, paquet ni code GM-OS modifié. Les sections suivantes retracent la première publication 13.

David fournit la vidéo `https://youtu.be/1pi_P6EyIb0`, le podcast Audiomack « Diplomatie et éthique dans Star Trek Adventures » et le dossier `docs/Reference/Star Trek/`, puis demande « génère une nouvelle image de bannière ». Le parcours Karic Sites JDR 0.2.0 est chargé dans cette tâche ; Cloudflare Workers Static Assets est la cible, avec classement Science-fiction.

## Sources et proposition

Le guide fourni est celui de la deuxième édition : HTML de 107 386 octets, un script et des contrôles interactifs, pas d’image, polices Google externes. Il est copié à l’identique sous `/guides/star-trek/` ; SHA256 `05e9c767e200a3be7988c2b788315f3976f34e61e43eb6b5086da4a75e8b1135`. Les pages décrivent le jeu et les outils sans prétendre à une nouvelle validation complète de ses règles.

Projet Stitch privé `6571535263948597174`, écran `c8a76491cfa946a8b15e960d6e1513ef`. Style éditorial LCARS sobre, bleu nuit/lavande/doré/cyan, contenu centré sur 1120 px, menu du jeu avant le H1, vidéo/podcast sur deux colonnes puis une sur mobile. Les HTML/capture et le compte rendu Stitch sont conservés. Une nouvelle bannière panoramique 2172 × 724 est générée avec image_gen intégré, sans texte, prompt et PNG archivés ; elle remplace l’image provisoire de Stitch. L’image antérieure « Premier contact sous les étoiles » n’est pas utilisée pour la bannière. [Maquette et compte rendu](../../output/sites/star-trek/maquette-stitch.md), [bannière et prompt](../../output/sites/star-trek/assets/banniere-exploration-v1.md).

## Préparation et intégration

Quatre pages : accueil, Découvrir, Règles et aides, Tablette Player. Les gestes de tablette reposent sur les manuels existants ; aucune campagne inventée ou donnée personnelle copiée. Le préparateur du plugin fournit la base HTML/CSS ; `output/sites/star-trek/preparer.mjs` et le projet JSON maintiennent les contenus propres au jeu.

Le registre `output/sites/cloudflare/migration/extensions-univers.json` référence le bundle du jeu. Le module d’intégration actualise la carte du portail et la famille Science-fiction de tous les menus, copie les pages/assets/guide et conserve les 71 pages publiques précédentes. Aucun changement dans le XML d’archive. Une seconde reconstruction produit le même manifeste que l’aperçu envoyé. Les modules privés sont reconstruits avec la navigation commune ; les paragraphes des cinq récits sont préservés, les neuf secrets sont hérités, pas de réinitialisation de mot de passe.

## Aperçu et vérifications

Version **13** `6003040c-ca5f-4bbd-9402-c526373e43ee`, [aperçu Star Trek](https://6003040c-les-mondes-de-karic.david-mot.workers.dev/jeux-de-role/star-trek/). David valide avec **« ok publie »**, puis « continue ». Publication à 100 % le 21/12/2026, déploiement `8065c1b8-2a08-4187-882b-11d7aa0a46af`, activation confirmée par lecture du MCP. [Site publié](https://les-mondes-de-karic.david-mot.workers.dev/jeux-de-role/star-trek/).

Contrôle local : 75 documents publics (74 pages et l’article), 17 cartes d’univers, aucun fichier/ancrage absent, 39 scripts syntaxiquement valides, aucune image privée en clair, sources et pixels de bannière inchangés. Aperçu HTTPS : 241 ressources conformes au manifeste, sources et Contact en 404, en-tête noindex ; cinq corps privés et quatre images conformes après connexion, refus anonymes/inter-groupes et absence de cache. [Livraison et reprise](../../output/sites/star-trek/README.md), [preuve locale](../../output/sites/star-trek/verification-locale.json), [preuve publique](../../output/sites/star-trek/verification-apercu-public.json), [preuve privée](../../output/sites/star-trek/verification-apercu-prive.json).

Images et capture Stitch inspectées ; nouveau rendu de l’aperçu et interactions du guide non examinés dans un navigateur. Le contrôle automatique refuse la lecture de la fenêtre Audiomack existante, qui pourrait contenir une session privée. L’alternative dédiée ne démarre pas, hôte navigateur indisponible. Aucun contournement de ce refus ni autre technologie de contrôle utilisée ensuite.

Après activation, [contrôle public de production](../../output/sites/star-trek/verification-production-public.json) : 241 ressources conformes, Contact et sources en 404, indexation autorisée. [Contrôle privé de production](../../output/sites/star-trek/verification-production-prive.json) : cinq récits et quatre images conformes après connexion, refus anonymes/inter-groupes et absence de cache. Livraisons centrale et Star Trek alignées sur la version 13.

Cloudflare déclare la zone .be active ; le contrôle local effectué après publication reste « Could not resolve host ». Aucun mot de passe envoyé sur le .be. Conserver l’adresse workers.dev vérifiée jusqu’aux contrôles de résolution, certificat et contenu de la version voulue.

Aucun Git d’écriture, paquet installé, serveur local ni code GM-OS modifié. Pour les évolutions, suivre le [README du sous-site](../../output/sites/star-trek/README.md) et les IDs de sa [livraison](../../output/sites/star-trek/livraison.json). La publication validée est terminée ; les limites de recette visuelle ci-dessus restent explicites.
