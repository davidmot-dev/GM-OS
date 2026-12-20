---
title: "La carte projetée et les échos des autres fenêtres — spécification, 13/12/2026"
date: 2026-12-13
type: chantier
jeux: []
modules: ["Map-OS"]
---
# La carte projetée et les échos des autres fenêtres — spécification, 13/12/2026

> Demande de David (13/12) : « Spécifie le chantier de la grille projetée », après le point du
> registre où ce constat était recommandé en premier.
> Constat d'origine : registre § 1 bis du 12/12/2026, trouvé pendant le chantier § 349 (T13,
> l'échelle des cartes) : « La grille projetée se reprend des échos, et sa couleur ne part pas
> seule ». La note demandait de **vérifier à l'écran avant de corriger** (David n'avait rien
> signalé).
> État : **livré, essai validé par David le 20/12/2026** (T1 à T4 faits le 13/12 ; T5 le 20/12) — registre § 352.

## Ce qu'on a trouvé en lisant le code (13/12)

Le pont entre fenêtres (`CrossWindowEventService`) relie la fenêtre du meneur au **Player Hub** et
au **projecteur** (la carte sur l'écran de la table). Les **tablettes** passent par un autre chemin
(le serveur de synchronisation, `useNexusSynchronizer`), qui envoie la grille entière à chaque fois :
elles ne sont pas touchées.

1. **Ce qui ne part pas seul.** L'abonné de la carte n'envoie aux autres fenêtres que ce qui a
   changé parmi une liste. La grille n'y part que si son affichage, sa taille ou son décalage
   changent. **La couleur ou l'opacité réglées seules partent sans elles** : le projecteur et le
   Player Hub gardent l'ancienne. Même chose pour **le volume de la vidéo de carte** (il ne part
   qu'avec la coupure du son) et pour **les zones de danger**, dessinées au projecteur
   (`PlayerMapCanvas` → `DangerZoneLayer`) mais absentes de la liste : elles n'y arrivent que par
   hasard, quand une fenêtre s'annonce ou envoie un ping (le meneur renvoie alors tout l'état).
2. **L'écho.** Une fenêtre secondaire applique ce que le meneur lui envoie sans mettre à jour sa
   référence (`prevState` : l'abonné s'arrête net pendant l'application). À sa prochaine action à
   elle — **un ping d'un joueur**, un jeton déplacé au projecteur —, elle renvoie au meneur tout ce
   qui a changé depuis cette référence : la grille, mais aussi la carte, sa taille, le brouillard
   (une image de plusieurs centaines de kilooctets), la météo, l'heure du jour. Le meneur n'en
   retire que quatre champs (la cible, le moniteur, le décalage de la grille, la règle :
   `stripProjectionDeLaCarte`) et **reprend le reste**, puis le renvoie à tous 50 ms plus tard.
3. **Les deux ensemble font un défaut visible** : le meneur change la couleur de la grille (elle ne
   part pas) ; un joueur pingue au projecteur ; l'écho porte l'ancienne couleur ; le meneur la
   reprend dans sa copie projetée et la renvoie à tous, tablettes comprises. La grille de la table
   revient à l'ancienne couleur jusqu'au prochain réglage du meneur.
4. **Ce qui ne se perd pas** : les réglages du meneur (`gridColor`, `gridOpacity`, `gridSize`, ses
   jetons) vivent à part de la **copie projetée** (`projected…`) ; l'écho n'écrase que la copie.
   Rien d'enregistré n'est touché — la copie projetée n'est pas enregistrée (`partialize`).
5. **Ce qu'une fenêtre secondaire envoie légitimement** : des **pings** (`addPing`, Player Hub et
   projecteur) et des **jetons déplacés** dans la vue projetée (`updateProjectedToken`, que le
   meneur reporte sur ses propres jetons). `syncToPlayers` ne tourne jamais hors de la fenêtre du
   meneur (garde sur l'adresse de la fenêtre).

## Le quoi

### Parcours

1. **En séance, au projecteur.** David projette une carte avec sa grille sur l'écran de la table.
   Il change la couleur de la grille, puis son opacité : l'écran de la table suit à chaque fois.
2. **Un joueur pingue.** Un joueur montre un endroit au projecteur ou au Player Hub : le ping
   s'affiche partout, et **rien d'autre ne change** — ni la grille, ni la carte, ni le brouillard.
3. **Le son de la carte.** David baisse le volume d'une carte vidéo : le projecteur baisse aussi.
4. **Une zone de danger.** David pose une zone de danger : elle paraît au projecteur aussitôt.
5. **Un jeton déplacé à la table.** Un jeton déplacé dans la vue projetée se reporte chez le
   meneur, comme aujourd'hui.

### Critères d'acceptation

- C1 · Changer **la couleur seule** ou **l'opacité seule** de la grille projetée l'envoie au
  projecteur et au Player Hub. — essai.
- C2 · Changer **le volume seul** d'une carte vidéo projetée l'envoie aux autres fenêtres. — essai.
- C3 · Poser, déplacer ou retirer **une zone de danger** l'envoie aux autres fenêtres. — essai.
- C4 · **Un message d'une fenêtre secondaire ne change chez le meneur que ce qu'elle a le droit
  d'envoyer** (pings, jetons déplacés) : sa copie de la grille, de la carte, du brouillard, de la
  météo, de l'heure du jour, du son est ignorée. — essai.
- C5 · **Un ping au projecteur ne change rien d'autre** à la table (parcours 2, le défaut du point
  3) — essai (le scénario complet : couleur changée, ping, la couleur tient).
