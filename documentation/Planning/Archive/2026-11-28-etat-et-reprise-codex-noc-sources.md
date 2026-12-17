---
title: "NOC-M2 — état et reprise Codex — 28/11/2026"
date: 2026-11-28
type: note-du-jour
jeux: ["NOC"]
modules: []
---
# NOC-M2 — état et reprise Codex — 28/11/2026

## Ce qui est livré

David : « ok commence le module 2 ». GM-OS fermé confirmé pour M2. Arbitrage reçu :
« Oui, cumul dans la même faction et Contact perdu choisi ». Dessin M2 choisi ensuite :
« Oui, retenir cette disposition » (Sources / factions et Traques / Contacts et aperçu).

**Sources et factions de la Cabale** livré, **essai David dans GM-OS attendu**. Moteur pur,
quatre exemples sourcés et Sources libres, Marqué/Exclusion, pistes Cabale/membres, Faveurs
natives cumulées, perte durable et remplacement explicite du Contact. Confirmations par
intention persistée, fiche/reçu, relecture durable puis acquittement. Notes privées et pistes
des autres Héros retirées du JSON joueur. Mêmes couleurs et SVG NOC que M1.

- [Spécification et preuves](../2026-11-28-noc-sources-et-factions.md), registre § 291, ligne 227.
- Code : `outils/noc/sources/`, `src/modules/modulesDuJeu/sourcesNoc/`,
  `electron/modulesDuJeu/nocSources.test.ts`, registre/catalogue/vues des modules.
- Raccord commun : `recusDesSourcesNoc.ts` et son essai, `groupeDeLaCampagne.ts`,
  `campaignSlice.ts`, `faveursDeCabale.ts`, `FaveursDeLaCabale.tsx`, `reservesDuGroupe.ts` et essai.
- Manuel 53/54 NOC, deux captures, spécification M2 et feuille de route M1/M2, registre et
  synthèse actualisés ; commentaire de reproduction hors ligne au e2e des captures des jeux.
- [Pilote 2.2.0](../../../Export%20Dirvers/corriges/NOC-2.2.0.gmos-driver) : M1 conservé, identifiants
  et fiche inchangés, zéro constat. SHA-256
  `ab2bca72a27fa6111ffa3ab1d0cdef3a2efd5571d2b6766f423465fc8945c6bc`.
- **462 essais distincts réussis** : 14 Node + 448 Vitest, aucun ignoré. Types, lint global sans
  erreur (162 avertissements hors M2) et dernières retouches ciblées ; build final poste/Electron.
  Douze captures à 1440/1180/768/360, Edge hors ligne, composants/règles/protocole réels,
  fiche et persistance fictives. Aucun débordement, erreur JS ou secret joueur.
- [Rapport de livraison](../../../output/modules-noc/sources/verification-livraison.json) :
  empreintes de 33 fichiers source/appui et des paquets construits. M1 conserve ses preuves
  historiques ; celles de M2 décrivent le nouvel état commun.

**Livraison initiale : 71 fichiers non commités, artefacts compris.** David demande ensuite le 28/11 : « commit et commence le module 3 ». M1/M2 sont regroupés dans le commit NOC demandé ; aucun push demandé. L’inventaire nominatif de la
livraison est dans [inventaire-fichiers.json](../../../output/modules-noc/sources/inventaire-fichiers.json),
artefacts compris. Les autres changements du dépôt (Traveller, exports, Pénombre, campagnes…)
sont préservés. Les changements NOC-M1 non commités précédents sont conservés aussi.

## Premier geste de reprise

Relancer GM-OS avec le code construit, réimporter le pilote **2.2.0 avec Remplacer**, puis suivre
[la recette](../../../output/modules-noc/sources/LIRE-MOI.md) sur une campagne de test. Vérifier Cube
et Menace, Exclusion de l’Imprimerie, petite/grande Faveur, Contact perdu après Nouveau scénario,
reprise d’une intention et séparation des vues Ilya/Mara. Vérifier ensuite redémarrage et
export/import `.gmos`. **Import Electron, vraie persistance IndexedDB, vrai Hub/tablettes et
essai David non exécutés** ; les tests d’archives utilisent un pont simulé. Le code du raccord
est `raccordNatifDesSourcesNoc.ts`, la vérification durable `confirmerEcritureDeSession`.

Pas de serveur, installation, lancement de l’application ou lecture du profil personnel pendant
la session. Si David ouvre GM-OS pour essayer, sa confirmation « fermé » expire : demander
à nouveau avant toute prochaine modification dans `src/`/`electron/`.

## Pièges à ne pas repayer

- Le supplément donne deux Faveurs par Contact et en demande trois pour la grande : arbitrage
  déjà reçu, **même faction seulement**, Contact perdu parmi les payeurs effectifs.
- *Diffractions* p. 128–135, PDF et imprimé identiques ici. Texte à couches doublées : dédupliquer
  texte et positions. Doga est Marqué Dragomir **sans** Exclusion explicite ; l’Imprimerie est
  Marqué Strigoï (135) et Exclusion Dragomir selon l’exemple 129. Ne pas uniformiser les deux.
- Les Sources s’acquièrent une fois ; leur utilisation ne crédite pas de nouveau l’Atout.
  L’adoption « gain déjà compris » sert aux Cabales existantes. Ne pas convertir tous les jets
  d’Atout en utilisation d’une Source implicite.
- Les pistes par faction ne sont pas la Traque globale du Héros. Conséquences de seuil et
  Revers particuliers restent à la Loi ; les *Lueurs obsidionales* complètes sont hors champ.
- Un reçu en mémoire ne prouve pas la persistance. Après échec disque, réécrire l’état absolu
  avec son reçu, relire puis acquitter ; **aucun second débit**. Annuler avec reçu ne rembourse pas.
- Les Contacts perdus proviennent des événements immuables du reçu ; Nouveau scénario ne les
  recrée pas. Les réserves de support gardent leur reste, borné à la capacité actuelle au jet.
- Les boutons de modification ouvrent leurs formulaires : éviter une modification d’état sans
  résultat visible. L’étiquette du choix de Contact perdu est explicite pour le navigateur.
- `npx.ps1` est bloqué par la stratégie PowerShell locale : `npx.cmd` fonctionne sans modifier
  cette stratégie. Pour garder un code de sortie fiable et des logs propres de construction,
  lancer les CLI Node via `spawnSync` : la redirection PowerShell des avertissements stderr avait
  produit un faux échec malgré une construction terminée. Les rapports finaux attestent les codes 0.
- La capture est un fichier local (`capturer.mjs`), aucun serveur. Les fonts de repli peuvent
  différer de l’application. Les nouveaux scripts/verrous ne touchent pas aux données de David.
