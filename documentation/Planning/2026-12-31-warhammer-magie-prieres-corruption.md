---
title: "Warhammer — magie, prières, Corruption et combat particulier — spécification, 31/12/2026"
date: 2026-12-31
type: chantier
jeux: ["Warhammer"]
modules: ["Dice-OS", "Combat-OS", "Fiches-de-personnage", "Table-OS-et-butin"]
---
# Warhammer — magie, prières, Corruption et combat particulier — spécification, 31/12/2026

> Demande de David (31/12/2026) : « oui, commite et pousse production et ensuite commence les trois
> rouges qui restent ».
>
> État : clos, T1 à T16, essayé par David le 01/01/2027 (« les essais sont bons ») — registre § 389, qui fait foi.

Suite de [la première spécification](2026-12-30-warhammer-jet-et-combat.md). Source : `Livre de base.pdf`, et
son errata. Pages **imprimées** ; PDF = imprimée + 2. Les pages 183, 237 et 310 ont été relues en image.

**Mots employés.** *DR* : Degrés de Réussite. *NI* : Niveau d'Incantation d'un Sort. *BE*, *BF*, *BFM* :
Bonus d'Endurance, de Force, de Force Mentale. *PA* : points d'armure.

Les trois lignes rouges de la [synthèse](2026-10-20-ameliorations-tous-les-pilotes.md#warhammer) font quatre lots,
qui se livrent séparément : **A** la Corruption, **B** les prières, **C** la magie, **D** le combat particulier.

## Le quoi

### Parcours

1. **Lancer un Sort.** Le sorcier choisit Langue (Magick), puis « Fléchette » parmi les Sorts de sa fiche.
   Le panneau montre le NI et la pénalité d'armure. Il lance, et lit « Sort lancé, 2 DR de mieux que le NI :
   une amélioration au choix ». Si le Sort est un Projectile magique, David voit la zone et « Porter le coup ».
2. **Focaliser.** Trois Rounds de suite, le sorcier teste Focalisation pour un Sort à NI 8. Le total monte :
   3, 5, 8. GM-OS dit « prêt au prochain Round » ; le Sort se lance alors à NI 0.
3. **Un double.** GM-OS annonce l'Incantation Critique ou Imparfaite et nomme la table. David tire la ligne.
4. **Prier.** La prêtresse a 2 Points de Péché. Elle lance 41 : la Bénédiction réussit, mais le 1 des unités
   appelle la Colère des dieux. David tire à d100 + 20 ; le Péché descend à 1.
5. **Être exposé.** David ouvre « Exposition » sur un PJ, choisit Modérée et Résistance. Le Test est fait :
   Succès Minime, 1 Point de Corruption proposé. Le seuil est dépassé : GM-OS demande le Test de Résistance.
   Échec : mutation, corps ou esprit selon la race, ligne de la table, et les points retirés.
6. **Un Sombre Pacte.** Le joueur a raté, et n'a plus de Chance. Il relance contre 1 Point de Corruption.
7. **S'empoigner.** À mains nues, l'attaquant annonce l'Empoignade avant de lancer. Vainqueur, il rend sa
   cible Empêtrée. Aux tours suivants, GM-OS oppose les Forces et propose les deux suites du livre.
8. **Frapper un loup, une araignée, un cavalier.** La zone touchée porte le bon nom, « Patte avant gauche »
   ou « Abdomen ». Contre un cavalier, David choisit l'homme ou la monture.

### Critères d'acceptation

**A · La Corruption** (p. 182-185)

- C1 · Exposition Mineure : 1 point sur un échec. Modérée : 2 sur un échec, 1 à DR 0-1, rien à DR 2 et plus.
  Majeure : 3 sur un échec, 2 à DR 0-1, 1 à DR 2-3, rien à DR 4 et plus. — essai
- C2 · Le Test est Résistance ou Calme, Intermédiaire, au choix du meneur. — essai
- C3 · Au-dessus de BFM + BE + niveau d'Âme pure (p. 132), tout gain de Corruption demande un Test de Résistance
  Intermédiaire. Exactement au seuil, non. — essai
- C4 · Test raté : la fiche perd BFM points, puis un d100 dit corps ou esprit selon la race. Elfe : toujours
  l'esprit. Halfling : corps 01-10. Humain : 01-50. Nain : 01-05. Race illisible : David choisit. — essai
- C5 · La ligne tirée sur la table physique ou mentale s'inscrit dans la case Mutation de la fiche, sur un
  geste. Ses effets chiffrés se lisent, David les applique. — essai
- C6 · Plus de mutations physiques que le BE, ou de mentales que le BFM : GM-OS dit que l'âme est perdue. Il ne
  change rien au personnage. — essai
- C7 · « Je te renie ! » (Résilience, p. 171) évite la mutation, sans retirer de point de Corruption. — essai
- C8 · Le Sombre Pacte relance n'importe quel Test raté, même déjà relancé, contre 1 point. Il est toujours au
  choix du joueur. — essai
- C9 · « Sombres murmures » et l'Absolution retirent des points sur un geste du meneur. — essai

**B · Les prières** (p. 217-221)

- C10 · Un Test de Prière réussi à DR + 2, + 4… dit combien d'améliorations se choisissent. Bénédiction : + 6 m,
  + 1 cible ou + 6 Rounds. Miracle : la valeur de base s'ajoute à nouveau. — essai
- C11 · La Colère des dieux tombe sur une Maladresse, ou quand le dé des unités est inférieur ou égal aux Points
  de Péché, **même sur un succès**. — essai
- C12 · Elle se tire à d100 + 10 par Point de Péché, puis le Péché baisse de 1, sans passer sous 0. 151 et plus
  se lit sur la dernière ligne. — essai
- C13 · Le meneur ajoute 1 à 3 Points de Péché depuis le panneau. — essai

**C · La magie** (p. 234-238)

- C14 · Un Sort part si le Test réussit **et** si le DR atteint son NI. Un Test réussi sous le NI ne lance rien,
  sans autre peine. — essai
- C15 · Chaque tranche de 2 DR **au-delà du NI** donne une amélioration : portée, zone, durée ou cible. — essai
- C16 · − 1 DR par PA de la zone la mieux protégée, − 1 DR sans tenue appropriée. La pénalité est proposée et
  corrigeable : l'armure de métal ou de cuir ne gêne pas toujours (Domaines du Métal, de la Bête). — essai
- C17 · Un double réussi est une Incantation Critique : table mineure, sauf Diction instinctive (p. 136), et un choix
  entre Blessure Critique, Puissance totale et Force inéluctable. — essai
- C18 · Un double raté est une Incantation Imparfaite Mineure. Près d'une Influence corruptrice, un 8 aux unités
  en est une aussi ; les deux ensemble font une Majeure. — essai
- C19 · Un composant annule une Mineure et ramène une Majeure à une Mineure. Il est consumé dans tous les cas ;
  GM-OS dit son prix, le NI en pistoles. — essai
- C20 · Lancer depuis un grimoire double le NI. — essai
- C21 · Un Projectile magique touche la zone du dé inversé. Dégâts = Dégâts du Sort + DR + BFM, puis le coup suit
  le chemin des armes : BE, PA, « Porter le coup ». — essai
- C22 · La Focalisation est un Test étendu : son total ne descend pas sous 0 (p. 154). Au NI atteint, le Sort se
  lance au Round suivant à NI 0. Ce lancer raté perd le total et fait une Mineure. — essai
- C23 · Focalisation : un double réussi rend le Sort prêt tout de suite et fait une Mineure, sauf Harmonisation
  aethyrique. Un raté sur un double **ou un nombre finissant par 0** fait une Majeure. — essai
- C24 · « Interrompu » demande un Test de Calme Difficile ; raté, une Mineure et le total à 0. — essai
- C25 · Un Contre-sort oppose deux Langue (Magick). S'il l'emporte, rien ne part ; sinon le Sort garde le DR
  final, à comparer au NI. La Résistance à la Magie de la cible retire 2 DR par niveau. — essai
- C26 · L'Avantage compte pour l'Incantation, jamais pour la Focalisation. — essai
- C27 · Le total focalisé survit à la fermeture du panneau et au redémarrage. — essai

**D · Le combat particulier** (p. 163, 310)

- C28 · L'Empoignade se déclare avant le jet, à mains nues. Gagnée, elle ne blesse pas : la cible est Empêtrée et
  les deux combattants sont Empoignés. — essai
- C29 · Empoigné : celui qui a le plus d'Avantage peut rompre sans Test. Sinon, Force contre Force. Le vainqueur
  choisit entre infliger BF + DR sans PA, et poser ou retirer l'État Empêtré, un de plus par DR retiré. Le perdant
  donne + 1 Avantage. — essai
- C30 · Un tiers a + 20 contre l'Empoigné au plus faible Avantage, + 10 contre l'autre. — essai
- C31 · Combat monté, en boutons proposés au bon camp : + 20 contre une cible plus petite que la monture, − 10
  pour viser le cavalier depuis le sol, − 20 en Esquive sauf Acrobaties équestres. — essai
- C32 · En Charge, David peut prendre la Force de la monture dans les Dégâts. — essai
- C33 · La silhouette d'une créature se choisit : humanoïde, quadrupède, oiseau, serpent, araignée. Serpent :
  tête 01-19, corps 20-00. Araignée : tête 01-09, pattes 10-79, abdomen 80-00. Les autres gardent la table p. 159
  avec leurs noms. — essai
- C34 · Une aile se lit sur le Tableau des Critiques des bras, comme le dit le livre. — essai

**Lu ainsi en T4 (C36)** : au poste, tout personnage de joueur a la carte, sinon David ne pourrait pas l'exposer une
première fois. Sur la tablette, elle attend un premier point ou une première mutation. Un adversaire n'en a jamais.

**Partout**

- C35 · Rien ne s'écrit sur une fiche sans un geste. Les tables se lisent, David applique. — essai
- C36 · Un personnage sans Sort, sans Prière et sans Corruption ne voit aucun de ces blocs. — essai
- C37 · Une campagne et un pilote 2.0.0 s'ouvrent comme avant. Aucun autre jeu ne change. — essai, suite complète
- C38 · Choisir un Sort, une Bénédiction ou un Miracle du catalogue remplit sa ligne de fiche ; un nom inventé reste
  permis. Le catalogue compte 135, 19 et 60 entrées, errata compris. — essai
- C39 · Le panneau d'un sorcier se lit d'un coup d'œil, au poste et sur la tablette. — à l'écran par David

### Hors champ

- Les **maladies** (p. 186-189) et la **Psychologie** (p. 190) : elles se notent à la main, comme aujourd'hui.
- La **Taille** (p. 342) : Dégâts multipliés, parade à − 2 DR, Peur. GM-OS la rappelle seulement.
- Les effets propres à chaque Sort, Miracle ou ligne de table : GM-OS les affiche, David les joue.
- La durée des Sorts en cours, la mémorisation en PX, les Pénitences, l'attaque de la monture (elle se joue
  comme un combattant à part).
