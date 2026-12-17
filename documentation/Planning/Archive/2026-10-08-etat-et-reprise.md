---
title: "État et reprise — 2026-10-08"
date: 2026-10-08
type: note-du-jour
jeux: []
modules: []
---
# État et reprise — 2026-10-08

**Suite Trame : édition avancée des liens**, demande de David
**« met en place ces nouvelles options »**, fermeture de GM-OS confirmée.
[Périmètre, gestes et contrôles](../2026-10-08-trame-edition-avancee.md) : commentaires,
trois accroches par côté, points de passage déplaçables ; aperçu puis Appliquer.
Types, construction, lint sans erreur, **6 802 tests et 18 scénarios Electron
distincts réussis** ; quatre captures relues.
Premier retour de David : **« les points de passage sont difficile à bouger,
ils ne se déplacent que vers le bas et par pas de 1 uniquement »**. Perte de
focus reproduite dans Electron : les cartes perdaient leurs mesures à chaque
aperçu et le moteur retirait temporairement les liens, interrompant aussi la
capture de souris. Mesures conservées, prise par le bord sans saut, inspecteur
stable. Le nouveau scénario vérifie quatre directions et deux zooms.
Après correction : types et construction réussis, lint global zéro erreur
(540 avertissements inchangés), **19 scénarios Electron distincts passent**.
Les 6 802 tests unitaires ci-dessus sont ceux de la validation du lot initial.
David confirme après son nouvel essai le 08/10 : **« c'est bon documente, commit
et push »**. L'édition avancée est close et sa publication est demandée ; les
modifications étrangères sont conservées hors du lot.

**Commit de réalisation : `84bc01c8`** — commentaires, accroches multiples,
trajets manuels et correction du déplacement. Documentation, guide 11 et
captures inclus ; le hook NotebookLM synchronise le guide actualisé.
Branche : `feature/tablet-hub-pwa`, destination demandée :
`origin/feature/tablet-hub-pwa`. Le push conserve le contrôle complet du hook
(types, lint global, tests avec quatre workers et construction).

Le lot précédent est clos et poussé sur `origin/feature/tablet-hub-pwa` :
`1d94f84f` (Trame), `ed29f301` (reprise), `57d0193c` (lint global), `05175124`
(clôture G7 et reprise). Les six dispositions ont été testées par David.
La note du [07/10](2026-10-07-etat-et-reprise.md) conserve l'historique des lots.
Les 540 avertissements du lint restent une dette visible, sans erreur bloquante.

Par quoi reprendre : aucune tâche de développement prévue pour ce lot Trame.
Le retour de David valide le déplacement corrigé. Ne pas rouvrir la validation
des six dispositions ni le correctif du parcours du lint.

## Audit des avertissements du lint

David demande **« peux-tu revoir les 540 avertissements et me faire un topos ? »**.
[Rapport et ordre de traitement](../2026-10-08-audit-avertissements-lint.md),
[inventaire des 540 emplacements](../2026-10-08-inventaire-avertissements-lint.json).
Comptage relancé : 1 527 fichiers, zéro erreur, 540 avertissements dans 132 fichiers.
497 `any` (273 hors tests, 224 dans les tests), 15 dépendances React, 20 mises
à jour d'état dans des effets, sept diagnostics de mémoïsation du compilateur,
une directive devenue inutile. Le rapport distingue les risques à vérifier,
les contrats déjà justifiés et les simples nettoyages ; aucun bug supplémentaire
n'est annoncé comme reproduit par cette seule lecture statique.

L'inventaire JSON conserve le diagnostic initial des 540 avertissements.

## Premier lot : dépendances React

David demande **« ok on commence suivant ton ordre »**, puis confirme que
**GM-OS est fermé**. Les 15 dépendances dans 12 fichiers sont corrigées ;
quatre diagnostics de mémoïsation associés disparaissent aussi.
[Modifications, essais et reprise](../2026-10-08-lint-dependances-react.md).
Lint global : **1 530 fichiers, zéro erreur, 521 avertissements**. Les règles
restent inchangées ; `npm run build` (avec `tsc -b`) passe. Neuf tests de
régression sont ajoutés. Les contrôles ciblés et les six scénarios Electron
Dice-OS passent. La suite complète réussit : **6 811 tests dans 531 fichiers**,
un fichier et quatre tests ignorés. Le premier lot est validé.

Reprendre ensuite les contrats communs de typage, d'abord les signatures
d'assemblage des slices Session, puis les échanges entre magasins, Electron
et tablettes. Les effets par écran et le typage des tests viennent après.
David demande ensuite **« commit, pousse et passe à l'étape suivante (GM-OS est
éteint) »** : premier lot commité et poussé sous **`8c0e4aa9`** sur
`origin/feature/tablet-hub-pwa`, après validation complète du hook.
Les modifications
antérieures des guides, de la note du 07/10 et des deux fichiers à fins de
ligne différentes sont conservées hors du lot.

## Deuxième lot : contrats de Session et du pont Electron

[Contrats, contrôles et suite](../2026-10-08-lint-contrats-session.md) : signature de
fusion partielle commune aux onze slices, assemblage sans ses 33 `any`,
SessionManager et gestionnaires transversaux typés, butin relié explicitement
au contexte de Session. Les accès au journal reprennent le type global existant.
Les 17 `any` des déclarations du pont Electron sont également retirés : journaux,
relais HTTP, action diffusée, platines musicales et moteur de dés.

TypeScript et construction passent ; 229 tests ciblés réussissent avant
l'élargissement au pont. Le lint global compte **1 531 fichiers, zéro erreur,
448 avertissements**, soit **73 `any` applicatifs retirés**. La suite complète
du lot final passe : **6 811 tests dans 531 fichiers**, un fichier et quatre
tests ignorés ; **sept scénarios Electron** de curation de Trame et de projection
du Hub passent avec des profils jetables. Publication de ce deuxième lot demandée
par David : **« commit, pousse et passe à l'étape suivante (GM-OS est éteint) »**.
Deuxième lot commité et poussé sous **`55e94341`**, sur
`origin/feature/tablet-hub-pwa`, après les contrôles complets du hook.
La suite porte sur les données de synchronisation du Hub et les messages entre
fenêtres/tablettes, puis sur les effets et les faux objets de tests.

## Troisième lot : actions Session reçues des tablettes

David demande de poursuivre et confirme **« GM-OS est éteint »**.
[Contrats, essais et reprise](../2026-10-08-lint-actions-session-distantes.md).
Les signatures du registre et du dispatch reçoivent un `unknown`. Les handlers
Session relisent les données avant application : fiches, narration, objets,
messages, retours de séance et commandes de transfert. Les types de fiche et
de narration dérivent de Session. Les champs supplémentaires d'une narration
ne peuvent plus écraser les autres champs du personnage. La fusion des fiches,
les effacements volontaires et les chemins sans renvoi sont éprouvés.

