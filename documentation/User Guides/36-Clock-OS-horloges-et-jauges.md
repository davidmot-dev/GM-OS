# Clock-OS

Clock-OS fait deux choses qui n'ont l'air d'en être qu'une : il **affiche le temps** — réel, figé,
compté à rebours, ou celui d'un calendrier inventé — et il tient vos **jauges de tension**, ces
horloges de *Blades in the Dark* qui montent pendant que les joueurs hésitent.

L'écran est en deux colonnes : à gauche la **configuration** (le mode de temps, les **instruments**,
le thème), le **minuteur** et la création d'une **nouvelle jauge** ; à droite **l'heure et le
minuteur côte à côte**, et dessous la **grille des jauges**.

![Clock-OS : à gauche la configuration, le minuteur et la nouvelle jauge ; à droite l'heure et trois jauges de tension](captures/module-horloge-temps.jpg)

Chaque jauge montre son pourcentage, son nom, ses segments, le **pas par scène**, et **−** / **+**.
Tout le reste vit dans son menu **⋮ — Réglages de la jauge** : la **forme**, le **sens**, le
**rappel au bout**, **Remplir**, **Sur l'Ulanzi**, **Vue par les joueurs**, la couleur sur
l'afficheur, et la suppression. *Une rangée de dix icônes sans nom sous chaque carte a laissé la place à un menu
(refonte, 2026-10-02).*

---

## ⚠️ La chose à savoir avant de créer une jauge

**Chaque jauge décide si les joueurs la voient — et une jauge neuve naît fermée.**

Sur chaque jauge, la ligne **Vue par les joueurs** de son menu **⋮** — l'œil — décide si elle part
sur le Player Hub, sur les tablettes et sur l'afficheur de table ; ce qui est fermé ne quitte pas
votre écran.

> ⭐ **Trois choses se montrent chacune, depuis le 2026-12-07** : l'**horloge** (le bouton 🖥️ en
> haut à droite du visualiseur), le **minuteur** (le bouton 🖥️ du titre de la section Minuteur) et
> **chaque jauge** (son œil). Cacher l'horloge ne cache plus ni le minuteur ni les jauges. *Avant,
> le bouton de l'horloge était un interrupteur général : l'éteindre pour garder l'heure pour soi
> éteignait aussi toutes les jauges, sur tous les écrans.*

| L'œil | Ce que ça veut dire |
| :--- | :--- |
| 👁️ doré | Les joueurs la voient, sur tous leurs écrans |
| 👁️‍🗨️ éteint | Elle n'existe que pour vous — vous pouvez la nommer « Le traître frappe » |

> ⚠️ **Une jauge que vous créez aujourd'hui naît fermée**, et s'ouvre d'un clic. *Ouvrir est un
> geste, refermer est un regret* : une jauge qu'on vient de poser porte souvent un nom qui en dit
> trop. **Les jauges créées avant le 2026-09-04 restent ouvertes** — elles l'étaient hier, elles le
> sont encore, et rien n'a bougé sur les écrans de vos joueurs.

> 🔎 **Les laisser ouvertes reste un bon parti** — dans *Blades in the Dark*, les horloges sont
> publiques, et c'est précisément ce qui les rend angoissantes. Le choix est désormais à vous, jauge
> par jauge, au lieu d'être tout ou rien.

---

## ⭐ Chaque campagne a son Clock-OS — 13/12/2026

**Clock-OS suit la campagne ouverte.** Ouvrir une autre campagne range l'horloge de celle que vous
quittez et sort la sienne ; y revenir vous rend tout comme vous l'aviez laissé. *Avant, un seul
Clock-OS servait toutes les campagnes : les jauges d'une partie restaient affichées dans l'autre, et
les tablettes recevaient les jauges publiques d'une autre table.*

| Ce qui suit la campagne | Ce qui reste commun |
| :--- | :--- |
| Les **jauges**, avec tous leurs réglages (forme, sens, pas par scène, rappel, œil, Ulanzi) | La **bibliothèque des calendriers** : un calendrier chargé ou créé dans l'Atelier sert dans toutes les campagnes |
| Le **mode de temps**, l'**heure** ou la **date du monde**, et le **calendrier choisi** | |
| Le **minuteur** : sa durée, ce qui reste, son libellé, sa sonnerie | |
| Ce que les joueurs voient de l'**horloge** et du **minuteur** | |
| Les **instruments** choisis, le **disque des aspects** et le **thème** | |

- **Le minuteur se met en pause** quand vous quittez sa campagne. Il reprend où il en était quand
  vous y revenez, à l'arrêt : c'est vous qui le relancez.
- **Une campagne qui n'a jamais eu d'horloge démarre aux réglages d'usine** : aucune jauge, l'heure
  réelle, les instruments sur Automatique. Une campagne neuve ne recopie pas les réglages d'une
  autre.
- **Les joueurs ne voient que la campagne ouverte** : le Player Hub, les tablettes et l'afficheur
  reçoivent ses jauges publiques, jamais celles d'une autre.
- **Au premier lancement après cette mise à jour**, tout ce que Clock-OS tenait — vos jauges
  actuelles, votre heure, vos réglages — revient à la campagne ouverte à ce moment-là. Les autres
  campagnes démarrent aux réglages d'usine. Aucune jauge n'est perdue.

### Ce qui garde vos horloges

