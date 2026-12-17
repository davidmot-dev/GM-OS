---
title: "Pendragon — PDR-M1 à PDR-M3, spécification du 03/12/2026"
date: 2026-12-03
type: chantier
jeux: ["Pendragon"]
modules: ["Modules-du-jeu"]
---
# Pendragon — PDR-M1 à PDR-M3, spécification du 03/12/2026

> David, 03/12 : « fait les modules PDR-M1 à PDR-M3, tu dois utiliser un visuel propre à pendragon, si tu veux des inspirations, regarde les fichiers de référence ici : C:\Projet_David\GM-OS-v5\docs\Reference\Pendragon ».
> État : trois modules livrés dans le code et pilote 2.3.0 prêt à réimporter ; à essayer dans l’application par David. Dessin retenu le 03/12 : « c’est bon continue ». Aucun commit ni push autorisé. Registre § 310.

## État relu dans le dépôt

Le travail récent de Claude est acquis : pilote 2.2.0, traits dirigés et Obsessions, Inspiration native, actions de combat, rixe, montures et écurie. Derniers commits lus : `52cc30fa`, `84788155`, `f0e295f9`, `94bb2f67`, `7589714d`, `8872eb0e`, `34840f56`, `d0975a55`, `fa8cdef1`. L'écurie PDR-M4 est un bloc existant, essayé par David, pas un module externe à recréer. Les propositions M1 à M3 sont consignées dans la synthèse, leur contenu est repris ici.

Les moteurs externes s'enregistrent explicitement dans le catalogue et les registres de GM-OS. Leur état privé voyage dans la sauvegarde/export de campagne. Ils ne peuvent écrire directement sur une fiche : le raccord natif existant prépare une intention, écrit champs et reçu au poste MJ, relit la persistance puis acquitte l'intention. Ce protocole est récupérable et ne constitue pas une transaction atomique entre les deux stockages.

## Sources et dessin

- Livre du joueur français, 258 pages, PDF = imprimée + 4. Le chemin NAS déclaré est inaccessible ; copie locale existante lue directement dans OneDrive, sans importer ce livre dans le corpus ou la campagne.
- Pages imprimées lues : 220–235 (hiver), 74–89 (passions), 116–129 (Honneur), 204–207 (faveurs). Extraits de travail locaux dans `2026-12-03-pendragon-modules/*-lecture.txt`. Ce ne sont pas de nouvelles fiches de corpus certifiées.
- Tables 14.1 à 14.12 utiles aux calculs contrôlées dans le texte et les images (dont 14.5/14.6 p. 231 lors de la reprise) ; table 4.2 inspectée. Durées de passion relues p. 77 ; caractéristiques dérivées p. 48–49. Les pages de travail restent locales, hors corpus Oracle et hors pilote livré.
- Références graphiques inspectées : préparation d'un tournoi et grande salle (`180842`, `181046`). Matière et ornements du thème Pendragon déjà livré : parchemin, encre brune, bleu héraldique, bordeaux, or patiné et rinceaux ; Georgia pour les valeurs lisibles. Ornements originaux existants réutilisés, pas de copie des illustrations du livre.
- Projet Stitch privé `1629158554999019098`. Première génération refusée par le contrôle automatique (transfert vers un service consumer-3P non explicitement autorisé). David a autorisé le prompt le 03/12 ; génération ensuite réussie. Aucun PDF ni vraie donnée de partie transmis.
- Première maquette trop rose, ronde et haute ; seconde version demandée avec les couleurs exactes, rinceaux SVG, densité utile et libellés de règles corrigés. **Le dessin doit être choisi par David avant le code d'interface**, selon le skill specifier-un-chantier. Les trois modules seront trois entrées du catalogue avec un habillage commun ; les trois titres de la maquette expriment cette famille, pas une navigation fictive ajoutée au Hub.

## Le quoi

### PDR-M1 — Phase d'hiver

Le MJ ouvre l'hiver d'une année pour un chevalier de la campagne ; le joueur prépare ses choix dans son seul dossier. Le registre conserve les dés effectivement tirés et les choix de l'année. Chaque étape prépare des conséquences lisibles ; seul le poste MJ les applique à la fiche après examen du bilan. Un hiver terminé reste consultable et ne se rejoue pas pour obtenir de meilleurs dés.

Les onze étapes, dans l'ordre exact du livre p. 221 : 1 Solo, 2 Événements personnels, 3 Tests d'expérience, 4 Situation économique, 5 Vieillissement et grand âge, 6 Écuyer et entourage, 7 Survie des chevaux, 8 Formation et entraînement, 9 Décompte de Gloire, 10 Récompenses de prestige, 11 Famille. La clôture est une action finale, pas une douzième règle ni le remplacement de Famille.

