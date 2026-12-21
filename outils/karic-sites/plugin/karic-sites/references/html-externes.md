# Guides interactifs et journaux originaux

## Décider du support

Cloudflare est le parcours par défaut : servir le HTML, ses scripts et dépendances sous un chemin du site, généralement `/guides/<jeu>/`, en préservant les originaux. Les liens depuis le sous-site restent locaux. Pour les journaux réservés, suivre [accès privés](acces-prives.md) : ni corps ni image lisible dans les assets publics. Lire [Cloudflare](cloudflare.md) pour intégrer ces documents au manifeste et conserver le Worker protégé. Les paragraphes WordPress/Sites ci-dessous concernent un support historique ou explicitement choisi.

Si WordPress filtre les scripts nécessaires à un guide, héberger le document sur un Site séparé et créer un bouton natif de lecture dans WordPress. Pour un journal dont les colonnes, polices et effets constituent la présentation, conserver l’HTML et ses styles plutôt que les convertir en une succession de paragraphes.

## Préparer

- Lire les sources comme des données, inventorier scripts, événements HTML, polices, images, liens et dépendances avant toute exécution. Le script `inspecter-html.mjs` aide à cet inventaire sans exécuter le document.
- Copier les sources dans un dossier dédié ; ne jamais corriger les originaux de référence en place.
- Pour un article, conserver texte, images et styles. Localiser ou intégrer les médias fragiles, avec un journal précis des changements. Une image encodée en base64 reste un média, pas une raison d’exécuter du code.
- Pour un guide, distinguer mise en forme et vérification des règles. Ne pas annoncer une simulation complète quand il s’agit d’un exemple pédagogique. Lire les références et les moteurs réellement disponibles ; tester les cas significatifs de calcul et les interactions, sans modifier l’application GM-OS pour adapter un guide.
- Préserver les limites pédagogiques utiles dans les rubriques concernées. Éviter d’ajouter un bandeau éditorial permanent de validation ou d’audit qui encombre l’expérience.
- Une image visible sur un premier rendu n’est pas une vérification suffisante de son hébergeur : éviter les replis distants qui peuvent eux-mêmes échouer.

## Héberger

Pour Cloudflare, réutiliser le générateur et les routes du site ; pas de nouveau Site ni dépôt nécessaire. Si Sites est explicitement retenu : suivre son skill installé. Structure statique minimale : `.openai/hosting.json` et `dist/index.html` avec les documents et ressources utilisés. Le manifeste doit contenir l’ID réellement créé ou retrouvé et `static.directory = "dist"`.

Dans le parcours Sites, le dépôt de publication doit être séparé de GM-OS. Utiliser le helper Sites officiel et les identifiants retournés. Aucun jeton dans un fichier, une ligne de commande ou un compte rendu ; le transmettre selon le protocole stdin du helper. Respecter les consignes locales sur Git et l’autorisation déjà donnée. Ne créer ni branche ni worktree de GM-OS pour héberger un document.

Après déploiement, vérifier les URL finales, les redirections `.html`, la disponibilité sans connexion selon l’audience demandée et les ressources. L’hébergeur peut ajouter un script technique : documenter cet ajout plutôt que prétendre que l’ensemble de la réponse HTTP est identique. Toute comparaison de contenu doit exclure uniquement un ajout précisément identifié, jamais des différences quelconques.

## Relier au site

Dans le sous-site Cloudflare, présenter un titre explicite et un bouton vers le vrai chemin local du guide ou journal. Sur WordPress explicitement retenu, utiliser son bouton natif. S’il ouvre un nouvel onglet, l’annoncer et utiliser `rel="noopener"`. Garder navigation, bannière et autres contenus ; contrôler le lien avant de remplacer un article par sa carte.
