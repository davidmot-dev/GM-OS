# Alien — la colonie (*Building Better Worlds*) — spécification, 06/12/2026

> Demande de David (06/12) : « continue dans l'ordre proposé » ; la ligne 190 du registre (§ 253-254)
> gardait « la colonie (attributs, initiatives, Cycle) » pour un chantier à part. Choix de David le
> 06/12 : « Spécifier maintenant ».
> État : **spécifié, pas commencé** — premier geste : T1 (prompt Stitch) — registre § 326

Livre : *Building Better Worlds* (anglais, `docs/systems/alien/livres.json`, clé
`building-better-worlds`, PDF = imprimée + 4). Pages relues **en image** le 06/12 : 280 (niveau de
développement, initiatives), 281-284 (catalogue des initiatives), 285 (équipe de commandement,
démarrage), 286 (modificateurs de mission, Cycle, phase 1), 288 (phases 2 à 4). Le corpus relu le
15/11 couvre le reste : `equipe-de-commandement-et-cycle-de-la-colonie-….md` (table des incidents,
p. 287) et `gestion-des-attributs-et-initiatives-de-colonie-….md` (sponsors, missions, p. 279).

## Ce qui existe déjà

- **Table-OS** : les 23 tables de *Building Better Worlds* du § 254, dont « Incidents de colonie »,
  « Sponsors », « Mission principale ». On les tire à la main ; rien ne garde la colonie.
- **Les modules du jeu** (`src/modules/modulesDuJeu/`) : catalogue, vue du meneur, vue joueur,
  état privé sauvé avec la campagne et l'export `.gmos`. Alien en a trois (MU/TH/UR, détecteur,
  combat spatial, `outils/alien/modules/`), Pendragon six (§ 310-311), avec un raccord qui lit la
  fiche d'un personnage (`raccordPendragon.ts`, `PortPendragon.lire`).
- **Le jet d'Alien** lit la réserve d'une compétence sur la fiche : `jet.alien.competences` relie
  chaque compétence à son attribut (`commandement`, `manipulation`, `observation`,
  `machines_lourdes`, `comtech` : les cinq compétences clés des officiers).

## Ce que dit le livre

- **Six attributs** : Économie, Potentiel, Productivité, Maintenance, Science, Moral (*Spirit*).
  Au moins 1, sans plafond (p. 280). « En jeu », la meneuse lance autant de dés de base que
  l'attribut ; les réussites disent comment la colonie fait face (p. 280).
- **Démarrage** (p. 285) : région ; D3+1 par attribut, plus la mission principale (p. 286) et le
  potentiel de la région (p. 278) ; niveau de développement (« presque toujours Inceptor ») ;
  initiatives de départ choisies par les joueurs, « coûts et bonus appliqués aussitôt » ; équipe de
  commandement, PJ ou PNJ, avec l'accord de la meneuse.
