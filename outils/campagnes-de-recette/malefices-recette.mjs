const livre=(pages,fiche)=>`Livre de base Maléfices, p. ${pages} (PDF = imprimée + 1) ; docs/systems/malefices/rules/${fiche}.md`;
const code=p=>`GM-OS 6.5.0, ${p}`;
export const ateliers=[
 ['fiches','R1 — Fiche PJ et fiche du meneur','CALIBRE'],
 ['jets','R2 — Action, lames et Destin','CALIBRE'],
 ['sante','R3 — Constitution, soins et initiative','BLESSE'],
 ['combat','R4 — Défense, contact et portées','BLESSE'],
 ['confrontation','R5 — Confrontation et équilibre mental','OCCULTE'],
 ['art','R6 — Le Grand Art et ses suites','OCCULTE'],
 ['narration','R7 — Narration partagée et limites','CALIBRE'],
 ['medias','R8 — Atlas, indices et médias','CALIBRE'],
 ['droits','R9 — Secrets et tablettes','OCCULTE'],
 ['archives','R10 — Catalogue, import et restauration locale','CALIBRE'],
];
export const profils={
 CALIBRE:{constitution_score:15,constitution_depart:15,aptitudes_physiques:14,habilete:13,perception:12,culture_generale:12,spiritualite:12,rationalite:10,points_destin:1,lame_destin_1:'L’Archiviste ↑',lame_destin_2:'Ève ↓',lame_destin_3:'Le Savetier ↑',lame_destin_4:'Le Médium ↓',lame_destin_5:'',lame_secrete:'Le Grand Livre',fluide:5,modificateur_magie_blanche:0,modificateur_magie_noire:0},
 BLESSE:{constitution_score:6,constitution_depart:15,aptitudes_physiques:14,habilete:13,perception:12,culture_generale:12,spiritualite:11,rationalite:11,points_destin:0,lame_destin_1:'La Mort ↓',lame_destin_2:'Hippocrate ↑',lame_destin_3:'Adam ↑',lame_destin_4:'Le Moine ↓',lame_destin_5:'',lame_secrete:'Le Juge',fluide:5,modificateur_magie_blanche:0,modificateur_magie_noire:0},
 OCCULTE:{constitution_score:15,constitution_depart:15,aptitudes_physiques:10,habilete:12,perception:13,culture_generale:15,spiritualite:12,rationalite:10,points_destin:1,lame_destin_1:'L’Archange ↑',lame_destin_2:'Le Vicaire ↑',lame_destin_3:'La Chance ↓',lame_destin_4:'La Mort ↓',lame_destin_5:'',lame_secrete:'Le Grand Livre',fluide:6,modificateur_magie_blanche:2,modificateur_magie_noire:-1},
};
export const definitions=[];
function groupe(atelier,mecanique,source,support,lignes){
 for(const[id,precondition,action,attendu]of lignes)definitions.push({id,atelier,mecanique,source,support,precondition,action,attendu});
}
groupe('fiches','Fiche, clés et liaison HTML',code('docs/systems/malefices/fiche/correspondance.json ; src/modules/fiches/correspondanceDeFiche.ts'),'natif',[
 ['FIC-01','Profil CALIBRE neuf.','Ouvrir les sections de sa fiche et la fiche HTML PJ.','État civil, Constitution, quatre capacités, Spiritualité/Rationalité, cinq lames et biographie sont présents ; aucune ancienne case de date ou d’orientation séparée.'],
 ['FIC-02','CALIBRE : Nom [RECETTE] CALIBRE, prénom vide.','Saisir prénom Essai depuis la fiche HTML, revenir à la fiche GM-OS puis rouvrir.','Le prénom revient dans prenom ; nom et autres clés sont conservés. Restaurer ensuite le seul prénom.'],
 ['FIC-03','CALIBRE : Aptitudes physiques de base 14.','Ouvrir la fiche HTML et comparer la ligne des vingt valeurs.','Sous Constitution 9 à 20, 14 ; sous 8, 13 ; sous 1, 6. Le retour ne remplace pas la base par une valeur blessée.'],
 ['FIC-04','CALIBRE : lames inchangées.','Écrire Le Savetier ↓ dans sa troisième lame, sauvegarder côté GM-OS puis ouvrir la fiche HTML.','Le texte et l’orientation sont dans la même case ; les autres lames ne changent pas.'],
 ['FIC-05','CALIBRE : playerNotes contient TEMOIN_PJ_PRINCIPAL seulement sur Émile, pas sur le profil d’essai.','Écrire NOTE_RECETTE dans Notes de la page 3 du modèle PJ puis rouvrir.','La note modifie les notes du joueur de CALIBRE, pas la section secrète notes ni le témoin d’Émile.'],
 ['FIC-06','Modèle de suivi du meneur disponible dans le moteur.','Ouvrir le suivi des trois personnages et remplir deux noms différents.','Trois blocs indépendants ; pas de correspondance automatique annoncée avec les PJ. Aucun secret ajouté au modèle joueur.'],
]);
groupe('jets','Jet d’action et degrés',livre('222-224','resolution-des-jets'),'natif',[
 ['JET-01','CALIBRE, Perception 12, biographie 0, circonstances 0.','Lancer ; noter la face réelle et comparer à la grille.','Seuil 12, particulière jusqu’à 4 ; 1 critique, 2-4 particulière, 5-12 réussite, 13-19 échec, 20 échec critique. Ne pas exiger une face particulière du tirage humain.'],
 ['JET-02','CALIBRE : Culture générale 12.','Régler biographie −3 et circonstances 0.','Seuil affiché 9, particulière jusqu’à 3 ; le bonus biographique n’est pas appliqué deux fois.'],
 ['JET-03','CALIBRE : Culture générale 12.','Régler biographie +3 et circonstances +3.','Seuil 18, particulière jusqu’à 6 ; les deux réglages sont bornés chacun de −3 à +3.'],
 ['JET-04','CALIBRE : régler provisoirement Perception 5, aucun ajustement.','Lancer puis lire le seuil particulier annoncé.','Pas de réussite particulière sous un seuil de 6 ; le 1 reste critique. Remettre Perception 12.'],
]);
groupe('jets','Lames de la Chance et de la Mort',livre('136, 224','degres-de-reussite-et-critiques'),'natif',[
 ['LAM-01','CALIBRE : remplacer lame 1 par La Chance ↑.','Observer le réglage de la Chance puis un résultat de 20, s’il apparaît.','Chance reconnue ; un 20 devient échec normal. Contrôle déterministe de cette branche dans les essais automatiques.'],
 ['LAM-02','CALIBRE : remplacer lame 1 par XIII. La Mort — peur du noir.','Observer Mort puis un résultat de 1, s’il apparaît.','Mort reconnue en tête de case ; un 1 devient réussite particulière en action simple.'],
 ['LAM-03','CALIBRE : La Chance en lame 1, La Mort en lame 2.','Comparer les cases et les résultats extrêmes.','Les deux effets s’annulent : 1 critique et 20 échec critique ; aucune double modification.'],
 ['LAM-04','CALIBRE : lame 1 La Lune — hantée par la mort, autres lames sans Chance/Mort.','Ouvrir le panneau de préparation.','La mention narrative « mort » ne coche pas la Mort. Restaurer les quatre lames de référence.'],
]);
groupe('jets','Points de Destin et relance',livre('134, 224','jauges-et-ressources-individuelles'),'natif',[
 ['DES-01','CALIBRE : Destin 1 ; effectuer un jet et noter sa valeur.','Cliquer une fois Relancer — 1 point de Destin, puis essayer une seconde fois.','Une relance, Destin 0 ; le même jet ne peut plus être relancé. Relever les deux faces réellement obtenues.'],
 ['DES-02','CALIBRE : Destin 0.','Faire un nouveau jet puis chercher la relance.','Aucune dépense sous zéro ; relance indisponible faute de point. Remettre seulement Destin 1.'],
]);
groupe('sante','Constitution et récupération',livre('228-230','sante-et-blessures'),'natif et manuel',[
 ['SAN-01','BLESSE : Constitution 6/15, Aptitudes 14.','Ouvrir la fiche et composer Aptitudes physiques.','Santé 6/15 ; Aptitudes effectives 11, malus 3 montré. La base reste 14.'],
 ['SAN-02','BLESSE : noter 6/15 puis placer Constitution à 8, puis 9.','Comparer les Aptitudes effectives aux deux seuils.','À 8 : 13 ; à 9 : 14. Restaurer Constitution 6, sans modifier la base.'],
 ['SAN-03','BLESSE : placer provisoirement Constitution 1.','Composer Aptitudes physiques, puis régler sa base à 4.','14 devient 6 ; base 4 devient 0, jamais un nombre négatif. Remettre base 14 et Constitution 6.'],
 ['SAN-04','BLESSE seulement, hors fiction.','Passer la Constitution à 0 puis −1.','La règle est coma à 0, mort à −1 ; constater séparément affichage/suivi et arbitrage du meneur. Ne pas inventer une stabilisation automatique. Restaurer 6/15.'],
 ['SAN-05','BLESSE : Constitution 14/15.','Tenter de soigner de 3 points par la santé du combat.','La santé ne dépasse pas le départ 15 ; comparer la case de fiche et le combat. Restaurer 6/15.'],
 ['SAN-06','BLESSE : simuler une perte par mains nues, puis une blessure d’arme.','Faire avancer la fiction de repos, sans activer de guérison automatique.','Récupération arbitrée : 1 par 30 minutes après mains nues, 1 par jour avec soins ordinaires après arme ; aucun soin global ou instantané inventé.'],
]);
groupe('sante','Initiative et départage',livre('225, 230','initiative-et-deroulement-du-tour'),'natif',[
 ['INI-01','BLESSE 6/15, Aptitudes 14, Habileté 13.','Ajouter à une rencontre d’atelier, puis lancer l’initiative.','Moyenne des Aptitudes effectives 11 et de l’Habileté 13 : 12 ; pas une addition donnant 24.'],
 ['INI-02','Deux combattants d’atelier aux mêmes scores ; relever l’ordre avant.','Lancer l’initiative et observer le départage.','Égalité départagée par un d20 ; une égalité du d20 est relancée. Le cahier ne prédit pas l’ordre aléatoire.'],
]);
groupe('combat','Défense et attaque',livre('225-227','resolution-des-jets'),'natif avec report manuel',[
 ['COM-01','BLESSE 6/15, Aptitudes 14, Habileté 13 ; biographie 0.','Choisir Attaque au contact, défense adverse aucune.','Seuil de contact 12, moyenne arrondie des Aptitudes effectives 11 et de l’Habileté 13, quelle que soit la capacité cochée auparavant.'],
 ['COM-02','BLESSE : Habileté 13 ; attaquant Habileté 14.','Choisir Défense et Habileté adverse 14.','Modificateur −2, seuil 11 ; pas de réussite particulière en défense.'],
 ['COM-03','Même défense ; noter le résultat réellement obtenu.','Lire le report de défense puis le choisir explicitement sur l’attaque adverse.','Réussie −3, critique −6, échec critique +3, échec 0. Aucun report silencieux attribué au déplacement de scène.'],
 ['COM-04','BLESSE : attaque au contact 12, biographie +1.','Choisir Défense adverse réussie.','Seuil 10 : 12 +1 −3. Une défense critique donnerait 7 ; un échec critique donnerait 16.'],
]);
groupe('combat','Portées et dommages',livre('227-228','distances-et-portees'),'natif et manuel',[
 ['POR-01','Pistolet calibre moyen du catalogue ; Habileté 13.','Préparer un tir à 4 m, 20 m puis 40 m et régler la portée correspondante.','Courte +1, moyenne 0, longue −1 : seuils 14, 13, 12. Les distances Map-OS génériques sont celles du pistolet.'],
 ['POR-02','Fusil de chasse du catalogue.','Comparer ses colonnes de portée aux seuils génériques de la carte.','Fusil : 0-30, 31-120, 121+ m ; ne pas appliquer automatiquement les distances du pistolet. Ajuster le modificateur selon l’arme.'],
 ['DOM-01','Cible d’atelier Constitution 15 ; pistolet calibre moyen.','Lire le degré d’attaque réel, choisir les dommages correspondants et les reporter.','Normale 4, particulière 6, critique mort ; pas de dégâts aléatoires inventés. Le choix/report de conséquence reste au meneur.'],
 ['DOM-02','Cible d’atelier seulement ; attaque à mains nues.','Lire le tableau et reporter une normale, puis remettre la cible en état.','Normale 2, particulière 4, critique 5 + KO. Santé et KO sont deux suivis, pas un dégât de 5d6.'],
]);
groupe('confrontation','Confrontation au surnaturel',livre('237-239','inventaire-des-mecaniques'),'natif MJ',[
 ['CNF-01','OCCULTE : Spiritualité 12 ; degré 2, ajustement 0.','Choisir La Lune Noire XVIII à l’endroit.','Valeur 18, seuil 10, échec, variation −2. Appliquer une fois donne Spiritualité 10 ; pas de gain de Fluide car cette lame n’est pas au Destin.'],
 ['CNF-02','OCCULTE remis à Spiritualité 12 ; degré 1.','Choisir Le Grand Livre XX à l’envers.','Valeur 3, seuil 11 ; réussite, +1 Spiritualité ; Grand Livre en lame secrète ajoute +1 Fluide. Après application : Spiritualité 13 et Fluide 7.'],
 ['CNF-03','OCCULTE de référence.','Choisir l’Alchimiste XIX à l’envers, degré 2, Spiritualité.','Valeur 4, seuil 10, réussite, variation +1 ; pas d’effet majeur ni gain secret pour cet arcane mineur.'],
 ['CNF-04','OCCULTE, Spiritualité 12, degré 2.','Choisir L’Artiste I à l’endroit.','Valeur 1, critique selon la décision de David du 09/12/2026 ; gain 2, Spiritualité 14 après application. Cette convention est distinguée de la règle imprimée.'],
 ['CNF-05','OCCULTE, Rationalité 10 ; degré 0.','Choisir La Lune Noire XVIII à l’endroit.','Échec, variation numérique 0 et mention hébété. Ne pas donner un gain ou une perte de jauge pour le seul degré 0.'],
 ['CNF-06','OCCULTE, Spiritualité 12, degré 3, ajustement +1.','Choisir Le Juge VIII à l’endroit.','Seuil 10, valeur 8 ; réussite, gain 2 (moitié de 3 arrondie au supérieur). Ajustement ne modifie pas le nombre de points gagnés.'],
 ['CNF-07','OCCULTE de référence, degré 1.','Choisir L’Archange II à l’endroit et appliquer.','Réussite +1 et effet du Destin +1 Spiritualité : 14 au total. L’effet de lame s’ajoute à la variation.'],
 ['CNF-08','OCCULTE, Spiritualité 12, degré 1.','Choisir Le Vicaire V à l’endroit ; lire puis appliquer.','Spiritualité 13 et modificateur de magie blanche 3 ; le gain de modificateur reste secret et ne figure pas dans l’historique partagé.'],
 ['CNF-09','OCCULTE : un tirage affiché, non appliqué.','Cliquer deux fois rapidement Appliquer à la fiche.','Une seule modification et une seule consignation ; changer de tirage réouvre une nouvelle application.'],
]);
groupe('confrontation','Équilibre mental',livre('240-241','jauges-et-ressources-individuelles'),'avertissement natif, séquelles manuelles',[
 ['EQU-01','OCCULTE : Spiritualité 4 ; degré 1 ; choisir Mort XIII endroit.','Appliquer l’échec puis lire le palier.','Spiritualité 3, comportement altéré ; la Mort ajoute la paralysie narrative. Le meneur choisit la séquelle, aucun diagnostic arbitraire automatique.'],
 ['EQU-02','OCCULTE : Spiritualité 18 ; degré 1 ; lame mineure Ève endroit.','Appliquer la réussite.','Spiritualité 19, alerte de comportement altéré. Restaurer Spiritualité 12 après le cas.'],
 ['EQU-03','OCCULTE seulement : Spiritualité 1 puis 21, un cas à la fois.','Provoquer une perte à 0 puis un gain borné à 22 par tirage choisi.','0 et 22 : personnage perdu selon la règle ; pas de dépassement des bornes. Ces états ne touchent aucun héros principal.'],
]);
groupe('art','Pratique du Grand Art',livre('245-247','inventaire-des-mecaniques'),'natif MJ',[
 ['ART-01','OCCULTE : Fluide 6, MPMB +2 ; participants de Fluides 7 et 12, bonus 0, seuil 12, conditions réunies.','Choisir magie blanche et lire le calcul.','6 +2 +1 +3 =12 ; acte réussi sans dé ; confrontation de degré 2 sur Spiritualité. Aucun sort officiel nouveau n’est ajouté.'],
 ['ART-02','Même total 12 pour seuil 12.','Décocher Conditions matérielles réunies.','Acte échoué malgré le total suffisant ; pas de dépense fictive de mana.'],
 ['ART-03','Même profil, participants 7 et 12, seuil 12 ; bonus −1.','Lire le résultat et remettre bonus 0.','Total 11, échec ; aucun jet n’est proposé pour rattraper automatiquement le seuil.'],
 ['ART-04','OCCULTE, participants 7 et 12, seuil 10.','Comparer magie noire et acte neutre.','Noire : 6 −1 +4 =9, échec ; neutre : 6 +4 =10, réussite, aucun modificateur de pratique et caractéristique de confrontation au choix.'],
 ['ART-05','OCCULTE, seuils 9, 12, 14, 16, 18 successivement.','Cliquer Préparer la confrontation après chaque préparation.','Degrés 1, 2, 3, 4, 5. Sous 10 : convention de David ; la règle imprimée commence à 10. Pas d’application automatique du tirage.'],
]);
groupe('art','Effets secondaires et progression du Fluide',livre('246-247','inventaire-des-mecaniques'),'natif MJ et arbitrage',[
 ['EFF-01','Acte blanc réussi, OCCULTE.','Choisir Grand Livre XX pour l’effet secondaire puis appliquer le gain une fois.','+1 Fluide définitif ; double clic ne doit pas écrire deux gains. Restaurer Fluide 6.'],
 ['EFF-02','Acte blanc raté, OCCULTE.','Choisir le Diable XV comme effet secondaire.','L’effet secondaire décrit pour l’acte se produit même si l’acte a échoué ; le meneur le décrit. Aucun effet de sort absent n’est inventé par la carte.'],
 ['EFF-03','Acte blanc ; noter le Fluide.','Comparer Métier I, mineur III, Mort XIII, Chance VII.','Métier : rien ; mineur : livre non prescriptif ; Mort : malaise/syncope à arbitrer ; Chance : +1 Fluide. Ce +1 n’est pas un point de Destin.'],
 ['EFF-04','Acte réussi, Fluide 6.','Faire le jet de Fluide, noter la face, puis appliquer le gain si proposé.','d20 strictement supérieur à 6 : +1 ; égal ou inférieur : 0. Un gain proposé ne s’applique qu’une fois.'],
]);
groupe('narration','Narration partagée et limites du pilote',livre('258-266','inventaire-des-mecaniques'),'manuel',[
 ['NAR-01','Accord explicite sur une issue d’action hors fiction.','Tirer une à cinq lames du paquet physique et construire le récit selon leurs orientations.','Le récit respecte l’issue convenue ; aucun jet d’action ni automatisation de narration partagée n’est annoncé.'],
 ['NAR-02','Un participant souhaite garder l’incertitude sur une conséquence.','Refuser la résolution collective de ce point et revenir au geste normal.','La scène reste jouable ; ne pas imposer une victoire, une blessure ou un secret par une narration dite « partagée ».'],
 ['NAR-03','Pilote 2.2.0 et catalogue des modules courant.','Ouvrir les outils du jeu et vérifier les limites décrites dans le guide.','Pas de module indépendant compatible livré ; séquelles, soins temporels, scènes rituelles et narration restent arbitrés. Le paquet du jet n’est pas annoncé comme paquet Deck-OS.'],
]);
groupe('medias','Atlas, indices, médiathèque et butin',code('src/modules/system/archive/NexusService.ts ; types CampaignMap/Clue/LootItem du dépôt'),'natif à essayer',[
 ['MED-01','R8 ; indice [RECETTE] public encore caché.','Le révéler et le partager, puis revenir à un joueur.','L’aide publique apparaît ; l’aide privée demeure absente ; aucune pièce narrative n’est révélée par cet atelier.'],
 ['MED-02','R8 ; plan schématique de recette disponible.','Ouvrir l’Atlas et le plan, zoomer puis consulter les lieux de l’histoire sans les modifier.','Médias décodés et liens de lieux corrects ; plans sans échelle et originaux, pas plans historiques exacts.'],
 ['MED-03','R8 ; WAV de signal synthétique.','Écouter le signal avec volume prudent et vérifier le lecteur.','Un son synthétique de quatre secondes, pas une voix ni une ambiance enregistrée ; sortie physique non garantie par le décodage du fichier.'],
 ['MED-04','R8 ; objet [RECETTE] enveloppe dans la réserve.','Attribuer l’objet à CALIBRE, enregistrer puis rétablir sa réserve initiale.','Quantité conservée et historique observable ; aucun objet d’histoire ou monnaie de jeu ajoutée.'],
]);
groupe('droits','Secrets, droits et tablettes',code('src/modules/remote/logic/caviardageDesJoueurs.ts ; filtrage des sections de fiche réservées au meneur ; GM-05'),'natif à essayer',[
 ['PRV-01','R9, OCCULTE ; marqueur fictif SECRET_MJ_MAL_MINUTE dans les notes secrètes.','Consulter le Hub joueur à 360, 768 et 1180 px ; examiner également la charge transmise dans l’essai isolé.','Aucun marqueur MJ, gmSecrets, notesDuMeneur ou indice privé dans la charge joueur. Un simple masquage d’écran ne suffit pas.'],
 ['PRV-02','OCCULTE : Fluide 6, MPMB 2, MPMN −1 et lame secrète Grand Livre.','Ouvrir sa fiche du joueur et tenter un aller-retour de sa fiche publique.','Section du meneur absente et valeurs secrètes non envoyées ; le retour de la fiche publique ne les efface pas chez le meneur.'],
 ['PRV-03','R9 : joueur CALIBRE connecté dans une instance jetable autorisée.','Effectuer un jet de Perception depuis le Hub.','Un seul jet reçu par le meneur, avec le jugement Maléfices ; aucune carte de Confrontation ou Grand Art chez le joueur.'],
 ['PRV-04','Deux joueurs différents connectés, personnages autorisés distincts.','Essayer de modifier la fiche d’un autre joueur sans droit, puis sa propre fiche.','Écriture non autorisée refusée ; sa propre saisie permise et persistante. Aucun vrai personnage utilisé pour ce contrôle.'],
]);
groupe('archives','Archive, persistance et remise en état',code('src/modules/system/archive/NexusService.ts ; src/store/SessionService.ts ; src/types/schemas.ts'),'natif à essayer',[
 ['ARC-01','Instance isolée avec campagne, avatars et PJ sentinelles fictifs ; pilote de même ID déjà disponible.','Importer l’unique .gmos en Tel quel.','Une seule campagne ajoutée ; p-1/p-2/p-3 réutilisés, anciens PJ et avatars conservés ; nouveaux identifiants distincts. Aucun remplacement de pilote supposé silencieux.'],
 ['ARC-02','CALIBRE modifié par un seul cas ; valeur et note d’Émile principales relevées, scène S01.1 contient TEMOIN_FICTION.','Restaurer manuellement les seuls champs d’essai de CALIBRE, puis sauvegarder et rouvrir.','Profil d’essai revenu aux valeurs notées ; témoins d’Émile et S01.1 inchangés. Ne pas employer Nexus Remplacer comme reset partiel.'],
 ['ARC-03','Un cas Grand Art ou Confrontation vient d’écrire OCCULTE.','Fermer et rouvrir l’instance jetable après sauvegarde.','Variations appliquées conservées une seule fois ; noter séparément toute carte de préparation qui est locale à l’écran et doit être ressaisie.'],
 ['ARC-04','Lot final et ses médias embarqués.','Déconnecter les accès aux chemins du dépôt dans l’instance de recette autorisée et ouvrir les aides.','Tous les médias de campagne restent disponibles dans l’archive ; aucune lecture du profil réel ni du NAS requise. L’application récente reste nécessaire pour ses images de lames intégrées.'],
]);
groupe('archives','Catalogue, bestiaire et paquet',livre('228, 341-346','equipement-et-materiel'),'natif à essayer',[
 ['CAT-01','R10, bibliothèque du vrai pilote 2.2.0.','Compter et ouvrir les armes du catalogue.','Neuf armes, colonnes de degrés et de portées ; aucune arme d’un autre jeu héritée.'],
 ['CAT-02','R10 seulement : choisir Ambroise Roumeyran dans le bestiaire du pilote.','Le poser dans une rencontre d’essai sans l’ajouter à l’intrigue originale.','Constitution 11, Habileté 15, Aptitudes 9, lame Mort et secrets repris selon le profil ; les PNJ originaux de l’histoire ne sont pas remplacés.'],
 ['CAT-03','Application comprenant public/assets/decks/malefice/grand-jeu-de-la-connaissance.','Choisir les lames I, XVIII et XXII dans Confrontation, puis retourner une lame.','Images 0.jpg, 17.jpg, 21.jpg ; retournement à 180° sans miroir ; dos commun back.jpg. Ce sont les 22 cartes extraites, pas un paquet d’un autre jeu.'],
]);
export const limites=`Les tests d’interface, Hub, matériel et import Electron ne sont pas exécutés sans autorisation de services. Les calculs déterministes et l’injection Nexus isolée en mémoire sont contrôlés séparément. La séquelle choisie, les conséquences d’un acte improvisé, les soins temporels et la narration partagée restent au meneur. Les résultats aléatoires des cas humains ne sont jamais préremplis.`;
