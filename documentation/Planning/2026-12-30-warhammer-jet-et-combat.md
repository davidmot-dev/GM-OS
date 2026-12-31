---
title: "Warhammer — le jet, l'opposition et le coup porté"
date: 2026-12-30
type: chantier
jeux: ["Warhammer"]
modules: ["Dice-OS", "Combat-OS", "Fiches-de-personnage"]
---

# Warhammer — le jet, l'opposition et le coup porté — spécification, 30/12/2026

> Demande de David (30/12/2026) : « je vais commencer Warhammer (V4) », puis « oui, écris la
> spécification et déplace l'errata, j'ai commencé à Forger Warhammer ».
>
> État : clos. T0 à T7 faits le 30/12, T8 et T9 le 31/12 ; pilote 2.0.0 essayé par David le 31/12 (« les essais sont bons »),
> C24 compris — registre § 386, qui fait foi. Un défaut trouvé ensuite, sur les PNJ soignés depuis leur carte, corrigé le même jour : registre § 1 bis.

Source : `Livre de base.pdf` (4e édition, version française de Khaos Project). Pages **imprimées** ;
PDF = imprimée + 2.

**Mots employés.** *DR* : Degrés de Réussite. *BE*, *BF* : Bonus d'Endurance, Bonus de Force, soit le
chiffre des dizaines de la caractéristique. *PA* : points d'armure. *Valeur modifiée* : la compétence ou
la caractéristique, après difficulté et bonus.

## La source — réglée le 30/12

Le dossier du NAS contient deux livres de base français :

| Fichier | Ce que c'est |
| --- | --- |
| `Livre de base.pdf` (128 Mo) | Celui que David a désigné, et que cite `livres.json` : l'édition française de Khaos Project. « DR », « Tests spectaculaires », « Tableau des Oups ! ». |
| `Warhammer 4 - Livre de base.pdf` (68 Mo) | Une autre traduction, sans aucun crédit français. « SL », « Tests dramatiques », « Oops! », nombreuses fautes. |

La première forge de `docs/systems/warhammer/rules/` (30/12, 18 h 48) citait **le second**. David a tout
reforgé depuis le bon livre le soir même (T0). Ce que le mauvais livre faisait dire aux fiches :

- leur vocabulaire n'était pas celui du livre de la table ;
- **les jambes sont interverties** : le livre dit 80-89 jambe gauche, 90-00 jambe droite (p. 159, lu en
  image) ; la fiche des dégâts disait l'inverse.

**L'errata n'est pas entièrement inclus** dans `Livre de base.pdf`. Une comparaison automatique retrouve
presque toutes ses corrections, mais pas toutes :

- p. 169, État Inconscient : le livre garde l'ancien texte. L'errata fait foi : l'attaque au corps à corps
  touche automatiquement, à la localisation choisie, avec le maximum de DR, et inflige une Blessure critique.
- p. 178, ligne 81-85 : vérifié en image. L'errata y écrit « Assommé », un État absent de la liste de la
  p. 167 ; le livre imprime déjà « 1 État Sonné et 1 État À Terre ». Rien à reprendre.

## Le quoi

### Parcours

1. **Un joueur fait un Test.** Sur sa tablette, Molli choisit Athlétisme, valeur 34. David a annoncé
   « Accessible ». Le panneau montre « 34 + 20 = 54 ». Elle lance 21 et lit « Succès, DR +3 ».
2. **Un Test opposé.** David ouvre le jet de Salundra contre un garde. Le panneau montre les deux DR, dit
   qui l'emporte et de combien, même quand les deux ont échoué.
3. **Une attaque au corps à corps.** Depuis la carte de Combat-OS, l'attaquant frappe sa cible. GM-OS lance
   les deux Tests, désigne le vainqueur, lit la localisation sur le dé inversé, calcule les dégâts et
   propose « Porter le coup ». David confirme : la cible perd ses Points de Blessure, l'Avantage bouge.
4. **Un tir.** Pas d'opposition, sauf les exceptions du livre. David choisit la portée ; le reste est
   identique.
5. **Un double.** GM-OS annonce le Critique ou la Maladresse, lance la table voulue et affiche la ligne.
6. **La Chance.** Après un échec, le joueur dépense 1 point pour relancer, ou ajoute +1 DR au jet
   qu'il vient de faire. Le point part de sa fiche.
7. **La fin du Round.** GM-OS rappelle ce qui s'applique : l'Avantage perdu, l'hémorragie, le poison.