- Les règles optionnelles : Vents tourbillonnants (p. 238), Embrasser les ombres (p. 182), Manifestations lentes
  (p. 185), Petits soucis (p. 220), Empoignade grâce aux Compétences (p. 163). Décision du 30/12 : les options sont
  des réglages éteints au départ. Aucune n'est nécessaire à ce chantier.

### Ce que David garde

- Corruption, Péché, mutations et total focalisé vivent **sur la fiche**. Ils passent donc par la sauvegarde
  automatique, l'export `.gmos` et le redémarrage sans rien ajouter.
- L'Empoignade et le combat monté vivent sur le plateau et finissent avec le combat, comme l'Avantage.

### Les exemples du livre, à reprendre en essais

| Page | Donnée | Attendu |
| --- | --- | --- |
| 220 | Bénédiction de Guérison, + 4 DR | deux choix : trois cibles touchées, deux à 6 m, ou une à 12 m |
| 222 | Miracle de portée 50 m, + 2 DR | 100 m |
| 237 | Focalisation ratée sur 00, 99, 90, 88 | Maladresse |
| 238 | Sort à 1 cible, 4 DR au-dessus du NI | trois cibles |

### Là où le livre se tait

| Page | Silence | Lecture proposée |
| --- | --- | --- |
| 218 | Unités à 0 : un prêtre **sans** Péché subirait la Colère un jet sur dix (0 ≤ 0) | Le 0 vaut 10 (décision Q4) |
| 238 | « Pour chaque + 2 DR que vous obtenez », puis un exemple « au-dessus du NI » | L'exemple fait foi |
| 163 | La zone d'une clef : « en utilisant votre lancer de Force » | Dé inversé, comme tout coup |
| 163 | Dégâts d'une clef : « vous ignorez tous les PA » | Le BE compte toujours |
| 310 | Pattes et abdomen d'une araignée : ni PA ni Tableau des Critiques nommés | Pattes : jambe ; abdomen : corps |
| 183 | « Plus de mutations que le BE » | Les physiques ; les mentales ont leur propre limite |
| 182-183 | Un Sombre Pacte pris sur le Test de Résistance lui-même | C'est un gain au-dessus du seuil : la relance réussie appelle un autre Test |
| 235 | « Point de Destin » à la ligne 76-80 | Le PDF porte déjà l'errata : trahir rend les Points de Chance ; faire perdre un Point de Destin en donne un |
| 234 | « État Enchevêtré » à la ligne 46-50 des Mineures | L'État Empêtré, le seul de ce sens dans la liste du livre |
| 237 | Une armure de cuir ou de métal : la fiche ne le dit pas | Le malus est proposé sur les PA, David le corrige |
| 237 | Contre-sort : les deux Tests ratent | Le plus haut DR l'emporte, comme dans tout Test opposé (p. 154) : le Sort peut partir sur son DR final |
| 237 | Contre-sort à égalité parfaite | Il n'a pas réussi : le Sort garde un DR final de 0 |
| 237 | Sort focalisé, Test réussi mais DR sous 0 par la faute de l'armure | Il ne part pas ; le Test n'a pas échoué, l'énergie reste |
| 236-237 | Un composant pendant la Focalisation | Il protège « quand vous incantez » : pas ici |

