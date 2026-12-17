---
title: "Chantier — les archives de campagne : la campagne, et ses médias"
date: 2026-10-18
type: chantier
jeux: []
modules: []
---
# Chantier — les archives de campagne : la campagne, et ses médias

Ouvert le 2026-10-18. David, après avoir fini le scénario Blade Runner : *« au niveau de l'export,
je veux 2 choses, d'une part un export de tout ce qui concerne la campagne en elle-même, les pnj,
les trames, scène, lieux, wiki, etc... et d'autre part tout ce qui est média, light os, etc.... Je
veux pouvoir tout réimporter tel quel si je veux refaire jouer la campagne, ou alors réimporter les
média si je veux créer une nouvelle campagne dans le même univers et retrouver les media
réutilisables »*, puis : *« rédige le chantier et n'oublie pas la trame »*.

> ▶ **Repris le 19/10** (Codex ayant fini). **E0 fait** : l'export Obsidian ne prend plus que les
> PNJ, lieux et entrées du wiki de la campagne exportée (`ObsidianExportService.exportCampaign`,
> essai à deux campagnes). **E1 fait** : Sound et Light-OS entrent au registre des détenteurs
> (`services/purge/detenteursDeLaCampagne.ts`) — ambiances rendues communes ; tuiles réglées
> rendues communes, cases vides du râtelier retirées. **E3 fait** : le clonage réécrit
> **tous** les identifiants de ce que la copie emporte, dans les valeurs et dans les clés
> (`system/archive/clonerLaCampagne.ts`) — trame, graphe, relations, personnages (copiés pour la
> copie), rencontres, journaux, modules du jeu ; bibliothèques et PNJ d'ailleurs intacts. Un essai
> parcourt toute la copie : aucun identifiant de l'original n'y reste. **E2 fait** : l'archive
> `.gmos` emporte aussi les moments de storyboard, les réserves de table, les combats préparés de
> ses scènes, les favoris, le butin, les messages et les tuiles de Light-OS de son râtelier
> (`system/archive/satellitesDeLaCampagne.ts`, extraits et réinjectés sans toucher aux autres
> campagnes ; une archive ancienne qui n'en parle pas ne vide rien). Ambiances et playlists : seules
> celles de la campagne ; état des paquets : seuls les siens. Les PNJ d'autres campagnes ne partent
> plus, la relation vers eux est retirée de la copie (décision 2 du § 7). Le clonage suit (tuiles
> `SCENE_<campagne>_NN` renommées). Manuel 90 mis à jour. **E4 fait** : la stratégie `rejouer`
> (`system/archive/rejouerLaCampagne.ts`) clone puis efface le parcours (décision 1 du § 7) :
> séances, journaux, passages, scènes terminées, actes achevés, clôture, révélation des indices,
> messages, historique du butin, événements de chronologie nés d'une séance, état des paquets ;
> réserves de table à `{}`, donc **toutes** au départ. Toute campagne qui arrive demande désormais
> comment l'importer (« Importer telle quelle / Rejouer / Annuler », ou le résolveur en conflit) ;
> le choix se fait **avant** l'entrée des médias, qui sont étiquetés pour la campagne qui entre
> (défaut corrigé : annuler laissait des orphelins, remplacer désétiquetait les médias tout juste
> importés, une copie recevait ceux de l'original). Essais : `rejouerLaCampagne.test.ts`,
> `choixDeLImport.test.ts`. **E6 fait** : l'**aperçu** (`recensementDeLArchive.ts`, la même liste
> pour l'aperçu et le bilan) s'affiche dans la fenêtre de choix ; un **instantané** est écrit après
> le choix et avant toute écriture — garde mise en commun avec la purge
> (`SessionBackupManager.instantaneAvant`) : refusé ou non abouti, **rien n'entre** ; sans objet
> (aucune campagne), on avance et on le dit ; le **bilan** (sauvegarde, choix, version écrasée,
> décomptes, médias) part au journal de l'application et reste à l'écran de progression jusqu'à
> « Fermer ». Pilotes compris. **E5 fait** : l'archive des médias `.gmos-medias`
> (`system/archive/archiveDesMedias.ts`, pur ; `NexusService.exportMediasBundle` et
> `importerLArchiveDesMedias`) — médias du Media Hub de la campagne **et** ceux que ses pads
> désignent, ses ambiances et playlists **avec leurs fichiers audio**, ses tuiles Light-OS. Import
> dans une **campagne choisie** : un média garde son identifiant (étiqueté s'il est là, restauré
> sinon), les sons du disque entrent au hub (sans doublon nom + taille), ambiances, playlists et
> tuiles **copiées** pour la cible (identifiants gardés si la cible est l'origine), tuiles posées
> au même numéro ou à la première case libre, jamais sur une tuile réglée. Même garde que l'import
> d'une campagne (choix, instantané, bilan). Pont Electron : extension, sélecteurs, table des types
> audio commune (le `.gmos` rendait l'audio en `application/octet-stream`). Bouton dans le
> panneau de la campagne. Essais : `archiveDesMedias.test.ts`, `importDesMedias.test.ts`.
>
> **Image-OS ajouté le 19/10** (décision de David, option 2) : ce que la campagne **utilise** —
> images et diaporamas appelés par ses moments, images dont le média est étiqueté pour elle,
> dossiers qui les rangent (parents compris). À l'import, Image-OS reçoit ce qui manque et **rien
> n'y est remplacé** (`completerImageOs`) : sa bibliothèque est commune.
>
> **⛔ Décision de David, 19/10 — le reste ne s'archive pas** : réglages et brouillard des cartes,
> paquets de cartes, tables aléatoires, calendriers, ambiances et playlists sans étiquette.
> *« Tout le reste n'est pas vraiment lié à une campagne et donc doit rester et ne pas être
> archivé. »* Le § 5 B est clos sur ce point.
>
> **⛔ Deck-OS, décision de David, 19/10** : *« ne fait pas partie de la campagne mais plus du
> système/driver »*. Il partait avec le `.gmos` (définitions, état, et un essai de copie des
> images que le pont écartait : chemins relatifs) et **remplaçait** les paquets du poste à
> l'import. Désormais : retiré du `.gmos`, ignoré à l'import d'une archive ancienne, et emporté
> par le `.gmos-driver` (`NexusDriverState.paquets`, définitions du jeu seulement ; à l'import il
> s'ajoute sans remplacer). L'état des paquets ne voyage plus nulle part. Au passage : cloner un
> pilote perdait son bestiaire — corrigé. ⚠️ Limite connue, héritée du `.gmos` : l'import
> charge toute l'archive en base64 dans un seul message IPC — une archive de centaines de Mo de
> musique pèsera en mémoire.

> **Premier essai de David, 19/10 au soir** (export depuis l'instance de test, sans médias) : les
> deux archives sont bien formées, Deck-OS absent comme voulu — mais **aucun des deux exports n'a
> dit** que 125 médias désignés manquaient, et 4 cases vides de Light-OS partaient. Corrigé : un
> **bilan à l'export** (`.gmos` et `.gmos-medias`) compte les introuvables par usage
> (`direLesIntrouvables`, `collectAssetPaths(state, usages)`), et seules les **tuiles réglées**
> partent dans l'archive des médias.

> **Second essai de David, 19/10 au soir**, sur l'instance de test garnie de quelques médias
> (« À la claire fontaine ») : le `.gmos` emporte ses 4 médias (deux portraits de PNJ, le portrait
> d'un personnage, une musique reconnue `audio/mpeg`), rien d'introuvable ; le `.gmos-medias` ses 4
> médias étiquetés et sa playlist. Import fait ensuite — David : *« ok ça fonctionne »*.
> **Question ouverte** : l'archive des médias ne prend que les médias **étiquetés** (et ceux des
> sons et d'Image-OS) ; un portrait de PNJ non étiqueté part dans le `.gmos` mais pas dans le
> `.gmos-medias`. Proposé : y ajouter tout ce que la campagne **utilise**.
> **Tranchée par David le 06/12/2026** : « Ajouter ce qu'elle utilise ». Fait le même jour (registre
> § 323, [spécification](2026-12-06-archive-des-medias-utilises.md)) : l'archive des médias lit la
> liste de l'archive de campagne (`collectAssetPaths`) et emporte ses médias du Media Hub, étiquetés
> ou non ; le bilan dit combien partent sans étiquette.

**Les décisions du § 7 sont prises ; E0 à E6 sont codés et essayés par David le 19/10 (instance de
test).** Cette page dit ce qui existe, ce qui manque, ce que je propose, et les décisions
à prendre. Inventaire fait dans le code le 18/10 (chemins et lignes cités, à revérifier avant de
coder : le code bouge).

---

## 1 · Ce qui existe déjà : l'archive Nexus (`.gmos`)

Le bouton « Export Nexus » de la fiche de campagne (`CampaignDetails.tsx:51`) et de la
bibliothèque (`CampaignLibrary.tsx:114`) produit un zip `.gmos` : `manifest.json`, `state.json`,
`assets/{profiles,maps,decks,misc}` (`src/modules/system/archive/NexusService.ts`, 1 755 lignes ;
`electron/nexus_bridge.ts` ; format dans `nexus.types.ts`). L'import (`importBundle`, `:1511`)
remet chaque média au Media Hub sous un identifiant neuf, rattaché à la campagne, puis réécrit les
références (`remapPaths`, `:1004`) ; sur un conflit, il propose **remplacer, cloner ou annuler**.

| Ce que `scrapeCampaignData` (`:218`) emporte | Remarque |
| :--- | :--- |
| la campagne (dont la fiche du groupe, le fond, **la disposition de la trame** : `organisationDeLaTrame`, `stylesDesLiensDeTrame`, `dispositionPrecedenteDeTrame`) | `campaign.types.ts:243-245` |
| séances, lieux (atlas), wiki, chronologie, indices | filtrés par `campaignId` |
| **actes et scènes** (la trame), rencontres préparées | filtrés par `campaignId` |
| journaux de séance portant la campagne | les anciens sans `campaignId` restent |
| PNJ de la campagne, et ceux d'autres campagnes liés par relation (secrets du meneur vidés) | `:154` |
| personnages des joueurs de la campagne | |
| paquets de cartes **du système** ; pilotes et fiches personnalisés ; modules du jeu | |
| **toutes** les ambiances sonores et **toutes** les playlists | pas seulement celles de la campagne (`:306`) |
| les médias, en option (`includeAssets`) : `m-…` du Media Hub en base64, fichiers du disque copiés | |

À côté : l'**export Obsidian** (`ObsidianExportService.ts`), du Markdown pour le coffre, **pas
réimportable** — et défectueux : il reçoit **tous** les PNJ, lieux et entrées du wiki, sans filtre
par campagne (`crossDomainHelpers.ts:247`).

---

## 2 · Ce qui appartient à une campagne — et où cela vit

| Donnée | Clé de rattachement | Rangement | Dans Nexus ? |
| :--- | :--- | :--- | :---: |
| campagne, séances, messages, PNJ, personnages, lieux, chronologie, wiki, indices, **actes, scènes**, rencontres, butin | `campaignId` | magasin de session (IndexedDB `gmos-state-db`) | oui, sauf **messages** et **butin** |
| journaux de séance | `campaignId?` | `journal-os-storage-v2` | oui (ceux qui la portent) |
| **moments de storyboard** (une scène y renvoie : `momentDeStoryboardId`) | `campaignId` | `gm-os-storyboard-storage` | **non** |
| réserves de table (Traque, Impulsion…) | `reserves[campaignId]` | `gmos-ressources-de-table` | **non** |
| combats préparés d'une scène | `combatsGares[sceneId]` | `gmos-combat-storage` | **non** |
| favoris | `campaignId?` | `gm-os-favorites-storage` | **non** |
| playlists de Music-OS | `campagneId?` | `gmos-music-storage` | toutes, sans filtre |
| ambiances de Sound | `campagneId?` | `gm-os-sound-storage` | toutes, sans filtre |
| tuiles de **Light-OS** | `campagneId?` | `gm-os-light-storage-v1` | **non** |
| modules du jeu (état par campagne) | `campagnes[campaignId]` | processus principal | oui |

La liste officielle des détenteurs d'une campagne (`services/purge/detenteursDeLaCampagne.ts`,
pour la purge) **oublie Sound et Light** : à compléter, et à réutiliser ici — *une seule liste de
ce qui appartient à une campagne*, pour purger comme pour archiver.

## 3 · Ce qui appartient à un univers, ou à personne

| Donnée | Rattachement | Rangement |
| :--- | :--- | :--- |
| médias du Media Hub (`m-…`, blob) | `campaignIds[]` (étiquettes) | IndexedDB `gmos-media-db` ; miroir disque `userData/backups/medias` |
| Image-OS : images, dossiers, **diaporamas** | aucun | `gmos-image-storage` (chemins absolus ou adresses) |
| fichiers de Music et de Sound | aucun (chemins absolus) | sur le disque de David |
| cartes : réglages, zones, **brouillard** | `mapUrl` | `gmos-map-storage`, IndexedDB `gmos-fog-data` |
| paquets de cartes (Deck-OS) et leurs images | `systemId` | `assets/decks/<système>/…` |
| tables aléatoires (Table-OS) | univers | `databases/tables/<univers>/*.json` |
| calendriers (Clock-OS) | aucun | `databases/calendars` |
| bestiaire | `jeuId` | `gmos-bestiaire-storage` |
| Voice, Ulanzi, Ambient, tableau blanc | aucun | stockage local |

---

## 4 · La trame — ce qu'il faut emporter, et ce que le clonage casse

La trame d'une campagne, c'est :
- les **actes** (`Acte` : titre, résumé, notes, ordre, achevé) et les **scènes** (`Scene`,
  `trame.types.ts:159`) : titre, résumé, notes, origine (préparée, improvisée), importance,
  description narrative, enjeux, répliques, idées musicales, cosms ;
- le **parcours réel** : les **passages** de chaque scène (`PassageDeScene` : début, fin, séance),
  `termineeLe`, `ecarteeDeLaChronique` — ce qui a été joué, quand, et à quelle séance ;
- la **forme du graphe** : enchaînements entre scènes (`enchainements[].vers`), positions,
  trajets et styles des liens, disposition précédente — rangés **sur la campagne** ;
- les **liens vers le reste** : `lieuId`, `entiteIds` (PNJ), `personnagesIds`, `indiceIds`,
  `momentDeStoryboardId`, `morceauxIds` (musique), `battlemapIds` / `battlemapsRetirees`,
  `noteObsidian` (un chemin du coffre), et, ailleurs, les combats préparés (`combatsGares[sceneId]`).

**Export « tel quel » : déjà presque complet** (actes, scènes, disposition sur la campagne). Il y
manque ce que la trame **désigne** sans l'emporter : les moments de storyboard, les combats
préparés, et — pour les morceaux et battlemaps — la certitude que leurs références se réécrivent à
l'import (à éprouver).

**Clonage (rejouer en copie) : cassé pour la trame.** `applyResolutionToState` (`:1389`) donne de
nouveaux identifiants à tout, mais ne réécrit, dans les scènes, que `acteId`. Restent pointés
vers **l'original** : `lieuId`, `entiteIds`, `indiceIds`, `enchainements[].vers`,
`passages[].seanceId`, `momentDeStoryboardId`, `battlemapIds` ; et sur la campagne copiée, les
positions et trajets du graphe, **indexés par identifiant de scène**. Une copie montrerait donc
une trame sans liens, un graphe en vrac, des scènes sans lieu ni PNJ. Il faut **une table de
correspondance unique** ancien → nouvel identifiant, appliquée à **tous** les champs qui en
portent (et aux relations entre PNJ, aux personnages, aux rencontres, aux journaux, aux modules du
jeu, que le clonage oublie aussi).

**Rejouer, c'est aussi remettre à zéro** : une campagne qu'on refait jouer ne doit pas arriver avec
les passages, les scènes terminées, les séances et les journaux de la première fois. À décider
(§ 7) : un import « à rejouer » qui garde la préparation (actes, scènes, enchaînements, graphe,
PNJ, lieux, indices, storyboard) et **efface le parcours** (passages, `termineeLe`, séances,
journaux, réserves de table, combats en cours).

---

## 5 · La proposition : deux archives

**A. L'archive de campagne** (`.gmos`, Nexus étendu) — *tout ce qui fait la campagne*, médias cités
par référence :
- ce que Nexus emporte déjà (§ 1), **plus** : moments de storyboard, réserves de table, combats
  préparés, favoris, butin, messages ; les playlists, ambiances et tuiles Light-OS **de cette
  campagne seulement** (plus les autres) ;
- les états de paquets de cartes **de ses paquets seulement**.

**B. L'archive des médias et ambiances d'un univers** (nouvelle, `.gmos-medias`) — *ce qui se
réutilise d'une campagne à l'autre* :
- médias du Media Hub étiquetés avec la campagne (ou choisis), Image-OS (images, dossiers,
  diaporamas), réglages et brouillard des cartes ;
- playlists, ambiances sonores, tuiles Light-OS, **avec leurs fichiers** (copiés depuis le disque) ;
- paquets de cartes du système et leurs images ; tables aléatoires et calendriers de l'univers.

**Trois imports** :
1. **Tel quel** — A puis B : la campagne revient identique (identifiants conservés ; refus, ou
   « remplacer », si elle existe déjà).
2. **À rejouer** — A en copie : nouveaux identifiants partout, **trame réécrite en entier**, et
   parcours effacé (selon § 7) ; B si les médias manquent sur ce poste.
3. **Médias seuls dans une nouvelle campagne** — B : tout revient dans les bibliothèques,
   **étiqueté pour la campagne choisie**, sans rien de l'ancienne campagne.

Chaque import : **sauvegarde avant d'écrire**, aperçu de ce qui va entrer, rien d'écrasé sans le
dire.

---

## 6 · Les lots proposés

| Lot | Quoi | Taille |
| :--- | :--- | :--- |
| **E0** | L'export Obsidian filtré par campagne (correction du défaut) | petit |
| **E1** | Une seule liste des détenteurs d'une campagne (purge **et** archive), Sound et Light compris | petit |
| **E2** | L'archive de campagne complète : storyboard, réserves, combats préparés, favoris, butin, messages ; playlists, ambiances et Light **de la campagne** ; états de ses seuls paquets | moyen |
| **E3** | **Le clonage juste** : une table de correspondance ancien → nouveau pour tous les identifiants, appliquée à la trame entière (scènes, enchaînements, passages, graphe, storyboard, battlemaps), aux relations, personnages, rencontres, journaux, modules du jeu | moyen |
| **E4** | L'import « à rejouer » : la préparation gardée, le parcours effacé | petit, après E3 |
| **E5** | L'archive des médias et ambiances d'un univers (`.gmos-medias`) : export, import dans une campagne choisie, fichiers audio et Light compris | grand |
| **E6** | Aperçu avant import, sauvegarde avant écriture, journal de ce qui est entré | moyen |

Ordre proposé : E0 → E1 → E3 (le plus fragile, le plus utile pour rejouer) → E2 → E4 → E6 → E5.

## 7 · Les décisions à prendre

1. **Rejouer** : qu'efface-t-on ? Passages et scènes terminées, sûrement ; séances et journaux ?
   réserves de table remises au départ ? fiches des personnages gardées, ou personnages laissés de
   côté (nouveaux joueurs) ?
2. **Les PNJ d'autres campagnes** liés par relation : les emporter (comme aujourd'hui, secrets
   vidés) ou couper le lien ?
3. **Les médias de l'archive B** : tous ceux étiquetés pour la campagne, ou un choix dans une liste
   au moment d'exporter ?
4. **Les fichiers audio** (Music, Sound) : les copier dans l'archive (lourd, mais complet), ou
   seulement leurs chemins (léger, ne marche que sur ce PC) ?
5. **Une ou deux archives à l'export** : deux boutons, ou un seul qui produit les deux fichiers ?
6. **Le nom** de l'archive B : `.gmos-medias` ? `.gmos-univers` ?

### Les décisions de David — 18/10

1. **Rejouer** : on **efface les séances et les journaux** (et donc le parcours : passages, scènes
   terminées) ; on **garde les personnages** ; les **réserves de table reviennent à leur valeur
   de départ**, comme à « Nouveau scénario » (réponse de David, 19/10).
2. **PNJ d'autres campagnes** liés par relation : **on coupe le lien** — ils ne partent plus.
3. **Archive des médias** : **tous ceux de la campagne**.
4. **Fichiers audio** : **copiés dans l'archive**.
5. **Deux boutons** à l'export.
6. L'archive des médias s'appelle **`.gmos-medias`**.

### Les décisions de David — 19/10

7. **Image-OS** entre dans l'archive des médias : ce que la campagne **utilise** (option 2).
8. **Le reste ne s'archive pas** — cartes (réglages, brouillard), tables, calendriers, ambiances et
   playlists sans étiquette : *pas liés à une campagne*.
9. **Deck-OS appartient au système** : ses paquets partent avec le pilote, plus avec la campagne.
10. **Rejouer**, deux choix confirmés tels que codés : **toutes** les réserves de table reviennent
    au départ (pas seulement celles que « Nouveau scénario » remet) ; les **combats préparés** et
    l'**état des modules du jeu** sont gardés tels quels.

## 8 · Garde-fous

- ⛔ Jamais éprouvé sur les données de David : **instance jetable** (`npm run repetition`, profils
  `e2e/`), campagnes fictives, puis une archive de Blade Runner importée **dans** l'instance jetable.
- Un import écrit **après** une sauvegarde automatique, et dit ce qu'il a écrit.
- Les essais de bout en bout : exporter → importer tel quel → comparer ; cloner → vérifier que
  **chaque** identifiant de la trame désigne la copie (un essai qui parcourt tous les champs
  d'identifiant, pour qu'un champ ajouté plus tard ne s'oublie pas en silence).

**En attendant** : l'export Nexus actuel, médias compris, garde déjà la campagne Blade Runner
(trame comprise) — sans storyboard, réserves, Light-OS ni combats préparés. Ne pas cloner une
campagne avant E3.