### Critères d'acceptation

**Le Test** (p. 149-155)

- C1 · Un Test réussit si le d100 est inférieur ou égal à la valeur modifiée. 01-05 réussit toujours,
  96-00 échoue toujours. — essai
- C2 · DR = dizaine de la valeur modifiée − dizaine du dé, négatif compris. Réussite automatique : +1 au
  moins. Échec automatique : −1 au plus. — essai, sur les exemples du livre (tableau plus bas)
- C3 · Les sept difficultés de la p. 153, de +60 à −30, se choisissent par leur nom. Combinées, elles
  restent entre −30 et +60 (p. 162). L'Avantage et le Soutien s'ajoutent hors de cette borne. — essai
- C4 · Un Test spectaculaire dit la ligne du Tableau des Résultats (p. 152) ; un DR 0 distingue le succès
  minime de l'échec minime. — essai
- C5 · Le Soutien ajoute +10 par personnage, dans la limite du bonus de la caractéristique (p. 155). — essai
- C6 · Une compétence de base sans augmentation se teste sur sa caractéristique ; une compétence avancée
  sans augmentation n'est pas proposée. — essai

**L'opposition** (p. 153-154)

- C7 · Le plus haut DR l'emporte, même si les deux Tests échouent. À égalité, la plus haute compétence ou
  caractéristique, **sans** les modificateurs. Encore égal : GM-OS le dit et propose de relancer. — essai
- C8 · Le DR final est l'écart entre les deux DR. — essai

**Le coup** (p. 159-160, 172)

- C9 · La localisation se lit sur le dé d'attaque inversé, contre la table p. 159 : 23 donne 32, bras droit ;
  05 donne 50, corps ; 00 reste 00, jambe droite. — essai
- C10 · Dégâts = dégâts de l'arme + DR. Perte = dégâts − BE − PA de la zone, 1 au minimum. — essai
- C11 · Perte supérieure aux Points de Blessure restants : la jauge s'arrête à 0, la cible est À Terre et
  subit une Blessure critique. — essai
- C12 · Un double réussi, au Corps à corps ou aux Projectiles, fait un Critique, **pour l'attaquant comme
  pour le défenseur**. Un double raté fait une Maladresse, qui n'empêche pas de gagner l'opposition. — essai
- C13 · La localisation d'un Coup Critique se tire sur un **nouveau** d100, non inversé (p. 174). — essai
- C14 · Rien ne s'écrit sur la cible sans « Porter le coup ». — essai

**Les tables** (p. 160, 172-178)

- C26 · Une Maladresse tire sur le Tableau des Oups !, une Blessure critique sur le tableau de sa zone. Les
  lignes sont celles du livre, dans Table-OS. — essai
- C27 · Une cible passée sous 0 de moins que son Bonus d'Endurance retire 20 à ce tirage, 01 au minimum. Un
  Coup Critique n'en bénéficie pas. — essai
- C28 · Une Maladresse paire avec une arme à Poudre noire, mécanique ou explosive fait un Incident de tir :
  le chiffre des unités donne le DR. — essai

**L'Avantage** (p. 164)

- C15 · Chaque point ajoute +10 aux Tests de combat et de psychologie. — essai
- C16 · Gagner l'opposition donne +1. La perdre, perdre un Point de Blessure ou subir un État le ramène
  à 0. La fin du combat aussi. — essai
- C17 · En fin de Round, qui n'a rien gagné, ou finit en infériorité numérique, perd 1. GM-OS le propose,
  David tranche pour l'infériorité. — essai
- C18 · David peut corriger l'Avantage à la main à tout moment. — essai

**Les réserves** (p. 170-172)

- C19 · Un point de Chance relance un Test **raté**, une seule fois, ou ajoute +1 DR après le jet. — essai
- C20 · La Chance remonte au niveau du Destin en début de séance, sur un geste de David. — essai
- C21 · Destin, Résilience et Détermination se dépensent depuis la fiche. Aucun effet de Destin n'est
  automatique. — essai

**Les États** (p. 167-169)

- C22 · Le même État cumulé additionne ses malus ; des États différents ne gardent que le pire. — essai

**À la table**

- C23 · La tablette du joueur et le poste de David donnent le même DR pour le même dé. — essai
- C24 · Le jet se lit d'un coup d'œil : valeur, difficulté, dé, DR, verdict. — à l'écran par David
- C25 · Aucun autre jeu ne change. — essai : la suite complète

### Hors champ de cette étape

