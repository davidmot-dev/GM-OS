---
title: "Pendragon — PDR-M4 à PDR-M6, 03/12/2026"
date: 2026-12-03
type: chantier
jeux: ["Pendragon"]
modules: ["Modules-du-jeu"]
---
# Pendragon — PDR-M4 à PDR-M6, 03/12/2026

> David : « fait les modules PDR-M4 à PDR-M6 ».
> État : réalisé et vérifié automatiquement ; livré en 2.4.0, essai David attendu. Aucun commit.

## État relu

PDR-M1 à M3 viennent d’être livrés en 2.3.0 (§ 310), sans commit. M4 existe déjà en bloc dans
Combat-OS, livré/essayé (§ 309, `2026-12-02-ecurie-pendragon.md`). Cette demande donne à M4 une
entrée dédiée dans le catalogue : les cinq chevaux et leurs champs restent ceux de la fiche,
lus par le combat monté existant. M5/M6 correspondent aux propositions de la synthèse.

Les fichiers modifiés lors de M1 à M3 appartiennent à ce même travail, pas à un autre écrivain.
Dernier commit relu : `fa8cdef1`. Les modifications NOC, autres exports et autres documents
présents avant ce travail restent hors périmètre. Branche production, aucun git qui écrit.

## Sources et décisions

- Livre du Joueur v1, 258 pages : parenté/Gloire p. 40–43, particularités p. 52, héritier p. 54–59,
  combat monté p. 139–151, chevaux p. 180–187. Copie OneDrive déjà identifiée ; registre `livres.json` lu.
- Livre du Maître v1, 242 pages, trouvé dans le même dossier local. Décalage vérifié : PDF = imprimée +4.
  Festins/Engouement p. 37–44, tournois/joutes p. 51–59, visite à la cour p. 59–63. Pas de PDF ajouté
  au corpus ni au pilote ; extraits de travail dans le dossier joint.
- Gloire parentale : quart de celle du parent chevalier au moment des 14 ans de l’enfant (ou au décès),
  maximum 4 000 ; si deux parents chevaliers, prendre la valeur la plus élevée (Joueur p. 40).
  La Gloire actuelle d’un parent vivant n’est pas automatiquement celle de cette date historique.
- Biens, terres, armoiries, reliques et particularités : décisions MJ et sources explicitement conservées.
  « Doué » n’est pas transmissible tel quel (p. 52). Aucun héritage juridique automatique ni transfert
  de possessions entre deux fiches sans décision.
- M6 : une joute de tournoi utilise la table 3.17 du Maître, distincte d’une charge de bataille.
  Les duels mortels restent au combat monté existant. Les combats de mêlée complets restent à Combat-OS.
- Le dessin Pendragon retenu par David (« c’est bon continue ») reste celui des six registres : même
  cadre, sélection du chevalier, cartes et formulaires, bilan latéral. Réutilisation des composants
  livrés ; pas de nouvelle composition graphique, pas de nouveau thème ou police distante.
- L’autorisation « Non, GM-OS est fermé » reste valable : aucun essai ou redémarrage signalé depuis.
  Si David annonce un essai, réinterroger avant toute nouvelle écriture dans src/electron.

## Le quoi

### PDR-M4 · Écurie et combat monté

Le MJ ouvre l’écurie du chevalier depuis Modules du jeu, choisit une des cinq montures, consulte
ses caractéristiques, sa santé et ses soins, puis examine le changement avant application. Le
combat monté et le bloc de Combat-OS lisent immédiatement les mêmes champs. La tablette reçoit
la lecture de ses propres chevaux, sans droit de modifier une autre fiche. Aucun cheval autonome
ni second magasin de santé n’est créé.

### PDR-M5 · Famille et succession

Le MJ tient une lignée : membres, dates, liens parent/enfant/conjoint, alliances et inimitiés,
événements publics et notes privées. Des membres peuvent être liés aux personnages de campagne.
Le joueur consulte sa lignée et propose des précisions dans son propre dossier. Les liens ne peuvent
pas créer un cycle d’ascendance et un changement de statut ne supprime aucun personnage.

Pour une succession, le MJ choisit l’héritier, les valeurs historiques des parents, le rôle et la
particularité transmise, les décisions sur les biens, puis prépare une fiche. Une confirmation au
poste crée une **nouvelle fiche à compléter**, sous le joueur du prédécesseur ; l’ancienne fiche et
la chronique restent intactes. Le module prépare les éléments familiaux, il ne remplace pas le
processus complet de création d’un personnage ni n’en copie toutes les compétences du parent.

### PDR-M6 · Tournois et vie de cour

Le MJ prépare un événement, ses participants et conditions d’entrée. Il peut jouer un tournoi
abrégé (deux oppositions distinctes, résultat puis blessures cumulées) ou conserver les passes de
joute avec les résultats de la table 3.17, scores, éliminations et récompenses. Les conséquences
de chute, blessure et collision sont explicites ; aucun nouveau moteur de combat n’est créé.