**15 `any` applicatifs retirés** ; lint global **1 533 fichiers, zéro erreur,
433 avertissements**. Les règles restent inchangées. TypeScript et construction
passent ; 101 tests ciblés dans 13 fichiers passent, dont les **27 nouveaux
cas**. Suite complète : **6 838 tests dans 532 fichiers**, un fichier et
quatre tests ignorés. Trois scénarios Electron/tablettes à 390 px passent :
inventaire (don et retrait), messagerie (MJ/général/privé), notes et retour de
séance. Profils jetables, ports de test, appareils muets ; captures du manuel
conservées à l'identique. `git diff --check` passe.

**Troisième lot validé : six fichiers de code/tests et cinq documents.**
Publication demandée par David : **« commit, pousse et passe à l'étape suivante
(GM-OS est éteint) »**. Les changements antérieurs de Claude restent hors de ce lot.
Publication terminée : **`63cccdda`** sur `origin/feature/tablet-hub-pwa`,
après les contrôles complets du hook de pré-push.
Reprendre `useHubSync` : accès dynamique aux magasins et charge réelle de
synchronisation ; `RemoteSyncData` ne décrit pas tout ce qu'applique le Hub.
Puis `CrossWindowEventService` : préserver l'autorité de projection du MJ et
les positions des jetons saisis. Les 20 effets et les autres domaines/tests
viennent après. L'inventaire JSON conserve les 540 alertes initiales.

## Quatrième lot : magasins du Hub

[Contrat, essais et suite](../2026-10-08-lint-magasins-hub.md). Un adaptateur
commun associe les douze noms de magasins à leurs états réels, par des imports
de types seuls. Les sélecteurs du Hub, les favoris/PNJ/lieux résolus et les
minuteurs sont typés. Les douze points d'exposition des magasins reprennent ce
contrat. Les abonnements gardent leur référence et les hooks leur nombre
fixe, y compris si un magasin apparaît tardivement.

**24 `any` applicatifs retirés** ; lint global **1 534 fichiers, zéro erreur,
409 avertissements**, sans abaisser les règles. TypeScript, construction et
**242 tests ciblés dans 14 fichiers** passent. **Six scénarios Electron/tablettes**
passent : les quatre gardes de remise à zéro du Player Hub, l'inventaire avec
don/retrait et la fiche avec PV/réserve à 390 px. Profils jetables, ports de
test, appareils muets ; captures préexistantes du manuel conservées à l'identique.
La suite complète de la version finale passe : **6 838 tests dans 532 fichiers**,
un fichier et quatre tests ignorés. `git diff --check` passe.

**Quatrième lot validé : quatorze fichiers de code et cinq documents.**
Publication demandée par David : **« commit, pousse et passe à l'étape suivante
(GM-OS est éteint) »**.
La reprise reste dans l'étape 2 de l'audit : typer les charges reçues par le
Hub en vérifiant ensemble le message construit par `useNexusSynchronizer`,
sa sérialisation et les magasins destinataires. Le DTO `RemoteSyncData` ne
décrit pas toutes les données reçues. Le crochet garde 17 `any` liés aux
charges et projections, ainsi que l'effet des dés ; ne pas affirmer un état
complet de magasin sur un message reconstruit et réduit. Puis reprendre
`CrossWindowEventService`, en conservant l'autorité du MJ et les jetons saisis.
Les effets et les autres domaines/tests viennent après. Les changements
antérieurs de Claude sont conservés hors de ce lot.

Publication terminée : **`777adc68`** sur `origin/feature/tablet-hub-pwa`, après
les contrôles complets du hook de pré-push.

## Cinquième lot : messages et projections du Hub

David confirme **« commit, pousse et passe à l'étape suivante (GM-OS est éteint) »**.
[Contrat, essais et reprise](../2026-10-08-lint-messages-hub.md). Le message réellement
émis et les champs appliqués par le Hub partagent désormais un contrat de données,
sans méthodes de magasins. Les diffusions partielles conservent leurs absences ;
les projections d'entité/règle sont relues et les dates des jets restaurées.
L'émetteur transmet les factions et conserve une chaîne pour les portraits vides.

**20 `any` applicatifs retirés** : 17 du Hub, trois du caviardage à l'émission.
Lint global : **1 537 fichiers, zéro erreur, 389 avertissements**, règles inchangées.
Types, construction, **128 tests ciblés dans 14 fichiers**, **6 846 tests dans 533
fichiers** (un fichier et quatre tests ignorés) et **cinq scénarios Electron/tablettes**
passent. Huit nouveaux cas couvrent les diffs, réserves par campagne, jetons saisis,
dates, projections, charges mal formées et données envoyées sans secrets.
Les profils sont jetables, les appareils muets ; les captures de cette validation
vivent dans un dossier temporaire et ne remplacent aucune capture du manuel.

**Cinquième lot réalisé et documenté : sept fichiers de code/tests et cinq documents.**
Publication demandée par David : **« commit, pousse et passe à l'étape suivante
(GM-OS est éteint) »**. Reprendre `CrossWindowEventService` : contrats des messages,
autorité de projection du MJ, absence de renvoi et maintien des jetons saisis.
Les 20 effets et les autres domaines/tests viennent ensuite. L'inventaire JSON
conserve les 540 alertes initiales ; les modifications antérieures de Claude
restent hors du lot.

Publication terminée : **`43854adb`** sur `origin/feature/tablet-hub-pwa`, après
les contrôles complets du hook de pré-push.

## Sixième lot : échanges entre fenêtres

David confirme **« commit, pousse et passe à l'étape suivante (GM-OS est éteint) »**.
[Contrats, essais et reprise](../2026-10-08-lint-echanges-fenetres.md). Les sept messages
locaux partagent un contrat avec leurs producteurs. Les enveloppes des deux voies
de transport sont relues ; le rôle reste établi par le relais. La garde de démarrage,
l'autorité du MJ, les verrous et l'absence de renvoi sont conservés. Les fusions
de carte s'appliquent sur une copie de la charge reçue.

**12 `any` retirés : 11 applicatifs et un dans les tests.** Lint global :
**1 539 fichiers, zéro erreur, 377 avertissements**, règles inchangées.
Types, construction, **120 tests ciblés dans huit fichiers** et **6 858 tests
dans 533 fichiers** (un fichier et quatre tests ignorés) passent. **Douze nouveaux
cas unitaires** et **un nouveau scénario Electron** couvrent les messages invalides,
la garde de démarrage, l'identité/rôle, les méthodes, les charges gelées et les
fusions. Les **13 scénarios Electron** passent : Map-OS, tableau blanc et véritable
relais MJ/Hub. Profils jetables, données fictives, appareils muets ; aucun artefact
du manuel régénéré. `git diff --check` passe.

**Sixième lot commité et poussé sous `513e4d94`**, sur `origin/feature/tablet-hub-pwa`,
après les contrôles complets du hook. David redemande **« commit, pousse et passe
à l'étape suivante (GM-OS est éteint) »**. Reprendre les **20 effets**, suivant l'étape 3 de l'audit : commencer
par les états dérivables et les initialisations, puis traiter les synchronisations
par écran. Conserver les durées des dés, les fondus, les notes et les projections ;
ne pas remplacer les effets par des temporisations pour faire taire le lint.
Les autres domaines et faux objets de tests suivent. L'inventaire JSON conserve
les 540 alertes initiales et les changements antérieurs de Claude restent hors du lot.

