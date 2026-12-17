---
title: "NOC-M4 — Éveil et Transcendance — 28/11/2026"
date: 2026-11-28
type: chantier
jeux: ["NOC"]
modules: []
---
# NOC-M4 — Éveil et Transcendance — 28/11/2026

> **04/12/2026 — NOC-M1, NOC-M2, NOC-M3 et NOC-M4 testés et validés par David**, sur sa déclaration : « marque NOC-M1, NOC-M2, NOC-M3, NOC-M4 comme testé et commit l’ensemble ». Validation globale des modules livrés ; aucun relevé détaillé de gestes supplémentaire ni validation des 62 cas de recette n’est déduit de cette déclaration.
> Les états « à essayer » ci-dessous décrivent la livraison historique de novembre, avant cette validation.

> David : « commit et commence le module 4 ».
> M3 commité dans `125421ef`, sans push. M4 livré le 29/11, à essayer dans GM-OS ; commit demandé ensuite par David le 29/11.
> Registre § 293. Méthode : `.agents/skills/specifier-un-chantier/SKILL.md`.

## Le quoi

### Parcours

1. La Loi choisit un Héros, prépare son Appel, son obsession, la rencontre du Cri et les
   révélations. Chaque jalon reste libre : aucune jauge d’Éveil ni passage automatique.
   La Loi peut transmettre une copie d’une révélation au Héros, puis la retirer ; ses notes restent privées.
2. La Loi confirme qu’une illumination a déjà rapporté au moins un point de Progression,
   même si ce point a été dépensé depuis. Elle consulte les effets des 28 Talents à niveau 6–7.
   Cette condition est indépendante de l’Éveil conscient et du solde actuel de Progression.
3. Pour une Merveille ou un Prodige, elle prépare l’effet, la description et le prochain
   intermède. Elle distingue Talent permanent 6–7 et réussite exceptionnelle par le Destin.
   Le second cas est attesté par la Loi avec une référence de jet et ouvre une création unique.
4. La Loi relit le coût **2 Progression**, le solde courant de la fiche et la condition d’accès,
   confirme, puis marque la création réalisée au prochain intermède. Payer ne fabrique pas
   immédiatement l’objet. Ajouter une fonction à un Prodige existant coûte aussi 2 Progression.
5. Si la sauvegarde ou la réponse échoue après dépense, la Loi reprend la confirmation :
   le reçu de la fiche permet de terminer sans repayer. Une fiche changée annule l’ancien aperçu.
6. Le joueur consulte ses seules révélations et créations explicitement transmises. Il ne
   lit ni secrets de cosmologie non révélés, ni notes privées, ni parcours d’un autre Héros.

### Critères d’acceptation

- C1 · Dossiers individuels et jalons libres, versionnés et persistés — moteur/service.
- C2 · Illumination historique distincte du solde et de l’Éveil conscient ; pas d’illumination
  attribuée automatiquement — moteur et écran.
- C3 · Référence des **28 Talents**, pages exactes, effets chiffrés fidèles — catalogue/lecture du PDF.
- C4 · Merveilles/Prodiges/fonctions coûtent 2 ; solde manquant, invalide ou inférieur à 2
  bloque sans initialiser une réserve fictive — règles/raccord.
- C5 · Talent permanent 6–7 ou attestation de Destin 6–7 ; une attestation n’ouvre qu’une
  création ; doublon d’effet refusé pour un même créateur — moteur/raccord.
- C6 · Paiement, projet à réaliser et objet réalisé sont distincts ; ajout de fonction au
  seul Prodige réalisé ; aucun objet délivré avant réalisation — moteur.
- C7 · Débit natif et reçu immuable écrits ensemble ; relecture durable avant acquittement ;
  répétition, reprise, fermeture et changement de campagne ne provoquent pas un second débit — raccord/service.
- C8 · Une fiche changée depuis l’aperçu ne paie pas ; aucune annulation n’efface un reçu ou
  ne rembourse silencieusement ; historique conservé — raccord/moteur.
- C9 · Projections joueur par liste blanche : seulement ses copies transmises, aucune note,
  autre identité ou réserve privée ; commandes joueur refusées — moteur/service.
