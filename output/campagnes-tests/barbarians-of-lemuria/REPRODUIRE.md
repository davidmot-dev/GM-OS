# Reproduire le lot

Depuis un dépôt GM-OS compatible avec ses dépendances déjà installées, replacer les fichiers de reproduction sous outils/campagnes-de-recette/. Conserver pilote, corpus, bannière, HTML/correspondance et fonctions natives aux empreintes documentées.

    node outils/campagnes-de-recette/bol.mjs --regenerer
    node outils/campagnes-de-recette/bol-executer-tests.mjs
    node outils/campagnes-de-recette/bol-verifier.mjs

Vitest doit produire 66 réussites et 1 échec BOL-A01 ; le lanceur vérifie cet échec exact, sans le marquer PASSÉ. Un autre échec ou sa disparition demande une investigation et une nouvelle livraison documentée.

Toute régénération invalide les rapports liés à l’empreinte. Relire l’histoire et les 43 rendus, écrire verification-relecture.json sur le SHA courant (rendusExaminees/narrationRelue), puis :

    node outils/campagnes-de-recette/bol-livrer.mjs

Les rendus utilisent Edge hors ligne ; aucun service GM-OS ni installation nécessaire. L’utilitaire Python joint vérifie la structure partiellement. Date technique fixe : 2026-11-21T12:00:00.000Z. La date ne constitue pas un calendrier de fiction. Les tests en mémoire utilisent des profils fictifs ; aucun profil privé requis.
