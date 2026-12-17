---
title: "NOC-M3 — état et reprise Codex — 28/11/2026"
date: 2026-11-28
type: note-du-jour
jeux: ["NOC"]
modules: []
---
# NOC-M3 — état et reprise Codex — 28/11/2026

## Ce qui est livré

David : « commit et commence le module 3 », puis « continue ».

1. **M1/M2 commités dans `837710a5`**, `feat(noc): ajouter les modules Administration et Cabale`,
   106 fichiers. Les passages Traveller du registre et de la synthèse sont restés hors index.
   Aucun push demandé ou effectué. Le hook du dépôt a synchronisé les deux guides concernés.
2. **M3 Archives et cladogrammes livré à essayer.** Commit demandé ensuite par David :
   « commit et commence le module 4 » (28/11). Dossiers/pièces privés,
   versions figées révélées aux Héros choisis, images normalisées et transport privé existant,
   retrait ciblé et archivage conservant l’historique. Aucune jauge ou fiche modifiée.
3. Dessin : première proposition écartée ; David : « Préférer un document plus large avec le
   registre repliable », puis « Oui, retenir ce document large ». Le registre est fermé par
   défaut, document à environ 70 % sur grand écran, commandes à droite et mêmes SVG NOC.

Fichiers clés : `outils/noc/archives/` (moteur/règles, types, manifeste, essais, recette/captures,
livraison), `src/modules/modulesDuJeu/archivesNoc/` (pupitre, document, lecteur privé et éditeur),
`electron/modulesDuJeu/nocArchives.test.ts`, `src/modules/system/archive/nocArchivesDuBundle.test.ts`.
Registre/catalogue/vues natifs, manuel 53/54 NOC, deux captures, spécification, feuille de route
et synthèse actualisés ; registre § 292, ligne 228.

**450 essais distincts réussis** : 15 Node + 435 Vitest, aucun ignoré. Types, lint global zéro
erreur (162 avertissements hors M3), build poste/Electron ; seize captures Edge hors ligne à
1440/1180/768/360, fichier image réellement lu, aucun débordement ou erreur JS. Planche et
vue joueur 360 inspectées. [Rapport et empreintes](../../../output/modules-noc/archives/verification-livraison.json).
Les 30 empreintes source/appui comprennent deux dépendances communes inchangées (service/médias).

[Pilote NOC 2.3.0](../../../Export%20Dirvers/corriges/NOC-2.3.0.gmos-driver) : zéro constat, même pilote
`custom-1776715362245`, même fiche `tpl-1776715362665`, M1/M2 conservés. SHA-256 :
`02d1a7e82acca4744d9cf022b7b8af3d46c040d66d48d203e00a3316e4d4b716`.

**68 fichiers de livraison M3 recensés, artefacts compris.** L’inventaire nominatif
est dans [inventaire-fichiers.json](../../../output/modules-noc/archives/inventaire-fichiers.json).
Les autres modifications du dépôt, dont Traveller, exports et Pénombre, restent préservées.
Le commit Traveller **77a8d30a** de Claude suit ensuite 837710a5 ; ses trois changements ont été
contrôlés : uniquement Traveller. Les ajouts M3 restent dans la copie de travail et les trente
empreintes de livraison NOC restent conformes.

## Premier geste concret de reprise

Relancer GM-OS avec ce code, réimporter le pilote **2.3.0 avec Remplacer**, puis suivre
[la recette réelle](../../../output/modules-noc/archives/LIRE-MOI.md) sur une campagne de test.
Créer dossier/pièce, joindre une image, révéler à Ilya seulement ; corriger la pièce en privé,
vérifier que sa copie reçue ne change pas, révéler la nouvelle version puis retirer l’ancienne.
Tester archivage/réouverture, redémarrage et export/import `.gmos`, avec le vrai Hub et les tablettes.

**Restant :** import Electron, vraie sauvegarde/redémarrage/export/import, vrai réseau Hub et
essai de David. Les tests du service/restauration sont en mémoire ; l’extraction d’archive est
native, le pont de transport du bundle simulé. Le cache média est testé dans un dossier temporaire.
Les médias passent par `ServiceDesModules.mediaPour` et `SyncServer.traiterMediaPrive`, pas
par une nouvelle route ou la médiathèque commune. Aucun service/app n’a été lancé et aucune
donnée du profil personnel ou des sauvegardes de David consultée.

Si David ouvre l’application pour sa recette, la confirmation précédente « fermé » expire :
poser à nouveau la question avant une prochaine modification de `src/` ou `electron/`.

## Pièges à ne pas repayer

- Livre lu directement : base français p. 118, 161–162, 164, 214 ; PDF = imprimée + 2.
  Ces descriptions ne donnent pas de règle chiffrée universelle d’exposition : pas de minuterie,
  test de décodage ou Trauma inventés. Le corpus `les-cladogrammes.md` reste `relu: false`.
- Une révélation est une **copie figée**. Ne pas projeter la pièce courante via une référence
  vivante : une correction privée deviendrait une fuite vers les destinataires précédents.
- Les images sont immuables et normalisées ; seuls leurs identifiants sont recopiés dans les
  transmissions. Même contenu attaché sous un autre nom ne multiplie pas les octets. Le nom
  original peut être privé : le joueur reçoit le titre public comme libellé d’image.
- Un retrait bloque les nouvelles vues/requêtes ; il n’efface pas un document déjà conservé
  par un joueur. Un visuel partagé ailleurs peut rester autorisé. Rouvrir un dossier ne réactive
  pas ses anciennes transmissions.
- Annuler/invalider les lectures FileReader et fetch, ignorer les réponses tardives et libérer
  les URL blob. Un nouveau jeton/port/base ne réutilise pas le blob de la session précédente.
- Les champs textarea ont un libellé explicite : Playwright peut sinon inclure leur contenu
  initial dans le nom accessible. Testing Library `getByRole` n’accepte pas l’option `exact`
  de Playwright ; ses noms texte sont déjà exacts par défaut. Attendre l’erreur HTTP, pas le
  premier `role=status` de chargement, dans l’essai asynchrone.
- Les captures sont des composants/moteur réels sur fichier local, pas un essai Electron.
  L’image est un ornement du thème marqué pièce de recette, pas une figure officielle du livre.
- Le commit a nécessité une indexation partielle des documents partagés. Le script temporaire
  `tmp/noc-commit/preparer.mjs` visait le HEAD antérieur à M1/M2 : **ne pas le réexécuter tel quel**
  pour M3. Relire le diff et exclure encore les passages Traveller lors d’un prochain commit.
