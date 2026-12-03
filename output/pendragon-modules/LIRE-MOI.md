# Pendragon — PDR-M1 à M3, livraison du 03/12/2026

Pilote à réimporter avec **Remplacer** : [Pendragon-2.3.0.gmos-driver](../../Export%20Dirvers/corriges/Pendragon-2.3.0.gmos-driver).
Identifiants conservés, fiche identique (452 champs) ; la 2.2.0 n’a pas été modifiée.

Ouvrir **Cockpit › Modules du jeu** puis chacun des trois pupitres. Le code de GM-OS doit être
celui de cette livraison : le pilote déclare les modules, leur code est dans l’application.

- **Phase d’hiver** : ouvrir une année, préparer les choix du chevalier, parcourir les onze étapes,
  examiner les résultats et le bilan, puis appliquer au poste MJ. Les décisions narratives et
  exceptions sont consignées avec leur source ; l’écurie et la généalogie ne sont pas recréées.
- **Passions** : définir le jour fictionnel et confirmer le bilan pour activer le suivi sur la fiche.
  Éprouver invocation, décision sans invocation, Crise distincte, report d’une Mélancolie, durée
  et remède. Mettre un résultat de côté puis le reprendre doit conserver ses dés et ses conséquences.
- **Honneur et faveurs** : faveur acceptée, remboursement partiel, extinction ; faute secrète puis
  révélation ; serment ou accusation. Le joueur ne doit jamais recevoir le texte d’un fait secret.

## Contrôles effectués

Tests des moteurs, composants, hôte réel avec stockage fictif, garde du poste, reçu durable,
conflit de fiche, reprise, export/import de l’état privé et schéma du pilote ; types et compilation.
24 captures React/Edge hors ligne dans `recette/`, quatre largeurs et deux rôles, sans débordement,
boutons ≥44 px, sans requête réseau. Voir `verification-finale.json` et `recette/verification-visuelle.json`.

## À essayer dans GM-OS par David

1. Réimporter 2.3.0 avec Remplacer et ouvrir les trois pupitres dans une campagne d’essai.
2. Autoriser un seul personnage dans le Hub : vérifier son dossier, ses choix et l’absence de faits privés.
3. Confirmer un petit changement sur la fiche ; rouvrir le pupitre : aucun second gain.
4. Fermer puis relancer GM-OS : dossiers, résultats et intentions doivent rester ; les accès sont à rouvrir.
5. Exporter/importer une campagne d’essai `.gmos` par l’interface et vérifier les trois registres.

Le profil de David n’a pas été ouvert pour cette recette. Aucun service réseau n’a été lancé,
aucun paquet installé, aucun commit effectué. Les captures hors ligne ne valent pas essai Electron/Hub.
