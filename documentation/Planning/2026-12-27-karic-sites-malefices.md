---
title: "Karic Sites JDR — Maléfices : bannière et proposition de sous-site"
date: 2026-12-27
type: site
jeux: ["Maléfices"]
modules: []
---

# Maléfices — proposition pour Les Mondes de Karic

## Publication du 27/12/2026

**Publié et vérifié**, après « ok c’est bon » de David en réponse aux aperçus et à la question de publication. [Maléfices](https://les-mondes-de-karic.be/jeux-de-role/malefices/) · [Découvrir](https://les-mondes-de-karic.be/jeux-de-role/malefices/decouvrir-le-monde/) · [Règles](https://les-mondes-de-karic.be/jeux-de-role/malefices/regles/) · [Tablette Player](https://les-mondes-de-karic.be/jeux-de-role/malefices/tablette-player/) · [Guide](https://les-mondes-de-karic.be/guides/malefices/).

Version **22**, `5f4f97f2-603a-43d2-9186-72ff797f669b`, déploiement `4f67a1bb-1f70-4a1b-a3f2-5178674bb61d` à 100 %, relu par le MCP Cloudflare. Bundle approuvé `publication-v2/`, inscrit au registre central ; comparé à la proposition `publication/`, seuls les quatre marqueurs robots de brouillon sont retirés. Une seconde reconstruction produit le même manifeste. 94 pages et un article, 22 univers de guides/24 documents, 308 fichiers. Aperçu puis domaine principal : **302 ressources publiques conformes, cinq récits et quatre images privés conformes** ; douze rendus Chromium à 1200/390 px. Bannière et lecteurs chargés et inspectés, liens, menus, deux manuels et quatre captures conformes. Guide : degrés du d20, Chance/Mort, relance et recto/verso essayés ; six sections vérifiées au défilement aux deux largeurs. Lecture intégrale, Safari et tablette physique non essayés ; erreurs externes Audiomack/CMP distinguées, zéro erreur du site.

La 22e carte reprend Symbaroum ; les vingt et une anciennes restent identiques. Les anciens contenus ne changent que par la navigation, y compris les cinq pages privées. Onze bindings, neuf secrets hérités et cinq préfixes privés conservés. Original du guide intact et copie identique ; seul le favicon habituel est ajouté au document servi. [Livraison](../../output/sites/malefices/livraison.json), [preuve publique](../../output/sites/malefices/verification-production-public.json), [preuve privée](../../output/sites/malefices/verification-production-prive.json), [preuve navigateur](../../output/sites/malefices/verification-navigateur-les-mondes-de-karic.be.json). Sauvegarde `output/sites/cloudflare/migration/historique/version-21-avant-malefices/`, retour possible vers la version 21 sans réinitialiser les secrets. Aucun Git d’écriture ni code GM-OS modifié.

Les paragraphes suivants retracent la préparation avant validation ; pour reprendre, utiliser [le dossier de livraison](../../output/sites/malefices/README.md) et la [note du jour](2026-12-27-etat-et-reprise.md).

David invoque Karic Sites JDR avec la [vidéo](https://youtu.be/K9ml08domRo), le [podcast](https://audiomack.com/davidmot/song/malfices-entre-science-et-spiritisme) et `docs/Reference/Maléfice`, puis demande de refaire la bannière dans le style du jeu. L’état et la validation se suivent au [registre § 377](2026-08-23-chantiers-gares.md#377--maléfices--bannière-et-proposition-de-sous-site--27122026).

## Proposition

Quatre pages sous `/jeux-de-role/malefices/`, guide sous `/guides/malefices/`, famille Mystères & horreur. Identité issue de l’intention du thème fourni : papier ivoire, encre brune, rouge de lettrine, filets vieux or et cadre de reliure. Titres Bitter, texte Manrope, contenu 1120 px, menu avant le H1, deux médias côte à côte puis empilés sur mobile. [Sources, aperçus et reprise](../../output/sites/malefices/README.md).

Bannière originale 2172 × 724 créée avec l’outil d’image intégré : journaliste, médecin et médium dans un salon français vers 1900, photographie et indices ambigus, fantastique discret. [Image et prompt](../../output/sites/malefices/assets/banniere-salon-v1.md). Ancienne bannière GM-OS conservée. Projet [Stitch](https://stitch.withgoogle.com/projects/11931366900318990292), écran `843c2d042f524402bc62017ccefc47b8`, HTML archivé et capture téléchargée/inspectée ; l’intégration locale utilise l’image originale et les captures réelles de démonstration.

Tablette complète : parcours du jet d’action, biographie et circonstances, lames Chance/Mort, Affrontement et relance par le Destin ; deux manuels et quatre vues de Clémence Aubertin. Gardes lues : `MaleficesDuMeneur` sous `!pourLesJoueurs`, sections réservées retirées par `sectionsDuJoueur` et valeurs retirées à l’émission par `champsDuMeneur`. Fluide, lame cachée, confrontation et Grand Art restent au meneur. Manuel original et captures conservés ; aucune application lancée ni campagne personnelle touchée.

## Guide et vérification

Guide fourni copié sans modification : 92 276 octets, SHA-256 `247777acb0ed3fed58d3b1e1b56b93a7c946393719ba1f56635fe831bdadc793`. Script autonome, polices distantes. Les vingt faces sont essayées pour onze seuils significatifs de 5 à 20 ; Chance/Mort et leur annulation, calcul du seuil, état du bouton de relance et recto/verso conformes. Les six sections apparaissent au défilement ; la capture passe par chacune, sans modifier l’original. Seuils supérieurs à 20, poursuite, confrontation et Grand Art non vérifiés exhaustivement.

Douze rendus Chromium 1200/390 px : pages, guide et carte. Liens/ancres, empreintes, images, menus, ouverture des manuels, absence de débordement et géométrie de la carte conformes. La 22e carte reprend les fonctions réelles du portail et le modèle Symbaroum ; vingt et une cartes précédentes identiques. [Rapport](../../output/sites/malefices/verification-locale.json), [ordinateur](../../output/sites/malefices/controles-visuels/accueil-1200.png), [mobile](../../output/sites/malefices/controles-visuels/accueil-390.png). Lecteurs présents, chargement/lecture réels à vérifier en HTTPS ; Safari et tablette physique non essayés. Les captures locales montrent les polices de repli si les fontes distantes ne chargent pas.

Lors de cette préparation, le bundle complet est `output/sites/malefices/publication/`, l’aperçu reste isolé, sans intégration centrale ni mutation Cloudflare. Production Vampire **21** relue et conservée à ce stade : `b4961db7-32d3-4778-bdd9-9f6451d5d527`, déploiement `23803ae4-05eb-49f4-b4a5-f586c453cf9a`. La validation précède la publication suivant le skill `dessiner-avec-stitch` : « Une proposition reste une proposition tant que l’intégration n’est pas autorisée. » La livraison approuvée est désormais `publication-v2/`, décrite en tête.

Aucun Git d’écriture, paquet, service réseau, pilote, code GM-OS ou source de référence modifié. Les changements préexistants étrangers à cette session restent intacts.

Related: [Maléfices dans le cerveau](../Cerveau/Jeux/Malefices.md) · [note du jour](2026-12-27-etat-et-reprise.md).