## Décisions

- 31/12 — reprises du 30/12, sans les rouvrir : les règles optionnelles sont éteintes ; la fiche d'un adversaire ne
  part pas sur une tablette ; GM-OS affiche la ligne d'une table, David applique.
- 31/12 — David, sur les quatre questions, a pris la première proposition à chaque fois :
  - **Q1 · L'ordre** : « Corruption, prières, magie, combat ». Un seul pilote 2.1.0 à réimporter, dès le premier lot.
  - **Q2 · Le catalogue** : « Oui, en dernière étape ». 135 Sorts, 19 Bénédictions et 60 Miracles, avec nom, NI,
    portée, cible, durée, effet résumé et page. Les règles marchent d'abord avec les lignes saisies.
  - **Q3 · La tablette** : « Il lance, tu tires les tables ». Le joueur choisit son Sort, lance et lit s'il part. Les
    tables d'incantation, de Colère et de mutation se tirent au poste. Le Sombre Pacte reste au joueur.
  - **La Colère d'une prière dite sur la tablette** (T7, 31/12) : « Oui, un bouton ». Le meneur la tire depuis le bloc de la
    prière, sans ressaisir le dé du joueur.
  - **Q4 · Le 0 des unités** : « Il vaut 10 ». Un prêtre sans Péché ne risque la Colère que sur une Maladresse.

