# Karic Sites JDR — sources du plugin

Plugin privé ChatGPT/Codex pour les Mondes de Karic. Version 0.2.1 : huit skills, quatre modèles JSON et cinq scripts Node.js ; Cloudflare Workers Static Assets par défaut, parcours WordPress conservé explicitement.

Les parcours couvrent la construction HTML/CSS, le menu par familles, Stitch, les références, YouTube, Audiomack/SoundCloud, les guides locaux, les parties privées et la Tablette Player. La publication réutilise le MCP Cloudflare connecté et le Worker existant. Les livres, médias lourds, récits, mots de passe et clés ne sont jamais inclus dans le plugin. L’identité, les invites de niveau plugin, le connecteur historique et l’audience privée sont conservés.

Depuis la racine du dépôt :

```text
node outils/karic-sites/construire-plugin.mjs
node outils/karic-sites/verifier-plugin.mjs
```

Le constructeur utilise `adm-zip` et `yaml`, déjà présents dans le dépôt. Les scripts livrés dans le plugin utilisent exclusivement les modules standards de Node.js.

Le ZIP privé est écrit dans `output/plugins/karic-sites-0.2.1.zip`, accompagné des rapports de construction et d’essais. La construction inclut les fichiers cachés, vérifie les références locales, les métadonnées conservées et les empreintes après relecture de l’archive. Les essais gardent la compatibilité WordPress et vérifient la préparation Cloudflare, les médias, les copies fidèles, le refus des données privées et la complétude de Tablette Player.

Le dossier [plugin/karic-sites](plugin/karic-sites/README.md) est la source à entretenir. Les fichiers `agents/openai.yaml` et le manifeste de compatibilité sont régénérés par le constructeur. Le manifeste racine reste au format Agent Plugins 1.0.

Après l’enregistrement dans le compte, conserver les identifiants retournés par Plugin Creator dans `plugin-compte.json` pour les prochaines mises à jour. Ne jamais y placer de jeton ou de mot de passe.

La version privée [Karic Sites JDR 0.2.1](https://chatgpt.com/plugins/plugins_6b1f0432200c81918f919a936392c02c) est enregistrée et ses 43 fichiers distants relus. [Preuve de publication](../../output/plugins/karic-sites-0.2.1-publication.json). Recharger le plugin/l’extension Codex pour charger la nouvelle release ; son chargement effectif dans un nouvel hôte reste distinct de l’enregistrement. La première publication Cloudflare a été exercée sur Star Trek avec 0.2.0 ; le préparateur personnalisé reste compatible avec 0.2.1 et a été exécuté dans un dossier de vérification séparé, sans redéploiement du site.

Les [retours de David](plugin/karic-sites/references/retours-et-qualite.md) font partie du contrat : clone de la carte réelle avec classes de layout et comparaison des espacements ; Tablette Player complète avec manuels, parcours et captures. Le générateur Cloudflare refuse par défaut une page sommaire. L’option API `allowIncompletePlayer:true` est réservée aux adaptateurs qui remplacent le squelette et enregistrent les preuves dans la même préparation ; l’intermédiaire `publicationReady:false` ne doit pas être publié.