- C6 · Un jeton déplacé dans la vue projetée se reporte toujours chez le meneur, et un ping fait
  au projecteur arrive toujours chez le meneur et aux autres. — essai (non-régression).
- C7 · Les tablettes ne changent pas : elles reçoivent toujours la grille entière. — essai.
- C8 · À l'écran par David : au projecteur, changer la couleur et l'opacité de la grille, pinguer,
  baisser le son d'une carte vidéo, poser une zone de danger. — à l'écran par David.
- C9 · **Une fenêtre secondaire n'envoie au meneur que ses pings et ses jetons déplacés** : un
  ping ne fait plus voyager ni la carte, ni le brouillard, ni la grille. — essai.
- C10 · Le guide de Map-OS dit ce qui part au projecteur et que le ping d'un joueur ne change rien
  d'autre. — relecture (gardes du manuel).

### Hors champ

- Le **poids des échos** n'est pas mesuré : il disparaît avec C9 (le brouillard ne repart plus
  d'une fenêtre secondaire).
- Le report d'un jeton déplacé au projecteur reste celui d'aujourd'hui (position seule reportée
  sur les jetons du meneur, copie projetée reprise telle quelle) : C6 le garde, sans le changer.
- Les deux autres constats ouverts du § 1 bis (`.font-mono`) : un autre chantier.
- Le chemin des tablettes (`useNexusSynchronizer`) n'est pas modifié.

### Ce que David garde

- **Rien de nouveau n'est enregistré, rien d'enregistré ne change.** Les réglages de la grille par
  carte (§ 349 : taille, échelle), ses jetons et ses zones restent dans Map-OS comme aujourd'hui ;
  seule la copie projetée, jamais enregistrée, est en jeu.

## Décisions

- 13/12 — David, Q1 (périmètre) : « **Tout le pont de la carte** (Recommandé) » → la couleur et
  l'opacité de la grille, le volume de la vidéo de carte, les zones de danger et les échos. C1 à C4
  sont dans le champ.
- 13/12 — David, Q2 (la règle des échos) : « **Liste blanche** (Recommandé) » → le meneur ne
  reprend d'une fenêtre secondaire que ses pings et ses jetons déplacés (C4). Conséquence tirée
  ici, sans nouvelle question : la même liste s'applique **à la source** (C9) — une fenêtre
  secondaire n'a rien d'autre à envoyer, et cela retire le poids des échos. La liste noire
  `stripProjectionDeLaCarte` (cible, moniteur, décalage, règle) devient inutile : elle est
  remplacée, pas allongée.
- 13/12 — David, Q3 (preuve) : « **Essais rouges, puis votre essai** (Recommandé) » → pas de
  constat à l'écran avant de coder ; chaque défaut est d'abord montré par un essai rouge, David le
  constate à l'essai final (C8, T5).
- Inchangé, décidé avant : la cible de projection appartient au meneur (25/09/2026, commentaire
  du flux `map`) ; le relais ne livre au meneur que les messages des fenêtres secondaires
  (`electron/relayPolicy.ts`). Les tablettes ne sont pas touchées (C7).

## Le comment

Tout ce qui suit a été lu dans le code le 13/12.

### Fichiers et réutilisation

