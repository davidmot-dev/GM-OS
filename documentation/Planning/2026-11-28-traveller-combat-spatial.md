---
title: "Traveller — « Combat spatial et abordages » (TRV-M3) — spécification, 28/11/2026"
date: 2026-11-28
type: chantier
jeux: ["Traveller"]
modules: ["Combat-OS"]
---
# Traveller — « Combat spatial et abordages » (TRV-M3) — spécification, 28/11/2026

> Demande de David (28/11) : « commence TRV-M3 ».
> Ligne de la synthèse : « postes, initiative, poussée, phases, tirs, missiles, coque, critiques,
> réparations et abordages (p. 156-171). Commencer par le périmètre du livre de base ; les batailles
> de flottes et règles renvoyant à *Garde Haute* demandent cette source ».
> État : livré le 28/11, à essayer par David — registre § 287. Pilote inchangé (2.3.0) : rien à réimporter.

Règles relues dans le livre de règles v2.2, chapitre « Combat spatial » (p. 160-170 ; PDF = imprimée
+ 1) :

- **le round** (p. 160) : six minutes, trois phases dans l'ordre de l'Initiative — **manœuvre**
  (Poussée), **attaque** (armes, abordages), **actions** (réparer, sauter, recharger…). Postes : pilote
  (un seul), capitaine (un seul), ingénieur, opérateur de capteurs, artilleurs (un par tourelle ou
  baie), marines, passagers ;
- **le début** (p. 161) : Zones de Portée spatiales — Adjacente (< 1 km), Proche (1-10 km), Courte
  (11-1 250 km), Moyenne (1 251-10 000), Longue (10 001-25 000), Très longue (25 001-50 000), Lointaine
  (> 50 000) ; **Initiative** une fois : 2D + Pilote + Poussée, plus l'Effet d'un test de Tactique
  (navale) du commandant ; **surprise** : le surpris n'agit pas au premier round ;
- **la manœuvre** (p. 161-162) : la Poussée va au **mouvement** (1, 1, 2, 5, 10, 25, 50 pour passer
  d'une zone à la suivante, répartissable sur plusieurs rounds ; deux vaisseaux qui se rapprochent
  additionnent leurs Poussées, celui qui fuit compte la différence) ou aux **manœuvres** (un point
  chacune) : assister les artilleurs (chaîne de tâches), amarrage (Pilote ; opposé, MD−2, si l'autre
  refuse), **évitement** (chaque point restant : MD − Pilote à une attaque reçue). À Proche ou
  Adjacente, le **combat rapproché** (p. 168) prend le relais ;
- **l'attaque** (p. 162-164) : 2D + Artilleur + MD DEX, 8+ ; MD : Courte +1, Longue −2, Très longue
  −4, Lointaine −6, laser pulsé +2, laser à faisceau +4, +1 par 1 000 t de la cible (+6 au plus) ; le
  pilote peut tirer une tourelle à MD−2 ou les montures fixes ; **tir ciblé** à Courte ou moins, MD−2,
  localisation choisie ; armes p. 163 — barbette à particules (Très longue, 4D, ×3 après blindage,
  Rayonnement), lance-sable, laser à faisceau (Moyenne, 1D), laser pulsé (Longue, 2D), rampe de
  missiles (4D, Intelligente, 12 missiles par tourelle) ; tourelles simple, double, triple, une par
  100 t de coque ; armes identiques d'une tourelle : un seul jet, +1 par dé et par arme en plus ;
