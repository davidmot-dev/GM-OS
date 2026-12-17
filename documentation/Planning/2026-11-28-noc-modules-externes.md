---
title: "NOC — modules externes, premier lot « Bureau de l’Administration » — 28/11/2026"
date: 2026-11-28
type: chantier
jeux: ["NOC"]
modules: ["Modules-du-jeu"]
---
# NOC — modules externes, premier lot « Bureau de l’Administration » — 28/11/2026

> **04/12/2026 — NOC-M1, NOC-M2, NOC-M3 et NOC-M4 testés et validés par David**, sur sa déclaration : « marque NOC-M1, NOC-M2, NOC-M3, NOC-M4 comme testé et commit l’ensemble ». Validation globale des modules livrés ; aucun relevé détaillé de gestes supplémentaire ni validation des 62 cas de recette n’est déduit de cette déclaration.
> Les états « à essayer » ci-dessous décrivent la livraison historique de novembre, avant cette validation.

> Demande de David (28/11) : « commence les modules externes possibles pour NOC ».
> Réponse du 28/11 : « Non, GM-OS est fermé ».
> État : NOC-M1/M2/M3 livrés le 28/11, M4 le 29/11, à essayer dans GM-OS par David ; pilote 2.4.0 à réimporter avec Remplacer. M1/M2 commités `837710a5`, M3 `125421ef` ; commit M4 demandé ensuite le 29/11. Débit de Progression relié à la fiche et disposition choisis par David.
> [Suite M2 : Sources et factions, règles, preuves et recette](2026-11-28-noc-sources-et-factions.md), registre § 291. Les détails et vérifications ci-dessous restent ceux de la livraison historique M1.
> [Suite M3 : Archives et cladogrammes, document large et registre repliable](2026-11-28-noc-archives-et-cladogrammes.md), registre § 292.
> Registre § 290 ; les changements antérieurs du registre et de la synthèse sont conservés.

## Le périmètre demandé

La revue précédente proposait quatre modules, à prendre dans cet ordre :

| Repère | Module | Périmètre |
| --- | --- | --- |
| NOC-M1 | Bureau de l’Administration | Documents, effets de Bureau, délais, validité, quota par aventure, consultation ciblée sur les tablettes |
| NOC-M2 | Cabale : Sources et factions — livré le 28/11, essai David attendu | Sources et Atouts, Marqué/Exclusion, pistes de faction, Contacts et Faveurs natifs, raccord récupérable ; [livraison 2.2.0](2026-11-28-noc-sources-et-factions.md) |
| NOC-M3 | Archives et cladogrammes — livré le 28/11, essai David attendu | Dossiers privés, images et versions révélées figées, retrait ciblé, document large et registre repliable ; [livraison 2.3.0](2026-11-28-noc-archives-et-cladogrammes.md) |
| NOC-M4 | Éveil et Transcendance — livré le 29/11, à essayer | [Livraison](2026-11-28-noc-eveil-et-transcendance.md), 14 critères/8 tâches ; livre relu p. 200–209/262–263, débit natif de 2 Progression, reçus/reprise et réalisation différée ; 709 essais distincts, seize captures, pilote 2.4.0 |

Le premier lot est **NOC-M1**. Les réserves des Héros et de la Cabale, Fiel/Menace, les Contacts,
Faveurs et le repos restent gérés par leurs outils existants. Chaque autre module fera l’objet
d’un lot défini et vérifié avant de commencer son code.

## Sources réellement lues

- Livre de base français : `3938_noc01_ldb_light-ylomzz.pdf`, 304 pages ; PDF = imprimée + 2.
  Chemin canonique déclaré dans `docs/systems/noc/livres.json` ; copie locale existante lue
  directement sur OneDrive le 28/11, sans créer de copie du PDF.
- Lecture directe avec `pdfjs-dist` des pages PDF 291–292, imprimées **289–290** : système des
  documents administratifs, effets génériques, autorisations de port, accès et sortie,
  réquisitions de fonds/objet, expert et escorte, mandat d’investigation, fiche de signalement.