- **`src/services/CrossWindowEventService.ts`** — le seul fichier de code touché.
  - *Abonné de la carte, côté meneur* (`setupSubscribers`, l. 406–527) : ajouter à
    `hasSignificantChanges` `projectedGridColor`, `projectedGridOpacity`, `projectedMapVolume` et
    `projectedDangerZones` ; dans la section « Grid and Settings », envoyer couleur et opacité
    quand **elles** changent aussi ; envoyer le volume quand il change seul ; envoyer les zones
    quand elles changent. **Les zones se comparent par leur contenu** (même longueur, mêmes
    éléments) : `syncToPlayers` (`useMapStore.ts`, l. 655) recopie le tableau
    (`[...state.dangerZones]`) à chaque appel, et une comparaison par référence les renverrait à
    chaque réglage. Les éléments, eux, gardent leur référence.
  - *Côté meneur, à la réception* (flux `map`, l. 171–200) : `stripProjectionDeLaCarte` est
    remplacée par une liste blanche (nom proposé : `ceQueLeMeneurPrendDUneFenetre`) qui ne garde
    que `projectedTokens` et `projectedPings`. Le report des positions sur `tokens` et des pings
    sur `pings` (`applyRemoteUpdate`, l. 362–380) est inchangé : il se fait après. Le chemin
    `senderRole === 'gm'` (une fenêtre qui se déclare meneur) garde le message entier, comme
    aujourd'hui. La rediffusion 50 ms plus tard (`broadcastMapState`) est inchangée : elle porte
    déjà tous les champs, couleur, opacité, volume et zones compris (l. 640–660).
  - *Abonné de la carte, côté fenêtre secondaire* (`!isMainInstance`) : n'envoyer que
    `projectedPings` et `projectedTokens` quand ils changent. `projectionTarget` et
    `ecranDeLaCarte` partent aujourd'hui dans chaque message ; le contrat les accepte absents
    (`lireChamps` garde les absences des diffs, `contratsEntreFenetres.ts`), et le meneur les
    retirait de toute façon.
- **`src/modules/map/echelle/mesureProjetee.ts`**, l. 11 : le commentaire cite
  `stripProjectionDeLaCarte` ; le réécrire (la règle du meneur ne revient plus d'un écho parce
  que la liste blanche ne la contient pas).
- **`src/services/CrossWindowEventService.test.ts`** : le banc existe — `receive('map', …)` pour
  un message reçu, `stores.map.subscribe.mock.calls.at(-1)` pour l'abonné réel, `channel().posted`
  pour ce qui part. Les essais existants de l'écho (l. 330–390 : cible, échelle, décalage, règle)
  restent valables et doivent rester verts ; le `describe('stripProjectionTarget')` (l. 92–117)
  est repris sur la nouvelle fonction.
- **Réutilisé, non touché** : `useMapStore` (setters et `syncToPlayers`), `PlayerMapCanvas`,
  `DangerZoneLayer`, `useNexusSynchronizer` (tablettes), le contrat `contratsEntreFenetres.ts`
  (il connaît déjà les quatre champs : `reglesCarteDuHub` pour la grille et le volume,
  `projectedDangerZones: effets`).

### Données : qui lit, qui écrit

- **La copie projetée** (`projected…` de `useMapStore`) : écrite par `syncToPlayers` (fenêtre du
  meneur seulement, garde sur l'adresse), par `addPing` et `updateProjectedToken` (toutes les
  fenêtres), et par `applyRemoteUpdate` (le pont). Lue par `PlayerMapCanvas` (projecteur, Player
  Hub), par l'abonné du pont et par `useNexusSynchronizer` (tablettes). Après le chantier, le
  meneur n'écrit plus dans sa copie que ce qui vient de lui, plus les pings et les jetons des
  autres fenêtres.
- **Les réglages du meneur** (`gridColor`, `gridOpacity`, `mapVolume`, `dangerZones`, `tokens`) :
  écrits par Map-OS, enregistrés (`partialize`) ; le pont n'y écrit que `tokens` (positions) et
  `pings`, comme aujourd'hui.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : c'est le sujet. Le hub et le projecteur ne font plus écrire au meneur
  que pings et jetons ; `syncToPlayers` reste muet hors de la fenêtre du meneur.
