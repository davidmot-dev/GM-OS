# Retours de David — contrat de livraison

Ces règles viennent des corrections de Star Trek : page Tablette Player trop sommaire, carte différente des autres univers, puis espacements encore trop serrés. Les appliquer aux prochains jeux et aux corrections.

## Une carte du portail appartient au portail

Choisir une carte existante comme référence avant d’intégrer un univers. Cloner sa structure réelle, ses classes et ses règles de mise en page ; changer l’image, les textes, les destinations et la palette. Ne pas construire une carte indépendante à partir de liens et de couleurs.

Conserver aussi les classes générées qui portent le layout. Dans la migration WordPress, les classes `k…` définissent notamment `margin-block-start` ; les supprimer après clonage annule les espacements. Une structure imbriquée supplémentaire modifie également les sélecteurs `>*+*`. Un nom de classe n’est pas un identifiant HTML à rendre unique.

Comparer image/corps, surtitre/titre, titre/description, description/boutons, paddings, écart des boutons, hauteur d’image, largeur et bords. Référence corrigée Symbaroum/Star Trek : image 260 px, padding 24 px, marges de 24 px entre blocs, boutons espacés de 14 px. Ces valeurs décrivent cette référence ; relire le modèle actuel avant de les réutiliser ailleurs. Les textes de longueurs différentes peuvent donner des positions finales différentes malgré des marges identiques.

Conserver l’identité de chaque jeu dans ses pages, avec la géométrie commune : largeur utile 1120 px, bandeau cohérent, navigation du jeu avant le H1. Vidéo et podcast restent sur deux colonnes puis une sur mobile. Le menu global extensible par familles et les routes existantes sont conservés.

## Une page Tablette Player doit enseigner le parcours

Quelques étapes et un lien vers les règles ne suffisent pas. Fournir connexion au bon réseau/QR code, choix du personnage, fiche, préparation et suites des actions ou jets réellement disponibles, réserves, modules du jeu autorisés, ce que garde le meneur et sortie de séance. Ne pas imposer des jets ou des modules absents du pilote.

Intégrer le manuel du jeu et les gestes communs, éventuellement repliables, avec des captures réelles de démonstration propres au jeu, légendées et ouvrables en grand. Star Trek utilise quatre vues : synthèse, Ma fiche, test préparé, résultat. Pour un autre jeu, choisir les vues utiles disponibles ; ne pas inventer une capture ou remplacer une interface par une maquette. Rechercher les images existantes avant d’en annoncer l’absence.

Le générateur Cloudflare refuse par défaut `player.enabled:true` sans sections, deux manuels complets et captures documentées. Le [contrat des données](tablette-player.md#donnees-du-generateur-cloudflare) précise les champs. Un adaptateur local avancé peut préparer un squelette avec l’option API `allowIncompletePlayer:true` uniquement pour le remplacer par son contenu complet dans la même préparation ; son manifeste reste `publicationReady:false` et `player.status:incomplete` jusque-là. Ne jamais publier cet intermédiaire. Consigner les preuves de complétion après remplacement, puis vérifier le HTML final.

## Vérifier ce que l’on affirme

La présence des boutons, d’un H1 ou un HTTP 200 ne valide pas les espacements. Comparer les règles de cascade CSS avec la référence ; examiner le rendu à 1200 et 390 px lorsque le navigateur fonctionne. Une comparaison CSS hors ligne ne mesure pas les pixels du navigateur. Déclarer une indisponibilité de l’outil et poursuivre les contrôles possibles sans revendiquer une inspection visuelle.

Corriger le générateur et le registre d’intégration, reconstruire et comparer le manifeste précédent : conserver les autres pages, guides, captures et accès privés. Pour une correction de carte, vérifier que les différences publiques se limitent au portail et aux styles concernés. Prévisualiser, contrôler, publier dans le périmètre déjà autorisé, puis relire le déploiement et vérifier la production. Conserver les preuves et noter les retours nouveaux.