Les calculs vérifiables sont assistés : expérience une fois par Attribut/an, entretien table 14.2, vieillissement 14.3/14.4, écuyer/entourage 14.5/14.6, survie des montures 14.7, formation et plafonds, décompte de Gloire/paliers de prestige et famille 14.8–14.12. Les décisions de scénario solo, les conséquences narratives d'événement et les cas exceptionnels ont une décision MJ explicite, enregistrée avec leur source ; aucun jet n'invente le récit.

### PDR-M2 — Passions et afflictions

Le registre lit les passions et l'Inspiration déjà présentes sur la fiche. Le MJ indique le jour fictionnel et le contexte d'une invocation. Une invocation consomme la possibilité quotidienne de cette passion ; un test de décision ou de conflit intérieur ne la consomme pas. Le registre utilise les résultats du moteur d20 existant et distingue invocation, Crise, remède et simple décision.

Le bonus se lie à une seule compétence ou un trait via l'Inspiration native ; il se retire à la fin de la situation. Un échec d'invocation ouvre le test distinct de Crise. Folie, Mélancolie et Malheur gardent leur origine, durée, effet, report éventuel après danger mortel et fin arbitrée. L'horloge est fictionnelle et avancée explicitement ; le temps réel du PC ne guérit personne. Les remèdes et exceptions du livre restent visibles avec leurs conditions.

### PDR-M3 — Honneur et faveurs

Le MJ inscrit une faveur entre deux personnes nommées, son origine, sa valeur acceptée et ses bénéficiaires autorisés. Des remboursements partiels restent dans l'historique ; refus ou décès éteint la dette. Une faveur refusée ne peut être réclamée à nouveau. L'équivalence F1 = £1 ou 10 de Gloire est un repère de négociation, pas une conversion automatique entre trois caisses.

Un second registre suit serments, accusations, réparations, variations publiques d'Honneur et fautes secrètes. Les faits secrets et notes du MJ restent exclusivement privés. La valeur d'Honneur public et la valeur effective d'un test sont distinguées ; leur mise à jour est proposée au MJ, jamais tirée automatiquement d'une opinion sur les actes du joueur. Chaque écriture mécanique possède un reçu et une origine pour prévenir les doubles applications.

### Critères d'acceptation

- C1 · Trois manifestes distincts, corpus pendragon, catalogue et vues MJ/joueur disponibles sans branche de navigation propre au jeu — manifestes, registre, hôte.
- C2 · États validés strictement, bornés et migrables ; commandes inconnues/charges invalides refusées sans mutation — moteurs.
- C3 · Un joueur ne prépare que son dossier et ne reçoit ni notes MJ ni données d'un autre chevalier — projections et commandes.
- C4 · Chaque année garde onze étapes et un seul dossier actif par chevalier ; dés déjà tirés, validation et clôture survivent à la reprise — moteur Hiver.
- C5 · Expérience : d20 supérieur à la valeur, ou 20 pour 20+, un test par croix/an ; opposé de trait ajusté et croix traitée une seule fois — règles Hiver.
- C6 · Entretien pour les trois compositions du foyer, vieillissement dès 35 ans, diminutions, seuils d'infirmité/décrépitude : calcul détaillé et confirmation MJ — règles et tables relues en image.
- C7 · Écuyer, entourage et montures : leurs calculs annuels restent distincts des soins de l'écurie ; aucune monture active écrasée ou remplacée sans examen — règles et raccord.
- C8 · Formation : une option annuelle, plafonds de traits/passions/compétences, équilibre des traits, cours à 40, âge et Embonpoint respectés — règles Hiver.
- C9 · Gloire annuelle/passive et prestige : somme détaillée, nouveaux paliers seulement, dépenses sans double attribution, effets différés de la Gloire passive correctement datés — règles Hiver.
- C10 · Famille : conception, tragédies, naissances multiples/bénies et survie des enfants assistées ; options pour PJ et sage-femme soumises au MJ — règles Hiver.
- C11 · Invocations : une par passion et jour fictionnel ; décisions et conflits intérieurs exclus ; réinitialisation d'un jour distincte de la fin de l'Inspiration — règles et panneau natif.
- C12 · Inspiration/Enflammé réutilise la clé native, bonus +5/+10 et exception Adoration, un seul récipiendaire éligible, aucun double bonus — moteur et préparation du jet.
- C13 · Une Crise est un nouveau test distinct ; ses quatre issues, modificateurs et durées sont contrôlés, sans transformer tout échec en Folie — règles Passions.
- C14 · Mélancolie −5, Malheur −2, cumul autorisé par le livre, Folie hors-jeu ; danger mortel, remèdes et fin fictionnelle explicités — règles/jet et reprise.
- C15 · Faveur personnelle : montant non négatif, remboursements plafonnés au restant, extinction et historique inaltérable ; aucun devoir ordinaire automatiquement transformé en dette — règles Honneur/faveurs.
- C16 · Honneur public, valeur effective et faits privés distincts ; seuils 5/0 et phases de l'accusation visibles ; aucune note secrète dans une vue joueur ou un journal public — projections et raccord.
- C17 · Serments, accusations, réparations et refus conservent leurs auteurs, dates fictionnelles, décisions et conséquences appliquées — moteur.
- C18 · Chaque application à une fiche est idempotente et récupérable : conflit sur un champ modifié refusé, reçu déjà présent jamais repayé, persistance échouée garde l'intention — raccord natif.
- C19 · Sauvegarde, export/import, redémarrage et retrait d'accès conservent les préparations privées ; les autorisations restent éphémères — hôte et e2e jetable si autorisé.
- C20 · Visuel Pendragon retenu par David, commandes tactiles ≥44 px, largeur 360/768/1180/1440 sans débordement ; ornement hors des nombres, pas de réseau pour polices/illustrations — captures et choix de David.
- C21 · Pilote déclaré avec les trois références, identifiants/gabarit conservés, livré dans Export Dirvers/corriges avec version distincte ; ancien pilote sans module préservé — contrôle d'archive.
- C22 · Manuel, synthèse et registre distinguent livré/essayé/proposé ; aucune recette humaine prévalidée — relecture.