- La magie (p. 234-237), les prières (p. 217-221), la Corruption (p. 182).
- Les effets **appliqués seuls** des Blessures critiques : GM-OS affiche la ligne, David applique.
- Les Atouts et Défauts d'arme, sauf ceux de T8.
- Les carrières, l'expérience, l'entre-deux-aventures.
- Le combat monté, l'Empoignade, les tables de localisation des créatures non humaines.

### Ce que David garde

Points de Blessure, Chance, Destin, Résilience, Détermination vivent sur la fiche : sauvegardés et
exportés comme le reste. L'Avantage et les États d'un combattant vivent sur le plateau de Combat-OS et
disparaissent avec le combat.

## Exemples du livre, repris comme essais

| Page | Valeur modifiée | Dé | Attendu |
| --- | --- | --- | --- |
| 152 | 49 | 21 | succès, DR +2 |
| 152 | 39 | 82 | échec, DR −5 |
| 153 | 41 − 30 = 11 | 35 | échec, DR −2 (le livre ne dit que « échec ») |
| 154 | 47 contre 46 | 04 contre 16 | DR +4 contre +3 : le premier l'emporte |
| 154 | 45 contre 63 | 21 contre 91 | DR +2 contre −3 : DR final 5 |
| 154-155 | 58, trois fois | 63, 11, 42 | DR −1, +4, +1 |
| 158 | 34 + 20 = 54 | 21 | succès, DR +3 |
| 160 | — | DR −3 contre −5 | la Maladresse l'emporte, DR final +2 |
| 172 | 10 dégâts, BE 3, PA 1 | — | perte de 6 |

Le Test étendu de la p. 154 repart de zéro après un total négatif : −1, puis 4, puis 5.

### Là où le livre se tait ou se contredit

- **La dizaine de « 00 »** vaut 10, puisque 00 se lit 100. Le livre ne le dit pas. Sans cette lecture, un
  00 donnerait un bon DR avant le plafond de −1.
- **Le départage à DR égal** se fait sur « la Compétence ou la Caractéristique la plus élevée » (p. 154), sans un
  mot des modificateurs. GM-OS compare les scores nus. Encore égal, le livre laisse au meneur le statu quo
  ou la relance.
- **Le −20 au Tableau des Critiques** (p. 172, errata) : « si vos Points de Blessure en négatifs
  sont inférieurs à votre Bonus d'Endurance (donc inférieur à −4 si votre BE est de 4) ». La phrase vise un petit
  dépassement, la parenthèse un grand. David a tranché le 30/12 : dépassement **plus petit** que le
  BE, donc une blessure moins grave (`lireLeCritique`).
- **L'Esquive ne fait pas de Critique** : l'errata réserve les Critiques aux Tests de Corps à corps ou de
  Projectiles (p. 159).
- **Une valeur modifiée négative** compte pour 0 dans le DR.
- **Les noms de difficulté** dérapent dans un exemple de la p. 162 (« Facile (+20) », « Difficile (-10) »).
  La table p. 153 fait foi : Accessible +20, Complexe −10.

## Décisions

- 30/12 — David : l'errata n'est pas un supplément. Il est maintenant le champ `errata` du livre de base
  dans `livres.json`, et `supplements.json` est vide.
- 30/12 — David, sur les cinq questions : *« tes conseils partout »*. Donc :
  - **Q1 · L'ordre** : le jet, l'opposition et le combat d'abord ; la magie et les prières dans un second
    chantier.
  - **Q2 · Les règles optionnelles** : des réglages du pilote, tous éteints au départ — DR rapide (p. 152),
    Critiques hors combat (p. 153), Tests étendus à DR 0 (p. 155), Mort subite (p. 173). Le bonus au-delà de
    100 % (p. 151) attend : le livre n'explique pas comment il se combine au calcul du DR.
  - **Q3 · Le plafond d'Avantage** (p. 164) : aucun, comme la règle de base, avec le réglage prêt.
  - **Q4 · La défense** : GM-OS la lance au poste de David pour les adversaires ; pour un PJ attaqué, David
    la lance ou la saisit. Aucune demande ne part sur la tablette.
  - **Q5 · L'Avantage sur les tablettes** : visible pour les PJ, au meneur seul pour les adversaires.
- 30/12 — David, « oui » aux deux points restés ouverts après T3 : le −20 vaut pour un petit dépassement ; les
  tables deviennent T3 bis, avant T4.
