# ⚔️ Combat-OS

Le module **Combat OS** est votre tour de contrôle pour les affrontements. Il automatise la gestion de l'ordre de passage, le suivi de la santé, les effets de statut et synchronise le tout avec le plateau de jeu et la chronologie de votre campagne.

![Combat-OS : l'équipage face à l'Écho — le compteur en tête, une carte par combattant, et les contrôles à droite](captures/module-combat-os.jpg)

### Ce que montre l'écran

*Disposition refondue le 2026-09-30 (refonte, lot L1).*

- **En tête**, la scène en cours et le **compteur** : combien de combattants, combien **en lice**.
- **Une carte par combattant, en trois lignes** : l'initiative, le nom, le camp et la cible ; la
  jauge de santé et son état (*Stable*, *Égratigné*…) ; les dégâts et les soins, puis **Fiche** et
  **Calculer**. Le combattant dont c'est le tour se détache. **Les hors-de-combat se regroupent en
  bas**, pour ne pas encombrer l'ordre.
- **À droite, les contrôles** : la projection (*ON*), le système actif, le **round** et **Tour
  suivant**, l'**auto-initiative** (le dé, et le mode *Standard*), puis **Rencontres préparées**,
  **Ajouter un combattant**, **Fabriquer des adversaires**, le **calculateur de dégâts**, les deux **tris**, et en bas **Sync PV
  vers Session**, **Fin de combat**, **Reset combat**.

## 📋 Présentation du Module

Combat OS est conçu pour libérer le MJ des calculs fastidieux et du suivi administratif :

1. **Liste d'Initiative** : Visualisez l'ordre des tours de manière claire.
2. **Gestionnaire de Rounds** : Suivi automatique de la progression du temps.
3. **Statuts Intelligents** : Gérez les buffs/debuffs avec gestion automatique des conflits.
4. **Sync PV (Points de Vie)** : Mettez à jour les fiches de personnages et de monstres en un clic.
5. **Rapport de Combat** : Exportez automatiquement un résumé narratif vers votre chronologie.

## 🎲 Lancement de l'Initiative

Vous avez deux méthodes pour définir l'ordre de combat :
- **Manuelle** : Cliquez sur le score d'initiative d'un combattant pour le modifier directement.
- **Jet Système (Auto-Initiative)** : 
    - **Standard** : Lance un dé (configurable, ex: d20) pour tous les combattants ayant une initiative à 0.
    - **Intelligent (Formula)** : Si un système de jeu (Driver) est actif, Combat OS utilise la formule officielle (ex: `1d10 + [DEX]`) ou un système de cartes.
    - **Tri** : Le système trie automatiquement la liste selon les règles du driver (croissant ou
      décroissant).

### ⭐ Quand l'ordre ne se calcule pas : l'alternance

Certains jeux **n'ordonnent pas** leurs combattants. Chez *Dune*, le meneur désigne qui ouvre, puis
les activations **alternent entre les camps** ; un camp peut garder la main en payant.

Un pilote peut donc déclarer un mode **alternance** plutôt qu'une formule. Le combat affiche alors
le **camp qui a la main** — c'est chez lui qu'on choisit le prochain à agir — qui a déjà joué dans
ce round, et combien de tours d'affilée le camp en cours a pris.

- **Garder la main se paie**, sur une réserve de table : deux points d'Impulsion chez Dune, ou deux
  points de Menace concédés au meneur.
- **Le nombre de tours d'affilée est plafonné** par le pilote — chez Dune, deux : *« conserver
  l'initiative est impossible tant qu'au moins un ennemi n'a pas agi ».*

> ⚠️ **Deux camps, pas trois.** Le livre lui-même ne dit pas comment s'organise l'alternance si
> plus de deux camps s'affrontent : les neutres rejoignent donc les adversaires. C'est faux, mais
> **visible** — plutôt qu'un troisième camp qui n'aurait jamais la main.

Sans déclaration, l'ordre reste celui de la formule : **tous les pilotes antérieurs continuent de
fonctionner.**

## 🦶 Déroulement des Tours

- **Tour Suivant / Précédent** : Utilisez les boutons de navigation pour faire défiler le combat.
- **Incrémentation du Round** : Une fois que le dernier combattant a terminé, le round s'incrémente automatiquement.
- **Focus Map OS** : Le pion correspondant au tour actuel est automatiquement mis en surbrillance sur le module **Map OS**.
- **Gestion des Durées** : À chaque nouveau tour d'un combattant, la durée de ses effets de statut diminue de 1 round.

## 🩸 Santé et Statuts

### ⭐ Cinq modèles de santé, pas seulement des points de vie

