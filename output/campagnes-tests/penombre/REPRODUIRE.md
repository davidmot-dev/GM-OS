# Reproduire le lot

Depuis un dépôt GM-OS aux dépendances déjà installées, remettre les fichiers de reproduction/ sous outils/campagnes-de-recette/. Fournir le pilote 2.0.0, sa bannière, le corpus, les fonctions, la fiche HTML et sa correspondance aux empreintes de provenance.json.

    node outils/campagnes-de-recette/penombre.mjs --regenerer
    node outils/campagnes-de-recette/penombre-executer-tests.mjs
    node outils/campagnes-de-recette/penombre-verifier.mjs

Le relevé penombre-livre-consulte.json conserve la consultation réellement faite le 22/11, avec l’empreinte du PDF ; la génération n’exige pas de recopier le livre ni ne réalise une nouvelle lecture. Pour contrôler les règles à nouveau, utiliser le livre enregistré dans docs/systems/penombre/livres.json.

Toute régénération invalide les rapports dépendants. Relire l’histoire et les 43 rendus, écrire verification-relecture.json avec le SHA courant, rendusExaminees:true, narrationRelue:true et les onze planchesExaminees, puis :

    node outils/campagnes-de-recette/penombre-livrer.mjs

Vitest utilise --maxWorkers=4. Le setup expose le Uint8Array Node à AdmZip sous jsdom ; aucune modification applicative requise. Les magasins et Nexus utilisent des données fictives en mémoire. Edge rend hors ligne, sans service réseau ; l’utilitaire Python joint vérifie partiellement la structure. Le vérificateur recherche l’utilitaire dans le cache du plugin : adapter ce chemin vers la copie jointe si nécessaire, ainsi que les chemins Python/Edge du poste. Les sources natives non jointes appartiennent au dépôt et leurs empreintes doivent correspondre.

L’emballeur refuse les sources modifiées et les rapports non liés au SHA courant. Les entrées du ZIP sont datées 2026-11-22T12:00:00.000Z ; le rapport Vitest contient toutefois les durées de chaque nouvelle exécution. La reproductibilité de l’archive de campagne est distincte du ZIP de preuves.
