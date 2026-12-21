# WordPress : construction et modification

1. Lire la page en contexte d’édition, son statut et son modèle ; conserver le contenu brut et une révision pertinente avant la modification.
2. Pour une section : appeler la liste des sections, relever index, type, `modified`, `content_hash` et `block_hash`, puis utiliser l’opération adaptée avec ces gardes. Après chaque écriture, relire les sections avant une autre écriture. Une section peut être un groupe contenant plusieurs blocs ; préserver tous ses éléments hors du changement demandé.
3. Une reformulation simple ne nécessite pas de refaire le thème. Ne modifier que le texte concerné et synchroniser le générateur local, afin qu’une reconstruction ne rétablisse pas l’ancien texte.
4. Pour une refonte complète autorisée, préparer les blocs natifs et le modèle avant la première écriture. Un modèle dédié à la page d’accueil évite de changer les autres pages générales. Créer le modèle puis affecter modèle et contenu en une seule mise à jour de la page, lorsque l’outil le permet.
5. Utiliser les presets du thème pour les polices et des styles de blocs supportés pour les couleurs et espacements. Synchroniser les attributs des blocs et le HTML sauvegardé. Éviter les scripts, les faux blocs personnalisés et une dépendance à du CSS payant.
6. En-tête : marque, menu global unique, couleurs lisibles, overlay mobile correspondant à l’univers. Contenu : H1 unique, H2 pour les sections, H3 pour les cartes, illustrations et boutons utiles. Pied : accès aux destinations réelles.
7. Ajuster largeur, marges et fond sur l’ensemble de la fenêtre. Une image d’univers peut utiliser une hauteur responsive pour garder sa composition sur téléphone. Préserver une présentation lisible pour un troisième ou un quatrième jeu.
8. Inspecter les avertissements de contenu supprimé. Relire le contenu et le modèle enregistrés. Une absence d’erreur API ne démontre ni la validité visuelle ni la lecture d’un média.
9. Conserver les statuts, parents, slugs et métadonnées hors du périmètre demandé. Ne pas renommer un site ni déplacer des pages sans raison liée à la demande.

## Présentation commune des univers

Depuis le 20 décembre 2026, Blade Runner et Rêve de Dragon suivent la géométrie des
univers récents : en-tête et contenu centrés sur 1 120 px, menu du jeu avant le titre,
introduction puis illustration d'accueil sur toute la largeur utile. Les fonds peuvent
occuper toute la fenêtre ; les illustrations d'accueil ne sont pas des bandeaux imposés
en pleine largeur par le modèle. Garder les couleurs, les polices et les contenus du jeu.
Éviter de doubler le H1 : dans ces deux univers, le titre est désormais dans la page,
pas dans le modèle.

## Menu global des Mondes de Karic

Depuis le 20 décembre 2026, David a validé le menu partagé **119** organisé ainsi :
**Accueil**, puis **Fantasy**, **Science-fiction**, **Mystères & horreur**, **Aventure**.
Chaque famille contient les liens directs vers les univers, classés alphabétiquement.
Les jeux hybrides ont une seule entrée dans la famille retenue par David.

Pour un nouvel univers, lire le menu actuel et ajouter son lien **dans sa famille** ;
ne pas allonger la barre par un nouveau lien de premier niveau et ne pas reconstruire
le menu depuis une sauvegarde ancienne. Conserver les liens et attributs existants.
Les modèles des univers continuent de référencer le menu partagé ; leur navigation
interne reste distincte. Contrôler les sous-menus sur ordinateur, au clavier et sur mobile.

Dans le dépôt GM-OS, les sources actives sont dans `output/sites/navigation/` :
`registre.json` conserve le classement et `construire.mjs` produit les blocs natifs.
Une destination inconnue demande un classement explicite avant génération.

## Partage et J’aime

Ne pas inventer une option ou une métadonnée si le connecteur n’expose pas ce réglage. Dans le chantier de référence, l’interface native de WordPress a permis de décocher les emplacements Articles et Pages dans les Options de partage ; les autres emplacements étaient déjà vides. Les réglages s’enregistraient automatiquement et indiquaient ensuite que les boutons de partage et J’aime n’étaient affichés nulle part. Ce comportement doit être relu dans l’interface actuelle.

Ne pas confondre l’affichage des boutons de partage avec les connexions Jetpack Social : ne pas déconnecter les comptes sociaux pour masquer les boutons. Les likes de commentaires sont un réglage séparé.

## Retour possible

Restaurer la sauvegarde exacte du contenu et l’ancien modèle, ou une révision dont le contenu brut a été vérifié. Réaffecter les pages avant de retirer un nouveau modèle sans fichier de thème. Ne pas supposer qu’une révision contient des blocs plutôt que du HTML rendu.