- C10 · Fermeture d’accès et « Tout couper » gardent dossiers et reçus ; reprise explicite,
  sans poursuivre une écriture interrompue non payée — service/raccord.
- C11 · Sauvegarde/restauration/export `.gmos` conservent projets, révélations, preuves et
  reçus ; stockage en échec conserve l’état antérieur — service/archives, puis essai réel David.
- C12 · Dessin NOC choisi par David ; registre repliable, document large, commandes lisibles,
  1440/1180/768/360 px, actions 44 px et aucun débordement — captures/David.
- C13 · Pilote 2.4.0 dans `Export Dirvers/corriges/`, mêmes identifiants et M1/M2/M3 ;
  nouveau champ Progression relié à la clé HTML existante, sans perdre les valeurs antérieures — pilote/correspondance.
- C14 · Manuel, registre, synthèse et notice distinguent réalisation, preuves automatiques et
  essai Electron/Hub de David — relecture.

### Hors champ

- Automatiser les 28 effets dans Dice-OS/Combat-OS, les auras, Fiel/Menace, guérisons ou Atouts.
  Le catalogue indique les conséquences à appliquer dans leurs outils existants.
- Réécrire le moteur de jet pour le Flux des Seuils : référence p. 205, sujet distinct à auditer.
- Gérer tout le développement, les Régressions, gains d’intermède et Passages p. 262–263.
- Règles de haut niveau des suppléments : ce lot couvre le livre de base, niveaux 6–7.
- Révélation automatique de la Gnose, inventaire automatiquement équipé, IA, PDF ou nouveau service.

### Ce que David garde

Dossiers, jalons, illumination historique attestée, copies transmises, projets, effets et
attestations de Destin restent dans la campagne privée du module. La réserve unique est le
champ natif de la fiche, relié à `progression.points` ; les reçus de dépense suivent la même
écriture et la sauvegarde de session. Aucune valeur n’est déduite de la taille d’une ancienne réserve.

## Décisions

- 28/11 — David : « Oui, débit relié à la fiche (recommandé) » : confirmation native et
  reprise sans double débit pour les 2 Progression ; effets narratifs à la Loi.
- La confirmation « Non, GM-OS est fermé » de M2 vaut encore : aucun essai/ouverture signalé
  depuis. Elle expire au prochain essai de David, selon le skill, étape 7.
- Le document large et registre repliable choisis pour M3 servent de point de départ ;
  dessin M4 retenu ensuite : « Oui, retenir cette disposition » (28/11), avant son interface.
- 28/11 — David : « Même condition d’accès (recommandé) » pour l’ajout de fonction :
  même coût et vérification d’accès que la création ; une attestation
  ponctuelle autorise une opération. L’origine du jet reste une attestation manuelle de la Loi,
  jamais une preuve technique inventée par le module. Le texte du livre ne précise pas les
  modalités du cumul d’attestations : aucune délivrance automatique d’attestation.

## Sources relues directement

PDF `3938_noc01_ldb_light-ylomzz.pdf`, local OneDrive existant lu sur place ; aucune copie
du PDF. Imprimée = PDF − 2. Pages **200–209, 262–263** extraites directement avec dédoublonnage
par texte et position. Pages **205–207** inspectées en image (tables du Flux, Merveilles/Prodiges).

- P. 200–203 : Appel, obsession, ciel, déchirement et chemin sont narratifs ; pas de jauge imposée.
- P. 204 : au moins un point gagné par illumination au cours de la vie, Éveil conscient non requis.
- P. 206–207 : 4 effets de Merveille dont Agrément de Cabale ; 5 de Prodige ; coût 2 et
  réalisation lors du prochain intermède ; unicité des exemplaires et effets.
- P. 207 : ajout de fonction à un Prodige déjà créé ; activation quelques secondes/un tour.
- P. 207–209 : 28 Talents. Les soins coûtent de l’Espoir ; ils ne sont pas des créations à 2 Progression.
- P. 262–263 : gain par illumination distinct des intermèdes ; Passage et réserve finale max 2
  ne doivent pas être déclenchés par le simple paiement d’une création.

La fiche de corpus `la-transcendance-l-eveil.md` reste `relu: false` : elle mélange des
éléments à vérifier ailleurs (Synchrones, fatigue, armure). Elle ne remplace pas le PDF.

