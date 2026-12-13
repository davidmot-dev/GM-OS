# 🐉 Jeu — Rêves de Dragons

> **Pilote décrit :** « Rêve de Dragon » **2.1.0**, exporté le 2026-12-09 (`Export Dirvers/corriges/Reve-de-Dragon-2.1.0.gmos-driver`), selon le livre 2.3.1. La 2.1.0 change à la 2.0.0 du 24/10 les **consignes de l'IA** (difficultés nommées, état général, p. 30-32) et **borne deux champs de la fiche** : les points de Destinée de 0 à 7, le Moral de −3 à +3 (p. 153, 158). Une saisie hors bornes est ramenée à la borne ; une valeur déjà au-dehors s'affiche en rouge. Les autres champs nombre ne sont pas bornés. La 2.0.0 : le pilote relié au Livret du voyageur, avec le **round en sept phases**. Suivis R1–R7, Haut-Rêve, module TMR et fiche HTML raccordés dans GM-OS. Réimportez-le avec **Remplacer** : aucun identifiant ne change. Retour à [Les jeux et leurs mécaniques](./53-Les-jeux-et-leurs-mecaniques.md).

Un d100 sous un **pourcentage**, lu dans la **table de résolution** du jeu, qui croise une
caractéristique et un ajustement.

## Le clip des mécanismes et du module TMR — 06/11/2026

[Voir le clip MP4 (4 min 28)](../../output/clips/reve-de-dragon-mecanismes-et-tmr.mp4) : huit chapitres avec légendes françaises, sans voix.
Table de résolution, fatigue/entraînement, phases du round, Château Dormant et Haut-Rêve,
avec le module **Terres Médianes du Rêve** : accès, carte, montée et déplacements,
débit réel sur la fiche, rencontre et maîtrise, sort en réserve, notes et journal.
Nitouche et son adversaire sont fictifs ; profil jetable et dés préparés.
[Repères des chapitres](../../output/clips/rdd/chapitres.md).

## La fiche du Voyageur — reprise et calculs

La fiche consolidée se reçoit en réimportant le pilote R0 avec cette version de GM-OS.
Elle garde les identifiants du jeu et du modèle : les personnages restent rattachés à leur fiche.

À la première ouverture, le panneau **« Reprendre la fiche du Voyageur »** présente les anciennes
saisies qui se contredisent. Choisissez la valeur à conserver pour chacune, puis cliquez sur
**« Appliquer la reprise et les calculs »**. Aucune valeur n'est choisie à votre place en cas de
conflit. Les anciennes données restent conservées avec le personnage, y compris les valeurs
remplacées par un calcul. Un export de campagne les conserve également.

![La reprise présente les deux valeurs de vie d’un ancien Voyageur](captures/jeu-reves-de-dragons-reprise.jpg)

Les doubles zones ont disparu. **Mêlée, Tir, Lancer, Dérobée, vie maximale, endurance maximale,
SC, sustentation, encombrement et bonus dommages** sont recalculés depuis les caractéristiques.
Après une modification, **Sauvegarder** transmet aussi les valeurs calculées aux jets et au
combat. Les points de vie ou d'endurance déjà perdus ne sont pas restaurés par le recalcul.
Hors du domaine des tables de création imprimées, un message le signale et les champs concernés
(SC, sustentation, bonus dommages) restent ajustables manuellement.

Trois valeurs distinctes apparaissent pour le rêve :

- **RÊVE** est la caractéristique ;
- **Points de rêve** est la réserve actuelle ;
- **Seuil de récupération du rêve** est la limite de récupération, qui peut varier indépendamment
  de RÊVE. Les points actuels peuvent la dépasser.

Le repère **« Éclatement du rêve au-delà de »** vaut trois fois ce seuil. Il n'applique aucun
éclatement automatiquement. **Chance** et **Points de chance** restent également distincts.
L'heure de naissance propose les douze heures draconiques.

### Le Livret du voyageur en fiche HTML

Réimportez **`Export Dirvers/corriges/RDD_driver_gmos_relie.gmos-driver`** avec **Remplacer**,
puis relancez GM-OS pour recevoir le gabarit. Les identifiants du pilote et de la fiche restent
les mêmes : cette mise à jour ajoute les champs du livret aux personnages existants.
Les exports R0 antérieurs restent utilisables pour les suivis R1–R7 ; ils ne contiennent pas
tous les champs nécessaires au nouveau livret.

Dans la fiche du personnage, **Fiche du jeu** ouvre le modèle **Rêve de Dragon — Livret du
voyageur**. Créez ou reliez la fiche proposée. **Formulaire** ramène aux champs GM-OS et à la
reprise. Sur la tablette, la fiche du jeu reprend le même gabarit.

**Les mécaniques du Voyageur sont dans l'onglet « Lancer un test »** (*depuis le 22/10/2026*),
chez vous comme sur la tablette : sous le jet, en cartes repliables, **Fatigue et état
général**, **Encaissement et blessures**, **Stress, expérience et Archétype**, **Chance,
destinée et moral**, **Astrologie et heures draconiques**, **Ouvrages et points de tâche**,
**Repos et Château Dormant**. Une carte refermée le reste sur cet appareil. La reprise de la
fiche reste dans le formulaire : c'est elle qui fait apparaître l'onglet.

Les champs numériques gardent toute leur largeur pour les chiffres : les petites flèches
natives ont été retirées. Tapez la valeur, utilisez **↑ / ↓**, ou la molette quand le champ
a le focus. Les colonnes d'expérience, de ressources et de monnaie acceptent trois chiffres.
Après cette correction, relancez GM-OS pour recevoir le gabarit mis à jour ; aucun nouvel
import du pilote n'est nécessaire si le livret est déjà relié.

Le livret conserve les cinq pages du PDF : **Personnage**, **Équipement**, **Sorts et rituels**,
**Feuille de route** et **Archétype**. Les zones de saisie, les lignes libres et les pistes sont
reliées au formulaire GM-OS. Les autres compétences apparaissent au jet sous leur nom saisi.
Les quatre armes historiques occupent les lignes 4 à 7 du tableau Combat : **Dague de jet**,
**Bouclier**, **Épée à une main**, **Arc**. Les trois premières lignes restent Corps à corps,
Dague de mêlée et Esquive.