## Septième lot : saisies React

[Détail et reprise](../2026-10-08-lint-saisies-react.md). Le sixième lot est publié
sous **`513e4d94`** ; la nouvelle demande de David porte aussi sur l'étape suivante.
Les quatre initialisations de saisie de l'audit sont traitées : prompt, invite IA,
montant des dégâts et sélection de recherche. Les brouillons vivent pendant
l'ouverture, les réinitialisations suivent le geste, et les changements de jet
ou de proposition ajustent l'état local sous une garde explicite. `SpotlightSearch`
ne réinitialise plus depuis son effet de fermeture.

Lint global : **1 543 fichiers, zéro erreur, 373 avertissements**, contre 377.
Quatre alertes d'effets retirées ; restent 353 `any`, **16 effets**, trois
diagnostics de mémoïsation et une directive inutile. Règles et inventaire JSON
initial inchangés. Types, construction, **18 tests ciblés dans quatre fichiers**
(**14 nouveaux cas**) et **6 872 tests dans 536 fichiers** passent ; un fichier et
quatre tests ignorés. **Huit scénarios Electron passent**, dont trois nouveaux
sur les vrais gestes de saisie/recherche et l'application du montant de dégâts.
Profils jetables, campagne fictive, appareils désactivés ; aucune génération IA
réelle ni capture du manuel remplacée. `git diff --check` passe.

**Septième lot commité et poussé sous `8f912061`** sur `origin/feature/tablet-hub-pwa`,
après les contrôles complets du hook. David redemande **« commit, pousse et passe
à l'étape suivante (GM-OS est éteint) »**. Reprendre les **16 effets restants**, d'abord les replis
asynchrones de bannière/correspondance et leur contexte, puis les autres replis
et synchronisations par écran. Conserver durées des dés, fondus, notes et
projections ; ne pas ajouter de minuteurs pour masquer les alertes. Le typage
des autres domaines et des faux objets de tests vient ensuite. Aucun gain de
fluidité n'est annoncé sans mesure. Les modifications antérieures de Claude
restent hors du lot.

## Huitième lot : contexte des chargements du jeu

[Détail et reprise](../2026-10-08-lint-contexte-du-jeu.md). Les deux hooks de bannière
et de correspondance rendent uniquement une lecture liée à leur contexte courant.
Une ancienne bannière/table disparaît dès le rendu du nouveau contexte, avant
les effets ; une réponse obsolète ne peut pas la remettre. Les paramètres de
résolution sont suivis même si l'identifiant de campagne/personnage ne change pas.
Une édition de `sheetData`, de notes ou de métadonnées étrangères à la résolution
ne relance plus la correspondance. Le pilote du personnage garde son autorité.
La résolution de correspondance traite aussi les rejets avant la lecture du fichier.

Lint global : **1 546 fichiers, zéro erreur, 371 avertissements**, contre 373.
Deux alertes d'effets retirées ; restent 353 `any`, **14 effets**, trois diagnostics
de mémoïsation et une directive inutile. Règles et JSON initial inchangés.
Types, construction, **102 tests ciblés dans six fichiers**, dont **19 nouveaux
cas**, et **6 891 tests dans 538 fichiers** passent ; un fichier et quatre tests
ignorés. **Trois scénarios Electron passent** : bannière, fiche selon le jeu du
personnage et icônes du jeu. Corpus/profils jetables, campagne fictive et appareils
désactivés ; aucune capture du manuel remplacée. Le nouveau scénario de fiche
cliquait d'abord sur le nom : le geste a été corrigé vers le bouton **Fiche**,
puis les deux scénarios du contexte passent. `git diff --check` passe.

**Huitième lot commité et poussé sous `a749007e`**, à la demande suivante de
David le 08/10, après les contrôles complets du hook. Les replis de
`MediaItemThumbnail`, `AmbientTrack` et `AtelierDesTables` constituent le
neuvième lot ci-dessous, puis viennent le fondu et les synchronisations écran par écran.
Conserver les durées des dés, les fondus, les notes et les projections. Les autres
domaines et les faux objets de tests viennent après. Aucun gain de fluidité n'est
annoncé sans mesure ; les changements antérieurs de Claude restent hors du lot.

## Neuvième lot : replis des vignettes, ambiances et tables

David demande **« commit, pousse et passe à l'étape suivante (GM-OS est éteint) »**.
Le huitième lot est publié sous **`a749007e`** sur
`origin/feature/tablet-hub-pwa`, après les contrôles complets du hook.

[Détail et reprise](../2026-10-08-lint-replis-react.md). Sans observateur, les
vignettes sont directement visibles au rendu. Le visualiseur de piste rend son
minimum dès l'arrêt ou le changement de contexte ; sa boucle s'annule même pour
la frame zéro et les rappels tardifs ne la réarment pas. La liste de l'atelier
appartient à l'univers, à l'ouverture et à sa révision ; les réponses dépassées
sont ignorées. Les sauvegardes/suppressions et la réouverture la rechargent.

Lint global : **1 549 fichiers, zéro erreur, 368 avertissements**, contre 371.
Trois alertes d'effets retirées ; restent 353 `any`, **11 effets**, trois diagnostics
de mémoïsation et une directive inutile. Règles et JSON initial inchangés.
Types, construction, **18 nouveaux tests dans trois fichiers** et **6 909 tests
dans 541 fichiers** passent ; un fichier et quatre tests ignorés. **16 scénarios
Electron passent** : sept Ambient-OS et neuf Table-OS, dont les gestes de
l'atelier. Profils, sauvegardes et corpus jetables, campagne fictive et appareils
désactivés ; aucune capture du manuel remplacée. `git diff --check` passe.

**Neuvième lot réalisé et documenté, non commité : six fichiers de code/tests
et cinq documents.** Le fondu croisé est repris dans le dixième lot ci-dessous,
sans publication du neuvième lot. Le décodage préalable, l'abandon des chargements
dépassés et les durées restent. Puis les dix autres
synchronisations (notes, notifications, QR, projection, verrou de souris), écran
par écran, avant les autres domaines et les faux objets de tests.
Les changements antérieurs de Claude restent hors du lot.

## Dixième lot : extinction du fondu croisé

David demande **« passe à l'étape suivante (GM-OS est éteint) »**.
[Détail et reprise](../2026-10-08-lint-fondu-croise.md). `useFonduCroise` ajuste
localement les couches quand la cible disparaît, avant le commit. Les effets
gardent le décodage et le minuteur de la transition ; une image dépassée ne
rallume pas l'écran, une ancienne échéance ne retire pas la nouvelle sortante.
Les durées de 700 ms et 1 500 ms sont conservées, capturées au départ de chaque
transition. Les consommateurs et leur balisage restent.