### Ce que David garde

Dossiers annuels, faces des dés, choix, propositions, reçus, bilans et historique ; usages de passions, crises et afflictions ; faveurs et leurs règlements, serments, accusations, réparations et notes privées. Ces données restent par campagne et suivent le coffre privé des modules et l'export .gmos. Les effets nécessaires au jet et reçus restent sur la fiche via l'écrivain natif. Fermer un module n'efface rien et ne fait avancer aucune date.

### Hors champ

PDR-M5/M6, nouvelle généalogie générale, revenus avancés de domaines, festins, règles de suppléments non consultés, nouvelles fonctions de l'écurie hors survie d'hiver, IA/TTS, son, impression, nouveau service réseau, nouvelle installation. Aucun toucher aux données de David ou remplacement de sa campagne. Les conflits et choix narratifs restent au MJ.

## Décisions et précisions

- 03/12 — David : « Non, GM-OS est fermé » → autorisation préalable AGENTS.md reçue, valable jusqu'à son prochain essai.
- 03/12 — David : « J’autorise ce prompt vers Stitch » → la description enregistrée peut être envoyée à Stitch ; aucun PDF ni donnée privée réelle.
- Demande de réalisation des trois propositions déjà décrites : trois entrées distinctes, dessin commun, préparation personnelle et application par le MJ. Aucun nouveau choix de périmètre n'est nécessaire pour commencer leurs moteurs.
- L'Inspiration et l'écurie existantes restent leurs sources de vérité ; on ne les recrée pas dans un état parallèle.
- Table 14.2 vérifiée en image : sans écuyer, seuils £1,5 / 3 / 4,5 / 6 ; avec écuyer £2 / 4 / 6 / 8 ; avec famille £3 / 6 / 9 / 12 (Pauvre / Ordinaire / Riche / Somptueux). Les niveaux supérieurs détaillés renvoient à des suppléments.
- Le livre contient des formulations à signaler au MJ : pénalités de survie des enfants du chevalier démuni (p. 228 et 235), caractéristique de formation à la limite exacte de 35 ans, échec critique d'invocation et notion de test « raté ». L'écran doit citer le passage pertinent et permettre une décision MJ enregistrée plutôt qu'un cumul ou une règle silencieusement inventés.
- 03/12 — David : « c’est bon continue » après la seconde maquette → dessin retenu, réalisation des interfaces autorisée. Trois entrées natives distinctes ; aucun onglet de navigation fictif.

## Le comment — ancres lues