## Le comment

### Fichiers et réutilisation

| Fichier | Ce qui change |
| --- | --- |
| `src/modules/dice/systemes/corruptionDeWarhammer.ts` (nouveau) | Exposition, seuil, corps ou esprit, limites, lecture de la case Mutation |
| `src/modules/dice/systemes/prieresDeWarhammer.ts` (nouveau) | Améliorations, Colère, nombre à lire |
| `src/modules/dice/systemes/magieDeWarhammer.ts` (nouveau) | Incantation, Critique et Imparfaite, Focalisation, Contre-sort, Projectile |
| `src/modules/dice/systemes/talentsDeWarhammer.ts` (nouveau) | Lire un Talent et son niveau par son nom, dans les douze lignes de la fiche |
| `src/modules/dice/systemes/tablesDeWarhammer.ts` | Cinq tables de plus, et la table des créatures |
| `databases/tables/Warhammer/` | `corruption_physique`, `corruption_mentale`, `colere_des_dieux`, `incantation_mineure`, `incantation_majeure` |
| `src/modules/dice/systemes/jetDeWarhammer.ts` | Les blocs facultatifs du pilote : `corruption`, `prieres`, `magie` ; le malus de DR du Sort ; l'Avantage pour Langue (Magick) |
| `src/modules/dice/systemes/degatsDeWarhammer.ts` | Les silhouettes : noms des zones et tables du serpent et de l'araignée |
| `src/modules/combat/logic/empoignadeDeWarhammer.ts` (nouveau) | Déclarer, rompre, les deux suites |
| `src/modules/combat/logic/coupsDeWarhammer.ts`, `porterUnCoupDeWarhammer.ts` | Un coup venu d'un Sort ; un coup sans PA ; la zone selon la silhouette ; la Force de la monture |
| `src/modules/session/components/fields/CorruptionWarhammer.tsx`, `PriereWarhammer.tsx`, `MagieWarhammer.tsx` (nouveaux) | Les trois blocs, après le choix du dessin |
| `src/modules/session/components/fields/CoupDeWarhammer.tsx` | `Tirage` sort du fichier, pour servir aux nouvelles tables |
| `src/modules/session/components/fields/PanneauDeJet.tsx` | Le branchement seul |
| `src/modules/combat/types.ts`, `useCombatStore.ts` | `warhammer.empoigneAvec`, `warhammer.monte` |
| `src/modules/forge/rules/controlesDuPilote.ts` | Les contrôles des trois blocs |
| `outils/warhammer/finir_warhammer.mjs` | Pilote 2.1.0, même identifiant |
| `docs/systems/warhammer/sorts/` (nouveau) | Le catalogue, au format des référentiels |

**Réutilisé tel quel** : `cumulerLeTestEtendu` (`warhammer.ts`), écrit et essayé le 30/12, que rien n'appelle encore ;
`opposerWarhammer` pour le Contre-sort et l'Empoignade ; `entreeDeLaTable`, qui lit déjà 151 et plus sur la dernière
ligne ; la relance de la Chance, pour le Sombre Pacte ; les référentiels de fiche (`ChampDuReferentiel`).

**Ce que la fiche a déjà** : les huit lignes de Sorts avec leur NI, les Points de Corruption, le Péché, la race, les
Talents et la case Mutation. Le Domaine se lit sur « Magie des Arcanes (Feu) », les Dégâts d'un Sort sur « Dégâts + 12 »
dans ses effets. Illisible : David saisit, comme pour une arme. **À ajouter au pilote** : `focalisation_sort`,
`focalisation_dr` et `silhouette`.

**Fixé en T2 (31/12).** Les lignes « Sorts et Prières » servent à la magie comme aux prières : un seul bloc `sorts`, à
côté de `talents`. La silhouette est un champ **texte**, vide pour un humanoïde, dans `combat.blessuresWarhammer` : l'Atelier
des adversaires tire au sort les menus. Il met aussi 1 dans tout champ nombre dont le défaut est 0 : en lot C, un total
focalisé **sans nom de Sort** ne compte pas.

