---
title: "Traveller — « Atlas des mondes » (TRV-M4) — spécification, 28/11/2026"
date: 2026-11-28
type: chantier
jeux: ["Traveller"]
modules: []
---
# Traveller — « Atlas des mondes » (TRV-M4) — spécification, 28/11/2026

> Demande de David (28/11) : « ok tout est bon, fini TRV-M4, pour info j'ai rempli le corpus avec le
> livre Garde Haute ».
> Ligne de la synthèse : « génération et lecture des UWP, astroports, codes commerciaux, fiches de
> systèmes et routes. Distinguer les données choisies par le MJ d'une génération vérifiée contre les
> tables ».
> État : livré le 28/11, à essayer par David — registre § 288. Pilote inchangé (2.3.0) : rien à réimporter.

Règles relues dans le livre de règles v2.2, chapitre « Création de mondes et d'univers » (p. 242-257 ;
PDF = imprimée + 1), tables lues en image (routes commerciales p. 244, culture p. 250-251, NT p. 255,
codes de voyage p. 256) :

- **la carte** (p. 242-244) : sous-secteur de 8 × 10 hexagones, un parsec par hexagone, numérotés
  colonne-ligne (0101 à 0810) ; un monde sur 1D 4+ (MD −2 faille, −1 peu dense, +1 dense) ; géante
  gazeuse sauf sur 2D 10+ ; nom choisi par l'Arbitre ; zones Ambre et Rouge ; voies de communication
  tracées par l'Arbitre ; **routes commerciales** entre (Industriel ou Haute technologie) et
  (Astéroïdes, Désert, Gelé ou Non-industriel), et entre (Population élevée ou Riche) et (Agricole,
  Jardin ou Monde aquatique), à moins de quatre parsecs et reliés par une route de Saut 1 ou 2 (un
  point de ravitaillement — astroport ou géante gazeuse — tous les un ou deux hexagones, p. 245) ;
- **le profil** (p. 244-255) : Dimension 2D−2 ; Atmosphère 2D−7 + Dimension ; Température 2D + MD
  d'atmosphère ; Hydrographie 2D−7 + Atmosphère (0 si Dimension 0-1 ; MD−4 aux atmosphères 0, 1, A-F ;
  −2 chaud, −6 bouillant) ; Population 2D−2 ; Gouvernement 2D−7 + Population ; factions D3 (+1 au
  Gouvernement 0 ou 7, −1 à 10+), chacune un gouvernement et une puissance 2D ; culture D66 ; Loi 2D−7
  + Gouvernement ; Population 0 : Gouvernement, Loi, NT à 0 ; Astroport 2D (+1 Pop 8+, +2 Pop 10+, −1
  Pop 3-4, −2 Pop 2−) ; NT 1D + MD de la table p. 255 ; NT minimal selon l'atmosphère ; bases selon la
  classe d'astroport (Militaire, Navale, Éclaireurs, Corsaire ; MD+2 Loi 0, −2 Loi 2+ à la corsaire) ;
  zone Ambre à examiner : Atmosphère 10+, Gouvernement 0, 7 ou 10, Loi 0 ou 9+ (p. 256).
- **le profil se lit** : « Cogri 0101 CA6A643-9 N Ri Wa A » (p. 244).

## Le quoi

### Parcours

1. **Préparer le sous-secteur.** Le meneur ouvre l'onglet **Atlas**, nomme le sous-secteur, choisit sa
   densité, et clique « Générer le sous-secteur » : le module propose, hexagone par hexagone, les
   mondes tirés selon le livre. Le meneur garde la proposition, relance un monde, en efface un.
2. **Un monde à la main.** Le meneur place un monde de sa campagne (« Regina, 0104, A788899-C, N S,
   géante gazeuse ») : il est marqué « choisi par le meneur ».
3. **Lire un monde.** Un clic sur un hexagone ouvre sa fiche : profil lu en clair (astroport, taille,
   atmosphère, température, hydrographie, population, gouvernement, loi, NT), bases, géante gazeuse,
   codes commerciaux, zone, factions et culture, provenance, et ses notes.
4. **Voyager.** Depuis la fiche, « Escale ici » et « Destination » : le commerce et le saut reçoivent
   le monde et la distance en parsecs, calculée sur la carte.
5. **Les tablettes** voient la carte et la table des mondes que le meneur a marqués connus.

### Critères d'acceptation

- C1 · Carte de 8 × 10 hexagones ; distance entre deux hexagones en parsecs — essai
- C2 · Génération d'un monde selon le livre (tous les jets ci-dessus, NT minimal signalé, zone Ambre
  proposée) ; d'un sous-secteur (présence selon la densité) — essai sur des dés fixés
- C3 · Proposition à garder, relancer ou effacer ; provenance « généré selon le livre », « généré puis
  modifié », « choisi par le meneur » — essai
- C4 · Saisie et correction d'un monde (profil, hexagone, bases, géante gazeuse, zone, notes) — essai
- C5 · Routes commerciales calculées selon la table et la règle du Saut 1-2 ; voies de communication
  tracées à la main — essai