- Nouveaux moteurs purs et manifestes : `outils/pendragon/modules/{hiver,passions,honneur}/`, helpers communs de validation, règles et déclarations TypeScript. Aucun accès disque ni magasin dans un moteur.
- Réutiliser `jugerPendragon`, `caseDExperience`, `inspirationDePendragon.ts`, les treize paires et la fiche courante. L'écurie native reste dans `ecurieDePendragon.ts` / `destrierDePendragon.ts` ; ses états simples sont pris en compte pour la survie annuelle.
- Raccord des trois modules : `src/modules/modulesDuJeu/pendragon/`, miroir des champs utiles, propositions absolues avec valeurs avant/après, contrôle des champs touchés, reçu durable et `confirmerEcritureDeSession`. Pas d'écriture sur une tablette. Seul `updateCharacter` de SessionOS écrit la fiche, et recalcule/aligne la santé selon le chemin existant.
- Métadonnées structurées nouvelles à déclarer dans `src/types/donneesDeFiche.ts` et éprouver par `clesReserveesDeLaFiche.test.ts` ; le schéma interdit toute clé structurée non réservée. Les faits privés d'Honneur restent dans le module, jamais dans la fiche publique.
- `electron/modulesDuJeu/registre.ts`, `src/modules/modulesDuJeu/catalogue.ts`, `vuesDuRegistre.tsx` : raccord explicite, lazy views, compatibilité, mêmes garde-fous du contrat. Réutiliser `terminerEcriture` et l'IPC d'acquittement au poste ; pas de nouvelle écriture générique depuis le moteur.
- Panneau/Descripteur du jet : seulement les raccords nécessaires aux usages de passions, modificateurs d'afflictions et Honneur effectif. Les jets existants sans les nouveaux modules ne changent pas.
- Nouvelles vues et CSS isolées, ornements SVG du thème ; pas de dépendance à Tailwind CDN ou aux polices externes de la maquette Stitch.
- Pilote livré séparément, références modules ajoutées en gardant ID/gabarit et règles ; aucun import chez David.

### Qui lit, qui écrit

Le processus principal possède l'état privé de chaque module et sa file de mutations. Les joueurs ne déposent que leurs choix autorisés, sous leur identité serveur. Le poste MJ possède la fiche ; le miroir d'un module n'en devient jamais l'écrivain. Une opération attendue reste dans le module jusqu'à la confirmation de persistance du reçu sur la fiche. Les trois modules partagent la routine de raccord, pas un magasin caché concurrent. Notes secrètes, destinataires et journaux privés sont filtrés avant transport.

### Risques propres à GM-OS

- Fenêtres : garde poste MJ et écriture ouverte avant chaque mutation de fiche ; Hub/projecteur exclus.
- Aucune lecture de userData à l'import d'un fichier, aucun profil de David dans les tests.
- Vite/SyncServer : pas de service démarré ; les captures de composants peuvent être hors ligne. Un vrai e2e réseau exige une autorisation séparée avant son lancement.
- Toutes les données d'une nouvelle clé réservée sont conservées par les autres écrivains et acceptées à la sauvegarde ; preuve sur schéma et aller-retour.
- Échap/surcouches : préférer panneaux intégrés et confirmer dans les primitives existantes ; pas de modale globale autonome.
- Concurrence : contexte de l’hôte, verrou de formulaire et verrou d’écriture par chevalier, champs avant/après, reçus idempotents, intentions conservées en cas d’erreur ; aucun compteur annuel appliqué deux fois.

## Tâches et vérifications

- [x] T1 · Sources et tableaux relus, interprétations ci-dessus ; p. 231 également vue en image.
- [x] T2 · Onze étapes, dés annuels conservés, formation répartie, cours hors bonus de critique, Embonpoint, prestige et famille ; tests `moteursPendragon.test.ts`.
- [x] T3 · Passions, Crise distincte, durées, remèdes, reprise d’un résultat annulé sans relance ; tests moteur et panneau.
- [x] T4 · Faveurs, règlements, extinctions, faits et engagements ; tests moteur.
- [x] T5 · Projections et commandes MJ/PJ ; tests moteur, composants et hôte.
- [x] T6 · Raccord, persistance simulée, mauvais contexte, reçu et reprise ; `raccordNatifPendragon.test.ts`, tests de port et clés réservées.
- [x] T7 · Registres explicites et pilote 2.3.0 ; `pendragonLivraison.test.ts`, contrôle d’archive JSON et schéma.
- [x] T8 · Dessin choisi par David avant l’interface : « c’est bon continue ».
- [x] T9 · Trois pupitres/vues PJ ; 24 captures hors ligne à 360/768/1180/1440, boutons ≥44 px, sans débordement ni requête réseau. Captures relues.
- [x] T10 · Panneau natif : usages, décision sans invocation, afflictions, Honneur effectif et Inspiration ; tests de non-régression.
- [x] T11 · Redémarrage/export de l’état/import/retrait et erreurs éprouvés avec le vrai `ServiceDesModules` et stockage de test ; parcours réseau/Electron réel à essayer par David, aucun service lancé.
- [x] T12 · Suite ciblée `npx vitest run --maxWorkers=4`, types et compilation complète ; preuves dans `output/pendragon-modules/`.
- [x] T13 · Manuel, synthèse, registre, pilote à réimporter et note de reprise ; essai humain explicitement restant.