- Durées relues directement et en image p. 58 : **quart 7 h, cycle 49 h, mois 14 cycles = 686 h**.
  Les pages PDF 60, 291 et 292 ont été rendues et inspectées ; rendus de travail dans `tmp/noc-administration-lecture/`.
- La fiche `docs/systems/noc/rules/les-formulaires-administratifs.md` porte encore `relu: false`.
  Elle n’est pas une certification du livre. La présente spécification ne marque aucun corpus relu.

### Règles du premier lot

- Démarches : **3 h + 2 h par effet de Bureau utilisé** ; le budget disponible est le niveau
  de Bureau du demandeur. Le coût d’un effet et le nombre d’effets utilisés sont deux notions
  distinctes : « sans surveillance » coûte deux niveaux, mais constitue un effet.
- Deux bénéficiaires par défaut ; durée de base d’un cycle à partir de la délivrance.
- Quota par aventure égal au Rang ; au-delà, une séquelle de Traque par demande supplémentaire.
  Un brouillon et ses modifications ne comptent pas comme des demandes.
- Effets génériques : deux niveaux de Bureau par point de Rang manquant ; un par cycle
  supplémentaire ; un par bénéficiaire supplémentaire.
- Accès : Rang 1/2/3/4 selon secteur ; circulation étendue, un niveau de Bureau ; absence de
  surveillance, deux niveaux. Le motif et le secteur sont précisés.
- Port : objet désigné, Limité au Rang du demandeur, relevé d’un par niveau de Bureau investi.
- Sortie : quarantaine Rang 3 ou Bloc Rang 4 ; durée d’un mois ou illimitée ajoute respectivement
  un ou deux au Rang requis. Les examens prennent un cycle ; leur dispense coûte un niveau.
- Réquisition : objet jusqu’au Rang, capital jusqu’au Rang + 1, expert avec un Talent au Rang + 1,
  escorte d’un Garde Noir par Rang. Les pertes et comportements suspects appellent une décision
  de la Loi ; aucun PNJ ou matériel n’est créé en secret dans un autre magasin.
- Mandat : autorité égale au Rang, interrogatoire d’un citoyen de Rang inférieur, fouille d’un
  citoyen inférieur de deux points ; deux niveaux de Bureau par autorité supplémentaire, un
  par citoyen supplémentaire.
- Signalement : cible de Rang inférieur ; effet après un cycle ou un quart avec l’effet adapté ;
  confrontation des Rangs et allocation des nuisances à la Loi. Le malus de Façade passive et
  ses bornes temporelles doivent apparaître dans le dossier, sans écriture automatique sur la fiche.

## Le quoi

### Parcours à la table

1. La Loi ouvre **Bureau de l’Administration** dans les modules de NOC. Elle retrouve les
   brouillons et documents de la campagne, avec recherche et filtres de statut.
2. Elle crée une autorisation d’accès : demandeur, Rang, Bureau, secteur, motif, bénéficiaires.
   Les personnages sont proposés depuis le contexte du module ; les valeurs de Rang et Bureau
   sont saisies explicitement dans ce premier lot et figées dans le document délivré.
3. Elle répartit les niveaux de Bureau entre les effets. Un récapitulatif détaille budget,
   Rang requis, bénéficiaires, démarches, validité et quota de l’aventure. Un dépassement du
   budget bloque la délivrance ; un dépassement de quota est annoncé et demande confirmation.
4. Elle enregistre le brouillon, puis commence les démarches : la demande est comptée une seule
   fois et son heure de fin est calculée. Quand l’heure fictionnelle atteint cette fin, elle
   délivre le document. Il se fige ; une correction exige un nouveau brouillon. Les conséquences
   éventuelles sont consignées à appliquer par la Loi. Une annulation ne rembourse pas le quota.
