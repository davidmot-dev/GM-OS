# Architecture éditoriale évolutive

Le portail présente **Des portes vers l’imaginaire**. Il doit pouvoir recevoir un troisième jeu sans réécriture de son identité ou de sa navigation.

Sur Cloudflare, les univers sont des chemins du Worker du portail, habituellement `/jeux-de-role/<slug>/`, et les guides `/guides/<jeu>/`. Le menu global conserve Accueil, Fantasy, Science-fiction, Mystères & horreur et Aventure ; ajouter le jeu dans la famille choisie, pas comme un nouveau lien de premier niveau. COC reste dans Aventure. Une source centrale maintient la navigation pour tous les univers ; le manifeste d’un nouveau jeu décrit son entrée et sa carte du portail. Intégrer ces sources au générateur, sans écrire seulement dans sa sortie ni dans le XML d’archive.

Géométrie commune : contenu et en-tête centrés sur 1120 px, menu du jeu avant le H1, introduction puis illustration. Vidéo et podcast sur deux colonnes, une sur mobile. Conserver les couleurs et polices propres à chaque univers, ainsi que les documents et images fournis. La partie privée reste un contenu serveur et ne passe jamais dans le générateur public. [Publication Cloudflare](cloudflare.md).

Chaque jeu dispose, selon les contenus réellement disponibles, de :

- un accueil de l’univers ;
- une présentation : textes, vidéo et podcast ;
- des règles et aides de jeu : guides, PDF et ressources ;
- une page Tablette Player lorsque GM-OS prend effectivement en charge ce parcours ;
- des campagnes, scénarios, personnages et comptes rendus seulement s’ils existent.

Les contenus des carnets NotebookLM alimentent les pages de présentation ; leurs sources et leur statut de vérification restent traçables. Un export généré ne devient pas automatiquement une référence canonique du jeu.

Utiliser des pages parentes/enfants pour conserver une adresse claire par jeu. La navigation globale mène au portail et aux univers publiés ; une navigation interne relie les pages du jeu. Tous les en-têtes doivent reprendre une navigation globale centrale, plutôt que conserver plusieurs copies de liens divergentes.

Un modèle d’accueil du portail et des modèles par univers permettent de faire varier le fond, les titres et le pied de page. Le portail ne doit pas imposer son habillage à toutes les pages du jeu. Vérifier également l’overlay du menu mobile et la hauteur minimale du fond.

Éviter les entrées Accueil/À propos/Contact/Blog si elles ouvrent des pages vides. Ne pas remplir les parties non jouées avec des campagnes fictives ou des personnages inventés.

Avant toute écriture, établir un manifeste : site, pages existantes, parents, modèles, menu central, médias, sources, statuts, liens externes et autorisations. Après publication, conserver les IDs réellement retournés, les URL publiques, les vérifications et le chemin des sauvegardes, sans secret.
