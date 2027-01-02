---
title: "Warhammer — sous-site des Mondes de Karic"
date: 2027-01-02
type: site
jeux: ["Warhammer"]
modules: []
---

# Warhammer — sous-site publié

David invoque Karic Sites JDR avec la vidéo `e7v4W8w2Avc`, le podcast Audiomack « La survie crasseuse de Warhammer », le dossier `docs/Reference/Warhammer/`, une nouvelle bannière dans le style du jeu et un iframe OneDrive. [Registre § 392](2026-08-23-chantiers-gares.md#392--sous-site-warhammer--publication--02012027).

**Publié et vérifié après « ok pour moi » de David, le 02/01/2027.** [Warhammer](https://les-mondes-de-karic.be/jeux-de-role/warhammer/), [présentation et médias](https://les-mondes-de-karic.be/jeux-de-role/warhammer/decouvrir-le-monde/). Version **26**, `657e08da-b0ba-459e-8844-dc0f8b35c2a2`, déploiement `f1cbcd13-db68-4f06-b224-094606a3ebec` à 100 %, relu par le MCP. [Livraison](../../output/sites/warhammer/livraison.json), [sources et reprise](../../output/sites/warhammer/README.md). La [galerie](../../output/sites/warhammer/galerie.html) conserve la proposition validée ; bundle publié : `output/sites/warhammer/publication-r5/`.

## Contenu préparé

Quatre pages : accueil, Découvrir le monde, Règles et aides de jeu, Tablette Player. Palette parchemin/encre, forêt sombre, bordeaux et laiton ; titres Georgia et corps Manrope. Maquette Stitch dans le projet `16562607314342551584`, écran `584af45b3ded47b88d90ef3415cb8ab1`. Bannière originale par l'outil intégré `image_gen`, 2172 × 724 px, aventuriers ordinaires sur les quais pluvieux d'une cité impériale ; fichier et prompt conservés. Aucun emprunt de couverture comme bannière finale.

Guide HTML fourni copié en gardant son original et ses empreintes. La copie harmonise la terminologie du pilote 2.2.0 et corrige les écarts ciblés observés : jambes dans le texte/schéma/calcul, dizaines et valeurs au-delà de 100, égalités opposées par score de fiche, messages de doubles hors combat. Les 22 entrées de transformation sont dans `corrections-guide.json` ; ce n'est pas une relecture exhaustive du bestiaire ou des règles.

La tablette explique connexion, personnage, Augmentations, Test, suites, réserves, Corruption, prières, Sorts et catalogue, limites du poste de joueur et sortie. Deux manuels complets et onze captures originales de démonstration de Greta Holz sont intégrés. Les gardes du guide actuel distinguent Empoignade, combat monté et autres arbitrages conservés au meneur ; aucun module externe inventé. Aucun livre, PDF de référence, MP4 ou M4A local mis dans les assets publics.

La 25e carte clone le modèle réel Symbaroum, structure et classes de layout comprises. Les 24 anciennes cartes restent identiques. Famille Fantasy, lien ajouté dans les en-têtes communs. L'extension Warhammer et la 25e présentation sont enregistrées dans les configurations centrales ; les 24 anciennes déclarations restent identiques. La reconstruction conserve le nouveau jeu et les lecteurs.

## Vérifications

- Avant intégration, production 25 relue par MCP et 339 fichiers de référence conformes. Sauvegarde complète `output/sites/cloudflare/migration/historique/version-25-avant-warhammer/`. Accord enregistré ; seuls quatre marqueurs robots de brouillon sont retirés de la proposition, assets identiques. Site canonique reconstruit deux fois : même manifeste de 357 fichiers, dont 18 nouveaux. Sur les fichiers antérieurs, 236 sont identiques, 102 HTML ne changent que par le menu, et le portail par le menu et la nouvelle carte. Corps privés inchangés hors navigation ; trois autres modules privés identiques. [Comparaison](../../output/sites/warhammer/comparaison-integration-version-25.json).
- Douze cas de pages à 1200/390 px : portail, quatre pages et guide. 195 liens/fichiers/ancres, deux scripts, images, menus, géométrie comparée des cartes, manuels et calculs ciblés contrôlés. Le H1 mobile et l'alignement des cartes médias ont été corrigés puis seuls les cas concernés rejoués. [Rapport](../../output/sites/warhammer/verification-vues.json).
- YouTube et Audiomack : vrais lecteurs et titres observés aux deux largeurs, sans lecture intégrale. Vidéo « Warhammer Le Vieux Monde », David Mot ; podcast au titre fourni, durée affichée 10:50. La redirection officielle Audiomack est prise en compte dans le contrôle, source conservée. [Rapport](../../output/sites/warhammer/verification-medias.json).
- PPTX : **Initiation_Warhammer_Fantasy.pptx, 23 diapositives**, en contextes anonymes. Pixels peints, 1 → 2 → 1, barre de commandes, plein écran/sortie, nouvel onglet et absence de débordement passent aux deux largeurs. Module central réellement utilisé et injection idempotente. Trois erreurs internes Microsoft consignées séparément, aucune erreur du site. [Rapport](../../output/sites/warhammer/verification-presentations-navigateur.json), [intégration](../../output/sites/warhammer/verification-integration-presentation.json).
- Captures finales inspectées : bannière, accueil ordinateur/mobile, carte, règles, parcours tablette, médias et lecteur PowerPoint. Les captures de pages entières peuvent laisser noirs les lecteurs hors viewport ; les captures dédiées vérifient leurs pixels réels.

## Publication et recette HTTPS

La validation reçue répond à la question sur la bannière et la maquette pour publication. L'aperçu de la version 26, puis le domaine principal, passent chacun **351 ressources publiques**, cinq récits et quatre images privés, **douze vues Edge 1200/390**, deux essais du lecteur PPTX réel et deux essais vidéo/podcast. Le contrôle final des nouvelles pages et du guide examine 196 liens/fichiers/ancres et deux scripts ; le contrôle de l'ensemble vérifie 357 fichiers et 72 scripts, sans erreur de liens, ancres, syntaxe ou données privées exposées. Les calculs du guide, manuels et captures sont contrôlés de nouveau en HTTPS. Les lecteurs PPTX sont éprouvés anonymement, avec pixels peints, navigation, commandes et plein écran ; les autres médias sont bloqués pendant ce seul essai, puis vérifiés séparément.

[Public](../../output/sites/warhammer/verification-production-public.json), [privé](../../output/sites/warhammer/verification-production-prive.json), [douze vues](../../output/sites/warhammer/verification-vues-les-mondes-de-karic.be.json), [PPTX](../../output/sites/warhammer/verification-navigateur-les-mondes-de-karic.be.json), [médias](../../output/sites/warhammer/verification-medias-les-mondes-de-karic.be.json). Onze bindings, neuf secrets hérités et cinq préfixes Worker conservés, sans réinitialiser les mots de passe. Les quatre modules relus à distance correspondent aux sources envoyées. [Continuité](../../output/sites/warhammer/verification-continuite-worker.json), [déploiement actif relu](../../output/sites/warhammer/production-relue.json). Aucun partage Microsoft ni domaine changé.

Les premiers contrôles du portail et des lecteurs sont conservés. Le routeur local refusait sa racine ; les essais externes ont nécessité l'accès réseau de l'environnement. La copie finale du guide reçoit seulement le favicon commun du site en plus de la proposition ; comparaison exacte vérifiée. Aucun paquet, service réseau, code applicatif, donnée personnelle ou Git d'écriture touché. Les navigateurs sont éphémères ; aucune instance GM-OS lancée.

## Reprendre

Publication terminée ; sources et preuves sont dans le README. Relire le déploiement actif avant toute prochaine mutation. Le retour éventuel à la version 25 est une action distincte ; il n'a pas été exécuté. Les changements du plugin et cette documentation restent non commités : aucun nouveau Git d'écriture demandé pour ce lot.

Safari réel, appareil physique, lecture intégrale des médias/diapositives et audit exhaustif du guide non exécutés. Le parcours du pilote et ses essais de David sont distincts de la recette du site.