Lint global : **1 550 fichiers, zéro erreur, 367 avertissements**, contre 368.
Une alerte d'effet retirée ; restent 353 `any`, **10 effets**, trois diagnostics
de mémoïsation et une directive inutile. Règles et JSON initial inchangés.
Types, construction, **57 tests ciblés** (13 nouveaux cas) et **6 922 tests dans
541 fichiers** passent ; un fichier et quatre tests ignorés. **Huit scénarios
Electron passent** : six Image-OS et deux nouveaux dans une vraie fenêtre
Player Hub. Ils vérifient les couches, les animations et le décodage retenu
pendant l'extinction ; images copiées dans le corpus jetable, profils et
sauvegardes isolés, appareils désactivés, aucune capture du manuel remplacée.
`git diff --check` passe.

Le premier essai cherchait l'URL `data:` alors que le résolveur produit une URL
Blob. Les deux nouveaux scénarios utilisent désormais les images copiées dans
le corpus jetable avec une adresse `gmos://`, puis passent. Les six scénarios
existants passaient dans le premier essai. Aucun changement du résolveur.

**Neuvième et dixième lots non commités : 15 fichiers propres à Codex**
(neuf de code/tests et six documents). Aucun commit ni push demandé dans ce tour ;
le dernier publié reste **`a749007e`**. Le QR et le verrou de souris sont repris
dans le onzième lot ci-dessous, avant les notes, notifications, dés et projection,
écran par écran. Préserver les changements antérieurs de Claude, les durées
et l'isolation des essais.

## Onzième lot : QR réseau et verrou de souris

David demande **« passe à l'étape suivante (GM-OS est éteint) »**.
[Détail et reprise](../2026-10-08-lint-reseau-et-souris.md). Le QR dérive son repli
web au rendu ; la lecture Electron appartient à l'ouverture et à son lecteur,
avec annulation des anciennes réponses. Les deux ports restent composés par
`adresseDeLaTablette`. L'inventaire des souris se recharge depuis les actions,
ignore les anciennes réponses et garde la liste connue pendant une lecture ;
un rejet est traité et peut être réessayé. Le rappel d'une seconde termine
le sursis et relit l'inventaire, sans mise à jour synchrone dans l'effet.
Le renderer ne rend pas lui-même une souris à l'expiration : le filet du
processus principal et ses vingt secondes ne sont pas modifiés.

Lint global : **1 553 fichiers, zéro erreur, 364 avertissements**, contre 367.
Trois alertes d'effets retirées ; restent 353 `any`, **sept effets**, trois
diagnostics de mémoïsation et une directive inutile. Règles et JSON initial inchangés.
Types, construction, **55 tests ciblés** (18 nouveaux cas) et **6 940 tests dans
543 fichiers** passent ; un fichier et quatre tests ignorés. **Trois scénarios
Electron passent** dans `e2e/reseauEtSouris.spec.ts` : vrais ports du QR et Échap,
retour automatique simulé, confirmation et retour manuel dans les réglages.
Les quatre handlers de souris sont remplacés avant les réglages, y compris
l'inventaire : périphériques fictifs et délai de trois secondes dans le
processus principal, aucune lecture/coupure matérielle ni élévation.
Profils, sauvegardes et corpus jetables, appareils désactivés et aucune capture
du manuel remplacée. `git diff --check` passe.

**Neuvième, dixième et onzième lots non commités : 21 fichiers propres à Codex**
(quatorze de code/tests et sept documents). Aucun commit ni push demandé dans
ce tour ; le dernier publié reste **`a749007e`**. Reprendre
`src/modules/session/components/PlayerPrivateNotes.tsx` (retour de séance dans
`localStorage`, notes synchronisées au magasin), avec identité du personnage,
saisie, sauvegarde différée et indicateur d'envoi préservés. Puis notifications,
dés et projection : sept alertes dans cinq fichiers confirmées au lint courant.
Préserver les changements antérieurs de Claude et l'isolation des essais.

## Douzième lot : notes privées et retour de séance

David demande **« passe à l'étape suivante (GM-OS est éteint) »**.
[Détail et reprise](../2026-10-08-lint-notes-privees.md). Le panneau est propre au
couple joueur/personnage : l'ancien brouillon est sauvegardé pour l'ancienne
identité à la fermeture, les rappels sont nettoyés. La saisie suit le magasin
avant le commit ; un écho ne retire pas une saisie plus récente et le rappel
lit la version courante. Les délais de 1 500 et 800 ms restent. Le retour de
séance est initialisé puis ajusté à sa clé de stockage, avec validation des
notes et du commentaire ; absence de séance et changement d'identité retirent
l'ancien état transmis. Les onglets et le repli gardent le brouillon.

Lint global : **1 554 fichiers, zéro erreur, 362 avertissements**, contre 364.
Deux alertes d'effets retirées ; restent 353 `any`, **cinq effets**, trois
diagnostics de mémoïsation et une directive inutile. Règles et JSON initial inchangés.
Types, construction, **23 tests ciblés** (21 nouveaux cas) et **6 961 tests dans
544 fichiers** passent ; un fichier et quatre tests ignorés. **Quatre scénarios
Electron/tablette passent**, `Notes T4 J2`, à 360, 390, 820 et 1 180 px : vraie
synchronisation des notes et du retour, puis sauvegarde à la fermeture par Échap.
Profils, sauvegardes et corpus jetables, appareils désactivés. La relance hors
bac à sable résout le blocage initial d'Electron. Le test accepte un dossier
de captures séparé : seize captures temporaires, deux vues relues, aucun
fichier du manuel remplacé. `git diff --check` passe.

**Lots 9 à 12 non commités : 25 fichiers propres à Codex** (dix-sept de code/tests,
huit documents). Aucun commit ni push demandé dans ce tour ; le dernier publié
reste **`a749007e`**. Prochaine étape : notification `TabletHub`, puis dés
`PlayerHub`/`useHubSync`, puis `ProjectorView`, soit cinq alertes dans quatre
fichiers. Préserver les changements de Claude et l'isolation des essais.

## Treizième lot : notifications de la tablette

David demande **« passe à l'étape suivante (GM-OS est éteint) »**.
[Détail et reprise](../2026-10-08-lint-notifications-tablette.md). `TabletHub`
délègue le signal au hook `useNotificationDeMessage`. Le suivi local reconnaît
les nouveaux messages avant le commit ; l'effet garde seulement l'échéance de
cinq secondes liée au signal et au personnage. Une recopie ne prolonge ni ne
rejoue le signal. Un message pour quelqu'un d'autre garde le signal courant
et son échéance, corrigeant l'annulation sans remplacement de l'ancien effet.
Les rappels dépassés sont ignorés ; changement d'identité, liste vide et
démontage nettoient le signal ou son rappel. Filtres, destinations, ouverture
de la bonne conversation, présentation et commandes sont conservés.

