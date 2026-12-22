# Karic Sites JDR

Plugin de méthodes, modèles et scripts pour ChatGPT et Codex. **Cloudflare Workers Static Assets est le parcours par défaut** pour construire de nouveaux sous-sites des Mondes de Karic. WordPress et Sites restent disponibles pour un projet historique ou une demande explicite.

## Les huit parcours

1. **Créer un univers** : références, plan du sous-site et préparation des pages.
2. **Dessiner avec Stitch** : maquette, polices gratuites, palettes et illustrations propres au jeu.
3. **Intégrer les médias** : vidéo, podcast compact, PDF et images durables.
4. **Publier sur Cloudflare** : HTML/CSS, intégration au site existant, aperçu, contrôles et déploiement avec ses accès privés conservés.
5. **Publier dans WordPress** : parcours historique de blocs natifs, modèles, sauvegardes et retour possible.
6. **Héberger guides et journaux** : HTML autonome, scripts et images fidèles, chemins locaux et audience conservée.
7. **Présenter la Tablette Player** : parcours propre au jeu, documentation et captures réelles de démonstration.
8. **Vérifier et maintenir** : liens, lecteurs, mobile, cache, accès privés et nouveaux jeux.

## Connexions

Le parcours Cloudflare réutilise le MCP Cloudflare réellement connecté dans la session et le Worker du portail. Il ne crée ni serveur, ni connexion, ni abonnement. Le connecteur WordPress déjà référencé est conservé pour le parcours historique. Stitch sert aux maquettes, NotebookLM ou ses exports aux références ; Sites reste une option explicite. Les skills découvrent les outils disponibles et préparent localement ce qui ne dépend pas d’une connexion manquante. Aucun identifiant ou jeton n’est inclus.

Les cinq scripts utilisent Node.js et ses modules standards, sans paquet à installer. Ils préparent les fichiers sans réseau ni publication automatique. Les contenus doivent être relus avec les références et la maquette avant publication.

La version 0.2.1 intègre les [retours de David sur Star Trek](references/retours-et-qualite.md) : carte du portail issue du modèle existant et comparaison des espacements ; Tablette Player complète avec manuel du jeu, gestes communs et captures de démonstration. Le générateur Cloudflare refuse par défaut une page tablette limitée à quelques étapes et fournit les preuves de contenu dans le manifeste. Le menu global et les détails des manuels ont des styles séparés.

## Démarrer

« Crée le sous-site de mon prochain jeu sur Cloudflare à partir de ce dossier, avec une proposition Stitch, cette vidéo, ce podcast et les aides de jeu. »

Ou : « Ajoute un nouveau monde au portail existant. »

Lire le [parcours de création](skills/creer-un-univers/SKILL.md), la [publication Cloudflare](skills/publier-cloudflare/SKILL.md), les [connexions](references/connexions.md) et les [exemples](references/exemples.md).

## Préparation locale

Copier [le modèle de projet](templates/projet-univers.json), renseigner le jeu, les médias, la famille du menu et la navigation globale actuelle, puis exécuter :

```text
node scripts/preparer-univers.mjs --config mon-univers.json --out mon-dossier-de-preparation
node scripts/inspecter-html.mjs mon-guide.html
node scripts/verifier-liens.mjs mon-manifeste-de-liens.json
```

Le dossier de sortie doit être nouveau ou vide. Le générateur produit les pages et assets du nouvel univers sous `public/`, un `integration.json` pour le portail/menu et les fichiers de préparation hors de `public/`. `design.hero = {file, alt}` copie une illustration à l’identique ; les chemins sont relatifs au projet. YouTube, Audiomack et SoundCloud restent en ligne, avec deux colonnes sur ordinateur et une sur mobile. Les rubriques sans contenu sont omises.

**Cette sortie ne contient pas tout le site : ne pas la déployer seule par-dessus le Worker.** Intégrer son manifeste et ses fichiers aux sources du générateur existant, reconstruire le site complet et préserver les autres univers, guides, modules, secrets et routes privées. Le générateur public refuse les secrets et contenus réservés ; utiliser le [parcours privé](references/acces-prives.md) pour les parties.

Une préparation ne vaut ni aperçu publié ni mise en production. La [procédure Cloudflare](references/cloudflare.md) décrit les contrôles et la publication avec l’autorisation déjà applicable. Un univers supplémentaire ne demande ni nouveau Worker, ni domaine, ni abonnement.

Pour WordPress explicitement demandé, sélectionner `hosting.provider = "wordpress"`. Les profils Blade Runner et Rêve de Dragon gardent ce mode historique et leurs anciennes références ; ne pas en déduire la production Cloudflare actuelle. Le modèle de liens est dans [manifest-liens.json](templates/manifest-liens.json).

Ce plugin est destiné à un usage privé. Les profils et liens d’exemple sont des repères historiques à relire avant toute modification d’un site. Les illustrations et les livres des jeux, les originaux KILL, les données de campagnes et les données de connexion ne sont pas redistribués dans le package.
