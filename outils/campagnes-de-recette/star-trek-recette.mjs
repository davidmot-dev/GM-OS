export const ateliers=[['jets','R1 — Tâches et complications','JET'],['reserves','R2 — Impulsion et Menace','JET'],['assistance','R3 — Assistance et Détermination','JET'],['sante','R4 — Stress et blessures','CORPS'],['conflit','R5 — Alternance et attaques','CORPS'],['reputation','R6 — Réputation et progression','JET'],['lcars','R7 — Sept consoles LCARS','PONT'],['vaisseaux','R8 — Bataille spatiale','PONT'],['taches','R9 — Effort, conséquences et défis','PONT'],['portabilite','R10 — Import, HTML et secrets','JET']];
const livre=p=>`Livre de Base français, deuxième édition, pages imprimées ${p} (PDF = imprimée + 4)`;
const manuel='documentation/User Guides/54-Jeu-Star-Trek.md';
export const definitions=[];
function F(atelier,mecanique,support,source,lignes){for(const[id,precondition,action,attendu]of lignes)definitions.push({id,atelier,mecanique,support,source,precondition,action,attendu});}
F('jets','Tâches, spécialisation et complications','natif',livre('253–259')+' ; corpus resolution-des-jets.md relu',[
 ['JET-01','JET : Raison10, Science4 ; difficulté1, spécialisation non cochée.','Choisir Raison+Science ; comparer les faces de référence [10,15].','Seuil14, une réussite ; tâche réussie. Les vecteurs sont des références, pas un bouton de dés imposés.'],
 ['JET-02','Même préparation ; référence [1,20].','Compter les réussites et complications.','Deux réussites et une complication peuvent coexister ; le20 ne retire pas une réussite.'],
 ['JET-03','Spécialisation applicable cochée, Science4.','Référence [4,14].','Deux réussites sur4 et une sur14 ; critique≤4. Sans spécialisation, le4 vaut une réussite.'],
 ['JET-04','Difficulté0 et réserves relevées.','Choisir Réussie sans lancer.','Succès consigné sans Impulsion ni complication ; lancer volontairement est un autre choix qui peut produire les deux.'],
 ['JET-05','Marge de complication2 puis5.','Comparer les faces19 puis16.','19–20 puis16–20 compliquent ; difficulté inchangée.'],
 ['JET-06','Opposition : réactif3réussites, un facteur contre lui ; actif1.','Préparer l’opposition puis comparer le compte.','Difficulté2, échec actif ; une Impulsion immédiate au réactif, Menace s’il est PNJ. Égalité2 réussit pour l’actif.'],
 ['JET-07','Une complication et Menace relevée.','Repousser cette complication.','Menace+2 ; la complication rachetée n’est pas aussi jouée comme une deuxième conséquence sans décision explicite.'],
 ['JET-08','Échec d’une tâche ; MJ propose une réussite mitigée.','Accepter ou refuser la proposition puis lire les dépenses offertes.','Si accepté, succès avec une complication de plus et aucune Impulsion disponible sur ce résultat.'],
]);
F('reserves','Réserves, achats et gestes collectifs','natif ; préparation manuelle après import',livre('259–265')+' ; '+manuel,[
 ['RES-01','Première ouverture du lot : trois héros présents, trois profils de recette non joués.','Régler explicitement Impulsion0/Menace6 après import.','Les réserves vivent hors du format de cette archive. Le départ du pilote seul est Menace2 ; ne pas annoncer6 importé automatiquement.'],
 ['RES-02','Impulsion6/Menace6, achats0 puis1/2/3dés.','Lire le coût total avant chaque lancer.','Coûts cumulés1/3/6, nombre de dés3/4/5 ; pas de sixième dé propre. Les dés d’aide sont distincts.'],
 ['RES-03','Impulsion1/Menace6 ; achat de deux dés, coût3.','Lancer avec paiement automatique.','Impulsion0/Menace8 avant l’excédent du jet. Noter séparément le paiement et l’Impulsion gagnée.'],
 ['RES-04','Impulsion6/Menace6 ; achat d’un dé.','Choisir un point Dont en Menace.','Impulsion conservée, Menace+1 avant le résultat ; choix possible malgré la réserve pleine.'],
 ['RES-05','Impulsion5 ; deux réussites excédentaires.','Observer le versement et le surplus immédiat.','Réserve6 ; une réussite excédentaire reste dépensable sur la tâche selon le panneau, pas une réserve à7.'],
 ['RES-06','Impulsion3, DéterminationJET2.','Examiner Fin de scène puis Début de séance dans l’instance jetable.','Fin de scène érode à2 ; Début de séance remet Détermination1 même si elle valait2. Gestes collectifs : ne pas les utiliser comme reset local.'],
 ['RES-07','Six PJ existent dans la campagne, dont trois de recette.','Lire la confirmation de Nouveau scénario avant toute validation.','Le décompte GM-OS peut annoncer12Menace pour6PJ ; pour3héros présents le départ du livre vaut6. Annuler pendant la recette ou ajuster explicitement après décision du MJ.'],
]);
F('assistance','Assistance, vaisseau et Détermination','natif ; certains coûts/relances à suivre manuellement',livre('178, 185, 253–256, 261–263')+' ; '+manuel+' ; fiches assistance/fiche encore marquées relu:false',[
 ['AID-01','JET seuil14 ; assistant seuil12/critique3.','Référence propres[18,19], aide1.','Aucune réussite propre : aide perdue malgré ses deux réussites ; complications d’aide comptent toujours.'],
 ['AID-02','Même assistant ; référence propres[10,18], aide3.','Compter avec spécialisation de l’assistant.','Une réussite propre+deux d’aide=3. Chaque dé utilise son propre seuil.'],
 ['AID-03','Deux assistants ordinaires, réserves relevées.','Lire et payer le coût au lancer.','Premier gratuit, second1Impulsion ; aide du vaisseau séparée. Respecter les limites d’assistance du poste choisi, pas multiplier les aides par défaut.'],
 ['AID-04','VaisseauMéridienne : Détecteurs10/Science3.','Choisir l’aide du vaisseau ; référence aide3 et une réussite propre.','Seuil13, critique≤3 toujours ; deux réussites d’aide. LCARS n’est pas la fiche mécanique du vaisseau.'],
 ['AID-05','Énergie redirigée décidée ; réserve d’énergie disponible.','Activer le dé d’aide à1 puis reporter la consommation d’énergie au module.','Le dé vaut1 ; complications doublées à compter manuellement. Le choix du panneau ne garantit pas la mutation de l’énergie du module.'],
 ['DET-01','Détermination1 ; aucun idéal ou directive aligné.','Examiner Occasion parfaite et Éclair d’inspiration.','Usage refusé tant que l’alignement n’est pas établi ; aucune dépense sur le nom d’un idéal seul.'],
 ['DET-02','Détermination1 et idéal aligné avec la tâche.','Choisir Occasion parfaite avant le lancer.','Détermination0, un des dés propres vaut1 ; pas un simple dé bonus au-delà du plafond.'],
 ['DET-03','Détermination1 et idéal aligné ; résultat déjà présent.','Choisir les dés puis Éclair d’inspiration ; contrôler le nouveau résultat.','Coût1, dés choisis remplacés même moins bons. Relances des dés d’aide et complications doublées restent à vérifier/manier selon le guide.'],
]);
F('sante','Stress, épuisement, blessures et soins','natif ; interprétation de scène par MJ',livre('277–278, 290–293')+' ; corpus sante-et-blessures.md relu',[
 ['SAN-01','CORPS : Forme8, stress_max8, Stress0, Protection1.','Subir3Stress au lieu d’une conséquence.','Stress3 ; cette jauge monte avec la tension, ce ne sont pas des PV restants.'],
 ['SAN-02','CORPS : Stress7/max8 ; conséquence gravité3.','Subir le Stress puis choisir un attribut bloqué.','Stress8, débordement signalé et épuisement ; difficulté+1 et attribut bloqué. Le débordement n’invente pas une blessure automatique.'],
 ['SAN-03','CORPS Stress7, non épuisé ; Impulsion6.','Réduire le Stress par dépense puis rétablir la réserve.','Trois cases au plus pour6Impulsion ; Stress4. À épuisement, préférer repos ou aide d’autrui.'],
 ['SAN-04','CORPS Stress8.','Comparer Répit, Pause et Sommeil sur des reprises séparées.','Après Répit4 ; après Pause0 ; après Sommeil0. Ne pas cumuler les résultats de trois bases différentes.'],
 ['SAN-05','CORPS Protection1 ; blessure gravité3.','Comparer arme ordinaire et Perforante.','Gravité2 ordinaire,3Perforante ; protection ne réduit jamais la gravité sous1.'],
 ['SAN-06','CORPS sans blessure ; test nommé RECETTE.','Encaisser une blessure létale2 plutôt que l’éviter.','Blessure nommée, vaincu et mourant ; mort à fin de scène sans soins. Ne pas déclencher une fin de scène collective pour remettre l’essai à zéro.'],
 ['SAN-07','Blessure létaleRECETTE2 et patient vaincu.','Réussir les premiers secours Audace+Médecine difficulté2, puis appliquer le geste.','Plus vaincu ; blessure encore présente. Ce geste ne guérit pas la blessure.'],
 ['SAN-08','BlessureRECETTE2 non traitée.','Traiter, rouvrir sur complication puis comparer l’intervention de guérison.','Traitée : pénalités annulées ; intervention difficulté2/marge1/durée2h. Non traitée : difficulté3/marge2/durée2h.'],
 ['SAN-09','Blessure étourdissanteRECETTE et état vaincu.','Jouer le réveil puis Fin de l’étourdissement au moment approprié.','Blessure étourdissante effacée et plus vaincu si rien de létal ; ne pas guérir gratuitement une blessure létale témoin.'],
]);
F('conflit','Alternance, attaques et escalade','natif ; décisions de tour par MJ',livre('277, 286–290')+' ; '+manuel,[
 ['COM-01','Deux camps, aucun tour joué.','Commencer avec un PJ puis terminer son activation.','Alternance des camps ; pas d’initiative numérique à lancer à chaque round. Premier tour PNJ possible contre1Menace, décision du MJ.'],
 ['COM-02','CampPJ après un tour ; Impulsion2.','Garder l’initiative vers un autre allié.','Coût2 ; au plus deux activations consécutives, puis cession obligatoire.'],
 ['COM-03','CORPS au panneau, natureTâche.','Choisir attaque au corps à corps puis attaque à distance.','Audace+Sécurité difficulté1 ; Maîtrise+Sécurité difficulté2. Ajustements de situation explicites.'],
 ['COM-04','Attaque réussie, gravité2, Impulsion4.','Augmenter deux fois la gravité ; comparer Puissante.','Gravité4/coût4 normal, coût2Puissante ; pas troisième augmentation. Reporter à la cible choisie.'],
 ['COM-05','Arme sur létal puis sur paralysie ; Menace relevée.','Résoudre des tirs de recette séparés.','Létal ajoute1Menace pour escalade ; paralysie ne l’ajoute pas. Le nom de l’arme seul ne choisit pas la cible ou son état.'],
]);
F('reputation','Réputation, création et progression','natif ; bilan humain requis',livre('132, 167–172')+' ; '+manuel,[
 ['REP-01','JET Réputation3, aucune Réprimande.','Fin de mission : positives2/négatives1 ; référence[2,10].','Seuil10/critique3 : trois réussites, deux Gloire. Les influences sont décidées sur les faits joués.'],
 ['REP-02','Réputation3, positives1/négatives2, Réprimandes0.','Référence[20] au jet de Réputation.','Zéro réussite ; deux manquantes+une complication donnent3Réprimandes.'],
 ['REP-03','Réprimandes5 ; Réputation3.','Lire la marge puis comparer une face15.','Marge15–20 ; Réprimandes suivies sur la carte. Améliorer à4 coûte4Gloire, une fois par aventure.'],
 ['REP-04','Trois héros aux valeurs choisies.','Ouvrir le contrôle de création puis celui de progression.','Budgets partiels56attributs/16fonctions et bornes conformes ; talents, idéaux et parcours ne sont pas certifiés novices. Jalon et arc ont leurs plafonds distincts.'],
]);
F('lcars','LCARS : postes, demandes, rapports et effets','module réel0.5.0/données2',manuel+' ; outils/star-trek/lcars/{manifeste.json,natif.mjs,moteur.mjs}',[
 ['LCA-01','Affectations préparées ; accès fermé au départ.','Démarrer une séance, ouvrir LCARS uniquement à PONT pour l’atelier.','Préparation et accès séparés ; PONT dispose des sept consoles. Sans autorisation effective, module absent du Hub.'],
 ['LCA-02','Sept ciblesRECETTE cachées.','Le MJ révèle les cibles de recette, puis PONT propose une intervention par console.','Demandes au MJ ; aucun jet, soin, tir ou réparation automatique. Les19actions des sept postes sont couvertes par les tests natifs.'],
 ['LCA-03','DemandeScience de PONT en attente.','Le MJ répond FICTIF_ST_RAPPORT_PRIVE, partage non autorisé.','Seul demandeur reçoit sa réponse ; rapport préparé du MJ absent des vues joueurs. Aucun échange déjà joué dans le lot.'],
 ['LCA-04','Réponse privée autorisée au partage par MJ.','PONT choisit de partager ; un second personnage consulte.','Publication commune de la réponse seulement ; question privée non publiée. Retirer l’autorisation ferme le partage futur.'],
 ['LCA-05','CibleScience ; acteur sans posteScience ou ancien numéro d’affectation.','Tenter l’intervention puis une commande MJ en rôle joueur.','Refus sans mutation ; commande fondée sur l’identité de l’hôte, pas un nom fourni par le joueur.'],
 ['LCA-06','Demande en attente sur un poste.','Retirer ce seul poste à PONT.','Demande active de ce poste annulée ; autres postes conservés. Rétablir les postes de recette après essai.'],
 ['LCA-07','Commandement ouvert et un ordre de recette envoyé aux postes.','Accuser lecture une fois puis tenter une seconde fois.','Un accusé par personnage ; doublon refusé. Un ordre n’active pas l’action narrative à la place du joueur.'],
 ['LCA-08','Alerte normale, pas de diffuseur.','Essayer une alerte minutée puis Couper les effets ; retirer les accès de recette.','Compte à rebours/effets arrêtés, aucune résolution de fiction automatique. Audio, voix française et appareil physique NON EXÉCUTÉS. Ne pas importer une préparation entière comme reset.'],
]);
F('vaisseaux','Vaisseaux, Boucliers et brèches','module réel1.0.0/données1',livre('185, 226–228, 303, 306–311')+' ; '+manuel+' ; moteur operations/moteur.mjs',[
 ['SPA-01','Cible spatialeRECETTE : Envergure5, Structure10, Sécurité3.','Lire les dérivées et l’état initial.','Résistance5, Boucliers18, énergie disponible, aucune brèche ; profils originaux, pas modèles officiels certifiés.'],
 ['SPA-02','Cible18Boucliers ; attaque déjà réussie.','Appliquer dégâts23, systèmeStructure, dé de secousse1.','Après Résistance5 :18pertes, Boucliers0 ; seuilmoitié/quart/zéro traversés : secousse et deux brèches. Référence contrôlée en moteur, faces aléatoires à constater en interface.'],
 ['SPA-03','Cible déjà à0Boucliers aprèsSPA-02.','Appliquer un nouveau coup qui passe la Résistance.','Une brèche supplémentaire ; ne pas refaire les seuils comme si les Boucliers étaient pleins.'],
 ['SPA-04','Une brèche identifiée sur la cible.','Colmater puis réparer cette brèche.','Colmatage annule les pénalités ; réparation l’enlève. Aucune réparation de la Méridienne narrative pour restaurer la cible synthétique.'],
 ['SPA-05','CibleBoucliers8, énergie disponible ; Ingénierie3.','Recharger sans Impulsion, puis tenter à nouveau sans réserve d’énergie.','Boucliers+4 à12 et énergie consommée ; second rechargement refusé. Coûts d’Impulsion à reporter à la réserve commune.'],
 ['SPA-06','Vaisseau adverse ; vue joueur autorisée.','Comparer aux données du MJ et tenter une commande attaque en rôle joueur.','Adversaire vu en pourcentage et nombre de brèches, sans systèmes complets ni journal MJ ; commande refusée.'],
 ['SPA-07','Noyau en danger : scénario synthétique isolé en moteur.','Comparer brèches critiques et Moteurs détruits, puis test de noyau.','Dégâts critiques et Moteurs détruits requis ; dé>Ingénierie explose à fin de round. Stabilisation/éjection sont des tâches à jouer, pas un bouton d’attaque.'],
]);
F('taches','Tâches étendues, conséquences et défis','module réel ; dépenses de table explicites',livre('268–273, 329–333')+' ; '+manuel+' ; fiches correspondantes relu:false, contrôle moteur distinct',[
 ['ETA-01','EffortRECETTE : jauge8/coches0/obstacle1.','Après réussite confirmée, Fonction4/effort0/complication0.','Impact3, coches3. Le bouton ne lance pas la tâche lui-même et ne garantit pas son succès.'],
 ['ETA-02','Reprise neuve de même tâche ; Fonction1/obstacle5.','Comparer sans complication puis une complication.','Base après obstacle minimum1 ; avec une complication impact0. Ne pas appliquer le minimum après les complications.'],
 ['ETA-03','EffortRECETTE/coches3 ; Fonction4/obstacle1.','Ajouter un impact3 et lire les avancées.','Coches6 ; paliers4et6 atteints. Les changements de fiction/difficulté restent à arbitrer.'],
 ['ETA-04','AchoppementRECETTE : impact2/jauge8/coches0.','Menace demandée3 puis tentative4 ; payer explicitement ce qui est décidé.','Impact5 au premier essai ; bonus Menace limité3. Le module ne prélève pas la réserve globale automatiquement.'],
 ['ETA-05','DéfiRECETTE : trois tâches clés,6intervalles.','Cocher une tâche, consommer2 puis1avec2Impulsion effectivement payée.','Restants3 ; tâches et intervalles sont des commandes distinctes. Cocher toutes les tâches résout le défi, pas la jauge seule.'],
 ['ETA-06','Une tâcheRECETTE déjà entamée.','Préparer une nouvelle tâche synthétique avec le formulaire si l’essai doit repartir de0.','Pas de bouton générique de remise à zéro des coches promis. Relever le nouvelID et conserver les tâches narratives ; Reinitialiser effacerait tout le module.'],
]);
F('portabilite','Import, persistance, fiche et confidentialité','natif à éprouver en interface',manuel+' ; contrat Nexus et protocole des modules courants',[
 ['GM-01','Instance jetable autorisée avec campagne/PJ/avatars fictifs témoins.','Importer le pilote si nécessaire, puis l’unique.gmos en Tel quel.','Une campagne ajoutée et témoins conservés ; modules privés importés avec leurs versions, effets et accès fermés. Réserves à préparer séparément.'],
 ['GM-02','JET Détermination1 ; TEMOIN_FICTION et Présence11d’Élia conservés.','Passer Détermination0 puis1, sauvegarder/recharger dans l’instance jetable.','Seulement le champ d’essai revient ; histoire et témoins inchangés. Preuve mémoire distincte du rechargement Electron.'],
 ['GM-03','Fiche HTML Star Trek courante.','Écrire une spécialisation et vérifier aller-retour sans écraser le suivi des blessures.','Champs reliés mis à jour ; suivi interne réservé conservé par fusion. Aucune importation du JSON interne par formulaire.'],
 ['GM-04','Hub360/768/1180px et trois rôles autorisés.','Ouvrir les modules, lancer un jet reçu au MJ et retirer un accès.','Consoles adaptées, commandes accessibles et retrait effectif. Réseau et appareils physiques restent NON EXÉCUTÉS dans le lot préparé.'],
 ['GM-05','MarqueursSECRET_MJ_ST_NACRE et FICTIF_ST_PIECE_PRIVEE, rapports préparés LCARS privés.','Examiner les charges réellement reçues puis publier seulement une pièce de recette.','Secrets de campagne/séance/Trame, indice caché, rapport préparé et données adverses détaillées absents. Contrôles purs séparés du transport réel.'],
]);
