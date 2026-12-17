---
title: "NOC, Traveller et campagnes de test — commits du 03/12/2026"
date: 2026-12-03
type: chantier
jeux: ["NOC", "Traveller"]
modules: []
---
# NOC, Traveller et campagnes de test — commits du 03/12/2026

David : « commit NOC, Traveller et les campagnes de test ». Trois sujets séparés sur production,
sans push demandé. Les autres exports bruts, références PDF, travaux Studio, plugins et prises
intermédiaires restent locaux. Aucun service lancé ni modification du code applicatif pendant ce lot.

Commits déjà créés : NOC `51b8a41c`, Traveller `55019f2d`. La présente note accompagne le troisième
commit, consacré aux six lots de campagnes et à leurs sources de recette.

## Produit et périmètre

- NOC : correction existante du raccord à la Menace déclarée par le pilote, test permanent,
  vidéo finale des quatre modules, campagne de tournage, notices, sources et textes finaux.
  Manuel NOC et seules sections NOC des deux registres partagés.
- Traveller : vidéo finale des cinq ateliers, campagnes de départ/fin, notices et sources de
  reproduction, textes finaux ; seules sections Traveller des deux registres partagés.
- Campagnes : lots livrés Symbaroum, Barbarians of Lemuria, Blade Runner, Star Trek, Pénombre et
  Pendragon, avec archives, ZIP, médias, cahiers, matrices, rapports historiques et générateurs/tests.
  Les pilotes corrigés requis par les générateurs sont inclus ; les exports bruts ne sont pas repris.

Les dossiers vidéo versionnent la livraison finale et la reproduction. Les vidéos de prises,
profils temporaires, traces de navigateur et montages intermédiaires ne sont pas ajoutés.

## Vérification de consolidation

Onze configurations ciblées exécutées avec `--maxWorkers=4` : **787 tests, 785 réussis et deux
échecs explicites conservés**, sans régénérer les campagnes ni leurs rapports historiques :

| Lot | Réussis / total | Résultat actuel |
| --- | --- | --- |
| Symbaroum | 107 / 107 | Conforme aux contrôles exécutés |
| Barbarians of Lemuria | 70 / 71 | BOL-A01 : avertissement du bestiaire sur la santé, échec volontaire déjà documenté |
| Blade Runner | 137 / 137 | Conforme aux contrôles exécutés |
| Star Trek | 149 / 149 | Conforme aux contrôles exécutés |
| Pénombre | 137 / 137 | Conforme aux contrôles exécutés |
| Pendragon | 168 / 169 | Provenance historique : deux sources de combat ont évolué depuis la fabrication |
| NOC préparation / archive / raccord natif | 15 / 15 | Contrôles en mémoire, archive et lecture de Menace |
| Traveller préparation / archive finale | 2 / 2 | Contrôles en mémoire et état après film |

Pendragon : `src/modules/dice/systemes/pendragon.ts` et `src/modules/combat/logic/tourDePendragon.ts`
diffèrent des empreintes inscrites dans le lot du 02/12. Le contrôle strict reste en échec ; aucun
SHA historique n’a été remplacé pour le faire passer. Le `.gmos` et ses médias gardent leurs SHA.
Le lot reste la recette historique 2.2.0 ; il ne certifie pas les modules livrés ensuite.

Les tests de préparation vidéo recalculent leur semence de test en mémoire et leur relevé local.
Les archives et MP4 livrés ne sont pas réécrits. Les limites des films, les résultats humains
NON TESTÉ et les anomalies des lots sont conservés.

## Reprise

Lire les LIRE-MOI des lots et les deux notes d’état vidéo (30/11 et 01/12). Pour actualiser
Pendragon, préparer une nouvelle révision de recette sourcée puis refaire ses contrôles dépendants ;
ne pas certifier l’ancien rapport contre des sources différentes. BOL-A01 demande un chantier de
correction distinct. Import réel, Hub physique et essais humains restent ceux déclarés dans chaque lot.

Les résultats de ce passage sont conservés dans `tmp/commit-noc-traveller-campagnes/` ; les rapports
livrés dans les ZIP restent des preuves datées de leur fabrication. Aucun paquet installé, profil
personnel lu ou push effectué pour cette demande.
