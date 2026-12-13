# Karic Sites JDR

Plugin de méthodes, modèles et scripts pour ChatGPT et Codex. Il reprend le travail réalisé sur **les Mondes de Karic**, **Blade Runner** et **Rêve de Dragon**.

## Les sept parcours

1. **Créer un univers** : références, plan du sous-site et préparation des pages.
2. **Dessiner avec Stitch** : maquette, polices gratuites, palettes et illustrations propres au jeu.
3. **Intégrer les médias** : vidéo, podcast compact, PDF et images durables.
4. **Publier dans WordPress** : blocs natifs, modèles par univers, sauvegardes et retour possible.
5. **Héberger guides et journaux** : HTML autonome, interactions, fidélité des originaux et liens externes.
6. **Présenter la Tablette Player** : parcours propre au jeu, documentation et captures réelles de démonstration.
7. **Vérifier et maintenir** : liens, lecteurs, mobile, cache, partage et évolution vers d’autres jeux.

## Connexions

Le package référence le connecteur WordPress identifié dans la session de création. L’utilisateur garde ses autorisations WordPress habituelles. Stitch doit être disponible pour les maquettes ; Sites pour héberger les pages interactives ; NotebookLM ou les exports locaux pour les carnets. Les skills découvrent les outils disponibles et signalent toute capacité manquante. Aucun identifiant de connexion, jeton ou endpoint MCP supposé n’est fourni.

Les scripts utilisent Node.js et ses modules standards, sans paquet à installer. Ils préparent des fichiers locaux et n’écrivent pas dans WordPress. L’outil de préparation fournit un brief et des brouillons ; les contenus doivent être relus avec les références avant publication.

## Démarrer

« Crée le sous-site de mon prochain jeu à partir de ce dossier, avec une proposition Stitch, une vidéo, un podcast et les aides de jeu. »

Ou : « Ajoute un nouveau monde au portail existant. »

Lire le [parcours de création](skills/creer-un-univers/SKILL.md), les [connexions et autorisations](references/connexions.md) et les [exemples](references/exemples.md).

## Préparation locale

Copier [le modèle de projet](templates/projet-univers.json), renseigner ses faits et exécuter :

```text
node scripts/preparer-univers.mjs --config mon-univers.json --out mon-dossier-de-preparation
node scripts/inspecter-html.mjs mon-guide.html
node scripts/verifier-liens.mjs mon-manifeste-de-liens.json
```

Le dossier de sortie doit être nouveau ou vide. Les médias et documents d’origine ne sont pas modifiés. Le modèle de liens est dans [manifest-liens.json](templates/manifest-liens.json).

Ce plugin est destiné à un usage privé. Les profils et liens d’exemple sont des repères historiques à relire avant toute modification d’un site. Les illustrations et les livres des jeux, les originaux KILL, les données de campagnes et les données de connexion ne sont pas redistribués dans le package.
