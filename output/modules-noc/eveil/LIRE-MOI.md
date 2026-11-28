# NOC-M4 — Éveil et Transcendance — 29/11/2026

M3 commité dans `125421ef`. M4 est livré à essayer ; David demande son commit le 29/11.

## Réimporter

1. Utiliser le code de cette livraison, puis importer
   [NOC-2.4.0.gmos-driver](../../../Export%20Dirvers/corriges/NOC-2.4.0.gmos-driver) avec **Remplacer**.
   Identifiant `custom-1776715362245`, fiche `tpl-1776715362665` conservés ; M1/M2/M3 restent déclarés.
2. Ouvrir la **fiche du jeu** d’un Héros existant pour reprendre son solde de **Progression**.
   Vérifier le champ dans le formulaire ; le champ neuf reste vide avant reprise, sans imposer zéro.
   Renseigner Artisanat et Ingénierie. Si la fiche appartient encore à un ancien gabarit, effectuer
   la reprise explicite habituelle ; aucune suppression de données anciennes n’est demandée.
3. Ouvrir **Éveil et Transcendance**, choisir le Héros et enregistrer son dossier privé.
   Attester l’événement qui lui a déjà rapporté au moins un point de Progression par illumination.

## Recette dans une campagne de test

- Préparer un jalon public et une note privée. Enregistrer : le joueur ne reçoit rien.
  Transmettre : seul ce Héros reçoit une copie. Corriger le jalon en privé : sa copie reste figée.
  Retirer la transmission : elle disparaît de la nouvelle projection, l’historique demeure.
- Avec Artisanat permanent 6 et Progression 4, créer une Merveille, choisir un effet et le
  prochain intermède. **Relire la fiche** montre 4 → 2. Confirmer : vérifier 2 sur la fiche.
  Le projet est financé, pas réalisé. Marquer réalisé à l’intermède, puis transmettre au Héros.
- Avec un Talent inférieur à 6, vérifier le refus ; attester un résultat de Destin 6–7 et sa
  référence, puis utiliser cette attestation. Elle ne finance qu’une création ou fonction.
- Créer un Prodige ; après réalisation, financer une nouvelle fonction pour 2 Progression,
  avec la même condition d’accès. Elle reste à réaliser à l’intermède. Les copies anciennes
  ne reçoivent pas automatiquement la nouvelle fonction.
- Modifier la fiche entre lecture et confirmation : aucun débit, message explicite. Annuler
  si aucun reçu et relire. Après interruption, reprendre la confirmation ; si le reçu existe,
  aucune seconde dépense. L’annulation termine une dépense déjà prouvée, sans remboursement.
- Fermer GM-OS après une dépense, rouvrir, vérifier solde/projet/historique. Exporter `.gmos`,
  réimporter et cloner : vérifier reçus et identités. Les accès Hub restent à rouvrir explicitement.
- Sur les vraies tablettes, vérifier Ilya destinataire, autre Héros sans document, notes privées
  absentes et lecture seule. Sur la tablette MJ, les commandes de débit renvoient au poste MJ.

## Preuves et limites

[Rapport de livraison](verification-livraison.json), [essais Vitest](verification-vitest.json),
[moteur](verification-moteur.tap), [captures](verification-vues.json),
[contrôle du pilote](verification-pilote.json). Les captures et le banc HTML sont **hors ligne**,
avec vrais composants, moteur et raccord, mais fiche et persistance de recette en mémoire.

Les essais automatiques couvrent aussi le vrai service en mémoire, l’extraction native et le
clonage des archives, ainsi que les pannes/reprises. **Import Electron, vraie base persistée,
redémarrage, export/import par l’interface et réseau Hub physique non exécutés.**

Le module ne modifie pas automatiquement le jet, Fiel/Menace, Atouts, soins ou inventaire.
Les effets restent à appliquer par la Loi dans leurs outils. L’équivalence narrative de deux
Objets légendaires/Agréments reste à vérifier par la Loi. Retirer une transmission ne peut
effacer une copie que le joueur aurait déjà conservée.