### Données : qui lit, qui écrit

- **Points de Corruption, Péché** : sur la fiche, et suivis par la carte de combat (`statsToTrack`). Avant T4, recenser
  tous leurs écrivains : la santé d'un PNJ, tenue à deux endroits, a coûté deux correctifs le 31/12. Les nouveaux gestes passent par `ecrireSurLaFiche`, comme la Chance.
- **Case Mutation** : texte libre, reliée à la fiche HTML. GM-OS y **ajoute** une ligne, « Corps · Bouche
  supplémentaire » ou « Esprit · Rêves chaotiques », et compte celles qui commencent ainsi. Il ne réécrit jamais le reste.
- **Focalisation** : sur la fiche, pour survivre au redémarrage (C27). Le poste et la tablette l'écrivent.
- **Empoignade, monture** : sur le combattant, réservé au meneur ; effacés avec le combat.

### Risques GM-OS

- [ ] Fenêtres : hub et projecteur n'écrivent rien ; l'Empoignade vit dans `useCombatStore`, déjà réservé au meneur.
- [ ] Tablettes : contexte non sûr, pas de `crypto.randomUUID` ; les tables n'y sont pas chargées ; une demande de
      Test du meneur doit porter le Sort choisi, ou l'ignorer sans se perdre (`lireLeChoixDeWarhammer`).
- [ ] Caviardage : le Sort, le Péché et la silhouette d'un adversaire ne partent pas aux joueurs.
- [ ] Un champ nombre vide s'affiche 0 : un Sort sans NI saisi passerait pour un Sort mineur. Le panneau montre le NI.
- [ ] Sélecteur zustand : ne jamais y fabriquer un tableau.
- [x] Un pilote 2.0.0 sans les nouveaux blocs marche comme avant (C37) : le lot de recette du 31/12 rejoué en entier le 01/01/2027.
- [x] Catalogue : la tablette ne lit que les `.json` du corpus, pas les `.md`. L'Oracle indexe `docs/` : éviter les doublons (vérifié à T15 : il n'indexe pas les `.json`).
- [ ] Textes : clés i18n présentes ; tailles dans les deux régimes.
- [ ] Chemin de données, ports, Échap : non concernés.

### Écran : prompt Stitch

Un prompt par lot, juste avant son écran, depuis des captures du panneau actuel. Aucune interface codée avant le
choix de David :

- **A** · la carte Corruption : points, seuil, « Exposition », mutation à inscrire.
- **B et C** · le bloc du Sort ou de la prière : préparation, verdict, améliorations, table à tirer, focalisation.
- **D** · l'Empoignade et les boutons du combat monté.

### Essais

`npx vitest run --maxWorkers=4 <fichiers>`, `npx tsc -b`, eslint ; `npm run build` avant un e2e ; un e2e tablette →
poste pour le Sort et le Sombre Pacte ; la suite complète pour C37.

## Tâches

**Lot A · La Corruption**

- [x] T1 · Les règles : exposition, seuil, corps ou esprit, limites, Talents lus par leur nom ; les deux tables,
      copiées depuis la page en image — couvre C1 à C6 · essais : `corruptionDeWarhammer.test.ts`,
      `tablesDeWarhammer.test.ts` · touche `src/` ⛔
      Livré le 31/12 : `corruptionDeWarhammer.ts`, `talentsDeWarhammer.ts`, tables `corruption_physique` et
      `corruption_mentale` (p. 184-185, relues en image). Rien ne paraît encore à l'écran.
      `npx vitest run src/modules/dice/systemes src/modules/tables --maxWorkers=4` : 1 406 essais passés ;
      `npx tsc -b` et ESLint sans erreur.
- [x] T2 · Le pilote 2.1.0 : blocs `corruption`, `prieres`, `magie`, `combat.silhouette`, les trois champs, leurs
      contrôles — couvre C37 · essais : `controlesDuPilote`, `verifier_pilote.mjs` · touche `src/` ⛔
      Livré le 31/12 : `Export Dirvers/corriges/Warhammer-2.1.0.gmos-driver`, 332 champs, zéro constat, la 2.0.0
      gardée entière (comparée champ à champ). `npx vitest run src/modules/forge/rules src/modules/dice
      src/modules/combat/logic src/modules/fiches electron/manuelDesJeux.test.ts --maxWorkers=4` : 3 494 essais
      passés ; `npx tsc -b` et ESLint sans erreur. C37 garde sa suite complète pour la fin du lot.
- [x] T3 · Maquettes de la carte Corruption — David a pris A (pas à pas) au poste avec C (tablette), le 31/12 :
      [images et relecture](visuels/warhammer-corruption-2026-12-31/README.md)
