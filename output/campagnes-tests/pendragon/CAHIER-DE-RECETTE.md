# Recette Pendragon

Tous les cas humains commencent NON TESTÉ. Les faces de référence sont injectées uniquement par les essais automatiques. Dans l’application, relever les vrais dés : si la branche demandée n’est pas observée, garder le cas NON TESTÉ. Aucun bouton de dé forcé n’est annoncé. Ne pas appliquer un résultat écrit au héros pour simuler un lancer.

## JET-01 — Test sous la valeur

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 01 — d20, seuils et oppositions. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Épée 17, modificateur 0.

Action : Composer Épée, préparer et lancer ; relever le d20.

Attendu : 1–16 : succès ; 17 : critique ; 18–19 : échec ; 20 : échec critique. Un 1 ne devient pas un critique.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## JET-02 — Modificateur du seuil

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 01 — d20, seuils et oppositions. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Vigilance 10.

Action : Appliquer +5 à Vigilance avant de lancer.

Attendu : Valeur préparée 15, critique sur 15 ; le dé affiché garde sa face naturelle.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## JET-03 — Bonus au-delà de vingt

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 01 — d20, seuils et oppositions. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Épée 17.

Action : Préparer Épée avec +6 ; référence automatique d20=17.

Attendu : Seuil 23, notation 20 (+3), résultat ajusté 20 et critique sur la face de référence ; aucun échec critique.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## JET-04 — Valeur négative

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 01 — d20, seuils et oppositions. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Danse 8.

Action : Préparer Danse à −10 ; références automatiques 17 puis 18.

Attendu : Valeur −2 : 17 échoue normalement, 18–20 sont échecs critiques ; aucun succès.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## JET-05 — Caractéristique sans croix

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 01 — d20, seuils et oppositions. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : FOR 16.

Action : Lancer FOR ; référence automatique 16.

Attendu : Critique reconnu pour une opposition mais aucun effet critique de caractéristique et aucune case d’expérience.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## OPP-01 — Opposition fixe

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 01 — d20, seuils et oppositions. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : FOR 16 ; opposition fixe 16.

Action : Choisir une valeur fixe de 16 puis lancer.

Attendu : Un succès inférieur ne bat pas 16 ; le critique à 16 gagne. Aucun second d20 adverse pour une valeur fixe.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## OPP-02 — Succès partiel et égalité

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 01 — d20, seuils et oppositions. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Épée 17 ; adversaire 15.

Action : Choisir un adversaire ; références automatiques 10/12 puis 12/12.

Attendu : 10/12 : succès partiel du personnage et victoire adverse ; 12/12 : égalité. Les deux faces sont conservées.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## OPP-03 — Deux critiques opposés

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 01 — d20, seuils et oppositions. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : valeurs modifiées 23 et 25.

Action : Comparer les critiques de référence 17/20 avec réduction optionnelle décochée, puis contrôler la réduction 23/25.

Attendu : Deux critiques : égalité même si les résultats ajustés diffèrent. Réduction optionnelle : valeurs 20 et 22, pas une règle imposée.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## EXP-01 — Case d’expérience

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 02 — traits, opposé et conflit intérieur. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : cases Épée et Couard décochées.

Action : Obtenir ou contrôler le critique d’Épée, puis un échec critique de Valeureux ; relever les cases.

Attendu : Le critique coche Épée ; l’échec critique de Valeureux coche Couard, sans cocher Valeureux.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts ; Livre du joueur p. 63–65, 77 ; docs/systems/pendragon/rules/traits-de-personnalite-en-paires-opposees.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## TRA-01 — Second test du trait opposé

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 02 — traits, opposé et conflit intérieur. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Miséricordieux 12, Cruel 8.

Action : Tester Miséricordieux ; référence 15, puis second test Cruel à 6.

Attendu : L’échec demande le test de Cruel ; son succès fait agir selon Cruel et le coche. Deux échecs laissent le choix.

Source : Livre du joueur p. 63–65, 77 ; docs/systems/pendragon/rules/traits-de-personnalite-en-paires-opposees.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## TRA-02 — Trait face à une passion

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 02 — traits, opposé et conflit intérieur. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Miséricordieux 12, Haine (oppresseurs) 18 nommée.

Action : Choisir le conflit intérieur ; références 10 pour Miséricordieux et 15 pour Haine.