| Geste | Ce qui se passe pour Clock-OS |
| :--- | :--- |
| **Sauvegarde** complète ou automatique | Elle porte **les horloges de toutes les campagnes** et la bibliothèque des calendriers. *Avant le 13/12/2026, elle ne portait que l'heure.* |
| **Restaurer** une sauvegarde | Les horloges reviennent, et l'horloge affichée est celle de la campagne ouverte. Une sauvegarde d'avant le 13/12 ne rend que l'heure et n'efface aucune jauge ; une sauvegarde vide ne vide jamais un Clock-OS plein. Les calendriers de la sauvegarde s'ajoutent aux vôtres. |
| **Exporter** une campagne (`.gmos`) | L'archive emporte son horloge (minuteur arrêté) et **la définition de son calendrier** — pas toute votre bibliothèque. |
| **Importer** une campagne | Son horloge revient sous la campagne importée, y compris quand l'import en fait une copie. Son calendrier entre dans votre bibliothèque s'il n'y est pas ; un calendrier du même nom que vous avez déjà n'est pas remplacé. Une archive d'avant le 13/12 s'importe sans horloge : sa campagne démarre aux réglages d'usine. |
| **Rejouer** une campagne | La nouvelle partie garde les jauges préparées, **chacune revenue à son départ** (vide, ou pleine pour un consommable), rappels réarmés et minuteur remis ; l'heure et le calendrier restent. |
| **Supprimer** une campagne | Son horloge part avec elle (Clock-OS figure dans la liste de ce qui sera supprimé). Si c'était la campagne ouverte, Clock-OS repart aux réglages d'usine. Vos calendriers restent. |

- **La fin d'une scène n'use que les jauges de la campagne de cette scène**, et le bilan de clôture
  d'une séance relève les jauges de sa campagne, même s'il part après que vous en avez ouvert une
  autre.

---

## 🖥️ Les trois modes de temps, et le minuteur à côté

| Mode | Ce qu'il fait |
| :--- | :--- |
| **Temps Réel** | L'heure de votre ordinateur. Le mode par défaut, pour garder un œil sur l'heure de la pause. |
| **Statique** | Une date et une heure que vous fixez à la main, et qui ne bougent plus. Pour figer un moment. |
| **Fantastique** | Une date dans un calendrier inventé. |

> ⭐ **Le minuteur n'est plus un mode, depuis le 2026-12-07.** Il était le quatrième, et le prendre
> faisait disparaître l'heure. Il décompte maintenant **à côté** de l'heure — réelle, figée ou
> fantastique —, chez vous comme chez les joueurs, et paraît dès qu'une durée est réglée.

### Le minuteur

- Six raccourcis de durée : **1, 5, 10, 15, 30 et 60 minutes**.
- Un **message** libre — « Auto-destruction », « Arrivée des renforts » — affiché avec le décompte.
- **Départ**, **Pause**, et une remise à zéro.
- **Montré aux joueurs** par le bouton 🖥️ du titre de la section, indépendamment de l'horloge.
- Dans le dernier dixième de la durée (dix secondes au moins), l'affichage passe en alarme : un
  **⚠ « Alarme »** au coin et un contour en tirets, pour que l'alarme se voie sans la couleur ; à
  zéro, il devient rouge et sautille.
- **Une cloche sonne à zéro** — cinq harmoniques, quatre secondes. La clochette en haut de la
  section l'éteint et la rallume.

> ✅ **La sonnerie existe depuis le 2026-09-05.** Le moteur de cloche était écrit **en entier** et
> n'avait aucun appelant : aucune sonnerie n'existait nulle part dans GM-OS. Elle est allumée par
> défaut, *mais une sonnerie qu'on ne peut pas couper devient insupportable en trois séances* —
> d'où l'interrupteur, à côté du titre.
>
> Elle se tait toute seule dans deux cas : la clochette est éteinte, ou **le son général est
> coupé**. Si la table est au silence, une cloche est exactement ce qu'on ne veut pas.

> 🔎 **Le minuteur descend même quand vous quittez Clock-OS.** Ça n'a pas toujours été vrai : le
> battement vivait dans l'écran, et partir au cockpit le figeait — y compris sur les tablettes des
> joueurs, où un compte à rebours arrêté est pire qu'aucun, *parce qu'il est crédible*. Corrigé le
> 2026-08-30.

<!-- -->

> 🔎 **Un minuteur jamais lancé n'est pas un minuteur fini.** Les deux affichent `00:00` ; seul le
> second est rouge.

### Le mode fantastique

Un calendrier est un fichier JSON déposé dans `databases/calendars/`. GM-OS en livre **deux** :

- le **Calendrier d'Harptos** (Royaumes Oubliés) — 18 mois, dont les fêtes intercalaires, et des
  semaines de dix jours ;
- le **Calendrier de Rêve de Dragon** (`reve-de-dragon`, *depuis le 2026-10-24*) — douze mois
  lunaires de 28 jours, du Vaisseau au Château Dormant, 336 jours ; **douze heures draconiques de
  120 minutes**, nommées ; les saisons et les quatre phases de la lune en fêtes. Voir le
  [guide Rêves de Dragons](54-Jeu-Reves-de-Dragons.md).

Le format gère les mois de longueurs différentes, les **jours intercalaires**, les mois qui
n'existent que les **années bissextiles**, et un nombre d'heures par jour qui n'est pas forcément
vingt-quatre. Un calendrier peut **nommer ses heures** (`nomsDesHeures`, une par heure) : le cadran
garde le rang de l'heure en chiffres (« 03:45 »), la date se termine par son nom (« · Le Faucon »),
le pupitre la choisit dans une liste, et l'afficheur Ulanzi la dit en toutes lettres.

