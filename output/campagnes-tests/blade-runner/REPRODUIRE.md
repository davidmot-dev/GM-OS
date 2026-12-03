# Reproduire le lot

Depuis un dépôt GM-OS compatible avec ses dépendances déjà installées, replacer reproduction/ sous outils/campagnes-de-recette/. Fournir le pilote 2.1.0, sa bannière, le corpus, les moteurs, le gabarit HTML et sa correspondance aux empreintes documentées.

    node outils/campagnes-de-recette/blade-runner.mjs --regenerer
    node outils/campagnes-de-recette/blade-runner-executer-tests.mjs
    node outils/campagnes-de-recette/blade-runner-verifier.mjs

Toute régénération invalide les rapports dépendants. Relire histoire et 43 rendus, consigner verification-relecture.json lié au SHA courant avec rendusExaminees/narrationRelue, puis :

    node outils/campagnes-de-recette/blade-runner-livrer.mjs

Vitest utilise --maxWorkers=4. blade-runner.setup.ts expose le Uint8Array de Node à AdmZip dans jsdom ; aucun changement applicatif nécessaire. Les essais de magasins utilisent des données fictives en mémoire. Edge rend hors ligne, sans service réseau. L’utilitaire Python joint n’effectue qu’un contrôle structurel partiel. Aucune table ni profil privé nécessaire pour la préparation ; les tirages Table-OS sont un niveau d’essai séparé. Date technique fixe : 2026-11-21T12:00:00.000Z.
