# 🛡️ Pendragon — la tablette du joueur

> **Pilote :** Pendragon 2.5.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide Pendragon](../User%20Guides/54-Jeu-Pendragon.md).

## En bref

| Sur votre tablette | Pour Pendragon |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche du chevalier) |
| **Le jet** | Un **d20** sous la valeur d'un **Attribut**, « comme au Blackjack » : égaler la valeur, c'est le critique |
| **Après le jet** | La **case d'expérience**, le **second test** d'un trait raté, l'**Inspiration** d'une passion |
| **Cartes du jeu** | Aucune |
| **Réserves communes** | Aucune |
| **Modules du jeu** | Six registres du chevalier : **Phase d'hiver**, **Passions et afflictions**, **Honneur et faveurs**, **Écurie**, **Famille**, **Tournois et vie de cour** |

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique de Sire Évrain sur la tablette](captures/jeu-pendragon-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu de Sire Évrain, sur la tablette](captures/jeu-pendragon-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test** : le même panneau que celui du meneur, avec la même opposition.

1. **Composer** : choisissez l'**Attribut** dans un seul menu — les cinq caractéristiques (TAI,
   DEX, FOR, CON, ATT), les vingt-six traits, l'Honneur, les passions (« Allégeance — Arthur »),
   les compétences et les compétences de combat.
2. **Préparer** :
   - le **modificateur**, de −20 à +20, s'applique **à la valeur, jamais au dé** : ordinaire ±5,
     élevée ±10, extrême ±15, épique ±20 ;
   - la carte annonce ce que vaut la valeur modifiée avant le lancer : « Succès sur 1–16,
     critique sur 17, échec critique sur 20 » ;
   - l'**opposition** : aucune, une **valeur fixe** (une porte de 15 : il faut réussir *et*
     dépasser la valeur), **un adversaire** (le meneur donne sa valeur, les deux d20 partent
     ensemble) ou, pour un trait ou une passion, le **conflit intérieur** ;
   - la case **Test de Gloire** : le d20 contre votre Gloire divisée par 1 000.