- [x] T4 · La carte, « Exposition », la mutation, « Je te renie ! », le Sombre Pacte — couvre C2, C5 à C9, C35, C36 ·
      essais : `CorruptionWarhammer.test.tsx`, e2e tablette · touche `src/` ⛔ · essayé par David le 01/01/2027
      Livré le 31/12 : `CorruptionWarhammer.tsx` (la carte du meneur, celle du joueur, le Sombre Pacte) ;
      `lireLaCorruption` dans `corruptionDeWarhammer.ts` ; le tirage des tables sort de `CoupDeWarhammer.tsx` vers
      `TirageWarhammer.tsx` et `lireLaLigneDeWarhammer.ts`. Ajouté au dessin A : « Dé déjà lancé », puisque le joueur lance
      (Q3) ; la Chance et le Pacte sous ces Tests ; « Contenir la Corruption… » après un Pacte pris ailleurs ; les
      points et les mutations restent visibles pendant une exposition. L'effet d'une mutation n'est pas gardé
      sur la fiche : la tablette n'en montre que le nom, contrairement à la maquette C.
      Vérifié : suite complète, 13 946 essais passés et 4 sautés ; `e2e/jetDeWarhammerSurLaTablette.spec.ts` (pacte sur
      une tablette émulée, mutation inscrite au poste) ; `e2e/campagneDeRecetteWarhammer.spec.ts` avec le pilote 2.0.0, inchangé
      (C37) ; captures prises avec le vrai pilote 2.1.0 ; `npx tsc -b` et ESLint sans erreur.

**Lot B · Les prières**

- [x] T5 · Les règles et la table de la Colère — couvre C10 à C12 · essai : `prieresDeWarhammer.test.ts` · touche `src/` ⛔
      Livré le 31/12 : `prieresDeWarhammer.ts` et la table `colere_des_dieux` (trente et une lignes, p. 218-219, relues en
      image). Une portée ou une durée écrite en formule (« (Bonus de Sociabilité) Rounds ») se dit « × 2 », sans être
      calculée. Rien ne paraît encore dans le panneau de jet ; la table est déjà dans Table-OS.
      `npx vitest run src/modules/dice/systemes src/modules/tables --maxWorkers=4` : 1 432 essais passés ;
      `npx tsc -b` et ESLint sans erreur.
- [x] T6 · Maquettes du bloc « Sort ou prière », pour B et C — David a pris, le 31/12, « A, avec le tableau des améliorations
      et la jauge du NI pris à B, et C sur la tablette » :
      [images et relecture](visuels/warhammer-sort-priere-2026-12-31/README.md)
- [x] T7 · Le bloc de la prière — couvre C10 à C13, C35, C36 · essai : `PriereWarhammer.test.tsx` · touche `src/` ⛔ ·
      essayé par David le 01/01/2027
      Livré le 31/12 : `PriereWarhammer.tsx` (le choix à côté du Test, les suites sous le résultat, « Colère des dieux… » au
      poste), `AmeliorationsWarhammer.tsx` (le tableau, prêt pour les Sorts), `TirageWarhammer.tsx` (un tirage appliqué ne se
      refait plus). Le pilote 2.1.0 suffit. La demande du meneur ne porte pas la prière : le joueur la choisit. Une ligne de
      la table avec un NI est un Sort et ne se prie pas.
      Vérifié : suite complète, 13 985 essais passés et 4 sautés ; `e2e/jetDeWarhammerSurLaTablette.spec.ts` (la prière sur une
      tablette émulée, la Colère au poste) ; `e2e/campagneDeRecetteWarhammer.spec.ts` avec le pilote 2.0.0, inchangé (C37),
      joué avant l'ajout du bouton ; captures avec le vrai pilote 2.1.0 ; `npx tsc -b` et ESLint sans erreur.

**Lot C · La magie**

- [x] T8 · Incantation : NI, améliorations, armure, Critique, Imparfaite, composant, grimoire ; les deux tables —
      couvre C14 à C20, C26 · essai : `magieDeWarhammer.test.ts` · touche `src/` ⛔
      Livré le 31/12 : `magieDeWarhammer.ts` et les tables `incantations_imparfaites_mineures` et `_majeures` (p. 234-235,
      relues en image), déjà dans Table-OS. Seul effet à l'écran avant T10 : avec le pilote 2.1.0, l'Avantage du plateau compte
      pour Langue (Magick) (C26). `npx vitest run src/modules/dice/systemes src/modules/tables src/modules/session/components/fields` :
      2 014 essais passés ; `src/modules/combat src/modules/forge/rules` : 2 075 ; `npx tsc -b` et ESLint sans erreur.