## Le comment — éléments lus dans le code

### Réutilisation et fichiers

- `outils/noc/eveil/` : règles pures, catalogue sourcé, moteur, types, manifeste et essais.
  Identifiant prévu `noc-eveil-transcendance`. Modèle natif commun de M1/M2/M3, sans nouveau service.
- `electron/modulesDuJeu/registre.ts`, `src/modules/modulesDuJeu/catalogue.ts`,
  `vuesDuRegistre.tsx` : enregistrement après choix du dessin.
- `src/modules/modulesDuJeu/eveilNoc/` : vues et raccord. Réutiliser les contrats de
  `sourcesNoc/raccordNatifDesSourcesNoc.ts` et `tmr/raccordNatifDesTMR.ts` : intention,
  écriture fiche+reçu, `confirmerEcritureDeSession`, puis `acquitterFiche`.
- `src/modules/session/logic/` : coût natif fixe 2, reçu et protection des reçus NOC M4.
  `entitySlice.ts`/`ficheDeVoyageur.ts` : chemins existants de conservation à compléter proprement.
  `src/types/donneesDeFiche.ts` : déclarer la clé structurée neuve ; garde des clés réservées.
- `docs/systems/noc/fiche/correspondance.json` : `progression.points` est actuellement
  **absent** de la correspondance, donc inaccessible au natif. Ajouter un champ de pilote
  `progression` et sa correspondance ; `FicheHote`/`pousseeVersLaFiche` gardent le protocole
  existant de dernière écriture et journal des divergences. Une ancienne fiche n’a pas de solde
  natif fiable tant qu’elle n’a pas été ouverte/rapprochée : bloquer avec message explicite.
- Livreur du pilote dérivé de `outils/noc/archives/livrer-pilote.mjs`, bibliothèque `adm-zip`
  déjà installée. Fiche/template et pilote conservent leurs identifiants ; ajout du champ est
  documenté et testé, autres champs et médias conservés.

### Données : qui lit, qui écrit

- Moteur de module : dossiers, projets et autorisations de publication ; Loi seule écrit.
- Session MJ : réserve Progression et reçus ; ne lit jamais un solde venant de la projection joueur.
- Hôte de fiche HTML et formulaire : même champ par correspondance ; ancienne saisie ne doit
  pas effacer/altérer un reçu. Tests de convergence requis, sans modifier la bibliothèque de David.
- Hub : lecture filtrée et contrôles natifs existants ; pas de débit depuis une tablette,
  pas de confiance accordée au montant d’un patch fourni par le module.
- Service : stockage privé/versionné et acquittement ; aucune lecture de `userData` à l’import.

### Risques GM-OS

- [x] Poste MJ seul écrivain : `isMainWindow`, session ouverte et campagne relue à confirmation.
- [x] Chemins injectés ; profils et sauvegardes de David interdits.
- [x] Deux ports conservés, aucun service ajouté ; tablette reconstruite depuis la projection.
- [x] Révélations copiées/figées ; liste blanche de la projection, notes hors document joueur.
- [x] Fenêtres/surcouches : intégration dans l’hôte existant, pas de nouvelle modale autonome.
- [x] Aucun champ Progression prérempli à zéro qui écraserait une fiche HTML ancienne.
- [x] Un seul écrivain : nouveaux fichiers isolés ; M3 commité, autres modifications préservées.

### Dessin et essais

Prompt : [prompt-stitch.md](2026-11-28-noc-eveil/prompt-stitch.md). Projet NOC
`14331078089283800009`, écran `9d8022317fbd446eb91a54f392e846b3` :
[maquette retenue](2026-11-28-noc-eveil/atelier-stitch.png), David le 28/11.
Les mentions « Registre 14 », lieu inventé, résidu d’éther et statuts de paiement incohérents
ajoutés par Stitch seront retirés ; choix de disposition seulement.
Reprendre les SVG `docs/systems/noc/theme/ornements/`, jamais les textes fictifs de Stitch.