- 30/12 — David, sur les maquettes de T5 : *« je prends les difficultés en boutons avec l'opposition »* → A avec C.
  *« je n'ai pas encore créer le drivers »* → T5 à T8 s'essaient sur des fiches d'essai ; le vrai pilote vient à T9.
- 30/12 — David : *« supprime le dossier errata »* → `supplements/errata/` (un inventaire, aucun sujet
  retenu) est supprimé.

## Le comment

### Fichiers et réutilisation

| Fichier | Ce qui change |
| --- | --- |
| `src/modules/dice/systemes/warhammer.ts` (nouveau) | Règles pures : juger un Test, opposer, localiser, choisir le Critique |
| `src/modules/dice/systemes/degatsDeWarhammer.ts` (nouveau) | Dégâts, perte, Atouts et Défauts retenus |
| `src/modules/dice/systemes/tablesDeWarhammer.ts` (nouveau) | Quelle table tirer, comment lire le dé |
| `databases/tables/Warhammer/` (nouveau) | Les cinq tables, dans Table-OS, comme Alien et Blade Runner |
| `src/modules/dice/DescripteurDeJet.ts` | Le bloc `jet.warhammer` ; le calcul dans `preparerLeJet`, à côté de `runequest` |
| `src/modules/dice/systemes/jetDeWarhammer.ts` (nouveau) | Le bloc du pilote : lire la fiche, régler la valeur, dire le résultat |
| `src/modules/dice/degresDeReussite.ts` | `automatiques` : les bornes 01-05 et 96-00, facultatives |
| `src/modules/dice/resultatVenuDeLaTablette.ts` | Le poste garde les mots du livre venus de la tablette |
| `src/modules/dice/lectureDuPilote.ts` | Relu à T4 : rien à changer, il ne traite que les d20 |
| `src/modules/session/components/fields/WarhammerAuJet.tsx` (nouveau) | Préparation et suites du jet, sur le modèle de `RuneQuestAuJet.tsx` |
| `src/modules/session/components/fields/PanneauDeJet.tsx` | Le branchement seul : le fichier fait déjà 5 429 lignes |
| `src/modules/combat/logic/coupsDeWarhammer.ts` (nouveau) | La perte de Points de Blessure par zone |
| `src/modules/combat/logic/jetDuCombattant.ts` | Une ligne dans `JEUX_DU_COMBAT`, dégâts « porte-du-jeu » |
| `src/modules/combat/components/CombatCard.tsx`, `JetDuCombattant.tsx` | L'Avantage et « Attaquer » |
| `src/modules/forge/rules/controlesDuPilote.ts` | Les contrôles du bloc `jet.warhammer` et de ses champs |
| `src/types/drivers.ts` | Les types de `combat.blessuresWarhammer` |
| `src/modules/dice/systemes/etatsDeWarhammer.ts` (nouveau) | Les 12 États : malus, cumul, ce qu'ils donnent à l'adversaire, rappels de fin de Round |
| `src/modules/combat/porterUnCoupDeWarhammer.ts` (nouveau) | La seule porte qui écrit un coup : Points de Blessure, Avantage, États, journal |
| `src/modules/session/components/fields/CoupDeWarhammer.tsx` (nouveau) | Le panneau du coup |
| `src/modules/combat/components/AvantageDeWarhammer.tsx`, `FinDuRoundDeWarhammer.tsx` (nouveaux) | Le compteur de la carte ; le règlement du Round |
| `src/modules/remote/logic/caviardageDesJoueurs.ts` | L'Avantage d'un adversaire ne part pas à la table |
| `src/modules/dice/systemes/reservesDeWarhammer.ts` (nouveau) | Les quatre réserves : maximums, dépense, « Début de séance » |
| `src/modules/session/components/fields/ReservesWarhammer.tsx` (nouveau) | La Chance sous le Test ; la carte des réserves |
| `src/modules/dice/systemes/atoutsDeWarhammer.ts` (nouveau) | Les dix Atouts et Défauts comptés : lire la case de la fiche, dire ce qui joue |
| `src/modules/table/gestesDesHeros.ts`, `src/types/drivers.ts` | `max.plusChamp` : un plafond fait de deux champs |

**Réutilisé tel quel** : l'initiative triée et ses départages (`combat.departages`, Agilité à égalité,
p. 156) ; le jet lancé depuis la carte (§ 267 du registre) ; les états du plateau (`statuses`).

**Pourquoi une mécanique propre, et pas l'échelle `doubles`** (`degresDeReussite.ts`). Elle compte un 96 sous
100 comme une réussite, ignore 02-05, et sa marge est la dizaine du dé : c'est l'option « DR rapide », pas
la règle.