- [x] T9 · Focalisation et Contre-sort — couvre C22 à C25 · même essai · touche `src/` ⛔
      Livré le 31/12, dans `magieDeWarhammer.ts` : Test étendu, Focalisation Critique et sa Majeure, interruption, lecture et
      écriture du total sur la fiche (C27, dont l'écran est T10), Sorts lus sur la fiche, Contre-sort, Résistance à la Magie.
      Un double réussi monte le total au NI : la fiche garde ainsi « prêt » sans champ de plus. Rien ne paraît encore à l'écran.
      `npx vitest run src/modules/dice/systemes src/modules/tables --maxWorkers=4` : 1 479 essais passés ; `npx tsc -b` et ESLint
      sans erreur.
- [x] T10 · Le bloc du Sort, au poste et sur la tablette — couvre C14 à C20, C22 à C27, C35, C36, C39 · essais :
      `MagieWarhammer.test.tsx`, e2e tablette · touche `src/` ⛔ · essayé par David le 01/01/2027
      Livré le 31/12 : `MagieWarhammer.tsx` (écran), `sortAuJetDeWarhammer.ts` (préparation, issue, ligne du journal). Lu ainsi :
      - « Focaliser » écrit le total sur la fiche en lançant : lancer est le geste (C35), et un oubli perdrait le Round. La Chance
        recompte ce Round. L'énergie d'un Sort focalisé, elle, ne part que sur « Dépenser l'énergie ».
      - Le bloc ne paraît pas sans un Sort sur la fiche (C36). La demande de Test du meneur ne porte pas le Sort : le joueur le choisit.
      - Contre un Sort, seule une Langue (Magick) s'oppose ; l'adversaire choisi est la cible, ou l'auteur du Contre-sort.
      Vérifié : suite complète (14 050 passés, 4 sautés) ; e2e tablette → poste ; recette § 388 avec le pilote 2.0.0 ; captures avec le vrai 2.1.0, relues ;
      `npx tsc -b` et ESLint sans erreur. Vraie tablette non essayée.
- [x] T11 · Le Projectile magique jusqu'à « Porter le coup » — couvre C21 · essais : `coupsDeWarhammer.test.ts`,
      `projectileDeWarhammer.test.ts`, `ProjectileWarhammer.test.tsx` · touche `src/` ⛔ · essayé par David le 01/01/2027
      Livré le 31/12 : `projectileDeWarhammer.ts` (Dégâts lus dans les Effets), `ProjectileWarhammer.tsx` (écran, au poste). Lu ainsi :
      - La Blessure critique d'une Incantation Critique tombe sur la zone du Sort : le nouveau dé de la p. 174 ne vaut que pour un Coup
        Critique (p. 159).
      - Blesser sans Test opposé donne 1 Avantage (p. 164) : un seul par Sort, même s'il touche plusieurs cibles.
      - Un Sort de contact manqué suit la règle de la mêlée : l'Avantage passe à la cible.
      - « Dégâts égaux à votre Bonus… » ne se devine pas : David saisit.
      Vérifié : suite complète (14 081 passés, 4 sautés), tablette émulée → poste, recette § 388 avec le pilote 2.0.0, captures avec le vrai 2.1.0 relues, `tsc -b`, ESLint. Vraie tablette non essayée.
**Lot D · Le combat particulier**

- [x] T12 · Les silhouettes — couvre C33, C34 · essais : `degatsDeWarhammer.test.ts`, `CoupDeWarhammer.test.tsx`,
      `ProjectileWarhammer.test.tsx` · touche `src/` ⛔ · essayé par David le 01/01/2027
      Livré le 31/12 : `SILHOUETTES_DE_WARHAMMER` (zones), `silhouetteDe` (la fiche), `SilhouetteWarhammer.tsx` (dessins et choix). Lu ainsi :
      - La fiche garde la silhouette ; le choix du panneau ne vaut que pour ce coup, et ne paraît pas contre un personnage de joueur.
      - Chaque zone garde la clé d'une zone humaine, dont elle prend l'armure et le Tableau des Critiques. Les pattes d'araignée : la jambe droite.
      - Une créature de deux Tailles de plus (p. 310) : David choisit la zone à la main.
      - La tablette ne connaît pas la silhouette : elle dit « bras droit (31) », et David relit le nombre.
      Vérifié : suite complète (14 093 passés, 4 sautés), tablette émulée → poste, recette § 388 avec le pilote 2.0.0, captures avec le vrai 2.1.0 relues, `tsc -b`, ESLint. Vraie tablette non essayée.
- [x] T13 · L'Empoignade, après maquette — couvre C28 à C30 · essais : `empoignadeDeWarhammer.test.ts`, `EmpoignadeWarhammer.test.tsx` ·
      touche `src/` ⛔ · essayé par David le 01/01/2027
      Maquettes : David a pris A avec C, et « Fin de l'Empoignade » de B, le 31/12 : [images et relecture](visuels/warhammer-empoignade-2026-12-31/README.md) (C sert
      aussi à T14). À égalité d'Avantage, un tiers a + 10 contre chacun, modifiable (le livre se tait).
      Livré le 01/01/2027 : `empoignadeDeWarhammer.ts` (règles), `EmpoignadeWarhammer.tsx` (écran), `empoigneAvec` sur le combattant. Lu ainsi :
      - Le Test de Force est un Test opposé en combat : le gagnant prend 1 Avantage, le perdant perd tout le sien (p. 164).
      - Le bonus d'un tiers est une difficulté, sous le plafond de + 60 (p. 162). Il porte sur « toucher » : une arme, pas un Sort.
      - « DR obtenu », pour les Dégâts comme pour se défaire : le DR final du Test opposé.
      - Un Critique au corps à corps garde sa Blessure critique, même en Empoignant (p. 159).
      - Rompre ne retire pas l'État Empêtré : le livre ne le dit pas.
      - Au poste seulement ; l'autre Empoigné ne part pas aux tablettes, il peut être un adversaire caché.
      Vérifié : suite complète (14 118 passés, 4 sautés), tablette émulée → poste, recette § 388 avec le pilote 2.0.0, captures avec le vrai 2.1.0 relues, `tsc -b`, ESLint. Vraie tablette non essayée.