- C6 · Escale et destination choisies dans l'atlas : parsecs calculés pour le commerce et le saut — essai
- C7 · Tablettes : mondes connus seulement, sans factions, culture, notes ni provenance — essai
- C8 · Les mondes du commerce (TRV-M2) passent dans l'atlas sans perte (version 4, migration) — essai
- C9 · L'écran se lit à la table — **à l'écran par David** (dessin Stitch d'abord)

### Hors champ

- Le secteur entier (16 sous-secteurs), les autres planètes d'un système, les étoiles, la carte de la
  surface.
- Les rencontres, la loi et les peines à la table (p. 252-253), les biens interdits par Niveau de loi.
- Les sous-secteurs publiés de l'Espace Reconnu : le meneur les saisit lui-même.

### Ce que David garde

- Le sous-secteur, ses mondes, leurs notes et les voies : dans la sauvegarde des modules de la campagne
  (export `.gmos`, sauvegarde automatique) ; les mondes déjà notés au commerce sont repris.

## Décisions

- 28/11 — David : « Carte + génération complète » → carte du sous-secteur, génération selon le livre,
  distances, routes commerciales, voies tracées à la main ; le commerce et le saut lisent les distances.
- 28/11 — David : « Même module, onglet Atlas » → quatrième onglet ; les mondes sont ceux du commerce,
  enrichis ; état version 4 ; pilote 2.3.0 inchangé.
- 28/11 — David : « Proposition à valider » → le module propose, le meneur garde, relance ou efface ;
  chaque monde porte sa provenance ; les jets vont au journal.
- 28/11 — David : « Monde par monde » → case « Connu des Voyageurs » ; la tablette voit carte et
  table des mondes connus, sans factions, culture ni notes.
- 28/11 — David, sur les deux dessins Stitch « Pupitre du meneur — Atlas » : « B, hexagones jointifs » →
  carte pavée comme celle du livre ; légende et « Corriger » repris de la version A.
- 28/11 — par défaut : la numérotation suit le livre (colonne-ligne, colonnes paires décalées d'un
  demi-hexagone vers le bas, comme sur la carte p. 256) ; un monde généré s'appelle « Monde 0304 »
  jusqu'à ce que le meneur le nomme (le livre laisse le nom à l'Arbitre).
- 28/11 — par défaut : les mondes notés avant l'atlas (escales du commerce) sont « choisis par le
  meneur » et connus des Voyageurs ; un monde généré est inconnu jusqu'à ce que le meneur coche.
- 28/11 — par défaut : la zone Ambre n'est que proposée (le livre : « devrait être soumis à examen ») ;
  la Rouge reste au choix du meneur ; un NT sous le minimum vital est signalé, pas corrigé.

## Le comment

- Tables et règles pures : `outils/traveller/vaisseau/mondes.mjs` (génération, distance, routes) ;
  `commerce.mjs` garde la lecture du profil et les codes commerciaux.
- Moteur : `moteur.mjs` version 4 — `commerce.mondes` reçoit `hex`, `bases`, `geante`, `temperature`,
  `factions`, `culture`, `provenance`, `connu`, `notes` ; `atlas` (nom, densité, voies, proposition) ;
  commandes de l'atlas ; migration v3 → v4 ; vue de l'équipage filtrée.
- Vues : onglet « Atlas » (`AtlasTraveller.tsx`, carte en SVG), atlas des mondes connus sur la tablette.
- Risques GM-OS : ceux du cadre ; migration v3 → v4 essayée.

## Tâches

- [x] T1 · Tables et règles pures (`mondes.mjs`) — couvre C1, C2, C5 · essai : `travellerAtlas.test.ts` ⛔
- [x] T2 · Moteur version 4 : mondes enrichis, atlas, propositions, voies, escale et destination par
      l'atlas, migration, vue filtrée — couvre C3, C4, C6 à C8 · essai : `travellerAtlas.test.ts` ⛔
- [x] T3 · Prompt Stitch et choix du dessin — couvre C9
- [x] T4 · Vues : onglet Atlas, atlas sur la tablette — couvre C1 à C7, C9 · essai :
      `VuesVaisseauTraveller.test.tsx` · touche src/ ⛔
- [x] T5 · Manifeste, manuel 53/54, capture e2e, synthèse, registre — à essayer par David

## Analyse

- 28/11 — Chaque critère a sa tâche et son essai ; C9 à l'écran par David. Aucun `[À TRANCHER]` de
  périmètre. Même module et même état que TRV-M1 à M3 (commités par Claude Code, TRV-M3 non commité) :
  aucun fichier chez un autre agent. Garde Haute (corpus rempli par David le 28/11) ne touche pas ce
  lot ; il intéresse le combat spatial (baies, missiles, flottes), hors champ de TRV-M3.

## Réalisation — 28/11/2026

- Tables et règles pures : `outils/traveller/vaisseau/mondes.mjs` (+ `.d.mts`) — carte, distance,
  densité, tables du profil, factions, culture (D66 relue en image), bases, NT et ses MD (table lue en
  image), NT minimal, zone Ambre à examiner, génération jet par jet, présence, routes commerciales.
- Moteur : `moteur.mjs` en **version 4** — les mondes du commerce reçoivent `hex`, `bases`, `geante`,
  `temperature`, `factions`, `culture`, `provenance`, `connu`, `notes` ; `atlas` (nom, densité, voies,
  proposition) ; huit commandes ; la destination prend sa distance sur la carte ; migration v3 → v4 ;
  vue de l'équipage filtrée (mondes connus et ceux que le commerce nomme). Manifeste 4.0.0, libellé
  « Vaisseau, sauts, commerce, combat et atlas », description ramenée sous 600 caractères.
- Vues : onglet « Atlas » (`AtlasTraveller.tsx`, carte SVG à trois couches), atlas sur la tablette.
- Corrigé en chemin : la température relançait 2D à chaque ligne de sa table (essai C2) ; la première
  capture montrait les routes par-dessus les noms — trois couches désormais ; « Monde 0101 — 0101 ».
- Vérifié : `npx tsc -b` ; lint ; `npx vitest run src/modules/modulesDuJeu electron --maxWorkers=4`
  (116 fichiers, 1 968 essais, dont `travellerAtlas.test.ts` — 11 — et les vues — 16) ; e2e des
  captures de Traveller (scène « Atlas » neuve, capture `jeu-traveller-atlas.jpg` relue) ; manuel 53 et 54.
