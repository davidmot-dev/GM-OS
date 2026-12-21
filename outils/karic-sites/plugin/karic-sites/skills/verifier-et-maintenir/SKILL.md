---
name: verifier-et-maintenir
description: "Vérifier et entretenir un site JDR : navigation, images, lecteurs, guides, mobile, cache, partage et ajout de nouveaux univers."
---

# Vérifier et maintenir

Lire la [recette](../../references/recette.md), puis les [connexions](../../references/connexions.md) avant des changements externes.

1. Identifier la demande et les pages concernées ; relire leur état avant d’annoncer un problème restant ou une correction faite.
2. Contrôler les liens de navigation, règles, médias et guides ; les cibles d’ancrages ; l’absence de rubriques vides ou inventées ; la cohérence des modèles et identités de jeux.
3. Contrôler les lecteurs et images réels, leurs titres, textes alternatifs et dimensions, ainsi que l’affichage des trois parties du site : en-tête, corps, pied. Vérifier 1200 px et 390 px lorsque possible.
4. Pour une demande de suppression du partage, utiliser le réglage disponible et vérifier le rendu public ; ne pas confondre boutons, likes de commentaires et comptes sociaux connectés.
5. Distinguer un rendu en cache, une image manquante, un défaut de navigation et une limite de l’outil. Ne pas annoncer une vérification visuelle sur la base d’un HTTP 200. Le script `scripts/verifier-liens.mjs` fournit seulement une vérification HTTP complémentaire à partir d’un manifeste explicite.
6. Corriger le plus petit élément nécessaire, avec sauvegarde et version antérieure. Cloudflare : synchroniser les sources et préserver tous les modules, secrets et préfixes du Worker privé ; contrôler aperçu puis production. WordPress explicite : conserver ses gardes de modification. Ne pas réécrire un modèle pour une simple reformulation.
7. Synchroniser sources et générateurs. Pour un nouveau jeu, élargir le portail et le menu central, préserver les univers existants et laisser les rubriques non jouées pour plus tard si l’utilisateur l’a décidé.
8. Rapporter l’état final et ses preuves, avec URL publiques et limites utiles. Ne pas répéter des contrôles déjà concluants sans nouvelle modification ni anomalie.

Pour une incohérence de présentation, suivre les [retours de David](../../references/retours-et-qualite.md) : comparer la structure et la cascade des marges avec un vrai module existant. Vérifier la hauteur d’image, les paddings et chaque intervalle jusqu’aux boutons ; conserver les classes générées de layout. Pour Tablette Player, examiner aussi la complétude du parcours, les deux manuels et les captures propres au jeu.

Sur Cloudflare, lire la [procédure](../../references/cloudflare.md) et les [accès privés](../../references/acces-prives.md) : les liens publics seuls ne vérifient ni les groupes, ni les images protégées. Ne pas déclarer un domaine opérationnel tant que résolution, certificat et parcours du site ne passent pas.
