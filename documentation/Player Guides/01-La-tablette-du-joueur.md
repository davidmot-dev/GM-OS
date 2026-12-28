# 📱 La tablette du joueur

Pendant la partie, votre tablette (ou votre téléphone) affiche votre personnage, ce que le meneur
montre à la table, et les outils de votre jeu. Ce guide explique tout ce qui est commun à tous les
jeux. Chaque jeu a ensuite **sa propre page**, qui dit ce qui change pour lui : voir
l'[index des guides des joueurs](./00-Index.md).

> Ce guide s'adresse aux **joueurs**. Le meneur trouvera l'installation, le lobby des terminaux et
> les réglages côté GM-OS dans le [guide du Tablet Hub](../User%20Guides/61-Tablette-des-joueurs.md).

---

## 1. Se connecter

1. Rejoignez **le même Wi-Fi** que l'ordinateur du meneur.
2. Le meneur affiche un **QR code**. Scannez-le avec l'appareil photo de la tablette.
3. Si le scan échoue, tapez **l'adresse écrite sous le QR code**, en entier. Elle ressemble à
   `http://192.168.x.x:3001/?window=tablet&sync=3001`. Recopiez celle de l'écran, pas cet exemple :
   le second nombre change d'une installation à l'autre.

> [!TIP]
> **Ajoutez la page à l'écran d'accueil** (menu du navigateur › *Ajouter à l'écran d'accueil*).
> Elle s'ouvre alors en plein écran, comme une application, et vous n'aurez plus à scanner.

### « Qui es-tu ? »

La tablette affiche les personnages **présents à cette séance**, chacun avec le nom de son joueur.
Touchez la carte du vôtre.

- **Un personnage ne se joue que sur un appareil à la fois.** S'il est déjà pris, la tablette
  refuse : demandez au meneur de le libérer.
- Vous ne voyez pas votre personnage ? Le meneur ne l'a pas mis dans le groupe de la séance.
- **Quitter la session**, en haut, vous fait sortir avant d'avoir choisi (avec confirmation).

![L'accueil : les personnages de la séance](captures/tablette-des-joueurs.jpg)

---

## 2. L'écran, d'un coup d'œil

**En haut**, trois repères :

| Repère | Ce qu'il dit |
| :--- | :--- |
| **Connecté** (vert) / **Déconnecté** (rouge, clignotant) | Si la tablette reçoit bien la partie. Orange : la liaison est lente. |
| **Mode Qualité** / **Mode Performance** | Touchez pour alléger les effets visuels sur un appareil ancien ou une batterie faible. Grisé : l'appareil a été réglé automatiquement. |
| **Initiative** | Paraît seulement pendant un combat. Ouvre l'ordre du tour : la carte rouge « **À toi** » dit qui agit. **Fermer** pour revenir. Les adversaires cachés n'y figurent pas. |

**En bas**, la barre de navigation : sept onglets, puis quatre boutons.

| Onglet | Ce qu'on y trouve |
| :--- | :--- |
| **Direct** | Ce que le meneur projette en ce moment (PNJ, lieu, image, vidéo), les horloges et jauges qu'il vous montre, et les **Chroniques de séance** (son résumé public). C'est l'écran d'arrivée. |
| **Archives** | Les **indices** révélés, avec leur image. Ils y restent : c'est la mémoire de l'enquête. |
| **PNJ** | Le trombinoscope : les personnages que le meneur a rendus publics. |
| **Lieux** | L'Atlas : les lieux et cartes découverts. On peut y **mesurer une distance** (voir § 8). |
| **Inventaire** | Votre sac : consulter, **Donner**, **Jeter**. |
| **Cartes** | Les paquets ouverts aux joueurs et votre main. Une **pastille rouge** compte les cartes qu'on vous tend. |
| **Modules du jeu** | Les outils propres à votre jeu que le meneur vous a ouverts (terminal, radar, console de passerelle…). |

| Bouton | Ce qu'il ouvre |
| :--- | :--- |
| **Fiche** | Votre fiche de personnage, et le panneau pour **lancer les dés** |
| **Notes** | Vos notes privées et votre avis sur la séance |
| **Messages** | La messagerie, avec le nombre de messages non lus |
| **Quitter** | Libère votre personnage (avec confirmation) |

Dans chaque onglet, faites défiler la liste ; les boutons d'action restent accessibles au-dessus
de la barre du bas. Touchez une entrée (indice, PNJ, lieu, objet) pour l'ouvrir en grand, puis
**Fermer**.

![Direct, en paysage : les repères du haut, l'horloge, les Chroniques de séance et la barre du bas (rien n'est projeté à ce moment)](captures/tablette-des-joueurs-direct.jpg)

