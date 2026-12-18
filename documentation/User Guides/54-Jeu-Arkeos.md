# 🎬 Jeu — Arkeos Adventures

> **Pilote décrit :** « Arkeos Adventures », forgé par David, exporté le 2026-12-17, **fini le
> 2026-12-17**, version **2.1.0 du 2026-12-18** (`Export Dirvers/corriges/Arkeos-2.1.0.gmos-driver`,
> construit par `outils/arkeos/finir_arkeos.py`). Thème `arkeos` et fiche de héros HTML livrés par
> GM-OS Studio le 17/12. Retour à [Les jeux et leurs mécaniques](./53-Les-jeux-et-leurs-mecaniques.md).

Arkeos ne lance **aucun dé pour agir**. Le héros **mise** de 1 à 12 points d'**Audace**, y ajoute
ses bonus (Archétype, Atout, Ressource, Vécu, Souvenir), et la somme se compare au **Danger** que
fixe le Meneur. Les dés ne servent qu'à la **Fortune**, tirée quand le héros prend des risques. La
marge dit l'issue et se change en **Touches** ; l'égalité ouvre la **Baraka**. La fiche HTML est
reliée champ par champ.

> Règles relues contre le *Manuel du Héros* (PDF = imprimée + 1) le 2026-12-17 : les vingt fiches
> du corpus `docs/systems/arkeos/rules/`, dont sept corrigées (registre § 359). Pages citées ici :
> imprimées.

**Réimporter le pilote avec « Remplacer ».** Le pilote forgé lançait **un dé à une face** et
exigeait autant de réussites que la difficulté (4 par défaut) : **chaque jet échouait**. La
version 2.0.0 garde son identifiant, mais **sa fiche change** : l'Archétype offre ses six choix,
cinq Ressources et la fétiche, douze Souvenirs, cinq Vécus, l'Audace immobilisée, la Présentation
et les notes d'aventures. Un personnage créé avec la fiche forgée garde ses anciennes valeurs.
La version **2.1.0** (18/12) ajoute deux déclarations : l'Archétype qui **pose les Traits**, et la
jauge d'Intrigue où le **Souvenir utile** prend son point.

---

## Le jet : la mise contre le Danger

![Préparer : mise 6, Action 1, Atout et Ressource 2 contre un Danger de 10 — sans risque, aucun dé](captures/jeu-arkeos-preparation.jpg)

- **Composer** : le **Trait** de l'action — Action, Réflexion ou Interaction. Sa valeur est le
  **bonus d'Archétype**, de 0 à 2 : Le balèze 2/0/0, Le cérébral 0/2/0, Le gentleman 0/0/2, Le
  perspicace 0/1/1, Le meneur 1/0/1, Le malin 1/1/0 (p. 7). Sur la fiche, **choisir l'Archétype
  pose ces trois valeurs** (voir plus bas).
- **Préparer** :
  - la **mise d'Audace**, de 1 à 12 ;
  - le **Danger**, de 4 à 24 : Difficulté (4 à 12) plus Complications (2 à 8), avec les six paliers
    du livre, d'Évident (4) à Dantesque (24) (p. 37) ;
  - les bonus : **Atout** (+2), **Ressource** (son bonus), **fétiche** (+1), **Vécu** (1 à 3),
    **Souvenir utile** (+2, payé d'un point d'Intrigue : la case dit combien la jauge en garde, et
    ne se coche plus si elle est vide), et **Autre** pour les coups de pouce des alliés (2 chacun)
    ou ce qu'accorde le Meneur (p. 41-44, 50) ;
  - pour les cas particuliers : le **seuil de risque +1** des Ressources qui le relèvent, la
    **technologie antédiluvienne** et l'**écart d'Amplitude** en combat.
- La carte dit en clair la somme, l'Audace **disponible** (réserve moins Audace immobilisée) et si
  la mise **fait prendre des risques**.
- **Miser** — l'étape et son bouton s'appellent ainsi pour Arkeos, à la demande de David : sans
  risque, **aucun dé** ; le verdict tombe aussitôt. Une mise **plus haute que l'Audace disponible**
  ne se résout pas : le bouton reste grisé, et à zéro le héros est hors d'état d'agir (p. 40, 45,
  61). Un **Souvenir** coché prend son point à la jauge d'Intrigue des héros au moment de miser,
  puis se décoche : il vaut pour une action (p. 26, 50).