**Pourquoi `combat.blessuresWarhammer`, et pas `combat.coupsLocalises`.** Ce champ-là est lu par toute la
chaîne des coups de RuneQuest, avec ses sept zones et ses points de vie par zone. Warhammer a six zones et
une seule jauge. `blessuresPendragon` est le précédent à suivre.

### Le bloc du pilote (T4)

```json
"jet": {
  "sens": "sous-ou-egal",
  "reserve": { "base": 1, "max": 1, "faces": 100 },
  "seuil": [{ "id": "test", "label": "Test", "sectionId": "competences",
              "sectionsSupplementaires": ["caracteristiques"] }],
  "warhammer": {
    "caracteristiques": ["cc", "ct", "f", "e", "i", "ag", "dex", "int", "fm", "soc"],
    "saisie": "augmentations",
    "competences": {
      "athletisme": { "caracteristique": "ag" },
      "guerison": { "caracteristique": "int", "avancee": true }
    }
  }
}
```

- **Une seule composante** au seuil : la Caractéristique s'ajoute d'elle-même.
- `saisie` dit ce que porte le champ d'une Compétence, `augmentations` ou `total`. Obligatoire : une erreur compte
  la Caractéristique deux fois.
- Facultatifs : `options` (`drRapide`, `critiquesHorsCombat`, `etenduSansZero`), `plafondDAvantage` (un nombre, ou
  `{ "bonusDe": "i" }`).
- Les noms de champs sont des exemples : le contrôle de la Forge refuse ceux que la fiche ne porte pas, et les
  champs que le menu proposerait sans que le bloc les connaisse.

Fait en T5 : `WarhammerAuJet.tsx` (préparation, résultat, opposition) et `adversairesDeWarhammer.ts` (qui peut
s'opposer). La préparation voyage dans la demande du meneur (`CompositionDemandee.warhammer`, relue par
`lireLeChoixDeWarhammer`). L'opposition reste au poste : rien n'en paraît sur la tablette.

### Le bloc du pilote (T6)

```json
"jet": { "warhammer": {
  "combat": {
    "corpsACorps": ["cac_base", "cac_escrime"],
    "projectiles": ["proj_arc"],
    "avantage": ["esquive", "calme", "intimidation"]
  }
} },
"combat": {
  "statsToTrack": [{ "fieldId": "pb", "label": "Points de Blessure", "isMainHP": true, "max": "pb_max" }],
  "blessuresWarhammer": {
    "mecanique": "warhammer",
    "endurance": "e", "force": "f",
    "armures": { "tete": "pa_tete", "brasGauche": "pa_bg", "brasDroit": "pa_bd",
                 "corps": "pa_corps", "jambeGauche": "pa_jg", "jambeDroite": "pa_jd" },
    "armes": [{ "nom": "arme1", "degats": "arme1_degats" }]
  }
}
```

- La jauge principale (`isMainHP`) est obligatoire : c'est elle qui perd les Points de Blessure.
- `endurance` et `force` nomment les Caractéristiques ; GM-OS en prend le Bonus.
- Les Dégâts d'une arme s'écrivent « +BF +4 » ou « +9 ».
- `avantage` nomme les Tests de combat ou de psychologie qui ne portent pas de coup (p. 164).
- La Forge refuse un champ absent de la fiche ; elle avertit si `combat` ou une zone d'armure manque.

Fait en T6, avec ce qui n'était pas dans les maquettes :

- **Qui porte le coup** : celui qui lance, si son Test en porte un ; sinon son adversaire (une Esquive contre un
  Corps à corps). Un tir a une cible, qui ne se défend pas.
- **« Dé déjà lancé »**, au poste seulement : un dé jeté sur la table se saisit avant « Lancer ».
- **Le coup d'un PJ se porte au poste**, depuis sa fiche. La tablette ne montre que son Test.
- **Une cible hors du plateau** : le panneau le dit et n'écrit rien.
- **À 0 Point de Blessure**, la cible est À Terre, pas morte. Seule l'étiquette « Mort » inscrit un décès au journal.
- **Laissé au meneur** : les effets des Critiques, des Oups ! et des États en fin de Round ; GM-OS les rappelle.

### Le bloc du pilote (T7)

```json
"jet": { "warhammer": {
  "reserves": {
    "chance": "chance", "destin": "destin", "determination": "determination", "resilience": "resilience",
    "chanceux": "talent_chanceux", "obstine": "talent_obstine"
  }
} }
```

