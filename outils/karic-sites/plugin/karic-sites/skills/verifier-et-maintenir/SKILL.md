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
6. Corriger le plus petit élément nécessaire, avec sauvegarde et gardes de modification WordPress. Ne pas réécrire un modèle pour une simple reformulation.
7. Synchroniser sources et générateurs. Pour un nouveau jeu, élargir le portail et le menu central, préserver les univers existants et laisser les rubriques non jouées pour plus tard si l’utilisateur l’a décidé.
8. Rapporter l’état final et ses preuves, avec URL publiques et limites utiles. Ne pas répéter des contrôles déjà concluants sans nouvelle modification ni anomalie.
