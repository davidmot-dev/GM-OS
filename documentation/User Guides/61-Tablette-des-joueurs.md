# 📱 Tablet Hub

Le Tablet Hub transforme une tablette, un téléphone ou un second écran en **poste joueur**. Chaque
joueur y trouve sa fiche, son inventaire, ses cartes, les lieux découverts, les PNJ rencontrés, et
tout ce que le meneur décide de projeter.

Deux guides le couvrent : celui-ci monte la table, le
[guide détaillé](./62-Tablette-des-joueurs-reglages-fins.md) explique ce qu'un joueur y fait.
Pour les joueurs eux-mêmes, les [guides des joueurs](../Player%20Guides/00-Index.md) expliquent
la tablette avec leurs mots, et jeu par jeu.

Les tablettes suivent les couleurs du PC. Le halo de l'onglet sélectionné dépend
du thème ; les thèmes sans halo et le mode léger gardent la sélection par sa couleur.
Le contour de focus reste visible au clavier. Les transitions sont courtes ; le
mode léger et la préférence système de réduction des animations retirent les
mouvements décoratifs. Dans ces modes, les nouveaux messages restent signalés sans pulsation.

---

## 🔌 Brancher une tablette

**Deux chemins mènent au QR code** :

- **l'icône Wi-Fi**, en haut à droite de GM-OS (*Ouvrir le code de connexion PWA*), qui ouvre
  directement le QR code des joueurs ;
- **Paramètres › 04. Télécommande**, qui montre côte à côte le QR code de **votre** tablette (*GM
  Remote Control*) et celui des joueurs (*Tablet Hub*).

Le joueur scanne le second, et il est dans le Hub.

![Paramètres › Télécommande : à gauche votre tablette, à droite celles des joueurs](captures/parametres-telecommande.jpg)

> 🔎 *Cette page disait le 2026-09-05 que le chemin des Paramètres n'existait pas : c'était vrai
> alors. Les Paramètres refondus (2026-10-03) l'ont créé.*

Ce que le QR code contient : `http://<adresse-du-MJ>:3001/?window=tablet&sync=3001`. Vous pouvez le
taper à la main si le scan échoue — **l'adresse s'affiche sous le code**, et c'est elle qu'il faut
recopier, en entier.

> ⛔ **Recopiez l'adresse affichée, pas celle-ci.** Le second nombre dit à la tablette **où joindre
> GM-OS**, et il n'est pas toujours égal au premier. Une tablette qui ne le reçoit pas s'affiche
> **connectée** et ne reçoit rien : elle montre alors une campagne de démonstration appelée « The
> Eternal Quest ». *C'est le signe qu'elle parle au mauvais serveur, jamais un problème de
> campagne.*

Toutes les machines doivent être sur **le même réseau Wi-Fi**.

### Ce que voit le joueur en arrivant

**« Qui es-tu ? »** : les personnages **présents à la séance**, avec le nom de leur joueur. C'est vous
qui déclarez le groupe présent, depuis le cockpit (*Gérer le groupe*) ; un personnage déjà pris par
une autre tablette n'est plus proposé.

Sur téléphone, les personnages apparaissent en cartes compactes ; en paysage, trois cartes
peuvent tenir côte à côte. Le nom de la campagne, la séance et **Quitter la session** restent
accessibles pendant que la liste défile. Chaque carte montre le personnage et son joueur.

![La tablette d'un joueur à l'ouverture : « Qui es-tu ? », et les trois personnages présents à la séance](captures/tablette-des-joueurs.jpg)

### Choisir son personnage

À la première connexion, le joueur choisit son personnage dans la liste.

Avant ce choix, **Quitter la session** demande confirmation : **Non** revient à la liste,
**Oui, quitter** confirme la sortie. Le bandeau de confirmation se referme ensuite.

- **Un personnage à la fois.** Si quelqu'un l'utilise déjà, la connexion est refusée : c'est ce qui
  empêche deux tablettes de modifier la même fiche.
- **Débloquer** : le meneur peut libérer les personnages depuis le lobby des terminaux.
- **Quitter** (bouton en bas, à droite) libère le personnage pour quelqu'un d'autre.

> [!TIP]
> **Ajoutez le Hub à l'écran d'accueil.** Sur mobile, cela le lance en plein écran, sans barre
> d'adresse — c'est ce qui le fait ressembler à une application.

---

## 🧭 Les sept onglets, et les quatre panneaux

La barre du bas donne accès aux sept onglets et aux quatre panneaux. Dans chaque onglet,
les sept onglets affichent leur nom sur deux rangées en portrait, une sur grand écran ;
**Fiche**, **Notes**, **Messages** et **Quitter** occupent la rangée suivante.