5. Elle ouvre l’accès au module aux joueurs concernés. Chaque joueur ne voit que les documents
   délivrés dont son personnage est bénéficiaire ; il peut les ouvrir et les présenter.
6. La Loi avance l’heure **fictionnelle** du registre. Les dossiers arrivent à échéance et les
   procédures différées deviennent à résoudre. Aucun délai ne s’écoule avec l’heure réelle du PC.
7. Une nouvelle aventure ouvre un nouveau compteur de demandes après confirmation. Les anciens
   documents, leurs échéances et les conséquences déjà constatées restent conservés.

### Critères d’acceptation

- C1 · Les huit types opérationnels sont disponibles : port, accès, sortie, réquisition d’objet/
  fonds, d’expert, d’escorte, mandat, signalement — moteur et écran.
- C2 · Le budget et les effets permis dépendent du document ; budget négatif ou dépassé,
  bénéficiaires en double et champs manquants bloquent la délivrance — moteur.
- C3 · Rang requis et effets génériques/spécifiques sont calculés avec un détail lisible — moteur.
- C4 · Délais, validité et exceptions de sortie sont calculés depuis l’heure fictionnelle — moteur.
- C5 · Le quota appartient au demandeur et à l’aventure ; troisième demande pour Rang 2 = une
  séquelle proposée ; un double clic ou une commande répétée ne recompte pas — moteur/hôte.
- C6 · Un brouillon est privé, modifiable ; un document délivré est immuable ; révocation et
  consommation sont des événements conservés, pas des suppressions — moteur.
- C7 · Un joueur ne reçoit ni brouillon, ni note de la Loi, ni document destiné à un autre PJ,
  ni liste de destinataires d’autres documents — projection et hôte.
- C8 · Un joueur ne peut délivrer, modifier, révoquer, avancer l’heure ou changer l’aventure — moteur/hôte.
- C9 · Une réquisition et un signalement affichent leurs suites, échéances et arbitrages à
  résoudre ; aucune mutation implicite des fiches, PNJ, réserves ou inventaires — moteur.
- C10 · Une conséquence est enregistrée comme « à appliquer par la Loi » ou « traitement manuel
  confirmé » ; aucun libellé ne prétend que la fiche a été écrite automatiquement — moteur/écran.
- C11 · La sauvegarde, la migration du module et l’export/import `.gmos` conservent dossiers,
  horloge fictionnelle, compteurs et historique ; un échec d’écriture garde l’état précédent — hôte.
- C12 · Fermer l’accès et « Tout couper » masquent la vue joueur sans effacer la préparation — hôte.
- C13 · Pupitre MJ et document joueur sont utilisables à 1440, 1180, 768 et 360 px : pas de
  débordement horizontal, actions tactiles de 44 px, valeurs lisibles — captures et David.
- C14 · Le pilote NOC conserve son identifiant, sa fiche et ses règles ; il déclare seulement
  le nouveau module, livré dans `Export Dirvers/corriges/` — archive/contrôle du pilote.
- C15 · Le manuel et la synthèse distinguent réalisé, essais automatiques et essai de David — relecture.

### Hors champ du premier lot

- Joueurs qui créent et déposent eux-mêmes leurs demandes ; la Loi compose et valide.
- Débit automatique de Talents, ajout automatique de Séquelles, application de nuisances aux fiches.
- Falsification, piratage ou minijeu administratif inventé ; validation définitive du récit par la Loi.
- Production PDF, impression, IA, TTS, son ou nouveau service réseau.
- Synchronisation automatique avec Clock-OS, dont le temps et le calendrier ont un autre écrivain.
- Modifications des règles déjà validées de Cabale, Fiel, Menace et Faveurs.

### Ce que David garde

Les documents, leurs données figées, les notes privées, les destinataires, le temps fictionnel,
le compteur par aventure et l’historique appartiennent à la campagne, dans la sauvegarde privée
des modules. Ils suivent l’export et la restauration. Les autorisations de connexion restent
éphémères selon le cadre existant ; un import ne rouvre pas les accès joueurs.

