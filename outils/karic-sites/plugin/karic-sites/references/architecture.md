# Architecture éditoriale évolutive

Le portail présente **Des portes vers l’imaginaire**. Il doit pouvoir recevoir un troisième jeu sans réécriture de son identité ou de sa navigation.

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