Attendu : Haine gagne et seule la passion victorieuse gagne sa croix ; Miséricordieux perdant demande Cruel.

Source : Livre du joueur p. 63–65, 77 ; docs/systems/pendragon/rules/traits-de-personnalite-en-paires-opposees.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## TRA-03 — Paire et trait célèbre

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 02 — traits, opposé et conflit intérieur. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif et manuel.

Précondition : JETS : Valeureux 15, Couard 5 ; noter les deux valeurs.

Action : Modifier manuellement Valeureux à 16 et Couard à 4, puis préparer le test opposé.

Attendu : Somme 20 conservée par la saisie manuelle ; un avertissement rappelle de tester le trait célèbre en premier. Aucun maintien automatique de la paire prétendu.

Source : Livre du joueur p. 63–65, 77 ; docs/systems/pendragon/rules/traits-de-personnalite-en-paires-opposees.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## PAS-01 — Inspiration et crise

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 03 — inspiration, crise et limites manuelles. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif et manuel.

Précondition : JETS : Amour (famille) 15, case vide.

Action : Invoquer cette passion ; noter son usage quotidien et appliquer manuellement l’issue du livre.

Attendu : Succès : Inspiré +5 ; critique : Enflammé +10, case cochée. Un échec ouvre un autre test de Crise ; il ne signifie pas directement Mélancolie ou Folie.

Source : Livre du joueur p. 74–89 ; docs/systems/pendragon/rules/invocation-et-crise-de-passion.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## PAS-02 — Crise distincte

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 03 — inspiration, crise et limites manuelles. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : manuel.

Précondition : JETS : passion 15 ; usage précédent raté noté dans ses seules notes d’essai.

Action : Effectuer le test de Crise avec le modificateur pertinent, puis suivre manuellement durée et conséquences.

Attendu : Critique : Folie ; succès : Mélancolie ; échec : aucun effet ; échec critique : passion −1. Ne pas traiter la Crise comme une nouvelle invocation réussie.

Source : Livre du joueur p. 74–89 ; docs/systems/pendragon/rules/invocation-et-crise-de-passion.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## PAS-03 — Limite quotidienne et Adoration

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 03 — inspiration, crise et limites manuelles. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : manuel.

Précondition : JETS : Dévotion (Déité) 12 ; aucun statut de Chevalier Religieux revendiqué.

Action : Essayer de reprendre une invocation déjà notée, puis examiner l’usage de Dévotion.

Attendu : Le MJ refuse une seconde invocation de la même passion dans la journée. Dévotion n’inspire pas sans le statut requis. Aucun verrou logiciel ni suivi quotidien automatique annoncé.

Source : Livre du joueur p. 74–89 ; docs/systems/pendragon/rules/invocation-et-crise-de-passion.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## COM-01 — Table 7.1

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 04 — tour, protections et Chute. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS et Rhun de recette : attaques ordinaires, succès 10/12.

Action : Ouvrir Attaquer sur la cible ; comparer les valeurs puis régler le tour de référence.

Attendu : L’adversaire frappe ; le personnage en succès partiel dispose d’armure plus bouclier ou parade, jamais les deux.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## COM-02 — Égalité et échec mutuel

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 04 — tour, protections et Chute. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : Mêmes deux combattants ; aucune action spéciale.

Action : Contrôler les références deux succès 12/12, deux critiques et deux échecs.

Attendu : Égalité : chacun frappe, protections des deux côtés ; deux critiques égaux n’ajoutent pas 4D6. Deux échecs : aucun coup.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## COM-03 — Dégâts et protections

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 04 — tour, protections et Chute. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : dégâts 5D6, armure 5, bouclier rond 6 ; résultats de base préparés 18.

Action : Régler un coup ordinaire avec succès partiel du perdant, puis le même sans succès partiel.

Attendu : Avec bouclier : 18−5−6=7 ; sans droit au bouclier : 18−5=13. Sans bouclier, l’épée peut parer +3 sur succès partiel.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## COM-04 — Chute avant protection

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 04 — tour, protections et Chute. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : Cible TAI 14, DEX 12 ; dégâts de base 15 puis 29.

Action : Contrôler la Chute avant la déduction d’armure.

Attendu : 15>14 : test de DEX ; 29>28 : chute automatique. Une armure ne supprime pas ce contrôle de dégâts de base.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## ACT-01 — Outrance

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 05 — actions de combat. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Épée 17 ; adversaire 14 ; cases Téméraire vides.