- [x] Chemin de données : aucun module de `electron/` touché.
- [x] Tablettes : chemin distinct, non touché ; C7 le garde par un essai.
- [x] Les deux ports : non concernés (pont local entre fenêtres).
- [x] Textes affichés : aucun texte neuf à l'écran, aucune clé i18n.
- [x] Échap et surcouches : non concernés.
- [x] **Une zone de danger mal formée refuserait tout le message** : `lireChamps` rejette le
  segment entier si un champ échoue, et `effets` exige `x`, `y`, `width`, `height`, `rotation`
  finis. Le type `DangerZone` les a tous (obligatoires) ; l'essai de C3 part d'une zone faite par
  `addDangerZone`, pas d'un objet écrit à la main.
- [x] Débit : le volume se règle au curseur. Il passe par le même étranglement que le reste
  (`MAP_THROTTLE`, 33 ms, dernier état garanti).

### Écran : prompt Stitch

Aucun écran neuf : sans objet.

### Essais

- `npx vitest run --maxWorkers=4 src/services/CrossWindowEventService.test.ts` à chaque tâche,
  puis les voisins (`src/modules/map`, `src/modules/remote`, `electron/relayPolicy.test.ts`).
- `npx tsc -b`, `npx eslint` sur les fichiers touchés, contre-épreuve par mutations qui
  compilent.
- La suite complète en tâche de fond après chaque tâche, attendue avant la suivante.
- Pas d'e2e neuf : le pont se prouve dans le banc existant, qui lit les vrais magasins et
  l'abonné réel ; le parcours à travers les fenêtres est l'essai de David (C8).

## Tâches

- [x] T1 · Ce qui part seul — abonné du meneur : couleur, opacité, volume, zones de danger
      (zones comparées par contenu) — `CrossWindowEventService.ts`
      couvre C1, C2, C3, C7 · essais : `CrossWindowEventService.test.ts` (couleur seule, opacité
      seule, volume seul, zone posée / déplacée / retirée, et **un réglage sans changement de
      zone n'envoie pas les zones**) ; C7 : essai de `useNexusSynchronizer` qui garde la grille
      entière (existant à repérer, sinon un cas) · touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T1, GM-OS est fermé »). Huit essais neufs dans
      `CrossWindowEventService.test.ts` (« ce que le meneur règle part seul ») ; chaque envoi passe
      aussi le contrat réel des fenêtres (`lireMessageEntreFenetres`), zone typée `DangerZone` —
      le magasin est substitué dans ce banc, la zone ne vient donc pas d'`addDangerZone`. Sept
      rouges avant le code (rien ne partait) ; « mêmes zones recopiées, seules » vert avant et
      après. C7 : aucun essai n'existait, un cas ajouté à
      `useNexusSynchronizer.etatEnDirect.test.ts` (vert avant et après : caractérisation).
      Vérifié : `npx vitest run --maxWorkers=4` sur les deux fichiers (53 essais), `npx tsc -b`,
      eslint, contre-épreuve 11/11 (`mutrun.py`), voisins `src/services`, `src/modules/map`,
      `src/modules/remote`, `electron/relayPolicy.test.ts` (772 essais), suite complète verte
      (1 115 fichiers, 13 132 essais).
- [x] T2 · La liste blanche chez le meneur — `ceQueLeMeneurPrendDUneFenetre` remplace
      `stripProjectionDeLaCarte` ; commentaire de `mesureProjetee.ts`
      couvre C4, C5, C6 · essais : un message d'une fenêtre secondaire portant grille, carte,
      brouillard, météo, heure, son, zones ne change que pings et jetons ; **le scénario de C5**
      (couleur changée chez le meneur, ping reçu avec l'ancienne couleur, la couleur tient, et la
      rediffusion porte la nouvelle) ; non-régression : jeton déplacé reporté sur `tokens`, ping
      reporté sur `pings` ; `senderRole: 'gm'` garde tout · touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T2, GM-OS est fermé »). `ceQueLeMeneurPrendDUneFenetre`
      remplace `stripProjectionDeLaCarte` (supprimée : elle n'avait pas d'autre appelant) ; le
      commentaire de `mesureProjetee.ts` suit. Essais : trois sur la fonction (dont « ne fabrique
      pas de champ absent », en `toStrictEqual` : un `projectedPings: undefined` viderait les
      pings du meneur) ; le scénario de C5 dans `CrossWindowEventService.test.ts` (tout le reste
      tient, la rediffusion porte la couleur du meneur) ; **et le même scénario de bout en bout**
      dans `CrossWindowEventService.relay.test.ts` — deux fenêtres, leurs vrais magasins, le vrai
      relais : rouge avant le code, l'ancienne couleur `#123456` revenait chez le meneur et au
      Player Hub. Le chargeur de fenêtre de ce banc est sorti de son `describe` pour servir aux
      deux. Les essais existants de l'écho (cible, moniteur, échelle, décalage, règle) et du
      report des jetons et des pings restent verts (C6). Vérifié : 65 essais ciblés,
      `npx tsc -b`, eslint, contre-épreuve 6/6 (`mutrun2.py`), 778 essais voisins, suite
      complète verte (1 115 fichiers, 13 138 essais).
      Relevé en lisant le relais : le rôle `gm` n'est porté, en production, que par la fenêtre
      du meneur elle-même (`resolveRelayRole`, `electron/main.ts`) ; l'essai « une fenêtre qui
      se déclare meneur est crue entière » le simule avec une fenêtre secondaire, et sera repris
      en T3 par un message brut au nom du meneur.
