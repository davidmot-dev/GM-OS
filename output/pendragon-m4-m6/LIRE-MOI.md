# Pendragon · recette PDR-M4 à M6, 03/12/2026

Livraison : [Pendragon-2.4.0.gmos-driver](../../Export%20Dirvers/corriges/Pendragon-2.4.0.gmos-driver),
à réimporter avec **Remplacer**. Mêmes identifiants et 452 champs ; 2.3.0 conservée et M1–M3 inclus.
Le code des nouveaux modules doit être présent dans l’application ; le pilote en fournit les références.

## Vérifié automatiquement

- Moteurs : cinq chevaux natifs, soins uniques, filiation/dates, droits et secrets, Gloire parentale,
  tours de festin, joutes et résultats, bonus unique, récompenses et reprise sans second gain.
- Hôte réel sur stockage fictif : redémarrage, sauvegarde/export/import des modules, retrait d’accès,
  panne de stockage, conservation d’une version future, création acquittée.
- Raccord natif simulé : poste/campagne/pilote/propriétaire, conflits, reçu durable avant acquittement,
  création unique sous le bon joueur, prédécesseur intact, reprise après panne.
- Archive : schéma du pilote et catalogue, six modules disponibles ; seuls version et références
  changent, gabarit et ancien export identiques. Voir verification-pilote.json.
- React réel dans Edge hors ligne : 32 captures à 360/768/1180/1440, deux rôles, quatre ateliers,
  sans service réseau ni profil GM-OS. Voir recette/verification-visuelle.json.

Résultats exacts : verification-vitest.json, verification-build.json et verification-finale.json.
La compilation complète comprend `tsc -b` puis `vite build`. Aucune installation ni commande git d’écriture.

## Essai David restant

1. Réimporter avec Remplacer dans une campagne d’essai, ouvrir les six entrées du catalogue.
2. M4 : changer la monture du jour, appliquer une blessure puis une semaine ; comparer la fiche
   et Combat-OS pour chacun des chevaux. Vérifier deux gestes successifs et un changement concurrent.
3. M5 : inscrire parent/enfant et un événement privé, vérifier la tablette. Préparer un héritier
   avec les Gloires historiques ; confirmer, vérifier son joueur, le parent conservé et les champs
   à compléter. Fermer/réouvrir après création et confirmer l’absence de doublon.
4. M6 : jouer une épreuve abrégée, examiner séparément Gloire et pertes cumulées ; ne pas reporter
   les dégâts aussi dans Combat-OS si le bilan a déjà été appliqué. Jouer une joute aux points,
   relever les incidents et traiter chutes/blessures détaillées dans Combat-OS.
5. Festin : placer deux convives, tirer une carte d’hôte, résoudre les tours ; vérifier capacité,
   plafond ATT, bonus unique et Gloire finale. Essayer congé et vue joueur sans notes privées.
6. Sauvegarder, quitter et redémarrer, exporter puis réimporter le `.gmos` par l’interface ; vérifier
   lignées, rencontres, tours et reçus. Réaccorder les accès du Hub après reprise.

Ces essais d’interface, du véritable Hub physique et du profil utilisateur n’ont pas été réalisés
automatiquement. Après un essai de David, redemander si GM-OS tourne avant de réécrire src/electron.

## Décisions conservées

- L’héritier est une nouvelle fiche à compléter, jamais un clone des compétences du parent.
- Biens/domaines, armoiries et particularités demandent décision MJ ; Doué se relance.
- Le MJ saisit les adversaires adaptés ; table 3.14 limitée à l’Enfant-Roi. Trophées : objets, pas argent automatique.
- Les cartes de festin sont physiques, avec leurs tests résolus par le MJ. Aucun paquet complet n’est copié.
- L’exemple de Gloire p. 44 est contradictoire : formule retenue, 82 plutôt que 76 pour ATT 11, gain 8,
  trois tours et bonus 25. Siège et vêtements exclus du gain d’événements. Une tentative de céder sa place par festin.
- Les conséquences de joutes détaillées se traitent dans Combat-OS ; les cas laissés muets par la table
  restent explicitement à arbitrer. Les lances affûtées utilisent la charge de bataille.

Reproduire les captures :
`node --import ./outils/campagnes-de-recette/charger-typescript.mjs outils/pendragon/modules/recette-m456.mjs`,
puis `node outils/pendragon/modules/capturer-m456.mjs`.
