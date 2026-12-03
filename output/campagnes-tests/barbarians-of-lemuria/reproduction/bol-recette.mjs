export const ateliers=[['jets','R1 — Carrières et dés','JET'],['heroisme','R2 — Héroïsme et critiques','JET'],['combat','R3 — Réaction, attaque et dégâts','CORPS'],['sante','R4 — Vitalité et secours','CORPS'],['sorcellerie','R5 — Sorcellerie','ARTS'],['foi-alchimie','R6 — Foi et alchimie','ARTS'],['progression','R7 — Progression et expédition','JET'],['portabilite','R8 — Import, HTML et secrets','JET']];
const source=(fiche,pages)=>`Livre français Mythic, pages imprimées ${pages} (PDF = imprimée + 2) ; docs/systems/barbarian/rules/${fiche}.md`;
const J=source('resolution-des-jets','8, 10, 56–59'),H=source('degres-de-reussite-et-critiques','56–60'),C=source('initiative-et-deroulement-du-tour','60–64'),D=source('degats-et-types-de-degats','49–53, 62–63'),S=source('sante-et-blessures','65–66'),M=source('conditions-d-incantation-de-la-sorcellerie','148–154'),F=source('jauges-et-ressources-individuelles','139, 146'),P=source('composition-de-la-fiche-de-personnage','24, 161–165'),V=source('distances-et-portees','57, 61, 74–75'),G='Contrat Nexus courant et fonctions natives ; documentation/User Guides/54-Jeu-Barbarians-of-Lemuria.md ; correspondance HTML systems/barbarian/fiche/correspondance.json';
export const definitions=[];
function famille(atelier,mecanique,support,src,lignes){for(const [id,precondition,action,attendu,initiales={}]of lignes)definitions.push({id,atelier,mecanique,support,source:src,precondition,action,attendu,initiales});}
famille('jets','Action, carrière, difficulté et bonus/malus','natif',J,[
 ['JET-01','JET : Vigueur 3, Barbare 2 ; réglages neutres.','Choisir Vigueur et Barbare ; lancer. Vecteur de référence [2,1].','Somme des composantes5 ; le vecteur vaut8 et échoue. En interface consigner les faces réelles.'],
 ['JET-02','Même préparation.','Comparer les vecteurs [2,2] et [2,1].','9 réussit,8 échoue ; les dés ne sont pas comptés comme des réussites individuelles.'],
 ['JET-03','JET : Vigueur 3 ; seconde composante vide.','Régler Ardue−1 ; vecteur [4,6].','Total12 ; réussite. Aucune carrière obligatoire sur chaque action.'],
 ['JET-04','JET : Vigueur 3 ; un dé de bonus.','Vecteur [1,2,5].','Garder2et 5 ; naturel7, total10. Le dé1 est écarté.'],
 ['JET-05','JET : Vigueur 3 ; un dé de malus.','Vecteur [1,2,5].','Garder1et2 ; naturel3, total6 et échec.'],
 ['JET-06','Réglages : bonus2, malus1.','Observer la composition puis lancer.','Solde+1 : trois dés, deux meilleurs. Bonus1/malus1 donne deux dés sans sélection extrême.'],
 ['JET-07','Réglages : bonus0, malus2.','Observer et comparer le vecteur [6,4,1,2].','Quatre dés, garder1et2 ; ne pas garder trois dés.'],
 ['JET-08','JET : noter Agilité 1 avant essai.','Saisir temporairement Agilité−1, sélectionner cette composante puis restaurer1.','−1 entre dans la somme ; aucune baisse automatique de rang ou nouveau champ créé.',{agilite:-1}],
]);
famille('heroisme','Héroïsme, doubles et choix après jet','natif ; effets narratifs manuels',H,[
 ['HER-01','JET : Héroïsme 5, somme de modificateurs0.','Référence [6,6].','Succès héroïque naturel ; aucune dépense pour le double6.'],
 ['HER-02','JET : total de modificateurs−3 (seule une réussite automatique suffit).','Référence [6,6].','Réussite simple, pas succès héroïque ni conversion légendaire.'],
 ['HER-03','JET : Héroïsme 5 ; une réussite simple réellement obtenue.','Choisir Succès héroïque.','Héroïsme 4, résultat héroïque ; pas de conversion supplémentaire en légendaire.'],
 ['HER-04','JET : Héroïsme 1 ; succès héroïque naturel sur double6.','Choisir Succès légendaire.','Héroïsme 0 ; résultat légendaire.'],
 ['HER-05','JET : Héroïsme 0 ; résultat de jet présent.','Examiner les gestes payants et tenter la Faveur divine si proposée.','Dépense refusée ou commande désactivée ; aucun solde négatif, aucune relance gratuite.',{points_heroisme:0}],
 ['HER-06','JET : Héroïsme 5 ; dés de bonus1.','Utiliser Faveur divine après le lancer.','Héroïsme 4 ; tous les trois dés sont relancés, second résultat gardé même moins bon.'],
 ['HER-07','JET : bonus0 ; référence [1,1] malgré des modificateurs positifs.','Choisir ou refuser Échec critique.','Double1 échoue toujours ; aggravation volontaire. Le point éventuel vient du geste accordé par le MJ, pas de tout échec.'],
 ['HER-08','JET : Héroïsme 5 et double1 ; MJ accorde le point.','Choisir Échec critique et consigner la complication pour le round et le suivant.','Réserve6 possible ; ne pas plafonner à5. Vérifier la commande du panneau et noter si le point doit être corrigé par le MJ.'],
]);
famille('combat','Réaction et attaque','natif ; placement Combat-OS à ajuster',C,[
 ['COM-01','CORPS : Esprit 1, Initiative 1 ; ennemi Initiative 2.','Cocher Jet de réaction, choisir Esprit et Initiative, opposition2.','Modificateur0 ; total9 agit avant les PNJ ;8 après rivaux/coriaces et avant piétaille. Pas de jet PNJ de réaction.'],
 ['COM-02','Même réaction, résultat double6 puis conversion légendaire si payé.','Lire l’ordre affiché et placer les participants.','Héroïque prive coriaces/piétaille du round1 ; légendaire ajoute+1 attaque au combat. Combat-OS calcule seulement Esprit+Initiative ; ajustement MJ requis.'],
 ['COM-03','Même réaction ; double1 puis Échec critique choisi.','Lire l’ordre et jouer deux rounds fictifs.','Dernier, interdit de jouer au premier round et sans bonus de bouclier au premier round ; ne pas confondre tout double1 non aggravé avec ce choix.'],
 ['COM-04','CORPS : Agilité 1, Mêlée2 ; cible Défense 1.','Décocher réaction ; choisir Agilité, Mêlée et opposition1. Référence [3,4].','Modificateur2, total9 ; aucun ajout de carrière au jet d’attaque.'],
 ['COM-05','CORPS contre trois piétailles de recette.','MJ règle un seul jet de horde avec autre+3 et dégâts d6M si touche.','Une attaque commune, bonus+3 ; taille de horde limitée par place/armes. Ce réglage est manuel, pas créé en déplaçant les PNJ.'],
]);
famille('combat','Dégâts, armure, catégories de PNJ','manuel',D+' ; '+source('bestiaire-et-adversaires','108–109, 124, 132–135'),[
 ['DEG-01','CORPS : Vigueur 2, épée d6+2, protection cible1.','Référence de dégâts : d6=4.','Dégâts6, protection1, perte5 ; reporter manuellement à la cible. Ne pas appliquer une valeur fixe Symbaroum.'],
 ['DEG-02','Comparer armes légèred6M et lourde d6B.','Référence de dégâts [2,5], Vigueur 2.','Légère4 en mêlée, lourde7 ; à distance la moitié inférieure de Vigueur remplace la Vigueur entière.'],
 ['DEG-03','Armure légère ; protection dé ou fixe annoncée avant essai.','Dé de protection1 puis6, ou convention fixe1.','Protection0 puis3 ; pas de dégâts négatifs. Une seule convention de protection pour ce coup.'],
 ['DEG-04','Succès héroïque confirmé ; options à la table.','Choisir Coup dévastateur, Désarmement ou autre effet du livre.','Effet explicitement résolu puis reporté ; ni dégâts+6 ni action supplémentaire automatiques promis.'],
 ['BES-01','Bestiaire du pilote courant, ursavus p.124 ; hors rencontre préparée.','Ajouter une créature depuis le bestiaire au combat et relever sa Vitalité.','Vitalité 10 attendue du profil. Avertissement natif BOL-A01 connu : colonnes non raccordées à la santé, invocation à vérifier et corriger explicitement par le MJ. Les PNJ préparés du lot ont déjà leur santé initialisée.'],
 ['DEG-05','Ursavus de la rampe : attaque +2 complète, dégâts d6, protection 0.','Comparer fiche descriptive et jet d’attaque du MJ.','Utiliser+2 seul, sans rajouter Agilité 1 ; dégâts d6 sans Vigueur. Les PNJ humains suivent leur catégorie distincte.'],
]);
famille('sante','Vitalité, Héroïsme hors jet, repos et secours','manuel ; valeurs éditables',S,[
 ['SAN-01','CORPS : Vitalité 12/max 12.','Saisir0 puis jouer le round suivant fictif.','Hors de combat ; inconscience ou dépense1 Héroïsme pour retour à moitié du maximum selon le livre. Aucun minuteur automatique.'],
 ['SAN-02','CORPS : Vitalité−1, Héroïsme 5.','Noter un round mourant sans secours puis rétablir.','Vitalité−2 après report manuel ; les valeurs négatives restent possibles.',{vitalite:-1}],
 ['SAN-03','CORPS : Vitalité−5 puis−6.','Comparer les états ; proposer Défier la mort si1 Héroïsme disponible.','−5 mourant,−6 mort sans intervention ; Défier la mort se résout à la table. La simple saisie ne dépense pas l’Héroïsme.'],
 ['SAN-04','CORPS : Vitalité−2, Héroïsme 1.','Déclarer Défier la mort, dépenser1 puis saisir Vitalité0.','Vitalité0/Héroïsme 0 ; pas de second achat gratuit. Restaurer les deux seuls champs.',{vitalite:-2,points_heroisme:1}],
 ['SAN-05','CORPS : max 12, actuel5 ; aucun dégât à mains nues séparé.','Jouer10à 15 min de repos puis reporter la moitié supérieure des7points perdus.','Vitalité9 ; pas12. Changement de scène seul sans effet.',{vitalite:5}],
 ['SAN-06','CORPS : dégâts à mains nues faisant passer sous0 ; cas distinct du coup d’arme.','Arbitrer l’inconscience puis le retour suivant la source.','Évanouissement15 min, pas mourant par cette seule bagarre ; moteur générique de PV insuffisant pour distinguer ce cas.'],
 ['SAN-07','CORPS : Vitalité−2 ; soigneur Esprit et Médecin choisis.','Préparer le secours avec deux niveaux de difficulté au-dessus de Moyenne.','Difficile−2 ; si stabilisation, noter le geste. Aucune table de blessure localisée inventée.'],
 ['SAN-08','CORPS : Vitalité5, Héroïsme 1.','Juste une égratignure : annoncer le round sacrifié, référence d6=4.','Héroïsme 0/Vitalité9 ; report manuel et action suivante sacrifiée. Parade in extremis exige aussi sacrifice de l’arme/bouclier et1 point.'],
]);
famille('sorcellerie','Cercles, conditions, coût et récupération','manuel ; jet Esprit+Sorcier natif',M,[
 ['SOR-01','ARTS : Sorcier2, Esprit3, Pouvoir 12, aucune armure.','Convenir d’un effet original de1er cercle, difficulté0, au moins une condition valide.','Coût de base5 ; première condition autorise le sort, ne réduit pas le coût. Jet somme5. Nom de sort sans effet automatique.'],
 ['SOR-02','ARTS :1er cercle avec quatre conditions valides au total.','Calculer le coût avant de lancer.','5−3=2, minimum2 ; cinquième condition ne réduit pas sous2.'],
 ['SOR-03','ARTS : Pouvoir 1, coût convenu2.','Tenter de payer et annoncer le sort.','Refus par le MJ et aucun effet ; le panneau ne garantit pas un verrou de dépense magique. Ne pas marquer natif le refus.',{points_pouvoir:1}],
 ['SOR-04','ARTS :1er cercle, une condition, armure légère choisie temporairement.','Calculer le coût puis remettre absence d’armure.','5+1=6 ; surcoût d’armure manuel.'],
 ['SOR-05','Dépense répartie : charme2, premier cercle5 ; noter séparément les catégories.','Arriver au prochain midi/minuit et tenir un relevé manuel.','Charmes récupérés selon leur rythme ; premier cercle4 par jour ; deuxième/troisième4 par mois lunaire. La réserve unique ne suit pas les dettes par cercle.'],
 ['SOR-06','Troisième cercle : effet et limites examinés livre ouvert, sans le lancer dans la fiction.','Lire coût15/min11 et coût permanent avant accord.','Perte définitive1Pouvoir ou1Attribut par lancement ; la sorcellerie ne soigne pas les vivants. Aucun pouvoir requis pour finir l’histoire.'],
]);
famille('foi-alchimie','Foi et alchimie','manuel ; dés réglables natifs',F,[
 ['ART-01','ARTS : Prêtre 1, Foi 0.','Consacrer1heure de dévotion puis reporter Foi 1.','Maximum rang1 ; une deuxième heure ne donne pas2points. Aucun minuteur.'],
 ['ART-02','ARTS : Foi 1, cible visible consentie à un bonus.','Dépenser1Foi et ajouter1dé de bonus au jet désigné.','Foi 0, bonus1 ; la faveur n’exige pas de jet du prêtre. Ne pas confondre avec Faveur divine à coût d’Héroïsme.'],
 ['ART-03','ARTS : Foi 0.','Proposer un autre dé de foi sans temps de dévotion.','Refus manuel, aucune réserve négative ; le réglage libre de bonus n’est pas une permission de règle.'],
 ['ART-04','ARTS : Alchimiste 1 ; fin d’aventure, Création 0.','Recevoir1 point et l’investir aussitôt dans un projet courant de coût1.','Création non thésaurisée ; projet décrit et progression notée, pas un objet fabriqué automatiquement.'],
 ['ART-05','Projet rare de coût2 ; Alchimiste 1 sur deux interaventures.','Tenir le projet et ses points investis dans les notes.','Investissement dans le projet distinct d’une réserve disponible ; pas d’accumulation libre de points entre aventures,5 au plus investis à la fois.'],
]);
famille('progression','Progression, richesse, portées et poursuites','manuel ; sélection et modificateurs natifs',P+' ; '+V,[
 ['PRO-01','JET : Expérience 0 ; aventure non encore jouée.','Ouvrir le bilan et choisir une attribution uniquement quand décidée.','Aucun gain avant les faits joués. Nouvelle carrière rang 0 coûte1 XP ; saisir le nom dans la cinquième ligne et le rang 0 après décision.'],
 ['PRO-02','JET : carriere5_nom vide, carriere5=0 ; après essaiPRO-01.','Écrire Chasseur/rang 0 puis rétablir la ligne vide sans toucher Barbare 2.','Carrière nommée sélectionnable avec rang 0 ; pas perte des quatre autres carrières.'],
 ['PRO-03','Tir à portée Longue ; opposition Défense 1.','Choisir difficulté−2 correspondant à Longue ; ne pas additionner deux fois la portée.','Somme retirée3 ; le plan schématique ne calcule pas les mètres automatiquement.'],
 ['PRO-04','Poursuite terrestre : JET Agilité 1 et Barbare 2, terrain pertinent convenu.','Résoudre un jet d’action à difficulté annoncée.','Somme3 ; aucune jauge à réussites cumulées ni formule navale inventée. En mer, utiliser les manœuvres du livre manuellement.'],
 ['PRO-05','Butin original non encore obtenu.','Obtenir une richesse puis convenir de sa dépense entre aventures.','Suivi narratif et XP au bilan ; aucun système de thalers, d’échange ou d’encombrement en cases importé.'],
]);
famille('portabilite','Portabilité, HTML et droits','natif à éprouver en interface',G,[
 ['GM-01','Instance jetable autorisée, une campagne témoin et avatars fictifs déjà présents.','Vérifier le pilote puis importer l’unique.gmos en Tel quel.','Une seule campagne ajoutée, trois joueurs reconnus, nouveaux héros et profils de recette ; anciens PJ/avatars/campagne conservés.'],
 ['GM-02','JET : Héroïsme 5 ; noteTEMOIN_FICTION et Vigueur 3 de Kharos conservées.','Passer Héroïsme 4, restaurer5, sauvegarder puis recharger en instance jetable.','Seul le champ d’essai change puis revient ; témoins inchangés. Le contrôle mémoire livré ne prouve pas le rechargement Electron.'],
 ['GM-03','JET et fiche HTML Barbarian courante.','Ouvrir Fiche du jeu, écrire une carrière/rang, synchroniser puis revenir ; restaurer les seuls champs.','44 champs reliés sur45 clés HTML (portrait non relié) ; portrait propre à la fiche, concept/maxVitalité/Création non imprimés. Dernière écriture gagne ; maximum préservé.'],
 ['GM-04','Hub sur 360, 768, 1180 px, joueurs autorisés et contrôles fictifs.','Ouvrir fiche/jet, lancer et constater la réception MJ ; tenter accès refusé à un autre profil.','Contrôles accessibles et réception exacte, droits observés. Aucun résultat physique ou réseau revendiqué par le lot préparé.'],
 ['GM-05','MarqueurSECRET_MJ_BOL_SOLEIL et indice privé FICTIF_BOL_PIECE_PRIVEE.','Examiner la charge joueur réelle après connexion ; révéler uniquement la pièce publique de recette.','Secrets de séance/trame/campagne et indice privé absents ; public seul visible après geste. Le caviardage pur ne suffit pas à certifier le transport.'],
]);