## Décisions et propositions

- 28/11 — David : « commence les modules externes possibles pour NOC » → début par le premier
  module conseillé, Bureau de l’Administration, avec feuille de route pour les trois suivants.
- 28/11 — David : « Non, GM-OS est fermé » → autorisation préalable exigée par AGENTS.md reçue.
- 28/11 — David : « Non, tu peux les compléter en conservant les changements » → registre et
  synthèse disponibles pour les ajouts NOC ; préserver les changements précédents, dont Traveller.
- 28/11 — David : « peux-tu mettre des rappels de l'identité visuel de NOC ? » → reprendre
  les ornements du thème existant : coins à double équerre et losange, séparateur en éventail,
  losange vertical avec triangle et rayons ; Oswald/Crimson Pro et couleurs du thème. Les rappels
  restent discrets, sans motif derrière les valeurs ; structure registre/formulaire/document conservée.
- 28/11 — David : « ok c'est très bien » → les deux dessins corrigés sont retenus ; interface
  réalisée avec les SVG du thème et sans les bandeaux et règles fictifs ajoutés par Stitch.
- Choix d’implémentation proposé : Loi seule aux commandes, consultation ciblée pour les joueurs,
  conséquences mécaniques manuelles et explicites. Ces choix limitent les nouveaux écrivains.
- Choix visuel retenu : variante avec l’identité NOC, inspectée avant le code d’interface.
  Aucun bandeau, décret ou habilitation fictifs ajouté au module.
- Interprétation explicite pour les effets répétés : chaque unité d’effet achetée compte dans
  les démarches, distinctement de son coût en niveaux ; le détail est présenté à la Loi.

## Le comment — lu dans le code

### Fichiers et réutilisation

- Nouveau moteur pur : `outils/noc/administration/manifeste.json`, `regles.mjs`, `moteur.mjs`,
  déclarations `.d.mts` et essais. Identifiant proposé : **`noc-administration`**, corpus `noc`.
  Fonctions du contrat : création, validation, migration, commande, projection ciblée, arrêt des effets.
- Enregistrement : `electron/modulesDuJeu/registre.ts`,
  `src/modules/modulesDuJeu/catalogue.ts`, `vuesDuRegistre.tsx` ; ces trois fichiers sont propres
  au début du travail, mais seront revérifiés juste avant chaque modification.
- Vues futures : `src/modules/modulesDuJeu/administrationNoc/` ; props et chargement paresseux
  selon `vaisseauTraveller` et `operationsStarTrek`. Pas de navigation spéciale NOC dans le Hub.
- Réutiliser `electron/modulesDuJeu/service.ts`, `stockage.ts`, le protocole commun et les
  hôtes `PanneauDesModulesMJ`, `RemoteModulesDuJeu`, `HubModulesDuJeu` ; aucun changement du
  protocole requis pour des commandes de la Loi et une vue joueur en lecture seule.
- Le contexte expose aujourd’hui seulement les identifiants et noms des personnages : aucune
  lecture de Rang/Bureau ou écriture de fiche ne peut être promise par le moteur sans raccord.
- Livraison du pilote par un script reproductible hors du code applicatif, depuis l’export
  NOC disponible ; conserver tout champ non concerné et remettre le résultat dans `corriges/`.
- Essais d’hôte : nouveau `electron/modulesDuJeu/nocAdministration.test.ts` ; tests de vue et
  de catalogue. Ne pas modifier les essais d’autres jeux pour leur faire accepter une régression.

### Données : qui lit, qui écrit

- Le **moteur** est l’unique écrivain des dossiers. Le **ServiceDesModules** sérialise les
  commandes et écrit sur disque avant publication. Une commande refusée ne change rien.
- Le pupitre MJ, y compris sur sa tablette, passe par le même service ; pas de magasin de
  dossiers propre à un navigateur. Les joueurs ne reçoivent que la projection de leur personnage.