![Le témoin du livre : 11 contre 10, « Ouf ! De justesse », une Touche infligée au Danger](captures/jeu-arkeos-resultat.jpg)

### Prendre des risques et tirer la Fortune

On prend des risques en misant **plus de la moitié de l'Audace disponible**, arrondie en faveur du
héros : 7 sur 12, 5 sur 8 ou sur 7. **Les bonus n'y entrent jamais** (p. 40-41, 46). L'Audace
immobilisée par la Faiblesse, les fardeaux ou les liens baisse donc ce seuil (p. 45).

Sur une **technologie antédiluvienne**, tant que la Réminiscience ne dépasse pas 6, miser plus
qu'elle fait aussi prendre des risques — dès 1 point avec une Réminiscience nulle (p. 52).

En prenant des risques, le panneau tire la **Fortune** : un d6, 1-2 **Bonne**, 3-4 **Neutre**, 5-6
**Mauvaise** (le livre imprime « 2-4 » pour Neutre, une coquille), puis un d10 sur la table du
livre (p. 46-47) :

- **Mauvaise Fortune** : l'action **échoue**, quelle que soit la mise ; le mot-clef (À sec,
  Trahison, Maladresse…) dit comment. Si la mise dépassait le Danger, le Meneur peut juger
  qu'elle ne coûte rien (exemple de partie, p. 77) : aucune Touche n'est comptée.
- **Bonne Fortune** : *Point sensible* et *Chance insolente* s'ajoutent à l'action en cours, *Action
  d'éclat* et *Réussite incroyable* à la marge. Les autres — bonus à la prochaine action, aux
  alliés, point d'Intrigue — sont **dits**, pas appliqués : au Meneur et aux joueurs de les porter.

![Une mise de 7 sur 12 : la Fortune tirée, d6 puis d10, et son effet nommé](captures/jeu-arkeos-fortune.jpg)

## Le résultat : la marge

La marge est **mises moins Danger** (p. 37, 56). Le libellé suit le livre, de deux en deux ; une
marge impaire se lit sur le palier qu'elle n'atteint pas encore (notre lecture) :

| Marge | Libellé |
| :--- | :--- |
| +6 ou plus | Magnifique ! |
| +4, +5 | Très bien ! |
| +1 à +3 | Ouf ! De justesse |
| 0 | Statu quo ou Baraka |
| −1 à −3 | À un cheveu |
| −4, −5 | Et merde ! |
| −6 ou moins | Là, j’me suis bien planté ! |

## Après le jet : Touches et Baraka

- **Touches** : la marge devient des Touches, modulées par l'**écart d'Amplitude** du côté du
  vainqueur (p. 56-59). Infligées au Danger sur une réussite ; **subies** sur un échec. Si
  l'Amplitude absorbe toute la marge, le héros est touché, **à peine égratigné** (p. 58).
- **Encaisser** : un bouton retire les Touches subies de l'**Audace de la fiche** et dit l'état du
  héros — En pleine forme, Égratigné, Diminué, Affaibli, HS (p. 61). Perdre plus de la moitié de sa
  réserve en une fois est une **blessure grave** : il faudra des soins (p. 62). Rien ne s'écrit sans
  ce clic.