Lint global : **1 556 fichiers, zéro erreur, 361 avertissements**, contre 362.
Une alerte d'effet retirée ; restent 353 `any`, **quatre effets**, trois
diagnostics de mémoïsation et une directive inutile. Règles et JSON initial inchangés.
Types, construction, **21 tests ciblés** (20 nouveaux cas) et **6 981 tests dans
545 fichiers** passent ; un fichier et quatre tests ignorés. **Quatre scénarios
Electron/tablette passent**, `Notifications T4 J2`, à 360, 390, 820 et 1 180 px :
clic après une autre conversation, signal au-dessus de la navigation, message
destiné à un autre joueur reçu par le vrai WebSocket puis expiration du signal.
Profils, sauvegardes et corpus jetables, appareils désactivés ; lancement hors
bac à sable comme au lot précédent. Quatre captures temporaires séparées du
manuel, vues 360 et 1 180 px relues. `git diff --check` passe.

**Lots 9 à 13 non commités : 29 fichiers propres à Codex** (vingt de code/tests,
neuf documents). Aucun commit ni push demandé dans ce tour ; le dernier publié
reste **`a749007e`**. Prochaine étape : dés `PlayerHub`/`useHubSync`, puis
`ProjectorView`, soit quatre alertes dans trois fichiers. Préserver les
changements de Claude et l'isolation des essais.

## Publication des lots 9 à 13 et reprise demandée

David demande **« commit, pousse et passe à l'étape suivante (GM-OS est éteint) »**.
Les 29 fichiers propres à Codex sont publiés par sujet ; les changements de
Claude (guides, note du 07/10, fins de ligne et configuration locale) restent hors des commits.

| Lot | Commit |
| --- | --- |
| 9 — replis React | `38bd33c6` |
| 10 — fondu croisé | `020bae8e` |
| 11 — QR et souris | `b5a110e0` |
| 12 — notes privées | `db052c6f` |
| 13 — notifications tablette | `af2d6b2c` |

Les notes de lots gardent les résultats historiques ; leurs bandeaux indiquent
les commits. Les documents communs sont rangés après ces cinq commits.
L'envoi est demandé sur `feature/tablet-hub-pwa`, avec le hook complet
types/lint/tests/build ; attendre sa réussite avant toute modification dans `src/`.
État avant envoi : zéro erreur et **361 avertissements**, **6 981 tests**, les
essais Electron/tablette des lots passent. Reprendre ensuite les deux effets
des dés (`PlayerHub` et `useHubSync`), puis les deux de `ProjectorView`.

## Quatorzième lot : déroulé des dés du Player Hub

Le push des six commits réussit jusqu'à **`861eaca4`** sur
`feature/tablet-hub-pwa` : hook complet, **6 981 tests**, zéro erreur et
361 avertissements. La référence distante et HEAD sont vérifiées identiques.
Les 29 fichiers Codex sont publiés ; aucun changement de Claude n'est inclus.
David ajoute **« continue »** à sa demande de publication et de reprise.

[Détail et reprise](../2026-10-08-lint-deroule-des-des.md). `useAffichageDuJet`
reconnaît le nouveau signal de projection au rendu ; l'effet garde l'échéance.
`usePoseDesDes` réarme le drapeau à l'identifiant du jet ; son maintien et ses
callbacks sont propres au cycle. Les anciens rappels, callbacks de scène et
signaux de pose n'effacent ni ne prolongent un nouveau jet. Les deux durées
restent : deux secondes de maintien et cinq secondes de lecture. La pose
réarme immédiatement le filet avant le maintien, puis l'effacement relance
la lecture : cela couvre le cas limite pose à quatre secondes/effacement à six,
où l'ancien filet initial fermait le résultat à cinq secondes. Sans pose
signalée, la tablette et le mode 2D gardent leurs cinq secondes au lancer.
Le plafond, la scène physique, les matières et la présentation restent.

Lint global : **1 559 fichiers, zéro erreur, 359 avertissements**, contre 361.
Deux alertes d'effets retirées ; restent 353 `any`, **deux effets**, trois
diagnostics de mémoïsation et une directive inutile. Règles et JSON initial inchangés.
Types, construction, **40 tests ciblés** et **6 999 tests dans 546 fichiers**
passent ; un fichier et quatre tests ignorés. 22 nouveaux cas de comportement,
quatre anciennes recherches dans le texte des effets retirées : gain net de 18.
**Trois scénarios Electron passent** dans `e2e/derouleDuJet.spec.ts` : vrai pont
vers Player Hub, résultat 2D, second jet pendant le premier et vraie scène 3D
qui s'efface avant la fin de la lecture. Le cas plafond/maintien est piloté
par l'horloge des tests unitaires, la vraie physique décide de la pose en Electron.
Profils, sauvegardes et corpus jetables, appareils désactivés, aucune capture
du manuel remplacée. `git diff --check` passe.

**Nouveau lot non commité : 12 fichiers propres à Codex** (sept de code/tests,
cinq documents), distinct des lots 9 à 13 poussés au début du tour. Dernier
publié : **`861eaca4`**. Reprendre `ProjectorView.tsx` : suivi du magasin avant
le premier IPC et détection du type de média, dont YouTube. Ce fichier porte
les deux alertes d'effets restantes ; puis les autres domaines/tests.
Préserver les changements de Claude et l'isolation des essais.

## Quinzième lot : fenêtre de projection

David demande **« passe à l'étape suivante (GM-OS est éteint) »**.
[Détail et reprise](../2026-10-08-lint-projecteur.md). La source du projecteur
suit le magasin au rendu jusqu'au premier IPC d'image. Les marqueurs ont
leur nature immédiatement ; la lecture du blob appartient à sa source et
ignore les réponses tardives. L'adresse résolue porte aussi son identité :
une vidéo ne joue jamais l'ancien fichier sous le nouveau type. Si son type
arrive après l'extinction, elle ne démarre pas pendant le fondu réservé aux
images. Le volume se réapplique à l'arrivée de l'adresse et la boucle suit
les métadonnées. Changement de cible, démontage et nouvelles commandes
invalident les anciens écouteurs/délais. Fondu de **700 ms**, arrêt immédiat
des vidéos, carte/tableau blanc, titre et contrat IPC conservés.

Lint global : **1 562 fichiers, zéro erreur, 357 avertissements**, contre 359.
Les deux dernières alertes `set-state-in-effect` sont retirées ; aucune ne
reste. Restent 353 `any`, trois diagnostics de mémoïsation et une directive
inutile. Règles et JSON initial inchangés.
Types, construction, **90 tests ciblés** (26 nouveaux cas) et **7 025 tests dans
547 fichiers** passent ; un fichier et quatre tests ignorés. **Six scénarios
Electron passent** : deux fondus Player Hub et quatre projecteur, avec vrai
IPC, rechargement, images, remplacement pendant la sortie, vidéo locale
(volume/boucle) et cadre YouTube intercepté sans accès au réseau. Le retrait
des lecteurs est observé à la frame suivante ; la lecture distante YouTube
reste hors de ce test. Profils, sauvegardes et corpus jetables, appareils
désactivés, aucune capture du manuel remplacée. `git diff --check` passe.