- [x] T3 · Une fenêtre secondaire n'envoie que ses pings et ses jetons — abonné côté
      `!isMainInstance`
      couvre C9 · essais : une fenêtre secondaire qui a reçu carte et brouillard, puis pingue,
      n'envoie que `projectedPings` ; un jeton déplacé n'envoie que `projectedTokens` ; le
      message passe toujours `lireMessageEntreFenetres` · touche src/ ⛔
      **Fait le 13/12** (« Enchaîne T3, GM-OS est fermé »). Une fenêtre secondaire compare ses
      pings et ses jetons à ceux qu'elle **connaît déjà** — envoyés par elle ou reçus du meneur —
      et n'envoie que ceux-là. Essais de bout en bout dans `CrossWindowEventService.relay.test.ts`
      (deux fenêtres, vrais magasins, vrai relais ; le relais garde désormais le message livré
      pour qu'on lise sa charge) : un ping ne fait partir que le ping (avant : quatorze champs,
      brouillard compris) ; un jeton déplacé ne fait partir que les jetons et se reporte chez le
      meneur ; un ping reçu du meneur, ou déjà envoyé, ne repart pas avec le jeton suivant. Le
      message passe le contrat, puisque le meneur l'applique. L'essai du rôle `gm` (T2) publie
      désormais un message brut au nom de la fenêtre du meneur. Vérifié : 69 essais ciblés,
      `npx tsc -b`, eslint, contre-épreuve 8/8 (trois mutations survivaient d'abord : les deux
      derniers essais ont été ajoutés pour elles), 797 essais voisins, suite complète verte
      (1 115 fichiers, 13 142 essais).