3. **Lancer.**

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet de Sire Évrain, composantes choisies](captures/jeu-pendragon-tablette-test.jpg) | ![Le même panneau après Lancer : les dés et le bilan](captures/jeu-pendragon-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

### Le résultat

| Le dé | Ce que dit la tablette |
| :--- | :--- |
| égal à la valeur | **Succès critique** |
| sous la valeur | **Succès** — un 1 n'a rien de particulier |
| au-dessus | **Échec** |
| 20 (valeur sous 20) | **Échec critique** |
| valeur au-delà de 20 | **Bonus de critique** : à 24, un 16 fait 20, critique ; plus d'échec critique |
| valeur à 0 ou moins | **Échec automatique** |

En opposition, cinq issues : **victoire**, **succès partiel** (le perdant qui a réussi), **égalité**,
**défaite**, **échec mutuel**. Tout critique bat un succès normal.

### La case d'expérience

Une ligne sous le résultat dit ce qu'il advient de la case de l'Attribut :

- **cochée d'office** sur un critique (compétence, trait, passion, Honneur) ou sur un succès de
  passion ou d'Honneur ;
- **le trait opposé** coché d'office sur un échec critique de trait (Valeureux raté sur 20 : Couard) ;
- **« Cocher »**, au gré du meneur, sur un succès de compétence ou de trait « si l'action importe ».

Le test d'expérience lui-même se fait à la Phase d'hiver.

### Les traits et les passions

- **Un trait raté** fait tester aussitôt le **trait opposé** : le panneau le lance seul et dit la
  conduite du chevalier (agir fortement, agir selon le trait, ou au choix du joueur).
- **Le conflit intérieur** oppose un trait à une passion : celui qui l'emporte décide de la conduite.
- **Une passion réussie** rend le chevalier **Inspiré** (+5) ; sur un critique, **Enflammé** (+10).
  L'Inspiration reste sur votre fiche. À « Préparer », la case **« l'appliquer à ce test »** la lie
  à une compétence ou un trait ; ensuite elle s'y applique d'elle-même. **« Fin de l'Inspiration »**
  l'efface quand la situation est passée.
- **Test de décision (sans invocation)** : un test de passion qui ne consomme pas l'invocation du
  jour et ne crée pas d'Inspiration.

---

## Au combat

La carte du tour de combat — dégâts, bouclier, tir sur une cible, contrôle de la monture — **reste
au meneur**. Depuis la tablette, vous lancez le test d'arme ou d'Équitation ; le meneur applique
la suite dans Combat-OS. Le **zigzag** d'un tir s'affiche chez vous.

Vos **blessures** s'inscrivent sur votre fiche, une case par coup ; les **premiers soins**, la
**Chirurgie** et la guérison du dimanche se font au poste du meneur.

---

## Les six modules

Le meneur **accorde l'accès**, chevalier par chevalier, pendant la séance ; vous les ouvrez dans
l'onglet **Modules du jeu**. Vous n'y voyez que **votre** chevalier. Rien ne s'écrit sur la fiche
depuis la tablette : les décisions se confirment au poste du meneur.

| Module | Ce que vous y voyez | Ce que vous pouvez faire |
| :--- | :--- | :--- |
| **Phase d'hiver** | Votre dossier annuel, la progression en onze étapes, les résultats déjà conservés | **Mes choix pour cet hiver** › **Transmettre au MJ** : entraînement souhaité, choix de l'année. Avant l'ouverture : « Le MJ n'a pas encore ouvert ton dossier annuel. » |
| **Passions et afflictions** | Le jour de la fiction, vos passions (« Déjà invoquée aujourd'hui »), votre Inspiration, une Crise en cours, vos afflictions (Mélancolie, Malheur, Folie) et leur durée | Consulter. L'invocation et la Crise sont conduites par le meneur. |
| **Honneur et faveurs** | Votre **Honneur public**, vos **faveurs** (dettes et créances), vos **serments, accusations et réparations** | Consulter. Les fautes secrètes restent au meneur : seule la valeur publique vous parvient. |
| **Écurie et combat monté** | Vos cinq chevaux et la monture du jour, leur robe, âge, personnalité, tours et armure, vos poulains | Consulter. Les décisions d'écurie et d'élevage sont au meneur. |
| **Famille et succession** | Votre lignée, ses liens, la chronique de famille (sans les événements privés) | **Proposer une précision au MJ** : elle apparaît « Proposition à examiner » jusqu'à sa décision. |
| **Tournois et vie de cour** | Les lices et les résultats d'épreuves, la table du festin et ses invités, la chronique de cour | Consulter. Tournois, joutes et festins se jouent au poste du meneur. |

Trois vues du chevalier (vrais composants, rendus hors ligne avec une chevalière fictive) :

![Passions et afflictions, vue du joueur](../User%20Guides/captures/jeu-pendragon-passions-hors-ligne.png)

![Honneur et faveurs, vue du joueur : seule la valeur publique, sans les fautes secrètes](../User%20Guides/captures/jeu-pendragon-honneur-hors-ligne.png)

![Le festin vu du chevalier, sur un écran étroit](../User%20Guides/captures/jeu-pendragon-festin-hors-ligne.png)

---

## Mesurer sur une carte

Pendragon compte en mètres : **Mesurer** donne la distance et la portée — mêlée (2 m), **Courte**
(jusqu'à 30 m), **Moyenne** (jusqu'à 100 m, −5), **Longue** (jusqu'à 200 m, −10).

---

## Ce que le meneur garde

- Le tour de combat, le tir, le contrôle de la monture, les soins.
- Les registres des six modules : décisions d'hiver, Crises, fautes secrètes, écurie, élevage,
  succession, tournois et festins ; toute écriture sur la fiche passe par son poste.

---

*Page écrite le 2026-12-14 d'après le pilote 2.5.0 (six modules, portées), le panneau de jet
(`PanneauDeJet`, blocs réservés au meneur) et la vue joueur des modules (`VuesPendragon` et ses six
vues). Les modules ont été essayés par David le 03/12, Hub compris ; cette page n'a pas été
relue sur une tablette réelle.*