**Lots 14 et 15 réalisés, documentés et non commités : 19 fichiers Codex**,
treize de code/tests et six documents. Dernier publié : **`861eaca4`**.
Reprendre le typage des autres modules selon l'audit : projection
(`ImageService.ts`, six `any`, `useImageStore.ts`, cinq), puis Storyboard
(`StoryboardDashboard.tsx`, douze) et les faux objets des tests. Les trois
diagnostics de mémoïsation et la directive inutile restent dans des lots
ciblés. Préserver les changements de Claude et l'isolation des essais.

## Seizième lot : contrats de projection des médias

David demande **« passe à l'étape suivante (GM-OS est éteint) »**.
[Détail et reprise](../2026-10-08-lint-projection-medias.md). `ImageService`
emploie le registre de magasins déjà typé pour ses six accès globaux,
sans import direct qui fermerait un cycle. Les cinq `as any` du magasin
et ses conversions inutiles de cibles sont retirés. La présence du magasin
nécessaire est vérifiée ; le recensement des écrans reste facultatif.
Chemin envoyé et marque de la fiche restent distincts, comme projections
locale et Hub, marqueurs, ordre boucle/vidéo et extinctions ciblées.
Contrats IPC, persistance, temporisations et présentation conservés.

Lint global : **1 563 fichiers, zéro erreur, 346 avertissements**, contre 357.
Onze `any` applicatifs retirés ; restent 342 `any` (119 applicatifs,
223 dans les tests), trois diagnostics de mémoïsation et une directive
inutile. Aucune alerte `set-state-in-effect` ne revient. Règles et JSON
initial inchangés. Types, construction, **179 tests ciblés** (17 nouveaux cas)
et **7 042 tests dans 548 fichiers** passent ; un fichier et quatre tests ignorés.

**Sept scénarios Electron sont validés** : deux fondus Player Hub et cinq
projecteur. La projection passe désormais par le vrai magasin et le service,
le volume par le réglage du meneur. Un premier essai a montré que l'ancien
IPC de volume isolé était écrasé par le recalcul normal ; le test corrigé
passe. Le nouveau cas d'extinction vérifie la fermeture du projecteur et
l'occupation effacée. Profils/sauvegardes/corpus jetables, appareils désactivés,
cadre YouTube intercepté sans accès distant, aucune capture du manuel modifiée.
Lint ciblé final et `git diff --check` propres.

**Lots 14 à 16 réalisés, documentés et non commités : 23 fichiers Codex**,
seize de code/tests et sept documents. Dernier publié : **`861eaca4`**.
Reprendre les douze `any` de `StoryboardDashboard.tsx`, puis les autres
modules et les faux objets des tests. Mémoïsation et directive inutile
gardent leurs lots ciblés. Préserver les changements de Claude.

## Commits des lots 14 à 16, puis reprise de Storyboard

David demande **« commit et passe à l'étape suivante (GM-OS est éteint) »**.
Les trois lots sont commités localement, chacun avec sa note :

| Lot | Commit | Sujet |
| :--- | :--- | :--- |
| 14 | `f72243d0` | Déroulé des dés |
| 15 | `b08b836d` | Fenêtre de projection |
| 16 | `089ed4fe` | Contrats de projection des médias |

Les quatre documents communs suivent dans un commit de documentation.
Les mentions « non commités » ci-dessus décrivent l'état avant cette demande.
Les **23 fichiers Codex** sont sélectionnés explicitement ; les changements
de Claude restent hors des commits. Validation conservée du lot 16 :
types/construction, zéro erreur et **346 avertissements**, **7 042 tests**,
sept scénarios Electron validés. Aucun code modifié depuis ces contrôles.
**Aucun push demandé ni exécuté** : dernier poussé `861eaca4`.
Reprendre les douze `any` de `StoryboardDashboard.tsx`.

## Dix-septième lot : sources de Storyboard

Les **quatre commits locaux** des lots 14 à 16 se terminent par les documents
communs sous **`cc91326f`**. Les 23 fichiers sont vérifiés dans le diff depuis
`861eaca4` : aucun changement de Claude inclus. Aucun push exécuté.
[Détail et reprise](../2026-10-08-lint-storyboard.md). Le registre ajoute les
types réels Music/Sound/Light sans imports de moteurs à l'exécution.
Storyboard lit désormais ses sources par leurs vrais contrats : noms,
listes et captures, images et diaporamas compris. Les douze `any`, les formes
locales recopiées et les conversions de chaînes inutiles sont retirés.
Les lectures restent courantes au rendu/clic, sans nouvel abonnement ;
priorité musicale, carte vidéo, identité image et atmosphère du bruitage restent.
Présentation, persistance, filtres, temporisations et commandes conservés.

Lint global : **1 563 fichiers, zéro erreur, 334 avertissements**, contre 346.
Douze `any` applicatifs retirés ; restent 330 `any` (107 applicatifs,
223 dans les tests), trois diagnostics de mémoïsation et une directive
inutile. Aucun effet ne revient ; règles et JSON initial inchangés.
Types, construction, **131 tests ciblés** et **7 042 tests dans 548 fichiers**
passent ; un fichier et quatre tests ignorés. **Neuf scénarios Electron**
validés : accès en/hors séance, éditeur/enregistrement, puis deux nouveaux
cas des captures et bruitages. Platine modifiée après ouverture, lumière,
carte vidéo sans extension, chemin image converti en identité du pad, deux
atmosphères avec le même `PAD_01` et nom dans le détail sont vérifiés.
Les sélecteurs des deux nouveaux essais sont corrigés après un premier échec,
puis les deux passent. États artificiels dans les vrais magasins jetables,
aucun son joué ni lampe commandée, aucune capture du manuel modifiée.
Lint ciblé final et `git diff --check` propres.

**Dix-septième lot réalisé, documenté et non commité : huit fichiers Codex**,
trois de code/tests et cinq documents. Dernier commit local : **`cc91326f`**,
dernier poussé documenté : **`861eaca4`**. Reprendre les neuf `any` de
`src/modules/system/logic/InlinedMediaMigration.ts`, puis les autres modules
et les faux objets des tests. Mémoïsation et directive gardent leurs lots
ciblés. Préserver les changements de Claude et l'isolation des essais.

## Commit de Storyboard, puis dix-huitième lot : migration des médias intégrés

David demande **« commit et passe à l'étape suivante (GM-OS est éteint) »**.
Le lot 17 et ses documents sont commités sous **`7c10b41b`**, huit fichiers
Codex sélectionnés explicitement, aucun changement de Claude inclus.
**Aucun push demandé ni exécuté** ; dernier poussé documenté : `861eaca4`.
Les mentions « non commité » du lot 17 décrivent l'état avant cette demande.
Sous PowerShell, écrire les messages de commit en UTF-8 sans BOM avec
`System.Text.UTF8Encoding(false)` : `Set-Content -Encoding UTF8` ajoute ici
un caractère invisible au début du titre.