Action : Préparer Attaquer à outrance contre Attaquer puis régler une victoire normale et critique de référence.

Attendu : Adversaire +5 ; victoire à outrance +2D6, critique +6D6 ; personne n’utilise bouclier/parade ; Téméraire coché.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## ACT-02 — Défense et annulation

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 05 — actions de combat. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : Mêmes combattants.

Action : Préparer Se défendre contre Attaquer ; puis Outrance contre Se défendre.

Attendu : Défense +10 et aucun dégât infligé/subi si elle gagne ou égale ; Outrance/Défense s’annulent et redeviennent deux attaques ordinaires.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## ACT-03 — Esquive à pied

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 05 — actions de combat. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Mouvement 19, Épée 17.

Action : Préparer Esquiver à pied contre une attaque.

Attendu : La valeur vient de Mouvement. Succès gagnant : pas de dégâts, au sol arme en main ; critique gagnant : sur ses pieds ; perdu : dégâts sans bouclier.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## ACT-04 — Désengagement

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 05 — actions de combat. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif et manuel.

Précondition : JETS : Mouvement 19, monture 16.

Action : Préparer Se désengager à pied puis à cheval, fixer le mouvement choisi au contexte.

Attendu : Victoire : sortie sans dégâts ; échec critique : au sol, plus 1D6 à cheval. Le choix du contexte ne vient pas d’un déplacement de figurine.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## ACT-05 — Désarmement

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 05 — actions de combat. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS contre le sergent de recette.

Action : Préparer Désarmer ; contrôler une victoire.

Attendu : L’arme adverse tombe, aucun coup de dégâts infligé ; critique : arme loin ou aux pieds du vainqueur. Replacer l’arme manuellement ensuite.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## ACT-06 — Coups retenus

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 05 — actions de combat. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : attaque d’épée, dégâts de référence 18.

Action : Choisir Retenir ses coups et le plat de la lame.

Attendu : Les dégâts sont réduits de moitié avant protection selon le réglage de la carte. La blessure réellement appliquée seule rejoint la santé.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## ACT-07 — Charge montée et plafonds

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 05 — actions de combat. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif et manuel.

Précondition : JETS : Charge 17, Équitation 14, destrier dégâts 6D6 ; espace d’élan annoncé ≥6 m.

Action : Préparer Charge montée ; limiter manuellement la compétence à Équitation et déclarer la lance couchée.

Attendu : Base plafonnée 14, modificateur de lance couchée +5 au choix ; dégâts 6D6 proposés. Un succès partiel ou une égalité brise la lance ; le suivi de monture reste explicite.

Source : Livre du joueur p. 130–143, table 7.1, p. 162, 176 ; docs/systems/pendragon/rules/degats-et-types-de-degats.md ; rules/combat-monte-et-plafond-d-equitation.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## SAN-01 — Blessure majeure

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 06 — blessures, soins et limites. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS remis à 26/26, CON 12 ; aucune plaie.

Action : Appliquer un impact final de 12 après protection ; relever le d6 de diminution.

Attendu : 26→14, blessure 1=12, Affaibli ; perte de caractéristique selon table 11.1. Ne pas refaire une déduction d’armure sur cet impact final.

Source : Livre du joueur p. 189–199 ; docs/systems/pendragon/rules/sante-et-blessures.md ; src/modules/combat/logic/blessuresDePendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## SAN-02 — Blessure mortelle et mort imminente

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 06 — blessures, soins et limites. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif et manuel.

Précondition : JETS remis à 26/26, plaies vides.

Action : Appliquer un coup final de 26.

Attendu : Blessure mortelle distincte de la mort imminente ; 0 PV, Affaibli, urgence de Premiers soins dans l’heure. Les limites temporelles restent arbitrées par le MJ.

Source : Livre du joueur p. 189–199 ; docs/systems/pendragon/rules/sante-et-blessures.md ; src/modules/combat/logic/blessuresDePendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## SAN-03 — Sous l’Inconscience

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 06 — blessures, soins et limites. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS 8/26 ; seuil Inconscience 7 ; ne pas franchir CON sur un coup.

Action : Appliquer 1 puis 1 en contrôlant les plaies.

