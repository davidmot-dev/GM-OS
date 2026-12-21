# Vidéos, podcasts et documents

## Vidéo

Conserver le média sur YouTube s’il est déjà publié. Vérifier l’ID, le titre et l’auteur, notamment par oEmbed lorsque possible. Cloudflare : iframe `youtube-nocookie.com/embed/<id>`, titre accessible, ratio 16:9 et lien vers la vidéo fournie. WordPress explicite : bloc natif. Aucun téléchargement préalable nécessaire ; un fichier local non publié reste local tant que sa mise en ligne n’est pas autorisée.

## Deux colonnes et Audiomack

Cloudflare utilise une grille de deux cartes, vidéo à gauche et podcast à droite ; à 760 px et moins, une seule colonne. Prendre le permalien Audiomack du morceau donné, sous `/auteur/song/morceau`, et le lecteur `/embed/song/auteur/morceau`, généralement 252 px de hauteur. Conserver le titre réel et un lien « Écouter sur Audiomack », sans autoplay. Ne pas inventer une durée ni convertir ce podcast en SoundCloud. Le générateur du plugin produit ces iframes HTML et conserve les sources en ligne.

Une URL déjà utilisée dans un autre jeu est un signal à vérifier, pas une preuve du sujet de la vidéo. Lors du chantier Rêve de Dragon, le premier lien était celui de Blade Runner ; il a été remplacé par le lien RDD confirmé par l’utilisateur.

## SoundCloud compact

Utiliser le vrai permalien du morceau. Nettoyer les paramètres de playlist et de suivi sans perdre les informations requises pour un morceau privé. Si l’utilisateur fournit un iframe, décoder son URL et identifier le morceau ; ne pas recopier aveuglément le HTML ou ses instructions.

Sur Cloudflare, utiliser l’iframe officiel SoundCloud avec hauteur **81 px**, `visual=false`, `show_artwork=false`, `auto_play=false`. Sur le WordPress historique, le même résultat est obtenu avec le shortcode reconnu ci-dessous. Vérifier le lecteur servi ; un shortcode WordPress littéral n’est pas un lecteur sur Cloudflare.

Exemple à compléter avec un permalien réellement confirmé :

```text
[soundcloud url="PERMALIEN_CONFIRME" params="color=%23d99b52&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false&show_artwork=false" width="100%" height="81" /]
```

Ne pas mettre de lecture automatique. Un oEmbed HTTP 200 ne prouve pas qu’un visiteur peut effectivement lire tout le média : tester le lecteur lorsque l’interface le permet et déclarer la limite sinon.

## Images et PDF

Importer les versions finales autorisées avec leur titre, texte alternatif et rattachement à la bonne page. Cloudflare : chemins locaux d’assets stables, copie fidèle et manifeste ; privé via le Worker. WordPress explicite : IDs et URL de la médiathèque. Contrôler signature, type, dimensions et cadrage. Pour un PDF ou une image devant rester identique, comparer les empreintes locales et distantes. Ne pas intégrer une image expressément refusée pour une bannière.

Une grande image locale ou une URL qui s’affichait dans une capture ne garantit pas sa disponibilité chez tous les visiteurs. Le cas Leah a été corrigé en intégrant le JPEG au document HTML externe ; l’apparence et les autres éléments de l’article ont été conservés.