| Onglet | Ce qu'on y trouve |
| :--- | :--- |
| **Direct** | Ce que le meneur projette en ce moment : PNJ, lieux, images de scène. C'est l'écran par défaut. |
| **Archives** | Les **indices** révélés par le meneur, avec leur image. |
| **PNJ** | Le trombinoscope — tous les personnages marqués « visibles pour les joueurs ». |
| **Lieux** | L'**Atlas** de la campagne : les lieux découverts, à rouvrir quand on veut. |
| **Inventaire** | Le sac du personnage : donner, jeter, consulter. |
| **Cartes** | Les cartes tenues en main (Deck-OS). **Une pastille rouge compte les cartes qu'on vous tend.** |
| **Modules du jeu** | Les outils ouverts à votre personnage par le meneur : MU/TH/UR et le détecteur pour Alien, LCARS pour Star Trek. Touchez la carte pour l’ouvrir et **Retour aux modules** pour revenir. Sans autorisation : **« Aucun module ouvert par le meneur. »** |

| Bouton | Ce qu'il ouvre |
| :--- | :--- |
| **Fiche** | La fiche de personnage complète, au format du jeu |
| **Notes** | Les notes privées du joueur et son feedback de séance au meneur |
| **Messages** | La messagerie, avec le compte des non-lus |
| **Quitter** | Libère le personnage, après confirmation |

Avec **LCARS**, les consoles dépendent des postes attribués par le meneur. Sélectionnez un
contact, système, canal, itinéraire ou dossier, puis proposez votre intervention. Le résultat
arrive après arbitrage dans vos interventions privées. **Partager à l’équipage** n’est proposé
que si le meneur l’autorise. Au Commandement, vous pouvez transmettre des ordres ; leurs
destinataires peuvent **Accuser réception**. Les rapports peuvent contenir une image, un son
ou une vidéo privée. Les alertes et décomptes apparaissent sur les écrans concernés ; seul
l’appareil choisi par le meneur diffuse le son après **Activer le son**. Gardez LCARS ouvert
et réactivez le son après une veille ou une suspension. Les vidéos restent muettes ailleurs
et se lancent volontairement ; les anciennes annonces ne sont pas rejouées au retour en ligne.
[Parcours complet Star Trek](54-Jeu-Star-Trek.md).

Sur un petit écran, faites défiler la zone centrale pour passer de l’instrument au formulaire.
Si un module ne peut plus s’afficher, **Retour aux modules** reste disponible ; revenez à la
liste puis rouvrez-le. Quitter la campagne ou terminer la séance retire les anciens accès.

> 🔎 **Cette page ne décrivait aucun de ces onglets** — ni les indices, ni l'Atlas, ni les cartes en
> main, qui sont pourtant l'essentiel de ce qu'un joueur touche. Ajoutés le 2026-09-04.

**Archives**, **PNJ** et **Lieux** gardent leur titre et les commandes au-dessus de la liste.
Les noms peuvent revenir à la ligne. Faites défiler la liste pour retrouver une entrée,
puis touchez-la : son image et son texte s'ouvrent dans un lecteur avec **Fermer** en haut.
Le texte long défile sans déplacer ce bouton.

Dans **Modules du jeu**, un retrait d’accès ou une déconnexion ferme l’instrument et arrête ses sons.
Les dialogues restent liés au personnage ; changer de PJ efface l’ancienne vue de la tablette.
Pour MU/TH/UR, **Activer le son** autorise la lecture locale ; la bande-son d’alerte ne joue que sur
l’appareil choisi pour la diffusion. Les autres tablettes gardent le décompte visuel.
Vous pouvez envoyer plusieurs questions avec `/M votre question` : chacune reste en attente
du traitement du meneur, même si vous utilisez **CLEAR**. Un piratage peut attendre en parallèle.
Vos demandes restent privées à votre personnage et au MJ. Le classement des dossiers et les
préréglages du détecteur se préparent depuis le pupitre MJ.

Le **Détecteur de mouvement** se reçoit séparément de MU/TH/UR. Le meneur démarre et règle
le scan ; les PJ autorisés voient les mêmes contacts. Touchez **Activer les bips ici** pour
les entendre sur cet appareil, ou **Couper les bips** pour le garder muet. Un onglet masqué se tait.
Revenir dans l’instrument après une fermeture ou une déconnexion demande de réactiver les bips.
Le radar respecte la préférence de mouvements réduits et n’écrit aucun Stress sur votre fiche.

Avant la première séance Alien, essayer le clavier ouvert, la rotation, une coupure Wi-Fi
et la veille sur chaque appareil. La [fiche de recette iPad/iPad Air/Samsung/smartphone](../Planning/2026-10-16-recette-materielle-alien.md)
donne les gestes et résultats à relever avec le meneur, y compris le transfert du son d’alerte.

![Les indices révélés restent consultables dans les Archives](captures/tablette-des-joueurs-archives.jpg)

