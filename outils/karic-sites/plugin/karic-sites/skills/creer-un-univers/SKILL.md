---
name: creer-un-univers
description: "Créer un portail ou un sous-site JDR sur Cloudflare à partir de références, avec Stitch, médias, guides et parties privées ; WordPress seulement si demandé."
---

# Créer un univers de jeu

Utiliser ce parcours pour un nouveau jeu, une migration depuis Google Sites ou une réorganisation complète. Annoncer les étapes utiles et avancer dans le périmètre autorisé.

1. Lire les [connexions et autorisations](../../references/connexions.md), puis l’[architecture éditoriale](../../references/architecture.md).
2. Identifier le site et le sous-site voulus, les contenus existants, les références locales et les carnets accessibles. Séparer documents d’origine et demandes de l’utilisateur. Inventorier textes, visuels, vidéos, podcasts, PDF, guides HTML et éventuelles parties jouées.
3. Poser seulement les questions qui bloquent réellement la suite. Poursuivre les lectures et la préparation indépendantes en attendant. Ne pas demander une liste de campagnes lorsque l’utilisateur a déjà choisi de les garder pour plus tard.
4. Préparer l’accueil, Découvrir, Règles et aides de jeu, et les pages supplémentaires justifiées. Vérifier la place du jeu dans le portail et sa navigation centrale. Garder « Des portes vers l’imaginaire » pour un portail extensible.
5. Si utile, remplir le [modèle de projet](../../templates/projet-univers.json) et exécuter `scripts/preparer-univers.mjs` depuis la racine du plugin avec `--config` et `--out`. Le dossier de sortie doit être nouveau ou vide. Les résultats restent des brouillons locaux.
6. Faire concevoir ou adapter la maquette avec le parcours `dessiner-avec-stitch`. Préparer les médias avec `integrer-les-medias`, les guides avec `heberger-guides-et-journaux`, et la tablette avec `presenter-tablette-player` si ces besoins existent.
7. Respecter la validation convenue pour la maquette. L’intégrer par défaut avec [publier-cloudflare](../publier-cloudflare/SKILL.md), dans le Worker du site existant, puis utiliser `verifier-et-maintenir`. Réserver `publier-wordpress` à une demande explicite ou à un autre site historique. Ne pas recréer de pages sur l’ancien WordPress pour ajouter un univers aux Mondes de Karic.
8. Livrer les URL, statuts, sauvegardes et limites. Garder un manifeste local sans secret pour reprendre le chantier.

Appliquer les [retours de David](../../references/retours-et-qualite.md) : carte issue du modèle réel du portail avec ses classes de layout et ses espacements ; Tablette Player complète avec manuels et captures, pas seulement une liste d’étapes. Ne pas annoncer une rubrique terminée sur la seule présence de son URL.

Consulter les [exemples Blade Runner et Rêve de Dragon](../../references/exemples.md) pour retrouver la méthode et les palettes ; leurs IDs ne sont pas ceux d’un nouveau site.