- La fiche NOC reste écrite par ses magasins habituels. Rang/Bureau figés dans un dossier sont
  des valeurs saisies pour ce document ; une modification de fiche ne réécrit pas une autorisation.
- Le registre de temps du module est indépendant de Clock-OS, avance sur commande MJ et ne
  recule pas. Les heures sont des entiers bornés, les mois non certifiés restent explicites.
- Les brouillons utilisent des identifiants fournis par commande et validés ; un identifiant
  délivré ne peut être réutilisé. L’historique est borné sans supprimer silencieusement les dossiers.

### Risques GM-OS

- [x] Fenêtres multiples : autorité native unique ; pas de persistance locale joueur.
- [x] Chemin de données : stockage commun injecté, jamais `userData` à l’évaluation.
- [x] Rechargement tablette : reconstruction depuis la vue autorisée du service.
- [x] Deux ports : aucun port ajouté ; futurs essais réseau exigent un profil jetable autorisé.
- [x] Textes : français ; classes et jetons de l’application pour l’intégration.
- [x] Échap : vue dans l’hôte existant ; toute nouvelle surcouche suivra le registre commun.
- [x] Confidentialité : notes de la Loi retirées de l’objet JSON avant envoi, pas seulement cachées en CSS.
- [x] Un seul écrivain par fichier : disponibilité du registre et de la synthèse confirmée par David.

### Dessin Stitch

Projet privé : **GM-OS — NOC — Bureau de l’Administration**, identifiant
`14331078089283800009` ; [aperçu généré](2026-11-28-noc-modules/bureau-administration-stitch.png).
Prompt : [demande de dessin](2026-11-28-noc-modules/prompt-stitch.md).

**Variantes avec identité NOC, 28/11 :** [pupitre](2026-11-28-noc-modules/noc-identite-1.png)
et [document joueur](2026-11-28-noc-modules/noc-identite-0.png). Elles reprennent les coins à
double équerre, séparateur en éventail et losange/triangle/rayons du thème existant ; Oswald,
Crimson Pro, papier gris ivoire, noir d’encre et rose cendré. Les SVG du dépôt seront réutilisés
dans le vrai composant. Les inventions résiduelles de Stitch (« Règle 14-C », préfets, etc.) ne
seront pas reprises ; ses images ne sont pas des captures de GM-OS.

La structure proposée est registre → formulaire → document papier, avec une note privée hors
du document. La première génération a ajouté une barre de navigation, des habilitations, des
décrets, des titres et des ornements non demandés ; elle a aussi produit une image très haute.
Ces ajouts ne sont ni des fonctions ni des règles de NOC. Le dessin doit être ramené au module
utile et son adaptation tactile montrée avant validation.

Les captures existantes de départ sont les fiches NOC du manuel (`jeu-noc-fiche-du-groupe.jpg`,
`jeu-noc-faveurs-cabale.jpg`, variantes tablette 360/768/1180) et les hôtes du catalogue.
Les huit captures nouvelles des composants réels sont dans
`output/modules-noc/administration/captures/` ; elles sont réalisées en Edge hors ligne, en
fichier local, avec le vrai moteur. Ce ne sont pas des captures d’Electron ni d’un vrai Hub réseau.
Les polices utilisent leurs replis locaux si Oswald/Crimson Pro ne sont pas disponibles hors ligne.

## Tâches et essais

- [x] T1 · Relire directement les pages 58 et 289–290 et noter le périmètre — couvre C1–C5/C9 ;
  lecture PDF directe et inspection des trois pages rendues réussies le 28/11.
- [x] T2 · Lire le cadre des modules et préparer la spécification, le prompt et une première
  proposition Stitch — couvre C7/C11–C15 ; analyse ci-dessous, variante retenue ensuite par David.
- [x] T3 · Compléter les témoins de temps et les règles de chaque type — couvre C1–C5/C9 ;
  `regles.mjs`, 14 essais purs avec T4 ; durées du Bloc relues p. 58.
