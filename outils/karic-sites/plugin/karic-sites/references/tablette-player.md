# Présenter la Tablette Player GM-OS

Les [retours de David](retours-et-qualite.md) font partie du contrat : ne pas considérer une liste d’étapes comme une rubrique terminée.

S’appuyer sur la documentation réelle et le pilote du jeu, jamais sur une interface imaginée. Dans le dépôt de référence, lire d’abord le manuel de la tablette des joueurs et le manuel spécifique au jeu dans `documentation/User Guides/` ; les noms exacts des fichiers peuvent évoluer, les rechercher.

Parcours à vérifier : rejoindre le même réseau, ouvrir l’accès Tablet Hub ou son QR code, sélectionner le bon personnage, lire la fiche, préparer et demander un jet, comprendre l’attente de validation du meneur, utiliser les fonctions propres au jeu et quitter proprement.

Exemples de Rêve de Dragon : carte et carnet des Terres Médianes du Rêve, validation par le meneur, prédictions astrologiques et repères du jet. Ne pas présenter ces commandes comme identiques pour Blade Runner ou un autre jeu. Pour Blade Runner, lire d’abord les fonctions effectivement exposées par son pilote et sa tablette.

Les captures doivent correspondre au jeu, à une interface effectivement observée et à des données de démonstration. Ne pas remplacer une capture de tablette RDD par le Hub générique spatial. Une maquette ne prouve pas un geste réalisé dans GM-OS. Ne pas lancer l’application ni toucher à une campagne de David pour produire des images sans le périmètre et les autorisations nécessaires.

## Données du générateur Cloudflare

En plus de `enabled`, `documentation` et `steps`, fournir :

- `sections` : objets `{id,title,paragraphs:[texte]}`. IDs requis : `connexion`, `fiche`, `actions`, `meneur`, `quitter`. Ajouter une section `modules` ou `reserves` quand le jeu le justifie. Décrire dans `actions` les commandes réellement disponibles, y compris si le joueur ne lance pas de dés.
- `manuals` : deux objets `{role,title,file,complete:true}`, rôles `game` et `common`. `file` désigne un fragment HTML relu, relatif au projet, avec titres à partir de h3, sans script/style/formulaire actif. Convertir les sources Markdown fidèlement et réécrire leurs chemins locaux ; ne pas passer les sources Markdown brutes pour du HTML. Les guides interactifs restent des ressources distinctes.
- `screenshots` : au moins deux objets `{file,alt,caption,demonstration:true,publicUseApproved:true}`. Reprendre les autorisations déjà données ; ce champ enregistre leur périmètre, il ne crée pas une nouvelle autorisation. PNG/JPEG/WebP copiés sans retouche, empreintes dans le manifeste. Choisir les vues fiche, préparation/résultat et modules selon les fonctions du jeu ; quatre vues sont attendues quand elles sont disponibles comme pour Star Trek.

Le générateur produit les sections, une galerie sur deux colonnes puis une sur mobile, et les deux manuels repliables. Les styles des menus sont limités à l’en-tête pour ne pas transformer un manuel en menu flottant. `integration.json` expose les sources et empreintes de la rubrique ainsi que `publicationReady` ; vérifier ce statut avant intégration.

Pour les lecteurs du site, expliquer le geste et son résultat, pas les détails de l’implémentation. Une grande capture TMR peut être proposée dans un bloc dépliable ; fournir une légende et un accès à sa taille complète. Ne pas téléverser de capture ou de livret non autorisé dans une médiathèque publique.