Pour un festin, le MJ prépare taille/tours/convives, placement par test de Gloire, vêtements et
Engouement. Chaque tour conserve les événements et les décisions. Les cartes physiques peuvent
être référencées avec leur modificateur et statut d’hôte ; pas de copie complète du paquet ni
automatisation aveugle de leur texte. Les autres activités (commérer, flirter, jouer, ripaille)
utilisent les tests du livre. Les récompenses de fin distinguent Engouement initial et gagné,
le plafonnent par l’ATT et ne récompensent qu’un gagnant du bonus (départage par Gloire).
Le joueur ne lit pas les notes, oppositions cachées ou intentions de fiche privées du MJ.

### Critères vérifiables

- C1 · Trois entrées nouvelles compatibles Pendragon, manifestes/vues MJ et joueur ; ancien pilote
  sans références préservé — catalogue, hôte, archive.
- C2 · États/commandes stricts, bornés, version inconnue conservée/refusée, aucune mutation sur erreur — moteurs.
- C3 · M4 lit les cinq chevaux et la monture du jour réels ; soins/blessures/types/épuisement utilisent
  les fonctions existantes et les mêmes champs que Combat-OS — moteur/raccord et essai David.
- C4 · M4 n’efface pas un autre cheval ou un changement concurrent ; contrôle des champs avant/après,
  reçu et reprise sans second gain — tests de port et natifs.
- C5 · Famille : liens typés, personnes nommées, dates et chronologie cohérentes, aucun cycle de filiation — moteur.
- C6 · Notes familiales privées absentes des projections joueur ; un joueur ne propose que dans sa lignée — projections.
- C7 · Calcul de Gloire parentale daté, bon parent, quart/plafond, particularité non inventée ; biens et « Doué »
  soumis au MJ — moteur.
- C8 · Création d’héritier confirmée au poste, sous le bon joueur/campagne/pilote ; ancienne fiche intacte,
  création idempotente et reçue durablement ; aucun clone complet des statistiques parentales — raccord.
- C9 · Tournoi abrégé : NDT et deux tests distincts, Gloire et dommages indépendants, pas d’armure contre les
  blessures cumulées ; les récompenses ne sont versées qu’une fois — tables/tests.
- C10 · Joutes de tournoi distinctes des charges : oppositions, lances, trois passes/points ou désarçonnement,
  égalités et échecs critiques selon table ; résultat conservé, pas de relance opportuniste — moteur.
- C11 · Adversaires des tables seulement pour la période couverte ; autres périodes/conditions réglées par le MJ — tests/UI.
- C12 · Festin : taille/tours minimum, placement, vêtements, ATT/Engouement/notoriété, capacité de cartes et
  événements d’hôte ; choix/effets conservés par tour — tables/tests.
- C13 · Fin de festin : Gloire d’Engouement gagné seul, plafond de base et bonus unique, départage ; aucune seconde
  distribution — moteur.
- C14 · Scores, rencontres, événements et notes persistent ; les joueurs ne reçoivent que les informations
  publiques et leur dossier autorisé — projections, hôte, export/import.
- C15 · Toute conséquence sur fiche passe par l’écrivain natif au poste, avec conflit/refus/reçu/relecture ;
  aucune tablette n’écrit la fiche — tests natifs et reprise.
- C16 · Cadre visuel Pendragon déjà retenu, boutons ≥44 px, 360/768/1180/1440 sans débordement ni ressource distante — captures.
- C17 · Pilote 2.4.0, mêmes ID/gabarit, anciennes références conservées et M4 à M6 ajoutées, archive livrée dans
  Export Dirvers/corriges — schéma/comparaison.
- C18 · Manuel 53/54, registre, synthèse et reprise actualisés ; essais automatisés et essais David distingués.

### Conservé et hors champ

Écurie sur fiche ; lignées, préparation de succession, chroniques, événements, passes, tours et résultats
dans l’état privé de campagne. Reçus et liens de création survivent à la sauvegarde et l’export.
Hors champ : simulation complète de domaines, héritage juridique automatique, générateur intégral de
personnage, nouveaux suppléments absents, combat autonome des chevaux, batailles complètes et nouveau
service réseau. Aucun accès aux données personnelles de David ou installation.

## Le comment — ancres lues

`outils/pendragon/modules/{commun,hiver,passions,honneur}.ts` fournit schémas, reflets, intentions et
projections ; `raccordPendragon.ts`/`raccordNatifPendragon.ts` les contrôles du poste, campagne,
`updateCharacter`, reçu, relecture puis acquittement. Étendre explicitement la liste des modules/reçus
aux trois nouveaux IDs et les champs autorisés aux états simples de monture connus, sans écriture générique.

Nouveaux moteurs `ecurie.ts`, `famille.ts`, `cour.ts` et manifestes, règles de tournois/festins séparées.
Réutiliser `lireLeCheval`, `lireLeDestrier`, `blesserLeDestrier`, `semaineDuCheval`, `premiersSoins`,
`epuisement`, `pansage`, `jugerPendragon`, `opposerPendragon`. Un seul état réel des chevaux.

