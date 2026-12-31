---
title: "Warhammer — Le Pont des quittances, campagne de recette"
date: 2026-12-31
type: chantier
jeux: ["Warhammer"]
modules: ["Combat-OS", "Dice-OS"]
---

# Warhammer — Le Pont des quittances

David invoque **GM-OS Campagnes de test : Warhammer**. [Registre § 388](2026-08-23-chantiers-gares.md#388--warhammer--campagne-de-recette--31122026).

## Livraison et import

Une campagne originale complète, **Le Pont des quittances**, dans [l’unique .gmos](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/01-Warhammer-Le-Pont-des-quittances.gmos). [ZIP](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/Warhammer-Le-Pont-des-quittances-20261231.zip), [consignes d’import](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/LIRE-MOI.md), [guide du meneur](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/CAMPAGNE-DU-MENEUR.md), [galerie](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/GALERIE.html).

Vérifier le pilote **Warhammer 2.0.0**, `custom-1798673679997`, gabarit `tpl-1798673679998` ; le [pilote corrigé](../../Export%20Dirvers/corriges/Warhammer-2.0.0.gmos-driver) est joint comme dépendance séparée. Installer par la Forge si nécessaire ; importer ensuite la campagne dans Nexus par **Ajouter**. Les trois joueurs autorisés sont repris de `cthulhu-hack-joueurs.json`, sans anciens PJ, avatars ou secrets. Hedwig Keller, Oskar Veit et Lotte Brann sont des profils avancés aux valeurs choisies, non des créations novices certifiées.

Douze séances prévues, quatre actes narratifs, 36 scènes ; dix lieux, 26 indices, factions, PNJ motivés, rencontres évitables et quatre fins alternatives. Le double péage, les identités de débiteurs morts et les travaux de digue relient les arcs des trois héros. Les séances 4/5 et 9/10 sont réversibles ; les indices indispensables ont plusieurs voies d’accès. Les récompenses ne sont pas déjà distribuées.

## Ateliers et limites

Accès direct à **ATELIERS DE RECETTE — hors fiction** : douze scènes et trois PJ `[RECETTE]`, absents des scènes narratives. [67 cas](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/CAHIER-DE-RECETTE.md), [matrice sourcée](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/MATRICE-COUVERTURE.md), [résultats vierges](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/resultats.csv) et [états de référence](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/ETATS-DE-REFERENCE.md). Les Champs, types et Blessures viennent du gabarit réel et de `naissanceDansLeJeu`.

Aucun module compatible déclaré. Magie, foi, Corruption, maladies, progression et carrières gardent leurs procédures manuelles ; aucun bestiaire ni catalogue d’achat inventé. Les 22 fichiers du corpus relevés portent encore `relu:false` : cette livraison ne prétend pas certifier leur relecture intégrale.

La restauration concerne seulement les champs d’essai, jamais la campagne entière. Témoins : `TEMOIN_FICTION` dans S01.1, Force 38 d’Hedwig ; essai argent JET 5→4→5. **Nexus Remplacer n’est pas un reset d’atelier.**

## Vérifications

[Rapport lié à l’empreinte de l’archive](../../output/campagnes-tests/warhammer/le-pont-des-quittances-20261231/RAPPORT-DE-VERIFICATION.md) : **334 tests automatisés réussis**, zéro échec. Suites Warhammer ciblées et contrôles du lot ; import natif **en mémoire** ajoutant une campagne, anciens PJ et avatars conservés ; schéma de sauvegarde accepté. Projection joueur pure : secrets GM-05 et PNJ cachés retirés, seul indice révélé exposé. Restauration locale et témoins conservés après sérialisation en mémoire.

Vérificateur portable accepté (structure partielle) ; 43 images rendues, deux WAV synthétiques décodés, zéro débordement ; cinq planches examinées. Plans schématiques et cartouches typographiques, pas des portraits illustrés. Aucun audio musical ni voix ; aucune écoute humaine revendiquée.

*(État à la livraison ; vérifiée depuis dans l'application, section suivante.)* **PRÉPARÉ.** Les 67 résultats humains restent **NON TESTÉ**. Import Electron, médias dans l’application, fiche reliée en situation, sauvegarde disque, Hub, réseau et tablettes physiques : **NON EXÉCUTÉS** dans ce chantier. Les preuves plus anciennes du pilote restent distinctes. Aucun `src/`, `electron/`, profil personnel, paquet ou service réseau modifié/lancé ; aucun Git d’écriture.

## Vérification dans l'application — 31/12/2026

Par Claude Code, à la demande de David. `e2e/campagneDeRecetteWarhammer.spec.ts` importe le vrai pilote et cette archive (empreinte
`e8f158f0…`) dans une instance jetable, joue le cahier, puis redémarre. Relancer : `npx playwright test e2e/campagneDeRecetteWarhammer.spec.ts --reporter=list`
(après `npm run build`, une à deux minutes ; les captures vont dans `captures-electron/`, à côté de l'archive).

- **56 cas sur 67 joués, 56 réussis**, aucune erreur de page. L'import ajoute une campagne, garde les anciens PJ et avatars ; après
  redémarrage, tout est là. La tablette, simulée dans Edge, ne reçoit d'un adversaire ni Blessures, ni fiche, ni secret.
- **L'essai passe en entier.** Il avait d'abord montré un défaut de GM-OS sur les PNJ soignés ou blessés depuis leur carte
  (`CARTE-SOIN`, `CARTE-DEGATS`, `CARTE-BARRE`, contrôles ajoutés hors du cahier), corrigé le même jour : [registre § 1 bis](2026-08-23-chantiers-gares.md).
- **ARME-06, en partie** : l'essai tire au panneau du Test. Il n'ouvre pas « Conseil tactique » avec deux pions sur une carte ; les cinq
  bandes sont prouvées par le calcul seul (`warhammer.test.ts`). À regarder à l'écran.
- **Pas joués** : DR-05 et DR-06, MAT-01 à 04, LIM-01 à 05, une vraie tablette, l'écoute des deux signaux.
- **À savoir** : un jet lancé au poste s'écrit au Journal de Jeu, et seulement pendant une séance démarrée.

Cas du cahier corrigés le 31/12, archive régénérée (la première était `ec951cfc…`). GM-OS y suivait le livre. Seuls les textes des
ateliers ont changé, ni l'intrigue ni les personnages.

| Cas | Ce que disait le cahier | Ce qu'il dit maintenant |
| --- | --- | --- |
| ARME-01, ARME-03 | « Épée témoin » | L'arme s'appelle « Épée de travail » |
| ARME-02 | Précise donne +1 DR | Précise donne +10 au Test (p. 298) ; le +1 DR est celui de Pointue |
| ARME-03 | « Dommages », « Impact » | Dévastatrice prend l'unité du dé à la place du DR si elle est plus grande ; Percutante l'ajoute |
| ARME-06 | Bandes de portée, sans dire où les lire | Dice-OS › « Conseil tactique », deux pions sur une carte à l'échelle ; au panneau du Test, la Difficulté se choisit à la main |
| DR-05, DR-06 | Allumer « DR rapide » | Aucun bouton : l'option se règle dans le pilote (`jet.warhammer.options`) |
| JET-05 | « Art du receveur » est refusé | Art est une Compétence du livre (Dextérité). « Quittancement » est refusé, raison affichée |
| AV-05 | Initiatives 42 et 35 | 42 et 30 |

## Reproduire

Depuis la racine du dépôt, avec les dépendances existantes :

1. `node outils/campagnes-de-recette/warhammer.mjs --regenerer`
2. `node outils/campagnes-de-recette/warhammer-controler.mjs`
3. `npm run build`, puis `npx playwright test e2e/campagneDeRecetteWarhammer.spec.ts --reporter=list` : l'emballage exige cette preuve sur la même archive.
4. Examiner les cinq planches et renouveler `revue-visuelle.json` avec les empreintes correspondantes.
5. `node outils/campagnes-de-recette/emballer-warhammer.mjs`

Le conditionnement refuse les preuves d’une autre archive ou les sources modifiées. Le ZIP contient les sources de reproduction, la dépendance, les rapports et les consignes ; une seule campagne `.gmos`.