Tous les jeux ne comptent pas la santé de la même façon. GM-OS en connaît **cinq**, et c'est le
**pilote du jeu** qui décide lequel s'applique :

| Modèle | Ce que l'écran montre | Pour quels jeux |
| :--- | :--- | :--- |
| **Points de vie** (`hp`) | `12/20` | Les jeux à jauge classique. |
| **Horloge** (`clocks`) | `Horloge 3/6` | Vaincre comme une tâche étendue — Dune. |
| **Cases** (`boxes`) | `Cases 2/5` | Les jeux à cases à cocher. |
| **Blessures** (`wounds`) | le nom du palier atteint | Les jeux à échelle nommée. |
| **Anatomie** (`anatomy`) | `2 atteintes` | Les jeux à localisation. |

> ⚠️ **La santé de départ ne vaut pas dix pour tout le monde.** Un pilote peut déclarer **où la
> lire sur la fiche**, en formule : chez *Alien*, la Santé vaut la **Force** du personnage — deux à
> cinq. Sans cette déclaration, chaque écran garde la valeur qu'il fournissait. Idem pour l'horloge
> de Dune, dont le nombre de segments **se lit sur la compétence défensive de la cible**, de quatre
> à huit : un duelliste médiocre et un maître ne tombent pas au même rythme.

Si votre jeu affiche des points de vie là où il devrait afficher autre chose, c'est le **pilote**
qu'il faut corriger, dans la Forge — pas le combat.

### Gestion des Statuts
Ajoutez des icônes et des noms d'effets (ex: *Étourdi*, *En Feu*).
- **Conflits Automatiques** : Le système possède une intelligence métier. Si vous ajoutez le statut "En Feu" à un personnage qui possède le statut "Mouillé", ce dernier sera automatiquement retiré.

### Synchronisation de la santé
Modifiez la santé des participants pendant le combat. Une fois l'affrontement terminé ou pendant
une pause, la synchronisation reporte durablement l'état sur les fiches des personnages joueurs et
des entités de la campagne.

## 📑 Archive et Fin de Combat
Le bouton **"Tout Effacer"** (Fin de Combat) déclenche plusieurs actions de session :
1. **Résumé de Combat** : Génère une entrée dans le Journal listant les rounds écoulés, le nombre de participants, les survivants et les pertes.
2. **Constat de Décès** : Chaque PNJ ayant le statut "Mort" (💀) lors de la fin du combat crée une entrée dédiée dans le Journal et met à jour son statut dans le Session OS.
3. **Log de Session** : Ajoute l'événement à la chronologie de votre session active.
4. **Libération** : Vide la liste pour la prochaine rencontre.

---

## 💡 Astuces pour l'Immersion

> [!TIP]
> **Le Drag-and-Drop** : Vous pouvez réorganiser l'ordre d'initiative manuellement à tout moment en faisant glisser les cartes des combattants, idéal pour gérer les "Hold Actions" ou les changements d'ordre narratifs.

> [!IMPORTANT]
> **Lien Session OS** : Pour que la synchronisation des PV fonctionne, assurez-vous que vos combattants ont été importés depuis le **Session OS** ou le **NPC OS** plutôt que créés manuellement.

---

## ⚙️ Raccourcis Techniques

- **Jet Système** : Utilise le moteur de dés interne (**Dice OS**).
- **Snapshot** : Le combat en cours est sauvegardé en temps réel. Si l'application redémarre, le combat reprend exactement au même round et au même tour.

---

## ⚔️ Les rencontres préparées

*Ajoutées le 2026-10-12.* À la première séance jouée, Combat-OS n'a pas servi : *« la mise en place
est trop longue »*. Une rencontre se **prépare à l'avance** ; en séance, on l'**invoque** — les
adversaires arrivent, et vous **cochez les PJ** qui entrent. **L'initiative ne se tire pas** : à
vous de la lancer, ou aux joueurs.

### Préparer — deux portes

1. **Dans Combat-OS** : composez le plateau comme d'habitude (Atelier, PNJ), puis **Rencontres
   préparées → Garder le plateau comme rencontre…** Donnez un nom, une scène (prévue, en cours, ou
   **aucune** pour une rencontre libre), des notes. **Vider le plateau ensuite** est coché d'avance
   quand le combat n'a pas de scène — c'est le cas en préparation.