M5 : `addCharacterToPlayer` est l’écrivain existant de création ; le module ne le possède pas. Le raccord
poste contrôle le parent/le propriétaire/la campagne, crée avec un reçu et une fiche préparée, relit la
persistance avant acquittement. Une reprise retrouve le reçu avant toute nouvelle création. Une clé de
métadonnées structurée nouvelle, si nécessaire, sera déclarée dans `donneesDeFiche.ts` et testée.

Catalogue/registre/vues : ajout explicite à côté des trois existants. `VuesPendragon` réutilise le même
cadre et `Formulaire`/`Bilan` ; M5 dispose d’un bilan de création adapté. Aucun CSS global ni nouvelle
surcouche. Le poste seul écrit ; le contexte d’hôte reste l’autorité des identités et des accès.

## Tâches et essais

- [x] T1 · Sources/tableaux relus en image (Maître p. 39–42, 44, 53, 57–58) — C7/C9–C13.
- [x] T2 · M4 moteur/manifestes sur lecteurs et règles d’écurie existants — C2–C4.
- [x] T3 · M5 lignée, droits, liens, chronique et succession préparée — C2/C5–C7.
- [x] T4 · M6 règles et moteur tournois/joutes — C2/C9–C11.
- [x] T5 · M6 festin/Engouement/résultats — C2/C12–C13.
- [x] T6 · Raccord M4/M6 et création M5 avec reçus/persistance — C4/C8/C15.
- [x] T7 · Catalogue, registre et trois vues dans le cadre retenu — C1/C6/C14/C16.
- [x] T8 · Hôte réel sur stockage fictif, rôles, reprise/export/import/retrait — C2/C14/C15.
- [x] T9 · Pilote 2.4.0 et contrôle d’archive — C17.
- [x] T10 · 558 tests/61 fichiers, `tsc -b` et build ; 32 captures hors ligne — C1–C17.
- [x] T11 · Manuel/synthèse/registre/preuves/note — C18 ; essai humain restant explicite.

## Analyse avant réalisation

Chaque critère possède une tâche et une preuve. Les actions écrivent des intentions durables, et
les créations sont contrôlées avant tout nouvel ajout. Pas de partage d’un moteur de combat privé,
pas de copie de cheval ni de parent, pas de transfert de biens présumé. Les particularités des joutes
et les ambiguïtés de certaines tables seront visibles au MJ ; pas d’extension silencieuse à une autre
période. Le feu vert de réalisation est la demande présente ; les choix visuels sont conservés.

Tables vérifiées : les tailles régionales/royales partagent la plage aléatoire 19–20 ; leur choix
reste au MJ, pas de répartition inventée. La valeur des trophées n'est pas une somme versée.
Au festin, le cumul d'événements est séparé des vêtements et des bonus de siège. La formule p. 44
donne (11+8)×3+25 = 82 ; l'exemple imprimé annonce 76. La formule et la table font foi dans le
calcul proposé, avec cette divergence visible. Une égalité parfaite pour le bonus exige décision MJ.

## Livraison et preuves

Pilote : `Export Dirvers/corriges/Pendragon-2.4.0.gmos-driver`, mêmes identifiants et 452 champs,
2.3.0 conservée. Moteurs et manifestes dans `outils/pendragon/modules/`, raccord/vues dans
`src/modules/modulesDuJeu/pendragon/` ; registres explicites. Une seule clé structurée ajoutée :
`__successionPendragon`, reçue dans la nouvelle fiche ; jamais d’écriture sur le prédécesseur.

M4 complète les valeurs par défaut à zéro lors du choix de type, sans écraser un ajustement positif.
Soins : qualification Équitation 15+ examinée par le MJ, une référence de blessure par tentative.
M6 : les pertes abrégées sont un bilan distinct de la Gloire, sans nouvelle case de premiers soins.
Les conséquences des joutes détaillées restent affichées pour traitement dans Combat-OS, pas un
second moteur de blessures. Une annulation sans application rend une récompense reproposable,
en conservant les résultats ; un reçu déjà présent impose l’acquittement appliqué, sans double gain.
La tentative de céder sa place est conservée une fois par festin, afin de ne pas répéter le test.

Vérifications : `output/pendragon-m4-m6/verification-vitest.json` (558 tests, 61 fichiers),
`verification-build.json` (code 0, `npm.cmd run build` incluant `tsc -b`), `verification-pilote.json`,
`recette/verification-visuelle.json` (32 captures, quatre largeurs/deux rôles, sans réseau/débordement,
boutons ≥44 px). Tests ciblés sur modules/hôte, anciens modules, écurie/destrier/soins, clés de fiche
et archive ; pas la suite complète du dépôt. Captures relues visuellement, dont téléphone joueur.

**Essai humain restant** : réimport avec Remplacer, véritables pupitres Electron, Hub physique,
redémarrage et aller-retour `.gmos` par l’interface, selon [LIRE-MOI](../../output/pendragon-m4-m6/LIRE-MOI.md).
Le dessin est réutilisé sans nouvelle génération Stitch. Aucun service lancé, aucun paquet installé,
aucun profil personnel ouvert, aucun git qui écrit.