---

## 👁️ Ce qui s'affiche tout seul

### L'horloge et les jauges de tension

Sur **Direct**, elles apparaissent au-dessus de la projection en portrait, à sa droite en
paysage ; **quand rien n'est projeté, elles prennent toute la largeur** (depuis le 2026-12-08 : la
zone de projection restait affichée, vide). **Chacune suit son réglage dans Clock-OS** (depuis le 2026-12-07) : l'horloge, le minuteur
et chaque jauge se montrent ou se cachent séparément. L'horloge et le minuteur sont montrés par
défaut ; une jauge neuve naît cachée.

La tablette dessine **le même instrument que le meneur** — terminal, cadran solaire, sablier, roue
des heures… —, réduit à la place qu'il a, aux couleurs du thème du jeu ; avec l'instrument neutre,
elle adopte le thème choisi par le meneur — Moderne, Cyberpunk ou Old Style. *Sur une tablette, la
roue de Rêve de Dragon porte des chiffres, pas les noms des heures : le calendrier n'y voyage pas.*

⚠️ **Une jauge ouverte aux joueurs** l'est avec son nom et son compte. Voir le
[guide de Clock-OS](./36-Clock-OS-horloges-et-jauges.md).

### Ce que le meneur projette

Dès qu'il projette un PNJ, un lieu ou une image, l'onglet **Direct** l'affiche — sans aucune action
du joueur. Sans projection, la zone n'apparaît pas. Plusieurs éléments s'organisent en grille, et un même personnage projeté par deux
chemins n'apparaît qu'une fois.

Les **Chroniques de séance** montrent le résumé public du meneur. Un texte long se lit en
faisant défiler ce panneau. La navigation reste accessible pendant la lecture.

![Direct en paysage : projection à gauche, horloges et chroniques à droite, navigation en bas](captures/tablette-des-joueurs-direct.jpg)

### Les jets de dés

Un jet projeté s'affiche en plein écran pendant cinq secondes. →
[Guide de la projection des dés](./35-Projeter-un-jet.md)

### Le meneur te demande un jet — 11/11/2026

Quand le meneur demande un jet à **ton** personnage, une bannière l'annonce : « Le meneur te
demande un jet », le jet en grand (« Agilité + Mobilité »), ce qu'il a fixé (difficulté,
modificateur), et un gros bouton **Lancer**. Fiche fermée, elle paraît en haut de l'écran ;
fiche ouverte, entre son en-tête et ses onglets.

- **Lancer** ouvre « Lancer un test » **déjà composé**. Tu peux encore ajouter ce que ton jeu
  permet, puis tu lances : le résultat part au meneur, et la bannière devient « Jet envoyé au
  meneur ✓ » quelques secondes.
- À Cthulhu Hack, c'est le bouton de la **Sauvegarde demandée** qui porte la mention
  « demandée » ; le meneur la lance, comme toujours.
- Si le meneur annule, la bannière disparaît. Si la tablette se recharge, la demande revient.
- Aucune autre tablette ne la voit. Et un jet que le meneur lance **en caché** ne s'affiche nulle
  part ici : rien ne dit qu'il a eu lieu.

> À photographier sur tablette : la bannière n'a pas encore sa capture dans ce guide.

### Le combat

Dans chaque onglet, le bouton **Initiative** dans la barre du haut ouvre l'ordre du combat.
**Fermer** revient à la projection. Les adversaires invisibles ou cachés ne figurent pas
dans cette liste.

### Le signal de voix

Une barre lumineuse en bas de l'écran réagit à la voix du meneur — de quoi savoir qui parle dans le
noir.

### L'état de la connexion

Une icône Wi-Fi en haut à droite dit si la tablette est synchronisée.

---

## 💬 Les messages

- **Privé** : un message à un joueur n'arrive **que sur sa tablette** ; un message au meneur, que
  chez le meneur. **Tous** part à toute la table.
- **Le fil revient** : une tablette mise en veille, rechargée ou reconnectée retrouve ses messages
  de la campagne — **les siens seulement**. Le meneur les garde, d'une séance à l'autre.
- Le meneur **ne lit pas** ce que deux joueurs se disent : GM-OS le garde pour vous le rendre, sans
  le lui montrer.

> ⛔ **Avant le 2026-10-12, les messages disparaissaient** — souvent tous d'un coup, au moindre
> rechargement de la page — et **chaque tablette recevait les messages privés des autres**, cachés
> seulement à l'affichage. Les deux sont corrigés.

---

## 🛠️ Côté meneur : le lobby des terminaux

Dans les paramètres, le lobby montre en temps réel qui est connecté, avec quel personnage, et la
qualité du signal.