- **Niveau de développement** (p. 280) : la somme des six attributs → Inceptor (6-30 : 1 politique,
  1 installation ou projet), Ancrage (31-40 : 1, 2), En expansion (41-53 : 2, 2 dont au moins un
  projet), Établie (54-68 : 2, 3 dont un projet), Exploitable (69-85 : 3, 3 dont un projet),
  Autonome (86+ : « ce n'est plus vraiment une colonie »).
- **Initiatives** (p. 280-284), 72 au catalogue, 4 par attribut et par type :
  - *politique* : gratuite, dure deux Cycles complets sans changement possible ;
  - *installation* : coûte 1 point de l'attribut concerné, se bâtit une fois, agit à chaque Cycle
    ensuite (souvent « +1 au jet de tel officier », « +1 aux jets d'OBSERVATION en prospection »,
    une relance d'incident, le droit de forcer un jet d'officier) ;
  - *projet* : coûte 1 Économie, dure un Cycle.
- **Le Cycle** : six mois, deux ou trois scénarios ; en fin de Cycle (p. 286-288) :
  1. *Incidents* : un D66, plus un D66 par effet hostile (radiations Fortes ou Extrêmes, atmosphère
     Corrosive, climat Glacial, Chaud ou Brûlant, ou un effet régional : dégazages, séismes,
     ouragans, volcans, tornades, pluies acides) ; **on garde le plus haut** ;
  2. *Commandement* : chaque officier teste sa compétence clé ; jamais forcé ; aide jusqu'à +3 dés ;
     0 succès −1, 1 succès rien, 2+ succès +1 à son attribut ; le Superviseur colonial : −2 ou +2
     points répartis au hasard ;
  3. *Évolution* : nouveau niveau ; une montée ou une descente a des effets « décidés par la
     meneuse » ; **un attribut à 0 en fin de Cycle : la colonie échoue** et se disperse au Cycle
     suivant ;
  4. *Initiatives* : les joueurs choisissent, qu'ils siègent ou non ; sans PJ dans l'équipe, la
     meneuse choisit.
- Équipe (p. 285) : Superviseur colonial (Commandement, tous), Directeur corporatif (Manipulation,
  Économie), Marshal civil (Commandement, Moral), Prospecteur général (Observation, Potentiel),
  Délégué syndical (Machines lourdes, Productivité), Ingénieur en chef (Comtech, Maintenance),
  Conseiller scientifique (Observation, Science).

## Le quoi

### Parcours

1. **Fonder la colonie** (avant la première séance, ou à l'arrivée). Dans « Modules du jeu », la
   meneuse ouvre **« La colonie »** et suit la création : nom et planète ; mission (D66 ou au
   choix) et sponsors (2D6) ; D3+1 par attribut, modifiés par la mission et le potentiel de la
   région ; le niveau s'affiche ; elle pose les initiatives de départ dans les quotas (coûts et
   bonus appliqués) ; elle attribue les sept postes à des PJ ou à des PNJ de la campagne.
2. **En séance, une tempête frappe la colonie** : elle lance l'attribut Maintenance (dés de base) ;
   le module dit les réussites.
3. **Fin de Cycle**, phase par phase, chacune confirmée avant la suivante :
   1. les effets hostiles cochés sur la fiche donnent le nombre de D66 ; le plus haut est gardé, son
      effet s'applique (un PNJ malade ou tué se dit, la meneuse choisit lequel) ; « Durcissement des
      installations » permet une relance ;
   2. pour chaque poste, GM-OS compose la réserve (attribut + compétence clé lus sur la fiche du
      titulaire, + aide 0 à 3, + bonus des installations), la lance, applique ±1 (ou ±2 au hasard
      pour le Superviseur) ; on ne force que si « Améliorations de l'I.A. » est bâtie, une fois ;
   3. le module recalcule le niveau, dit la montée, la descente ou l'échec (un attribut à 0) ;
   4. la meneuse choisit les initiatives du Cycle dans les quotas ; coûts et bonus s'appliquent ;
      les politiques en cours restent verrouillées ; les projets du Cycle passé s'éteignent.
   Le Cycle se clôt ; son bilan reste dans l'historique de la colonie.
4. **Sur la tablette**, un joueur ouvre la colonie : attributs, niveau, initiatives actives,
   équipe, historique des Cycles — sans rien modifier.

### Critères d'acceptation

- C1 · Création : D3+1 par attribut, modificateurs de mission (p. 286) et de région, plancher de 1 ;
  tirages D66 et 2D6 de mission et de sponsors conformes à la p. 279 — essai.
- C2 · Le niveau de développement et ses quotas suivent la table de la p. 280, bornes comprises
  (30/31, 40/41, 53/54, 68/69, 85/86) — essai.
- C3 · Le catalogue porte les 72 initiatives des p. 281-284, relues en image : nom, type,
  attribut, effets — essai (compte et contrôle) et relecture croisée.
- C4 · Une initiative applique son coût (1 point de l'attribut, 1 Économie, rien) et ses bonus
  aussitôt ; une politique reste deux Cycles sans pouvoir être changée ; un projet dure un Cycle ;
  une installation ne se bâtit qu'une fois — essai.
- C5 · Les quotas sont tenus, « au moins un projet » compris ; un choix hors quota est refusé et
  dit pourquoi — essai.
- C6 · Phase 1 : un D66 plus un par effet hostile coché, le plus haut gardé ; l'effet de la table
  (p. 287) s'applique ; une relance si l'installation le permet — essai.
- C7 · Phase 2 : la réserve se compose depuis la fiche du titulaire, l'aide est bornée à 3, les
  bonus d'installation s'ajoutent ; 0/1/2+ succès → −1/0/+1 ; Superviseur ±2 répartis au hasard ;
  forcer seulement avec « Améliorations de l'I.A. », une fois par Cycle — essai.
- C8 · Phase 3 : montée, descente et échec (attribut à 0) dits au bon moment ; aucun attribut sous
  0, ni sous 1 hors fin de Cycle — essai.
- C9 · Chaque phase se confirme ; un Cycle interrompu reprend où il en était, sans relancer les dés
  déjà tirés — essai.
- C10 · L'état de la colonie survit au redémarrage et part dans l'export `.gmos` de la campagne ; le
  hub et le projecteur ne l'écrasent pas — essai.
- C11 · La vue joueur ne montre que la colonie, en lecture seule ; aucune commande joueur n'est
  acceptée — essai.
- C12 · « Lancer l'attribut » en séance lance autant de dés de base que l'attribut — essai.
- C13 · Le module n'apparaît que pour le pilote Alien — essai.
- C14 · Le dessin retenu par David (Stitch), lisible dans les deux régimes — **à l'écran par
  David**.
- C15 · Une colonie fondée puis un Cycle complet joués à la table — **à l'écran par David**.

### Hors champ

- La population (le livre ne la suit pas, p. 286).
- Les effets « décidés par la meneuse » d'une montée ou d'une descente de niveau (percée de mission,
  récompenses des PJ, revers) : dits et notés, pas calculés.
- Les propositions des joueurs depuis la tablette (décision Q4 : lecture seule).
- La génération de la planète et de la région (déjà dans Table-OS, § 254) : la création les
  saisit ou les reprend d'un tirage.

### Ce que David garde

- La colonie, son historique de Cycles et ses initiatives : dans l'état du module, sauvé avec la
  campagne et exporté avec elle.
- Les fiches des PJ et des PNJ **ne sont jamais écrites** par ce module : il les lit seulement.

## Décisions

- 06/12 — David, ligne 190 : « Spécifier maintenant ».
- 06/12 — David, Q1 « Fiche et Cycle » → la fiche, la création et le Cycle en quatre phases.
- 06/12 — David, Q2 « Catalogue transcrit » → les 72 initiatives lues en image, coûts, durées et
  quotas appliqués.
- 06/12 — David, Q3 « GM-OS lance » → les tests d'officier se composent depuis la fiche du
  titulaire.
- 06/12 — David, Q4 « Lecture seule » → la tablette montre la colonie, sans commande.
- Détail, mon choix, à revoir par David :
  - le livre ne dit pas si l'effet d'une politique revient à chaque Cycle : il s'applique **une
    fois, au lancement** (« coûts et bonus appliqués aussitôt », p. 285), et rien n'est repris à
    son terme ;
  - un effet d'installation du type « +1 au jet de tel officier » s'ajoute en dés à la phase 2 ;
    ceux qui visent des jets de PJ en séance (« +1 aux jets de SOINS MÉDICAUX dans la colonie ») sont
    affichés, pas appliqués au pupitre ;
  - un poste vacant ne teste pas (le livre ne le dit pas, corpus « Non couvert ») : son attribut ne
    bouge pas, et le module le signale.
- [À TRANCHER au dessin] Le style : comme les autres modules d'Alien (consigne « un nouveau module
  prend l'habillage du module existant du jeu »), à choisir par David sur la maquette Stitch.

## Le comment

### Fichiers et réutilisation

- `outils/alien/modules/colonie/` (nouveau, sur le modèle de `combat-spatial/`) : `manifeste.json`,
  `moteur.mjs` (état, commandes, validation), `catalogue.mjs` (les 72 initiatives, les tables de la
  p. 280 et de la p. 286, l'équipe) et leurs `.d.mts`. Les incidents (p. 287) se reprennent du
  corpus relu, pas de Table-OS.
- `src/modules/modulesDuJeu/catalogue.ts` : le manifeste au catalogue (corpus `alien`).
- `src/modules/modulesDuJeu/colonieAlien/` (nouveau) : vues du meneur et du joueur, et le raccord
  **en lecture** des fiches (attribut + compétence clé), sur le modèle de `PortPendragon.lire`.
- Contrat des modules : au plus 64 commandes ; grouper les gestes d'une phase sous une commande à
  champ `geste` (leçon de Traveller, 28/11).
- Documentation : manuel `54-Jeu-Alien.md` (§ « La colonie »), `53`, synthèse (A14), registre ;
  captures e2e de la vue du meneur et de la vue joueur.

### Données : qui lit, qui écrit

- L'état de la colonie : écrit par le seul moteur, sur commande du meneur ; lu par les deux vues ;
  sauvé par le protocole des modules (`protocole.ts`, `sauvegarde`).
- Les fiches des titulaires : **lues** au moment du test, jamais écrites.
- Le registre des magasins (`registreComplet`, `nomsSansEcrivainNiLecteur`) si un magasin neuf
  apparaît : à lancer avant le push (leçon du 04/12).

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : les commandes viennent du seul meneur ; la vue joueur ne commande rien.
- [x] Chemin de données : rien dans `electron/`.
- [x] Tablettes : la vue joueur se lit après un rechargement (état reçu du meneur, pas gardé en
      mémoire).
- [x] Ports : la vue joueur passe par le SyncServer (`mediaPort`), comme les autres modules.
- [x] Textes : en français dans les vues ; deux régimes à l'écran (C14).
- [x] Échap et surcouches : le module s'ouvre dans l'hôte des modules, sans surcouche neuve.

### Écran : prompt Stitch

Écran neuf : maquette Stitch **avant** le code d'interface (consigne du 02/11). T1 : captures
Playwright du détecteur et du combat spatial (l'habillage d'Alien), puis prompt écrit depuis le code
— la fiche (six jauges d'attribut, niveau et quotas, équipe à sept postes, initiatives actives et
leurs Cycles restants) et le déroulé du Cycle (quatre phases, chacune avec ses dés et sa
confirmation) ; vue joueur en lecture. David choisit le dessin.

### Essais

- Moteur : `npx vitest run --maxWorkers=4 src/modules/modulesDuJeu/colonieAlien` (création, niveau,
  quotas, initiatives, phases 1 à 4, reprise, refus des commandes joueur).
- Catalogue : compte (72), un contrôle par ligne relue.
- `src/modules/modulesDuJeu/sauvegarde.test.ts`, `catalogue.test.ts` ; la suite complète avant le
  push (gardes des magasins).
- `npx tsc -b` ; e2e des captures.

## Tâches

- [ ] T1 · Captures de départ et prompt Stitch ; David choisit le dessin · couvre C14 · sans src/
- [ ] T2 · Le catalogue : 72 initiatives, tables p. 280 et p. 286, équipe — `catalogue.mjs` · couvre
      C2, C3 · essai : compte et contrôles
- [ ] T3 · Le moteur, création et fiche (D3+1, mission, sponsors, région, niveau, initiatives de
      départ, postes) — `moteur.mjs` · couvre C1, C2, C4, C5, C12 · essai : moteur
- [ ] T4 · Le moteur, le Cycle (quatre phases, confirmation, reprise sans relance) · couvre C6-C9 ·
      essai : moteur
- [ ] T5 · Le raccord en lecture des fiches et la composition de la réserve · couvre C7 · essai ·
      touche src/ ⛔
- [ ] T6 · Les vues du meneur et du joueur, au dessin retenu ; le catalogue des modules · couvre C11,
      C13, C14 · essai : vues · touche src/ ⛔
- [ ] T7 · Sauvegarde, export, multi-fenêtres · couvre C10 · essai : `sauvegarde.test.ts`,
      persistance · touche src/ ⛔
- [ ] T8 · Manuel 54 et 53, captures, synthèse (A14), registre
- [ ] T9 · Fonder une colonie et jouer un Cycle à la table · couvre C14, C15 · à essayer par David

## Analyse

- 06/12 — relecture croisée :
  1. Chaque critère a sa tâche et son essai ; C14 et C15 sont à l'écran par David.
  2. Aucune tâche sans critère.
  3. Aucune contradiction connue avec les décisions du registre ; le pilote d'Alien ne change pas
     (le module lit `jet.alien.competences` tel quel).
  4. Aucun `[À TRANCHER]` de périmètre ; le style se tranche au dessin (T1) ; trois détails choisis
     par moi, listés aux Décisions.
  5. `git status` : `catalogue.ts` des modules et `outils/alien/` ne sont pas en cours chez l'autre
     agent.
- Résumé : 15 critères, 9 tâches ; T5 à T7 touchent `src/` ; David choisit le dessin (T1) et
  essaie C14 et C15.