![La page Archétype du Livret du voyageur, remplie avec des données de démonstration](captures/jeu-reves-de-dragons-livret-archetype.jpg)

Les valeurs que **GM-OS calcule** — Mêlée, Tir, Lancer, Dérobée, vie et endurance de départ,
SUST, SC, ENC et bonus dommages — ne remontent pas des saisies HTML. Modifiez leurs
caractéristiques sources dans GM-OS, puis sauvegardez pour recalculer. Les copies du nom et du
SC sont en lecture seule dans le livret. Les points actuels de vie, d'endurance, de rêve et de
chance restent des compteurs distincts des valeurs de départ.

La piste papier de fatigue reproduit les **60 cases imprimées** ; elle n'adapte pas son dessin
à l'Endurance. Pour les coûts, la récupération et le malus, utilisez le **suivi de fatigue R1**
décrit ci-dessous. Les lignes de blessures et les colonnes d'XP du livret ne remplacent pas les
opérations des panneaux de santé et de progression. Les nombres astraux du calendrier sont
ceux que vous décidez d'y reporter ; gardez les nombres réels secrets dans le panneau
**Astrologie du Voyageur**.

Le [HTML autonome](../../docs/fiches/R%C3%AAve%20de%20Dragon/reve-de-dragon-livret-voyageur-interactif.html)
peut aussi s'ouvrir seul dans un navigateur : zoom, Zones, sauvegarde locale, export/import JSON
et impression des cinq pages. Cette sauvegarde autonome ne rejoint pas GM-OS automatiquement ;
la synchronisation avec le personnage concerne la fiche ouverte **dans GM-OS**. Voir le
[guide de la fiche HTML](63-Fiche-de-personnage-HTML.md).

---

## Le jet — la table de résolution

![Le panneau de jet de Rêves de Dragons : Mêlée calculée (13) et Discrétion (3) donnent 84 %](captures/jeu-reves-de-dragons-jet.jpg)

- On retient une **caractéristique** et une **compétence**. Toutes les familles de compétences sont
  proposées (générales, particulières, spécialisées, connaissances, combat, draconic), rangées par
  famille.
- La **difficulté** s'ajoute à la compétence pour former l'ajustement. Le panneau affiche les
  **chances** et leur calcul (« 84 % = 13 × 6,5, ajustement +3 »).
- Le résultat se lit en **degrés** (réussite significative, particulière…), comme dans la table du
  livre.

![Après le lancer : le résultat et son degré de réussite](captures/jeu-reves-de-dragons-jet-lance.jpg)

---

## Fatigue et état général — R1

Le pilote **R0 consolidé déjà importé convient** : ce suivi est apporté par GM-OS. Après la
reprise R0, cliquez sur **« Activer le suivi de fatigue »** dans chaque fiche concernée.
Les compteurs actuels sont conservés, avec une copie des saisies avant activation.

La piste comporte huit lignes et douze segments. Sa capacité vaut **deux fois l’endurance
maximale**, avec la répartition du livre pour les endurances de 16 à 30, ou des segments égaux
pour les multiples de six. Hors de ce domaine, un message demande un suivi manuel.
Le malus commence dès la première case de la ligne concernée.
Le choix **Suivi manuel → Revenir au suivi manuel** désactive les automatismes et conserve
les compteurs et les traces. Le malus est alors à reporter dans la difficulté du jet.
Ce retour au mode manuel n’est plus proposé après activation des blessures R2, qui utilisent
le lien entre pertes d’endurance et fatigue.

![Piste du Voyageur, composantes de l’état général et aperçu des efforts](captures/jeu-reves-de-dragons-fatigue.jpg)

Choisissez l’effort, sa quantité, puis **Prévisualiser**. **Appliquer le mouvement** inscrit
les nouveaux compteurs et une trace consultable dans **Derniers mouvements**. La veille et le
travail intellectuel coûtent une case par heure draconique ; le travail physique moyen, deux.
Pour le travail exténuant, le gardien choisit de deux à six cases par heure. Le choix TMR compte
une case par round ou case, sans déplacer un demi-rêve ni lancer de sort.

Une baisse d’endurance saisie dans le formulaire ajoute la fatigue correspondante. Côté MJ,
**Sauvegarder** transmet les deux valeurs ensemble. Une remontée d’endurance n’efface pas la fatigue.
Pour les pertes dues à l’alcool aux degrés 1 à 3, utilisez le choix spécifique : la fatigue
est différée. Le compteur différé peut être inscrit après trente minutes sans boire ; une
nouvelle perte d’alcool au degré 4 ou plus inscrit aussi le reliquat.

Le choix **Sommeil : fatigue seule** propose la récupération par heures de **120 minutes**.
Il tient compte du segment partiel et ne descend pas sous les cases bloquées par l’endurance
actuellement manquante. Il ne remonte pas l’endurance : utilisez **Repos et Château Dormant**
pour une récupération complète tenant compte des blessures. À piste pleine, le personnage est signalé assommé de fatigue ;
le signal persiste jusqu’à récupération d’au moins un segment.

L’état général détaille **fatigue + vie manquante + éthylisme + surencombrement**. Le degré
d’éthylisme et les points excédentaires retenus par le gardien se règlent dans le panneau ;
ils ne sont pas déduits d’un inventaire incomplet.

Après activation, le panneau de jet inclut cet état **une seule fois** dans l’ajustement, en plus
de la compétence et de la difficulté. Le choix CHANCE l’écarte automatiquement, ainsi que la
compétence. **Nature du jet** permet d’écarter l’état pour la guérison, le stress et la résistance
à la magie ; il ne réalise pas leurs procédures particulières. Le choix éthylisme utilise
la fatigue et la vie manquante. Le dernier résultat garde le seuil effectivement utilisé.

![Jet du Voyageur avec état général appliqué et détail du dernier lancer](captures/jeu-reves-de-dragons-jet-etat.jpg)

Les mêmes propositions sont disponibles sur la tablette. Les mouvements remontent au meneur ;
recharger la fiche ne répète aucune dépense.

---

## Combat et santé

### Encaissement et blessures — R2

Le pilote R0 reste valable. Après activation de la fatigue, cliquez sur **Activer le suivi des
blessures**. Reportez les blessures déjà présentes, les premiers soins ou soins complets déjà
accomplis, leur répit restant et leur bonus. Cette reprise conserve vie et endurance ; elle
n’inflige pas de nouveau les blessures. Un répit restant de zéro signifie qu’il est expiré.