- Les quatre premiers champs portent les points **restants**. Les deux derniers, facultatifs, portent le niveau d'un
  Talent, qui s'ajoute au maximum. La Forge refuse un champ absent de la fiche ; elle avertit si `reserves` manque.
- Rien à déclarer pour « Début de séance » : GM-OS y ajoute la Chance dès que `reserves` existe.

Fait en T7 :

- **Sous un Test**, au poste et sur la tablette : « Relancer (1 Chance) » après un échec, une fois par Test ;
  « +1 DR (1 Chance) ». Dans un Test opposé, chaque camp dépense la sienne, tant que le coup n'est pas porté.
- **Un joueur qui a payé sur sa tablette** ne paie pas deux fois : au poste, le dé saisi accepte ses DR de Chance.
- **La carte des réserves** : chaque dépense du livre est un bouton, écrit la fiche et se dit au journal. Destin et
  Résilience demandent confirmation. Perdre l'un ramène la Chance, ou la Détermination, à son nouveau maximum.
- **« Motivation suivie »** rend un point de Détermination, au meneur seulement.
- `descripteur.fortune` n'a pas servi : il ne sait pas ajouter un DR.
- **Laissé à la table** : les effets de Destin, de Détermination et de Résilience. « Je ne faillirai pas ! » se joue en
  saisissant le dé choisi ; GM-OS n'impose pas la victoire à DR +1.
- **Silence du livre** : il ne borne pas les +1 DR d'un même Test. GM-OS non plus.

### Le bloc du pilote (T8)

```json
"combat": { "blessuresWarhammer": {
  "armes": [{ "nom": "arme1", "degats": "arme1_degats", "atouts": "arme1_atouts" }]
} }
```

- `atouts` est une case de **texte libre**, écrite comme dans le livre : « Dévastatrice, Percutante, Taille ».
  Accents, majuscules et ordre ne comptent pas. La Forge refuse un champ absent de la fiche ; elle avertit si aucune
  arme n'a d'`atouts`.
- GM-OS en **compte dix** : Défensive, Dévastatrice, Percutante, Perforante, Empaleuse, Pointue, Précise, Inoffensive,
  Imprécise, Épuisante. Les autres sont rappelés sous le calcul (« À appliquer à la main : Taille »).
- Les Atouts d'une **munition** s'écrivent sur la ligne de l'arme : « Arc : Empaleuse » (p. 296).

Fait en T8 :

- **L'arme se choisit avant de lancer**, au poste et sur la tablette : Précise, Pointue, Imprécise et Défensive changent
  le Test. La liste ne paraît que si la fiche porte des Atouts. L'arme voyage avec la demande du meneur.
- **L'arme de l'adversaire** (« Son arme ») se choisit au poste seulement. Défensive y compte quand il se défend.
- **Corriger l'arme sous le résultat** rejuge le Test sur le même dé, tant que le coup n'est pas porté.
- **Sans Augmentation dans le Groupe de l'arme** (p. 296) : une case retire les Atouts et garde les Défauts. Elle est
  cochée d'office quand la Compétence testée n'a aucune Augmentation.
- **Épuisante** : Percutante et Dévastatrice attendent la case « a Chargé ce Tour ».
- **Perforante** : la fiche ne dit pas si une armure est en cuir ou en métal. GM-OS suppose le métal et ignore 1 PA ;
  un compteur « PA sans métal » dit ceux qu'il faut ignorer en entier.
- **Les mains nues** sont Inoffensives d'office : armure doublée, et le coup peut ne rien retirer.
- **Silence du livre** : il ne dit pas si un 0 des unités vaut 0 ou 10. GM-OS compte 0, comme pour l'Incident de tir.

### Le bloc du pilote (T9)

Une ligne libre de Compétence dit elle-même sa Caractéristique :

```json
"codes": { "CC": "capacite_combat", "Ag": "agilite" },
"lignes": { "competence_libre_1": { "nom": "competence_libre_1_nom", "caracteristique": "competence_libre_1_caracteristique" } }
```

- Le **nom** se cherche parmi les 45 Compétences du livre (`competencesDeWarhammer.ts`) ; ce qui suit la
  parenthèse est la Spécialisation. La colonne ne sert qu'à un nom inconnu, et le jet se refuse sans elle.
