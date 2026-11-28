# NOC 2.2.0 — Sources et factions de la Cabale

Module 2 livré le 28/11/2026, **essai dans GM-OS par David restant**. Le Bureau de
l’Administration est conservé. Aucun commit demandé ou effectué.

1. Relancer GM-OS avec le code de cette livraison, puis réimporter
   [NOC-2.2.0.gmos-driver](../../../Export%20Dirvers/corriges/NOC-2.2.0.gmos-driver) avec **Remplacer**.
   Même pilote `custom-1776715362245`, même fiche `tpl-1776715362665`.
2. Dans une campagne de recette, ouvrir la fiche de Cabale existante puis **Sources et factions
   de la Cabale**. Le module lit ses Atouts, ses Contacts/Faveurs et la Menace du bandeau.
3. Pour une Source déjà représentée sur la fiche, cocher **Gain déjà compris dans la fiche**.
   Préparer, relire l’aperçu, confirmer au poste MJ.

## Recette à faire dans GM-OS

- [ ] Cube à Menace 2 : l’utilisation fait Administration 1 → 4, sans ajouter de nouveau gain
  de Fichier. Fermer/rouvrir et vérifier la conservation.
- [ ] Imprimerie à Dragomir 5 : Exclusion, −1 Fausses identités seulement. Revenir à 4 : +1,
  autres gains préservés, supports déjà dépensés non rechargés.
- [ ] Petite Faveur : affecter un Contact à une faction sous 5 ; dépenser 1, vérifier −2 Traque
  pour la Cabale et les Héros, avec plancher permanent.
- [ ] Grande Faveur : deux Contacts de la même faction, 3 points cumulés ; choisir celui qui est
  perdu. Vérifier −1 Séquelle pour Cabale/membres ; Nouveau scénario ne recrée pas ce Contact.
- [ ] Pendant un aperçu, changer un Atout ou la Menace : la confirmation doit être refusée.
  Annuler sans reçu, préparer de nouveau. Après une interruption avec reçu, reprendre sans
  second débit. Le bouton d’annulation ne rembourse pas une action déjà payée.
- [ ] Redémarrer, exporter puis réimporter une campagne `.gmos` : retrouver Sources, pistes,
  affectations, Contacts perdus, reçus et éventuelle intention. Les accès joueurs restent fermés.
- [ ] Ouvrir le module sur le vrai Hub d’Ilya puis Mara : voir les Sources/factions partagées,
  pistes collectives et personnelles du seul lecteur ; pas de notes privées ni de pistes de l’autre.
- [ ] Tablette de la Loi : préparation possible, confirmation de fiche réservée au poste MJ.
- [ ] Retrouver le Bureau et délivrer un document à un bénéficiaire : M1 toujours présent.

## Vérifications de cette livraison

Règles pures, service en mémoire, reprise du raccord, protection des reçus, native slice de
campagne et vrais composants contrôlés. Rapports JSON et journaux dans ce dossier ; captures
hors ligne à 1440/1180/768/360 px, sans débordement et sans erreur JS. Les essais d’archives
utilisent un pont simulé : ils ne constituent pas un essai d’import dans Electron.

[Aperçu interactif hors ligne](apercu-hors-ligne.html) avec données fictives ; aucune liaison à
la campagne de David. [Manuel](../../../documentation/User%20Guides/54-Jeu-NOC.md).

SHA-256 du pilote : `ab2bca72a27fa6111ffa3ab1d0cdef3a2efd5571d2b6766f423465fc8945c6bc`.
Le contrôle du pilote ne relève aucun constat ; fiche, identifiants et contenu antérieur
inchangés hors version et ajout de la référence M2.