Essais prévus : Node pour règles/moteur ; Vitest quatre workers pour raccord, reçu, service,
droits, correspondance, archive et composants ; `npx.cmd tsc -b`, lint, build. Captures locales
des composants réels aux quatre largeurs ; réel Electron/Hub et export/restauration à David.

## Tâches

- [x] T1 · Livre et code existants, arbitrage du raccord — C2–C5/C13 ; lecture directe et
  réponse de David consignées le 28/11. Ne touche pas src/electron.
- [x] T2 · Spécification, données, risques et analyse — C1–C14 ; document relu le 28/11.
- [x] T3 · Catalogue sourcé, moteur privé et projets — C1–C6/C8–C10 ; 17 essais Node réussis,
  hors src/electron. Les effets fixes sont dédupliqués ; la distinction d’un Objet ou Agrément
  est libellée et arbitrée par la Loi (équivalence narrative non devinée).
- [x] T4 · Choisir le dessin M4 — C12 ; David : « Oui, retenir cette disposition » le 28/11.
- [x] T5 · Réserve/correspondance/reçus et raccord durable — C4/C7/C8/C10/C13 ; 18 essais
  du raccord pur/natif, correspondance et gardes de sauvegarde réussis. Vitest,
  touche src/electron ⛔ (confirmation fermé déjà reçue, à renouveler après essai David).
- [x] T6 · Enregistrement, droits/service, sauvegarde/archive — C9–C11/C13 ; 7 essais du
  vrai service, 2 d’extraction/clonage, gardes et régression des modules communs réussis. Vitest,
  touche src/electron ⛔.
- [x] T7 · Vues MJ/joueur et captures — C1–C6/C9/C12 ; 9 essais de composants, 16 captures,
  4 largeurs sans débordement/erreur JS et actions 44 px ;
  touche src ⛔, dessin choisi requis ; à essayer par David.
- [x] T8 · Pilote 2.4.0, manuel, synthèse, registre, contrôles et notice — C11/C13/C14 ;
  contrôle archive/pilote zéro constat, types/lint/build réussis ; essai réel Electron/Hub par David.

## Analyse croisée

14 critères, 8 tâches ; chaque critère possède un contrôle. Périmètre de dépense tranché par
David, pas de question de compte ouverte. Dessin retenu avant l’interface. Écarts trouvés :
solde natif manquant ; corpus ne remplace pas le livre ; un
paiement n’achève pas une création ; illumination historique n’est pas un solde. Tous sont
traités explicitement dans la réalisation. Pas d’autre écart de périmètre identifié.

## Vérifications de livraison — 29/11/2026

- **709 essais distincts réussis** : 17 Node + 692 Vitest (681 communs/ciblés + 11 manuel),
  zéro ignoré ; la dernière passe ciblée ne recompte pas les mêmes cas.
- Types `npx.cmd tsc -b`, lint global **zéro erreur**, 162 avertissements hors M4 ; build
  poste/Electron réussi sur le code final. [Rapport et empreintes](../../output/modules-noc/eveil/verification-livraison.json).
- Seize captures des vrais composants à 1440/1180/768/360 px ; document large, ornements,
  cibles 44 px, aucun débordement ni erreur JS. Fiche/persistance du banc en mémoire.
- Ancienne fiche : absence de Progression bloquante, valeur vide non poussée sur un solde
  HTML existant ; rapprochement de la vraie clé `progression.points` testé dans les deux sens.
- Clé M2 `__nocRecusSources1` manquante au schéma commun découverte par la garde des clés
  réservées : ajoutée avec la clé M4, sans changer le fonctionnement de Sources/factions.
- Pilote **2.4.0** dans `Export Dirvers/corriges/`, mêmes identifiants ; ajout du champ natif
  Progression vide et du seul module M4. Les autres champs, M1/M2/M3 et médias sont conservés.
- **Restant à essayer par David** : import Electron, vraie base persistée, redémarrage,
  export/import `.gmos` par l’interface, vrai réseau Hub et tablettes. Les essais d’hôte sont
  en mémoire ; le test d’archive utilise l’extraction/clonage natifs, sans profil personnel.
- Aucun service ou GM-OS lancé, aucune installation, aucun profil/sauvegarde personnel lu.
  M3 commité à la demande initiale ; David demande ensuite le commit M4 le 29/11 : « commit ».
