---
title: "Clock-OS voyage avec la campagne — spécification, 12/12/2026"
date: 2026-12-12
type: chantier
jeux: []
modules: ["Clock-OS"]
---
# Clock-OS voyage avec la campagne — spécification, 12/12/2026

> Demande de David (12/12) : « Spécifie le chantier Clock-OS qui voyage avec la campagne », après
> le point du registre où ce constat était recommandé (perte de données possible).
> Constat d'origine : registre § 1 bis du 07/12/2026, trouvé pendant le chantier § 331 (Clock-OS,
> instruments par pilote), et laissé hors de ce chantier par décision de David (dossier
> [`2026-12-05-clock-os-instruments-par-pilote.md`](2026-12-05-clock-os-instruments-par-pilote.md),
> § 0, point 2 : pas d'étage « défaut de la campagne » pour **le choix de l'instrument**).
> État : **livré, essai validé par David le 20/12/2026** — T1 à T10 faits ; registre § 350.

## Ce qu'on a trouvé en lisant le code (12/12)

- Clock-OS range tout dans **un seul stockage local du meneur, le même pour toutes les
  campagnes** : les jauges, l'heure ou la date du monde, le calendrier choisi et la bibliothèque des
  calendriers, le minuteur, les visibilités, les instruments, la sonnerie.
- **Changer de campagne garde les jauges de la précédente.** Les tablettes et le Player Hub
  reçoivent alors les jauges publiques d'une autre partie.
- **L'export `.gmos` n'emporte rien de Clock-OS** : une campagne réimportée ailleurs, ou après une
  réinstallation, arrive sans ses jauges ni sa date.
- ⚠️ **La sauvegarde complète et la sauvegarde automatique ne gardent que l'heure** : elles passent
  toutes deux par la même fonction, qui n'écrit de Clock-OS que l'horodatage. **Les jauges et les
  calendriers ne sont dans aucune sauvegarde aujourd'hui** ; s'ils disparaissent du stockage local,
  rien ne les rend. C'est la raison de traiter ce chantier avant les autres constats.

## Le quoi

### Parcours

1. **En séance, changer de campagne.** David ouvre « Campagne A » : Clock-OS montre les jauges de A,
   la date du monde de A, le calendrier de A. Il ouvre « Campagne B » : il voit celles de B, et
   rien de A. Il revient à A : tout est comme il l'avait laissé, jauge par jauge, segment par
   segment.
2. **À la table.** Après le changement, les tablettes, le Player Hub et l'afficheur montrent les
   jauges publiques et l'horloge de la campagne ouverte, jamais celles d'une autre.
3. **Emporter une campagne.** David exporte A en `.gmos`, l'importe sur une autre machine (ou après
   une réinstallation) : les jauges, la date du monde et le calendrier choisi arrivent avec elle.
4. **Se relever d'une perte.** La sauvegarde automatique contient les horloges de toutes les
   campagnes ; une restauration les rend.
5. **Le premier lancement après la mise à jour.** Les jauges d'aujourd'hui ne sont pas perdues
   [À TRANCHER : où elles vont].
6. **Une campagne neuve** démarre sans jauge, à l'heure réelle, sans calendrier choisi.

### Critères d'acceptation

- C1 · Changer de campagne remplace les jauges, la date du monde et le calendrier choisi par ceux de
  la campagne ouverte ; revenir rend exactement l'état laissé — essai.
- C2 · Une jauge créée, avancée ou supprimée dans A ne change rien dans B — essai.
- C3 · Après un changement de campagne, les tablettes et le Player Hub reçoivent les jauges
  publiques de la campagne ouverte et plus aucune de l'ancienne — essai (transport), e2e si le
  relais entre fenêtres est touché.
- C4 · L'export `.gmos` porte les horloges de la campagne ; l'import les rend sous la campagne
  importée, y compris quand l'import la clone sous un nouvel identifiant — essai.
- C5 · Un `.gmos` d'avant ce chantier s'importe sans erreur ; sa campagne démarre comme une
  campagne neuve (C6 du parcours), sans toucher aux horloges des autres — essai.
