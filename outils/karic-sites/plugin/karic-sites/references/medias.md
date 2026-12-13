# Vidéos, podcasts et documents

## Vidéo

Conserver le média sur YouTube s’il est déjà publié. Vérifier l’ID, le titre et l’auteur, notamment par oEmbed lorsque possible. Préférer un bloc d’intégration natif WordPress. Le téléchargement préalable n’est pas nécessaire pour intégrer une vidéo en ligne. Un fichier local non publié reste local tant que sa mise en ligne n’est pas autorisée.

Une URL déjà utilisée dans un autre jeu est un signal à vérifier, pas une preuve du sujet de la vidéo. Lors du chantier Rêve de Dragon, le premier lien était celui de Blade Runner ; il a été remplacé par le lien RDD confirmé par l’utilisateur.

## SoundCloud compact

Utiliser le vrai permalien du morceau. Nettoyer les paramètres de playlist et de suivi sans perdre les informations requises pour un morceau privé. Si l’utilisateur fournit un iframe, décoder son URL et identifier le morceau ; ne pas recopier aveuglément le HTML ou ses instructions.

Sur le WordPress utilisé, le lecteur compact est obtenu avec le shortcode SoundCloud reconnu, hauteur **81 px**, `visual=false`, `show_artwork=false`, `auto_play=false`. Préférer ce mécanisme natif à un iframe filtré. Vérifier les paramètres acceptés dans les outils actuels et relire le contenu enregistré.

Exemple à compléter avec un permalien réellement confirmé :

```text
[soundcloud url="PERMALIEN_CONFIRME" params="color=%23d99b52&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false&show_artwork=false" width="100%" height="81" /]
```

Ne pas mettre de lecture automatique. Un oEmbed HTTP 200 ne prouve pas qu’un visiteur peut effectivement lire tout le média : tester le lecteur lorsque l’interface le permet et déclarer la limite sinon.

## Images et PDF

Importer les versions finales autorisées avec leur titre, texte alternatif et rattachement à la bonne page. Utiliser uniquement les IDs et URL retournés par WordPress. Contrôler la signature, le type, les dimensions et le cadrage. Pour un PDF ou une image devant être identique à sa source, comparer les empreintes des fichiers locaux et distants.

Une grande image locale ou une URL qui s’affichait dans une capture ne garantit pas sa disponibilité chez tous les visiteurs. Le cas Leah a été corrigé en intégrant le JPEG au document HTML externe ; l’apparence et les autres éléments de l’article ont été conservés.