![Un échec de 7 : blessure grave, et le bouton qui encaisse les Touches sur l'Audace](captures/jeu-arkeos-touches.jpg)

- **Baraka** : sur une égalité, « Baraka gagnée » ou « Baraka perdue » après pile ou face. Gagnée,
  le Danger tombe à zéro ; perdue, l'**Audace** tombe à zéro et le héros est hors-jeu — ou meurt si
  la situation était mortelle, même la carte Cliffhanger ne le sauve pas (p. 53).

![L'égalité : Statu quo ou Baraka, gagnée ou perdue après pile ou face](captures/jeu-arkeos-baraka.jpg)

## La table : Intrigue et Cliffhanger

Trois réserves de table, en tête du panneau :

![Les jauges d'Intrigue des héros et du Meneur, et la carte Cliffhanger](captures/jeu-arkeos-reserves.jpg)

- la **jauge d'Intrigue des héros** (0 à 12), visible et manipulable par les joueurs ;
- la **jauge d'Intrigue du Meneur**, visible des joueurs, tenue par le Meneur ;
- la **carte Cliffhanger** (0 ou 1), commune à la table et jouée une fois par séance (p. 53) :
  la remettre à 1 en début de séance.

Le Souvenir utile coché au jet **retire lui-même son point** de la jauge d'Intrigue des héros, au
moment de miser — depuis la tablette aussi. Les points d'Intrigue gagnés par la Bonne Fortune
(*Mais c'est bien sûr !*, *Retournement*) restent à porter à la main.

## L'Archétype pose les Traits

Dans le formulaire de la fiche (et sur la fiche d'un PNJ), **choisir l'Archétype écrit ses trois
bonus** : Le balèze pose Action 2, Réflexion 0, Interaction 0 (p. 7). La saisie reste libre
ensuite, et rien n'est enregistré avant « Sauvegarder ». C'est le pilote qui le déclare (`remplit`
sur le menu) : GM-OS ne devine rien au nom des champs. La tablette du joueur montre l'Archétype en
lecture, comme ses autres menus.

![Choisir « Le balèze » pose Action 2, Réflexion 0, Interaction 0](captures/jeu-arkeos-archetype.jpg)

## Combat-OS : « Affronter » un adversaire

Le Meneur ne lance rien : un adversaire **est un niveau de Danger**, porté par sa jauge sur la carte
de combat (p. 37). Sur la carte d'un adversaire, **« Affronter »** ouvre la carte du héros qu'elle
vise. On y retrouve :

- le **Trait** du héros, lu sur sa fiche ;
- la préparation du panneau de jet, le **Danger prérempli** par la jauge de l'adversaire. Une
  armure y ajoute 1 à 3 à la main (p. 58) ;
- « **Miser pour [héros]** », qui résout comme au panneau, Fortune comprise.

Puis, selon l'issue (p. 53, 55-56) :

- **le héros l'emporte** : « Infliger N Touches » ôte la marge, Amplitude comprise, **au Danger de
  l'adversaire**. Le champ Danger suit, pour la mise suivante ;
- **il échoue** : « Encaisser » retire les Touches de son **Audace** ;
- **égalité** : la Baraka gagnée met le Danger à zéro, perdue l'Audace du héros.

L'Audace d'un PJ se lit sur sa fiche, qui fait foi. Le Souvenir y prend aussi son point d'Intrigue.

![Lucie mise 6, Action 1, Atout 2 = 9 contre l'homme de main, Danger 8 : une Touche, son Danger passe à 7](captures/jeu-arkeos-affrontement.jpg)

## La fiche de héros HTML

Le gabarit `arkeos-adventures-fr`, livré par GM-OS Studio, est intégré au moteur des fiches
(version 35) et relié par `docs/systems/arkeos/fiche/correspondance.json` : 45 clés, toutes
couvertes. Motivation, Présentation, Souvenirs et Vécu sont un texte, **une ligne par ligne
imprimée** ; les deux portraits restent sur la fiche. L'Audace et l'Audace immobilisée n'ont pas
de case sur la fiche imprimée : elles vivent dans GM-OS. Les cases des Traits et de la
Réminiscience masquent les flèches du champ nombre, pour que le chiffre y tienne.

![La fiche de héros de Lucie Marlowe, reliée : Traits, Souvenirs ligne par ligne, Atouts, Ressources](captures/jeu-arkeos-fiche-heros.jpg)

## Ce qui n'est pas automatique

- Les **cartes de Danger cachées**, la division des mises entre plusieurs Dangers et les mises
  cumulées d'un tour à l'autre se règlent à la main : Combat-OS résout une mise contre un Danger.
- Les effets de Bonne Fortune qui portent sur la prochaine action, les alliés ou l'Intrigue sont
  dits, pas appliqués.
- Les Faiblesses, fardeaux et liens qui immobilisent de l'Audace se règlent dans le champ « Audace
  immobilisée » (2 pour la Faiblesse, de 2 à 12 pour un fardeau ou un lien, p. 45).