- [x] T4 · Moteur, manifeste, validation, mutations et vues filtrées — couvre C2/C5–C10 ;
  `node --test outils/noc/administration/administration.test.mjs` : 14/14 ; manifeste conforme.
- [x] T5 · Faire choisir le dessin concret du pupitre et du document joueur — couvre C13 ;
  David, 28/11 : « ok c'est très bien », après ajout de l’identité NOC.
- [x] T6 · Enregistrer moteur et catalogue ; tester le vrai ServiceDesModules en mémoire —
  couvre C7/C8/C11/C12 ; 23 Vitest réussis dans les deux fichiers hôte NOC et catalogue, quatre
  workers ; droits, secrets, fermeture, redémarrage/import et échec de stockage éprouvés en mémoire.
- [x] T7 · Vues MJ/joueur selon le dessin retenu, cinq essais de composants et huit captures
  contrôlées — couvre C1–C4/C6/C9/C10/C13 ; SVG NOC réutilisés, quatre largeurs sans débordement,
  commandes de 44 px ; parcours dépôt → temps → délivrance et confidentialité éprouvés hors ligne.
- [x] T8 · Préparer et contrôler l’export corrigé du pilote — couvre C14 ;
  `livrer-pilote.mjs`, NOC 2.1.0, identifiants conservés et fiche strictement inchangée ; seuls
  version et modules changent ; zéro constat. T7/T9 réussis : pilote prêt à réimporter.
- [x] T9 · Types, lint ciblé, construction de production et essais requis — couvre C7/C8/C11–C14 ;
  14 essais purs + 90 Vitest ciblés + 5 essais d’archives = **109 réussis**, aucun ignoré.
  Electron/Hub réseau et matériel restent des essais distincts non exécutés.
- [x] T10 · Manuel, synthèse et registre actualisés, avec preuves et limites ; notice et trois
  gestes de recette livrés — couvre C15 ; changements antérieurs des documents partagés conservés.

## Analyse croisée du 28/11

- Quinze critères, dix tâches ; chaque critère a une tâche et un contrôle prévu.
- Quatre modules proposés, un seul premier lot : aucun autre moteur annoncé comme réalisé.
- Le contexte du module ne fournit pas les caractéristiques : saisie explicite choisie pour
  éviter une lecture implicite non disponible et un raccord mécanique non spécifié.
- Durées relues en image ; le coût des effets et leur nombre sont séparés dans les calculs.
- David retient la variante avec rappels visuels NOC ; les vues applicatives sont raccordées.
- **Écart de coordination résolu par David** : disponibilité du registre et de la synthèse
  confirmée ; leurs changements antérieurs restent conservés lors des ajouts NOC.
- Aucune installation ni service réseau lancé ; aucun profil de David consulté ; aucun commit/push.

## Vérifications effectuées au 28/11

- 14 essais purs, 90 Vitest (hôte NOC et commun, catalogue, vues, Hub et manuel), 5 essais des
  références de modules dans les archives ; manifeste conforme. Aucun essai ignoré.
- `npx tsc -b`, ESLint ciblé et `npm run build` réussis sur le code final.
- `capturer.mjs` : quatre parcours complets dans les composants et le moteur réels, à
  1440/1180/768/360 px ; huit captures relues, zéro erreur JS, pas de débordement, secrets absents.
- [Pilote à réimporter avec Remplacer](../../Export%20Dirvers/corriges/NOC-2.1.0.gmos-driver), SHA-256
  `99177b45bcff120accd75a9e2030ede725a4d5872be6c0bcdefc3688a2d0e6f9`.
- Le dessin est validé, **pas encore le fonctionnement livré dans GM-OS par David**. Import
  Electron, transport réseau et appareils physiques non exécutés. Les essais d’import/restauration
  concernent le vrai service en mémoire et le pont d’archives simulé, sans lire les données de David.
- [Notice de réimport et recette](../../output/modules-noc/administration/LIRE-MOI.md).