Attendu : 8→7 : pas sous le seuil ; 7→6 : inconscience et Affaibli. Le seuil se compare strictement.

Source : Livre du joueur p. 189–199 ; docs/systems/pendragon/rules/sante-et-blessures.md ; src/modules/combat/logic/blessuresDePendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## SAN-04 — Premiers soins par plaie

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 06 — blessures, soins et limites. Personnage : [RECETTE] BLESSE (recette-pendragon-trois-gues-20261202-pj-blesse). Support : natif.

Précondition : BLESSE : 13/26, plaie 1=13, taux de guérison 2, Affaibli.

Action : Ouvrir les soins pour cette plaie, une seule tentative ; contrôler succès puis, après restauration, échec.

Attendu : Succès : +2 PV au maximum autorisé et plaie effacée ; échec : plaie également effacée sans ce gain. Aucune seconde tentative sur la même ligne effacée.

Source : Livre du joueur p. 189–199 ; docs/systems/pendragon/rules/sante-et-blessures.md ; src/modules/combat/logic/blessuresDePendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## SAN-05 — Aggravation et semaine

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 06 — blessures, soins et limites. Personnage : [RECETTE] BLESSE (recette-pendragon-trois-gues-20261202-pj-blesse). Support : natif et manuel.

Précondition : BLESSE : 13/26, Affaibli, aggravation 0.

Action : Noter l’activité, puis avancer d’un vrai dimanche avec Chirurgie et guérison dans l’ordre prévu.

Attendu : Appliquer détérioration éventuelle avant guérison. Les soins ne retirent pas l’aggravation ; le simple passage d’une séance n’est pas une semaine écoulée.

Source : Livre du joueur p. 189–199 ; docs/systems/pendragon/rules/sante-et-blessures.md ; src/modules/combat/logic/blessuresDePendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## SAN-06 — Sept cases de blessure occupées

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 06 — blessures, soins et limites. Personnage : [RECETTE] LIMITES (recette-pendragon-trois-gues-20261202-pj-limites). Support : à vérifier.

Précondition : LIMITES : sept plaies à 1, 19/26.

Action : Appliquer une nouvelle blessure finale de 1 et relever l’avertissement ou la façon de conserver la huitième plaie.

Attendu : Le moteur doit signaler la limite des sept lignes ; toute plaie non représentable doit rester suivie dans les notes MJ. Relever si un ancien emplacement est écrasé : ce serait une anomalie.

Source : Livre du joueur p. 189–199 ; docs/systems/pendragon/rules/sante-et-blessures.md ; src/modules/combat/logic/blessuresDePendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## SAN-07 — Pertes sans plaie

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 06 — blessures, soins et limites. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : manuel.

Précondition : JETS plein et toutes les plaies vides.

Action : Simuler un dommage d’environnement sans plaie en utilisant le mode correspondant ou une correction manuelle des seuls PV.

Attendu : Froid/asphyxie/détérioration ne créent pas une plaie de Premiers soins ; si la commande générale en crée une, consigner le défaut et corriger localement, pas une règle nouvelle.

Source : Livre du joueur p. 189–199 ; docs/systems/pendragon/rules/sante-et-blessures.md ; src/modules/combat/logic/blessuresDePendragon.ts ; rules/environnement-et-dangers.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## CHR-01 — Test de Gloire

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 07 — Honneur, Gloire, hiver et faveurs. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS : Gloire 3755.

Action : Ouvrir Test de Gloire et contrôler la valeur préparée.

Attendu : 3755/1000 arrondi =4 ; ni 3755 ni 3. Le total de Gloire ne diminue pas après le jet.

Source : Livre du joueur p. 28–34 ; docs/systems/pendragon/rules/resolution-des-jets.md ; src/modules/dice/systemes/pendragon.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## CHR-02 — Honneur et disgrâce

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 07 — Honneur, Gloire, hiver et faveurs. Personnage : [RECETTE] LIMITES (recette-pendragon-trois-gues-20261202-pj-limites). Support : manuel.

Précondition : LIMITES : Honneur 4, aucune disgrâce narrative jouée.

Action : Décrire une perte fictive hors fiction, puis passer manuellement à 0 et noter la publicité de l’acte.

Attendu : Sous 5 : perte du statut chevaleresque ; à 0 : disgrâce définitive selon le livre. Les changements et leurs conséquences sont suivis par le MJ, sans effet automatique inventé.