- C6 · La sauvegarde complète et la sauvegarde automatique contiennent les horloges de **toutes**
  les campagnes ; la restauration les rend — essai.
- C7 · Restaurer une sauvegarde d'avant ce chantier (l'heure seule) n'efface aucune jauge — essai.
- C8 · Au premier lancement après la mise à jour, aucune jauge n'est perdue ; elles sont rangées
  selon la décision de David (Q2) — essai sur la migration.
- C9 · Ce qui reste commun à toutes les campagnes (Q1) ne bouge pas quand on change de campagne —
  essai.
- C10 · L'usure de fin de scène, les rappels et le bilan de clôture de séance n'agissent que sur les
  jauges de la campagne ouverte — essai.
- C11 · Supprimer une campagne retire ses horloges (le registre des purges les connaît) — essai.
- C12 · Le guide de Clock-OS dit ce qui suit la campagne et ce qui reste commun — garde du manuel.
- C13 · À l'écran par David : en séance, changer de campagne et revenir ; exporter puis réimporter
  une campagne avec ses jauges.

### Hors champ

- Aucun écran neuf : Clock-OS garde son interface (pas de Stitch, sauf si Q3 le demande).
- Le choix de l'instrument n'a toujours pas d'étage « campagne » au-delà de ce que Q1 décide
  (décision du 07/12, § 0 du dossier § 331).
- Pas de calendrier fourni par le pilote du jeu, pas de plusieurs minuteurs.
- Le calendrier vu par une tablette distante (constat du 08/12, § 1 bis) : chantier à part.

### Ce que David garde

- Les jauges et la date de chaque campagne, au redémarrage, au changement de campagne, dans
  l'export `.gmos`, dans la sauvegarde automatique et à la restauration.
- Les jauges d'aujourd'hui, à la migration (C8).
- ⛔ Précautions du filet (deux pertes de campagnes) : toute écriture neuve dans la sauvegarde se
  fait **en ajoutant**, une sauvegarde ancienne ne retire rien (C7), et rien n'est essayé sur les
  données de David.

## Décisions

- 12/12 — Q1, David : « **Tout Clock-OS** » → suivent la campagne : les jauges, l'heure ou la date
  du monde, le mode de l'horloge, le calendrier choisi, le minuteur, l'apparence (thème,
  instruments, disque des aspects), les visibilités et la sonnerie. Seule **la bibliothèque des
  calendriers** reste commune (Q4). *Précision sur la décision du 07/12* : la résolution de
  l'instrument ne change pas (choix explicite → famille du jeu → neutre) ; c'est le choix explicite
  lui-même qui est désormais rangé dans la campagne.
- 12/12 — Q2, David : « **Dans la campagne ouverte** » → au premier lancement, tout l'état actuel de
  Clock-OS revient à la première campagne ouverte ; rien n'est copié ni perdu.
- 12/12 — Q3, David : « **Non, une jauge par campagne** » → aucune jauge commune, aucun écran neuf,
  pas de Stitch.
- 12/12 — Q4, David : « **Bibliothèque commune** » → les calendriers chargés restent disponibles
  partout ; chaque campagne garde le calendrier choisi et sa date ; l'export `.gmos` emporte la
  définition du calendrier choisi, ajoutée à la bibliothèque à l'arrivée si elle n'y est pas.
- 12/12 — David, sur le minuteur : « **Il se met en pause** » → quitter une campagne arrête son
  minuteur en gardant le temps restant ; il ne sonne pas ailleurs ; on le relance au retour.
- 12/12 — David, sur les réglages de départ : « **Les réglages d'usine** » → les autres campagnes,
  au premier lancement, et toute campagne neuve démarrent avec l'état de départ de Clock-OS (pas de
  copie des réglages actuels).
- 13/12 — David, question née en T5 (« Rejouer la campagne » passe par la copie et emportait les
  jauges avec leur avancement) : « **Jauges remises au départ** » → les jauges préparées restent,
  chacune revient à son départ (vide, ou pleine pour un consommable), son rappel est réarmé ; le
  minuteur est remis à sa durée, arrêté ; l'heure, le calendrier choisi et les réglages restent.
  La même règle que les réserves de table (§ 7 du chantier des archives).