- Points de Blessure : `force // 10 * (1 - petit) + 2 * (endurance // 10) + force_mentale // 10 + dur_a_cuire`.
  `//` est la division entière ; `/` garderait les décimales.

### Données : qui lit, qui écrit

- **Points de Blessure** : la jauge principale de la fiche. Une seule porte d'écriture, `handleApplyImpact`
  (`entitySlice.ts`) ; pour un combattant autonome, le plateau, comme `coupsLocalises.ts`.
- **Avantage** : un champ neuf du combattant (`combat/types.ts`), un seul écrivain dans `useCombatStore`.
- **Chance, Destin, Résilience, Détermination** : des champs de la fiche, en points restants. Trois écrivains : le
  panneau de jet (poste et tablette), « Début de séance », et la main de David sur la fiche.

### Risques GM-OS

- [x] Fenêtres : hub et projecteur n'écrivent pas l'Avantage ; il vit dans `useCombatStore`, déjà réservé au meneur.
- [x] Tablettes : aucun code de T6 n'y écrit ; contexte non sûr, pas de `crypto.randomUUID` ; une tablette rechargée perd son état.
- [x] Caviardage : l'Avantage d'un adversaire ne part pas aux joueurs, ni par la voie rapide ni par la complète. Ses
      Points de Blessure et sa fiche non plus, depuis le 30/12 et pour tous les jeux (registre § 1 bis).
- [x] Sélecteur zustand : ne jamais y fabriquer un tableau.
- [x] Textes : clés i18n présentes ; tailles dans les deux régimes.
- [ ] Chemin de données, ports, Échap : non concernés à ce stade.

### Écran : prompt Stitch

Trois états à dessiner avant T5, depuis des captures du panneau actuel : la préparation (valeur, difficulté,
Avantage, Soutien), le verdict avec le DR en grand, et le coup (localisation, calcul, « Porter le coup »).
Aucune interface codée avant le choix de David. Faites le 30/12 :
[prompts](2026-12-30-warhammer-panneau-prompt-stitch.md), [images et relecture](visuels/warhammer-jet-2026-12-30/README.md).

### Essais

`npx vitest run --maxWorkers=4 <fichiers>`, `npx tsc -b`, eslint ; un e2e tablette → poste pour C23 ;
`npm run build` avant l'e2e.

## Tâches

- [x] T0 · Réponses Q1 à Q5 reportées ; corpus reforgé par David depuis le bon livre, puis contrôlé contre le
      livre et l'errata, douze fiches corrigées — préalable · fait le 30/12
- [x] T1 · Juger un Test : seuil, automatiques, DR, difficulté, Soutien — `warhammer.ts` — couvre C1 à C6 ·
      essai : `warhammer.test.ts`, exemples du livre · touche src/ ⛔ · fait le 30/12 :
      `npx vitest run src/modules/dice --maxWorkers=3`, 1 685 passés dont 53 nouveaux ; `npx tsc -b` et eslint à 0
- [x] T2 · Opposer deux Tests — `warhammer.ts` — couvre C7, C8 · essai : `warhammer.test.ts` · touche src/ ⛔ ·
      fait le 30/12 (`opposerLesTests`) : `npx vitest run src/modules/dice/systemes/warhammer.test.ts
      --maxWorkers=2`, 60 passés ; `npx tsc -b` et eslint à 0
- [x] T3 · Localiser, compter les dégâts, reconnaître Critique et Maladresse — `degatsDeWarhammer.ts` —
      couvre C9 à C13 · essai : `degatsDeWarhammer.test.ts` · touche src/ ⛔ · fait le 30/12 :
      `npx vitest run src/modules/dice/systemes/degatsDeWarhammer.test.ts --maxWorkers=2`, 23 passés ;
      `npx tsc -b` et eslint à 0
- [x] T3 bis · Les tables : Oups !, Incident de tir, quatre Tableaux des Critiques — `databases/tables/Warhammer/`,
      `tablesDeWarhammer.ts` — couvre C26 à C28 · essai : `tablesDeWarhammer.test.ts` · touche src/ ⛔ · fait le
      30/12 : `npx vitest run src/modules/dice/systemes/tablesDeWarhammer.test.ts --maxWorkers=2` ; lignes relevées
      en image, puis comparées par script au texte du livre (États, difficultés, traumatismes : aucun écart)