Source : Livre p. 51, 116–123, 129 ; rules/honneur-public-et-disgrace.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## CHR-03 — Faveurs et absence de réserve commune

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 07 — Honneur, Gloire, hiver et faveurs. Personnage : [RECETTE] LIMITES (recette-pendragon-trois-gues-20261202-pj-limites). Support : manuel.

Précondition : LIMITES : aucune faveur encore contractée.

Action : Noter une faveur personnelle F1, son bénéficiaire et sa quittance ; examiner les modules du pilote.

Attendu : F1 vaut une livre ou 10 de Gloire dans son contexte. Aucun compteur de groupe ni module d’un autre jeu n’est ajouté ; le catalogue ne donne pas de module compatible Pendragon.

Source : Livre p. 204–207 ; rules/systeme-de-faveurs.md ; src/modules/modulesDuJeu/catalogue.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## CHR-04 — Hiver et paires opposées

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 07 — Honneur, Gloire, hiver et faveurs. Personnage : [RECETTE] LIMITES (recette-pendragon-trois-gues-20261202-pj-limites). Support : manuel.

Précondition : LIMITES : une croix de trait et une de compétence choisies ; histoire intacte.

Action : Résoudre manuellement les tests d’expérience d’hiver, noter chaque valeur avant/après et rétablir les essais.

Attendu : Seule une augmentation effectivement obtenue est inscrite ; un trait augmenté retire autant à son opposé. Aucun gain annuel prérempli.

Source : Livre p. 227–232 ; rules/traits-de-personnalite-en-paires-opposees.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## GM-01 — Import et conservation

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 08 — fiche, médias, droits et secrets. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : à vérifier.

Précondition : Instance jetable avec campagne, avatars et personnages sentinelles.

Action : Importer l’unique .gmos en ajout après vérification du pilote 2.2.0 ; recharger.

Attendu : Une seule campagne nouvelle, 12 séances prévues ; anciens PJ, avatars et campagne conservés. Aucun doublon des joueurs p-1/p-2/p-3.

Source : Contrats GM-OS : NexusService.ts, caviardageDesJoueurs.ts, correspondanceDeFiche.ts et manifeste pendragon-fr (vérifications séparées du livre)

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## GM-02 — Fiche et persistance

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 08 — fiche, médias, droits et secrets. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : JETS, fiche pendragon-fr liée.

Action : Changer Épée et la case d’expérience, ouvrir/fermer la fiche puis recharger.

Attendu : Même valeur et même case dans les deux sens ; l’image d’écu demeure locale à la fiche, hors correspondance. Les 452 champs reliés conservent leurs types.

Source : Contrats GM-OS : NexusService.ts, caviardageDesJoueurs.ts, correspondanceDeFiche.ts et manifeste pendragon-fr (vérifications séparées du livre)

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## GM-03 — Hub et droits

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 08 — fiche, médias, droits et secrets. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : à vérifier.

Précondition : Trois clients de recette autorisés, aucune vraie donnée privée.

Action : Ouvrir les vues 360/768/1180, lancer un test puis essayer de modifier le PJ d’un autre joueur.

Attendu : Valeurs lisibles, jet reçu par le MJ ; écriture étrangère refusée. À constater en application, pas prouvé par le seul lot.

Source : Contrats GM-OS : NexusService.ts, caviardageDesJoueurs.ts, correspondanceDeFiche.ts et manifeste pendragon-fr (vérifications séparées du livre)

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## GM-04 — Médias embarqués

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 08 — fiche, médias, droits et secrets. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif.

Précondition : Ouvrir le plan du pré de recette et sa pièce publique.

Action : Révéler la pièce publique, ouvrir le média sans accès aux chemins du dépôt.

Attendu : Plan et document lisibles depuis les assets embarqués ; ils sont nommés plans/cartouches et pas portraits ou voix.

Source : Contrats GM-OS : NexusService.ts, caviardageDesJoueurs.ts, correspondanceDeFiche.ts et manifeste pendragon-fr (vérifications séparées du livre)

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## GM-05 — Secrets fictifs

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 08 — fiche, médias, droits et secrets. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : à vérifier.

Précondition : Pièce privée non révélée, scènes et séances encore secrètes.

Action : Inspecter les trames joueur des trois clients, avant/après révélation de la seule pièce publique.