Plus aucune question de périmètre ouverte.

## Le comment

*Lu dans le code le 12/12.*

### Fichiers et réutilisation

| Fichier | Ce qui change |
| --- | --- |
| `src/modules/clock/logic/horlogeDeLaCampagne.ts` (neuf) | Le type de ce qui suit la campagne (tout l'état enregistré, moins `calendars` et `availableCalendars`) ; `etatDUsine()` ; `extraireLHorlogeDeLaCampagne(etat)` ; `changerDeCampagne(etat, nouvelle)` : range l'état ouvert sous l'ancienne campagne **minuteur en pause**, charge celui de la nouvelle ou l'état d'usine ; quand aucune campagne ne détient encore l'état (premier lancement), la première ouverte le reçoit (Q2). Pur, sans magasin. |
| `src/store/useClockStore.ts` | Deux champs enregistrés : `parCampagne` (les états rangés des campagnes fermées) et `campagneDeLHorloge` (la campagne à qui appartient l'état ouvert, `null` au premier lancement) ; action `ouvrirLaCampagne(id \| null)` qui applique `changerDeCampagne` en **un seul** `set`. Les 36 fichiers qui lisent Clock-OS continuent de lire l'état ouvert : rien ne change pour eux. |
| `src/modules/clock/logic/migrationDeLHorloge.ts` | Version 4 : `parCampagne: {}`, `campagneDeLHorloge: null` — rien d'autre ne bouge à la migration, la répartition se fait à la première ouverture (C8). |
| `src/components/Shell.tsx` (ou un crochet qu'il monte) | Le déclencheur : quand `activeCampaignId` change, `ouvrirLaCampagne`. À côté de l'effet qui pose déjà `familleDeLaCampagne` (§ 331, T9), dans la fenêtre du meneur seulement. |
| `src/store/SessionService.ts` | La sauvegarde garde **tout** Clock-OS (état ouvert, `campagneDeLHorloge`, `parCampagne`, bibliothèque des calendriers) au lieu de l'horodatage seul. La restauration : une sauvegarde au nouveau format remplace Clock-OS ; une sauvegarde ancienne (`{ timestamp }`) garde le comportement d'aujourd'hui (l'heure seule) ; une sauvegarde sans jauge ne vide pas un Clock-OS qui en a (règle « une bibliothèque vide n'en remplace jamais une pleine », déjà dans ce fichier). |
| `src/modules/system/archive/nexus.types.ts`, `NexusService.ts`, `clonerLaCampagne.ts` | `horloges?` (l'état de la campagne) et `calendrierChoisi?` (sa définition) dans l'archive, facultatifs ; récolte : l'état ouvert si la campagne est ouverte, sinon `parCampagne[id]` ; injection : sous l'identifiant d'arrivée (clonage compris), et dans l'état ouvert si c'est la campagne ouverte ; calendrier ajouté à la bibliothèque s'il n'y est pas. Même forme que l'échelle des cartes (T7 du chantier § 349). |
| `src/services/purge/detenteursDeLaCampagne.ts`, `registreComplet.test.ts` | Clock-OS devient détenteur : supprimer une campagne retire son entrée de `parCampagne`. La raison écrite aujourd'hui (« ils ne portent pas d'identifiant de campagne ») est retirée. |
| `documentation/User Guides/36-Clock-OS-horloges-et-jauges.md` | Ce qui suit la campagne, la pause du minuteur, l'export, la sauvegarde. |

**Réutilisé** : la migration versionnée de Clock-OS (`migrerLHorloge`), le motif de l'archive de
l'échelle des cartes (récolte, injection, clonage), la garde `stockageLocalDuMJ`, la règle de
restauration « vide ne remplace pas plein ».

### Données : qui lit, qui écrit

- **L'état ouvert** : écrit par Clock-OS (tableau de bord, atelier des calendriers), le battement du
  minuteur (`tickTimer`), l'astrologie du Voyageur (`addTime`), la fin de scène
  (`laSceneSeTermine`, `trameSlice`), les rappels, le Shell (`familleDeLaCampagne`, non
  enregistrée), la restauration (`SessionService`) et le relais entre fenêtres (`'clock'`, côté
  fenêtres secondaires). Lu par 36 fichiers, dont le transport vers les tablettes
  (`segmentDesHorloges`, `useHubSync`), le Player Hub (relais `'clock'`, liste de champs explicite)
  et l'afficheur Ulanzi.
- **`parCampagne` et `campagneDeLHorloge`** : un seul écrivain, `ouvrirLaCampagne` (plus la
  restauration, l'import `.gmos` et la purge, chacun sur sa propre entrée). **Ni envoyés aux
  fenêtres ni aux tablettes** : le relais et le transport nomment leurs champs, ils ne les prendront
  pas sans qu'on les ajoute.
- **La bibliothèque des calendriers** reste commune : écrite par l'atelier et l'import `.gmos`.

### Risques GM-OS (cochés)

- [x] **Fenêtres multiples** : le changement de campagne ne s'applique que dans la fenêtre du meneur
  (Shell) ; le relais `'clock'` d'une fenêtre secondaire ne doit pas remettre les jauges de
  l'ancienne campagne après le changement — à vérifier par un essai (T3).
- [x] **Ordre de rechargement au démarrage** : Clock-OS (stockage local, synchrone) et les
  campagnes (rechargées après) ne sont pas prêts en même temps. Le déclencheur ne range rien tant que
  `activeCampaignId` vaut `null`, et `campagneDeLHorloge` dit à qui appartient l'état : un
  rechargement qui repasse par la même campagne ne fait rien (T1, T3).
- [x] **Filet** : la sauvegarde change de forme ; on ajoute des champs, une sauvegarde ancienne ne
  retire rien, une sauvegarde vide ne vide rien (T4). Aucun essai sur les données de David.
- [x] **Tablettes** : elles reçoivent l'état ouvert comme aujourd'hui ; un changement de campagne
  leur envoie les jauges de la nouvelle (C3). Pas de champ neuf dans le transport.
- [x] Chemin de données, deux ports, Échap : non touchés. Textes affichés : aucun neuf hors du guide.
- [x] **Magasin neuf** : aucun ; mais Clock-OS devient détenteur pour la purge, et `registreComplet`
  ne tourne que dans la suite complète (mémoire du push du 04/12) — suite complète avant de livrer.

### Écran : prompt Stitch

Aucun écran neuf (Q3) : pas de prompt.

### Essais

`npx vitest run --maxWorkers=4` sur `horlogeDeLaCampagne.test.ts` (neuf), les essais de
`useClockStore` et de la migration, `SessionService`, l'archive (`.gmos`), la purge, le relais entre
fenêtres ; `npx tsc -b` ; eslint ; suite complète ; un e2e du changement de campagne avec le Player
Hub (T9) après `npm run build`.

## Tâches

- [x] T1 · Ce qui suit la campagne, en logique pure — `clock/logic/horlogeDeLaCampagne.ts` : type,
      état d'usine, extraction, `changerDeCampagne` (rangement, pause du minuteur, état d'usine pour
      une campagne inconnue, premier lancement qui donne l'état à la première campagne ouverte, même
      campagne = rien) — couvre C1, C2, C8, C9 · essai : `horlogeDeLaCampagne.test.ts` (neuf) ·
      touche src/ ⛔
      **Fait le 12/12** (David : « Fermé, enchaîne T1 »). `HorlogeDeLaCampagne` (14 champs),
      `CHAMPS_DE_LA_CAMPAGNE`, `EtatRangeDesHorloges`, `etatDUsine`, `extraireLHorlogeDeLaCampagne`,
      `changerDeCampagne` (un seul patch, ou `null`). Une règle ajoutée en écrivant les essais : un
      état sans propriétaire ne prend pas la place de l'état rangé de la campagne qu'on ouvre (il
      n'existe alors qu'après la suppression de sa campagne, T6). Rien ne lit encore ce module.
      **Vérifié** : 12 essais neufs, rouges avant le module ; contre-épreuve (6 défauts : pause du
      minuteur, copie rangée gardée, état rangé ignoré, même campagne non reconnue, usine fausse,
      champ manquant), 6 attrapés ; essais voisins (`src/modules/clock`, `src/store`) 45 fichiers,
      699 essais ; `npx tsc -b` 0 ; eslint 0 ; suite complète : verte (1 104 fichiers, 13 008 essais).
- [x] T2 · Le magasin et la migration — `parCampagne`, `campagneDeLHorloge`, `ouvrirLaCampagne`,
      version 4 de `migrerLHorloge` — couvre C1, C8 · essai : essais de la migration et du magasin
      (un `set` unique, l'enregistrement garde les deux champs) · touche src/ ⛔
      **Fait le 13/12** (David : « Fermé, enchaîne T2 »). `useClockStore` : état de départ tiré
      d'`etatDUsine` (une seule liste de valeurs de départ), `campagneDeLHorloge` et `parCampagne`
      enregistrés, `ouvrirLaCampagne` (un seul `set`, rien quand `changerDeCampagne` rend `null`) ;
      relecture du rangement au démarrage. `migrerLHorloge` version 4 et `rangementLisible` (un
      propriétaire qui n'est pas une chaîne vaut « aucun », une entrée qui n'est pas un objet est
      écartée, une entrée incomplète est complétée à l'usine). L'exemple « réglage à jour » de
      l'essai de migration porte désormais les deux champs. `ouvrirLaCampagne` est tolérée par le
      garde `nomsSansEcrivainNiLecteur` jusqu'à T3, qui l'appelle (le garde forcera le retrait).
      **Vérifié** : 9 essais neufs rouges avant le code (6 du magasin, 3 de la migration) ;
      contre-épreuve : 6 défauts, 5 attrapés d'abord, le sixième (entrée de rangement qui n'est pas
      un objet) après un essai resserré ; essais voisins 46 fichiers, 709 essais ; `npx tsc -b` 0 ;
      eslint 0 ; suite complète : verte (1 105 fichiers, 13 018 essais).
- [x] T3 · Le déclencheur — changement de `activeCampaignId` → `ouvrirLaCampagne`, fenêtre du meneur
      seulement, rien sur `null` au démarrage ; le relais `'clock'` d'une fenêtre secondaire ne remet
      pas l'ancienne campagne ; le transport vers les tablettes porte la nouvelle — couvre C1, C3 ·
      essai : crochet avec les magasins, `CrossWindowEventService.test.ts`, `segmentDesHorloges` ·
      touche src/ ⛔
      **Fait le 13/12** (David : « Continue t3 gm-os est ferme »). `suivreLaCampagneOuverte`
      (`src/modules/clock/`) : applique la campagne ouverte au branchement, puis à chaque changement
      d'`activeCampaignId` (et de lui seul) ; **rien tant que les deux magasins ne sont pas relus**
      (`estPret`, par défaut les deux `persist.hasHydrated()`), nouvelle tentative à la fin de chaque
      relecture — sans quoi l'état d'usine serait rangé sous la campagne puis écrasé par la relecture.
      Branché dans `Shell`, qui n'existe que dans la fenêtre du meneur (le Player Hub, le projecteur
      et les tablettes ont leur propre racine dans `App.tsx`). Le relais : le meneur n'adopte déjà pas
      un `'clock'` venu d'une fenêtre secondaire, et sa diffusion nomme ses champs — ni
      `parCampagne` ni `campagneDeLHorloge` ne partent ; deux essais le gardent. La tolérance de
      `ouvrirLaCampagne` dans `nomsSansEcrivainNiLecteur` est retirée.
      **Vérifié** : essais neufs rouges avant le code (module absent ; essai de diffusion corrigé pour
      appeler l'abonné du magasin factice) ; contre-épreuve : 8 défauts, 8 attrapés — l'essai « par
      défaut » dépendait de l'état réel de relecture et laissait passer deux défauts, resserré par
      des relectures simulées ; essais voisins 48 fichiers, 754 essais ; `npx tsc -b` 0 ; eslint 0 ;
      suite complète : verte (1 106 fichiers, 13 029 essais).
- [x] T4 · La sauvegarde — tout Clock-OS dans la sauvegarde complète et automatique ; restauration
      nouvelle, ancienne (`{ timestamp }`) et vide — couvre C6, C7 · essai : essais de
      `SessionService` (trois restaurations) · touche src/ ⛔
      **Fait le 13/12** (David : « Enchaine t4 gm oscest ferme »). `sauvegardeDeLHorloge.ts`
      (`src/modules/clock/logic/`) : le format 2 de `modules.clock` porte l'état ouvert, son
      propriétaire, les campagnes rangées et la bibliothèque des calendriers ; l'heure reste à la
      racine pour un GM-OS d'avant. `construireLaSauvegarde` (sauvegarde complète **et**
      automatique) l'emploie. **Piège trouvé** : le schéma de relecture (`schemas.ts`) ne nommait
      que `timestamp`, et Zod jette les clés qu'il ne nomme pas — les jauges auraient été écrites
      puis jetées au chargement ; `passthrough()` ajouté, un essai le garde. La restauration
      (`restaurationDeLHorloge`) : une sauvegarde d'avant, d'une forme inconnue ou à l'état ouvert
      illisible ne rend que l'heure ; ⛔ une sauvegarde **vide** ne vide jamais un Clock-OS plein
      (elle ne rend que l'heure) ; les campagnes rangées passent par `rangementLisible` ; la
      bibliothèque des calendriers **s'enrichit** (celui de la sauvegarde gagne, les autres restent)
      et un calendrier fautif (sans mois) ne revient pas. Après la restauration, l'horloge ouverte
      est remise à la campagne ouverte (`ouvrirLaCampagne`) : la sauvegarde a pu être prise sur une
      autre. `horlogeLisible` de la migration est exportée pour cette relecture.
      **Vérifié** : 4 essais du parcours rouges avant le code (l'essai C7 passait déjà : c'était la
      conduite d'hier, gardée) et l'essai de la logique pure rouge (module absent) ; 19 essais
      neufs (14 de la logique, 5 du parcours sauvegarde → schéma → restauration) ; contre-épreuve :
      9 défauts, 9 attrapés (dont le `passthrough` retiré et la remise à la campagne ouverte
      oubliée) ; essais voisins 55 fichiers, 786 essais ; `npx tsc -b` 0 ; eslint 0 ; suite
      complète : verte (1 108 fichiers, 13 048 essais).
- [x] T5 · L'archive `.gmos` — récolte (campagne ouverte ou rangée), injection, clonage, calendrier
      choisi ajouté à la bibliothèque, archive ancienne sans horloges — couvre C4, C5 · essai :
      essais de l'archive (sur le modèle de `echellesDansLArchive.test.ts`) · touche src/ ⛔
      **Fait le 13/12** (David : « Continue avec t5 gm os est ferme »). `horlogesDansLArchive.ts`
      (`src/modules/clock/logic/`) : l'archive emporte `horloges` (l'état ouvert si c'est cette
      campagne qui est ouverte, sinon l'horloge rangée ; minuteur **arrêté**) et
      `calendrierChoisi` (la définition du calendrier choisi, pas la bibliothèque) ; rien pour une
      campagne qui n'a jamais eu d'horloge. À l'import : rangée sous l'identifiant que porte
      l'archive, ou à la place de l'état ouvert si c'est la campagne ouverte (« Remplacer ») ; le
      calendrier entre dans la bibliothèque s'il n'y est pas — un calendrier du même identifiant
      n'est pas écrasé, un calendrier fautif refusé (`calendrierLisible`, sorti de la relecture de
      T4). L'horloge ne porte aucun identifiant de campagne : la copie (`clonerLaCampagne`)
      l'emporte telle quelle et l'import la range sous le nouvel identifiant — un essai le garde,
      sans toucher au clonage. Une archive d'avant, ou une horloge illisible, ne touche à aucune
      horloge (C5). Aucun schéma ne relit l'archive : rien n'y est jeté (vérifié, le piège de T4).
      **Rejouer la campagne** (question née ici, tranchée par David le 13/12 : « Jauges remises au
      départ ») : `effacerLeParcours` relit l'horloge emportée puis la remet au départ
      (`horlogeAuDepart`) — chaque jauge à son départ, rappel réarmé, minuteur remis et arrêté ;
      l'heure, le calendrier et les réglages restent ; une horloge abîmée ne fait pas planter.
      5 essais neufs dans `rejouerLaCampagne.test.ts` (2 rouges avant le code — les deux autres
      gardaient ce qui ne devait pas changer —, plus l'horloge abîmée) ; contre-épreuve 7/7 ;
      `npx tsc -b` 0 ; eslint 0 ; suite complète après ce complément : verte (1 109 fichiers,
      13 065 essais).
      **Vérifié** : 7 essais neufs rouges avant le code ; 12 essais de l'archive ; contre-épreuve :
      9 défauts, 9 attrapés (le neuvième — toute la bibliothèque des calendriers dans l'archive —
      après un essai resserré) ; essais voisins 70 fichiers, 942 essais ; `npx tsc -b` 0 ; eslint 0 ;
      suite complète : verte (1 109 fichiers, 13 060 essais).
- [x] T6 · La purge — Clock-OS détenteur, l'entrée de la campagne supprimée part — couvre C11 ·
      essai : `detenteurs.test.ts`, `registreComplet.test.ts` · touche src/ ⛔
      **Fait le 13/12** (David : « Enchaîne T6, GM-OS est fermé »). Clock-OS entre dans
      `LES_DETENTEURS_DE_CAMPAGNE` : il recense l'horloge de la campagne (« horloge (heure,
      minuteur, réglages) » et le nombre de jauges ; rien si elle n'en a jamais eu) et la purge
      par `oublierLaCampagne` (`horlogeDeLaCampagne.ts`) — l'horloge rangée part ; si c'est la
      campagne ouverte, Clock-OS repart à l'usine **sans propriétaire**, et la prochaine campagne
      ouverte le prendra ; la bibliothèque des calendriers reste. `horlogeDeLaCampagne` (ouverte,
      sinon rangée) est partagée avec l'archive de T5. La raison de `useClockStore` dans
      `registreComplet.test.ts` est réécrite. Lu dans le code : supprimer la campagne ouverte met
      `activeCampaignId` à `null` (`SessionManager`), le suivi de T3 ne fait alors rien et c'est
      le détenteur qui remet l'horloge à l'usine — pas de course entre les deux.
      **Vérifié** : 8 essais neufs rouges avant le code (5 de la logique, 3 du détenteur) ;
      contre-épreuve : 7 défauts, 7 attrapés ; essais voisins 72 fichiers, 979 essais ;
      `npx tsc -b` 0 ; eslint 0 ; suite complète : verte (1 109 fichiers, 13 073 essais).
- [x] T7 · Fin de scène, rappels, clôture — n'agissent que sur la campagne ouverte, y compris juste
      après un changement — couvre C10 · essai : un cas par lecteur (`trameSlice`,
      `rappelDeLaJauge`, `clotureDeSeance`) · touche src/ ⛔
      **Fait le 13/12** (David : « Enchaine gm os est ferme »). Lu dans le code, trois lecteurs :
      - **la fin de scène** (`trameSlice.terminerLaScene`) usait l'horloge ouverte quelle que soit
        la campagne de la scène : elle n'use plus que si l'horloge ouverte est celle de la campagne
        de la scène (`lHorlogeOuverteEstCelleDe` : son propriétaire, ou aucun propriétaire — avant
        le premier échange) ;
      - **le bilan de clôture** (`clotureDeSeance`) relevait les jauges de l'horloge ouverte ; une
        clôture partie en différé, après un changement de campagne, aurait relevé celles de l'autre
        campagne. Il relève désormais les jauges de la campagne de la séance, où qu'elles soient
        (`jaugesDeLaCampagne`, générique, partagée) ;
      - **les rappels** se tirent toujours de l'horloge ouverte et `traiterLeRappel` n'écrit que
        dans elle : rien à changer ; deux essais le gardent (les rappels de la campagne quittée
        disparaissent ; répondre ne touche pas une jauge rangée de même identifiant — une copie de
        campagne garde les identifiants de ses jauges).
      **Vérifié** : 6 essais neufs rouges avant le code (les 2 des rappels passaient : conduite
      juste, gardée) ; contre-épreuve : 7 défauts, 7 attrapés ; essais voisins 302 fichiers,
      2 981 essais ; `npx tsc -b` 0 ; eslint 0 ; suite complète : verte (1 111 fichiers,
      13 084 essais).
- [x] T8 · Le guide de Clock-OS, le registre — couvre C12 · essai :
      `electron/guidesDuManuel.test.ts`, `electron/manuelDesJeux.test.ts`
      **Fait le 13/12** (David : « Enchaîne T8, GM-OS est fermé »). `36-Clock-OS-horloges-et-jauges.md` :
      nouvelle section « Chaque campagne a son Clock-OS » — ce qui suit la campagne et ce qui
      reste commun (tableau), le minuteur en pause, les réglages d'usine, ce que voient les
      joueurs, le premier lancement ; « Ce qui garde vos horloges » (sauvegarde, restauration,
      export, import, copie, nouvelle partie, suppression) ; la fin de scène et le bilan. Deux
      affirmations devenues fausses corrigées (le choix d'instrument est gardé **par campagne**),
      trois lignes de dépannage ajoutées, une ligne de mise à jour datée. Écrit d'après le code,
      sans capture (rien de neuf à l'écran). Registre § 350 et ligne 285 tenus à chaque tâche.
      **Vérifié** : les deux gardes du manuel, 43 essais verts.
- [x] T9 · e2e : deux campagnes dans un profil jetable, une jauge publique dans chacune ; changer de
      campagne → le Player Hub ne montre que celle de la campagne ouverte ; revenir → la première
      revient — couvre C1, C3 · essai : `e2e/clockOsParCampagne.spec.ts` après `npm run build`
      **Fait le 13/12** (David : « Enchaine gm os est fermé »). La campagne de démonstration et une
      seconde, fictive, dans un profil jetable ; une jauge publique dans chacune. Vérifié : au
      démarrage l'horloge revient à la campagne ouverte (C8) ; changer de campagne vide l'écran du
      meneur et la **tablette** d'un joueur (Edge, par le serveur de synchronisation) ; la jauge de
      la seconde y arrive ; revenir rend la première aux deux, la seconde est rangée, et l'écran de
      Clock-OS ne montre que la jauge revenue. ⚠️ **La tablette, pas le Player Hub** : le Hub d'une
      instance d'essai ne reçoit pas l'état du meneur (`viderLePlayerHub.spec.ts`) ; la tablette
      reçoit le même envoi (`segmentDesHorloges`). **Vérifié** : vert (13 s) ; contre-épreuve : le
      suivi de T3 débranché dans `Shell` et l'application reconstruite, l'essai échoue (l'horloge
      n'est jamais rattachée à la campagne) — restauré, reconstruit, vert ; `npx tsc -b` 0 ;
      eslint 0.
- [x] T10 · Essai validé par David le 20/12/2026 — couvre C13 : en séance, changer de campagne et revenir (jauges,
      date, minuteur en pause) ; exporter une campagne et la réimporter avec ses jauges.

## Analyse

- 12/12 — relecture croisée du quoi, des décisions, du plan et des tâches :
  1. **Couverture** : C1 T1, T2, T3, T9 · C2 T1 · C3 T3, T9 · C4 T5 · C5 T5 · C6 T4 · C7 T4 ·
     C8 T1, T2 · C9 T1 · C10 T7 · C11 T6 · C12 T8 · C13 T10. Chaque critère a une tâche et un
     essai, ou est « à l'écran par David » (C13).
  2. **Aucune tâche sans critère.**
  3. **Décisions et AGENTS.md** : la décision du 07/12 (pas d'étage « campagne » pour le choix de
     l'instrument) est précisée, pas contredite : la chaîne de résolution ne change pas, le choix
     explicite est rangé avec le reste de Clock-OS (Q1). Rien sur une branche, aucune commande git
     qui écrit sans demande, aucune donnée de David touchée.
  4. **Aucune question de périmètre ouverte.**
  5. `git status` : aucun des fichiers du plan n'est modifié par un autre agent au 12/12.
- Écart trouvé : **aucun**. Point d'attention : le critère C8 porte la seule écriture qui ne se
  défait pas (la répartition au premier lancement) ; T1 et T2 la couvrent par essai avant tout
  branchement (T3).
