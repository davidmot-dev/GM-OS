---
name: publier-cloudflare
description: "Construire, intégrer, prévisualiser et publier un sous-site JDR sur Cloudflare Workers Static Assets, avec portail, menu commun, guides et accès privés conservés."
---

# Construire et publier sur Cloudflare

Parcours par défaut des Mondes de Karic. Lire les [connexions](../../references/connexions.md), la [publication Cloudflare](../../references/cloudflare.md) et les [accès privés](../../references/acces-prives.md).

1. Relire le projet existant, son générateur, la production active et ses rapports. Retrouver compte, Worker, version, domaine et audience via les fichiers de livraison et le MCP Cloudflare réellement connecté. Ne pas créer un Worker, un compte, un abonnement ou un dépôt pour chaque univers.
2. À partir des références de l’utilisateur, préparer l’identité propre au jeu et la maquette Stitch. Reprendre la géométrie commune (1120 px, menu du jeu avant le H1), vidéo et podcast sur deux colonnes puis une sur mobile. Garder les campagnes non jouées pour plus tard ; aucune rubrique vide ou partie inventée.
3. Renseigner le [projet Cloudflare](../../templates/projet-univers.json), notamment la famille du menu et la navigation globale actuelle. `scripts/preparer-univers.mjs --config projet.json --out nouveau-dossier` produit les HTML, assets et `integration.json` sans réseau ni publication. Les originaux et secrets ne vont pas dans ce dossier public.
4. Intégrer le manifeste dans les sources du site, puis reconstruire l’ensemble dans un dossier de prépublication. Mettre à jour la carte du portail et l’entrée de la bonne famille dans le menu central, pour tous les univers. Vérifier qu’une reconstruction conserve le nouveau jeu. Le dossier généré ne contient que cet univers : ne jamais le déployer seul par-dessus le site existant.
5. Localiser les images et les guides autorisés ; conserver les HTML originaux, styles, scripts et dépendances utiles. Les récits et images privés suivent le Worker protégé. Ne jamais déposer leurs corps, mots de passe ou clés dans les assets.
6. Vérifier liens, fichiers, scripts, tailles et absence de données privées. Comparer les univers existants à l’état précédent pour repérer les pertes. Préparer l’envoi des assets et les modules privés ensemble, en héritant des secrets et des règles du Worker existant. Ne pas réinitialiser les mots de passe pour une modification de présentation.
7. Créer une version d’aperçu avec le MCP Cloudflare ; y vérifier les fichiers publics, les accès privés et les images protégées. Respecter l’autorisation déjà donnée pour publier ; si elle manque réellement, le résultat concret à approuver est cet aperçu vérifié. Activer ensuite la version voulue, puis contrôler la production et relire le déploiement actif.
8. Conserver la livraison, version, déploiement, URL, provenance des médias et preuves sans secret. Distinguer réponse HTTP, contrôle fonctionnel et inspection visuelle. Un domaine encore en attente DNS n’est pas une URL publique validée ; conserver l’adresse opérationnelle jusque-là.

Avant activation, appliquer le [contrat issu des retours de David](../../references/retours-et-qualite.md) : conserver structure/classes de la carte choisie comme référence, comparer marges/paddings/boutons, et contrôler le contenu complet de Tablette Player avec ses manuels et captures. Refuser un manifeste `publicationReady:false` ou `player.status:incomplete` ; terminer le contenu dans les sources puis reconstruire.

Ce parcours publie des fichiers statiques avec un Worker pour le privé. Le plugin réutilise le MCP Cloudflare de la session ; il n’embarque ni identifiants, ni nouveau serveur, ni commande de publication automatique.
