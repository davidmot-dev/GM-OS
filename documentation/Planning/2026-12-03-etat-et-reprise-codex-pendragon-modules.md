---
title: "Pendragon — état et reprise, 03/12/2026"
date: 2026-12-03
type: note-du-jour
jeux: ["Pendragon"]
modules: ["Modules-du-jeu"]
---
# Pendragon — état et reprise, 03/12/2026

## Suite — commit et push demandés

David : « commit et pousse ». Le commit réunit les six modules Pendragon et leur socle commun,
les trois livraisons corrigées utilisées par la recette, les captures du manuel et les documents
de ce chantier. Les changements NOC/Traveller des documents partagés sont sélectionnés hors index ;
les autres travaux restent dans la copie de travail. Le push exécute la validation complète du dépôt.
Les mentions « non commité » ci-dessous décrivent l’état avant cette demande. Les essais humains
restent attendus après le commit, selon les cahiers de recette.

Contrôle avant commit : dix erreurs de lint corrigées (utilitaires de formulaire extraits dans
`champsPendragon.ts` pour Fast Refresh, déclarations constantes dans les tests). Lint ciblé propre,
84 tests des composants/moteurs/raccord Pendragon repassés ; aucun changement de règle ou de dessin.
Premier pré-push : types et lint global passent (0 erreur), 11 819 tests passent ; seul le contrôle
de la date d’export dans l’en-tête du manuel échoue. La date de l’archive 2.4.0, 2026-12-03, est
maintenant explicitée dans l’en-tête ; nouveau pré-push complet requis avant envoi.

## Suite du 03/12 — PDR-M4 à M6

David : « fait les modules PDR-M4 à PDR-M6 ». Les trois entrées sont livrées en
[2.4.0 à réimporter avec Remplacer](../../Export%20Dirvers/corriges/Pendragon-2.4.0.gmos-driver),
avec les trois précédentes, mêmes identifiants et 452 champs, 2.3.0 inchangée. Écurie sur les champs
natifs ; lignée/liens/dates et nouvelle fiche d’héritier reçue ; tournois abrégés, joutes et festins.
Livraison non commitée. Registre § 311, [plan](2026-12-03-modules-pendragon-m4-m6.md), manuel 53/54,
synthèse et livres actualisés. 558 tests/61 fichiers, types et build (code 0), 32 captures hors ligne.
Preuves : `output/pendragon-m4-m6/verification-finale.json` et fichiers référencés.

**Reprendre :** [LIRE-MOI M4–M6](../../output/pendragon-m4-m6/LIRE-MOI.md) ; David doit essayer le
réimport, les six pupitres, le Hub physique, le redémarrage et l’aller-retour `.gmos` par l’interface.
Ne pas annoncer ces essais humains comme accomplis. Après son essai, redemander si GM-OS tourne
avant toute nouvelle modification src/electron. Aucun service ou paquet installé, profil non ouvert.

**Ne pas repayer :**

- Le Livre du Maître complet existe dans le même dossier OneDrive que le Joueur ; PDF = imprimée +4,
  tables p. 39–42/44/53/57–58 relues en image. `docs/systems/pendragon/livres.json` a maintenant sa clé
  `maitre`. Le NAS n’était pas accessible, la copie locale a servi. Aucun livre entier ajouté au pilote.
- M5 crée via `addCharacterToPlayer`, marque `__successionPendragon`, vérification de persistance puis
  acquittement JSON `{personnageCreeId}` par le canal MJ. Une reprise ne recrée pas l’enfant ; une
  annulation après réception finit l’acquittement appliqué. Portrait local, pas d’appel Dicebear.
- Les compétences du parent ne se copient pas. Gloire historique au quart/meilleur parent/plafond 4000,
  particularité +3 à affecter pendant la création complète ; Doué et les biens sont examinés par le MJ.
- Les pertes abrégées sont un bilan de fiche distinct ; pas une blessure majeure unique ni de premiers
  soins. Les joutes détaillées affichent les suites pour Combat-OS. Cartes de festin physiques.
- Gloire du festin : l’exemple p. 44 contient une erreur (82 selon formule contre 76 imprimés).
  Vêtements et bonus de siège séparés du gain d’événements ; un seul bonus final. Tentative de céder
  sa place limitée à une pour ce festin ; les tests ne sont pas relancés à la reprise.
- `npm.cmd run build` redirigé directement par PowerShell peut finir avec code shell 1 malgré le build
  terminé, à cause d’un avertissement stderr. La vérification finale passe par `spawnSync` et garde le
  vrai code npm dans verification-build.json (0). Aucun paquet Browserslist n’a été mis à jour.
