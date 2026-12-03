# Constats et limites — Symbaroum

Les 103 contrôles ciblés exécutés passent ; le contrôle natif du pilote ne renvoie aucun constat. Cela ne certifie pas l’absence de bugs ni une partie jouée. Le rapport distingue chaque niveau.

## Ce que le lot prépare sans automatiser

- Seuls les joueurs lancent. Les valeurs de PNJ sont fixes, moitié du maximum du dé. Après Les dégâts de la fiche du PJ, reporter les pertes du PNJ au suivi de combat ; le lot ne promet pas une application automatique à la cible.
- Le nom d’un Talent ou pouvoir ne déclenche pas son effet. Substitutions d’attribut, traditions, coûts particuliers, contraintes d’équipement et effets d’artéfact restent à arbitrer livre ouvert. Le Nœud de Sève est de fiction, sans pouvoir ni prix nouveau imposé.
- Le choix après un coup douloureux appartient au joueur : cible à terre ou Attaque gratuite. Les petits coups ne se cumulent pas pour atteindre la douleur en un seul coup.
- Poison/acide : durée, retrait, antidote à la table. Dégâts alternatifs sur Attribut : report manuel, pas une perte d’Endurance.
- Une seule cause d’Avantage dans l’outil, réarmement des seuils après redescente : conventions GM-OS explicites, pas des règles supplémentaires du livre.
- Fin de scène est un geste collectif ; aucune fin de scène n’est déduite du déplacement. Options choisies par campagne, toutes désactivées dans l’état initial.

## Restaurer un essai

Les valeurs scalaires se rétablissent dans le formulaire ou les cartes. Retirer uniquement les Stigmates d’essai avec leurs commandes, soigner/terminer l’agonie selon le cas, et corriger une mort de recette avec Annuler la mort si elle a été notée. Le compteur interne de jours et l’historique des gestes reçus n’ont pas de reset local générique promis. Les cas de jour se répètent à partir du jour courant J vers J+1 ; ne pas chercher à recoller le JSON interne. Voir ETATS-DE-REFERENCE.md.

La restauration automatisée vérifiée porte sur la seule bourse de JET via updateCharacter puis sérialisation, avec note et héroïne témoins. Elle ne démontre pas la remise à zéro complète des compteurs internes ni le rechargement Electron.

## Non exécuté

Import par la fenêtre Electron, sauvegarde/rechargement réel, fiche HTML dans Electron, Hub 360/768/1180, réception réseau des jets, appareils physiques, IA/TTS et partie humaine. Caviardage pur exécuté sur marqueurs fictifs MJ et indices cachés ; pas un audit global de confidentialité ou du transport. Aucun service GM-OS lancé pour ce lot.

Les héros ont des attributs dont le contrôle partiel de création passe, mais ne sont pas certifiés créations novices complètes. Profils de PNJ et protection RECETTE choisis pour les essais, pas adversaires officiels équilibrés. Aucun module externe Symbaroum ajouté.

Archive : 01-Symbaroum-Les-Cairns-de-Seve.gmos
SHA-256 : 26d5c761a65cb357a4cc1882f75cd50ad2b0f0e312c622e197417bb35cf7a53a