#### ⭐ La date du monde chez les joueurs — 13/12/2026

Votre poste **lit la date** avec le calendrier choisi et l'envoie toute prête aux écrans des
joueurs ; **le calendrier lui-même ne part jamais** (ni ses fêtes, ni leurs descriptions). Les
écrans des joueurs montrent donc ce que vous voyez, même s'ils n'ont aucun calendrier.

| Écran | Ce qu'il montre en mode fantastique |
| :--- | :--- |
| **Une tablette** | La même ligne que chez vous — jour de la semaine, date, fête du jour, nom de l'heure —, les chiffres de l'heure (l'heure nommée par son rang : « 03:45 » au Faucon) et, sous l'Astrolabe, la roue des heures nommées |
| **Le Player Hub** (votre ordinateur) | Pareil, et il suit un changement de calendrier ou de campagne fait après son ouverture |
| **L'Écran de table** (la Fire) | Le jour et le mois, l'heure et son nom à part ; sous l'Astrolabe, la roue des heures nommées. Pas la fête |
| **L'afficheur Ulanzi** | Inchangé : la date, la fête et le nom de l'heure en défilé |

- **L'horloge cachée aux joueurs, rien ne part** : ni la date, ni l'heure.
- **Changer la date, le calendrier ou la campagne** : les écrans suivent aussitôt, sans être rechargés.
- **Hors mode fantastique**, rien ne change : chaque écran lit l'heure réelle ou l'heure fixe.

> *Avant le 13/12/2026, une tablette n'avait pas le calendrier : en mode fantastique, elle lisait
> l'horodatage comme une date réelle (« samedi 3 octobre 2026 »), l'aiguille des minutes tournait
> en 60 minutes au lieu de 120, et la roue de Rêve de Dragon portait des chiffres. Le Player Hub
> gardait le calendrier de son ouverture.*

> ⚠️ **Corrigé le 2026-10-24 : une minute fait soixante secondes.** Clock-OS prenait la durée de
> l'heure pour la durée d'une minute ; c'était invisible à 60 minutes par heure, mais une heure de
> 120 minutes comptait soixante « minutes » de deux minutes. Harptos et tout calendrier à heures de
> 60 minutes ne changent pas.

Année, mois, jour et heure se règlent ensuite dans le panneau de gauche.

### ⭐ Créer un calendrier — l'Atelier

*Ajouté le 2026-09-15.* Jusque-là, la seule façon d'avoir un calendrier à vous était de **copier
`harptos.json` à la main** et de l'éditer au bloc-notes. C'est pourquoi il n'y en avait qu'un.

Le bouton 📅 **à côté de la liste des calendriers** ouvre l'Atelier.

| Dans l'Atelier | Ce que ça fait |
| :--- | :--- |
| **Jours par an**, en haut | Se recalcule à chaque frappe. **Le seul nombre qui compte vraiment.** |
| **Jours visés** | Facultatif. Affiche l'écart avec votre cible, et sert de consigne à l'IA. |
| **Les mois** | Nom, durée, « Fête » (jour hors calendrier), « Bissext. » ; flèches pour réordonner. |
| **Bissextile tous les** | Le cycle de VOTRE monde. **`0` = jamais.** |
| **Année de départ** | Où la chronique commence. Choisir le calendrier vous y pose. |
| **Composer d'après une description** | L'IA propose les mois ; elle **n'enregistre rien**. |

> ⭐ **Pourquoi la longueur de l'année est affichée en permanence.** C'est la somme de douze champs
> séparés, et personne ne l'additionne. *Un calendrier dont l'année fait 358 jours au lieu de 360 a
> l'air parfait champ par champ* — ça ne se voit qu'à la séance où vous annoncez « nous voyageons
> trois mois » et où les dates ne tombent pas juste.

> ⛔ **Certains calendriers sont REFUSÉS à l'enregistrement**, et ce n'est pas de la préciosité : un
> calendrier **sans mois**, ou dont le jour dure **zéro heure**, ne donne pas une date fausse — **il
> fige GM-OS**. L'horloge cherche l'année en bouclant, et ne s'arrête jamais. Le motif est toujours
> écrit en bas de l'écran.

> 💡 **L'édition à la main reste possible.** Les fichiers sont dans `databases/calendars/`, et un
> calendrier posé là est lu comme avant — mais s'il est mal formé, l'horloge refuse simplement de
> calculer une date plutôt que de se figer.

### ⭐ Déclarer des jours de fête

*Ajouté le 2026-09-15.* Il y a **deux sortes de jours de fête**, et elles ne servent pas à la même
chose.

| | Un mois « Fête » | Une fête déclarée |
| :--- | :--- | :--- |
| Ce que c'est | Un jour **hors calendrier** — il ne compte dans aucun mois | **Un jour d'un mois** qui porte un nom |
| Comment on l'écrit | Un mois d'**un jour**, case « Fête » cochée | Le bouton 🎉 sur la rangée du mois |
| Son numéro | Aucun (« Milieu d'Hiver 1492 ») | Le sien (« 15 Hammer 1492 ») |
| Son jour de semaine | **Aucun** | Le sien |
| Exemple | Le Milieu d'Hiver d'Harptos | « Le 15 de Hammer est la Fête du Marteau » |

> 💡 **Ne les mélangez pas** : si vous cochez « Fête » sur un mois *et* que vous y déclarez une
> fête, l'Atelier vous le signale. Le mois entier est déjà la fête.

#### Une fête est une période

Le bouton 🎉 ajoute une ligne sous le mois : **un nom, un premier jour, une durée**. « Du 12, sur
4 jours » donne les Nuits du Marteau du 12 au 15.

L'horloge affiche alors : **« 13 Hammer 1492 — Nuits du Marteau (2/4) »**.

> ⚠️ **Le numéro du jour reste**, et c'est voulu : *sans lui, vous qui comptez « nous partons dans
> trois jours » perdez votre repère au milieu de votre propre fête.* La fête **qualifie** la date,
> elle ne la remplace pas. Le « (2/4) » n'apparaît que si la fête dure plus d'un jour.

#### Où la fête s'annonce

| Où | Quoi |
| :--- | :--- |
| **L'horloge** | À côté de la date, chez vous, sur le Player Hub et sur les tablettes (depuis le 13/12/2026) |
| **L'afficheur de table** | Dans le défilé de l'heure du monde — ⚠️ la table la lit |
| **Le journal de séance** | Une entrée **quand le temps arrive dessus** |

> ⚠️ **Une fête de quatre jours n'écrit qu'UNE entrée de journal**, le jour où elle commence.
> *Entrer dans une fête est un événement ; y rester n'en est pas un.*

#### ⛔ La semaine ne se décale plus

Une case sous les heures : **« Les jours hors calendrier sortent de la semaine »**, cochée par
défaut.

Avant le 2026-09-15, le calcul comptait **tous** les jours écoulés : les six fêtes d'Harptos
décalaient la semaine de **six jours par an**. Elle repart maintenant du bon pied, et **un jour hors
calendrier n'affiche aucun jour de semaine** — il n'en a pas.

> ⚠️ **Le jour de semaine affiché pour une date d'Harptos a donc changé.** Il était faux. Décochez
> la case si votre monde compte ses fêtes dans la semaine.

#### ⚠️ Ce que l'IA ne remplace pas

Elle rend des mois plausibles, ce qui est **exactement le piège** : onze mois au lieu de douze se lit
très bien. **Regardez la longueur de l'année avant d'enregistrer.** *Le modèle propose, le contrôle
relit, et c'est vous qui montrez.*

---

## ⭐ Les instruments — un cadran par famille de jeu

*Ajouté du 2026-12-07 au 2026-12-08 (chantier § 331).* L'heure et le minuteur ne sont plus le même
cadran pour tous les jeux : une partie d'*Alien* lit un terminal, une partie de *RuneQuest* un
cadran solaire et une clepsydre, une partie de *Rêve de Dragon* la roue des douze heures.

![Clock-OS : la galerie de l'horloge ouverte, les neuf tuiles avec leur aperçu ; à droite, la roue du sablier et le minuteur](captures/module-horloge-galerie.png)

### Choisir l'instrument

Dans la configuration, section **Instrument**, deux lignes : **Horloge** et **Minuteur**. Chacune
ouvre sa galerie, avec un aperçu de chaque instrument. **Ils se choisissent chacun** : un cadran
solaire pour l'heure et un terminal pour le décompte, si la scène le veut.

| Tuile | Ce qu'elle fait |
| :--- | :--- |
| **Automatique** | L'instrument **du jeu de la campagne ouverte**, nommé sous la tuile. C'est le défaut. |
| Les huit familles | Celle que vous prenez, quel que soit le jeu. La famille du jeu porte la mention « celui du jeu ». |

| Famille | Horloge | Minuteur | Jeux qui la prennent d'office |
| :--- | :--- | :--- | :--- |
| **Terminal** | Chiffres à segments | Décompte sur dix cases | Alien, Blade Runner, Shadowrun, Traveller, Delta Green |
| **Console de bord** | Coude et bandeau, à la manière des modules Star Trek | Décompte intégré | Star Trek |
| **Mécanique moderne** | Aiguilles et heure en chiffres | Chronomètre | L'Appel de Cthulhu, Vampire, Cthulhu Hack, Degenesis, NOC, Torg |
| **Montre de gousset** | Chiffres romains, petite trotteuse | Chronographe | Crimes |
| **Cadran solaire** | L'ombre du gnomon pointe l'heure | **Clepsydre** : l'eau est le temps qui reste | RuneQuest, Barbarians of Lemuria |
| **Sablier** | L'heure au cœur d'anneaux gravés | Sablier | Dune, Symbaroum, Argyropée, Pénombre |
| **Astrolabe et roue des heures** | Un astrolabe : anneau de suspension, limbe aux heures, tympan, araignée qui tourne avec l'heure, alidade | Le même astrolabe : la durée sur le limbe, le temps qui reste en arc jusqu'à l'alidade | Nephilim, Pendragon, Rêve de Dragon |
| **Neutre** | Le rendu d'avant, en trois thèmes | Le rendu d'avant | BRP, Within, un jeu sans thème |

- **Les couleurs sont celles du thème du jeu** : la famille ne donne que la forme. Le même terminal
  est vert phosphore sous *Alien* et bleu pétrole sous *Blade Runner*.
- **Votre choix est gardé** au redémarrage, **pour la campagne ouverte** : chaque campagne a le
  sien depuis le 13/12/2026. Il ne touche ni l'heure, ni le minuteur en marche, ni ce que les
  joueurs voient, ni les jauges.
- **Rien ne bascule seul** : ouvrir une autre campagne change ce que vaut « Automatique », et
  ramène l'instrument que vous aviez pris pour elle, jamais celui d'une autre.
- **Les joueurs voient le même instrument**, sur le Player Hub et sur les tablettes, réduit à la
  place qu'il a.

### Les heures nommées

Un calendrier qui **nomme ses heures** (Rêve de Dragon) ne les écrit que sur la roue de l'Astrolabe.
Sous un autre instrument, Clock-OS le dit dans la configuration et propose **« Prendre
l'Astrolabe »** — il ne le prend pas pour vous. Le nom de l'heure reste lisible dans la date.

Sur la roue de *Rêve de Dragon* : les **douze symboles du livre** (p. 78), celui de l'heure en cours
allumé, et le **disque des aspects** (p. 155) — le +4 posé sur une heure, le −4 opposé, les +2 et
les −2, comme le disque de carton. La liste **Disque des aspects (+4)**, qui ne paraît que pour
cette roue, le pose **sur l'heure en cours** (le défaut), sur une heure fixe, ou le retire. Voir le
[guide Rêves de Dragons](54-Jeu-Reves-de-Dragons.md).

> ✅ **Sur une tablette et sur l'Écran de table, la roue porte les noms des heures** depuis le
> 13/12/2026 : votre poste les envoie avec la date (voir *La date du monde chez les joueurs*, plus
> haut). Elle portait des chiffres auparavant (relevé le 08/12).

### Torg : une famille par Cosm

Quand la campagne ouverte est une partie de *Torg*, chaque galerie porte une rangée de plus,
**Variantes de Torg, par Cosm**. Un clic pose la famille de la Cosm **pour cet instrument
seulement** : l'horloge peut passer en Aysle pendant que le minuteur reste sur Terre Prime.

| Cosm | Famille |
| :--- | :--- |
| Terre Prime, Tharkold | Mécanique moderne |
| Aysle | Sablier |
| Empire du Nil, Orrorsh | Montre de gousset |
| Cyberpapauté, Pan-Pacifica | Terminal |
| Terre Vivante | Cadran solaire |

Deux Cosms d'une même famille s'allument ensemble. *Rattachement approuvé par David le 2026-12-08.*

**« Automatique » suit le Cosm en cours** (*depuis le 2026-12-08*). Sous Torg, un instrument
laissé en automatique prend la famille du Cosm de la **scène en cours**, sinon celle du Cosm
choisi pour la campagne dans le cockpit — la règle des Lois du Monde. Une zone mixte prend le
**premier** Cosm de la scène. La scène change de Cosm : l'horloge change d'instrument, chez vous,
sur les tablettes, au Player Hub et sur l'Écran de table. Un instrument choisi à la main (une
famille, ou un bouton de Cosm) garde votre choix ; « Automatique » le rend au Cosm.

![Clock-OS sous Torg : la rangée des Cosms, Aysle choisie pose le sablier sur l'horloge ; le minuteur reste automatique](captures/module-horloge-torg.png)

---

## 🎨 Les trois thèmes — pour l'instrument neutre

Le thème habille le visualiseur **et les jauges**, chez vous comme chez les joueurs, **quand
l'instrument est le neutre**. Sous une famille dessinée, ce sont les couleurs du thème du jeu qui
habillent l'instrument et les jauges ; la configuration le rappelle à côté du titre.

| Thème | Allure |
| :--- | :--- |
| **Moderne** | Épuré, typographie fine, accent de votre thème d'application. |
| **Cyberpunk** | Turquoise et rose, affichage digital, effets de glitch. |
| **Old Style** | Bronze et ambre, engrenages, chiffres romains. |

---

## ⏱️ Les jauges de tension

### Créer

Panneau de gauche, section **Nouvelle Jauge** :

1. **Nommez-la** — c'est le seul moyen de la reconnaître dans la grille.
2. Choisissez sa **forme** (voir ci-dessous).
3. Choisissez son **sens** : **Monte** ou **S'épuise** (voir juste en dessous).
4. Cliquez le nombre de segments : **+4, +6, +8, +10, +12**.

`Entrée` dans le champ crée directement une jauge de **6 segments**.

> 🔎 **Le nom est bien pris en compte, depuis le 2026-08-30.** Avant cette date, les boutons `+N`
> ne lisaient jamais le champ et fabriquaient toujours « Jauge 6 seg » : *deux chemins pour un même
> geste, et un seul lisait ce qu'on avait écrit.*

### ⭐ Les deux sens — ce qui monte, ce qui s'épuise

*Ajouté le 2026-09-15.* Jusque-là une jauge ne savait que **monter**. C'est faux pour la moitié de
ce qu'on veut suivre à une table : les vivres, les munitions, l'oxygène, la charge d'une batterie.

| Sens | Ce qu'elle raconte | Elle part… | Elle crie… |
| :--- | :--- | :--- | :--- |
| **Monte** | Alerte, rituel, compte à rebours | **vide** | quand elle est **pleine** |
| **S'épuise** | Vivres, munitions, oxygène, batterie | **pleine** | quand elle est **vide** |

> ⭐ **Ce n'est pas qu'une affaire de dessin.** Le sens change **quatre** choses d'un coup : l'état
> de départ, le moment où la jauge passe au rouge et se met à pulser, ce que fait le clic gauche, et
> la façon dont le compte rendu de séance la relit (« 2/6 **restants** »).

⚠️ **Vous pouvez changer d'avis après coup**, au survol de la carte. Si vous n'avez pas encore
touché à la jauge, elle se replace toute seule au départ de son nouveau sens ; dès qu'elle a compté
quelque chose, votre compte est gardé.

Une jauge créée avant ce réglage **monte**, et rien ne change pour elle.

### Les six formes

Chaque jauge a la sienne — une alerte des gardes n'a pas la même voix que des provisions qui
s'épuisent.

| Forme | Quand la choisir |
| :--- | :--- |
| **Anneau** | Le compte circulaire, l'idiome du jeu de rôle. C'est le défaut. |
| **Barre** | La seule qui reste lisible à dix ou douze segments. |
| **Points** | Le plus net à petite taille — pensé pour la tablette. |
| **Aiguille** | Un cadran : une pression qui monte, plutôt qu'un compte de coups. |
| **Réservoir** | Un liquide qui baisse ou monte, une graduation par segment : l'eau, l'air, le sang. *Depuis le 2026-12-08.* |
| **Secteurs** | Un disque en parts, une par segment : le rituel, le cercle qui se referme. *Depuis le 2026-12-08.* |

Le réservoir prend la silhouette de l'instrument : une **jarre** sous le cadran solaire, une
**colonne** sous le sablier, une fiole ailleurs.

> 💡 **Un point marque les formes que l'instrument suggère** (le réservoir et les secteurs sous le
> sablier, par exemple), à la création comme dans le menu de la jauge. C'est une suggestion : la
> forme reste celle que vous cliquez, et une jauge existante garde la sienne.

Une jauge créée avant l'arrivée de ce réglage est un anneau, et le reste.

### Faire monter, faire descendre

Sur la jauge elle-même, dans la grille :

⭐ **Le clic facile suit le sens de la jauge.**

| Geste | Sur une jauge qui **monte** | Sur une jauge qui **s'épuise** |
| :--- | :--- | :--- |
| **Clic gauche** | +1 segment | **−1 segment** (on consomme) |
| **Clic droit** *ou* **Maj + clic** | −1 segment | **+1 segment** (on rend) |

> ⚠️ **Oui, le geste s'inverse selon la jauge**, et c'est voulu : sur un consommable, le geste de
> la soirée est de consommer. *Un geste uniforme qui va dans le mauvais sens n'est pas plus simple,
> il est seulement plus régulier.* L'infobulle de la jauge rappelle toujours ce que fait le clic.

Et au survol de la carte, les commandes discrètes apparaissent :

- le choix de la **forme** ;
- le choix du **sens** — monte / s'épuise ;
- une **couleur** — ⚠️ elle ne change **que** l'apparence sur l'afficheur Ulanzi, pas sur vos
  écrans, qui gardent l'habillage du thème ;
- ⏫ **Remplir d'un coup** — pour un instrument qui *se vide*, et qui part donc de son maximum ;
- 📱 **Sur l'Ulanzi** (s'appelait « Sur l'afficheur de table » avant le 2026-12-08) — voir juste en dessous.

Une croix en haut de la carte supprime la jauge.

### ⭐ Le code couleur — voir venir, au lieu de constater

*Ajouté le 2026-09-15.* Une jauge change de couleur **à mesure qu'elle approche de son bout** — le
plein pour une jauge qui monte, le vide pour un consommable.

| Cran | Couleur | Où |
| :--- | :--- | :--- |
| Calme | la couleur du thème | plus de la moitié de la course devant soi |
| **Tension** | **orange** | à partir de la mi-course |
| **Urgence** | **rouge** | dans le dernier quart |
| Au bout | rouge **qui pulse** | c'est arrivé |

> ⭐ **Le rouge ne se lit pas qu'à la couleur**, depuis le 2026-12-08 : dès le dernier quart, un
> petit **triangle ⚠** se pose au coin de la jauge, chez vous comme chez les joueurs. *Un joueur qui
> distingue mal le rouge de l'orange doit voir le danger aussi.*

**Les seuils sont des fractions, pas des segments comptés** — pour qu'une jauge de 4 et une jauge de
12 s'alarment au même endroit de leur course :

| Total | Calme | 🟠 Orange | 🔴 Rouge | Pulsation |
| :--- | :--- | :--- | :--- | :--- |
| **4** | 4, 3 | 2 | 1 | 0 |
| **6** | 6, 5, 4 | 3, 2 | 1 | 0 |
| **12** | 12 … 7 | 6 … 4 | 3 … 1 | 0 |

> ⚠️ **Ça vaut dans les deux sens** : une alerte des gardes passe à l'orange à mi-course comme des
> vivres. *Deux jauges côte à côte doivent se lire avec la même grammaire de couleur.* Vos jauges
> existantes changent donc d'apparence — aucune donnée ne bouge, seulement la teinte.

> 🔎 **À zéro, un consommable teinte son creux** d'un rouge sourd. Sans ça, une jauge vide n'aurait
> plus aucun segment allumé à colorer, et l'épuisement serait presque invisible sur la barre et les
> points. *Ce n'est pas une jauge éteinte, c'est une jauge consommée.*

#### ⚠️ Sur l'afficheur Ulanzi, l'échelle est plus courte

Sur les 32 pixels, **l'orange est déjà la couleur de repos** d'une horloge sans couleur choisie. Le
cran de tension n'y est donc visible que pour les jauges à qui **vous avez donné une couleur** :
elles quittent la leur pour l'orange, puis passent au rouge.

Pour les autres, l'échelle a deux crans — mais vous y gagnez quand même : **le rouge arrive
désormais au dernier quart et non plus au bout.** *Un jaune et un orange ne se distinguent pas à
deux pixels de hauteur à travers une table ; une jauge qui prétend dire trois choses en dirait
zéro.*

> 💡 **Le remède, si vous voulez les trois crans sur la table** : donnez une couleur à la jauge
> (l'échantillon au survol de sa carte). C'est exactement à ça que ce réglage sert.

### ⭐ « Par scène » — l'usure automatique

Sous les commandes, un petit champ **Par scène**. Posez-y un nombre et, **chaque fois que vous
terminez une scène dans la Trame**, la jauge bouge toute seule :

- une jauge qui **s'épuise** perd ce nombre — *une ration par scène* ;
- une jauge qui **monte** le gagne — *un segment de rituel par scène*.

⚠️ **Le nombre se saisit toujours positif** : c'est le sens de la jauge qui décide de la
direction, et la légende à côté vous la montre (`−1` ou `+1`). Champ vide : les scènes ne lui font
rien, et c'est le cas de toutes vos jauges actuelles.

⚠️ **Le déclencheur est le bouton « Terminer » d'une scène**, dans la Trame — pas un bouton de
Clock-OS. Refermer une scène déjà close ne reprend rien une seconde fois. Chaque mouvement est
annoncé en bas de l'écran : *une jauge qui bouge sans que vous l'ayez touchée doit le dire.*

### ⭐ « Au bout, rappeler » — le jet dû — 11/11/2026

Dans le menu **⋮** de la jauge, sous le sens, écrivez **ce qu'il faudra lancer quand elle arrivera
au bout** : « Jet d'Endurance, tout le monde », « La patrouille passe : 1d6 ». Le champ s'enregistre
quand vous le quittez (ou par Entrée) ; le vider retire le rappel. La carte de la jauge le rappelle
sous ses segments (⏰).

- **Le bout**, c'est la même règle que le rouge qui pulse : **pleine** pour une jauge qui monte,
  **vide** pour une jauge qui s'épuise — quel que soit le geste qui l'y amène (−/+, « Remplir », la
  fin d'une scène).
- **Trois endroits pour y répondre**, et répondre à l'un éteint les autres :
  - **la carte de la jauge**, ici dans Clock-OS : au bout, le rappel s'y affiche en clair, icône qui
    pulse, avec **Fait** et **Écarter** ;
  - **le Tableau de bord**, sous le bandeau des réserves : une ligne « ⏰ Air respirable — à vide : Jet
    d'Endurance, tout le monde », avec les mêmes boutons ;
  - **la carte volante**, 5 secondes en haut à droite quel que soit l'écran ouvert, avec les mêmes
    boutons.

  **Fait** : vous avez lancé ou [demandé le jet](./53-Les-jeux-et-leurs-mecaniques.md) — le journal de
  séance le note. **Écarter** : on n'en parle plus, sans rien noter.
- **Une fois par passage** : tant que la jauge reste au bout, le rappel ne revient pas. Qu'elle en
  reparte, et il se réarme pour la fois suivante.
- **Rien à la table** : ni tablette, ni Player Hub, ni afficheur — même pour une jauge vue par les
  joueurs. C'est vous qui annoncez le jet.

---

## 📡 Où part une jauge — deux réglages, pas un

C'est la subtilité du module.

| Réglage | Portée |
| :--- | :--- |
| L'œil de la jauge (**Vue par les joueurs**) | Décide si **cette** jauge part chez les joueurs : Player Hub, tablettes **et** afficheur Ulanzi. |
| **Sur l'Ulanzi** | Décide si **cette** jauge va sur les 32 pixels de l'Ulanzi — et seulement lui. L'**Écran de table** (la Fire) n'en tient pas compte : il suit **Vue par les joueurs**. Renommé le 2026-12-08 : « Sur l'afficheur de table » faisait croire qu'il commandait l'Écran de table. |

L'œil l'emporte toujours : une jauge cachée aux joueurs ne va pas non plus sur l'afficheur, qui est
posé au milieu de la table. Une jauge sans le second réglage y va : *on retire une jauge de
l'afficheur, on ne l'y ajoute pas.*

> 🔎 **Le bouton 🖥️ du visualiseur ne commande plus que l'horloge**, depuis le 2026-12-07. Il était
> un interrupteur général — Player Hub, tablettes et jauges de l'Ulanzi d'un coup —, ce que ce guide
> avait relevé le 2026-09-04.

---

## 🔧 Dépannage

| Problème | Ce qu'il faut regarder |
| :--- | :--- |
| **Les joueurs voient une jauge que je voulais garder** | Menu **⋮** de la jauge → **Vue par les joueurs** : la referme, elle seule. *Cette ligne disait « il n'existe pas de jauge privée » : c'était vrai jusqu'au 2026-09-04, ça ne l'est plus.* |
| **Mes rations ont baissé sans que j'y touche** | Elle a un **Par scène**, et vous venez de terminer une scène. Videz le champ pour la détacher. |
| **Le rappel de ma jauge ne revient pas** | Vous y avez répondu (**Fait** ou **Écarter**) et la jauge est restée au bout : il attend qu'elle en reparte. Faites-la bouger d'un cran, puis revenir. |
| **Ma jauge de vivres crie alors qu'elle est pleine** | Son sens est resté sur **Monte**. Basculez-le sur **S'épuise** au survol de la carte. |
| **Ma jauge est orange alors que tout va bien** | Elle a passé la mi-course. C'est le code couleur, pas un défaut — voir le tableau des seuils. |
| **Sur l'Ulanzi, je ne vois pas l'orange** | Cette jauge n'a pas de couleur choisie, et l'orange y est déjà la couleur de repos. Donnez-lui une couleur. |
| **Mon calendrier ne s'enregistre pas** | Il porte une **faute** — le motif est écrit en bas de l'Atelier. Un calendrier sans mois figerait l'horloge. |
| **La date fantastique ne s'affiche plus** | Le calendrier actif est mal formé. Ouvrez-le dans l'Atelier : les fautes y sont listées. |
| **Mon calendrier ne démarre pas à la bonne année** | Renseignez **Année de départ** dans l'Atelier, puis resélectionnez le calendrier dans la liste. |
| **Ma fête ne tombe jamais** | Son premier jour dépasse la durée du mois — l'Atelier le signale en bas. |
| **Le jour de semaine a changé sur Harptos** | C'est le correctif du 15/09 : les fêtes hors calendrier ne décalent plus la semaine. L'ancien affichage était faux. |
| **Une fête n'apparaît pas au journal** | Le journal doit être en cours d'enregistrement, et l'entrée n'est écrite qu'à l'ENTRÉE dans la fête. |
| **L'afficheur Ulanzi ne montre plus une jauge** | Son œil est fermé, ou **Sur l'Ulanzi** est décoché. Le bouton de l'horloge n'y est plus pour rien depuis le 07/12. |
| **L'horloge a changé d'allure en changeant de campagne** | Elle est sur **Automatique** : elle prend l'instrument du jeu ouvert. Ou bien cette campagne a son propre choix : chaque campagne garde le sien. Choisissez une famille dans la galerie pour la garder. |
| **Mes jauges ont disparu en changeant de campagne** | Elles sont rangées avec la campagne que vous avez quittée : rouvrez-la, elles y sont. Chaque campagne a ses jauges depuis le 13/12/2026. |
| **Mon minuteur s'est arrêté quand j'ai changé de campagne** | C'est voulu : il se met en pause avec sa campagne. Rouvrez-la et relancez-le. |
| **Une campagne neuve n'a pas mes réglages** | Elle démarre aux réglages d'usine, exprès. Seuls les calendriers sont communs. |
| **Ma roue de Rêve de Dragon n'a pas les noms des heures** | Choisissez l'**Astrolabe**, en mode **Fantastique** sur le calendrier de Rêve de Dragon, et montrez l'horloge aux joueurs : chez eux, les noms viennent de votre poste. |
| **La tablette montre une date réelle en mode fantastique** | L'horloge est-elle montrée aux joueurs ? Cachée, aucune date ne part. Sinon, rechargez la page de la tablette : une page ouverte avant la mise à jour du 13/12/2026 ne lit pas la date reçue. |
| **Je ne vois pas les variantes de Torg** | Elles ne paraissent que si la campagne ouverte est une partie de *Torg*, galerie ouverte. |
| **Le minuteur affiche `00:00` en rouge alors que je ne l'ai pas lancé** | Il a été configuré puis vidé. Un minuteur jamais configuré reste neutre. |
| **Aucun calendrier dans la liste** | Le mode fantastique lit `databases/calendars/`. Deux y sont livrés (Harptos et Rêve de Dragon). |
| **Ma jauge s'appelle « Jauge 6 seg »** | Le nom se saisit **avant** de cliquer `+N`. |
| **La couleur choisie ne change rien à l'écran** | Normal : elle ne vaut que pour l'afficheur Ulanzi. |

---

> [!TIP]
> **Le secret des jauges** : servez-vous-en aussi pour les objectifs des joueurs — « Piratage de la
> console », « Réparation du moteur » — et pas seulement pour les menaces. Une progression qu'on
> voit avancer vaut tous les discours — et pour celles-là, laissez l'œil ouvert.

---

*Guide refait le 2026-09-04, code à l'appui. Trois choses qui n'y étaient pas : les **quatre formes**
de jauge, le **réglage par jauge** pour l'afficheur de table, et le fait — le plus important — que
les jauges partaient chez les joueurs, toutes ou aucune, et par défaut. Une affirmation corrigée :
le bouton de projection ne commande pas que le Player Hub.*

*Ce dernier point a été **tranché et construit le soir même** : chaque jauge porte désormais son
œil, et une jauge neuve naît fermée.*

*Relu le 2026-10-03 contre l'écran refondu (le menu ⋮ de chaque jauge). Capture de la campagne de
démonstration.*

*Mis à jour le 2026-12-08 (chantier § 331) : l'horloge, le minuteur et chaque jauge se montrent
chacun ; le minuteur n'est plus un mode ; les instruments par famille de jeu, leurs galeries, les
variantes de Torg ; deux formes de jauge et le triangle d'alerte. Captures prises sur des données
fictives.*

*Mis à jour le 2026-12-13 (chantier § 350, « Clock-OS voyage avec la campagne ») : chaque campagne a
son Clock-OS, sauf la bibliothèque des calendriers ; la sauvegarde, l'archive `.gmos`, la copie, la
nouvelle partie et la suppression d'une campagne le portent. Écrit d'après le code.*

*Mis à jour le 2026-12-13 (chantier § 351, « Le calendrier du jeu sur la tablette ») : la date du
monde, lue chez le meneur, part aux tablettes, au Player Hub et, pour les noms des heures, à l'Écran
de table ; le calendrier ne part pas. Écrit d'après le code et l'e2e `calendrierSurLaTablette`.*
