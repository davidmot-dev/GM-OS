# Cahier de recette — Pénombre

Tous les cas visent 01-Penombre-Le-Dernier-Accord-de-Bellombre.gmos. Résultats humains NON TESTÉ. Les faces contrôlées par les tests ne sont pas promises aux jets joués. Les profils RECETTE sont hors fiction ; noter la réserve réelle avant tout essai partagé.

## IMP-01 — Import et références

Repère : ATELIERS DE RECETTE — hors fiction → R1 — Import, fiches et contrôles → [RECETTE] ACTIF.

Précondition : Pilote 2.0.0 vérifié ; aucun import antérieur de ce lot.

Action : Importer le seul .gmos en Tel quel.

Attendu : Une campagne, douze séances prévues, quatre actes de fiction et un acte RECETTE ; anciens PJ et campagnes conservés.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 22-23 ; contrat logiciel : src/modules/system/archive/NexusService.ts (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## IMP-02 — Import et références

Repère : ATELIERS DE RECETTE — hors fiction → R1 — Import, fiches et contrôles → [RECETTE] ACTIF.

Précondition : Lot importé ; joueurs p-1, p-2, p-3 du relevé autorisé.

Action : Ouvrir les six nouveaux personnages.

Attendu : Un héros et un profil RECETTE par joueur ; aucun ancien PJ ou avatar copié.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 22-23 ; contrat logiciel : src/modules/system/archive/NexusService.ts (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## FIC-01 — Fiche et synchronisation

Repère : ATELIERS DE RECETTE — hors fiction → R1 — Import, fiches et contrôles → [RECETTE] ACTIF.

Précondition : ACTIF : conscience_max 7, conscience 4, jetons_actifs 2.

Action : Comparer la fiche GM-OS, la santé du personnage et la fiche HTML.

Attendu : Conscience restante 4/7 ; les actifs restent 2 dans GM-OS, sans case imprimée correspondante.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 22-25 ; contrat logiciel : src/modules/fiches/correspondanceDeFiche.ts, docs/systems/penombre/fiche/correspondance.json (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## FIC-02 — Fiche et synchronisation

Repère : ATELIERS DE RECETTE — hors fiction → R1 — Import, fiches et contrôles → [RECETTE] ACTIF.

Précondition : Modèle penombre-standard-fr et correspondance actuels intégrés.

Action : Changer le nom et un niveau d’atout dans la fiche HTML, sauvegarder, puis rouvrir le personnage.

Attendu : Les mêmes champs reviennent via leurs clés ; ne pas créer de deuxième gabarit.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 22-23 ; contrat logiciel : src/modules/fiches/correspondanceDeFiche.ts, docs/systems/penombre/fiche/correspondance.json (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## FIC-03 — Fiche et synchronisation

Repère : ATELIERS DE RECETTE — hors fiction → R1 — Import, fiches et contrôles → [RECETTE] ACTIF.

Précondition : ACTIF sauvegardé ; noter atout1_niveau.

Action : Saisir 2 dans atout1_niveau côté GM-OS, puis Sauvegarder et consulter la fiche HTML.

Attendu : La piste assets.0.rank affiche deux dés ; le nom et les autres valeurs restent inchangés.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 22-23 ; contrat logiciel : src/modules/fiches/correspondanceDeFiche.ts, docs/systems/penombre/fiche/correspondance.json (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## FIC-04 — Fiche et synchronisation

Repère : ATELIERS DE RECETTE — hors fiction → R1 — Import, fiches et contrôles → [RECETTE] ACTIF.

Précondition : ACTIF, harmonie D8.

Action : Vider provisoirement la valeur d’Âme et ouvrir son jet.

Attendu : Avertissement de dé absent ; aucun jet à dés vides ou total NaN ; restaurer D8.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 28,54 ; contrat logiciel : src/modules/fiches/correspondanceDeFiche.ts, docs/systems/penombre/fiche/correspondance.json (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## JET-01 — Composition et succès

Repère : ATELIERS DE RECETTE — hors fiction → R2 — Réserves et succès → [RECETTE] ACTIF.

Précondition : ACTIF : âme D8, atout1_niveau 2.

Action : Choisir Âme et l’atout 1, sans dépense.

Attendu : Réserve 1D8 + 2D6, coût 0 ; chaque dé se lit séparément.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 28-32

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## JET-02 — Composition et succès

Repère : ATELIERS DE RECETTE — hors fiction → R2 — Réserves et succès → [RECETTE] ACTIF.

Précondition : Jet contrôlé en mémoire : valeurs 7,4,5, difficulté 1.

Action : Lire les succès puis comparer aux mêmes faces dans un jet réellement obtenu.

Attendu : Trois succès ; les faces 7,4,5 ne sont pas promises au lancer humain.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 31-32

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## JET-03 — Composition et succès

Repère : ATELIERS DE RECETTE — hors fiction → R2 — Réserves et succès → [RECETTE] ACTIF.

Précondition : Atout1 niveau 2, atout2 niveau 1 ; assez d’actifs.

Action : Mobiliser l’atout 2 en plus du premier.

Attendu : 1D8 + 3D6 ; coût 1 jeton, les actifs baissent d’un seulement au lancer.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 24,31

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## JET-04 — Composition et succès

Repère : ATELIERS DE RECETTE — hors fiction → R2 — Réserves et succès → [RECETTE] ACTIF.

Précondition : Actifs suffisants ; un atout gratuit et deux atouts supplémentaires pertinents.

Action : Cocher deux atouts en plus.

Attendu : Le coût cumule 2 jetons ; aucun même atout compté deux fois.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 24,31

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## JET-05 — Difficultés et contexte

Repère : ATELIERS DE RECETTE — hors fiction → R2 — Réserves et succès → [RECETTE] ACTIF.

Précondition : Difficulté annoncée 4, deux avantages, un désavantage.

Action : Renseigner les éléments de contexte.

Attendu : Difficulté 3 ; le nombre de dés de chaque atout ne change pas.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 30

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## JET-06 — Difficultés et contexte

Repère : ATELIERS DE RECETTE — hors fiction → R2 — Réserves et succès → [RECETTE] ACTIF.

Précondition : Difficulté 1, deux avantages ; aucun effet magique principal.

Action : Renseigner les deux avantages.

Attendu : Le moteur affiche difficulté 0 et une remarque ; le livre ne fixe pas de plancher ordinaire. Le Psycholune décide si un jet est intéressant.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 28,30

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## JET-07 — Composition et succès

Repère : ATELIERS DE RECETTE — hors fiction → R2 — Réserves et succès → [RECETTE] ACTIF.

Précondition : ACTIF, jet sans atout retenu.

Action : Lancer avec une harmonique seule.

Attendu : Un seul dé harmonique ; aucun atout n’est obligatoire.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 31

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## JET-08 — Modifications et riposte

Repère : ATELIERS DE RECETTE — hors fiction → R2 — Réserves et succès → [RECETTE] ACTIF.

Précondition : Modification préparée de deux succès, annoncée par le Psycholune.

Action : Ajouter 2 aux succès du prochain jet.

Attendu : Le total gagne 2 ; la modification et sa consommation partielle sont suivies à la main.

Source : docs/systems/penombre/rules/jets-opposes-aide-et-cooperation.md — livre p. 34,44

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## CON-01 — Conscience à trois états

Repère : ATELIERS DE RECETTE — hors fiction → R3 — Dépenser, perdre et réactiver → [RECETTE] TROUBLEE.

Précondition : TROUBLEE : maximum 7, restants 3, actifs 0.

Action : Préparer un jet gratuit puis ajouter une dépense.

Attendu : Le jet gratuit reste possible ; la dépense bloque : état troublée.

Source : docs/systems/penombre/rules/jauges-et-ressources-individuelles.md — livre p. 24-25

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## CON-02 — Conscience à trois états

Repère : ATELIERS DE RECETTE — hors fiction → R3 — Dépenser, perdre et réactiver → [RECETTE] TROUBLEE.

Précondition : TROUBLEE, noter les valeurs puis mettre restants et actifs à 0.

Action : Préparer une action, même gratuite.

Attendu : Épuisée : action refusée. Rétablir uniquement le profil RECETTE.

Source : docs/systems/penombre/rules/jauges-et-ressources-individuelles.md — livre p. 25,47

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## CON-03 — Conscience à trois états

Repère : ATELIERS DE RECETTE — hors fiction → R3 — Dépenser, perdre et réactiver → [RECETTE] TROUBLEE.

Précondition : ACTIF : 4 restants dont 2 actifs, maximum 7.

Action : Dépenser 1 jeton pour un D20 merveilleux.

Attendu : Restants 4, actifs 1 ; ce n’est pas une perte de santé.

Source : docs/systems/penombre/rules/jauges-et-ressources-individuelles.md — livre p. 24

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## CON-04 — Conscience à trois états

Repère : ATELIERS DE RECETTE — hors fiction → R3 — Dépenser, perdre et réactiver → [RECETTE] TROUBLEE.

Précondition : ACTIF : 4 restants dont 2 actifs.

Action : Appliquer une perte de 1, les inactifs d’abord, avec les gestes disponibles du jeu.

Attendu : Restants 3, actifs 2 ; vérifier les champs, ne pas supposer que la jauge générique gère tous les états.

Source : docs/systems/penombre/rules/jauges-et-ressources-individuelles.md — livre p. 24

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## CON-05 — Conscience à trois états

Repère : ATELIERS DE RECETTE — hors fiction → R3 — Dépenser, perdre et réactiver → [RECETTE] TROUBLEE.

Précondition : ACTIF : 4 restants, 2 actifs.

Action : Perdre 3 jetons en appliquant la règle.

Attendu : Un restant actif ; 0 ≤ actifs ≤ restants ≤ maximum.

Source : docs/systems/penombre/rules/jauges-et-ressources-individuelles.md — livre p. 24

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## CON-06 — Conscience à trois états

Repère : ATELIERS DE RECETTE — hors fiction → R3 — Dépenser, perdre et réactiver → [RECETTE] TROUBLEE.

Précondition : ACTIF : 4 restants, 2 actifs, une envolée obtenue ou contrôlée.

Action : Réactiver un jeton conscience depuis le résultat.

Attendu : Restants 4, actifs 3 ; aucun jeton perdu recréé par une réactivation.

Source : docs/systems/penombre/rules/jauges-et-ressources-individuelles.md — livre p. 24,34

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## CON-07 — Conscience à trois états

Repère : ATELIERS DE RECETTE — hors fiction → R3 — Dépenser, perdre et réactiver → [RECETTE] TROUBLEE.

Précondition : ACTIF : un actif seulement ; dépenses choisies de coût 2.

Action : Préparer puis tenter le lancer.

Attendu : Ressource insuffisante signalée ; aucune dépense partielle ni double débit.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 24-25

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## ISS-01 — Relance et conséquences acquises

Repère : ATELIERS DE RECETTE — hors fiction → R4 — Relance et trois issues → [RECETTE] ACTIF.

Précondition : ACTIF : deux actifs au moins ; résultat avec plusieurs dés.

Action : Sélectionner un seul dé et relancer.

Attendu : Coût 1 jeton ; seul le dé sélectionné change ; les autres faces restent.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 31

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## ISS-02 — Relance et conséquences acquises

Repère : ATELIERS DE RECETTE — hors fiction → R4 — Relance et trois issues → [RECETTE] ACTIF.

Précondition : Jet contrôlé : fausse note sur le dé harmonique puis relance vers un meilleur résultat.

Action : Comparer la carte avant et après la relance.

Attendu : La fausse note reste acquise ; le nouveau résultat ne supprime pas sa conséquence.

Source : docs/systems/penombre/rules/degres-de-reussite-et-critiques.md — livre p. 34

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## ISS-03 — Fausse note et envolée

Repère : ATELIERS DE RECETTE — hors fiction → R4 — Relance et trois issues → [RECETTE] ACTIF.

Précondition : Jet montrant 1 sur le dé harmonique, mais assez de succès par les atouts.

Action : Appliquer la réussite puis la fausse note une fois.

Attendu : Réussite conservée et un jeton conscience perdu, inactifs d’abord ; aucune complication imposée automatiquement.

Source : docs/systems/penombre/rules/degres-de-reussite-et-critiques.md — livre p. 33-34

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## ISS-04 — Trois issues

Repère : ATELIERS DE RECETTE — hors fiction → R4 — Relance et trois issues → [RECETTE] ACTIF.

Précondition : Résultat avec 2 succès manquants, 3 actifs conscience.

Action : Choisir Réussite mitigée, payeur conscience.

Attendu : Deux actifs deviennent inactifs ; les restants ne baissent pas.

Source : docs/systems/penombre/rules/degres-de-reussite-et-critiques.md — livre p. 32

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## ISS-05 — Trois issues

Repère : ATELIERS DE RECETTE — hors fiction → R4 — Relance et trois issues → [RECETTE] ACTIF.

Précondition : Même manque de 2 ; noter réserve collégiale courante.

Action : Choisir Prolongation.

Attendu : Deux jetons conscience sont perdus ; prochaine difficulté 2, à reprendre selon la carte ; aucun jeton collégial perdu.

Source : docs/systems/penombre/rules/degres-de-reussite-et-critiques.md — livre p. 33

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## ISS-06 — Trois issues

Repère : ATELIERS DE RECETTE — hors fiction → R4 — Relance et trois issues → [RECETTE] ACTIF.

Précondition : Résultat insuffisant ; valeurs relevées.

Action : Choisir Échec.

Attendu : Aucune dépense de succès manquants ; le Psycholune garde une autre voie narrative.

Source : docs/systems/penombre/rules/degres-de-reussite-et-critiques.md — livre p. 33

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## ISS-07 — Fausse note et envolée

Repère : ATELIERS DE RECETTE — hors fiction → R4 — Relance et trois issues → [RECETTE] ACTIF.

Précondition : Valeur maximale sur un dé d’atout, harmonique ni 1 ni maximale.

Action : Lire les conséquences.

Attendu : Le D6 d’atout ne déclenche ni fausse note ni envolée.

Source : docs/systems/penombre/rules/degres-de-reussite-et-critiques.md — livre p. 34

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## PAR-01 — Dé merveilleux

Repère : ATELIERS DE RECETTE — hors fiction → R5 — Merveille, timbre et peste → [RECETTE] DISSONANTE.

Précondition : ACTIF ; payer un jeton pour les merveilles.

Action : Composer puis lancer le jet.

Attendu : Le D20 remplace le dé harmonique, il ne s’y ajoute pas ; les D6 d’atout restent.

Source : docs/systems/penombre/rules/resolution-des-jets.md — livre p. 31

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## PAR-02 — Dé merveilleux

Repère : ATELIERS DE RECETTE — hors fiction → R5 — Merveille, timbre et peste → [RECETTE] DISSONANTE.

Précondition : Jet contrôlé D20 à 20, aucun autre dé.

Action : Lire succès et conséquence.

Attendu : Cinq succès et une merveille ; aucun succès bonus ajouté par la merveille.

Source : docs/systems/penombre/rules/degres-de-reussite-et-critiques.md — livre p. 31,36

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## PAR-03 — Partition et timbre

Repère : ATELIERS DE RECETTE — hors fiction → R5 — Merveille, timbre et peste → [RECETTE] DISSONANTE.

Précondition : Profil de recette : clé Âme, case clé vide, timbre Faux. Préparer des actifs suffisants.

Action : Sur une merveille d’Âme, appliquer Cocher la partition.

Attendu : Case clé cochée, timbre Harmonieux, pouvoir supplémentaire à définir manuellement.

Source : docs/systems/penombre/rules/la-regulation-du-timbre-et-de-la-partition-harmonique.md — livre p. 36-37

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## PAR-04 — Partition et timbre

Repère : ATELIERS DE RECETTE — hors fiction → R5 — Merveille, timbre et peste → [RECETTE] DISSONANTE.

Précondition : Clé déjà cochée, timbre Harmonieux.

Action : Appliquer une merveille de la clé sur le profil RECETTE.

Attendu : Le timbre devient Dissonant ; noter puis recompter manuellement la réserve, sans inclure les héros dans l’essai.

Source : docs/systems/penombre/rules/la-regulation-du-timbre-et-de-la-partition-harmonique.md — livre p. 36-37

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## PAR-05 — Partition et timbre

Repère : ATELIERS DE RECETTE — hors fiction → R5 — Merveille, timbre et peste → [RECETTE] DISSONANTE.

Précondition : DISSONANTE : notes libres, clé Âme ; choisir Nature.

Action : Sur une merveille hors clé, cocher la partition.

Attendu : Une note se coche et le timbre redevient Harmonieux.

Source : docs/systems/penombre/rules/la-regulation-du-timbre-et-de-la-partition-harmonique.md — livre p. 36-37

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## PAR-06 — Partition et timbre

Repère : ATELIERS DE RECETTE — hors fiction → R5 — Merveille, timbre et peste → [RECETTE] DISSONANTE.

Précondition : Quatre notes déjà cochées, clé non cochée, timbre Harmonieux.

Action : Appliquer une merveille hors clé.

Attendu : Timbre Faux ; aucun sixième emplacement de partition inventé.

Source : docs/systems/penombre/rules/la-regulation-du-timbre-et-de-la-partition-harmonique.md — livre p. 36-37

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## PAR-07 — Partition et timbre

Repère : ATELIERS DE RECETTE — hors fiction → R5 — Merveille, timbre et peste → [RECETTE] DISSONANTE.

Précondition : Clé cochée et trois notes cochées, conscience 7/7 dont 5 actifs.

Action : Appliquer une merveille hors clé.

Attendu : Partition effacée, maximum 8, restants 8, actifs 6 ; pas de plafond de conscience à 7.

Source : docs/systems/penombre/rules/la-regulation-du-timbre-et-de-la-partition-harmonique.md — livre p. 36-37

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## PAR-08 — Incidents et peste

Repère : ATELIERS DE RECETTE — hors fiction → R5 — Merveille, timbre et peste → [RECETTE] DISSONANTE.

Précondition : DISSONANTE porte une peste synthétique RECETTE.

Action : Lire un incident D20 à 1, puis changer son timbre par une merveille hors clé.

Attendu : Incident : contamination à décider selon la clé ; redevenir harmonieuse n’efface pas la peste existante. Aucun PNJ ou héros réellement contaminé par cet essai.

Source : docs/systems/penombre/rules/etats-et-conditions.md — livre p. 35,47,103

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## MAG-01 — Difficulté magique

Repère : ATELIERS DE RECETTE — hors fiction → R6 — Effets et pouvoirs → [RECETTE] ACTIF.

Précondition : ACTIF : Accord niveau 1. Relever les valeurs initiales, puis préparer conscience 4 et jetons_actifs 4. Effet principal niveau 3, mortel lointain, prérequis une action, un avantage.

Action : Préparer l’effet et choisir le D20 merveilleux.

Attendu : Difficulté 4 ; coût total 4 : effet 1, deux niveaux manquants, D20 1.

Source : docs/systems/penombre/rules/le-systeme-d-incantation-des-douze-magies.md — livre p. 29-30,35

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## MAG-02 — Difficulté magique

Repère : ATELIERS DE RECETTE — hors fiction → R6 — Effets et pouvoirs → [RECETTE] ACTIF.

Précondition : Effet principal niveau 3, proche, rituel long, deux avantages.

Action : Lire la difficulté.

Attendu : Elle reste à 3, jamais sous le niveau de l’effet.

Source : docs/systems/penombre/rules/le-systeme-d-incantation-des-douze-magies.md — livre p. 30

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## MAG-03 — Difficulté magique

Repère : ATELIERS DE RECETTE — hors fiction → R6 — Effets et pouvoirs → [RECETTE] ACTIF.

Précondition : Effet niveau 2, foule, hors champ, prérequis un tour.

Action : Composer l’effet principal.

Attendu : Difficulté 2+4+5−1 = 10 ; la distance d’Atlas ne la règle pas automatiquement.

Source : docs/systems/penombre/rules/le-systeme-d-incantation-des-douze-magies.md — livre p. 30

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## MAG-04 — Prérequis et durée

Repère : ATELIERS DE RECETTE — hors fiction → R6 — Effets et pouvoirs → [RECETTE] ACTIF.

Précondition : Magie adaptée connue ; effet facile sans jet.

Action : Mettre en scène le prérequis puis l’effet.

Attendu : Un jeton reste dû pour l’effet ; durée logique décidée par le Psycholune, pas de durée chiffrée inventée.

Source : docs/systems/penombre/rules/le-systeme-d-incantation-des-douze-magies.md — livre p. 29-30

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## POU-01 — Pouvoirs de naissance

Repère : ATELIERS DE RECETTE — hors fiction → R6 — Effets et pouvoirs → [RECETTE] ACTIF.

Précondition : Profil ACTIF reprend Succès collectif pour l’essai ; trois participants convenus.

Action : Cocher l’usage et ajouter le bonus au total collégial une seule fois.

Attendu : +3 succès au total, une utilisation entre deux repos ; aucune application automatique déduite du seul nom.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 38,67

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## POU-02 — Pouvoirs de naissance

Repère : ATELIERS DE RECETTE — hors fiction → R6 — Effets et pouvoirs → [RECETTE] ACTIF.

Précondition : Profil ACTIF, copie de référence de Conscience, pouvoir Accouchement choisi pour un objet fictif.

Action : Mettre en scène l’effet et noter son coût permanent.

Attendu : Âme accouchée sous contrôle du Psycholune ; maximum −1, ajustement manuel cohérent des restants/actifs ; aucun héros modifié.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 38,64

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## POU-03 — Pouvoirs de naissance

Repère : ATELIERS DE RECETTE — hors fiction → R6 — Effets et pouvoirs → [RECETTE] ACTIF.

Précondition : Profil ACTIF, pouvoir Lien déclaré pour l’essai.

Action : Annuler une perte fictive et noter le modificateur.

Attendu : Pas de jeton perdu ; −1 succès aux actions de Nature jusqu’au prochain repos, suivi manuel.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 38,66

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COL-01 — Réserve collégiale

Repère : ATELIERS DE RECETTE — hors fiction → R7 — La réserve de la table → [RECETTE] ACTIF.

Précondition : Avant l’essai : photographier valeur commune et réglages de la partie ; table neuve 10.

Action : Dépenser un jeton collégial sur un jet autorisé.

Attendu : Réserve −1, Conscience inchangée ; restaurer ensuite la valeur relevée, pas un départ arbitraire.

Source : docs/systems/penombre/rules/monnaie-de-table.md — livre p. 24,31

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COL-02 — Réserve collégiale

Repère : ATELIERS DE RECETTE — hors fiction → R7 — La réserve de la table → [RECETTE] ACTIF.

Précondition : Réserve de recette provisoirement mise à 0 ; mémoriser la valeur réelle précédente.

Action : Tenter une dépense collégiale.

Attendu : Dépense refusée, aucun report vers une Menace ou autre monnaie ; rétablir la valeur notée.

Source : docs/systems/penombre/rules/monnaie-de-table.md — livre p. 24

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COL-03 — Réserve collégiale

Repère : ATELIERS DE RECETTE — hors fiction → R7 — La réserve de la table → [RECETTE] ACTIF.

Précondition : DISSONANTE, actifs individuels disponibles ; réserve positive pour l’essai contrôlé.

Action : Choisir payeur collégial pour un coût positif.

Attendu : Dissonante : dépense collégiale refusée ; pas de réactivation collégiale sur son envolée.

Source : docs/systems/penombre/rules/monnaie-de-table.md — livre p. 24,103

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COL-04 — Réserve collégiale

Repère : ATELIERS DE RECETTE — hors fiction → R7 — La réserve de la table → [RECETTE] ACTIF.

Précondition : Timbres des trois héros relevés ; exclure les profils RECETTE du groupe de fiction.

Action : Calculer 10 pour tous harmonieux, 5 avec un Faux, 0 avec un Dissonant.

Attendu : Recompte manuel de la valeur, pas de recalcul automatique annoncé. Les héros ne sont pas changés pour cet essai.

Source : docs/systems/penombre/rules/monnaie-de-table.md — livre p. 24,102

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COL-05 — Actions collégiales

Repère : ATELIERS DE RECETTE — hors fiction → R7 — La réserve de la table → [RECETTE] ACTIF.

Précondition : Participants et atout commun annoncés, un payeur d’action collégiale.

Action : Payer 1, lancer chaque participant, totaliser via Succès ajoutés.

Attendu : Un seul atout pour le groupe sans achat supplémentaire ; chaque D20/relance individuel se paie séparément. Pas de duplication des totaux.

Source : docs/systems/penombre/rules/jets-opposes-aide-et-cooperation.md — livre p. 29,31

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COL-06 — Actions collégiales

Repère : ATELIERS DE RECETTE — hors fiction → R7 — La réserve de la table → [RECETTE] ACTIF.

Précondition : Action collégiale à deux participants, deux succès manquants.

Action : Choisir une prolongation et répartir les conséquences.

Attendu : Perte totale de deux jetons conscience, pas deux par participant ; réserve collégiale préservée.

Source : docs/systems/penombre/rules/jets-opposes-aide-et-cooperation.md — livre p. 33

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COM-01 — Affrontement et ordre

Repère : ATELIERS DE RECETTE — hors fiction → R8 — Deux actions et adversité → [RECETTE] ACTIF.

Précondition : Rencontre RECETTE, adversaire décrit par trois informations ; ACTIF prêt.

Action : Placer les Éminences avant l’adversaire, sans jet d’initiative ; annoncer deux actions chacune.

Attendu : Deux actions par Éminence, puis une action adverse automatique. Le classement générique ne crée pas une règle d’initiative.

Source : docs/systems/penombre/rules/initiative-et-deroulement-du-tour.md — livre p. 26,40-42

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COM-02 — Adversité et résilience

Repère : ATELIERS DE RECETTE — hors fiction → R8 — Deux actions et adversité → [RECETTE] ACTIF.

Précondition : Cible RECETTE : adversité 3, résilience 15.

Action : Résoudre une attaque à trois succès contre difficulté 3, puis reporter la conséquence.

Attendu : Résilience 15→12 ; aucun jet de dégâts ni bonus d’arme inventé. Déduction manuelle.

Source : docs/systems/penombre/rules/degats-et-types-de-degats.md — livre p. 41,44

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COM-03 — Défense et riposte

Repère : ATELIERS DE RECETTE — hors fiction → R8 — Deux actions et adversité → [RECETTE] ACTIF.

Précondition : Une action réservée ; action adverse faisant perdre 3 jetons.

Action : Se défendre contre l’adversité ; deux succès constatés.

Attendu : Deux pertes annulées, une restante à appliquer ; coût d’annuler une autre conséquence égal à l’adversité.

Source : docs/systems/penombre/rules/degats-et-types-de-degats.md — livre p. 44

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COM-04 — Défense et riposte

Repère : ATELIERS DE RECETTE — hors fiction → R8 — Deux actions et adversité → [RECETTE] ACTIF.

Précondition : Deux actions déjà utilisées par le profil RECETTE.

Action : Proposer une défense ; puis rejouer avec une action réservée et une riposte réussie.

Attendu : Pas de défense sans action ; la riposte réussie, même de justesse, ajoute 1 succès.

Source : docs/systems/penombre/rules/initiative-et-deroulement-du-tour.md — livre p. 44-45

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COM-05 — Adversaire dissonant

Repère : ATELIERS DE RECETTE — hors fiction → R8 — Deux actions et adversité → [RECETTE] ACTIF.

Précondition : Adversaire RECETTE résilience 15, un jeton de dissonance ; noter la référence.

Action : Mettre la résilience à 0 dans l’essai.

Attendu : Action de dissonance gratuite, retour à 15 et jeton 1→0 ; au prochain 0 sans jeton, adversaire vaincu. Tout ce suivi est manuel.

Source : docs/systems/penombre/rules/bestiaire-et-adversaires.md — livre p. 43

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COM-06 — Opéra harmonique

Repère : ATELIERS DE RECETTE — hors fiction → R8 — Deux actions et adversité → [RECETTE] ACTIF.

Précondition : Adversaire dissonant de nuit, résilience actuelle 6 ; deux effets Âme et Étincelle préparés.

Action : Payer au moins 3 jetons au total : collégiale 1 et deux effets 2 ; réunir les succès.

Attendu : Difficulté 6, distincte de l’adversité 3. Réussite : dissonance temporairement annulée ; aucune guérison de peste ou durée définitive.

Source : docs/systems/penombre/rules/l-opera-harmonique.md — livre p. 29,45

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## COM-07 — Poursuite et distances

Repère : ATELIERS DE RECETTE — hors fiction → R8 — Deux actions et adversité → [RECETTE] ACTIF.

Précondition : Départ, obstacle et difficulté annoncés ; plan sans échelle.

Action : Résoudre une poursuite ordinaire, éventuellement prolongée.

Attendu : Pas de jauge spéciale, de vitesse ou de modificateur métrique importé ; un échec garde une autre piste.

Source : docs/systems/penombre/rules/poursuites.md — livre p. 26-34

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## REP-01 — Repos et complications

Repère : ATELIERS DE RECETTE — hors fiction → R9 — Repos et évolution → [RECETTE] TROUBLEE.

Précondition : TROUBLEE : restants 3, actifs 0 ; complication synthétique deux cases.

Action : Mettre en scène un repos, puis saisir les récupérations convenues.

Attendu : Restants et actifs reviennent au maximum ; la complication ne disparaît pas automatiquement.

Source : docs/systems/penombre/rules/sante-et-blessures.md — livre p. 46

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## REP-02 — Repos et complications

Repère : ATELIERS DE RECETTE — hors fiction → R9 — Repos et évolution → [RECETTE] TROUBLEE.

Précondition : Complication de recette à deux cases.

Action : Le Psycholune choisit d’empêcher la récupération pour effacer une case ; puis joue une retraite.

Attendu : Une case peut être effacée selon décision ; la retraite retire seulement une complication sans case barrée.

Source : docs/systems/penombre/rules/sante-et-blessures.md — livre p. 46-47

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## REP-03 — Soutien et soin

Repère : ATELIERS DE RECETTE — hors fiction → R9 — Repos et évolution → [RECETTE] TROUBLEE.

Précondition : Un jeton perdu et une complication de recette.

Action : Appliquer un soutien puis un soin magique convenus.

Attendu : Soutien : récupérer un perdu inactif ; soin : effacer une complication, pas une peste. Coût/prérequis de magie restent dus.

Source : docs/systems/penombre/rules/sante-et-blessures.md — livre p. 34,46-47

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## REP-04 — Épuisement et choix

Repère : ATELIERS DE RECETTE — hors fiction → R9 — Repos et évolution → [RECETTE] TROUBLEE.

Précondition : Profil de recette seulement, restants 0, maximum 7.

Action : Comparer les trois choix du joueur, sans les imposer à un héros.

Attendu : Ne rien faire : retour après repos/retraite avec max −1 ; dépasser : complication 3 et trois actifs récupérés, nouvel épuisement dans la même scène mortel ; sacrifice choisi.

Source : docs/systems/penombre/rules/sante-et-blessures.md — livre p. 47

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## EVO-01 — Évolution

Repère : ATELIERS DE RECETTE — hors fiction → R9 — Repos et évolution → [RECETTE] TROUBLEE.

Précondition : Fin d’un scénario décidée par la table, pas chaque séance.

Action : Appliquer le potentiel et une amélioration justifiée avec le livre ouvert.

Attendu : +1 potentiel selon le livre ; dépense manuelle, maximum harmonique D12. Aucun gain prérempli dans l’archive.

Source : docs/systems/penombre/rules/jauges-et-ressources-individuelles.md — livre p. 102-103

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## GM-01 — Secrets et droits

Repère : ATELIERS DE RECETTE — hors fiction → R10 — Droits, secrets et reprise → [RECETTE] ACTIF.

Précondition : Marqueurs fictifs dans notes MJ de campagne, séances, actes, scènes et PNJ.

Action : Ouvrir la vue d’un joueur autorisé.

Attendu : Aucun SECRET_MJ_PEN_BELLOMBRE ou FICTIF_PEN_PIECE_PRIVEE dans la charge reçue. Contrôler aussi le rendu.

Source : docs/systems/penombre/rules/ton-registre-et-ambiance.md — livre p. 318-320 ; contrat logiciel : src/modules/remote/logic/caviardageDesJoueurs.ts (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## GM-02 — Secrets et droits

Repère : ATELIERS DE RECETTE — hors fiction → R10 — Droits, secrets et reprise → [RECETTE] ACTIF.

Précondition : Pièce de recette partageable cachée puis volontairement révélée.

Action : Publier la seule pièce autorisée.

Attendu : La pièce choisie apparaît ; les autres indices et secrets restent filtrés.

Source : docs/systems/penombre/rules/ton-registre-et-ambiance.md — livre p. 318-320 ; contrat logiciel : src/modules/remote/logic/caviardageDesJoueurs.ts (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## HUB-01 — Fiche et synchronisation

Repère : ATELIERS DE RECETTE — hors fiction → R10 — Droits, secrets et reprise → [RECETTE] ACTIF.

Précondition : Instance de recette et joueur p-1 autorisés ; pas de profil personnel utilisé.

Action : Tester sur 360, 768 et 1180 px : fiche, jet et retour du résultat au MJ.

Attendu : Texte utilisable, valeurs persistées ; aucune preuve de tablette physique déduite de l’archive seule.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 22-23 ; contrat logiciel : documentation/User Guides/54-Jeu-Penombre.md (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## HUB-02 — Secrets et droits

Repère : ATELIERS DE RECETTE — hors fiction → R10 — Droits, secrets et reprise → [RECETTE] ACTIF.

Précondition : Un joueur tente d’agir sur un personnage d’un autre joueur.

Action : Vérifier les refus de modification et les données reçues.

Attendu : Aucune écriture non autorisée ; les droits réels doivent être éprouvés en application.

Source : docs/systems/penombre/rules/ton-registre-et-ambiance.md — livre p. 320 ; contrat logiciel : src/modules/remote/logic/caviardageDesJoueurs.ts (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## PER-01 — Persistance et restauration

Repère : ATELIERS DE RECETTE — hors fiction → R10 — Droits, secrets et reprise → [RECETTE] ACTIF.

Précondition : Noter valeur d’Alix, note TEMOIN_FICTION et valeur commune avant essais.

Action : Modifier puis rétablir seulement ACTIF et la valeur commune enregistrée ; sauvegarder et rouvrir.

Attendu : Témoins de fiction conservés, états locaux rétablis ; Nexus Remplacer n’est jamais un reset d’atelier.

Source : docs/systems/penombre/rules/composition-de-la-fiche-de-personnage.md — livre p. 22-25 ; contrat logiciel : src/store/SessionService.ts, src/modules/table/useRessourcesDeTableStore.ts (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.

## MED-01 — Médias embarqués

Repère : ATELIERS DE RECETTE — hors fiction → R10 — Droits, secrets et reprise → [RECETTE] ACTIF.

Précondition : Lot importé hors ligne.

Action : Ouvrir bannière, dix schémas, pièces et cartouches depuis la campagne.

Attendu : Aucun média manquant ni chemin personnel ; schémas sans échelle et cartouches typographiques annoncés honnêtement.

Source : docs/systems/penombre/rules/ton-registre-et-ambiance.md — livre p. 324-325 ; contrat logiciel : src/modules/system/archive/NexusService.ts (le livre ne définit pas le comportement de GM-OS)

Preuve : Capture avant/après, faces réellement obtenues et valeurs après réouverture ; charge et droits pour les cas de partage.

Restauration : Rétablir seulement le profil/objet de recette et la valeur commune relevée avant essai ; jamais Nexus Remplacer comme reset partiel.
