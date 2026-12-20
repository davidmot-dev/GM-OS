---
title: "Le calendrier du jeu sur la tablette — spécification, 13/12/2026"
date: 2026-12-13
type: chantier
jeux: []
modules: ["Clock-OS", "Tablettes"]
---
# Le calendrier du jeu sur la tablette — spécification, 13/12/2026

> Demande de David (13/12) : « Spécifie le chantier du calendrier sur la tablette », après le
> point du registre où ce constat était recommandé en premier.
> Constat d'origine : registre § 1 bis du 08/12/2026, trouvé pendant le chantier § 331 (T9) :
> « Une tablette distante ne connaît pas le calendrier du jeu ».
> État : **livré, essai validé par David le 20/12/2026** — 12 critères, 9 tâches, trois décisions de David du
> 13/12 ; T1 à T8 faits le 13/12 ; T9 (l'essai de David) le 20/12 ; registre § 351.

## Ce qu'on a trouvé en lisant le code (13/12)

1. **Le défaut est confirmé.** Ce qui part aux tablettes pour l'horloge (`segmentDesHorloges`)
   porte l'horodatage, le mode, l'apparence, les jauges vues, le minuteur et les instruments.
   Il ne porte **ni le calendrier choisi ni la date fantastique**. La tablette n'accepte d'ailleurs
   que les champs prévus (`lectureDuHub`) : un champ de plus serait jeté à l'arrivée.
2. **L'horloge des tablettes calcule la date sur place.** Le cadran (`ClockVisualizer`) lit le
   calendrier dans le Clock-OS **de l'appareil qui l'affiche**. Sur une tablette, ce Clock-OS
   n'a pas de calendrier : la date fantastique est vide, et la tablette retombe sur l'horodatage
   lu comme une date réelle (« samedi 3 octobre 2026 »). Le cadran prend aussi les chiffres réels,
   l'aiguille tourne en 60 minutes au lieu de 120 (Rêve de Dragon), et la roue de l'astrolabe
   porte des chiffres au lieu des heures nommées.
3. **Le Player Hub d'Electron est touché aussi**, contrairement à ce que dit le constat du 08/12.
   Il relit le Clock-OS enregistré **une seule fois, à son ouverture** (`PlayerHub.tsx`,
   `persist.rehydrate`). Ensuite il ne reçoit du meneur que les champs du pont entre fenêtres
   (`CrossWindowEventService`), qui n'ont ni le calendrier ni la date. Il garde donc le calendrier
   de son ouverture si le meneur change de calendrier ou de campagne ensuite (depuis le § 350,
   chaque campagne a son calendrier choisi).
4. **L'Écran de table a déjà presque tout.** Le meneur y envoie une date fantastique **déjà
   calculée** (`tempsPourLaTable` : jour, mois, année, heure, minute, jour de la semaine, fête mise
   en forme, nom de l'heure), caviardée à la source quand l'horloge est cachée. Il y envoie aussi
   les minutes par heure et les heures par tour. **Seuls les noms des heures manquent à son
   instrument** : la roue de Rêve de Dragon y porte des chiffres (commentaire de
   `lectureDeLHeureDeLEcran`, « comme sur les tablettes »).
5. **La date se met en forme à deux endroits** : la ligne de date du cadran (`ClockVisualizer`,
   `formatDate`) et la date de l'Écran de table (`tempsPourLaTable`). Le nom de l'heure a quatre
   lecteurs (mémoire « jauges de Clock-OS »).

## Le quoi

### Parcours

1. **En séance, Rêve de Dragon.** David a choisi le calendrier de Rêve de Dragon dans Clock-OS et
   montre l'horloge aux joueurs. Sur sa tablette, un joueur voit la même date que le meneur
   (« 14 Vaisseau, an 1 · le Faucon »), les chiffres de l'heure draconique et la roue de
   l'astrolabe avec ses douze heures nommées.
2. **Le temps passe.** David avance la date de trois heures, ou change de jour. La tablette suit
   aussitôt, sans être rechargée.
3. **Changer de calendrier ou de campagne.** David choisit un autre calendrier, ou ouvre une autre
   campagne qui a le sien (§ 350). La tablette et le Player Hub d'Electron montrent la date du
   nouveau calendrier.
4. **L'horloge cachée.** David cache l'horloge aux joueurs. Aucune date du monde n'arrive aux
   tablettes.
5. **Retour au temps réel ou à l'heure fixe.** Hors mode fantastique, la tablette se comporte
   comme aujourd'hui.

### Critères d'acceptation

- C1 · Sur une tablette, en mode fantastique, **la ligne de date est celle du meneur** : jour de
  la semaine, jour, mois, année, fête du jour et nom de l'heure s'il y en a un. — essai (rendu du
  cadran avec une date reçue) + e2e.
- C2 · Sur une tablette, en mode fantastique, **les chiffres de l'heure sont ceux de la date
  fantastique** : une heure nommée s'écrit par son rang (le Faucon : 03), comme chez le meneur. —
  essai.
- C3 · Sur une tablette, **l'instrument suit le calendrier** : la roue de Rêve de Dragon porte les
  douze heures nommées, et l'aiguille des minutes tourne une fois par heure de 120 minutes. —
  essai.
- C4 · Quand David **change la date, le calendrier ou la campagne**, la tablette suit sans être
  rechargée. — e2e (meneur et vraie page de tablette).
- C5 · **Horloge cachée aux joueurs : aucune date du monde ne part**, ni vers les tablettes ni
  vers l'Écran de table (caviardage à la source, comme aujourd'hui pour l'Écran de table). — essai.
- C6 · **Hors mode fantastique, rien ne change** sur la tablette (temps réel, heure fixe). — essai.
- C7 · **Une date reçue malformée est refusée** à l'arrivée ; la tablette ne plante pas. — essai.
- C8 · **Rien ne revient au meneur et rien de nouveau n'est enregistré** : la date reçue n'est
  pas renvoyée par une fenêtre secondaire et n'entre dans aucune sauvegarde. — essai.
- C9 · Le **Player Hub d'Electron** suit un changement de calendrier ou de
  campagne fait après son ouverture. — essai.
- C10 · **L'Écran de table** porte les heures nommées sur la roue de son
  astrolabe. — essai.
- C11 · À l'écran par David : une vraie tablette (ou la Fire) en Rêve de Dragon, date et roue
  comparées à l'écran du meneur. — à l'écran par David.
- C12 · Le **guide de Clock-OS** dit ce que la tablette, le Player Hub et l'Écran de table montrent
  en mode fantastique. — garde du manuel + relecture.

### Hors champ

- La tablette **ne change pas la date** et ne choisit pas le calendrier : elle montre.
- La **bibliothèque des calendriers** ne part pas aux tablettes.
- Le **panneau d'astrologie du Voyageur** (Rêve de Dragon) reste un outil du meneur.
- Le minuteur, les jauges et le choix de l'instrument ne changent pas.
- Les deux autres constats du § 1 bis ouverts (écho de la grille projetée, `.font-mono`) sont
  d'autres chantiers.

### Ce que David garde

- **Rien de nouveau n'est enregistré.** La date et le calendrier choisi restent dans le Clock-OS
  de la campagne (§ 350), dans la sauvegarde complète, la sauvegarde automatique et l'archive
  `.gmos`, comme depuis le 13/12. Ce qui part aux tablettes est une **lecture**, recalculée à
  chaque envoi, jamais écrite chez le meneur.

## Décisions

- 13/12 — David, Q1 périmètre : « Les trois écrans » → tablettes, Player Hub d'Electron et noms des
  heures de l'Écran de table. C9 et C10 entrent au chantier.
- 13/12 — David, Q2 forme : « La date calculée » → le meneur calcule seul ; part une **lecture**
  (ligne de date, chiffres, minutes par heure, heures par tour, noms des heures), jamais le
  calendrier. Les descriptions des fêtes ne quittent pas le poste du meneur.
- 13/12 — David, Q3 contenu : « Tout, comme le meneur » → jour de la semaine, date, fête du jour et
  nom de l'heure : la même ligne sur tous les écrans. La fête est publique (décision du 15/09).
- 13/12 — ⚠️ **Erreur dans l'énoncé de Q3, relevée en T8** : la question disait que l'Écran de
  table montre déjà la fête ; c'est l'**afficheur Ulanzi** qui la montre (`tempsPourLaTable`), la
  Fire n'écrit que le jour et le mois (`lireLeTemps`). La réponse de David portait sur les
  tablettes et reste appliquée ; l'Écran de table n'a pas été changé sur ce point (hors du
  périmètre de C10, qui ne vise que la roue). Signalé à David.

## Le comment

### Fichiers et réutilisation

- **Nouveau, logique pure** — `src/modules/clock/logic/lectureDuCalendrier.ts` :
  - `lectureDuCalendrier(calendrier, dateFantastique)` rend la lecture : `ligne` (la ligne de date
    telle que le cadran l'écrit aujourd'hui, mois intercalaire, jour de la semaine, fête et nom de
    l'heure compris), `h`, `m`, `s`, `hh` (le rang d'une heure nommée), `minutesParHeure`,
    `heuresParTour` et `nomsDesHeures` (seulement si le calendrier nomme chacune de ses heures).
  - `lectureDuCalendrierPourLesJoueurs(horloge)` rend `null` hors mode fantastique, sans
    calendrier choisi, sans date, ou quand l'horloge est cachée aux joueurs : **le caviardage se
    fait à la source**, comme `tempsPourLaTable`.
  - On réutilise `mentionDeLaFete`, `heureNommee` (`formeDuCalendrier.ts`) et `heuresParTour`
    (`instruments/lectures.ts`) : rien n'est réécrit.
- `src/modules/clock/components/ClockVisualizer.tsx` :
  - `formatDate` (branche fantastique) et `morceaux` passent par `lectureDuCalendrier` : **une
    seule mise en forme** pour le meneur et les joueurs (T2, sans changement visible) ;
  - le cadran lit `dateDuCalendrier` dans le Clock-OS de son appareil. **Une lecture reçue, même
    `null`, prime sur le calcul local** : dans une fenêtre secondaire, le calendrier local peut être
    périmé (point 3). Sans lecture reçue (le poste du meneur), il calcule comme aujourd'hui.
- `src/modules/remote/logic/segmentDesHorloges.ts` : le segment ajoute
  `dateDuCalendrier: lectureDuCalendrierPourLesJoueurs(s)` ; son type prend `calendars`,
  `activeCalendarId` et `getFantasyDate`. Le même segment sert à la connexion et aux changements
  (`useNexusSynchronizer`, lignes 96 et 480) : une tablette rechargée la reçoit dès sa connexion.
- `src/modules/remote/types/donneesDuHub.ts` et `src/modules/remote/lectureDuHub.ts` : le champ et
  sa règle (objet complet ou `null`, nombres finis, textes, `nomsDesHeures` tableau de textes). La
  règle sert aussi au pont entre fenêtres (`contratsEntreFenetres.ts`, cas `'clock'`).
- `src/store/useClockStore.ts` : le champ `dateDuCalendrier?: LectureDuCalendrier | null`, **absent
  de `partialize`** (jamais enregistré) et absent de `CHAMPS_DE_LA_CAMPAGNE` (§ 350 : il ne suit
  aucune campagne, il n'est jamais écrit chez le meneur).
- `src/services/CrossWindowEventService.ts` : la diffusion `'clock'` ajoute la lecture **seulement
  dans la fenêtre du meneur** (`isMainInstance`). Le maître ignore déjà les messages `'clock'` des
  fenêtres secondaires.
- **Écran de table** — `src/modules/ulanzi/useDiffusionDeLEcranDeTable.ts` (`dessinsDepuisLHorloge`),
  `src/modules/ulanzi/ecranDeTable.ts` (`DessinsDeLEcran`, la tuile `temps`,
  `lectureDeLHeureDeLEcran`) : les noms des heures et le rang de l'heure nommée partent avec les
  minutes par heure et les heures par tour, déjà présents. Le lecteur de la Fire
  (`EcranDeTable.tsx`, et ce qui valide le segment `ecranDeTable` à l'arrivée) est à relire en T6.

### Données : qui lit, qui écrit

| Donnée | Écrit par | Lu par |
| --- | --- | --- |
| Calendrier choisi, date (`useClockStore`) | **le meneur seul** (Clock-OS, § 350) | inchangé |
| `dateDuCalendrier` (lecture) | **personne chez le meneur** ; posé par l'arrivée du segment (tablette, `useHubSync` → `setState`) ou du pont (Player Hub, `applyRemoteUpdate`) | `ClockVisualizer` sur ces appareils |
| Noms des heures de l'Écran de table | le poste du meneur (`composerDepuisLesMagasins`) | la Fire (`EcranDeTable.tsx`) |

Lecteurs de `nomsDesHeures` (recherche du 13/12) : `ClockDashboard`, `ClockVisualizer`,
`Astrolabe`, `Solaire`, `lectures.ts`, `formeDuCalendrier.ts`, `PanneauAstrologieVoyageur`,
`librairie.ts`, `useClockStore`. Touchés : `ClockVisualizer` et l'Écran de table. Les autres
restent au poste du meneur, où le calendrier est là : non touchés, exprès.

### Risques GM-OS (cochés)

- [x] **Fenêtres multiples** : la lecture n'est calculée que par la fenêtre du meneur ; une fenêtre
  secondaire ne la renvoie pas (absente de sa diffusion), et le Player Hub n'enregistre pas
  `useClockStore` (garde `ecritureReserveeAuMJ`) ; le champ est de toute façon hors `partialize`.
- [x] **Chemin de données** : aucun fichier, aucun `app.getPath`.
- [x] **Tablette rechargée par Vite** : l'instantané de connexion porte le même segment.
- [x] **Les deux ports** : rien ne change au transport.
- [x] **Textes affichés** : la ligne fantastique n'a pas de clé i18n (noms du calendrier) ; aucune
  clé neuve. **Taille** : une ligne plus longue (fête et nom de l'heure) dans le cadran compact de
  la tablette — capture à 360 px dans l'e2e (T7).
- [x] **Échap et surcouches** : aucune surcouche.
- [x] **Contexte non sûr de la tablette** : aucune API `[SecureContext]`, calcul fait chez le meneur.
- [x] **Coût** : le segment se recalcule à chaque changement de Clock-OS (minuteur compris, une
  fois par seconde) ; `getFantasyDate` est un calcul léger, déjà fait par l'Écran de table.

### Écran : prompt Stitch

Aucun écran neuf ni section neuve : la tablette montre ce que le meneur voit déjà. Pas de Stitch.

### Essais

`npx vitest run --maxWorkers=4 <fichiers>` à chaque tâche ; `npx tsc -b` ; eslint ; contre-épreuve
par mutation ; suite complète en tâche de fond ; `npm run build` puis l'e2e de T7, avec sa
contre-épreuve (segment sans lecture → rouge).

## Tâches

- [x] T1 · La lecture du calendrier, logique pure — `src/modules/clock/logic/lectureDuCalendrier.ts`
      couvre C1, C2, C3, C5, C6 · essai : `lectureDuCalendrier.test.ts` (Rêve de Dragon : ligne,
      rang, 120 minutes, douze noms ; mois intercalaire ; fête ; horloge cachée ; hors fantastique ;
      calendrier sans noms complets) · touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T1, GM-OS est fermé »). `lectureDuCalendrier` et
      `lectureDuCalendrierPourLesJoueurs` ; 11 essais, rouges avant le code (module absent).
      Vérifié : contre-épreuve 11/11 (une mutation équivalente, `> -1`, remplacée par la suppression
      de la garde, tuée par le cas des minutes négatives) ; `src/modules/clock` 31 fichiers, 563
      essais ; `npx tsc -b` 0 ; eslint 0 ; suite complète verte (1 112 fichiers, 13 095 essais).
- [x] T2 · Le cadran du meneur passe par la lecture, sans changement visible — `ClockVisualizer.tsx`
      couvre C1 (une seule ligne pour tous) · essai : essais existants du cadran + un cas Rêve de
      Dragon au poste du meneur ; e2e `calendrierReveDeDragon` · touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T2, GM-OS est fermé »). La ligne de date, les chiffres, les
      minutes par heure, les heures par tour et les noms de la roue viennent de
      `lectureDuCalendrier` ; l'ancien calcul (49 lignes) est retiré. Un mois absent du calendrier
      ne fait plus planter le cadran : il retombe sur l'horodatage. Essai de caractérisation
      `cadranAuCalendrier.test.tsx` (6 essais, verts avant et après : ligne « 14 Vaisseau 1 —
      Pleine lune · Le Faucon », « 03:45 », roue nommée, aiguille des minutes en 120 minutes, jour
      de vingt heures sur un cadran de dix, retour à l'horodatage sans calendrier). Vérifié :
      contre-épreuve 9/9 (6 dans le cadran, 3 dans la lecture) ; `src/modules/clock` 32 fichiers,
      567 essais ; `npx tsc -b` 0 ; eslint 0 ; `npm run build` puis e2e `calendrierReveDeDragon`
      vert ; suite complète verte (1 113 fichiers, 13 101 essais).
- [ ] T3 · Le transport aux tablettes — `segmentDesHorloges.ts`, `donneesDuHub.ts`, `lectureDuHub.ts`
      couvre C5, C7 · essai : `segmentDesHorloges.test.ts`, `lectureDuHub.test.ts` (refus d'une
      lecture malformée, `null` accepté) · touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T3, GM-OS est fermé »). Le segment porte `dateDuCalendrier`
      (`lectureDuCalendrierPourLesJoueurs`) ; `HorlogesDuHub` et la règle de `lectureDuHub`
      (`estUneLectureDuCalendrier`, rangée avec la lecture) l'acceptent, `null` compris. La règle
      sert aussi au pont entre fenêtres, qui ne l'envoie pas encore (T5) ; le cadran de la tablette
      ne la lit pas encore (T4). ⚠️ Comme pour tout champ de l'horloge, **une lecture malformée fait
      refuser tout le segment** (`lireChamps`) : la tablette garde l'horloge précédente. Les essais
      sont dans `segmentDesHorloges.test.ts` (il n'y a pas de `lectureDuHub.test.ts` ; l'envoi et
      la réception s'y essaient ensemble) : 5 essais neufs, 3 rouges avant le code. Vérifié :
      contre-épreuve 13/13 (une mutation équivalente, le refus des tableaux, retirée du code comme
      redondante ; un trou fermé : « 120 » en texte passait, deux cas ajoutés) ; voisins `remote`,
      `services`, `session/hooks`, `components/hub`, `ulanzi` : 81 fichiers, 808 essais ;
      `npx tsc -b` 0 ; eslint 0 ; suite complète verte (1 113 fichiers, 13 106 essais).
- [ ] T4 · Le cadran d'une tablette lit la date reçue — `useClockStore.ts`, `ClockVisualizer.tsx`
      couvre C1, C2, C3, C6, C8 · essai : rendu du cadran sans calendrier avec une lecture reçue
      (ligne, chiffres, roue nommée), lecture `null` reçue → pas de calcul local ; champ absent de
      `partialize` et de la sauvegarde · touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T4, GM-OS est fermé »). `dateDuCalendrier` dans `useClockStore`
      (facultatif, `undefined` au poste du meneur, hors `partialize` et hors Clock-OS de la
      campagne) ; le cadran prend la date reçue, même `null`, avant son calendrier, et l'ignore hors
      mode fantastique. `cadranDeLaTablette.test.tsx` : 7 essais, 5 rouges avant le code (les deux
      autres — hors mode fantastique, jamais enregistrée — gardent ce qui était déjà vrai). Vérifié :
      contre-épreuve 5/5 (dont le champ glissé dans `partialize`) ; voisins `clock`, `components/hub`,
      `store`, `remote`, `services/purge`, `system/archive` : 120 fichiers, 1 419 essais ;
      `npx tsc -b` 0 ; eslint 0 ; suite complète verte (1 114 fichiers, 13 113 essais).
- [ ] T5 · Le Player Hub d'Electron suit le calendrier — `CrossWindowEventService.ts`
      couvre C8, C9 · essai : `CrossWindowEventService.test.ts` (le maître diffuse la lecture, une
      fenêtre secondaire non) · touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T5, GM-OS est fermé »). La diffusion `'clock'` porte
      `dateDuCalendrier` depuis la fenêtre du meneur seulement (`isMainInstance`), `null` quand
      l'horloge est cachée ; la réception passait déjà (règle de T3). Constat en chemin : à
      l'annonce d'une fenêtre (`hub:ready`), le meneur renvoie la carte et le tableau, pas
      l'horloge ; sans effet ici, le Player Hub relit l'enregistrement du meneur, à jour, à son
      ouverture, et chaque changement d'horloge est diffusé. 4 essais neufs, 2 rouges avant le code.
      Vérifié : contre-épreuve 3/3 ; voisins `services`, `clock`, `components`, `remote` : 112
      fichiers, 1 344 essais ; `npx tsc -b` 0 ; eslint 0 ; suite complète verte (1 114 fichiers, 13 117 essais).
- [ ] T6 · Les heures nommées sur l'Écran de table — `useDiffusionDeLEcranDeTable.ts`,
      `ecranDeTable.ts`, lecteur de la Fire
      couvre C10 · essai : `ecranDeTable.test.ts` (roue nommée, rang ; heure cachée → rien) ·
      touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T6, GM-OS est fermé »). `dessinsDepuisLHorloge` prend le tour
      du cadran et les noms des heures dans `lectureDuCalendrierPourLesJoueurs` (rien du calendrier
      quand l'horloge est cachée ou hors mode fantastique — avant, les 120 minutes partaient même
      horloge cachée, sans effet puisque la tuile manquait) ; la tuile de l'heure porte
      `nomsDesHeures` quand un instrument la dessine ; `lectureDeLHeureDeLEcran` les donne à la roue
      et compte l'heure par son rang, en date fantastique seulement. Le lecteur de la Fire
      (`useEcranDeTable`) prend l'état tel quel, sans contrôle par champ : rien à y changer. Essais
      dans `heuresNommeesDeLEcran.test.ts` (6 essais, 4 rouges avant le code). Vérifié :
      contre-épreuve 7/7 ; voisins `ulanzi`, `clock`, `components` : 84 fichiers, 1 083 essais ;
      `npx tsc -b` 0 ; eslint 0 ; suite complète verte (1 115 fichiers, 13 123 essais).
- [ ] T7 · L'e2e meneur → tablette — `e2e/calendrierSurLaTablette.spec.ts` (modèle
      `tabletteDirectT4` : vraie page de tablette, rien d'injecté côté joueur)
      couvre C1, C4, C5 · essai : date de Rêve de Dragon lue sur la tablette, date avancée, autre
      calendrier, horloge cachée ; capture à 360 px ; contre-épreuve · ne touche pas src/
      **Fait le 13/12** (« Enchaîne T7, GM-OS est fermé »). `e2e/calendrierSurLaTablette.spec.ts` :
      le meneur choisit Rêve de Dragon et l'astrolabe ; la tablette (vraie page, connectée au
      serveur de synchronisation, aucun calendrier chez elle) montre « 14 Vaisseau 1 — Pleine lune ·
      Le Faucon », « 03:45 » et la roue nommée ; elle suit la date avancée (« Le Serpent »,
      « 08:10 »), puis Harptos (ses mois, plus de roue nommée) ; horloge cachée, la lecture reçue
      devient `null` et la date disparaît. À 360 px, rien ne déborde — capture relue, hors du dépôt
      (`test-results/`). Deux défauts **du test** corrigés en route : un nom de mois à parenthèses
      (« Hammer (Kezef) ») lu comme une expression régulière, et `null ?? undefined` qui masquait la
      lecture vide ; et une attente ajoutée, l'écran « Synchronisation » recouvrant le Direct (la
      première capture ne montrait que lui). Contre-épreuve : segment sans date → rouge (une première
      mutation qui ne compilait pas avait laissé l'ancien `dist/` : écartée, refaite). Vérifié :
      `npm run build`, e2e `calendrierSurLaTablette`, `calendrierReveDeDragon`, `clockOsParCampagne`
      verts ; `npx tsc -b` 0 ; eslint 0.
- [x] T8 · Le guide et le registre — guide 36 de Clock-OS (ce que montrent tablette, Player Hub et
      Écran de table en mode fantastique), constat du § 1 bis du 08/12 marqué
      couvre C12 · essai : `electron/guidesDuManuel.test.ts` · ne touche pas src/
      **Fait le 13/12** (« Enchaîne T8, GM-OS est fermé »). Guide 36 : une section « La date du
      monde chez les joueurs » (ce que montrent tablette, Player Hub, Écran de table et Ulanzi en
      mode fantastique ; horloge cachée ; avant le 13/12), la note « la roue porte des chiffres »
      remplacée, la fête annoncée aussi sur les tablettes, deux lignes de dépannage (une revue, une
      neuve), « Un seul calendrier livré » corrigé en deux, ligne datée en pied. Guide 54 (Rêve de
      Dragon) : la roue nommée sur les tablettes et l'Écran de table. Registre : § 1 bis du 08/12
      marqué livré. Vérifié : `electron/guidesDuManuel.test.ts` et `electron/manuelDesJeux.test.ts`
      verts (43 essais).
- [x] T9 · L'essai de David — une vraie tablette ou la Fire en Rêve de Dragon, comparée à l'écran du
      meneur ; puis changer de calendrier — couvre C11 · **essai validé par David le 20/12/2026**

## Analyse

- 13/12 — relecture croisée du quoi, des décisions, du plan et des tâches :
  1. Chaque critère a sa tâche et son essai : C1 (T1, T2, T4, T7), C2 (T1, T4), C3 (T1, T4),
     C4 (T7), C5 (T1, T3, T7), C6 (T1, T4), C7 (T3), C8 (T4, T5), C9 (T5), C10 (T6), C11 (T9, à
     l'écran par David), C12 (T8).
  2. Aucune tâche sans critère.
  3. Aucune contradiction : décisions du § 350 (le calendrier choisi suit la campagne, la
     bibliothèque reste commune — elle ne part pas ici), du § 331 (la famille résolue ne voyage pas
     — la lecture n'est pas renvoyée par une fenêtre secondaire), du 15/09 (fête publique) ;
     AGENTS.md (pas de branche, rien d'écrit dans `src/` avant le feu vert).
  4. Aucun `[À TRANCHER]` restant.
  5. `git status` du 13/12 : aucun fichier du plan n'est modifié par l'autre agent.
- **Écart corrigé en chemin** : le constat du 08/12 disait le Player Hub d'Electron épargné ; il ne
  l'est qu'à son ouverture (point 3). C9 l'ajoute, avec l'accord de David (Q1).