Dans **Encaisser une agression**, renseignez le bonus aux dommages, la protection et, si besoin,
**Coups non mortels**. GM-OS tire **2d10 + dommages − protection**, détermine la blessure et tire
la perte d’endurance appropriée. Les dés physiques peuvent aussi être inscrits dans **Dés de table**,
dans l’ordre de lecture de l’aperçu. La localisation est facultative et reste narrative.

**Appliquer les conséquences** est la seule étape qui modifie la fiche. L’aperçu détaille les
dés, les pertes et la promotion éventuelle d’une blessure : la sixième légère devient grave,
la troisième grave devient critique. Un aperçu périmé est refusé. Les valeurs de vie, d’endurance
et de fatigue sont écrites ensemble ; les mouvements restent dans **Historique de santé** et,
pendant un enregistrement, dans le journal du meneur.

![Blessure grave, soins et compteurs du personnage](captures/jeu-reves-de-dragons-blessures.jpg)

Les points importants du suivi :

- Une perte d’au moins deux points d’endurance pendant le round fait proposer le **jet
  d’endurance au d20**. Le 20 échoue toujours ; le 01 réussit et inscrit un point d’XP Constitution
  à reporter. L’échec rend **sonné** pour le reste du round et le round suivant.
- Le panneau de jet exige alors une significative pour réussir une action. Une particulière
  est ramenée à significative. Cochez **Action offensive** pour appliquer aussi l’aggravation
  des échecs. Le résultat garde son degré brut dans son contexte et transmet le degré effectif.
- À zéro d’endurance, le personnage devient inconscient et perd le point de vie prévu. Les
  résultats de table « endurance à zéro » comprennent déjà leur perte de vie : elle n’est pas
  ajoutée deux fois. L’**héroïsme** peut être choisi avant le tirage pour les pertes chiffrées
  amenant exactement à zéro et ne dépassant pas le SC.
- À zéro de vie et jusqu’à **−SC inclus**, le personnage est dans le coma. Il meurt en dessous
  de −SC, sur un 20 au jet de vie ou sur une seconde critique. Le coma n’est pas inscrit comme
  un décès dans le journal. Après une critique, les pertes d’endurance des autres encaissements
  sont reportées en pertes de vie.

![Une critique reçue sur tablette, avec les mêmes conséquences chez le meneur](captures/jeu-reves-de-dragons-critique.jpg)

### Phase santé et soins

Le **round de santé** est un compteur persistant du suivi des blessures. Après les actions,
utilisez **Préparer la fin du round de santé**, puis validez. Cela traite l’hémorragie grave,
les obligations et la durée de « sonné ». Cela ne fait pas avancer l’initiative de Combat-OS :
traitez la phase santé une fois par round. Hors combat, **Proposer le temps écoulé** avance le
temps déclaré, s’arrête au prochain jet de vie exigible et refuse de sauter une hémorragie
qui demande encore un traitement round par round. Rien ne dépend du temps réel de l’ordinateur.

Les jets de vie se proposent selon la gravité et l’état du blessé. Un 01 accorde le répit
prévu tant que le personnage n’est pas dans le coma. Plusieurs plaies n’imposent pas plusieurs
jets de vie simultanés au même blessé.

Dans **Blessures et soins**, choisissez la blessure et inscrivez le résultat du jet de
DEXTÉRITÉ/Chirurgie du soignant. Les premiers soins cumulent les points de tâche, à raison
d’un jet par round pour cette blessure ; les malus d’échec total et l’excédent sont conservés.
Le changement d’opérant abandonne les points négatifs, en gardant les autres ajustements.
Les premiers soins arrêtent le décompte dans le round où ils s’achèvent et ouvrent le répit
de SC heures draconiques. Les soins complets enregistrent le bonus de guérison ou relancent
l’hémorragie sur un échec total. Eau, pansements et durée des soins restent à déclarer à la table.

Un blessé grave ranimé par les premiers soins reste alité avec un point d’endurance ; les soins
complets permettent de reprendre une activité modérée. Un critique reste alité jusqu’à guérison.
Les récupérations et tests de guérison après plusieurs jours se traitent dans **Repos et Château Dormant**.

Dans **Combat-OS**, le bouton **Encaisser / soins RdD** de la carte ouvre ce même suivi, pour un
PJ, un PNJ de campagne ou un adversaire autonome. Les tablettes utilisent les mêmes calculs ;
les conséquences et leur trace remontent au meneur. Un rechargement ne répète aucune perte.

![Le suivi de santé depuis la fiche du combattant](captures/jeu-reves-de-dragons-sante-combat.jpg)

### Le round de combat — sept phases (*depuis le 2026-10-24*)

Avec le pilote 2.0.0, **Combat-OS** remplace le tri par Agilité par le **panneau des phases**
(Livre des Voyageurs, p. 120–131 et 138–139). Le round se joue en sept phases : déclaration
d'intention, magie, tirs, lancers, mêlée, actualisation des mouvements, santé.

![Le round : Nitouche lance sa dague en phase 4, le Groin frappe en mêlée en phase 5](captures/jeu-reves-de-dragons-phases.jpg)

1. **Phase 1, les déclarations.** Pour chaque combattant, choisissez son **action** (magie, tir,
   lancer, mêlée, déplacement, actions diverses) et son **arme**. Pour un Voyageur, la liste vient
   de sa fiche avec son **facteur d'initiative** : la moitié de Mêlée, Tir ou Lancer, arrondie à
   l'inférieur, plus le niveau de l'arme. Pour un adversaire, choisissez **Autre arme…**, nommez-la
   et saisissez son facteur. L'**état général** de la fiche est repris ; cochez **Demi-surprise**,
   **Charge**, ou indiquez le **groupe** d'une mêlée inégale (à trois contre un : 3).
2. **Tirer l'initiative** lance un d6 par combattant. Le plateau se range **phase par phase** :
   magie, tirs, lancers, puis mêlée ; dans chaque phase, facteur + d6 + état général (+ le groupe),
   du plus haut au plus bas.
3. **Round d'engagement** (coché au premier round) : en mêlée, l'arme la plus longue frappe
   d'abord, de l'arme d'hast aux armes naturelles. Une arme que la table ne connaît pas (l'« Épée
   à une main » du livret) passe après et le panneau le signale. Une **charge** rend l'initiative
   aléatoire pour toute la mêlée.