- **les dégâts** (p. 164) : dés + Effet − Blindage, retirés de la Coque ; à 0, le vaisseau est
  détruit ; **coup critique** sur Effet 6+ qui fait des dégâts : localisation 2D (Capteurs, Générateur,
  Carburant, Arme, Blindage, Coque, Propulseur-M, Cargaison, Propulseur-S, Équipage, Passerelle),
  Sévérité = Effet − 5, cumul (la nouvelle ou l'ancienne + 1), à 6 : 6D de plus à chaque nouveau coup ;
  **dégâts soutenus** : chaque tranche de 10 % de la coque initiale, un critique de Sévérité 1 ; table
  des **Effets des coups critiques** (p. 165) ;
- **les réactions** (p. 164-166) : évitement (pilote) ; **défense à bout portant** (laser de tourelle,
  Artilleur, l'Effet retire des missiles de la salve ; +1 / +2 pour deux / trois lasers) ; **sable**
  (Artilleur réussi : blindage + 1D + Effet contre ce laser ; 20 conteneurs ; 8D aux équipes
  d'abordage) ;
- **les actions** (p. 166-167) : améliorer l'Initiative (Leadership, Effet au round suivant) ; saut en
  combat (difficulté +1 cran, 1D minutes) ; désactiver des systèmes (Ingénieur (Énergie)) ; surcharge
  du Propulseur-M (Ingénieur 10+, Poussée +1 au round suivant ; Effet −6 ou pire : critique de
  Sévérité 1 ; MD−2 cumulatif) et du générateur (Énergie +10 %) ; **réparation rapide** (Ingénieur 8+,
  MD − Sévérité, +1 par round sur le même critique, tient 1D heures ; ni la coque ni ce qui est détruit) ;
  recharger une tourelle (un round sans tirer) ; verrouillage (Électronique (capteurs), MD+2) ; guerre
  électronique ; réaffectation ;
- **les missiles** (p. 167-168) : salves (tous les missiles d'un vaisseau contre une cible dans un
  round), Poussée 10, impact immédiat à Moyenne ou moins, après 1 round à Longue, 4 à Très longue, 10 à
  Lointaine ; inertes après 10 rounds ; détection Électronique (capteurs) 6+ (8+ si le tireur n'est pas
  détecté, +1 par 10 missiles) ; contre-mesures : guerre électronique (10+, l'Effet retire des
  missiles, une fois par salve et par round), fuite, défense à bout portant ; **impact** : 2D + 1 par
  missile + Intelligente (NT le plus élevé entre missile et tireur, contre celui de la cible, +1 à +6,
  p. 76) − évitement, −2 si lancée à Lointaine, sans Artilleur ni portée ; dégâts 4D − blindage,
  **multipliés** par l'Effet, plafonné au nombre de missiles ; à Adjacente ou Proche, pas d'Intelligente ;
- **l'abordage** (p. 170) : à Adjacente, pendant les actions ; dure 2D rounds ; 2D + MD de chaque camp
  (armure, armement supérieurs +1, compétences et tactiques +2, nombre +1, écrasant +3, défenseur sans
  marines −2), attaquant − défenseur → table des Actions d'abordage (−7 ou moins à 7 ou plus).

**Les vaisseaux du livre** (p. 186-220) relus pour leurs armes et leur NT (texte, et en image pour le
Franc-Marchand, sans arme) : tourelle double vide (Éclaireur, Explorateur minier, Safari), tourelle
triple de lasers à faisceau + tourelle triple de rampes de missiles (Vaisseau de défense de système,
NT 15), deux barbettes à particules + deux tourelles triples de lasers à faisceau (Escorte rapprochée,
NT 14), deux tourelles triples de lasers à faisceau + deux de rampes de missiles (Corvette de
patrouille), huit tourelles triples vides (Croiseur mercenaire), laser pulsé fixe (Chasseur léger),
tourelle simple vide (Guigue), monture fixe vide (Navette auxiliaire, Vedette lente, Chaloupes) ;
aucune arme ailleurs. NT 12 partout, sauf ces deux-là et l'Éclaireur arpenteur (NT 14).

## Le quoi

### Parcours

1. **Le pirate surgit.** Le meneur ouvre l'onglet **Combat** du pupitre, ajoute un adversaire —
   « Corvette de patrouille » du livre, renommée « Le Charognard », Pilote 2, Artilleur 1, Tactique 1 —,
   le place à Longue portée. Le Beowulf a monté un laser pulsé et une rampe de missiles dans sa
   tourelle double (armes saisies une fois, gardées sur le vaisseau).
2. **L'Initiative.** Le pilote des Voyageurs lance 2D + Pilote ; le meneur saisit le total, la Tactique
   du capitaine (Effet) ; le module ajoute la Poussée, tire celle du pirate, range l'ordre.
3. **Le round.** Manœuvre : le meneur répartit la Poussée de chaque vaisseau (se rapprocher, fuir,
   garder pour l'évitement) ; la portée change selon la table. Attaque : pour le Beowulf, le module
   affiche le test (Artilleur, MD de portée, d'arme, de tonnage) ; le meneur saisit l'Effet du
   joueur ; dégâts, blindage, coque, critiques. Pour le pirate, le module tire son attaque ; le meneur
   coche « Évitement » si le pilote du Beowulf esquive. Une salve de missiles part : elle arrive dans
   un round ; l'opérateur de capteurs tente la guerre électronique, l'artilleur la défense à bout
   portant. Actions : réparation rapide d'un critique (Effet saisi), surcharge, recharger.
4. **L'abordage.** À Adjacente, les marines abordent : le meneur coche les avantages de chaque camp,
   le module tire les deux 2D et lit la table ; il reprend 1D rounds plus tard si le combat continue.
5. **La fin.** Le pirate est détruit, fuit ou se rend ; le meneur termine le combat. Les dégâts du
   Beowulf (coque, Poussée, Propulseur-S, carburant…) restent sur le vaisseau.

### Critères d'acceptation

- C1 · Adversaires : un des 21 vaisseaux du livre (armes et NT du livre) ou un vaisseau libre, avec les
  niveaux de son équipage ; armes montées à la main sur les tourelles (une par 100 t) et montures du
  livre, pour les adversaires comme pour le vaisseau des Voyageurs — essai
- C2 · Initiative : 2D + Pilote + Poussée + Effet de Tactique ; total saisi pour les Voyageurs, tiré
  pour les adversaires ; surprise ; l'Effet de Leadership au round suivant — essai
- C3 · Portées et manœuvre : sept Zones de Portée, Poussée de mouvement cumulée selon la table (somme
  à l'approche, différence à la fuite), manœuvres et évitement ; rappel du combat rapproché à Proche
  ou Adjacente — essai
- C4 · Attaques : MD affichés (portée, arme, tonnage, tir du pilote, tir ciblé, verrouillage,
  évitement) ; Effet saisi ou attaque tirée ; armes identiques d'une tourelle ; portée maximale ;
  dégâts + Effet − blindage, barbette ×3, coque ; vaisseau détruit à 0 — essai
- C5 · Coups critiques : Effet 6+ avec dégâts, localisation 2D (relance si absente), Sévérité, cumul,
  Sévérité 6 → 6D ; dégâts soutenus par tranche de 10 % ; effets de la table appliqués au vaisseau
  quand ils sont chiffrés (coque, blindage, Poussée, Énergie, carburant, Propulseur-S, armes), notés
  sinon (capteurs, équipage, passerelle, cargaison) — essai
- C6 · Réactions et actions : sable (blindage + 1D + Effet), défense à bout portant, réparation rapide
  (8+ − Sévérité, +1 par round, effet suspendu 1D heures), surcharges (Poussée +1, Énergie +10 %,
  critique sur −6, MD−2 cumulatif), recharge — essai
- C7 · Missiles : salves, vol selon la portée, inertes après 10 rounds, guerre électronique et défense à
  bout portant qui retirent des missiles, impact (+1 par missile, Intelligente, Lointaine −2, dégâts ×
  Effet plafonné) — essai
- C8 · Abordage : à Adjacente, MD des deux camps, table p. 170 et ses suites (MD+2, Coque −2D, 1D
  sans blindage, prise de contrôle) — essai
- C9 · Rounds et phases dans l'ordre de l'Initiative ; une ligne au journal par geste — essai
- C10 · Les tablettes voient le combat (round, phase, portées, coque et critiques, salves en approche)
  sans pouvoir le modifier — essai
- C11 · Le combat et les armes montées survivent au redémarrage et à l'export ; un état de TRV-M2
  (version 2) passe en version 3 sans perte — essai
- C12 · L'écran se lit à la table — **à l'écran par David** (dessin Stitch d'abord)

### Hors champ

- Le **combat rapproché** à six secondes (p. 168-169, règles des véhicules p. 134) : rappelé quand la
  portée tombe à Proche ou Adjacente, réglé à la main (décision de David du 28/11).
- Les baies d'armes, les missiles nucléaires et leurs variantes, les flottes : *Garde Haute*.
- Les capteurs en détail (cibles, précision, p. 156-157), la guerre électronique des communications,
  les arcs de tir et l'orientation des montures fixes, l'échelle terrestre (tirer sur un véhicule ou un
  Voyageur).
- Les blessures des occupants (critique « Équipage », « Passerelle ») : notées, à appliquer dans
  Combat-OS ; la cargaison détruite : notée, la soute du commerce n'est pas vidée d'office.
- Les réparations hors combat (p. 155) au-delà de ce que TRV-M1 fait déjà.

### Ce que David garde

- Le combat en cours, les armes montées sur le vaisseau des Voyageurs et sur les adversaires : dans la
  sauvegarde des modules de la campagne (export `.gmos`, sauvegarde automatique) ; les dégâts du
  vaisseau des Voyageurs restent après le combat.

## Décisions

- 28/11 — David : « Tout sauf le rapproché » → phases, Initiative, portées, tirs, évitement, coque,
  critiques, dégâts soutenus, réparation, missiles et contre-mesures, sable, abordages ; le combat
  rapproché seulement rappelé.
- 28/11 — David : « Même module, onglet Combat » → troisième onglet du pupitre « Vaisseau, sauts et
  commerce », état version 3 ; les coups au vaisseau des Voyageurs modifient le vaisseau ; pilote 2.3.0
  inchangé.
- 28/11 — David : « Vaisseaux du livre, armés à la main » → adversaires parmi les 21 vaisseaux (armes et
  NT relevés) ou libres ; armes de la table p. 163 montées à la main.
- 28/11 — David : « Voyageurs : Effet saisi ; adversaires : tirés » → le meneur saisit l'Effet (ou le
  total d'Initiative) des Voyageurs ; le module tire les tests des adversaires à partir des niveaux
  saisis de leur équipage, et tous les dés de dégâts, de localisation et de table.
- 28/11 — David, sur le dessin Stitch « Pupitre du meneur — Combat » : « Oui, deux corrections » →
  disposition reprise ; les cases d'abordage existent pour les deux camps ; le journal garde la forme
  des autres onglets (sans préfixe « [R3 Attaque] »).
- 28/11 — par défaut : une salve touchée avec un Effet de 0 ne fait pas de dégât — le livre multiplie
  les dégâts par l'Effet (p. 168) ; un coup critique applique l'effet de sa **nouvelle** Sévérité ; une
  réparation rapide suspend ce qui se rétablit (Poussée, Énergie, Propulseur-S désactivé, arme
  désactivée ou à MD−1), pas la coque, le blindage, le carburant perdu ni ce qui est détruit.
- 28/11 — par défaut : la portée se tient **entre le vaisseau des Voyageurs et chaque adversaire** (le
  combat ordinaire de la table : un équipage contre un ou plusieurs vaisseaux) ; la Poussée de
  mouvement s'accumule par adversaire jusqu'au seuil de la zone suivante.
- 28/11 — par défaut : un adversaire attaque le vaisseau des Voyageurs ; le meneur choisit ses armes et
  coche « Évitement » (MD − Pilote des Voyageurs, un point de Poussée restante en moins).
- 28/11 — par défaut : missiles ordinaires seulement (rampe NT 7, 4D, Intelligente), stock de 12 par
  tourelle ; la détection de la salve est rappelée, non jouée.

## Le comment

### Fichiers et réutilisation

- Moteur : `outils/traveller/vaisseau/moteur.mjs` (+ `.d.mts`) — version 3 : `vaisseau.armes` (armes
  montées), `combat` (round, phase, adversaires, portées, Poussée accumulée, critiques, salves,
  abordage) ; tables et règles pures dans `outils/traveller/vaisseau/combat.mjs` (zones, Poussée, armes
  p. 163, MD d'attaque, critiques p. 164-165, Intelligente, vol des missiles, abordage) ;
  `vaisseaux.mjs` : `nt` et `armes` du livre.
- Manifeste : nouvelles commandes, `versionDonnees` 3.
- Vues : onglet « Combat » (`CombatSpatialTraveller.tsx`), combat en cours dans la vue de l'équipage.

### Données : qui lit, qui écrit

- L'état du module, écrit par le moteur seul, sur commande du meneur ; la tablette lit une vue filtrée
  (pas le journal). Le vaisseau des Voyageurs est partagé avec les onglets Vaisseau et Commerce : un
  coup qui baisse la Poussée ou met le Propulseur-S hors service se voit au saut.

### Risques GM-OS (cochés)

- [x] Fenêtres, chemin de données, ports, Échap : ceux du cadre (TRV-M1, TRV-M2).
- [ ] Migration v2 → v3 : essai dédié.

### Écran : prompt Stitch

Écran « Pupitre du meneur — Combat spatial », à générer depuis ce document dans le projet Stitch de
TRV-M1 ; David choisit avant le code de l'interface.

### Essais

`electron/modulesDuJeu/travellerCombat.test.ts` (règles et moteur, exemples du livre : tourelle triple
de lasers pulsés 2D+4 p. 164), `VuesVaisseauTraveller.test.tsx`, e2e des captures de Traveller.

## Tâches

- [x] T1 · Armes et NT des 21 vaisseaux du livre → `vaisseaux.mjs` — couvre C1 · essai :
      `travellerCombat.test.ts` · essai dans electron/ ⛔
- [x] T2 · Tables et règles pures du combat (`combat.mjs`) : zones et Poussée, armes, MD d'attaque,
      dégâts, critiques et leurs effets, dégâts soutenus, Intelligente, missiles, abordage — couvre C3 à
      C8 · essai : `travellerCombat.test.ts`
- [x] T3 · Moteur version 3 : armes montées, combat (début, Initiative, phases, manœuvre, attaques,
      réactions, actions, salves, abordage, fin), migration v2 → v3, vue de l'équipage — couvre C1, C2,
      C9 à C11 · essai : `travellerCombat.test.ts`
- [x] T4 · Prompt Stitch et choix du dessin par David — couvre C12 (« Oui, deux corrections », 28/11)
- [x] T5 · Vues : onglet Combat du pupitre, combat dans la vue de l'équipage — couvre C1 à C10, C12 ·
      essai : `VuesVaisseauTraveller.test.tsx` · touche src/ ⛔
- [x] T6 · Manifeste, manuel 53/54, capture e2e, synthèse, registre — couvre C12 · à essayer par David

## Analyse

- 28/11 — Chaque critère C1 à C11 a sa tâche et son essai ; C12 est à l'écran par David. Aucune tâche
  sans critère ; aucun `[À TRANCHER]` de périmètre. Pas de contradiction avec AGENTS.md ni avec TRV-M1
  et TRV-M2 (même module, même état, pilote inchangé). `git status` : les fichiers du plan sont ceux de
  TRV-M1 et M2, commités par Claude Code (`ac546521`) ; aucun chez un autre agent. Les essais du moteur
  vivent dans `electron/` : « GM-OS tourne-t-il ? » avant T1.

## Réalisation — 28/11/2026

- Données : `vaisseaux.mjs` — `nt` et `armes` des 21 vaisseaux (texte, Franc-Marchand contrôlé en image).
- Tables et règles pures : `outils/traveller/vaisseau/combat.mjs` (+ `.d.mts`) — Zones de Portée et
  Poussée, armes et montures, MD d'attaque, dégâts, table des critiques (12 localisations × 6
  Sévérités, mot pour mot), dégâts soutenus, vol des missiles, Intelligente, abordage.
- Moteur : `moteur.mjs` en **version 3** — `vaisseau.nt`, `vaisseau.armes`, `vaisseau.critiques`,
  `combat` ; vingt et une commandes (préparation, Initiative, phases, manœuvre, attaque, contre-mesures,
  impact, réparation, surcharge, recharge, Leadership, verrouillage, abordage, fin) ; migration des
  versions 1 et 2 ; ordre d'Initiative dans la vue. Manifeste 3.0.0, libellé « Vaisseau, sauts,
  commerce et combat ». La commande de mouvement s'appelle `manoeuvre` : `mouvement` est celle de la
  caisse (TRV-M2).
- Vues : onglet « Combat » (`CombatSpatialTraveller.tsx`), combat en cours sur la tablette.
- Corrigé après la première capture : « Attaque de Le Charognard » devient « Attaque : Le Charognard » ;
  l'armement d'un adversaire se replie (« Armement (4 montures) ») ; « Recharger » ne paraît que pour
  une tourelle entamée.
- Vérifié : `npx tsc -b` ; lint ; `npx vitest run src/modules/modulesDuJeu electron --maxWorkers=4`
  (115 fichiers, 1 953 essais, dont `travellerCombat.test.ts` — 13 essais — et les vues — 12) ; e2e des
  captures de Traveller (scène « Combat » neuve, capture `jeu-traveller-combat.jpg` relue) ; manuel 53 et 54.