| | |
| :---: | :---: |
| ![Archives : les indices révélés](captures/tablette-des-joueurs-archives.jpg) | ![PNJ : le trombinoscope des personnages rendus publics](captures/tablette-des-joueurs-pnj.jpg) |
| *Archives* | *PNJ* |
| ![Lieux : l'Atlas des lieux découverts et leurs plans](captures/tablette-des-joueurs-lieux.jpg) | |
| *Lieux* | |

---

## 3. Votre fiche

Le bouton **Fiche** ouvre votre personnage, avec jusqu'à quatre onglets selon le jeu :

| Onglet | Ce qu'il contient |
| :--- | :--- |
| **Vue synthétique** | Le portrait, l'état de santé, les valeurs de la fiche par section, la description, vos notes et l'inventaire en texte libre. C'est l'onglet d'arrivée. |
| **Lancer un test** | Le panneau de jet de votre jeu (§ 4). Absent si votre jeu ne fait pas lancer les joueurs. |
| **Ma fiche** | La vraie fiche du jeu, avec sa mise en page, ses cases et son fond. Elle se charge la première fois qu'on l'ouvre : comptez quelques secondes. |
| **Fiche du groupe** | Seulement dans les jeux qui ont un personnage commun à la table (la Cabale de NOC, la Maison de Dune). Son nom est celui du groupe. |

**Retour**, en haut à gauche, referme la fiche.

### Ce qui se synchronise

- Une blessure ou une dépense notée par le meneur **apparaît chez vous tout de suite**, sans
  recharger.
- Ce que vous écrivez dans **Ma fiche** part chez le meneur. Entre la tablette et l'ordinateur du
  meneur, **la dernière modification gagne** ; un champ que vous videz n'efface pas une valeur
  connue.
- La **Description**, les **Notes Perso** et l'**Inventaire** de la vue synthétique s'enregistrent
  quand vous quittez le champ. *Les Notes Perso sont le même texte que le bouton **Notes**.*
- Les **boutons de points de vie** de la vue synthétique ajustent vos PV et préviennent le meneur.
  Ils n'existent que dans les jeux qui comptent des points de vie.

### Les réserves communes

Certains jeux ont des réserves qui appartiennent à **toute la table** : l'Impulsion de Dune et de
Star Trek, la réserve collégiale de Pénombre, la Jauge de Traque de Nephilim… Elles s'affichent
**sous l'en-tête de la fiche**, au même endroit pour tout le monde.

- Une réserve **avec** boutons **+** et **−** se manipule depuis votre tablette ; décidez-le
  ensemble, la table entière la voit bouger.
- Une réserve **sans** boutons est seulement montrée : c'est le meneur qui la tient (la Menace,
  par exemple).