4. Le **demi-surpris** n'a jamais l'initiative : il passe après les autres de sa phase. Une
   égalité de tir ou de lancer part simultanément ; une égalité de mêlée laisse le round nul,
   sauf en mêlée inégale.
5. Les flèches font avancer les **phases** ; un nom de l'ordre désigne le combattant actif.
   **Round suivant** efface les d6, décoche l'engagement et avance le compteur de Combat-OS.

L'**aide-mémoire** rappelle la difficulté libre de la mêlée (0 à −10), les trois options d'une
particulière (force, finesse, rapidité — jamais la rapidité avec une arme lente), les conditions
(complète surprise, demi-surprise, charge, feinte), tire une **maladresse** au 2d10 armé ou à mains
nues, et additionne la **difficulté d'un tir** (portée, taille, activité de la cible). La phase 7
reste celle du suivi de santé R2 : **Préparer la fin du round de santé** sur chaque blessé.

### Un adversaire attaque depuis Combat-OS — 23/11/2026

Sur la carte d'un adversaire, **Attaquer** — à côté de « Encaisser / soins RdD » — ouvre son test contre la
cible de la carte : la **caractéristique
dérivée** (Mêlée, Tir ou Lancer) et la **compétence** de sa première arme de la fiche — le panneau du Voyageur
si son suivi de fatigue est actif, sinon le panneau commun. Après une réussite, sous le panneau :

- l'**arme** et son **+dom**, lu sur sa ligne de combat (« +1 » ; « (+0) », entre parenthèses : la table des
  Coups non mortels, p. 128) ;
- le **+dom total**, dit en entier : en **mêlée**, l'arme + le +dom personnel, sans limite, et la **condition**
  (surprise +10, demi-surprise +1, charge +2, feinte +1) ; au **tir**, l'arme seule ; au **lancer**, l'arme + le
  +dom personnel sans dépasser le double de l'arme (p. 128-129) ; **Particulière en force** ajoute +5 si la
  défense est manquée — cochée d'office sur une particulière, et toujours en force au tir et au lancer
  (p. 125-126) ;
- puis le **suivi de santé de la cible** s'ouvre sur **Encaisser une agression**, +dom, protection (la meilleure
  de ses armures) et coups non mortels remplis : il tire les 2d10, lit la table et écrit sa fiche, comme depuis
  sa carte. Une cible qui n'a pas repris sa fiche ou activé ses suivis le demande d'abord.

### Valeurs de référence

- **Santé :** points de vie, dont le **maximum vaut la moyenne de Taille et Constitution,
  arrondie au supérieur**. Le combat utilise le maximum de la fiche consolidée.
- **Endurance maximale :** le plus grand de Taille + Constitution et Vie maximale + Volonté.
- **Ressources suivies :** Endurance et Points de Rêve, distincts de leurs valeurs de référence.


## Ouvrages et points de tâche

Après la reprise R0, **Ouvrages et points de tâche → Nouvel ouvrage** permet de fixer nom,
participants, objectif, difficulté, durée d'une période et, si nécessaire, temps limite ou seuil
éliminatoire négatif. Suivez un ouvrage collectif dans un seul carnet ; chaque participant
apporte son résultat au même fonds à la fin d'une période. Le temps n'est compté qu'une fois.

![Le carnet collectif conserve la progression et les ajustements de difficulté](captures/jeu-reves-de-dragons-taches.jpg)

Jouez les jets avec les caractéristiques et compétences de chacun et la difficulté indiquée,
puis renseignez chaque résultat, ou **Ne participe pas à cette période** pour un absent.
Depuis **Jet du Voyageur**, **Conserver ce résultat pour une
tâche** permet de le retrouver dans le carnet avec **Utiliser le jet conservé pour…**.
Un même jet ne contribue qu'une fois. **Préparer la période** montre les conséquences ;
**Valider cette opération** les enregistre et efface les sélections pour la période suivante.

Les réussites particulière, significative et normale donnent respectivement +3, +2 et +1 point.
L'échec normal donne zéro, le particulier −2, le total −4. Chaque échec total ajoute aussi −1
aux jets suivants. Les scores négatifs restent conservés. Une **pause** garde le fonds et les
malus ; **Laisser passer une période sans travail** fait avancer le délai sans contribution.
Le temps de pause n'est pas ajouté automatiquement. Le gardien peut **Déclarer l'ouvrage perdu**
si une maladresse a ruiné le travail. Une échéance expirée ou un seuil négatif atteint arrête
l'ouvrage ; l'objectif atteint le termine. Le carnet fonctionne aussi sur la tablette du porteur.

## Repos et Château Dormant

Le MJ active le suivi après celui des blessures. Pour chaque ancienne blessure ayant reçu des
soins complets, il déclare les jours restant jusqu'au prochain test : **0 signifie ce soir**.
Il précise si les PV sont déjà éligibles à récupération ce soir ; une blessure ou maladie qui
vient de disparaître aujourd'hui impose d'attendre le lendemain. L'activation ne remonte aucun
compteur. Aucun nouveau pilote n'est à importer.

**Préparer un repos** distingue le repos éveillé, par multiples de cinq minutes, et une heure
complète de sommeil de **120 minutes**. Le plafond d'endurance tient compte des PV manquants,
des graves et des critiques ; un personnage déjà au-dessus de ce plafond ne perd pas cet excédent.
Le sommeil récupère d'abord l'endurance, puis la fatigue, sans effacer les cases encore bloquées.
Procédez heure par heure. Une hémorragie ou un jet de santé exigible interrompt le repos.

![L’heure de sommeil validée par le meneur](captures/jeu-reves-de-dragons-repos.jpg)

Quittez les TMR avant de déclarer le sommeil. Si la récupération de rêve est autorisée et que
les points actuels sont sous le seuil, tirez le DDR ou reportez les dés physiques, sous la forme
de valeurs 0 à 7. Chaque 7 est relancé et ajouté. Pour un Rêve de Dragon, résolvez sa maîtrise à
la table avant l'aperçu, avec l'état après repos. À zéro rêve, c'est un échec total automatique.
L'excédent de rêve est conservé ; queues, têtes et souffles éventuels restent visibles jusqu'à
ce que leurs conséquences aient été traitées et marquées résolues par le gardien.