Attendu : Ni SECRET_MJ_PDR_TROIS_GUES ni FICTIF_PDR_PIECE_PRIVEE ; notes MJ, vérités et préparations absentes. Le contrôle automatique ne remplace pas l’essai sur tablette.

Source : Contrats GM-OS : NexusService.ts, caviardageDesJoueurs.ts, correspondanceDeFiche.ts et manifeste pendragon-fr (vérifications séparées du livre)

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## GM-06 — Remise locale

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 08 — fiche, médias, droits et secrets. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : manuel.

Précondition : Relever Gloire d’Aélis et la note TEMOIN_FICTION de la première scène.

Action : Modifier JETS puis restaurer ses seuls champs d’essai avec ETATS-DE-REFERENCE ; recharger.

Attendu : Valeurs d’essai restaurées, Gloire d’Aélis et note narrative inchangées. Ne pas utiliser Nexus Remplacer comme reset partiel.

Source : Contrats GM-OS : NexusService.ts, caviardageDesJoueurs.ts, correspondanceDeFiche.ts et manifeste pendragon-fr (vérifications séparées du livre)

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## POR-01 — Portées et limites tactiques

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 04 — tour, protections et Chute. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : natif et manuel.

Précondition : JETS à l’atelier Combat ; distance mesurée annoncée, pas déduite du schéma sans échelle.

Action : Comparer les bandes du pilote à 30, 31, 100, 101 et 200 m ; choisir le modificateur pertinent avant le jet.

Attendu : Courte jusqu’à 30 : 0 ; moyenne 31–100 : −5 ; longue 101–200 : −10. Au-delà, aucune bande préparée autorisant le tir. Couvert et visibilité restent arbitrés.

Source : Livre p. 147–153 ; rules/distances-et-portees.md ; pilote tactical.ranges

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## ENV-01 — Dangers sans automatisme inventé

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 06 — blessures, soins et limites. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : manuel.

Précondition : JETS remis à plein ; fixer à voix haute la hauteur et le type de danger.

Action : Comparer une chute sous 2 m, à 2 m et à 4 m ; utiliser le livre pour le résultat avant d’appliquer un impact final.

Attendu : Sous 2 m : pas de dégât de chute ; 2 m : 1D6 ; 4 m : 2D6. Le schéma Atlas ne calcule pas la hauteur ou les dégâts. Pour froid/asphyxie, utiliser SAN-07 sans plaie.

Source : rules/environnement-et-dangers.md, sections Chutes, Feu, Froid, Asphyxie (corpus relu le 02/12)

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## ABS-01 — Poursuites complètes non préparées

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 07 — Honneur, Gloire, hiver et faveurs. Personnage : [RECETTE] LIMITES (recette-pendragon-trois-gues-20261202-pj-limites). Support : absent.

Précondition : Pas de Livre du Maître ni de module de poursuite dans les dépendances.

Action : Chercher la procédure complète de Course et poursuite et le module compatible dans ce lot.

Attendu : Absents : ne pas inventer de règle de rattrapage tour par tour. Choisir un arbitrage annoncé ou obtenir la source séparément ; les allures et le désengagement disponibles ne constituent pas une poursuite complète.

Source : rules/poursuites.md, section Non couvert ; src/modules/modulesDuJeu/catalogue.ts

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.

## GM-07 — Inventaire et restitution

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos. Trame → ATELIERS DE RECETTE — hors fiction → 08 — fiche, médias, droits et secrets. Personnage : [RECETTE] JETS (recette-pendragon-trois-gues-20261202-pj-jets). Support : à vérifier.

Précondition : Dans une copie jetable, objets du butin encore non attribués, ancien inventaire témoin conservé.

Action : Attribuer un objet de restitution à un seul chevalier puis relever son origine et sa quantité.

Attendu : Une seule attribution, inventaires des autres inchangés ; les zéros de prix/poids ne valent pas une cotation du livre. Aucune conversion automatique en faveur ou Gloire. Restaurer uniquement cet objet d’essai.

Source : src/modules/session/store/lootSlice.ts ; objets originaux du scénario ; rules/systeme-de-faveurs.md

Preuve : Captures avant/après, faces constatées, valeurs rechargées et statut humain dans resultats.csv.

Restauration : Restaurer uniquement le profil/objet de recette ; voir ETATS-DE-REFERENCE.md. Ne pas réimporter toute la campagne.
