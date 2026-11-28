# NOC — Bureau de l’Administration — livraison du 28/11/2026

Premier module externe NOC, **NOC-M1**, livré à essayer dans GM-OS.

## Réimport

Redémarrer GM-OS sur la version construite avec ce module, puis importer
[NOC-2.1.0.gmos-driver](../../../Export%20Dirvers/corriges/NOC-2.1.0.gmos-driver) avec **Remplacer**.
L’identifiant du pilote et celui de la fiche sont conservés ; aucun champ de fiche ni aucune
règle des jets/santé du pilote 2.0.0 n’est changé. La campagne propose alors le module
**Bureau de l’Administration**.

SHA-256 du pilote : `99177b45bcff120accd75a9e2030ede725a4d5872be6c0bcdefc3688a2d0e6f9`.

## Trois gestes de recette

1. **Composer et déposer.** Dans le module, choisir un Héros, saisir Rang 2 et Bureau 3, puis
   une autorisation d’accès aux données confidentielles. Nommer trois bénéficiaires, motif et
   zone ; prendre Sans surveillance (2) et Bénéficiaire supplémentaire (1). Le budget doit être
   3/3 et les démarches de 7 h. Enregistrer et commencer les démarches : le dossier est figé et
   une demande est comptée. Une troisième demande de ce Héros doit exiger confirmation de la
   séquelle de Traque, à appliquer manuellement.
2. **Avancer et délivrer.** Dans Temps et aventure, avancer jusqu’à l’heure annoncée, puis
   Délivrer le formulaire. Le document expire 49 h après sa délivrance ; avancer jusqu’à cette
   échéance doit afficher Expiré. Révoquer conserve l’exemplaire historique.
3. **Vérifier les destinataires.** Pendant une séance, ouvrir l’accès au module à un bénéficiaire
   et à un autre Héros. Le premier reçoit le document ; l’autre ne le reçoit pas. Aucun ne doit
   voir les brouillons ou la Note de la Loi. Retirer un accès ou Tout couper masque la vue sans
   effacer la préparation.

Pour remettre les compteurs du Bureau à zéro, commencer explicitement une nouvelle aventure
dans ce module. La recharge habituelle des réserves NOC garde son bouton Nouveau scénario.

## Réalisé

Huit types de formulaires, avec budgets/effets, Rang requis, bénéficiaires, démarches, validité,
quota par aventure et journal. Pupitre de la Loi et documents privés en lecture pour les
joueurs, SVG et couleurs du thème NOC existant. Droits, sauvegarde et import suivent le cadre
commun des modules. Les conséquences mécaniques sur les fiches sont manuelles et signalées.

## Vérifié, et limites

**109 essais réussis**, aucun ignoré : 14 purs, 90 Vitest (hôte NOC/commun, catalogue, vues, Hub,
manuel), 5 d’archives. Types, lint et build réussis. Pilote contrôlé sans constat et fiche comparée
strictement à la source. Huit captures des composants et du moteur réels, hors ligne, à
1440/1180/768/360 px : parcours complets, pas de débordement, commandes de 44 px, secrets absents,
aucune erreur JavaScript ; images relues.

**Non exécutés : import Electron, vrai transport Hub réseau, appareils physiques et essai de
David du module livré.** Les essais d’hôte/restauration sont en mémoire, les essais d’archives
utilisent un pont simulé ; les captures se font en fichier local avec Edge hors ligne.
Les polices utilisent les replis locaux si Oswald/Crimson Pro sont indisponibles hors ligne.

[Manuel](../../../documentation/User%20Guides/54-Jeu-NOC.md),
[spécification et suivi](../../../documentation/Planning/2026-11-28-noc-modules-externes.md),
[pupitre réel](captures/bureau-1440.png), [document joueur réel](captures/document-360.png).

Les autres modules — Sources/factions, Archives/cladogrammes et Transcendance — restent à
spécifier et réaliser. Aucun paquet installé, service réseau lancé, profil personnel consulté,
commit ou push effectué dans ce lot.