- [x] T4 · Le guide de Map-OS (`22-Map-OS-le-plateau.md`, section « La grille » : ce qui part au
      projecteur ; ce que fait le ping d'un joueur), le registre § 352 et cette spécification
      couvre C10 · essai : `electron/guidesDuManuel.test.ts` · documentation seulement
      **Fait le 13/12** (« Enchaîne T4, GM-OS est fermé ») : guide 22, section « Projeter » (chaque
      réglage part seul ; seuls les pings et les pions déplacés reviennent ; encadré du correctif)
      et renvoi depuis « La grille ». Gardes du manuel vertes (43 essais).
- [x] T5 · Essai de David au projecteur (et au Player Hub) : couleur, opacité, ping d'un joueur,
      volume d'une carte vidéo, zone de danger — couvre C8 · **essai validé par David le 20/12/2026**

## Analyse

- 13/12 — relecture croisée du quoi, des décisions, du plan et des tâches :
  - Chaque critère a sa tâche et son essai : C1, C2, C3, C7 → T1 ; C4, C5, C6 → T2 ; C9 → T3 ;
    C10 → T4 ; C8 → T5 (à l'écran par David).
  - Aucune tâche sans critère.
  - Aucune contradiction avec une décision de David : la cible de projection reste au meneur
    (25/09), le chemin des tablettes est intact, rien d'enregistré ne change (AGENTS.md : aucune
    donnée de David touchée).
  - Aucun `[À TRANCHER]` restant.
  - `git status` du 13/12 : `CrossWindowEventService.ts`, son essai, `mesureProjetee.ts` et le
    guide 22 sont propres ; aucun n'est chez Codex.
  - **Un écart corrigé en écrivant** : la première version du quoi laissait le poids des échos
    « noté au § 1 bis » ; la liste blanche à la source (C9) le règle, il passe dans le champ.
  - **Un point à surveiller en T1** : `syncToPlayers` fabrique aussi un `projectedTokens` neuf à
    chaque réglage, donc chaque réglage de la grille renvoie déjà les jetons. Ce n'est pas un
    défaut visible ; le chantier ne le change pas (noté, pas corrigé).

## Revue du code (13/12)

Demande de David (13/12) : « Fais la revue du code de § 352 et § 353 », puis « Corrige les
points 1 à 3, GM-OS est fermé ». Revue faite par le skill `code-review`, chaque constat vérifié
dans le code.

- **Point 2 · Le retour n'était pas allégé.** C9 et la note sur le poids des échos promettaient
  qu'un ping ne fait plus voyager le brouillard : vrai de la fenêtre vers le meneur, faux au
  retour. 50 ms après chaque message d'une fenêtre secondaire, le meneur renvoyait à toutes les
  fenêtres la carte entière (`broadcastMapState()`), image du brouillard comprise. **Corrigé** :
  il ne renvoie que `projectedPings` et `projectedTokens`, les deux seules choses qu'une fenêtre
  peut avoir changées. Essai : « après le ping d'un joueur, le meneur ne renvoie que pings et
  jetons » (relais) ; l'essai C5 de `CrossWindowEventService.test.ts`, qui attendait la couleur
  dans ce renvoi, attend désormais pings et jetons seuls — la couleur part seule quand le meneur
  la change (T1), et l'essai « la couleur changée par le meneur tient après le ping d'un joueur »
  reste vert.
- **Point 3 · L'envoi différé d'une fenêtre secondaire était périmé.** Son minuteur de 33 ms
  envoyait l'état du moment du geste : un jeton déplacé par le meneur entre-temps revenait à son
  ancienne position chez le meneur (essai rouge : le PNJ revenait à x = 40). **Corrigé** :
  l'envoi relit l'état au moment de partir. Et rien n'est plus « connu » sans être parti : un
  envoi refusé avant l'état partagé reste à faire, et un message du meneur ne fait « connaître »
  que ce qu'il a changé (l'abonné compare à l'état précédent). Essais : « un jeton déplacé par
  le meneur pendant le délai d'une fenêtre ne revient pas en arrière », « un ping fait avant
  l'état partagé part dès que la fenêtre peut parler », « un jeton déplacé avant l'état partagé
  part avec le geste suivant ».
- **Vérifié** : les essais rouges d'abord (trois, puis un quatrième pour une mutation
  survivante) ; contre-épreuve 5/5 (renvoi complet rétabli, état du geste, « connu » avant
  l'envoi, mises à jour sans condition des pings et des jetons connus) ; `src/services`,
  `src/modules/remote`, `src/modules/map`, `src/components/hub` (76 fichiers, 844 essais) ;
  `npx tsc -b` ; eslint.
- **Deux pings presque simultanés** — noté au § 1 bis, puis corrigé le 13/12 (« Corrige les deux
  pings simultanés, GM-OS est fermé »). Le meneur remplaçait ses pings par la liste de la
  fenêtre : le sien, pas encore arrivé au projecteur, disparaissait. Il réunit désormais les deux
  listes par identifiant (`reunirLesPings`). Comme un ping n'est retiré que par la fenêtre qui l'a
  créé — son retrait arrive comme une liste où il manque —, deux règles s'y ajoutent : un ping qui
  a passé `DUREE_D_UN_PING` (3 s, `src/modules/map/dureeDUnPing.ts`) est écarté, et le meneur
  programme lui-même le retrait de chaque ping reçu. Essais au relais (rouges d'abord) : « deux
  pings presque simultanés : le meneur garde le sien », « le ping d'un joueur s'éteint chez le
  meneur, même si sa fenêtre ne le retire jamais », « un ping expiré ne revient pas avec la liste
  d'une fenêtre » (relevé de tout ce que le meneur a tenu, pas seulement de son état final).
  Trois essais unitaires dont les pings dataient de 1970 les datent de l'instant ; un quatrième
  remet à zéro les pings du meneur, que son magasin factice gardait d'un essai à l'autre. Contre-épreuve
  3/3 ; 848 essais voisins ; `tsc -b` ; eslint. La suite complète a relevé une tolérance devenue
  inutile dans `nomsSansEcrivainNiLecteur` : `removePing`, que plus personne n'appelait hors de son
  magasin, l'est désormais par le meneur ; sa ligne est retirée. Suite complète : 13 203 essais
  verts (1 117 fichiers).
