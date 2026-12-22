# Les Mondes de Karic — branche site-web

Site public : https://les-mondes-de-karic.be/
Adresse de secours : https://les-mondes-de-karic.david-mot.workers.dev/

Cette branche contient la copie publique de la version Cloudflare 18 : 78 pages, un article, 18 univers, 20 guides HTML et 263 fichiers. Le favicon GM-OS est appliqué aux pages, guides et connexions privées ; le briefing PowerPoint NOC est intégré avec le lecteur Microsoft OneDrive. La présentation publique est accessible indépendamment du site ; aucune permission OneDrive modifiée par ce push. Elle part de production ; les fichiers GM-OS hérités restent présents, mais ce commit ne les modifie pas.

## Où intervenir

- output/sites/cloudflare/migration/public/ : copie publique complète aux octets vérifiés ; les cinq routes protégées n’y contiennent que des messages neutres. Les quatre images chiffrées étaient déjà publiques sur Cloudflare ; leurs clés restent hors Git.
- output/sites/cloudflare/migration/ : générateur historique, navigation, cartes, styles, manifestes et contrôles. Les sources générées ne sont jamais une autorisation de publier automatiquement.
- output/sites/star-trek/ et output/sites/delta-green/ : sources maintenues et bundles enregistrés dans extensions-univers.json. Cloner le modèle de carte existant avec ses classes de layout ; préserver marges de 24 px et boutons espacés de 14 px.
- outils/karic-sites/ : sources du plugin 0.2.1, ses huit parcours et ses cinq scripts.

## Privé et publication

Aucun export WordPress XML, mot de passe, clé, récit privé, original d’image privée, sauvegarde ou contenu personnel n’a été ajouté par ce commit. Les modules privés et leurs secrets restent dans le Worker Cloudflare existant et dans les données locales autorisées. Les scripts qui reconstruisent les récits ou relisent l’archive exigent ces données locales, absentes de Git. Ne pas remplacer le Worker par un simple transfert des assets pour publier ce dossier, ni recréer des mots de passe.

Les commandes de préparation sont documentées dans les sources locales du plugin ; elles ne publient pas seules. Une publication doit préserver les quatre modules serveur, les onze bindings et les préfixes privés existants, vérifier l’aperçu puis la production. Ce push ne redéploie pas Cloudflare et ne modifie aucun DNS.

Le dossier output reste ignoré par la règle générale du dépôt. Les seuls chemins sélectionnés ici sont suivis explicitement ; pour un nouveau fichier, ajouter seulement le chemin audité avec git add -f, jamais tout output. Les modifications de fichiers déjà suivis restent versionnées normalement. Ne pas fusionner automatiquement les travaux du site vers production : la branche de travail de l’application reste production.

## Vérifications

Les fichiers publics ont été comparés au manifeste de la version 18 (257 ressources HTTPS conformes), les cinq récits et quatre images contrôlés sur Cloudflare ; le PowerPoint a été essayé dans l’aperçu puis sur le .be en Chromium 1280/390 px (diapositives 1 → 2 → 1, plein écran et sortie, lien nouvel onglet, aucun débordement ; Safari réel non essayé). Les erreurs internes Microsoft et Audiomack sont consignées séparément. Ensuite, les mots de passe d’origine recherchés uniquement en mémoire dans le lot proposé, et les chemins privés exclus de la sélection. Les rapports de résultat contiennent des empreintes et statuts, sans les codes ni les récits.
