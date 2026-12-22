# Vérification et entretien

## Structure et contenu

- [Contrat des retours de David](retours-et-qualite.md) : carte clonée du modèle réel, classes de layout conservées, marges et boutons comparés ; page tablette complète avec manuel du jeu, gestes communs et captures de démonstration. Pas de statut de livraison complète sur la seule présence des liens.
- Manifeste Cloudflare : `publicationReady:true`, aucune rubrique `incomplete`. Comparer les sources du contenu tablette aux vues réellement disponibles du pilote.
- Site et audience attendus, pages/parents/modèles cohérents, sauvegarde présente.
- Un H1, niveaux de titres cohérents, textes français, aucun nom de campagne inventé.
- Menu global et menu du jeu vers des destinations réelles ; aucun lien vers une rubrique vide par défaut.
- Images présentes, textes alternatifs, sources stables et résolution adaptée ; bon visuel dans le bon univers.
- Lecteurs YouTube et Audiomack/SoundCloud correspondant au jeu ; deux colonnes responsives, podcast sans lecture automatique, SoundCloud compact.
- Liens PDF et guides accessibles ; documents inchangés si cette fidélité est requise.
- Si demandé : partage et J’aime réellement absents de la page publique.

## Technique et visuel

Cloudflare : manifeste des fichiers publics conforme, nouveaux univers persistants après reconstruction, portail et menu central actualisés sans perte des autres jeux. Aperçu puis production ; conserver modules, bindings et règles du Worker privé. Vérifier chaque groupe de partie et ses images, l’absence de cache et l’inaccessibilité des sources. Un champ de mot de passe dans le navigateur ne suffit pas. Sur un nouveau domaine, contrôler résolution et certificat avant les connexions privées ; conserver l’ancienne adresse tant que l’activation n’est pas vérifiée. [Détail](cloudflare.md).

Relire les blocs après sauvegarde et leurs avertissements. Vérifier les réponses HTTP et types de médias. Examiner les captures à 1200 px et 390 px : débordement, contraste, fond blanc parasite, image coupée, menu et boutons. Tester les interactions du guide lorsque possible.

Une capture annoncée prête peut encore être celle du cache. En cas de différence observée, demander une capture actualisée ou une URL de contrôle distincte, puis vérifier aussi l’adresse canonique. Ne pas multiplier les captures si les premiers contrôles sont concluants.

Les boutons internes de la visionneuse WordPress peuvent utiliser `href="#"` et être pilotés par JavaScript ; ne pas les confondre avec un accès aux règles ou à un univers. Un vrai lien `#univers` doit avoir sa cible. Une page privée ou Coming Soon ne devient pas publique parce qu’une capture a été produite.

Le script `verifier-liens.mjs` contrôle uniquement des réponses HTTP et types déclarés. Il ne valide pas les polices, l’affichage, la lecture audio/vidéo ou le fonctionnement des scripts. Si le navigateur est indisponible, déclarer cette limite et poursuivre les contrôles possibles ; ne pas improviser un autre chemin d’automatisation.

## Livraison

Conserver un état court : pages et sites modifiés, IDs, URL publiques, média choisi, statut, sauvegarde, contrôles et limites. Mettre à jour le générateur local avec le site afin d’éviter la réapparition d’un ancien titre ou visuel. Pour ajouter un jeu, conserver les identités existantes et élargir le portail ; « Des portes vers l’imaginaire » reste valable.