[Détail et reprise du lot 18](../2026-10-08-lint-migration-medias.md).
Les tranches minimales du scanner viennent des types réels, sans imports
de magasins à l'exécution. Les données partielles, entrées absentes et
anciens libellés restent tolérés ; les copies complètes du panneau et leurs
champs sont conservés. L'hôte et la clé de remplacement sont typés ensemble.
Enregistrement avant remplacement, relecture de même taille et demande de
sauvegarde avec `baisseAttendue: true` restent. Aucun changement d'interface,
de schéma de sauvegarde ou de persistance.

Lint global : **1 563 fichiers, zéro erreur et 321 avertissements**, contre 334.
Treize `any` retirés, douze applicatifs et un dans les tests : restent
317 `any` (95 applicatifs, 222 dans les tests), trois diagnostics de
mémoïsation et une directive inutile. Types, construction et **42 tests
ciblés** passent, dont un nouveau contrôle des dix champs médias sur une
copie, des deux porteurs NPC, des champs annexes et des originaux intacts.
**7 043 tests dans 548 fichiers** passent, un fichier et quatre tests ignorés ;
`git diff --check` propre. Aucun scénario Electron lancé pour ce lot de types ;
tests sur données artificielles et médiathèque en mémoire, aucune donnée
réelle ni capture du manuel touchée. Règles et inventaire JSON inchangés.

**Lot 18 réalisé, validé et documenté, non commité : huit fichiers Codex**,
trois de code/tests et cinq documents. Dernier commit local **`7c10b41b`**,
dernier poussé `861eaca4`.
Reprendre les huit `any` de `src/store/SessionService.ts`, vérifiés dans la
distribution des données restaurées et la déduplication, puis les autres
contrats applicatifs et les faux objets des tests. Mémoïsation et directive
gardent leurs lots ciblés. Préserver les changements de Claude.

## Commit de la migration des médias, puis dix-neuvième lot : restauration

David demande **« commit et passe à l'étape suivante (GM-OS est éteint) »**.
Le lot 18 et ses documents sont commités sous **`59aba15a`**, huit fichiers
Codex sélectionnés explicitement, aucun changement de Claude inclus.
**Aucun push demandé ni exécuté** ; dernier poussé documenté : `861eaca4`.
Les mentions « non commité » ci-dessus décrivent l'état avant cette demande.

[Détail du lot 19](../2026-10-08-lint-restauration-session.md).
La session restaurée prend les types de la liste partagée des données
durables, sous forme partielle ; NPC prend ceux des fiches du magasin.
Web et horloge sont déjà compatibles avec leurs magasins après le schéma.
Les huit `any` sont retirés. Les champs transmis, y compris supplémentaires,
ne sont pas reconstruits ou filtrés. Déduplication avec dernière occurrence,
ordre de première apparition, données annexes, listes absentes/vraiment
vides et refus avant distribution d'une archive illisible sont conservés.
Le schéma et ses parties permissives restent : aucune nouvelle validation
des entités ou fiches NPC, aucun changement de format ou de persistance.

Lint global : **1 563 fichiers, zéro erreur et 313 avertissements**, contre 321.
Restent 309 `any` (87 applicatifs, 222 dans les tests), trois diagnostics de
mémoïsation et une directive inutile. Types, construction et **64 tests
ciblés dans sept fichiers** passent. Cinq nouveaux cas vérifient les doublons,
les listes absentes/vides, le chargement NPC/web/horloge via un pont simulé,
et le refus sans écriture d'une campagne malformée. **7 048 tests dans
548 fichiers** passent, un fichier et quatre tests ignorés.
Archives artificielles et vrais magasins sous jsdom, états remis en place
après chaque nouveau cas, aucun fichier réel ni réseau ni appareil sollicité.
Aucun scénario Electron lancé pour ces changements de types ; aucune donnée
réelle ni capture du manuel touchée. Règles et JSON initial inchangés ;
`git diff --check` propre.

**Lot 19 réalisé, validé et documenté, non commité : sept fichiers Codex**,
deux de code/tests et cinq documents. Dernier commit local **`59aba15a`**,
dernier poussé `861eaca4`.
Reprendre les quatre `any` de la migration persistante dans
`src/modules/music/useMusicStore.ts`, vérifiés dans le code, puis les autres
contrats applicatifs et les faux objets des tests. Mémoïsation et directive
gardent leurs lots ciblés. Préserver les changements de Claude.

## Commit de la restauration, puis vingtième lot : migration Music-OS

David demande **« commit et passe à l'étape suivante (GM-OS est éteint) »**.
Le lot 19 et ses documents sont commités sous **`b908bc92`**, sept fichiers
Codex sélectionnés explicitement, aucun changement de Claude inclus.
**Aucun push demandé ni exécuté** ; dernier poussé documenté : `861eaca4`.
Les mentions « non commité » ci-dessus décrivent l'état avant cette demande.

[Détail du lot 20](../2026-10-08-lint-migration-musique.md). La sélection
persistée Music-OS devient la source du contrat de migration, avec le
seul champ historique `lightLinkId` ajouté aux types réels des pads.
Les quatre `any` sont retirés. Version, anciennes versions tolérées,
priorité au nouveau champ, liens vides, données annexes, réglages et
états partiels restent. La conversion de type ne valide ni ne filtre
les données enregistrées. Les platines/actions restent hors persistance,
aucune lecture audio ni commande de matériel ajoutée.

Lint global : **1 564 fichiers, zéro erreur et 309 avertissements**, contre 313.
Restent 305 `any` (83 applicatifs, 222 dans les tests), trois diagnostics
de mémoïsation et une directive inutile. Types, construction, **147 tests
ciblés dans douze fichiers** passent, dont **17 nouveaux cas** de migration.
Le contrôle de sélection est resserré sur les données conservées et celles
de séance exclues ; les 17 cas sont rejoués au vert. **7 065 tests dans
549 fichiers** passent, un fichier et quatre tests ignorés ; diff propre.
Vraie fonction des options du middleware sur données artificielles, stockage
de session et cycle de ducking simulés, aucun fichier réel ni réseau ni
appareil sollicité. Aucun scénario Electron pour ce lot de types, aucune
donnée réelle ni capture du manuel touchée. Lint ciblé final propre,
règles et inventaire JSON initial inchangés.

**Lot 20 réalisé, validé et documenté, non commité : sept fichiers Codex**,
deux de code/tests et cinq documents. Dernier commit local **`b908bc92`**,
dernier poussé `861eaca4`.
Reprendre les migrations persistantes des dés et gemmes : deux `any` dans
`src/stores/useDiceStore.ts`, un dans `src/stores/useGemStore.ts`, vérifiés
dans le code. Puis les autres contrats applicatifs et les faux objets des
tests ; mémoïsation et directive gardent leurs lots ciblés.
Préserver les changements de Claude.

## Commit de Music-OS, puis vingt-et-unième lot : dés et gemmes

David demande **« commit et passe à l'étape suivante (GM-OS est éteint) »**.
Le lot 20 et ses documents sont commités sous **`fd585aaf`**, sept fichiers
Codex sélectionnés explicitement, aucun changement de Claude inclus.
**Aucun push demandé ni exécuté** ; dernier poussé documenté : `861eaca4`.
Les mentions « non commité » ci-dessus décrivent l'état avant cette demande.

