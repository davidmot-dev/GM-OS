# 🧭 GM-OS en bref

**À lire en premier.** Cette page dit à quoi sert GM-OS, le vocabulaire qu'il emploie, et ce que
fait chaque module en deux phrases. Quinze minutes, et vous saurez quoi ouvrir.

> Vous voulez commencer tout de suite ? → [Prise en main](./01-Prise-en-main.md)
> Vous cherchez une page précise ? → [L'index des guides](./00-Index-des-guides.md)

---

## 1. À quoi sert GM-OS

GM-OS est **le poste de pilotage d'un meneur de jeu de rôle sur table**. Il tient d'un côté ce que
vous avez préparé — l'histoire, les personnages, les lieux, les règles — et de l'autre ce que la
table doit voir et entendre pendant la partie : une illustration au bon moment, une musique qui
change, les lumières du salon qui baissent, un jet de dés que tout le monde regarde.

**Le problème qu'il résout n'est pas de ranger des notes.** C'est que mener une partie demande de
faire vivre une fiction *et* d'actionner une douzaine d'outils en même temps — chercher un portrait,
lancer la bonne piste, retrouver une règle, suivre les points de vie de six adversaires. Chaque
aller-retour vous sort de la fiction, et la table le sent. GM-OS regroupe ces gestes pour qu'ils
coûtent une seconde au lieu d'une minute.

**Trois principes tiennent l'ensemble**, et ils expliquent beaucoup de choix d'interface :

- **Ce qui est à vous reste à vous.** Vos notes, vos secrets, vos indices non révélés ne partent
  jamais vers les écrans des joueurs sans un geste explicite.
- **Rien ne se perd.** Le journal s'écrit tout seul pendant la partie, la sauvegarde tourne toutes
  les deux minutes, et les gestes destructeurs annoncent ce qu'ils vont emporter avant de le faire.
- **On ne bloque jamais le jeu.** Quand un automatisme ne sait pas, il vous rend la main plutôt que
  de deviner — et ce qu'il a manqué se rattrape après la séance, jamais pendant.

> ⭐ **GM-OS ne connaît aucun jeu de rôle en propre.** Il apprend le vôtre : vous lui décrivez ses
> dés, son combat et ses fiches, et tout le reste s'y conforme. C'est pour ça qu'un même écran
> n'affiche pas la même chose selon que vous jouez à *Blade Runner* ou à *Rêves de Dragons*.

---

## 2. Les notions de base

Une douzaine de mots reviennent partout. Les connaître évite les trois quarts des malentendus.

### L'histoire

| Mot | Ce qu'il désigne |
| :--- | :--- |
| **Campagne** | L'histoire longue, avec ses personnages et son monde. Tout, dans GM-OS, appartient à une campagne — sauf ce que vous rangez exprès en commun. |
| **Séance** | Une soirée de jeu. On la **lance** au début, on l'**arrête** à la fin ; c'est elle qui ouvre le journal. |
| **Acte** | Un grand mouvement de la campagne, qui contient des scènes. On l'**achève** quand il est derrière soi. |
| **Scène** | L'unité de jeu : un lieu, des gens, quelque chose qui s'y passe. Elle est *prévue*, *en cours*, *en pause* ou *terminée*. |
| **Passage** | Une tranche de jeu dans une scène — un début, une fin, la séance où c'est arrivé. Une scène reprise la semaine suivante a **deux** passages. |
| **Trame** | L'ensemble des actes et des scènes : le plan de la campagne. Un plan **glissant** tant que la campagne vit, un registre une fois close. |

> ⚠️ **Prévu et traversé sont deux choses.** Une partie ne suit jamais le plan : on saute une scène,
> on en improvise une autre. GM-OS garde les deux faces, et l'écart entre elles est précisément
> l'endroit où il s'est passé quelque chose.

### Ceux qui la peuplent

| Mot | Ce qu'il désigne |
| :--- | :--- |
| **Entité** | Un PNJ, un monstre, une créature — tout ce qui n'est pas joué par un joueur. |
| **Personnage joueur (PJ)** | Le personnage d'un de vos joueurs, rattaché à un **joueur** (la personne) qui peut en avoir plusieurs. |
| **Fiche** | La feuille de personnage. GM-OS en tient les données ; la **fiche HTML** du jeu, si vous en fournissez une, sert d'affichage fidèle. |

### Les règles

| Mot | Ce qu'il désigne |
| :--- | :--- |
| **Pilote de jeu** | La description d'un système de jeu — ses dés, sa résolution, son combat, ses fiches. C'est lui qui fait que GM-OS « parle » votre jeu. |
| **Corpus** | Les textes de règles et de lore que vous déposez, et sur lesquels l'Oracle s'appuie pour répondre. |

### Ce que la table voit

| Mot | Ce qu'il désigne |
| :--- | :--- |
| **Projection** | Envoyer quelque chose — image, carte, fiche, jet de dés — sur l'écran que les joueurs regardent. Rien n'y va sans un geste de votre part. |
| **Player Hub** | L'écran commun de la table : c'est là qu'atterrit ce que vous projetez. |
| **Tablet Hub** | L'écran **personnel** d'un joueur : sa fiche, son inventaire, ses cartes, ses messages. |
| **Votre tablette** | Une surface de contrôle pour vous, à ne surtout pas confondre avec les précédentes : elle porte vos notes privées et vos secrets. |

> ⚠️ **Il y a donc trois écrans de joueur possibles et un écran de meneur.** La confusion la plus
> fréquente est entre *votre* tablette et celle d'un joueur — elles ne montrent pas les mêmes
> choses, et c'est délibéré.

![Le Player Hub, l'écran commun de la table : l'heure, et l'ordre d'initiative du combat en cours](captures/player-hub.jpg)

### Ce qui s'enregistre

| Mot | Ce qu'il désigne |
| :--- | :--- |
| **Journal** | Le fil de ce qui s'est passé pendant une séance. Il s'écrit **tout seul** : une trentaine d'endroits de GM-OS y déposent des lignes. |
| **Trace / chronique** | Deux natures de ligne. Une *trace* apparaît dans le fil mais n'entre pas dans le résumé ; une *chronique* compte pour le récit. |
| **Revue de séance** | Le moment, après la partie, où vous relisez **scène par scène** et corrigez ce que l'automatisme a mal rangé. |
| **Moment de storyboard** | Un enchaînement préparé — un son, une lumière, une image, un titre — que vous déclenchez d'un seul geste. |

---

## 3. Les modules, deux phrases chacun

### 📖 Préparer une campagne

**Session-OS — le cockpit**
Votre tour de contrôle : les campagnes, les séances, les joueurs et leurs personnages, et l'accès à
tout le reste. C'est le seul écran dont vous avez besoin le premier soir.

**La Trame**
Les actes et les scènes de la campagne, avec une pastille qui dit ce qui manque encore à préparer.
C'est elle qui donne leurs scènes aux événements du journal. Quand une scène commence, l'**écran
« Scène en cours »** montre tout ce qu'elle a préparé, en plein écran (Échap / Ctrl+E).

**La Forge de campagne**
Elle transforme un scénario écrit en objets jouables : actes, scènes, PNJ, lieux, indices. Vous
relisez et corrigez — elle propose, elle ne décide pas.

**La Forge Système**
Là où l'on décrit un jeu de rôle à GM-OS : ses dés, sa résolution, son combat, ses fiches. C'est ce
travail qui fait que tous les autres modules parlent votre jeu.

**NPC-OS**
Improviser un PNJ, un lieu ou une rumeur en pleine partie, et le garder si vous l'aimez. Un
générateur de portraits peut lui donner un visage dans la foulée.

**L'Atlas**
La galerie des **lieux** de la campagne, consultable par les joueurs depuis leur tablette. À ne pas
confondre avec Map-OS, qui est le plateau de combat.

**Les Indices**
Vos secrets : ce qu'ils disent, à qui et à quel lieu ils sont liés, et quand ils tombent. Vous
choisissez le moment de la révélation.

**Favorite-OS**
Le codex du meneur : ce que vous voulez sous la main sans le chercher. Un raccourci personnel, pas
une catégorie de plus.

**Obsidian / Nexus Wiki**
Branche votre coffre de notes personnelles sur GM-OS, en lecture. L'Oracle peut alors répondre à
partir de vos propres notes de préparation.

**Web-OS**
Garde à portée les ressources en ligne d'une campagne. Il peut aussi projeter une vidéo YouTube sur
l'écran de la table, son compris.

### ⚔️ Jouer

**Combat-OS**
L'initiative, la santé, les états, le tour par tour. Son affichage s'adapte au jeu : les jauges ne
ressemblent pas aux mêmes choses selon votre pilote. Les **rencontres préparées** s'y invoquent en
un geste : les adversaires arrivent, vous cochez les PJ qui entrent.

**Map-OS — le plateau tactique**
La carte de combat : pions, brouillard de guerre, zones de danger, mesures. Elle se projette en
direct chez les joueurs, brouillard compris.

**Dice-OS**
Le pupitre de dés, y compris les mécaniques exotiques : réserves, dés échelonnés, pourcentages,
degrés de réussite. Un jet peut être projeté pour que toute la table le voie.

**Clock-OS**
Le temps sous trois formes — l'heure réelle, le temps de fiction, les minuteurs — et les **jauges de
tension**. Ces jauges sont faites pour être vues des joueurs : c'est ce qui les rend angoissantes.
L'horloge et le minuteur prennent l'**instrument du jeu** — un terminal pour *Alien*, un cadran
solaire pour *RuneQuest*, la roue des heures pour *Rêve de Dragon* —, ou celui que vous choisissez.

**Deck-OS**
Les paquets de cartes : tirer, défausser, remélanger. Une carte peut être **donnée à un joueur**,
qui la garde en main sur sa tablette sans que les autres la voient.

**Table-OS**
Les tables aléatoires qu'on **consulte** : un dé, une plage, un résultat qu'on lit. Une entrée peut
déclarer un butin, qu'on verse alors au pool de Loot-OS.

**Loot-OS**
Le butin qu'on **distribue** : le pool commun, les dons aux joueurs, l'historique. C'est le geste de
séance, quand Table-OS est le geste de consultation.

**Le Journal**
Il écrit tout seul pendant que vous jouez, et range chaque ligne sous la scène en cours. Après la
partie, il vous aide à relire scène par scène et produit un compte rendu.

**Whiteboard-OS**
Un tableau blanc partagé, où vous et vos joueurs dessinez à plusieurs mains. Utile pour un plan
griffonné ou un schéma de plan d'attaque.

### 🎧 L'ambiance

**Le Storyboard**
Des *moments* préparés qui enchaînent son, lumière, image et titre en un seul geste. C'est le
module qui évite de piloter quatre choses à la fois au moment le plus important.

**Music-OS**
Les playlists de musique, avec fondu croisé entre deux platines. Les niveaux des morceaux sont
alignés automatiquement, pour qu'un morceau ne fasse pas sursauter la table.

**Ambient-OS**
Huit boucles d'ambiance à superposer — pluie, foule, moteur, vent. Les thèmes livrés sont des
**gabarits sans sons** : vous y déposez les vôtres.

**Sound-OS**
Seize pads de bruitages, déclenchables à la souris, au clavier ou au MIDI. Les sons se superposent
plutôt que de se couper.

**Image-OS**
Projeter une illustration, un portrait, une carte — ou une vidéo avec son son. C'est la régie
visuelle de la table.

**Light-OS**
Les lumières Philips Hue de la pièce, organisées en scènes et en effets. Elles peuvent suivre un
moment de storyboard, ou réagir à votre voix.

**Voice-OS**
Transforme **votre** voix en direct pour incarner un PNJ, et garde sa voix d'une séance à l'autre.
Le micro doit être porté, pas posé sur la table.

**L'afficheur Ulanzi**
Un petit écran 32 × 8 posé sur la table, qui affiche des nombres et des barres — jamais des phrases.
Il sert d'instrument commun : le quart en cours, un minuteur, une réserve.

**Media Hub**
L'endroit où vivent vos fichiers — images, sons, vidéos — et par où on les retrouve. Il dit aussi ce
qui n'est plus utilisé par personne.

**Tour de contrôle audio**
Le volume général, le *Focus Chat* qui baisse tout pour qu'on s'entende, et le *Stop All*. Attention :
le Stop All éteint aussi vos images et vos lumières.

### 🧠 L'intelligence artificielle

**L'Oracle**
Posez une question en langage courant à un modèle qui connaît **votre** corpus de règles et vos
notes. Il fonctionne en local ou à distance, et cite ce sur quoi il s'appuie. Un **modèle de séance**,
plus rapide, peut répondre pendant la partie, et un modèle plus précis en préparation. Il s'ouvre par
**Cortex IA**, dans la barre des modules. *Le bouton **Oracle** de Session-OS, lui, interroge un
carnet NotebookLM : même nom, autre source.*

**Le Cortex**
L'assistant tactique — le cerveau en bas de la barre des modules, à ne pas confondre avec
**Cortex IA** : il observe l'état de la table — combattants, positions, portées — et suggère.
Il propose une lecture de la situation, jamais une décision à votre place.

### 📱 Les écrans des autres

**Le Tablet Hub (vos joueurs)**
L'écran personnel d'un joueur : sa fiche, son inventaire, ses cartes, ses messages. Chacun n'y voit
que ce qui le concerne.

**Votre tablette**
Une surface de contrôle pensée pour une tablette tenue en paysage : pads, dés, sons, scénario,
combat, trame, wiki. Elle porte vos notes privées — ne la faites pas circuler.

**La fiche de personnage HTML**
La vraie fiche du jeu, branchée sur les données de GM-OS. Quand les deux divergent, **la dernière
écriture l'emporte** — et chaque valeur écrasée reste au journal.

### 🎨 L'apparence

**Les thèmes de base et les personnalités**
Quatre thèmes — Cyberpunk, Médiéval, Moderne, Clair — et leur **personnalité** : forme, relief,
matière, halos. L'interrupteur « Personnalités » des Paramètres les allume.

**Le thème du jeu**
Un jeu peut habiller GM-OS à ses couleurs : jetons de couleur et de forme, matières, ornements,
**icônes** et **bannière** d'en-tête. Il s'applique à la campagne ouverte, sans rien toucher aux
autres. → [Créer un thème de jeu](./95-Creer-un-theme-de-jeu.md)

### 📦 Transporter et protéger

**La sauvegarde automatique**
Elle copie vos campagnes toutes les deux minutes, hors du dossier de l'application. C'est elle qui a
déjà servi à tout récupérer après un incident.

**Nexus-OS — export et import**
Emporter une campagne ou un système de jeu dans un seul fichier, et le rouvrir ailleurs. L'import
**fusionne** au lieu de remplacer : recevoir l'archive d'un ami n'efface pas votre bibliothèque. Une
campagne s'importe **telle quelle** ou **à rejouer** (séances et parcours effacés, préparation
gardée) ; ses **médias** (`.gmos-medias`) se réimportent dans une autre campagne du même univers ;
un **pilote** emporte ses paquets de cartes et son bestiaire. Une sauvegarde automatique est écrite
avant chaque import, et un bilan dit ce qui est entré.

