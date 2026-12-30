export const ateliers=[['jets','R1 — Dés échelonnés','HUMAIN'],['forcer','R2 — Humain et réplicant au forçage','REPLICANT'],['ancrages','R3 — Soutien et ancrages','HUMAIN'],['stress','R4 — Stress et Sang-froid','REPLICANT'],['blessures','R5 — Critiques et secours','BLESSE'],['combat','R6 — Attaque, cible et protection','HUMAIN'],['quarts','R7 — Quarts, pauses et poursuite','REPLICANT'],['tests','R8 — Référentiel et Voight-Kampff','REPLICANT'],['progression','R9 — Promotion, Humanité et moyens','HUMAIN'],['portabilite','R10 — Import, HTML et secrets','HUMAIN']];
const livre=p=>`BRN-01 Livre de règles français, pages imprimées ${p} (PDF = imprimée + 4)`;
const manuel='documentation/User Guides/54-Jeu-Blade-Runner.md';export const definitions=[];
function F(atelier,mecanique,support,source,lignes){for(const[id,precondition,action,attendu]of lignes)definitions.push({id,atelier,mecanique,support,source,precondition,action,attendu});}
F('jets','Dés échelonnés et modificateurs','natif',livre('54–57')+' ; corpus resolution-des-jets.md relu',[
 ['JET-01','HUMAIN : VigueurB/Corps à corpsC, aucun modificateur.','Choisir les deux champs ; référence[6,5].','D10+D8, une réussite. Les lettres sont les valeurs de fiche, pas des nombres à additionner.'],
 ['JET-02','Même poignée ; références[10,6] puis[5,5].','Compter les yeux sans forcer.','Trois réussites puis zéro ; les1ne coûtent rien sans forçage.'],
 ['JET-03','Même poignée ; avantage puis désavantage sur des reprises distinctes.','Lire les dés avant lancer.','Avantage : D10+D8+D8 ; désavantage : D10seul. Deux avantages n’ajoutent pas deux dés.'],
 ['JET-04','HUMAIN : préparer temporairement A/A.','Choisir un avantage et lire la composition.','TroisD12 ; le pilote déclare plafond0, pas le plafond2du SRD. Restaurer les deux lettres.'],
 ['JET-05','Avantage et désavantage de contexte s’annulent.','Retenir le modificateur net avant de lancer.','Poignée ordinaire de deux dés ; l’outil ne devine pas tous les facteurs du récit.'],
 ['JET-06','Opposition : actif2yeux, réactif2yeux.','Comparer les jets de référence et déterminer qui peut forcer.','Égalité : statu quo/échec actif ; seul l’acteur force après avoir vu le réactif. Décision du MJ.'],
 ['JET-07','Jet passif ou personnage inconscient.','Examiner le forçage offert puis appliquer la restriction du livre.','Forçage interdit dans la situation, même si le panneau générique ne connaît pas ce contexte. Ne pas marquer ce verrou comme automatique.'],
]);
F('forcer','Forçage, coûts et relance choisie','natif ; restrictions de contexte au MJ',livre('55–57')+' ; corpus mecanique-forcer-un-jet.md relu',[
 ['FOR-01','HUMAIN : Santé5, Sang-froid5, jet physique Vigueur.','Référence initiale[1,3], forcer le3en6.','Le1reste ; Santé4, Sang-froid5. Un seul forçage humain.'],
 ['FOR-02','HUMAIN : jet Intelligence+Technologie.','Référence initiale[1,3], forcer le3en6.','Coût d’un1en Sang-froid, pas Santé.'],
 ['FOR-03','REPLICANT : Santé7, Sang-froid3, jet physique.','Forcer une fois puis une seconde, avec un ancien1déjà payé.','Toujours Sang-froid ; un ancien crâne ne se paie pas deux fois. Santé intacte.'],
 ['FOR-04','REPLICANT a déjà forcé deux fois.','Tenter un troisième forçage.','Refus ; l’action garde son dernier résultat.'],
 ['FOR-05','HUMAIN : D10ayant fait7etD8ayant fait2.','Cocher Relancer aussi pour leD10 puis forcer ; référence nouvelle valeur4.','Le succès du7peut être perdu. Un D8à6ou un D10à10ne se relance pas par ce choix.'],
 ['FOR-06','Dernier jet au pupitre Dice-OS, pas de personnage source connu.','Forcer puis lire le prix annoncé.','Prix Santé/Sang-froid à reporter ; ne pas prétendre que le pupitre a écrit sur la bonne fiche. La télécommande n’offre pas la sélection de réussite.'],
 ['FOR-07','HUMAIN Santé1ouREPLICANT Sang-froid1 ; coût d’un1au forçage.','Résoudre l’action puis constater l’état.','L’action va à son terme, puis Brisé. Aucune Protection contre le coût de forçage.'],
]);
F('ancrages','Soutien, souvenir et objet fétiche','natif ; usage par séance',livre('30–31, 56–57, 76')+' ; '+manuel,[
 ['ANC-01','HUMAIN B/C ; soutien de compétence niveauA.','Sélectionner le soutien puis lancer.','D10+D8+D12 ; le dé du soutien remplace le double du plus faible. Avec avantage ordinaire, pas de quatrième dé.'],
 ['ANC-02','Même soutien et désavantage de situation.','Lire la poignée après annulation.','Deux dés ordinaires ; soutien est un avantage, pas un dé garanti en plus.'],
 ['ANC-03','Souvenir rempli, séance de recette identifiée, souvenir non servi.','Appeler le souvenir avant lancer puis tenter un second usage dans cette séance.','Un avantage et marque de séance ; second usage indisponible. Aucun changement de séance pour effacer cet essai en pleine fiction.'],
 ['ANC-04','Souvenir non servi ; jet raté et non encore forcé.','Appeler Souvenir clé : un dé de plus au forçage.','Un dé du plus faible ajouté. Si échec malgré forçage, proposer−1Sang-froid ; ce point s’ajoute aux crânes éventuels.'],
 ['ANC-05','HUMAIN Sang-froid4/max5, non Brisé, objet rempli.','Utiliser l’objet fétiche puis essayer une seconde fois.','Sang-froid5, aucun dépassement du maximum ; une fois par séance. Pas d’usage quand Brisé.'],
 ['ANC-06','Reprise des essais d’ancrage.','Consulter le suivi et relever l’identifiant de séance utilisé.','Le lot ne promet pas un reset de marque d’usage en interface. Conserver la trace d’essai, ou répéter dans une autre séance de recette explicitement ouverte, sans effacer le vécu.'],
]);
F('stress','Stress subi et effets critiques','natif ; tables requises pour les tirages',livre('75–77')+' ; '+manuel,[
 ['STR-01','REPLICANT : EmpathieB/PsychologieC, Sang-froid3.','Stress subi facteur3 ; référence[6,5].','Une réussite annule1, perte2, Sang-froid1 ; aucun ajout de dés de Stress Alien.'],
 ['STR-02','Même personnage, facteur2 ; référence[10,6].','Comparer réussites et perte.','Trois réussites, perte0 ; pas de guérison d’un point par excédent.'],
 ['STR-03','Sang-froid1et aucune réussite contre facteur1.','Encaisser puis constater Brisé par le stress.','Sang-froid0 ; effet critique au dé d’Empathie sur la table réplicant, pas un D6universel.'],
 ['STR-04','Table des effets critiques Humain puis Réplicant disponible.','Comparer les choix de table sur les deux profils et une référence de face1.','La Nature choisit la table ; un1réduit Sang-froidMax de1à vie. Un maximum réduit n’est pas restauré par une simple pause.'],
 ['STR-05','Personnage Brisé par stress, Sang-froid0.','Main secourable par un autre, référence2réussites de Manipulation.','Récupération2dans la limite du maximum ; premiers secours médicaux et main secourable ne sont pas le même geste.'],
 ['STR-06','Sang-froidMax1puis perte permanente de1sur un profil synthétique seulement.','Constater l’état puis corriger explicitement l’essai.','Maximum0 : personnage retiré selon le livre. La correction de recette n’est pas une guérison fictive.'],
]);
F('blessures','Blessures critiques, survie et soins','natif ; horloge et tables à vérifier',livre('71–73')+' ; '+manuel,[
 ['BLS-01','BLESSE possède une blessureRECETTE synthétique mortelle/limiteRound, aucune blessure de l’histoire.','Lire titre, état et limite sans lancer le temps.','État menace ; le lot utilise un cas synthétique pour le suivi, pas une fausse entrée de table du livre.'],
 ['BLS-02','Même blessure ; victime non Brisée.','Sauvegarde Endurance à la fin de la limite, référence réussie puis ratée sur deux copies de l’essai.','Réussie : survie comptée ; ratée : fatale. Moment du Round/Quart décidé par MJ.'],
 ['BLS-03','Victime Santé0, blessure mortelle.','Examiner la sauvegarde et le forçage.','Sauvegarde possible, forçage interdit quand Brisé ; action normale interdite.'],
 ['BLS-04','BlessureRECETTE limiteRound.','Stabiliser par Assistance médicale réussie, puis une seconde réussite après la nouvelle préparation.','Premier geste : limiteQuart ; second : hors menace, à soigner. Échec ne vaut pas stabilisation.'],
 ['BLS-05','Victime Brisée et mortellement blessée.','Faire premiers secours puis stabilisation comme deux jets distincts.','Premiers secours rendent autant de Santé que de réussites ; ils ne stabilisent pas automatiquement la blessure.'],
 ['BLS-06','Blessure à soigner, durée de guérison semaine ; heure de jeu connue dans Clock-OS.','Un Quart de soins et réussite, puis lire l’échéance.','En guérison jusqu’à sept jours de jeu plus tard ; sans date Clock-OS, échéance à suivre manuellement. Pas d’horloge imaginaire inventée.'],
 ['BLS-07','Même cas de soins sur une reprise distincte, résultat raté.','Reporter l’échec.','Blessure permanente ; une durée permanente est incurable par ce soin, implant éventuel selon le livre.'],
 ['BLS-08','Une blessureRECETTE suivie et une note de fiction témoin.','Utiliser Ne plus la suivre sur la seule blessure d’essai ; rétablir les champs scalaires concernés.','Suivi d’essai et ligne générée retirés ; notes manuelles et héros témoins conservés. Pas de reset de toute la campagne.'],
 ['TBL-01','Table-OS de l’instance de test, sans lire les profils privés.','Vérifier universBlade Runner et les quatre tables de critiques attendues, avant un tirage réel.','Blessures percutantes/perforantes et stress humain/réplicant disponibles ; si absentes, casNONAPPLICABLE ou blocage consigné. Aucun JSON de table inventé ou remplacement silencieux dans le lot.'],
]);
F('combat','Initiative, attaque adverse et application des dégâts','natif ; cible explicite',livre('65–73')+' ; '+manuel+' ; documentation/Planning/2026-11-21-recette-combat-os-263.md',[
 ['COM-01','Combat de recette avec trois participants.','Tirer les cartes1à10 ; choisir un surprenant.','Cartes uniques, ordre croissant ; surprenant carte1, autres dans le reste. Pas trois jetsD10indépendants autorisant doublons.'],
 ['COM-02','Combattant actif avant son action et allié qui n’a pas joué.','Échanger la carte puis tenter un nouvel échange par le bénéficiaire.','L’autre agit aussitôt ; ne peut rééchanger avant le round suivant.'],
 ['COM-03','Agent du LAPD du bestiaire2.1.0, cibleHUMAIN.','Poser depuis Livre, ouvrir Fiche puis Attaquer.','Santé5/5, pas de Sang-froid inventé ; lettres dans les champs. Matraque : VigueurB+Corps à corpsC et dégâts2du catalogue.'],
 ['COM-04','Agent avec jet réussi, cible et armeMatraque.','Référence2yeux ; lire le calcul avant Protection.','Dégâts2+2−1=3 ; avec0yeux aucune application de touche. Critique au corps à corps dépend de l’opposition, pas de tout2yeux seul.'],
 ['COM-05','HUMAIN ProtectionC ; dégâts3à recevoir.','Protection de la cible, référence[6,6].','DeuxD8, deux réussites, dégâts nets1. Protection ne s’use pas et ne paie pas le forçage.'],
 ['COM-06','Une touche critique, Protection ayant annulé tous les dégâts.','Constater le résultat et la blessure proposée.','Dégâts0annulent aussi le critique associé ; pas de nouvelle blessure à inscrire.'],
 ['COM-07','Résultat de touche à appliquer àHUMAIN, Santé5.','Appliquer une fois puis tenter de répéter le même résultat.','Santé de fiche et carte suivent la perte ; double application du même résultat refusée. Vérifier aussi après forçage.'],
 ['COM-08','Aucune cible sur l’adversaire puis cible hors partie ; aucune réussite.','Tenter l’attaque/application, puis sélectionner la bonne cible.','Refus lisible sans perte de Santé. Une riposte de mêlée suit le vainqueur de l’opposition ; égalité ne touche personne.'],
]);
F('quarts','Quarts, pauses et poursuites','manuel ; jauges éditables et initiative natives',livre('31, 53, 64–67, 76, 80–83')+' ; corpus structure-temporelle-par-quarts-et-pauses.md relu',[
 ['QRT-01','TroisQuarts consécutifs travaillés, aucune Pause.','Décider un quatrième Quart de travail et reporter son coût.','−1Sang-froid pour ce Quart supplémentaire ; une séance n’équivaut pas à un Quart. Suivi d’agenda manuel.'],
 ['QRT-02','Humain Santé3/max5 ; réplicant Santé5/max7 ; Sang-froid diminué.','Jouer un Quart complet de Pause puis utiliser les gestes de jauges.','Humain+1Santé, réplicant+2Santé, chacun+1Sang-froid aux plafonds ; second point de Santé réplicant peut demander le+.'],
 ['QRT-03','Blessure critique en guérison et personnage en Pause.','Changer de scène puis vérifier la blessure.','Une Pause ne guérit pas la critique avant son échéance ; pas de remise à zéro collective pour cet essai.'],
 ['QRT-04','Poursuite de recette ; terrain, distance et manœuvres annoncés.','Résoudre le jet ordinaire de Conduite/Mobilité et l’obstacle approprié du livre.','Manœuvres et distance suivies manuellement. Tables d’obstacles à vérifier dans Table-OS, aucun faux module de poursuite annoncé.'],
]);
F('tests','Référentiel et Voight-Kampff','manuel ; jets ordinaires et champs natifs',livre('37, 176–177')+' ; fiches le-test-de-referentiel-post-traumatique-trpt.md et le-test-d-empathie-voight-kampff-v-k.md relues',[
 ['TST-01','REPLICANT Promotion0ouBrisé par stress.','Préparer le test au prochain Quart selon la procédure ; noter l’agenda.','Référentiel au siègeUDR, unQuart, pas une Pause. Déclenchement et compteur d’échecs manuels.'],
 ['TST-02','Réplicant Sang-froid au maximum puis sous sa moitié sur une reprise distincte.','Préparer Empathie+Psychologie.','Avantage au maximum, désavantage sous la moitié ; sinon neutre.'],
 ['TST-03','Référentiel : première réussite ou échec selon l’essai.','Reporter ressources et compteur.','Réussite+1Promotion et échecs remis à0 ; premier échec+1Humanité/−1Promotion et avertissement. Pas de conséquence automatique de machine.'],
 ['TST-04','Deuxième puis troisième échec consécutif sur une simulation seulement.','Décrire le recalibrage et lire les conséquences.','Deuxième : recalibrage unQuart, stress récupéré, Sang-froidMax−1à vie ; troisième : retrait. Aucun changement imposé aux héros narratifs.'],
 ['TST-05','Sujet suspectNexus8 et appareil disponible ; autre casNexus9connu.','Consacrer unQuart auV-K : Psychologie opérateur contre Manipulation du sujet avec désavantage.','Seul opérateur force ; plus de réussites identifie, égalité non concluante ; autre opérateur peut retenter en unQuart. ProcédureV-K inapplicable àN-9connu.'],
]);
F('progression','Humanité, Promotion et chinyen','manuel ; champs reliés à la fiche',livre('32–37')+' ; '+manuel,[
 ['PRO-01','Bilan de séance non encore joué ; compteurs initialement0/Promotion3/Chinyen2.','Attribuer selon les conditions effectivement remplies et consigner les raisons.','Aucun résultat humain ou point gagné par le lot. Promotion et Humanité peuvent diverger ; pas une monnaie de table partagée.'],
 ['PRO-02','HUMAIN Humanité5 ; compétenceD, Quart de Pause disponible.','AcheterD→C puis essayerC→B avec moins de10points.','Coût5, premier achat possible ; second refus manuel si solde insuffisant. CoûtsC→B10etB→A15 ; attributs ne progressent pas.'],
 ['PRO-03','Demande de ressource au service ou acquisition de matériel.','Annoncer disponibilité, Promotion/chinyen et accord avant écriture.','Livre et catalogue décident ; un objet ajouté à l’inventaire ne prouve ni autorisation ni paiement automatique.'],
]);
F('portabilite','Import, HTML, restauration et secrets','natif à éprouver en interface',manuel+' ; contrat Nexus courant',[
 ['GM-01','Instance jetable autorisée avec campagne/PJ/avatars fictifs témoins.','Vérifier pilote2.1.0 puis importer l’unique.gmos en Tel quel.','Une campagne ajoutée ; joueurs reconnus, six nouveaux profils et dépendances. Anciens PJ/avatars/campagnes conservés.'],
 ['GM-02','HUMAIN Chinyen2 ; TEMOIN_FICTION et EmpathieCdeMara conservés.','Passer Chinyen1puis2, sauvegarder et recharger l’instance jetable.','Seul champ d’essai rétabli, témoins inchangés. La preuve mémoire livrée ne certifie pas le rechargement Electron.'],
 ['GM-03','Fiche HTML Blade Runner courante.','Modifier Humanité et une lettre, constater aller-retour puis restaurer.','Santé/Sang-froid, blessures, protection et Humanité reliés ; suivi interne préservé par fusion, pas importé comme champ utilisateur.'],
 ['GM-04','Hub360/768/1180px ; deux profils autorisés et un accès non autorisé.','Ouvrir fiche, forcer un jet, constater réception MJ et refuser l’accès à un autre profil.','Commandes accessibles, pertes exactes et droits observés ; réseau et matériel restent NONEXÉCUTÉS dans le lot préparé.'],
 ['GM-05','SECRET_MJ_BR_AURORA et FICTIF_BR_PIECE_PRIVEE, aucun indice révélé.','Examiner la charge joueur reçue puis révéler seulement la pièce publiqueRECETTE.','Secrets de campagne/séance/Trame et indice privé absents ; seul public devient visible. Caviardage pur distinct du transport réel.'],
]);