2. **Dans la Trame**, section **Rencontres** de la fiche de scène : voir
   [§ 2.3 du guide de la Trame](./11-Trame-actes-et-scenes.md#23--les-rencontres-de-la-scène).

Ce que devient le plateau quand on le garde :

| Sur le plateau | Dans la rencontre |
| :--- | :--- |
| Les **PJ** | Rien : ils se cochent à l'invocation. |
| « Goule 1 », « Goule 2 », « Goule 3 » | Une ligne **« 3 × Goule »**. |
| Un adversaire du **bestiaire** (même nom, même archétype) | Le gabarit lui-même : ses valeurs feront foi. |
| Un **PNJ** de la campagne | Un renvoi vers sa fiche. |
| « Biodrone XX121B 1 », « … 2 » (une **créature du livre**) | Une ligne **« 2 × Biodrone XX121B »**, relue dans le bestiaire du pilote à l'invocation. |
| Un combattant **ajouté à la main** | Un adversaire quelconque — le formulaire le signale. |

> ⚠️ **Une rencontre est un modèle** : les adversaires fabriqués sont **refabriqués à chaque
> invocation**, leurs valeurs exactes ne sont pas gardées. Pour des valeurs précises, rangez
> l'adversaire au **bestiaire** depuis sa fiche avant de garder.

### Invoquer

**Rencontres préparées** liste, dans l'ordre : celles de la **scène du combat**, des **scènes en
cours**, les **rencontres libres**, puis — repliées — celles des autres scènes.

![Le panneau des rencontres préparées : « Garder le plateau comme rencontre… » en tête, la rencontre de la scène du combat, puis une rencontre libre](captures/combat-rencontres.jpg)

1. **Invoquer** ouvre **« Qui entre ? »** : les PJ de la campagne, **cochés d'avance quand la
   scène les déclare présents**, grisés s'ils sont déjà au combat. **Entrée** valide.
2. Le combat se rattache à la scène de la rencontre ; une rencontre libre rejoint la scène du
   combat, ou la seule scène en cours.
![« Qui entre ? » : Idris Koa est coché d'avance, la scène le déclare présent](captures/combat-qui-entre.jpg)

3. Une seconde invocation **ajoute** au plateau — les renforts. Une rencontre d'une autre scène
   **gare** le combat en cours et passe à la sienne.

Aucun pion n'est posé sur la carte : l'invocation remplit l'ordre du tour.

> 💡 **Depuis l'écran « Scène en cours »**, le bloc **Rencontres** a son bouton **Invoquer** : il
> passe à Combat-OS et ouvre directement « Qui entre ? ». → [Guide de l'écran](./15-Scene-en-cours.md)

Si un adversaire du bestiaire manque sur cette machine (campagne importée), il est **fabriqué depuis
son archétype**, et GM-OS le dit ; un PNJ supprimé depuis est sauté, et GM-OS le dit aussi.

---

## ⚔️ L'Atelier des adversaires (v6.5)

Le bouton **Fabriquer des adversaires**, sous l'ajout manuel, ouvre un atelier qui **crée** des combattants — pas seulement un nom et une coquille vide.

### D'où viennent les chiffres

**Du gabarit de fiche de votre jeu, et de nulle part ailleurs.** Chaque caractéristique y porte déjà sa valeur ordinaire et son plafond : un adversaire fabriqué est donc dans l'échelle du jeu par construction. Sa santé est ensuite calculée par la formule du pilote, exactement comme pour un personnage, et il entre en jeu **avec toute sa santé**.

**Ce qui part de 0 dans la fiche y reste** : l'armure, les blessures, la corruption, une compétence que personne n'apprend. Pour en donner à l'adversaire, favorisez le champ (▲).

> [!NOTE]
> Aucun chiffre n'est demandé à l'IA. C'est la leçon la plus chère de ce projet : un modèle qui recopie une table la recopie de travers sans que rien ne le dise. L'atelier tire, le livre décide des bornes.

### Les trois réglages

1. **L'archétype** — Brute, Tireur, Rapide, Meneur, Spécialiste, ou Quelconque pour du figurant. Il décide de ce qui est poussé vers le haut et de ce qui est laissé bas.
2. **Le rang** — Piétaille, Aguerri, Élite, Boss. Il décale les valeurs autour de la moyenne du jeu ; un boss n'est faible nulle part, sauf dans ce qui part de 0.
3. **Le nombre** — le rang en propose un par défaut (quatre piétailles, un boss).

### Ce que l'atelier a deviné, et que vous pouvez corriger

Sous les archétypes, une rangée de **puces** montre les caractéristiques que GM-OS compte pousser (▲ vert) et négliger (▼ rouge). Elles sont pré-remplies d'après les libellés de votre jeu — *GM-OS ne sait pas lequel de vos champs veut dire « fort »*, il le suppose. Cliquez pour corriger : favorisé → négligé → neutre.

**Votre correction est retenue**, par jeu et par archétype. On ne vous reposera pas la question.

### L'aperçu

Il montre le **premier exemplaire**, pas une moyenne — vous voyez ce que vous allez obtenir. **↻ Relancer** en tire un autre.

### Les trois sorties

| Bouton | Ce qu'il fait |
| :--- | :--- |
| **Envoyer au combat** | Les adversaires entrent directement dans l'ordre du tour, numérotés s'ils sont plusieurs. Rien n'est rangé dans la campagne. |
| **Garder dans la campagne** | Ils deviennent des PNJ avec leur fiche — réutilisables, projetables au Player Hub. |
| **Au bestiaire** | Range le modèle (pas les exemplaires) pour le retrouver plus tard. |

> [!NOTE]
> Un modèle rangé avant le 1ᵉʳ janvier 2027 a gardé les valeurs d'alors : 1 là où il fallait 0, et parfois 1 point de vie. Refaites-le.

### Revoir la fiche d'un adversaire

Chaque carte de combat porte un bouton **Fiche** : il ouvre, **en lecture**, toutes les caractéristiques du combattant rangées par section du gabarit de votre jeu.

Il fonctionne pour **tous** les combattants, et le pied de la fiche dit d'où viennent les valeurs :

| Ce qui est écrit | Ce que ça veut dire |
| :--- | :--- |
| *Valeurs lues sur la fiche de campagne* | Un PJ ou un PNJ enregistré : sa fiche est la source, et elle est à jour. |
| *Valeurs portées par le combattant* | Un adversaire fabriqué, qui n'existe que sur ce plateau. Si vous voulez le garder, refabriquez-le avec **Garder dans la campagne**. |

Un champ jamais rempli s'affiche **—** et non **0** : *un zéro se lit comme une valeur du jeu, et ferait croire à un adversaire incapable.*

> [!NOTE]
> La fiche est en lecture seule à dessein. Les jauges de la carte de combat se modifient déjà d'un clic ; deux endroits pour changer la même valeur finissent toujours par ne plus être d'accord.

**Deux boutons en pied de fiche**, pour garder un adversaire qui vous plaît :

| Bouton | Ce qu'il range, et sous quel nom |
| :--- | :--- |
| **Au bestiaire** | Le **modèle**, pour le refabriquer plus tard. Le numéro d'exemplaire est retiré : « Tireur 2 » devient « Tireur ». Son archétype et son rang voyagent avec lui — la Fabrique s'en souvient. |
| **Dans la campagne** | L'**individu**, avec son nom complet et ses points de vie actuels. Le combattant du plateau est ensuite **rattaché** à cette fiche : c'est la même créature, pas une copie qui divergerait au premier coup encaissé. |

> [!TIP]
> Le second bouton disparaît pour un PJ ou un PNJ déjà enregistré — les verser en campagne fabriquerait un doublon d'eux-mêmes.

### Le bestiaire

**Où il se trouve — deux portes :**

1. **Combat-OS → colonne de droite → ⚔ Fabriquer des adversaires**, puis l'onglet **Bestiaire** en haut de la fenêtre. Il porte le nombre de gabarits rangés pour le jeu en cours. C'est la porte de la séance.
2. **Barre latérale → Modèles de fiches** (écran « Bibliothèque des fiches et règles ») **→ onglet RÈGLES (DRIVERS) → sélectionnez un jeu → bouton BESTIAIRE.** C'est la porte de la préparation, et elle ouvre le bestiaire **du pilote sélectionné** — pas celui de la campagne ouverte, s'ils diffèrent.

On y relit chaque gabarit — son archétype, son rang, les valeurs saisies —, on le **renomme** (crayon), on l'**oublie** (corbeille), ou on **fabrique depuis lui** d'un bouton, ce qui bascule sur l'onglet *Fabriquer* avec la bonne source déjà choisie.

Dans l'onglet *Fabriquer*, les mêmes gabarits apparaissent en puces ambrées sous les archétypes : c'est le **sélecteur**, pour choisir une source sans quitter le flux. L'onglet, lui, est la **bibliothèque**.

> [!NOTE]
> Renommer un gabarit avec un nom déjà pris **dans le même jeu** est refusé et vous le dit — sinon l'autre disparaîtrait en silence. Le même nom dans un autre jeu ne pose aucun problème.


Un gabarit rangé **appartient au jeu, pas à la campagne** : votre pillard de Blade Runner resservira dans la campagne suivante. Un même nom pour un même jeu **remplace** l'ancien plutôt que d'empiler des doublons.

**Les bestiaires sont étanches d'un jeu à l'autre**, et à tous les niveaux : la liste, le remplacement sur le même nom, le refus d'un renommage en doublon, et jusqu'à vos corrections ▲▼ des caractéristiques. Un gabarit d'Alien ne s'affichera jamais dans une partie de Blade Runner — ses valeurs sont dans une autre échelle, il serait injouable sans que rien ne le signale.

**Il voyage avec son jeu.** Exporter un pilote en `.gmos-driver` (bouton *Exporter* de la Bibliothèque des fiches et règles, onglet *RÈGLES (DRIVERS)*) emporte son bestiaire ; l'importer le verse chez le destinataire, rangé sous le pilote importé. Réimporter deux fois le même fichier ne fabrique pas de doublons, et un bundle exporté avant le 03/09/2026 — qui n'en contient pas — s'importe sans rien effacer.

> [!TIP]
> **Reforger un jeu ne perd pas son bestiaire.** La Forge enrichit le pilote existant au lieu d'en créer un second, et le bestiaire suit son identifiant.

> [!NOTE]
> En revanche, **deux campagnes du même jeu partagent le même bestiaire**. C'est voulu : un pillard est un pillard. Il n'y a pas de bestiaire propre à une campagne.

Quand vous fabriquez depuis un gabarit du bestiaire, **ce que vous y avez saisi passe par-dessus le tirage**, champ par champ : ce que vous avez décidé est une décision, le reste est un remplissage. Les caractéristiques que vous n'avez pas fixées varient donc d'un exemplaire à l'autre — trois gardes du même modèle ne sont pas trois jumeaux.

> [!TIP]
> Le bestiaire entre dans la sauvegarde automatique, avec vos corrections de répartition.

### Les créatures du livre — l'onglet *Livre*

Depuis le 2026-11-05 (registre § 210, étape D ; dessiné dans Stitch et validé par David). Le
**bestiaire du pilote** porte les créatures du livre et des suppléments, remplies depuis le corpus
dans l'éditeur du pilote ([guide de la Forge des systèmes](./50-Forge-des-systemes.md#la-section-bestiaire)).
L'atelier les montre dans un troisième onglet, **Livre**, à côté de *Fabriquer* et *Bestiaire* :

- par **catégorie** du livre (« Xénomorphes aberrants », « Anathèmes »), chaque créature avec ses
  **valeurs**, ses **particularités** (« Protection 4 contre le feu »), ses **attaques** et sa source
  (livre et page) ;
- un **nombre** (1 à 20) et un **camp** ;
- **Au combat (n)** pose n exemplaires numérotés, sans rien tirer : leur fiche de plateau est celle
  que les colonnes du bestiaire remplissent. Ce qui ne remplit aucun champ (la Vitesse d'un
  xénomorphe, les attaques, la source) va dans leurs **notes**. **Pour Alien**, la créature arrive
  aussi **déclarée xénomorphe**, son profil tiré du rôle des colonnes (étape E) —
  [le manuel d'Alien](./54-Jeu-Alien.md#actions-et-xénomorphes--a6) ;
- **Décliner** range une **variante** dans *votre* bestiaire (« Biodrone XX121B (variante) », puis
  « (variante 2) ») : elle **copie** les valeurs et garde la trace de son modèle — l'onglet
  *Bestiaire* la dit « Variante de « Biodrone XX121B » (livre) ». Une correction du livre ne la
  change pas. Fabriquée ensuite, ses champs que le livre ne donne pas sont tirés comme pour un
  adversaire quelconque ;
- **Livre, p. N** (depuis le 2026-11-06) ouvre le PDF du livre à la page de la créature, quand la
  Forge connaît son chemin ([guide 50](./50-Forge-des-systemes.md#ouvrir-le-livre-à-la-page)).

Les deux bestiaires **coexistent** sans rien se prendre : le livre reste dans le pilote, vos gabarits
chez vous ; seul « Décliner » passe de l'un à l'autre (décision de David, 05/11/2026). Sous *Livre*,
les gestes de la fabrique (« Envoyer au combat », « Au bestiaire ») ne s'affichent pas.

![L'onglet Livre de l'atelier : Biodrone, Goreburster et Anathème monstrueux de Colonial Marines](captures/jeu-alien-bestiaire-atelier.jpg)

> Une **rencontre préparée** peut aussi compter des créatures du livre : la liste « + Ajouter… » de
> la Trame a un groupe **Créatures du livre**. Une créature retirée du pilote depuis n'entre pas, et
> l'invocation le dit.

*Illustré le 2026-10-03 avec la campagne de démonstration ; la disposition décrite est celle de la
refonte (lot L1).*