- [x] T4 · Le bloc `jet.warhammer`, sa préparation et ses contrôles — couvre C1 à C6, C23 · essai :
      `jetDeWarhammer.test.ts`, `controlesDuPilote.warhammer.test.ts`, `PanneauDeJet.warhammer.test.tsx` (poste et
      tablette), `warhammerAuPupitre.test.tsx` · touche src/ ⛔ · fait le 30/12 : `npx vitest run` sur
      `src/modules/dice` (1 758 passés), `forge/rules`, `combat` et les panneaux de la fiche (tous passés) ;
      `npx tsc -b` et eslint à 0
- [x] T5 · Le panneau de jet, poste et tablette, après Stitch — couvre C4, C7, C23, C24 · essai :
      `WarhammerAuJet.test.tsx`, e2e ; à essayer par David · touche src/ ⛔ · fait le 30/12 : `npx vitest run` sur
      `src/modules/dice`, les panneaux de la fiche, `combat` et la tablette, tous passés ;
      `npx playwright test e2e/jetDeWarhammerSurLaTablette.spec.ts` (vraie tablette Edge, pilote fictif), 1 passé ;
      `npx tsc -b` et eslint à 0. C24 reste à juger à l'écran par David, avec le pilote de T9
- [x] T6 · « Attaquer », « Porter le coup », l'Avantage et la fin du Round — couvre C10, C11, C14 à C18, C22 ·
      essai : `etatsDeWarhammer.test.ts`, `coupsDeWarhammer.test.ts`, `porterUnCoupDeWarhammer.test.ts`,
      `CoupDeWarhammer.test.tsx`, `avantageDeWarhammer.test.tsx` ; à essayer par David · touche src/ ⛔ · fait le
      30/12 : `npx vitest run` sur `combat`, `remote`, `components/hub`, `forge/rules` (2 443 passés), puis sur
      `session`, `dice`, `hooks` ; `npx playwright test e2e/jetDeWarhammerSurLaTablette.spec.ts`, 1 passé ;
      `npx tsc -b` et eslint à 0
- [x] T7 · La Chance et les autres réserves — couvre C19 à C21 · essai : `reservesDeWarhammer.test.ts`,
      `ReservesWarhammer.test.tsx`, `CoupDeWarhammer.test.tsx` ; à essayer par David · touche src/ ⛔ · fait le 30/12 :
      `npx vitest run` sur `dice`, `table`, `forge/rules` (2 881 passés), puis `session`, `remote`, `components/hub`
      et `combat` (3 876) ; `npx playwright test e2e/jetDeWarhammerSurLaTablette.spec.ts`, 1 passé ; `npx tsc -b` et
      eslint à 0
- [x] T8 · Les Atouts et Défauts qui changent le calcul d'un coup : Dévastatrice, Percutante, Perforante,
      Empaleuse, Inoffensive, Pointue, Précise, Imprécise, Défensive (p. 298-299) — couvre C10, C12 · essai :
      `degatsDeWarhammer.test.ts`, `atoutsDeWarhammer.test.ts`, `coupsDeWarhammer.test.ts`,
      `CoupDeWarhammer.test.tsx` ; à essayer par David · touche src/ ⛔ · fait le 31/12 :
      `npx vitest run` sur `dice`, `forge/rules` et `combat` (3 854 passés), puis `session`, `components/hub` et
      `remote` (2 692) ; `npx playwright test e2e/jetDeWarhammerSurLaTablette.spec.ts`, 1 passé ; `npx tsc -b` et
      eslint à 0
- [x] T9 · Le pilote 2.0.0, la fiche HTML, le manuel, le guide des joueurs et le cerveau — skill
      `finir-un-pilote` — couvre C6, C25 · essai : `controlerLePilote` à zéro constat, suite complète · touche src/ ⛔ ·
      fait le 31/12 : `node outils/warhammer/verifier_pilote.mjs`, 0 constat ; suite complète le 31/12, 13 861 passés et 4 sautés ; à essayer par David

## Analyse

- 30/12 — Chaque critère a une tâche et un essai ; C24 se juge à l'écran.
- 30/12 — Aucune question de périmètre ouverte. Les règles de T1 à T3 se lisent dans le livre : elles
  n'attendent pas le corpus.
- 30/12 — Les tables (Oups !, Blessures critiques) sont relevées **en image** (T3 bis).
- 30/12 — Écart trouvé à T3 : le parcours 5 (« lance la table voulue et affiche la ligne ») n'a ni critère ni
  tâche. Réglé le même jour : C26 à C28 et T3 bis, avec l'accord de David.
- 30/12 — `git status` : aucun fichier de `src/` en cours chez l'autre agent. David : *« codex a
  fini »*.