**Bilan de fin du Château Dormant** traite une journée à la fois. Donnez à chaque nuit un nom
ou une date unique. S'il y a du stress et au moins une heure de sommeil déclarée, renseignez
son d100, puis le second dé en cas de particulière. Choisissez la situation du moral au matin
et son d20. Signalez une éventuelle dépense de chance effectuée hors du suivi.
L'assistant traite dans l'ordre stress, famine, guérisons, vie, moral, chance, excédent de rêve
et enchantements non permanents. Le bilan n'avance pas Clock-OS.

**Famine et soif** (*depuis le 2026-10-24*, p. 86 et 111) : cochez **Compter la famine et la soif** ;
la nourriture et l'eau de la feuille de route sont reprises, corrigez-les si besoin. Moins que le
seuil de sustentation : −1 endurance (−3 pour l'eau) ; moins de la moitié : −2 (−6) ; rien : −3
(−12). Autant de fatigue s'inscrit. Un demi-point mangé par jour arrête l'endurance à la moitié.
Ces points sont **retenus** : le repos ne les rend pas avant un repas normal — **Repas normal pris**
les libère. À zéro d'endurance, le personnage s'évanouit et perd un point de vie ; la suite (un
point toutes les 6 heures de famine, toutes les heures de soif) se suit à la table. Les compteurs
de la feuille de route repartent à zéro. La case reste décochée par défaut : une feuille de route
vide ne déclenche jamais une famine sans que vous le demandiez.

![Le bilan d'une journée maigre : un seul point de sustentation sur deux](captures/jeu-reves-de-dragons-famine.jpg)

**Potions et enchantements non permanents** (p. 268) : inscrivez chacun avec ses points de rêve.
Chaque bilan lui en retire un ; au dernier, la potion **s'évapore** et quitte la liste.
**Ne plus suivre** une potion bue, rendue permanente ou détruite.

![L’aperçu du bilan de nuit avant son application](captures/jeu-reves-de-dragons-chateau-dormant.jpg)

Le jour des soins ne compte pas. Les premiers tests ont lieu après 2, 4 ou 6 jours pour une
légère, grave ou critique. Une réussite rétrograde la blessure et fixe le délai de la nouvelle
gravité ; un échec normal ou particulier reporte au lendemain ; un échec total retire un PV et
impose à nouveau le délai entier. Les bonus de soin et d'herbe sont consommés par ce test.

Aucun PV ne se récupère tant qu'il reste une blessure, maladie ou poison actif, ni le jour où
disparaît la dernière atteinte. Le lendemain, CONSTITUTION ajustée aux PV manquants, avec la
meilleure décoction autorisée, donne deux PV sur particulière, un sur normale/significative,
zéro sur échec et −1 sur échec total. L'état général est exclu. Les points d'endurance et de
fatigue associés à la vie récupérée sont traités dans le même aperçu.

Chaque opération exige une validation et garde son reçu. Un aperçu périmé est refusé, le
rechargement n'applique rien une deuxième fois. La tablette du joueur lit le suivi et les
échéances ; le MJ valide repos et bilans. Les opérations sont consignées au journal du meneur.

## Stress, expérience et Archétype — R5

![Un niveau de Navigation augmenté après allocation des XP de stress](captures/jeu-reves-de-dragons-progression.jpg)

Le pilote R0 déjà importé convient. Dans une fiche PJ reprise, **Stress, expérience et Archétype**
montre le stress accumulé et les XP de stress restant à répartir. Le MJ attribue de 1 à 20 points
par situation, avec son motif ; le compteur total peut dépasser vingt.

La conversion se fait **dans le bilan de Château Dormant**, sur les points de rêve actuels à zéro,
sans compétence, état général ni astrologie, avant la perte nocturne éventuelle de rêve.
Une particulière demande un second jet pour vérifier la double particulière. Les arrondis,
la perte d'un point de stress restant et l'exaltation/dissolution sont compris dans l'aperçu.

Dans **Répartir et progresser**, reportez le potentiel de chaque compétence depuis votre véritable
feuille d'Archétype : choisissez la compétence, saisissez **Potentiel de l'Archétype reporté**,
puis **Reporter le potentiel** et **Valider cette opération**. Les valeurs se consultent dans
**Carnet d'expérience et potentiel**. Le potentiel n'est pas déduit du niveau actuel.

Avec le pilote étendu, le formulaire comporte aussi **Archétype — niveaux**, relié à la page 5
du livret HTML. Cette page et le carnet de progression sont deux suivis distincts : saisir un
niveau dans **Archétype — niveaux** ne déclare pas automatiquement le potentiel au panneau R5.
Reportez-le explicitement avant de répartir l'expérience.

![Les premiers champs Archétype — niveaux du formulaire GM-OS](captures/jeu-reves-de-dragons-archetype-formulaire.jpg)

Allouez ensuite les XP de stress à une
compétence inférieure à ce potentiel. Le niveau reste inchangé jusqu'à **Préparer l'augmentation
d'un niveau**, dont l'aperçu montre le coût. Le carnet distingue XP de stress et XP d'exercice ;
ces dernières permettent de progresser au-delà de l'Archétype. TAILLE et les dérivées ne
s'augmentent pas directement ; les caractéristiques physiques humaines ne dépassent pas vingt.
Une caractéristique augmentée fait recalculer ses valeurs dérivées, sans remplir les réserves.

Pour l'exercice, conservez le résultat définitif du jet, puis utilisez **Expérience du dernier
résultat définitif**. Une particulière à ajustement final négatif peut rapporter des XP, une fois
seulement. Confirmez les dommages d'une attaque ou le simple test de mémoire si nécessaire ;
choisissez la composante recevant un reliquat de dérivée. L'expérience du Draconic va en voie.
Les XP d'un ancien carnet ou d'un livre peuvent être reportées avec leur provenance.

**Une heure d'entraînement** (*depuis le 2026-10-24*, p. 146–147) : choisissez la compétence dans
**Répartir et progresser**, puis la caractéristique du jet, la fatigue de l'heure (deux au moins),
le d6 et autant de jets — ou **Tirer le d6 et les jets**. Chaque jet se joue à un **ajustement final
de −1**, quel que soit le niveau ; chaque particulière rapporte un XP d'exercice, chaque échec total
est une maladresse à décrire. La mêlée s'entraîne à deux : indiquez le niveau du partenaire ; seul
le plus faible gagne de l'expérience. Un désir lancinant en cours bloque ces XP. Connaissances et
Draconic ne s'entraînent pas : ils s'apprennent.

![Une heure d'Acrobatie : une particulière, une maladresse](captures/jeu-reves-de-dragons-entrainement.jpg)

**Apprentissage avec un maître** (p. 145–146) : entre deux aventures, à plein temps. Indiquez les
semaines et le niveau du maître : trois XP par semaine jusqu'au niveau 0, un par semaine jusqu'à
+3, puis un toutes les deux semaines pour +4, trois pour +5… Passer de +3 à +4 prend 40 semaines.
Jamais au-delà du niveau du maître. Le niveau monte ensuite avec **Préparer l'augmentation d'un niveau**.
Les XP de stress non réparties peuvent aussi acheter des points de voyage, à raison de deux XP
pour un point. La tablette du joueur consulte le carnet ; le MJ valide les modifications.

## Chance, destinée et moral — R6

![Le point de moral est conservé après la relance réussie, avec un seul point de chance dépensé](captures/jeu-reves-de-dragons-recours.jpg)

Le panneau **Chance, destinée et moral** distingue la caractéristique CHANCE de ses points
dépensables. Les dixièmes de destinée sont les points de voyage : dix font une destinée,
avec un maximum de sept destinées.

Après un jet, **Conserver ce résultat pour les recours**, puis **Valider cette opération**
le conserve dans la fiche. Sur un échec admissible, le MJ peut préparer un appel à la chance :
le test utilise les points restants, avec l'astrologie applicable. Réussite : un point payé et
une seule relance de cette même action ; échec : aucun point payé, aucune nouvelle chance
ni destinée pour cette action. Un rechargement conserve ce choix. La relance garde les
paramètres et le bonus de moral du jet initial.

La destinée peut remplacer directement un échec admissible par une significative, sans dé
ni perte de chance ; elle est refusée à ajustement final −11 ou inférieur. Les restrictions
portent notamment sur les actions physiques et les perceptions actives, déclarées comme telles.
Les jets de rêve, stress, moral, initiative, santé et les perceptions passives ne bénéficient pas
de l'appel à la chance. La destinée possède ses exceptions propres : CONSTITUTION, jet de vie,
ou récupération de tous les points de chance. Un jet de vie R2 propose son recours **sur le même
dé déjà tiré**, avant validation des conséquences ; les jets de CONSTITUTION du bilan de nuit
ont leur propre choix de destinée.

**Engager le moral avant cette action admissible** ajoute un point à l'ajustement du jet.
Si le moral est nul ou négatif, renseignez d'abord le d20 de l'énergie du désespoir. L'aperçu
décompte les conséquences : le point engagé n'est perdu que si l'action échoue ; une relance
réussie annule cette perte, sans coût supplémentaire. Acceptez ensuite le résultat définitif
avant de le faire servir à une tâche ou à l'expérience. Le choix **Conserver ce résultat pour
une tâche** clôture directement les recours, après son aperçu et sa validation.

Le moral s'applique aussi à tous les jets de VOLONTÉ. Les jets de moral heureux, neutres et
malheureux traitent les bornes −3/+3, l'exaltation et la dissolution. Ces deux compteurs
s'annulent mutuellement et interviennent lors de la conversion du stress. À Château Dormant,
un point de chance est rendu seulement si la journée n'a connu aucune dépense.
Les recours se valident côté MJ ; la tablette suit le résultat et les compteurs.

## Astrologie et heures draconiques — R7

![Le carnet astrologique de la tablette ne montre que le nombre annoncé au personnage](captures/jeu-reves-de-dragons-astrologie.jpg)

### Le calendrier de Rêve de Dragon (*depuis le 2026-10-24*)

Dans Clock-OS, mode **Fantastique**, choisissez le calendrier **reve-de-dragon**. Douze mois
lunaires de 28 jours aux noms des heures — Vaisseau, Sirène, Faucon… Château Dormant —, 336 jours
par an ; l'année commence au premier jour du printemps (Livre des Mondes, p. 314). La journée compte
**douze heures draconiques de 120 minutes** : elle commence au Vaisseau et change de date à la fin
du Château Dormant, comme le bilan de nuit. Le cadran affiche le rang et les minutes (« 03:45 »), la
date porte le nom de l'heure ; le pupitre choisit l'heure par son nom. Les quatre saisons et les
quatre phases de la lune (premier quartier le 7, pleine lune le 14, second quartier le 21, nouvelle
lune le 28) sont des fêtes : elles s'annoncent au journal.

![Le 14 du Vaisseau, pleine lune, à l'heure du Faucon](captures/jeu-reves-de-dragons-calendrier.jpg)

**La roue des heures** (*depuis le 2026-12-07*). L'instrument de Rêve de Dragon est l'**Astrolabe** —
anneau de suspension, limbe gradué, tympan, alidade — avec douze secteurs, un par heure draconique, avec les **symboles du livre** (p. 78) ; celui
de l'heure en cours est allumé et répété à côté de son nom. Le **disque des aspects** (p. 155) s'y
pose comme le disque de carton : le +4 sur une heure, le −4 opposé, les +2 et les −2 ; mêmes
valeurs que l'ajustement astral de la carte d'astrologie. Dans Clock-OS, **Disque des aspects
(+4)** le pose sur l'heure en cours (le défaut), sur une heure fixe, ou le retire. Les noms et les
symboles ne paraissent qu'avec le calendrier **reve-de-dragon** ; depuis le 13/12/2026, la roue les
porte aussi sur les tablettes et sur l'Écran de table, et la tablette écrit la même date que le
meneur (« 14 Vaisseau 1 — Pleine lune · Le Faucon »). Voir [Clock-OS, les instruments](./36-Clock-OS-horloges-et-jauges.md).

Avec ce calendrier, **Caler le repère sur le calendrier** remplace le choix de l'heure dans la carte
d'astrologie : l'heure affichée est l'heure draconique, et aujourd'hui devient le jour de jeu zéro.

Dans Clock-OS, utilisez le temps **statique ou fantastique**. Sans le calendrier de Rêve de Dragon,
dans **Astrologie et heures draconiques**, déclarez l'heure qui commence à l'instant affiché puis
validez le repère.
Cet instant devient le début de l'heure choisie au jour de jeu zéro. Le Vaisseau commence
la journée et l'Araignée correspond à minuit, dix-huit heures après ce début.
Ce raccord n'impose pas de calendrier ni d'heure à votre campagne existante.

Dans **Préparation astrologique du MJ**, choisissez un jour de jeu et fixez son nombre réel
de 1 à 12, choisi ou tiré au d12. Une fois fixé, il est conservé. Pour l'observation d'un
personnage, confirmez que les étoiles sont visibles et que vingt minutes ont été jouées,
renseignez la visibilité et le d100 secret. L'observation exige la nuit, du Serpent au
Château Dormant ; les vingt minutes peuvent être avancées explicitement dans Clock-OS.
Le même personnage ne peut pas observer deux fois le même jour depuis une même nuit,
ni enchaîner deux observations à moins de vingt minutes de temps de jeu.

Une réussite communique le nombre réel ; un échec le nombre erroné choisi par le MJ.
Les XP d'une particulière restent secrètes jusqu'au choix explicite de les communiquer,
avec un contrôle qui empêche leur double attribution.

**Chaque tablette ne reçoit que les prédictions annoncées à son personnage**, sans nombre réel,
dé secret ni indication de validité. Le carnet présente les heures favorables d'après cette
prédiction, qui peut être fausse. Le MJ résout les jets de CHANCE, appels à la chance et rituels
avec le véritable ajustement. Quand l'astrologie est active, ces jets sont donc réservés au
MJ ; les actions ordinaires restent accessibles au joueur.
Les heures n'accordent aucun bonus global aux actions ni aux sorts ordinaires.

Les panneaux R5–R7 sont accessibles depuis les fiches PJ ; ils ne sont pas proposés aux PNJ et
combattants autonomes (décision de David, 2026-10-24 : leur progression ne se suit pas). Le module externe TMR garde sa carte
et son carnet ; les ressources, la progression et les règles restent dans GM-OS.

## Haut-Rêve, queues et souffles (*depuis le 2026-10-24*)

Une carte de plus dans l'onglet **Lancer un test** (Livre du Haut-Rêve, p. 181–210). Le MJ y
prépare et valide ; la tablette lit le compteur de refoulement, les effets en cours et les sorts
en réserve. **Les PNJ haut-rêvants l'ont aussi** (décision de David, 2026-10-24) : sous les
sections de la fiche d'un PNJ dont le modèle est le Livret du voyageur, et dans **Combat-OS**, sous
**Encaisser / soins RdD**, pour un PJ, un PNJ de campagne ou un adversaire fabriqué — l'écriture va
à celui qui porte la fiche, comme la santé. Le compteur et les queues sont recopiés dans le livret (**Refoulement**, **Queues et
souffles de Dragon**).

![Un Changeur de 9 en désert : 26 % de maîtrise, manqué](captures/jeu-reves-de-dragons-haut-reve.jpg)

- **Rencontre en TMR** : le genre de terre, le d100 de la table — ou une **rencontre imposée**
  (table spéciale, rencontre retrouvée) —, la force (**Tirer** la lance), puis le choix :
  **maîtriser** (rêve actuel, meilleure voie, moins la force, état général compris), **se dérober**,
  **refouler** (le d20 du test de refoulement est demandé), ou **laisser passer** un Messager ou un
  Passeur. Une Fleur ajoute sa force au rêve, un Mangeur la retire ; un Rêve de Dragon maîtrisé
  rend un point de seuil, et une particulière une tête de Dragon et de l'expérience (moitié RÊVE,
  moitié voie) ; manqué, une queue (deux sur un échec total).
- **Reflet et Tourbillons** emprisonnent : **Lutter ce round** jusqu'à la maîtrise ; chaque round
  de défaite coûte le rêve du Tourbillon, et la dérive finale est donnée en cases.
- **Case humide** : force 7, ni dérobade ni refoulement ; seul l'échec total donne un souffle.
- **Lancer un sort** : un sort de la page « Sorts et rituels » du livret ; RÊVE (la
  caractéristique), la voie, la difficulté R et l'état général. Le **bonus de case** du livret
  s'ajoute avant les résultats spéciaux, et gagne un point à chaque réussite depuis sa case. Le
  coût : r, la moitié sur une particulière, 150 % et un effet erroné sur un échec total. Un rituel
  prend l'ajustement astrologique et ne se met pas en réserve. **Mettre en réserve** coûte un rêve
  de plus et inscrit le sort dans la page des réserves, dans la limite du niveau de la voie ;
  **Déclencher** le libère. Après Thanatos, la prochaine queue se tire sur les Ombres.
- **Jet de résistance** : rêve actuel, sans compétence ni état général (r−8 en général) ; une
  particulière à difficulté négative rapporte un XP en RÊVE.
- **Effets de Dragon à tirer** : ceux des rencontres, du Château Dormant, ou décidés par le
  meneur. Le d100 de la table, et le d20 d'un désir ou d'une idée fixe. Les effets durables restent
  **en cours**, avec **Refouler** à leur prix (puis le test) ou **Terminer** ; un infarctus applique
  aussitôt −4 vie et −8 endurance.

![Tympan d'Hypnos depuis les collines d'Encre : 60 % + 8 % de case](captures/jeu-reves-de-dragons-sort.jpg)

## Terres Médianes du Rêve — carte et coûts sur la fiche

Dans l'éditeur du pilote, ouvrez **Modules du jeu** et cochez **Terres Médianes du Rêve**.
Le choix s'enregistre automatiquement ; aucun nouvel import du pilote n'est nécessaire.
Au cockpit, **Modules du jeu → Ouvrir le pupitre** permet de choisir un haut-rêvant et de
placer son demi-rêve. Reprenez sa position existante ; ne le replacez pas arbitrairement.
Pendant une séance, ouvrez l'accès aux personnages choisis. Chacun retrouve le module dans
l'onglet **Modules du jeu** de son Hub et ne reçoit que son propre carnet.

![La carte et le carnet privés d'un haut-rêvant sur tablette](captures/jeu-reves-de-dragons-tmr-joueur.jpg)

La carte officielle en couleur est intégrée au module et reste disponible sans connexion.
Choisissez une terre sur l'image ou dans la liste des coordonnées. Sur un petit écran,
faites défiler la carte horizontalement ; les repères de position et de réserve restent
superposés à leur case. Une demande de montée,
de déplacement voisin, d'attente ou de descente attend le MJ. La carte conserve la position
précédente jusqu'à sa validation. Le mode accéléré se choisit avant la montée.

**Le raccord à la fiche est disponible sur le poste MJ.** Une demande fait apparaître un panneau
au-dessus de la carte. Choisissez **Prévisualiser le coût sur la fiche** : le rêve et la fatigue
avant/après sont affichés. Vérifiez concentration, round et absence d'effet modifiant les coûts,
puis cliquez sur **Débiter la fiche et valider le trajet**. La fiche doit avoir été reprise en R0
et le suivi de fatigue R1 activé. Un aperçu périmé est refusé sans débit ; une opération engagée
est bloquée jusqu'à confirmation ou annulation vérifiée. Aucun nouveau pilote n'est à importer.

![Le MJ vérifie le rêve et la fatigue avant de payer le trajet](captures/jeu-reves-de-dragons-tmr-raccord.jpg)

Le rêve et la fatigue restent ceux de la fiche, sans second compteur dans le module. La position
n'est validée qu'après relecture du reçu enregistré avec le coût. À zéro rêve, le personnage dort
et sort des TMR ; à fatigue pleine, il sort également. Le panneau de jet bloque les actions à zéro
rêve. La récupération reste à résoudre, sans minuterie automatique.

**L'arbitrage manuel reste disponible** pour les effets modifiant les coûts : résolvez les dépenses
sur la fiche puis cochez **Coûts, jets et conséquences résolus sur la fiche** avant **Valider le
trajet**. Ce bouton ne débite rien. Ne payez pas manuellement un trajet puis avec le raccord.
Le pupitre propose **Tirer le d7, la rencontre et sa force** selon la case du demi-rêve : le
texte va dans la préparation privée, que vous relisez avant de révéler. La maîtrise, la lutte,
le refoulement et le lancer des sorts se résolvent dans la carte **Haut-Rêve** de la fiche.

![Le pupitre du MJ sépare préparation secrète et rencontre révélée](captures/jeu-reves-de-dragons-tmr-mj.jpg)

Le MJ peut préparer une rencontre en privé, puis publier seulement le texte destiné au joueur.
Une rencontre publiée bloque les déplacements jusqu'à sa résolution. Les sorts déjà mis en
réserve sont consignés sur leur case ; queues et souffles se notent avec leurs détails et échéances.
Leur tirage et leurs conséquences sur la fiche passent par la carte **Haut-Rêve**. **Crédits et licences** mentionne
Cyol et Kroc, dont les données cartographiques ont été adaptées sous CC BY 3.0 France,
ainsi que la provenance de la carte officielle et les crédits de l'édition Scriptarium.

Un rechargement retrouve la position sans refaire le trajet. Au redémarrage de GM-OS, à l'import
ou à la coupure générale, les voyages et demandes en attente sont arrêtés, les positions et
carnets conservés ; le MJ rouvre les accès. Une écriture engagée avant l'interruption est conservée
pour rapprochement : si son reçu existe, le trajet est terminé sans repayer, en restant hors TMR ;
si rien n'a été payé, elle est annulée sans dépense. Après une panne disque, **Reprendre la
confirmation** réessaie l'enregistrement du même reçu. **Annuler si aucun débit n'a eu lieu**
ne rembourse pas une opération déjà payée : elle termine sa confirmation. Si la fiche a été
supprimée, restaurez-la avant de rapprocher l'opération.

*Relu le 2026-10-19 — R0, R1 et R2 : consolidation, fatigue, encaissement, états et soins vérifiés
dans le Livre des Voyageurs 2.3.1, p. 42–45, 50–51, 78, 88–99, 120 et 162 ; rêve, p. 206–208.
R3 et R4 : tâches et repos, p. 84–94 et 98–102 ; bilans, p. 87 ; rêve, p. 187 et 206–208.
R5–R7 : Archétype et expérience, p. 143–148 ; chance, destinée et astrologie, p. 150–157 ; moral, p. 158–161.
R8 : carte, déplacements et raccord aux fiches, Livre du Haut-Rêve 2.3.1, p. 178–183 et 208.
Livret du voyageur : cinq pages et raccord du pilote étendu, commit `fef92b06` ; distinction entre
Archétype du livret et potentiel déclaré dans le carnet R5. Champs numériques du livret :
flèches masquées, saisie et largeurs vérifiées dans le moteur intégré v12.*
*Le 2026-10-24 — pilote 2.0.0 : round en sept phases et initiative par arme, Livre des Voyageurs
2.3.1, p. 120–131 et 138–139 ; famine et potions, p. 86, 111 et 268 ; entraînement et
apprentissage, p. 145–147 ; Haut-Rêve, Livre du Haut-Rêve 2.3.1, p. 181–210, tables relues sur
les pages en image.*

## Les portées — pilote 2.2.0, 12/12/2026

*À réimporter avec « Remplacer » : `Export Dirvers/corriges/Reve-de-Dragon-2.2.0.gmos-driver` (chantier « L’échelle des
cartes et les portées des pilotes », T21).* Ce jeu compte selon **la portée de l’arme** : au pupitre, on choisit l’arme du tireur, et les seuils viennent de sa portée.
Source : Livre des Voyageurs 2.3.1, p. 121–122 ; une portée s’écrit « 15/30/70 » (arbalète).

| Bande | Jusqu’à | Modificateur |
| :--- | :--- | :--- |
| Au toucher | 2 m | 0 |
| Tranche courte : 0 | 1er segment de la portée écrite | 0 |
| Tranche moyenne : −3 | 2e segment de la portée écrite | −3 |
| Tranche extrême : −5 | 3e segment de la portée écrite | −5 |

La fiche n’a pas de champ de portée des armes : tapez la portée de l’arme au pupitre (« 50 m », « 10/25/40 »).

Un modificateur de 0 suivi d’une règle dans le libellé (une difficulté, une compétence divisée…) : le
livre ne donne pas de nombre à ajouter au jet, le meneur applique la règle. Voir
[Les portées : comment chaque jeu compte](./53-Les-jeux-et-leurs-mecaniques.md#les-portées--comment-chaque-jeu-compte).