**La recherche universelle** (`Ctrl+K`)
Retrouver n'importe quoi d'une frappe : une entité, une carte, un son, une règle. C'est souvent plus
rapide que de savoir dans quel module chercher.

**L'aide intégrée** (`Ctrl+H`)
Tous ces guides, dans GM-OS, avec leur propre moteur de recherche. Le même raccourci vous ramène
d'où vous veniez.

**Revenir au Cockpit** (`Ctrl+²`) **et ouvrir Table-OS** (`Ctrl+T`)
Deux places fixes, hors des neuf que vous assignez. `Ctrl+²` — la touche à gauche du 1 — ouvre
Session-OS **sur le Cockpit**, même si vous l'aviez quitté sur la galerie de PNJ ou la trame.

**Revenir à la scène en cours** (`Ctrl+E`)
Rouvre en plein écran l'écran « Scène en cours », d'où que l'on soit ; une seconde frappe le
referme. Sans scène en cours, un message le dit. → [L'écran « Scène en cours »](./15-Scene-en-cours.md)

**Refermer ce qui est ouvert** (`Échap`)
N'importe quelle boîte, n'importe quelle surcouche : les Paramètres, la Médiathèque, l'Oracle, une
fiche, un aperçu plein écran, une demande de confirmation. **Une seule frappe, et seulement celle
du dessus** — refermer l'image qu'affiche la Médiathèque ne referme pas la Médiathèque.

> ⭐ **Une boîte ouverte prend aussi la main sur le clavier.** Tant qu'elle est là, vos pastilles
> de sons et vos scènes de lumière ne répondent plus aux touches : *taper le nom d'une scène ne
> doit pas lancer les sept sons de ses lettres.*
>
> ⚠️ **Une exception, et elle est voulue** : l'atelier de brainstorm de la Forge ne se ferme pas
> par Échap. Sa croix **réinitialise** la série — une frappe par réflexe ne doit pas pouvoir jeter
> une demi-heure de fiches en revue.

**Vider l'écran des joueurs** (`Ctrl+0`)
Retire d'un coup ce que le Player Hub affiche — image projetée, fiche de PNJ, titre — sans avoir à
savoir ce qui s'y trouvait. *Il existe parce qu'on ne regarde pas cet écran-là : ce qu'on y laisse
traîner y reste.*

> ⭐ **Il ne peut que retirer, jamais montrer.** C'est ce qui autorise un raccourci là où `Ctrl+1`
> à `Ctrl+9` se contentent d'ouvrir un écran : une frappe malheureuse coûte une projection à
> refaire, pas un secret éventé.
>
> ⚠️ **L'écran ne devient pas noir** : il revient au **décor de la campagne**. C'est la différence
> entre « ranger ce qu'on montrait » et « éteindre la table ». **Pour éteindre vraiment la table,
> c'est `Ctrl+Maj+N`.**
>
> ⚠️ **Vos favoris épinglés restent** aussi. Un favori épinglé n'a pas été laissé là par
> distraction, il a été choisi — l'effacer le **dépinglerait**, et il faudrait tout recocher.

---

## 💡 Ce qu'il faut retenir

- **GM-OS ne connaît pas votre jeu, il l'apprend.** Décrire son pilote est le travail qui fait
  fonctionner tout le reste.
- **Tout appartient à une campagne**, et rien ne part chez les joueurs sans un geste de votre part.
- **Vous n'avez rien à noter pendant la partie** : le journal écrit, et la revue d'après-séance
  sert à corriger ce qu'il a mal rangé.
- **Le premier soir, un seul écran suffit** — le cockpit. Le reste s'ajoute quand vous en avez
  besoin.
- **`Ctrl+0` vide l'écran des joueurs** quand vous ne savez plus ce qui y est affiché.

---

*Relu le 2026-10-03 : l'apparence, le modèle de séance de l'Oracle et la règle de la fiche HTML.*

*Guide écrit le 2026-09-12, à la demande de David. La liste des modules vivait auparavant dans
[Prise en main](./01-Prise-en-main.md) en une phrase chacun ; elle a été **déplacée ici** plutôt que
recopiée — deux listes du même contenu finissent toujours par diverger, et on ne sait plus laquelle
est fausse.*