- [x] T14 · Le combat monté — couvre C31, C32 · essais : `combatMonteDeWarhammer.test.ts`, `CombatMonteWarhammer.test.tsx`, `avantageDeWarhammer.test.tsx` ·
      touche `src/` ⛔ · lot essayé par David le 01/01/2027
      Livré le 01/01/2027, d'après la maquette C : `combatMonteDeWarhammer.ts` (règles), `CombatMonteWarhammer.tsx` (panneau), `MontureDeWarhammer.tsx` (carte),
      `warhammer.monture` sur le combattant. Lu ainsi (p. 163) :
      - GM-OS ne connaît pas les Tailles : le + 20 est allumé contre un piéton, éteint contre un autre cavalier, et David tranche.
      - Le − 10 ne vaut qu'au corps à corps ; le + 20 vaut pour toute attaque, tir compris.
      - Viser la monture : ni fiche ni Points de Blessure du cavalier, une silhouette de quadrupède, et rien ne s'écrit chez lui.
      - En Charge, la Force de la monture remplace celle du cavalier. Les effets de la Taille (p. 342) se rappellent sous le calcul.
      - Au poste seulement ; un Test demandé à un joueur emporte ses bonus.
      Vérifié : suite complète (14 142 passés, 4 sautés), tablette émulée → poste, recette § 388 avec le pilote 2.0.0, captures avec le vrai 2.1.0 relues, `tsc -b`, ESLint. Vraie tablette non essayée.

**Pour finir**

- [x] T15 · Le catalogue : extraire, relire contre le livre et l'errata, relier aux huit lignes — couvre C38 (Q2) · essais :
      `catalogueDeWarhammer.test.ts`, `ChampDuReferentiel.test.tsx`, `NpcDetail.sorts.test.tsx` · touche `src/` ⛔ · essayé par David le 01/01/2027
      Livré le 01/01/2027, **pilote 2.2.0** : `docs/systems/warhammer/sorts/catalogue.json` (135, 19 et 60 entrées, effets résumés avec nos mots) et
      `referentielRemplit` sur les huit noms de Sorts (`logic/remplirParLeReferentiel.ts`), au poste, chez un PNJ et sur la tablette.
      - Une ligne vide, ou remplie par une autre entrée du catalogue, se remplit seule. Une saisie à la main attend « Remplir la ligne ».
      - « Enchevêtrement » est un Sort d'Arcane et un Miracle de Taal : un bouton pour chacun.
      - Trouvé en passant et corrigé : une portée « Toucher », « ZdE (Spécial) » ou « Jusqu'au lever du soleil » ne s'allonge plus en « × 2 ».
      Vérifié : suite complète (14 165 passés, 4 sautés), tablette émulée → poste, recette § 388 avec le pilote 2.0.0, captures avec le vrai 2.2.0 relues, `tsc -b`, ESLint. Vraie tablette non essayée.
- [x] T16 · Ajouter les cas au cahier de recette et à son essai ; la suite complète — couvre C37
      Livré le 01/01/2027 : 45 cas neufs, 112 en tout, dans une [campagne révisée](2026-12-31-campagne-recette-warhammer.md#révision-du-01012027--pilote-220) avec le pilote 2.2.0.
      Vérifié : 101 cas joués dans l'application, tous réussis ; le lot du 31/12 avec la 2.0.0 passe encore (C37) ; suite complète (14 165 passés, 4 sautés) ;
      `tsc -b`, ESLint. Vraie tablette non essayée.

À **chaque lot** : manuel (53 et 54), guide des joueurs, synthèse, registre et cerveau, dans la même livraison.

Les tables et le catalogue demandent une copie de travail du livre, à reprendre du NAS (`livres.json`) puis à effacer.

## Analyse

- 31/12 — Relecture croisée. Chaque critère a sa tâche et son essai ; C39 se juge à l'écran par David. Le
  catalogue n'avait pas de critère : C38 ajouté. Rien ne contredit les décisions du 30/12.
- Un écart avec la fiche du corpus : les maladies y sont, elles restent hors champ ici.
- Aucun fichier du plan n'est en cours chez Codex (`git status` du 31/12).
