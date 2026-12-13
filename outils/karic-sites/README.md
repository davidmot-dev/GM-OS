# Karic Sites JDR — sources du plugin

Plugin privé ChatGPT/Codex pour reprendre la méthode utilisée sur les Mondes de Karic, Blade Runner et Rêve de Dragon. Il contient sept skills, leurs références, quatre modèles JSON et trois scripts Node.js sans dépendances supplémentaires.

Les parcours couvrent WordPress, Stitch, NotebookLM ou ses exports, les images, YouTube, SoundCloud compact, les PDF, les guides interactifs et journaux HTML externes, la Tablette Player GM-OS et les contrôles de publication. Les intégrations utilisent les outils réellement présents dans la session. Les livres, les médias lourds, les journaux originaux et les secrets ne sont pas inclus.

Depuis la racine du dépôt :

```text
node outils/karic-sites/construire-plugin.mjs
node outils/karic-sites/verifier-plugin.mjs
```

Le constructeur utilise `adm-zip` et `yaml`, déjà présents dans le dépôt. Les scripts livrés dans le plugin utilisent exclusivement les modules standards de Node.js.

Le ZIP privé est écrit dans `output/plugins/karic-sites-0.1.0.zip`, accompagné des rapports de construction et d’essais. La construction inclut les fichiers cachés, vérifie les références locales et compare les empreintes des fichiers après relecture de l’archive.

Le dossier [plugin/karic-sites](plugin/karic-sites/README.md) est la source à entretenir. Les fichiers `agents/openai.yaml` et le manifeste de compatibilité sont régénérés par le constructeur. Le manifeste racine reste au format Agent Plugins 1.0.

Après l’enregistrement dans le compte, conserver les identifiants retournés par Plugin Creator dans `plugin-compte.json` pour les prochaines mises à jour. Ne jamais y placer de jeton ou de mot de passe.