- Un fichier Markdown mappé peut refuser la troncature. Le manuel 54 a été complété par append gardé
  contre doublon, sans perdre son contenu existant ; les autres mises à jour sont des patches ciblés.

Les nouveaux moteurs/manifestes/recette M4–M6, vues et création, tests M456, livre/clé réservée,
registres/catalogue, pilote et documents sont non commités, comme les fichiers M1–M3 ci-dessous.
Ne pas embarquer les autres exports, sources NOC et changements antérieurs : voir git status.

## Produit

David a demandé PDR-M1 à M3, confirmé GM-OS fermé, autorisé le prompt Stitch puis retenu le dessin :
« c’est bon continue ». Trois modules natifs livrés : Phase d’hiver, Passions et afflictions,
Honneur et faveurs. Moteurs purs et manifestes : `outils/pendragon/modules/` ; vues et raccord :
`src/modules/modulesDuJeu/pendragon/`. Registres explicites, trois clés de fiche réservées, panneau
de jet pour usages/décisions, afflictions et Honneur effectif. Pas de nouveau commit.

Pilote à réimporter avec Remplacer : [Pendragon-2.3.0.gmos-driver](../../Export%20Dirvers/corriges/Pendragon-2.3.0.gmos-driver).
ID/gabarit et 452 champs identiques ; seules version et références de modules changent.
La 2.2.0 est intacte. [Spécification](2026-12-03-modules-pendragon-m1-m3.md), registre § 310,
synthèse et manuel 53/54 actualisés. Trois captures de composants hors ligne dans le manuel ;
24 captures complètes et preuves dans `output/pendragon-modules/`.

## Premier geste

David : réimporter la 2.3.0, ouvrir les trois pupitres dans une campagne d’essai, suivre
[LIRE-MOI](../../output/pendragon-modules/LIRE-MOI.md). Essais automatiques et compilation faits ;
import dans l’application, Hub physique, redémarrage et export/import par l’interface à essayer.
Aucun service réseau lancé pour cette recette ; le profil personnel n’a pas été ouvert.
Après un essai de David, **redemander si GM-OS tourne avant de réécrire src/electron**.

## Ne pas repayer

- Les montures et l’Inspiration existent déjà. Les modules réutilisent ces sources ; l’écurie M4
  reste native. Les conséquences narratives, pauvreté, changements d’entourage/écurie et options
  de tragédie sont examinés et consignés par le MJ, sans règle de supplément inventée.
- Une écriture de fiche est une intention récupérable, pas une transaction atomique de deux magasins.
  Reçu présent : persister/acquitter sans second gain. Écriture annulée de passion : résultat conservé,
  nouvelle action bloquée jusqu’à reprise ; la Gloire extérieure n’est pas écrasée.
- Les faits secrets d’Honneur restent dans le module. La fiche ne reçoit que le malus numérique.
- Le livre complet est la copie locale OneDrive, 258 pages, PDF = imprimée +4 ; le PDF de référence
  du dépôt n’est qu’une sélection graphique. WinRT ne lit pas directement ce PDF chiffré : extraire
  les seules pages utiles dans un PDF temporaire non chiffré, puis rendre et supprimer ce PDF.
- PowerShell traite aussi les apostrophes typographiques comme des délimiteurs. Préférer apply_patch
  pour le JSX/texte français ; les redirections shell sont UTF-16LE. Les scripts Node écrivent l’UTF-8.
- Captures reproductibles sans serveur : préparer la recette avec le chargeur TypeScript puis
  `node outils/pendragon/modules/capturer.mjs`. Edge headless ne lance pas GM-OS.

## Fichiers et git

**34 fichiers de code/outils/tests ajoutés ou modifiés, non commités**, auxquels s’ajoutent le pilote,
la documentation, les captures et preuves de travail. Parmi eux : nouveaux moteurs/manifestes/outils de recette, vues/CSS/raccord et tests Pendragon,
`electron/modulesDuJeu/pendragon*.test.ts`, modifications des registres/catalogue/vues, panneau natif
et son test, clés réservées, pilote 2.3.0, documentation et captures citées. Voir le relevé final
`output/pendragon-modules/verification-finale.json` et `git status`.
Les nombreux autres exports, sources NOC et changements de documentation présents avant ce chantier
ne doivent pas être embarqués ou réécrits comme s’ils appartenaient à cette livraison. Aucun git qui
écrit sans demande de David.
