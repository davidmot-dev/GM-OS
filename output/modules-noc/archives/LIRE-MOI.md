# NOC 2.3.0 — Archives et cladogrammes

M3 livré le 28/11/2026, **à essayer dans GM-OS par David**. M1/M2 sont conservés ; leur commit
est **837710a5**. Le travail M3 est distinct et non commité.

1. Relancer GM-OS avec le code de cette livraison, puis réimporter
   [NOC-2.3.0.gmos-driver](../../../Export%20Dirvers/corriges/NOC-2.3.0.gmos-driver) avec **Remplacer**.
   Même pilote `custom-1776715362245` et même fiche `tpl-1776715362665`.
2. Ouvrir **Archives et cladogrammes**. **Nouveau dossier**, puis **Nouvelle pièce**. Texte,
   référence, légende, image facultative et notes privées ; enregistrer en privé.
3. Relire la version enregistrée dans le document large, choisir les destinataires réels, puis
   **Révéler la version enregistrée**. Les accès au module s’ouvrent avec les commandes habituelles.

## Recette dans l’application

- [ ] Créer un dossier et une pièce, joindre un PNG/JPEG/WebP local ; vérifier le registre fermé
  par défaut, son ouverture/fermeture et la lecture sur grand écran et téléphone.
- [ ] Enregistrer une pièce sans la révéler : aucun titre, texte, note ou média chez les joueurs.
- [ ] Révéler v1 à Ilya uniquement : Mara ne voit pas la pièce et ne peut pas charger son image.
- [ ] Corriger texte, note et image dans v2 : Ilya garde v1 tant que v2 ne lui est pas révélée.
  Révéler v2 : les deux versions restent distinctes jusqu’au retrait choisi par la Loi.
- [ ] Retirer v2 à Ilya : v1 reste disponible si son accès est toujours actif. Retirer v1 aussi :
  aucune pièce ni nouvelle lecture d’image autorisée, sauf si cette image figure dans une autre
  pièce encore autorisée. Une image déjà enregistrée par le joueur ne peut être effacée.
- [ ] Archiver un dossier : tous ses accès sont retirés, historique et pièces conservés.
  Rouvrir en privé : aucune republication automatique.
- [ ] Modifier depuis deux vues MJ : une saisie devenue ancienne doit être refusée, sans perte
  des données déjà enregistrées. Une erreur conserve la saisie privée en cours.
- [ ] Pendant la lecture d’un fichier, changer de pièce ou fermer le module : aucun résultat
  tardif ne doit remplacer l’image d’une autre pièce.
- [ ] Redémarrer GM-OS, exporter puis importer la campagne `.gmos` : dossiers, versions, images,
  notes et retraits conservés ; accès joueurs fermés jusqu’à leur réouverture.
- [ ] Vérifier le vrai Hub, Ilya puis Mara, et la tablette de la Loi. Le lecteur privé doit
  afficher le texte même si une image est indisponible.
- [ ] Vérifier que le Bureau M1 et Sources/factions M2 restent présents et utilisables.

## Preuves automatiques

**450 essais réussis** : 15 Node du moteur et 435 Vitest couvrant modules/hôte, médias privés,
composants, extraction native des données d’archive, références de modules et manuel. Aucune
campagne personnelle n’est lue. La persistance du service et le pont d’archives sont simulés.

Seize captures hors ligne aux largeurs 1440/1180/768/360 : document, registre ouvert, édition
et lecture joueur ; image de recette 1800 × 1000, fichier local réellement lu, secret de correction
absent chez Ilya, Mara sans document, retour à v1 après retrait de v2. Aucun débordement ni
erreur JS. [Aperçu interactif local](apercu-hors-ligne.html), avec données fictives seulement.

**Non exécutés :** import Electron, vraie sauvegarde et redémarrage, export/import réel `.gmos`,
réseau du Hub et appareils physiques. Cette recette reste à faire par David.

SHA-256 du pilote : `02d1a7e82acca4744d9cf022b7b8af3d46c040d66d48d203e00a3316e4d4b716`.
Zéro constat au contrôle, fiche/identifiants et contenu antérieur conservés hors version et ajout M3.
[Manuel NOC](../../../documentation/User%20Guides/54-Jeu-NOC.md).
