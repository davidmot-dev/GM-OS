---
title: "Traveller — « Garde Haute : armes lourdes, flottes et escadrons » (TRV-M5) — spécification, 28/11/2026"
date: 2026-11-28
type: chantier
jeux: ["Traveller"]
modules: []
---
# Traveller — « Garde Haute : armes lourdes, flottes et escadrons » (TRV-M5) — spécification, 28/11/2026

> Demande de David (28/11) : « ok tout est bon, fais le lot de garde haute ensuite commit et pousse ».
> Le lot est celui que la livraison de TRV-M4 proposait : « une suite au combat spatial : baies
> d'armes, variantes de missiles, batailles de flottes ».
> État : livré le 28/11, **essayé par David le 28/11** (« ok tout est bon ») — registre § 289. Pilote inchangé (2.3.0) : rien à réimporter.

Sources relues dans le livre *Garde Haute* (v2, PDF = imprimée + 1, registre `livres.json`) :
chapitre « Armes et écrans » (p. 26-42), « Chasseurs » (p. 100-102), « Bataille entre flottes »
(p. 103-122). Le corpus `docs/systems/traveller/supplements/garde-haute/rules/` est abîmé
(générations recollées, tables tronquées, valeurs fausses) : il ne sert pas de source.

## Le quoi

### Parcours

1. **Un duel avec l'armement de Garde Haute** (onglet Combat). Le meneur arme un croiseur ennemi
   d'une baie moyenne de canons à mésons et de barbettes à plasma, charge des torpilles nucléaires
   dans une baie de torpilles, et pose des batteries de défense à bout portant et un écran à mésons
   sur le vaisseau des Voyageurs. Au tir, GM-OS applique le multiplicateur de la monture, l'AP, les
   MD des baies et des armes spinales contre les petites cibles ; la salve vole selon la Poussée de
   sa munition, perd la moitié de ses missiles toutes les cinq rounds, frappe avec ses dés à elle ; la
   batterie intercepte, l'écran retire ses dés multipliés par l'Effet.
2. **Un escadron de chasseurs en duel.** Le meneur ajoute un adversaire « escadron de six chasseurs
   légers » : il attaque d'un seul jet avec MD+5, ses dégâts se multiplient par l'Effet, et il perd
   un chasseur à chaque coque d'appareil perdue ou à chaque coup critique.
3. **Une bataille de flottes** (onglet Flotte). Le meneur forme deux flottes — celle des Voyageurs
   peut recevoir leur propre vaisseau — avec des vaisseaux du livre ou saisis, leurs escadrons de
   chasseurs et leur réserve, choisit les vaisseaux amiraux, la portée de départ. GM-OS calcule chaque
   fiche de vaisseau de flotte (MD offensif et défensif, coque ajustée, seuils, défense de salve,
   écrans, lance-sables). Round par round : Initiative, manœuvre de la flotte, lancement des chasseurs,
   tirs sans jet pour toucher (Efficacité des attaques), salves contre la défense de salve, critiques
   de flotte, radiations, ions, réparations, moral, rupture, dispersion.
4. **La tablette** voit l'état de la bataille de flottes : la portée, chaque vaisseau et sa coque —
   sans désigner le vaisseau amiral adverse.

### Critères d'acceptation

- C1 · Armes de tourelle, de barbette, de baies (trois tailles) et spinales de Garde Haute, montures
  par Points d'emport (1 par 100 t ; grande baie 5 ; spinale tonnage ÷ 100) — essai
- C2 · Dégâts : AP, mésons sans blindage, multiplicateurs (3, 10, 20, 100, 1 000 × facteur), spinales
  à particules et électromagnétiques en pourcentage, MD des baies et spinales selon la cible et la
  portée, Frappe et Bombardement orbital, perceuse laser — essai sur les exemples du livre
- C3 · Missiles et torpilles de Garde Haute : dégâts, Poussée et temps de vol, attrition toutes les
  cinq rounds (sauf longue portée et torpilles), ogives multiples, torpilles contre les petits
  vaisseaux, anti-radiation, ions — essai