## Réalisation et vérifications du 03/12

Trois moteurs TypeScript purs sont présents dans `outils/pendragon/modules/`, avec manifestes distincts, schémas stricts et projections par personnage. Les vues vivent dans `src/modules/modulesDuJeu/pendragon/`. L’hiver conserve onze étapes, résultats sans relance, choix et bilan absolu. Les événements narratifs, pertes/restaurations de pauvreté, conséquences sur l’entourage et l’écurie, lutte d’une PJ lors d’une tragédie et intervention d’une sage-femme restent des décisions MJ référencées : le calcul donne le résultat et les repères, sans inventer ni appliquer ces décisions à la place du meneur. Le recalcul des dérivées est explicite et ne guérit pas ; les bonus de formation et garanties de naissance ont leur commande.

Le registre de passions réemploie le moteur d20 et l’Inspiration. Il conserve les usages quotidiens, la Crise distincte, les afflictions, les durées et remèdes fictionnels. Le panneau natif lit les malus et usages ; une seconde invocation dans la même ouverture est également bloquée. Le registre d’Honneur conserve faveurs/règlements/extinctions, faits secrets et phases d’accusation. Aucune explication secrète n’entre dans les reçus ou la fiche.

Le raccord natif contrôle poste MJ, campagne et chevalier ; compare les champs avant/après, écrit par `updateCharacter`, puis exige un reçu SHA-256 relu dans la sauvegarde avant acquittement. Un échec de persistance n’applique pas un second gain. Les trois clés structurées sont déclarées. Catalogue et vues sont raccordés. **Pilote livré : `Export Dirvers/corriges/Pendragon-2.3.0.gmos-driver`**, mêmes identifiants et 452 champs ; seuls la version et les trois références de modules changent. La 2.2.0 reste intacte.

Vérifications exécutées : **60 essais ciblés réussis** (moteurs/raccord, panneau Pendragon, Inspiration et clés réservées) et **`npx tsc -b` réussi**. Le durcissement des métadonnées avait révélé deux affectations trop larges dans le helper de test, corrigées par une lecture du schéma puis vérifiées. Caractéristiques dérivées relues contre les pages 48–49 et calculateur ajouté, avec examen explicite des exceptions par le MJ et sans guérison implicite. `git diff --check` sur les fichiers applicatifs touchés ne signale pas d’erreur. Aucun parcours dans l’application, export/import de ces trois états, capture responsive ou essai de David n’est annoncé comme fait.

**Suite après le choix du dessin :** interfaces livrées, hôte réel testé avec stockage fictif, **165 essais réussis dans 11 fichiers**, compilation complète (`npm run build`, types inclus), 24 captures des vrais composants contrôlées ; archive contrôlée. Preuves finales et commande complète : `output/pendragon-modules/verification-finale.json`. Les 60 essais cités au paragraphe précédent décrivent le point intermédiaire, avant interfaces. Prochain geste humain : réimporter 2.3.0 avec Remplacer puis suivre `output/pendragon-modules/LIRE-MOI.md`. Import dans l’application, Hub physique, redémarrage et aller-retour `.gmos` par l’interface restent à essayer par David ; aucun profil personnel n’a été ouvert.

## Analyse avant réalisation (état initial conservé)

Chaque critère possède une tâche et une preuve prévue. Aucun code applicatif encore modifié pour ce chantier. Les registres et la synthèse ont des changements antérieurs : ajouter seulement les références de ce chantier, sans réécrire les lignes des autres auteurs. Les fichiers d'intégration doivent être revérifiés immédiatement avant modification. Le seul verrou restant pour les vues est le choix du dessin ; les moteurs peuvent être réalisés selon le périmètre demandé après clôture de cette préparation. Les incertitudes du livre sont des décisions explicites du MJ par cas, pas de nouveaux sous-systèmes.
