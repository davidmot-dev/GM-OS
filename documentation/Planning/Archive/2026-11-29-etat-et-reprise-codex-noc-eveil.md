---
title: "NOC-M4 — état et reprise Codex — 29/11/2026"
date: 2026-11-29
type: note-du-jour
jeux: ["NOC"]
modules: []
---
# NOC-M4 — état et reprise Codex — 29/11/2026

## Produit

David : « commit et commence le module 4 ». **M3 commité dans `125421ef`**, 65 fichiers,
sur `production`, sans push. Le hook a synchronisé les deux guides. Modifications étrangères
(exports, Pénombre, Traveller, campagnes/vidéos et guide Forge) préservées.

**M4 Éveil et Transcendance livré à essayer.** David demande ensuite son commit : « commit »
(29/11). Dossiers et jalons individuels
privés, illumination historique attestée, copies révélées figées, référence des 28 Talents 6–7,
Merveilles/Prodiges/fonctions à 2 Progression, reçus durables et réalisation explicite à l’intermède.
David choisit le débit relié à la fiche et la même condition d’accès pour ajouter une fonction ;
la disposition concrète à trois onglets/document large et registre repliable est retenue avant UI.

[Spécification](../2026-11-28-noc-eveil-et-transcendance.md), registre § 293/ligne 229.
Sources/moteur/recette : `outils/noc/eveil/` ; composants/raccord :
`src/modules/modulesDuJeu/eveilNoc/` ; reçu : `src/modules/session/logic/recusEveilNoc.ts`.
Registre natif/catalogue/vues, gardes de reçus et schéma, correspondance NOC, manuel 53/54,
deux captures et synthèse actualisés. [Inventaire nominatif](../../../output/modules-noc/eveil/inventaire-fichiers.json)
des **74 fichiers M4 recensés à la livraison**, artefacts compris ; dépendance commune service.ts inchangée exclue.

**709 essais distincts réussis** : 17 Node + 692 Vitest, aucun ignoré. Types, lint global
zéro erreur (162 avertissements hors M4), build poste/Electron ; seize captures des composants
réels en Edge hors ligne, quatre largeurs, pas de débordement/erreur JS, actions 44 px.
Le banc exécute les vraies règles et le raccord sur une fiche et une persistance fictives.
[Rapport, empreintes et limites](../../../output/modules-noc/eveil/verification-livraison.json).

[NOC 2.4.0 à réimporter](../../../Export%20Dirvers/corriges/NOC-2.4.0.gmos-driver), zéro constat,
pilote `custom-1776715362245` et fiche `tpl-1776715362665` conservés ; M1/M2/M3 maintenus.
Ajout du seul champ natif `progression`, vide par défaut, et correspondance `progression.points`.
SHA-256 : `7b8d78bd96a65413248f8725b03df5c863323ee340ec190f2637319b7e1e8c7b`.

## Premier geste de reprise

Ouvrir GM-OS avec ce code, réimporter **2.4.0 avec Remplacer**, puis **ouvrir la fiche du jeu
du Héros pour reprendre son solde de Progression**. Vérifier le solde avant toute dépense ;
suivre [la recette réelle](../../../output/modules-noc/eveil/LIRE-MOI.md) dans une campagne de test.
Éprouver illumination, projet 4 → 2, réalisation différée et révélation ciblée ; puis reprise
sur panne, redémarrage et export/import `.gmos` avec le vrai Hub et les tablettes.

**Non exécuté :** import Electron, vraie base persistée et redémarrage, export/import par
l’interface, vrai réseau Hub/tablettes. L’hôte est testé en mémoire ; l’extraction/clonage
utilise les fonctions natives ; le pont de persistance du raccord est simulé dans les tests.
Aucun service ou GM-OS lancé, aucune installation, aucun profil ou sauvegarde personnel consulté.

Si David ouvre GM-OS pour l’essai, l’ancienne réponse « fermé » expire : poser la question
à nouveau avant une prochaine modification de src/electron. Sans nouvel essai signalé, la
confirmation reste valable selon le skill. Aucune nouvelle commande git d’écriture sans demande.

## Pièges à conserver

- Livre lu sur le PDF OneDrive existant, sans copie : p. 200–209/262–263, PDF = imprimée + 2 ;
  tables/créations p. 205–207 inspectées en image. Corpus Transcendance laissé `relu: false` :
  il mélange des affirmations de Synchrones/fatigue/dommages non toutes relues dans ce lot.
- Illumination historique ≠ réserve actuelle ≠ Éveil conscient. Le paiement d’une création
  ne déclare pas un Passage et n’applique pas le plafond final de 2 Progression des Passages.
- Projet payé ≠ objet réalisé. Fonction payée ≠ fonction réalisée ; copie révélée ≠ objet vivant.
  Retirer un document n’efface pas une copie déjà conservée par un joueur.
- Le module ne décide pas l’équivalence narrative des Objets/Agréments ; la Loi la vérifie.
  Les fonctions fixes sont dédupliquées même sous un autre libellé. Une attestation est manuelle,
  immutable et à usage unique ; ce n’est pas un journal de dés certifié.
- Réserve native seulement : aucune progression dupliquée dans l’état du module. Lire les
  valeurs fraîches, montant natif fixe 2, fiche+reçu, relecture durable, acquittement.
  Reprise avec reçu ne redébite pas ; annulation avec reçu termine une dépense déjà faite.
- Une ancienne réserve absente bloque le débit ; valeur vide non poussée sur un solde HTML
  existant. Ouvrir/rapprocher la fiche et contrôler le solde, ne jamais inventer zéro.
- Les reçus M4 survivent aux anciens brouillons via le chemin commun d’actualisation du PJ.
  La clé de reçus **M2** `__nocRecusSources1`, oubliée du schéma commun, a aussi été déclarée.
- `migrerEtat` interrompt une intention non terminée, sans effacer la preuve ; le clonage
  réécrit les identifiants y compris dans les empreintes et retrouve le reçu correspondant.
- `npx.cmd` sous PowerShell ; Vitest quatre workers ; `npx.cmd tsc -b`. Le banc TSX exporte son
  composant pour le lint Fast Refresh. La clé HTML manquante est représentée par `''`, pas undefined.
- Ne pas réexécuter le vieux script `tmp/noc-commit/preparer.mjs` : il visait le HEAD antérieur
  à M1/M2. Relire l’index et les fichiers étrangers avant un éventuel commit M4 demandé ensuite.