- C4 · Batteries de défense à bout portant (laser, Gauss), écrans à mésons et amortisseurs nucléaires
  (« modifier l'incidence des écrans ») — essai
- C5 · Critiques des grands vaisseaux (2 000, 10 000, 100 000 t) ; tables cargaison/armes et
  équipage entre vaisseaux de plus de 5 000 t — essai
- C6 · Escadron de chasseurs en duel : un jet par type d'arme, MD+1 par chasseur après le premier,
  dégâts × Effet, pertes d'appareils — essai
- C7 · Fiche de vaisseau de flotte calculée depuis la saisie (p. 108-111), corrigeable valeur par
  valeur ; escadron de chasseurs (p. 112) ; exemple du *Panthère* retrouvé — essai
- C8 · Bataille : Initiative de flotte, manœuvre et Poussée cumulée, lancement des chasseurs (tubes ×
  10), tirs (Efficacité des attaques, blindage, demi-blindage, armes spinales au jet), salves et
  défense de salve, écrans, lance-sables, ions, radiations, critiques de flotte (p. 118-119) — essai
  sur l'exemple des 50 petites baies (1 500 avant Efficacité)
- C9 · Actions : points de réparation, rupture, dispersion et ralliement, moral, récupération des
  chasseurs (p. 102) — essai
- C10 · L'état survit : version 5 de l'état, migration de la version 4 — essai
- C11 · Tablette : la bataille sans le vaisseau amiral adverse — essai
- C12 · Les écrans se lisent à la table — **à l'écran par David** (dessin Stitch d'abord)

### Hors champ

- La conception de vaisseaux (chapitres 1 à 6), les stations, les ordinateurs et capteurs avancés,
  la technologie exotique (dont le générateur de sphère noire), les rôles d'équipage, les plans de
  pont, les actions d'abordage de Garde Haute (p. 123-132), le catalogue des 50 vaisseaux (saisis à
  la main).
- Le Schéma des manœuvres de flotte (quadrants et secteurs, p. 121-122) : une portée entre les deux
  flottes, et une par escadron détaché.
- Les petits vaisseaux à Points fixes (portées réduites) ; les conteneurs de lance-sable autres que le
  sable ; les missiles anti-torpille et à fragmentation en interception (rappelés au journal).
- Les armes d'échelle terrestre montées sur vaisseau.

### Ce que David garde

- Les armes montées, les flottes, leurs fiches et l'état de la bataille : dans la sauvegarde des
  modules de la campagne (export `.gmos`, sauvegarde automatique), comme le reste du module.

## Décisions

- 28/11 — David : « Armes + flottes + escadrons » → tout l'armement de Garde Haute dans le duel, la
  bataille entre flottes (p. 103-122) et les escadrons de chasseurs (p. 100-102, 112).
- 28/11 — David : « Onglet Flotte en plus » → cinquième onglet du même module ; l'onglet Combat garde
  le duel, enrichi.
- 28/11 — David : « Calculée depuis la saisie » → la fiche de vaisseau de flotte se calcule ; chaque
  valeur se corrige à la main.
- 28/11 — David : « Relire les fiches du lot » → cinq fiches relues contre le livre et réparées
  (tourelles et baies, missiles et écrans, flottes ×2, chasseurs), empreinte gardée.
- 28/11 — par défaut : l'Initiative se tire une fois par flotte (l'« approche simplifiée » du livre,
  p. 113) avec la moyenne des compétences et des MD offensifs ; la Poussée de la flotte est celle du
  plus lent de ses vaisseaux de première ligne (le livre ne dit pas laquelle, p. 113 ; « les
  vaisseaux d'une flotte doivent se déplacer comme une seule unité »).
- 28/11 — par défaut : les immunités de tonnage (p. 119) annulent les critiques **supplémentaires** ;
  ceux des tranches de 10 % s'appliquent toujours (p. 27 : « tous les vaisseaux, même les plus
  grands, subissent néanmoins les coups critiques des dégâts soutenus »).