![La fiche d'un personnage de jeu générique : portrait, points de vie, valeurs, description et notes. Un jeu avec un pilote ajoute ses onglets en haut](captures/tablette-des-joueurs-fiche.jpg)

---

## 4. Lancer un test

L'onglet **Lancer un test** de votre fiche est **le même panneau que chez le meneur** : mêmes dés,
même calcul, même règle. Il se lit en étapes numérotées.

1. **Composer** : choisissez sur votre fiche les valeurs qui comptent (une compétence, un
   attribut…). Le calcul s'affiche dessous ; ce qui manque est écrit.
2. **Préparer** (si votre jeu y a quelque chose) : difficulté, modificateur, avantage, ce que vous
   dépensez avant le jet.
3. **Lancer les dés** : les dés que vous achetez s'il y en a, puis **Lancer**. Le bouton reste gris
   tant qu'un choix obligatoire manque.
4. **Résultat** : le verdict, les dés (nommés quand ils ont un rôle : Stress, Critique,
   Complication…), puis ce que le jeu permet **après** le jet (relancer, forcer, dépenser un point…).

Sous le panneau viennent les **cartes de votre jeu** (santé, stress, corruption, tour de combat…).
Elles se replient d'un toucher ; une carte repliée le reste sur cette tablette.

**Ce que devient votre jet** : il part chez le meneur, s'inscrit au journal de la séance, et
s'affiche à la table comme tout jet. Ce que le jet dépense sur votre fiche (un point d'héroïsme,
de l'Égo, un jeton…) s'écrit sur votre fiche.

> ⚠️ **Certaines décisions restent au meneur**, même quand elles suivent votre jet : infliger des
> dégâts à une cible, valider une conséquence, trancher une opposition contre un PNJ. Le panneau le
> dit (« Le meneur lit la ligne dans la table », « à confirmer par le meneur »). C'est normal : la
> tablette propose, le meneur arbitre.

### Le meneur vous demande un jet

Une bannière apparaît — en haut de l'écran, ou en haut de votre fiche si elle est ouverte :
« **Le meneur te demande un jet** », le jet en grand (« Agilité + Mobilité »), la difficulté et le
modificateur qu'il a fixés, et un gros bouton **Lancer**.

- **Lancer** ouvre « Lancer un test » **déjà composé**. Vous pouvez encore ajouter ce que votre jeu
  permet (dés achetés, avantage…), puis vous lancez.
- La bannière devient « **Jet envoyé au meneur ✓** » quelques secondes.
- Seule votre tablette la voit. Si le meneur annule, elle disparaît. Si la tablette se recharge,
  la demande revient.

### Les jets que vous ne verrez pas

Le meneur peut lancer **en caché** : rien ne s'affiche sur les tablettes, et rien ne dit qu'un jet
a eu lieu. Ce n'est pas une panne.

### Un jet projeté à la table

Quand un jet est montré à toute la table, il occupe votre écran **cinq secondes** (« Séquence du
Destin »), avec le total, les dés et le verdict, puis s'efface. La tablette vibre si l'appareil le
permet.

---

## 5. Vos cartes

L'onglet **Cartes** sert aux jeux qui jouent avec des paquets (Torg, par exemple) et aux paquets
que le meneur ouvre pour une scène.

- **Piocher** : touchez le dos d'un paquet ouvert. « Restant » dit ce qui reste dans la pioche.
- **Jouer** : la carte part sur la table.
- **Donner à** : choisissez un autre personnage qui tient une tablette. Il peut **Accepter** ou
  **Refuser** ; en attendant, votre carte est grisée.
- Touchez une carte pour la voir en grand, avec son texte s'il y en a un ; touchez à nouveau pour fermer.
- Une carte **scellée** reste anonyme, même pour vous.
- Dans certains paquets, un tarot par exemple, une carte peut sortir à l'envers : son image est retournée et
  la mention **Inversée** l'accompagne. Son sens change son interprétation ; il ne bouge pas tant qu'elle est en main.

![La main et la pioche](captures/tablette-des-joueurs-cartes.jpg)

---

## 6. Les modules du jeu

Certains jeux ont des outils à eux : le terminal MU/TH/UR et le détecteur de mouvement d'Alien,
les consoles LCARS de Star Trek, les Terres Médianes du Rêve de Rêve de Dragon… Ils arrivent dans
l'onglet **Modules du jeu**.

- **C'est le meneur qui ouvre l'accès**, personnage par personnage, pendant la séance. Sans accès,
  l'onglet dit « **Aucun module ouvert par le meneur.** »
- Touchez **Ouvrir …** pour entrer dans un module ; **Retour aux modules** pour revenir à la liste.
- Ce que vous y voyez est **votre** vue : un autre joueur peut voir autre chose, et ce que vous y
  demandez reste entre vous et le meneur, sauf si le module dit le contraire.
- **Le son** : un module sonore demande de toucher **Activer le son** (ou **Activer les bips
  ici**) sur cet appareil. Après une veille ou une reconnexion, réactivez-le.
- Si le meneur retire l'accès, ou si la séance se termine, le module se ferme et ses sons
  s'arrêtent.
- « Le module n'a pas pu s'afficher » : revenez à la liste et rouvrez-le.

La page de votre jeu détaille chaque module.

---

## 7. Messages, notes et avis de séance

### Messages

- **Tous les Joueurs** : le canal du groupe et des annonces du meneur.
- **Le meneur** : vos échanges privés avec lui.
- **Un autre joueur** : un canal privé à deux. **Le meneur ne lit pas** ces échanges.

Entrée envoie, Maj + Entrée passe à la ligne. Un message reçu pendant que vous êtes ailleurs
s'annonce en bas de l'écran cinq secondes : touchez l'annonce pour l'ouvrir. Après une veille ou
un rechargement, vos messages reviennent (les vôtres seulement).

![La messagerie ouverte sur le canal du meneur : votre message, sa réponse, et la saisie en bas](captures/tablette-des-joueurs-messages.jpg)

### Notes

Le bouton **Notes** ouvre vos notes privées. Elles s'enregistrent seules, une seconde et demie
après votre dernière frappe (**SYNCHRO…** puis **À JOUR**). Elles appartiennent à votre personnage
et vous suivent d'une séance à l'autre. **Le meneur peut les lire** ; les autres joueurs, non.

L'onglet **Feedback MJ** recueille votre avis sur la séance : trois notes en étoiles (plaisir de
jeu, histoire, combat/action), un commentaire, puis **Transmettre au MJ**. **Modifier mon
feedback** permet d'y revenir.