- **Vider les déconnectés** — nettoie la liste des anciens terminaux.
- **Éjecter tout** — déconnecte tout le monde et **libère tous les personnages**. C'est le remède
  quand quelqu'un est bloqué sur une fiche qu'il n'utilise plus.
- Le diagnostic donne l'adresse IP locale et l'état du serveur, sur le **port 3001**.

---

## 🔧 Dépannage

| Problème | Ce qu'il faut regarder |
| :--- | :--- |
| **« Accès refusé : personnage déjà connecté »** | Une autre tablette le tient. Le meneur libère depuis le lobby (*Éjecter tout*), ou le joueur d'avant clique sur *Quitter*. |
| **« Accès refusé : cet appareil est déjà enregistré »** | La tablette porte l'identifiant d'un appareil déjà inscrit, mais pas son jeton de reprise (stockage du navigateur effacé, ou copié d'un autre appareil) : le serveur la refuse, pour qu'aucune tablette ne se fasse passer pour une autre. Touchez **« Se présenter comme une nouvelle tablette »** : elle prend un nouvel identifiant et se réinscrit. Avant le 2026-10-22, ce refus ne s'affichait pas : la tablette restait sur « Aucun PJ détecté ». |
| **Le QR code ne mène nulle part** | Les deux appareils ne sont pas sur le même Wi-Fi. Vérifiez l'adresse affichée sous le code. |
| **Pas d'horloge sur la tablette** | Le meneur l'a cachée dans Clock-OS (le bouton 🖥️ du visualiseur). Depuis le 2026-12-07, ce bouton ne cache plus que l'horloge : le minuteur et chaque jauge ont leur propre réglage. |
| **Les images n'arrivent pas** | Elles passent par le port 3001. Une tablette connectée sur le port du serveur de développement ne les verra pas. |
| **L'onglet Cartes clignote** | On vous tend une carte : ouvrez-le pour l'accepter ou la refuser. |
| **« Saisie du signal » tourne longtemps après « Éjecter tout »** | Corrigé le 2026-10-12 : l'écran attendait 1,5 s de calme, et chaque tablette qui se reconnectait relançait l'attente des autres. Si ça recommence, notez la ligne **Active Session** du panneau « HUB SYNC DEBUG », en bas à gauche, et dites-la au développeur. |
| **Les messages ont disparu après une veille** | Ils reviennent à la reconnexion : attendez que la tablette se reconnecte. S'ils ne reviennent pas, le meneur a peut-être changé de campagne — le fil est celui de la campagne ouverte. |

---

## 💡 Placer la tablette

> [!TIP]
> **Au centre** si elle sert d'horloge commune et de compteur de tension. **Devant chaque joueur**
> si chacun tient sa fiche et son inventaire. Les deux usages n'ont pas la même position, et le Hub
> sert les deux.

Pour les longues séances, gardez-la branchée : l'écran reste allumé.

---

*Guide refait le 2026-09-04, code à l'appui. Retiré : le chemin de connexion, qui n'existait pas ;
une section entière déformée par des marques de fusion (`+` en début de ligne) et numérotée à
l'envers ; et une promesse de « 60 FPS sous Tauri v2 » — **GM-OS ne tourne pas sous Tauri**, mais
sous Electron, et personne n'a jamais mesuré ces images par seconde. Ajouté : les six onglets et
les quatre panneaux, qui n'étaient décrits nulle part.*

*Relu le 2026-10-03 : le QR code est aussi dans les Paramètres refondus. Captures de la campagne de
démonstration.*

*Relu le 2026-10-06 : J1 intégré (accueil, Direct, Inventaire, Cartes et fiche).
Navigation nommée, actions accessibles après défilement, PV transmis au meneur,
réserves tactiles et horloge reçue dès la connexion. Vérifié avec la campagne de démonstration.*

*J2, 2026-10-06 : Archives, PNJ, Lieux, messagerie, notifications et Notes/Feedback réagencés.
La navigation reste nommée dans les six onglets ; les lecteurs gardent leur sortie visible.*

*Relu le 2026-10-07 pour T5 : halos et focus intérieur contrasté suivent le thème du PC,
graphismes légers et réduction des animations respectés. Captures de démonstration
régénérées et regardées ; les essais sur les vrais appareils restent en T6.*

*Relu le 2026-10-15 : modules Alien, détecteur partagé et bips locaux vérifiés hors ligne,
puis avec Electron et deux sessions Edge sur le même PC. Les appareils physiques restent à essayer.*
*Ajout relu le 2026-10-16 : questions MU/TH/UR en file privée, CLEAR, préparation MJ et recette matérielle sur les quatre appareils de David.*

*Complément du 2026-10-16 : LCARS L1–L7 logiciel, postes attribués, rapports et médias privés,
ordres et diffuseur sonore unique. Recette automatique à six formats ; appareils réels non testés.*