[Détail du lot 21](../2026-10-08-lint-migrations-des-gemmes.md). Les migrations
persistantes des dés et des gemmes prennent `unknown` et les contrats réels
partiels de leurs magasins. Les trois `any` applicatifs sont retirés.
La version reste à 1 dans les deux magasins ; champs annexes, formules,
raccourcis personnalisés, identités et états partiels restent. La collection
de gemmes de version zéro garde son remplacement historique par les modèles.
Un état des dés absent en version zéro garde l'erreur existante ; aucune
nouvelle garde ni validation des contenus. Stockage réservé au MJ et
synchronisation des gemmes inchangés.

Lint global : **1 565 fichiers, zéro erreur et 306 avertissements**, contre 309.
Restent 302 `any` (80 applicatifs, 222 dans les tests), trois diagnostics de
mémoïsation et une directive inutile. Types, construction, **368 tests ciblés
dans 23 fichiers** et **21 nouveaux cas rejoués** passent. Vraies fonctions
des options du middleware, données artificielles, stockage de session simulé
en mémoire, aucun fichier réel ni réseau ni appareil sollicité. Aucun scénario
Electron pour ce lot de types, aucune donnée réelle ni capture du manuel
touchée. Lint ciblé final propre, règles et inventaire JSON initial inchangés.
**7 086 tests dans 550 fichiers** passent, un fichier et quatre tests ignorés ;
`git diff --check` propre.

**Lot 21 réalisé, validé et documenté, non commité : huit fichiers Codex**,
trois de code/tests et cinq documents. Dernier commit local **`fd585aaf`**,
dernier poussé `861eaca4`.
Reprendre les neuf `any` applicatifs des autres actions distantes, vérifiés
dans le code et le lint : audio (2), scènes (3), combat, dés, tables et tableau
blanc (1 chacun). Puis les autres contrats applicatifs et les faux objets des
tests ; mémoïsation et directive gardent leurs lots ciblés.
Préserver les changements de Claude.

## Vingt-deuxième lot : accélérer par groupes de contrats

David demande **« essaie de regrouper les erreurs "any" pour accélérer un peu
les corrections sans pour autant perdre en qualité »**, puis confirme GM-OS
fermé. Aucun commit ou push demandé. Le lot 21 reste non commité ; dernier
commit local **`fd585aaf`**, dernier poussé documenté `861eaca4`.

[Détail et cinq groupes de reprise](../2026-10-08-lint-lots-regroupes.md).
Le lot 22 réunit les six domaines d'actions distantes, les accès/expositions
globaux déjà déclarés, la comparaison récursive des états et le choix d'écran
web : **18 `any` applicatifs retirés**, plus trois dans le test de routage.
Les types existants servent de contrats, les valeurs reçues restent `unknown`.
Commandes, alias, charges, ordre de recherche, gardes et données persistées
restent. Les entrées invalides du test de routage restent essayées.

Types, construction et **765 tests ciblés dans 80 fichiers** passent.
Deux nouveaux fichiers ajoutent **22 cas** sur les vraies commandes et la
garde de relecture entre fenêtres, avec magasins/sorties simulés. Aucun réseau,
appareil ou profil réel sollicité, aucun scénario Electron pour ces types.
Lint global : **1 567 fichiers, zéro erreur et 285 avertissements**, contre 306.
Restent **281 `any` (62 applicatifs, 219 dans les tests)**, trois diagnostics
de mémoïsation et une directive inutile. Règles et JSON initial inchangés.
**7 108 tests dans 552 fichiers** passent, un fichier et quatre tests ignorés ;
`git diff --check` propre.

**Lot 22 réalisé, validé et documenté, non commité : 21 fichiers Codex**, 17 de
code/tests et quatre documents. Avec le lot 21 : **26 fichiers Codex non
commités** (trois documents communs). Reprendre les groupes Interfaces et
fiches (23), IA/fournisseurs (15), relais/archives (10), calcul/recherche/audio
(9), messages d'erreur (5), puis les tests. Chaque lot mutualise la validation
globale après les essais ciblés ; ne rejouer qu'en cas de modification ou échec.
`HubDiceDisplay.tsx` est modifié hors Codex : coordonner avant d'y écrire,
traiter les autres fichiers du groupe sans toucher à ce changement. Préserver
les changements de Claude.

## Vingt-troisième lot : interfaces et fiches

David demande **« commit et passe à l'étape suivante (GM-OS est éteint) »**.
Les lots 21–22 sont commités en deux sujets : **`093c4203`** (cinq fichiers,
migrations dés/gemmes et notes) puis **`6d22466d`** (21 fichiers,
commandes/synchronisation et trois documents communs). Les 26 fichiers Codex
en attente sont rangés ; aucun push demandé ou exécuté. Les mentions
« non commité » des sections précédentes restent l'historique avant cette demande.

[Lot 23, contrats, décisions et contrôles](../2026-10-08-lint-interfaces-et-fiches.md).
**22 avertissements `any` applicatifs retirés**, plus deux déjà désactivés
hors compteur. Les types réels des widgets, inventaire, jauges, santé,
traductions, navigation, chronologie, fiches et graphe sont repris.
Les écarts fonctionnels découverts sont explicités au § 1 bis du registre :
David choisit **« Aligner le formulaire sur les cinq catégories du modèle
(recommandé) »** ; les deux créations manuelles d'objets complètent
`weight/properties` ; le graphe social utilise l'API publique et règle ses
forces dès l'apparition du canevas. Pas de migration des données existantes.

**32 tests ciblés dans six fichiers**, dont **16 nouveaux cas**, types et
construction passent. Lint global : **1 572 fichiers, zéro erreur et 263
avertissements**, contre 285. Restent **259 `any` (40 applicatifs, 219 dans
les tests)**, trois diagnostics de mémoïsation et une directive inutile.
Règles et inventaire initial inchangés. **7 124 tests dans 556 fichiers**
passent, un fichier et quatre tests ignorés ; `git diff --check` propre.
Aucun profil réel, réseau ou appareil sollicité ; aucun scénario Electron
lancé pour ce lot, commandes du graphe et formulaires couverts en tests.

Lot 23 réalisé, validé et documenté, **28 fichiers Codex non commités**
(23 de code/tests, cinq documents), dernier local `6d22466d`, dernier poussé documenté
`861eaca4`. Reprendre **IA et fournisseurs (15)** : `AIService.ts` (8),
`src/modules/tactical-ai/useTacticalAIStore.ts` (3), `ForgeService.ts` (1),
`HueEngine.ts` (1), `electron/RAGEngine.ts` (2). Puis relais/archives (10),
calcul/recherche/audio (9), messages d'erreur (5), tests et diagnostics ciblés.
Un `any` supplémentaire reste dans le dé du Hub : `HubDiceDisplay.tsx`
était modifié hors Codex avant la session ; autorisation de reprise demandée,
aucune réponse reçue, fichier intact. Préserver les modifications de Claude.