- 28/11 — par défaut : les réserves d'écrans et de lance-sables se dépensent d'elles-mêmes sur chaque
  attaque qu'elles peuvent réduire, dans l'ordre des tirs ; la défense de salve aussi, le meneur
  pouvant en fixer le montant.
- 28/11 — par défaut : la Sévérité d'un critique de flotte vaut 1 au premier coup sur la
  localisation, +1 à chaque coup suivant (p. 119 ; le livre ne donne pas d'autre règle).
- 28/11 — David, sur le **test de Moral** (le livre en donne les MD mais ni le seuil ni l'effet,
  p. 120) : « MD calculé, tu tranches » → GM-OS calcule le MD, lance 2D + MD contre 8 et montre le
  résultat ; le meneur fixe la Compétence de la flotte pour le round (−2 à +2). Rien d'inventé.
- 28/11 — David, sur les deux dessins Stitch « Pupitre du meneur — Bataille de flottes » : « A + fiche
  dépliée de B » → cartes face à face dans le style ivoire du module ; un clic déplie la fiche
  (saisie, valeurs calculées corrigeables) ; panneau « Moral du round ».
- 28/11 — David : « Oui, tout le supplément » → le corpus *Garde Haute* (20 fiches, `sujets.json`,
  entrée de `livres.json`) est commité à part, avant le lot ; puis le lot est commité et poussé.
- 28/11 — David : « Fermé, vas-y ».

## Le comment

### Fichiers et réutilisation

- `outils/traveller/vaisseau/combat.mjs` : armes de Garde Haute, montures, Points d'emport, traits
  (AP, Ion, Rayonnement, orbital), MD des baies et spinales, dégâts des multiplicateurs, munitions,
  temps de vol par Poussée, attrition, batteries, écrans, critiques des grands vaisseaux, escadrons.
- `outils/traveller/vaisseau/flottes.mjs` (neuf) : tables et règles pures de la bataille de flottes —
  armes de combat de flottes, dégâts des missiles, Efficacité des attaques, fiche calculée, défense
  de salve, écrans, lance-sables, ions, radiations, critiques de flotte, réparations, dispersion,
  moral.
- `moteur.mjs` en **version 5** : montures et munitions enrichies, salves typées, réactions
  (batterie, écran), escadrons en duel ; état `flotte` et ses commandes ; vue de l'équipage.
- Vues : `CombatSpatialTraveller.tsx` (montures, munitions, réactions, escadron) ;
  `FlotteTraveller.tsx` (neuf) ; `VuesVaisseauTraveller.tsx` (cinquième onglet, tablette).
- Réutilisé : `deplacer`, Zones de Portée, `mdDeLaChaine`, les 21 vaisseaux du livre (fiche de flotte
  préremplie), le vaisseau des Voyageurs.

### Données : qui lit, qui écrit

- Un seul écrivain : le moteur du module (`appliquerCommande`), comme TRV-M1 à M4 ; la vue de
  l'équipage est filtrée par `vuePour`. Aucun magasin de GM-OS touché.
- La bataille de flottes n'écrit pas dans le vaisseau des Voyageurs (échelle des coques ajustées) : sa
  fiche de flotte en est une copie.

### Risques GM-OS (cochés)

- [x] Fenêtres, chemin de données, ports, Échap : ceux du cadre (TRV-M1).
- [ ] Migration v4 → v5 : essai dédié.

### Écran : prompt Stitch

Écran « Pupitre du meneur — Bataille de flottes », dans le projet Stitch de TRV-M1 ; David choisit
avant le code de l'interface. L'onglet Combat garde son dessin (choix de monture et de munition dans
les menus existants).

### Essais

`electron/modulesDuJeu/travellerGardeHaute.test.ts` (armes, munitions, défenses, escadrons) et
`travellerFlottes.test.ts` (fiche du *Panthère*, exemple des 50 petites baies, Efficacité, salves,
critiques, réparations, moral) ; `VuesVaisseauTraveller.test.tsx` ; e2e des captures de Traveller.

## Tâches

- [x] T1 · Relire et réparer les cinq fiches du corpus — couvre la décision « Relire »
- [x] T2 · Armement de Garde Haute dans `combat.mjs` et le moteur (duel) — couvre C1 à C6 · essai :
      `travellerGardeHaute.test.ts` ⛔
- [x] T3 · Règles de flottes (`flottes.mjs`) et moteur version 5 — couvre C7 à C11 · essai :
      `travellerFlottes.test.ts` ⛔
- [x] T4 · Prompt Stitch et choix du dessin — couvre C12 (« A + fiche dépliée de B »)
- [x] T5 · Vues : onglet Combat enrichi, onglet Flotte, tablette — couvre C1 à C12 · touche src/ ⛔
- [x] T6 · Manifeste, manuel 53/54, capture e2e, synthèse, registre — à essayer par David

## Analyse

- 28/11 — Chaque critère a sa tâche et son essai ; C12 à l'écran par David. Deux `[À TRANCHER]` de
  contenu (moral, dessin), posés avec le dessin. Tous les fichiers du plan sont ceux de Claude Code
  (TRV-M1 à M4) ; le corpus Garde Haute est celui de David, relu à sa demande.

## Réalisation — 28/11/2026

- Corpus : les cinq fiches du lot relues contre le livre (`relu: true`, empreinte gardée) — tables
  recopiées du livre, générations recollées retirées ; corrigé entre autres : baie moyenne à 1 Point
  d'emport (et non 3), recharge Gauss 30 000 Cr (et non 300 000), récupération des chasseurs à Portée
  Courte (et non Proche), trait « Blindage EM », fusion soumise au blindage en combat de flottes.
- Règles du duel : `combat.mjs` — 63 armes (tourelles, barbettes, 33 armes de baie, 4 spinales,
  6 batteries, 2 écrans), montures et Points d'emport, MD de taille et de portée spinale, Frappe et
  Bombardement orbital, AP, mésons, multiplicateurs, pourcentages spinaux, 26 munitions, temps de vol
  par Poussée, attrition, batteries, écrans, ions, critiques des grands vaisseaux, escadrons.
- Règles de flottes : `flottes.mjs` (neuf) — table des armes de combat de flottes, dégâts des missiles,
  Efficacité des attaques, fiche calculée et corrigeable, défense de salve, écrans, lance-sables,
  ions, radiations, critiques de flotte, réparations, dispersion, moral ; vingt-six gestes.
- Moteur en **version 5** (migration de la version 4) : munition et facteur de chaque monture,
  réactions et ions de chaque camp, escadrons adverses, salves typées ; état `flotte`. Les gestes de
  la bataille passent par **une seule commande, `flotte`** (champ `geste`) : le contrat des modules
  borne un manifeste à 64 commandes (on en aurait eu 83). Manifeste 5.0.0, « Vaisseau, sauts,
  commerce, combat, atlas et flottes », 59 commandes.
- Vues : onglet Combat enrichi (`CombatSpatialTraveller.tsx` : montures, munitions, facteur spinal,
  Points d'emport, batteries, répulseurs, écrans, escadrons) ; onglet **Flotte** neuf
  (`FlotteTraveller.tsx`) ; la tablette voit la bataille sans l'amiral adverse.
- Vérifié : `npx tsc -b` ; lint ; `npx vitest run electron/modulesDuJeu src/modules/modulesDuJeu
  --maxWorkers=4` (36 fichiers, 348 essais, dont `travellerGardeHaute.test.ts` — 11 — et
  `travellerFlottes.test.ts` — 10 — et 4 essais de vues) ; `corpusDerivable` et manuel des jeux
  (212) ; e2e des captures de Traveller (scène « Flotte » neuve).
