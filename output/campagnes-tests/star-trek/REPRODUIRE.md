# Reproduire le lot

Depuis un dépôt GM-OS compatible, avec ses dépendances déjà installées : remettre les fichiers reproduction/ sous outils/campagnes-de-recette/. Fournir pilote, bannière, corpus, moteurs des modules, HTML/correspondance et fonctions natives aux empreintes documentées.

    node outils/campagnes-de-recette/star-trek.mjs --regenerer
    node outils/campagnes-de-recette/star-trek-executer-tests.mjs
    node outils/campagnes-de-recette/star-trek-verifier.mjs

Toute régénération invalide les rapports liés aux anciennes empreintes. Relire l’histoire et les 43 rendus ; écrire verification-relecture.json lié au SHA courant avec rendusExaminees/narrationRelue, puis :

    node outils/campagnes-de-recette/star-trek-livrer.mjs

Vitest utilise --maxWorkers=4. Le fichier star-trek.setup.ts donne à AdmZip le Uint8Array de Node dans jsdom ; aucune modification applicative nécessaire. Les modules sont commandés et validés en mémoire, pas importés dans un profil privé. Rendus Edge hors ligne ; aucun paquet ou service réseau à installer/lancer. L’utilitaire Python joint n’effectue qu’un contrôle structurel partiel. Date technique fixe : 2026-11-21T12:00:00.000Z, distincte de la chronologie de fiction.
