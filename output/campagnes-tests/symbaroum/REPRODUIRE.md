# Reproduire le lot

Depuis la racine d’un dépôt GM-OS compatible, avec ses dépendances déjà installées :

    node outils/campagnes-de-recette/symbaroum.mjs --regenerer
    node outils/campagnes-de-recette/symbaroum-executer-tests.mjs
    node outils/campagnes-de-recette/symbaroum-verifier.mjs

Toute régénération invalide les rapports dépendants : les renouveler sur la nouvelle empreinte. Relire l’histoire et les 43 rendus, consigner verification-relecture.json lié au SHA (rendusExaminees et narrationRelue), puis appeler :

    node outils/campagnes-de-recette/symbaroum-livrer.mjs

Les fichiers de reproduction se replacent sous outils/campagnes-de-recette/. Fournir le pilote 2.0.0, la bannière et le moteur HTML/correspondance courants. L’utilitaire Python joint vérifie la structure ; il ne remplace pas les fonctions métier. Aucun paquet, profil privé, service ou git d’écriture nécessaire. Date fixe des données et en-têtes ZIP : 2026-11-20T12:00:00.000Z.