| | |
| :---: | :---: |
| ![Les notes privées, enregistrées seules](captures/tablette-des-joueurs-notes.jpg) | ![Le Feedback MJ : trois notes en étoiles et un commentaire](captures/tablette-des-joueurs-feedback.jpg) |
| *Notes privées* | *Feedback MJ* |

---

## 8. Mesurer une distance sur une carte

Dans **Lieux**, ouvrez une carte. Si le meneur lui a donné une échelle, un bouton **Mesurer**
apparaît.

1. Touchez **Mesurer**, puis **deux points** de la carte.
2. La règle se trace et donne la distance, puis **la portée selon votre jeu** : « 34 m — Moyenne
   (−2) ». La mention « Selon le jeu de *votre personnage* » rappelle quelles règles sont lues.
3. Un troisième toucher recommence. Échap (ou refermer) range la règle.

La mesure **reste sur votre tablette** : elle n'est envoyée à personne. Selon les jeux, la portée
dépend de l'arme ou se choisit au pupitre du meneur : la page de votre jeu le précise.

---

## 9. L'inventaire

- **Donner** : choisissez un personnage. L'objet passe **en attente** (icône d'horloge) et ne
  change de main qu'une fois l'échange validé ; le destinataire est prévenu.
- **Jeter** : confirmation demandée, puis l'objet disparaît, de votre sac comme de la fiche que
  voit le meneur.
- Touchez un objet pour le voir en grand.

![Le sac : un objet, sa quantité, sa description, Donner et Jeter](captures/tablette-des-joueurs-inventaire.jpg)

---

## 10. Ce que la tablette ne vous montrera jamais

Rien de ce qui suit n'est envoyé à votre appareil, même caché :

- les **secrets de séance** et les notes du meneur ;
- les **jets cachés** ;
- les **jauges** et horloges que le meneur n'a pas rendues publiques ;
- les **adversaires invisibles** ou cachés de l'initiative ;
- les **sections réservées au meneur** de votre propre fiche (le Fluide de Maléfices, par
  exemple) ;
- les **messages privés** échangés entre deux autres joueurs ;
- dans les modules, ce que le meneur n'a pas publié.

---

## 11. La tablette de la table

Le meneur peut poser une tablette de plus au centre, en **Écran de table** : l'ordre du tour, les
jauges, le minuteur et l'heure du monde, en grand. Ou en **Appareil de table**, pour un module
partagé par tout le groupe (le détecteur M314 d'Alien). Elle ne montre que ce que tous les joueurs
ont le droit de voir ; vous n'avez rien à y régler.

---

## 12. En fin de séance : Quitter

Touchez **Quitter** (en bas à droite) puis confirmez. Votre personnage est **libéré** pour la
prochaine fois. Sans cela, il reste verrouillé sur votre appareil, et le meneur devra le débloquer.

---

## 13. Quand quelque chose ne va pas

| Ce que vous voyez | Ce qu'il faut faire |
| :--- | :--- |
| **« Accès refusé : personnage déjà connecté »** | Une autre tablette le tient. Celui qui l'avait touche **Quitter**, ou le meneur libère les personnages. |
| **« Accès refusé : cet appareil est déjà enregistré »** | Touchez **« Se présenter comme une nouvelle tablette »**. |
| **La campagne s'appelle « The Eternal Quest »** | La tablette ne parle pas au bon serveur : rescannez le QR code du meneur. |
| **Rien ne bouge, l'icône dit « Déconnecté »** | Vérifiez le Wi-Fi ; attendez quelques secondes ; sinon rechargez la page. Vos messages et vos demandes de jet reviennent. |
| **Pas d'horloge sur Direct** | Le meneur ne la montre pas aux joueurs. |
| **Le module a perdu son son** | Touchez de nouveau **Activer le son** (ou les bips) : une veille le coupe. |
| **L'onglet Cartes clignote** | On vous tend une carte : ouvrez l'onglet pour accepter ou refuser. |
| **Ma fiche reste vide quelques secondes** | Elle charge son fond de page la première fois. Patientez. |
| **« Ce personnage n'est plus un personnage joueur… »** | Le meneur l'a fait passer parmi les PNJ pendant que vous le teniez. Choisissez un autre personnage, ou parlez-en avec lui. |

---

*Guide des joueurs écrit le 2026-12-14 à partir du code de la tablette (`src/components/TabletHub.tsx`,
`src/components/hub/`) et des guides du meneur 61 à 64. Les captures sont celles de la campagne de
démonstration ; aucun essai sur tablette réelle n'a été refait pour cette page.*
