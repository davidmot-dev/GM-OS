---
title: "Pendragon — Le Serment des Trois Gués"
date: 2026-12-02
type: recette
jeux: ["Pendragon"]
modules: []
---
# Pendragon — Le Serment des Trois Gués

Demande de David, le 02/12/2026 : « GM-OS Campagnes de test Pendragon ». Création par Codex avec le plugin GM-OS Campagnes de test 0.2.0 et la procédure locale campagne-de-recette.

## Livraison et import

Dossier : [output/campagnes-tests/pendragon](../../output/campagnes-tests/pendragon/).

- [Unique campagne .gmos](../../output/campagnes-tests/pendragon/01-Pendragon-Le-Serment-des-Trois-Gues.gmos).
- [Lot complet ZIP](../../output/campagnes-tests/pendragon/Pendragon-campagne-de-test.zip).
- [Guide d’import](../../output/campagnes-tests/pendragon/LIRE-MOI.md), [préparation narrative](../../output/campagnes-tests/pendragon/CAMPAGNE-DU-MENEUR.md), [cahier de recette](../../output/campagnes-tests/pendragon/CAHIER-DE-RECETTE.md) et [états de référence](../../output/campagnes-tests/pendragon/ETATS-DE-REFERENCE.md).
- Pilote utilisé sans modification : [Pendragon 2.2.0](../../Export%20Dirvers/corriges/Pendragon-2.2.0.gmos-driver), ID `custom-1796169134795`, gabarit `tpl-1796169134795`, 452 champs. Vérifier la version installée avant import ; son remplacement est une action explicite du meneur. La campagne se livre en ajout, pas en remplacement d’une partie existante.

**État : PRÉPARÉ.** Douze séances prévues, quatre actes narratifs et huit ateliers hors fiction : 44 scènes, dix lieux, onze PNJ dont un de recette, cinq rencontres facultatives, 26 indices, 43 médias, trois fins combinables et 47 cas humains vierges. Trois nouveaux chevaliers rattachés aux joueurs autorisés Thomas D. `p-1`, Marie C. `p-2`, Lucas R. `p-3` ; un profil `[RECETTE]` par joueur, limité aux ateliers. Les personnages sont avancés aux valeurs choisies, sans certification d’une création novice.

La campagne originale traverse une saison, du printemps à l’hiver : détournement de grain, témoignages, faute ancienne, plaid, exécution des réparations puis transmission. Les séances 4 et 5 sont interchangeables. Plusieurs voies donnent chaque information essentielle ; une joute ou un combat ne sont jamais requis pour obtenir la vérité. L’année arthurienne reste à choisir avec le MJ ; lieux, maisons et intrigue ne prétendent pas être canoniques.

## Ateliers et limites

Trame → **ATELIERS DE RECETTE — hors fiction** → jets/oppositions, traits, passions, tour de combat, actions, santé, chronique, partage. Le cahier précise les cibles exactes ; certains cas de Santé emploient JETS ou LIMITES plutôt que BLESSE.

Les faces préparées sont injectées uniquement dans les tests automatiques. Dans l’application, observer les vrais dés ; une branche non observée reste NON TESTÉE. Aucun dé forcé, compteur de faveur, verrou quotidien de passion ou procédure complète de poursuite inventé. Pas de module externe compatible Pendragon au catalogue examiné. Les faveurs, les conséquences sociales, une partie du contexte monté, la crise de passion et l’hiver restent au MJ. Les plans sont schématiques ; les cartouches ne sont pas des portraits. Les données de destrier viennent de la table 3.8, sans prétendre compléter ses caractéristiques manquantes.

Restauration **manuelle des seuls champs d’essai**, santé, armes, notes et conditions concernés. La Gloire d’Aélis et la note TEMOIN_FICTION servent de témoins narratifs. **Nexus Remplacer réimporte toute la campagne, jamais un seul atelier.**

## Vérifications

- 110 tests réussis dans dix fichiers : archive et SHA, manifeste natif, liens, profils et types, règles Pendragon, blessures/soins/actions, correspondance de 452 champs, secrets fictifs, import Nexus en mémoire avec anciens PJ/avatars/campagne sentinelles, validation de la sauvegarde et restauration locale sérialisée.
- Contrôle portable Nexus v1 partiel : valide. Ce contrôle n’est pas à lui seul un import applicatif.
- 43 images décodées hors ligne, 42 SVG avec limites de texte contrôlées ; planche et trois rendus en grand inspectés. Aucun son annoncé.
- Import en application, relancement/persistance réelle, Hub 360/768/1180, matériel et recette de David : **NON EXÉCUTÉS / NON TESTÉS**. Aucun service lancé ni profil personnel ouvert.
- Les SHA finaux, le résultat de la vérification des types et les versions effectives sont dans [le rapport](../../output/campagnes-tests/pendragon/RAPPORT-DE-VERIFICATION.md) et `provenance.json`.

## Reproduire

Dans ce dépôt avec les dépendances déjà installées et le pilote courant :

```powershell
node outils/campagnes-de-recette/pendragon.mjs --regenerer
npx.cmd vitest run --config outils/campagnes-de-recette/vitest-pendragon.config.mts --maxWorkers=4 --reporter=json --outputFile=output/campagnes-tests/pendragon/verification-archives.json
node outils/campagnes-de-recette/pendragon-visuels.mjs
node outils/campagnes-de-recette/pendragon-types.mjs
node outils/campagnes-de-recette/emballer-pendragon.mjs
```

Le contrôle portable `gmos_bundle.py verify` doit aussi être relancé sur le `.gmos` final avant emballage. `verification-types.json` enregistre le code de sortie réel de `tsc -b` pour l’emballeur. Les copies de `reproduction/` sont des sources d’audit ; elles s’utilisent dans leurs emplacements du dépôt, pas comme un programme autonome depuis le ZIP. Toute modification de l’archive ou de ses sources invalide les rapports dépendants.

## Registre et synthèse : relais sans écrasement

Les deux documents communs avaient déjà des modifications d’un autre chantier Pendragon (`§ 296` à `§ 301`, et d’autres ajouts) au début de cette demande. Ils ont été laissés à leur auteur selon AGENTS.md : « Si git status montre des changements que tu n’as pas faits, ils ne sont pas à toi : n’y touche pas. » Aucun numéro de section libre n’est réservé par cette note.

À intégrer une fois ces fichiers libres : **Pendragon — campagne de recette des Trois Gués, livrée le 02/12 : une campagne, douze séances, huit ateliers, 47 cas, 110 tests ciblés réussis ; import applicatif et recette humaine restant à faire.** Dans la synthèse, ajouter cette référence aux acquis de recette du pilote sans convertir ses autres lignes en essais réussis. Aucun fichier de `src/` ou d’`electron/` modifié, aucun Git d’écriture, aucune installation.
