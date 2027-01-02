---
title: "Shaan — le jet à trois dés, la Confrontation et les trois Trihns"
date: 2027-01-02
type: chantier
jeux: ["Shaan"]
modules: ["Dice-OS", "Combat-OS", "Fiches-de-personnage"]
---

# Shaan — le jet à trois dés, la Confrontation et les trois Trihns — spécification, 02/01/2027

> Demande de David (02/01/2027) : « je vais commencer un nouveau pilote », puis « oui, c'est Shaan
> Renaissance, je commence les fiches ».
>
> État : spécifié, questions tranchées par David le 02/01. Aucun code — registre § 393.

Source : `Shaan_Renaissance-Manuel_d_itinerance-v2.2.1.pdf` et `SHAAN-ERRATAS.pdf`, chemins dans
[`livres.json`](../../docs/systems/shaan/livres.json). Pages **imprimées** ; PDF = imprimée + 3.

**Mots employés.** *Trihn* : Corps (dé rouge), Âme (dé bleu), Esprit (dé jaune). Chacun a une valeur
maximale et une valeur actuelle. *Domaine* : de 1 à 15, trois par Trihn, plus la NÉCROSE. *Dé d'Action* : le
dé du Trihn dont dépend le Domaine testé. *Score* : ce que le Test rapporte. *Défense* : valeur actuelle du
Trihn visé + Protection.

## Le quoi

### Parcours

1. **Un joueur fait un Test.** Sur sa tablette, il choisit SURVIE et Vigilance. David a annoncé la
   Difficulté. Trois dés tombent, rouge, bleu, jaune. Le panneau dit le Score et la Réussite.
2. **Il puise.** Son dé rouge dépasse son Domaine. Le panneau montre les choix permis, chacun avec son Score
   et son prix : « prendre le dé jaune, Score 6, −1 Esprit ». Il en touche un, ou garde son jet.
3. **Une Confrontation.** L'ordre d'Initiative vaut pour toute la scène. David touche « Attaquer » sur une
   carte et choisit la cible et le Trihn visé. Si le Score ne passe pas la Défense, il va en Réserve et
   s'ajoute au Test suivant.
4. **Un coup porte.** GM-OS dit la gravité et la perte. David confirme ; le Trihn visé descend.
5. **Trois dés identiques.** GM-OS annonce la Symbiose, compte le +10 et propose d'augmenter le Domaine.
6. **La nuit passe.** Chaque joueur lance sa Régénération, un dé par Trihn.

### Critères d'acceptation

**Le Test** (p. 204-208)

- C1 · Trois d10 lus de 0 à 9. Le dé d'Action compte s'il est inférieur ou égal au Domaine, sinon il vaut
  0. Score = dé + Bonus − Malus. — essai, sur les exemples du livre
- C2 · Réussite si le Score est **strictement supérieur** à la Difficulté : 0, 1, 3, 5 ou 9. La Réussite et
  l'Échec sont l'écart entre les deux. — essai
- C3 · Bonus : une Spécialisation et un Acquis, plus un éventuel +1 de Relation (p. 248) et les Avantages.
  Une Spécialisation s'emploie avec n'importe quel Domaine (p. 210). — essai
- C4 · Un 0 au dé d'Action fait un Échec, annule les Bonus et retire 1 point au Trihn actif. — essai
- C5 · Le panneau ne propose que les façons de puiser permises : remplacer le dé, ou l'ajouter sans dépasser
  le Domaine. Chacune coûte 1 point au Trihn puisé et annule l'effet d'un 0. — essai
- C6 · Dès 10 dans le Domaine, puiser dans les deux autres Trihns à la fois est proposé. — essai
- C7 · Trois dés identiques donnent +10, même si le dé d'Action dépasse le Domaine. Trois 0 font un Échec
  critique et +10 à l'obstacle. — essai
- C8 · Une Symbiose propose +1 au Domaine testé, une seule fois par séance et par personnage. — essai
- C9 · Un Trihn à 0 perd son dé : ni Action, ni puisage avec lui. Un Trihn négatif : le personnage ne peut
  plus agir. — essai

**La NÉCROSE et le Test de Trihn** (p. 208-209)

- C10 · Un Test de NÉCROSE lance un seul dé noir, relançable une fois, deux dès le niveau 10. La somme compte
  si elle ne dépasse pas le niveau ; un 0 vaut le niveau entier. — essai
- C11 · Un Test de Trihn réussit si le dé est inférieur ou égal à la valeur actuelle. — essai

**La Réserve, l'Épreuve et l'Opposition** (p. 210-214)

- C12 · Une Épreuve additionne les Scores jusqu'à **dépasser** sa Difficulté : 5, 10, 20, 50 ou 100. Un 0 au
  dé d'Action ou un Score négatif remet la Réserve à 0. — essai
- C13 · En Opposition, le plus haut Score l'emporte, de l'écart entre les deux. À égalité, GM-OS le dit sans
  trancher : le livre se tait. — essai

**La Confrontation** (p. 213-216)

- C14 · Initiative : 1d10 + SHAAN, une fois pour toute la scène ; à égalité, le plus haut SHAAN. Un Pouvoir
  peut y mettre un autre Domaine. — essai
- C15 · La Réserve se garde par personnage, par cible et par Trihn visé. Elle tombe à 0 après une Réussite, un
  changement d'Action, un 0 au dé d'Action, une blessure grave ou mortelle. — essai
- C16 · Un allié qui vise le même Trihn de la même cible peut donner sa Réserve, même après l'annonce du
  Score. — essai
- C17 · Score > Défense : blessure légère, −2. > 2 × Défense : grave, −4. > 3 × Défense : mortelle, −6. Un
  Trihn à 0 ou moins ne reçoit que des blessures mortelles. — essai, sur le piège de la p. 216
- C18 · Une blessure grave ou mortelle retire 1 point à la Protection portée sur ce Trihn (p. 247). — essai
- C19 · Un Trihn arrivé à −max : GM-OS l'annonce ; il n'inscrit pas de décès de lui-même. — essai
- C20 · Rien ne s'écrit sur la cible sans « Porter le coup ». — essai
- C21 · Les États de la p. 228 se posent sur la carte, et leur Bonus ou Malus entre dans le Test ou la
  Défense. — essai

**Se remettre** (p. 217)

- C22 · La Régénération lance un dé par Trihn, moins la valeur actuelle si elle est négative. Un 0 ou un
  résultat négatif retire 1 point. Le maximum n'est jamais dépassé. — essai
- C23 · Un Test de Soin rend la moitié du Score, arrondie au supérieur ; un Échec retire 1 point. Un seul
  Soin par soigneur, par jour et par Trihn : GM-OS le rappelle. — essai

**À la table**

- C24 · Le joueur puise depuis sa tablette ; il n'y voit ni la Défense ni les Trihns d'un adversaire. — essai
- C25 · Les dés gardent leur couleur de Trihn au poste et sur la tablette ; un 0 s'y lit 0. — à l'écran par David
- C26 · Les autres pilotes ne changent pas. — suite complète

### Hors champ de cette étape

- Les Pouvoirs, les dix listes de la p. 108 à la p. 145, et leurs fréquences.
- L'Invocation de Trihns, les Sorts, les Rites, l'Embiose.
- Le Shaani (p. 234-238) et le combat de masse (p. 239).
- L'Expérience, le Prestige, le Nécrosien, la création de personnage.
- La fabrication, les Armimales, les véhicules.

Le chantier suivant les reprendrait dans cet ordre : Shaani, puis Pouvoirs et Invocation.

### Ce que David garde

Les Trihns actuels et maximaux, les Domaines, les Spécialisations, les Acquis et les Protections vivent sur
la fiche : sauvegardés et exportés comme le reste. Les Réserves de Confrontation et les États d'un
combattant vivent sur le plateau et disparaissent avec le combat.

## Exemples du livre, repris comme essais

| Page | Situation | Attendu |
| --- | --- | --- |
| 206 | SURVIE 3, dé 4, Bonus 2 | Score 2 : le dé ne compte pas, le Bonus reste |
| 206 | COMBAT 5, dé 1, Malus 2, Difficulté 0 | Score −1, Échec 1 |
| 206 | SURVIE 3, dé 3, Malus 2, Difficulté 3 | Score 1, Échec 2 |
| 207 | TECHNIQUE 5, dé d'Action trop haut, dé rouge 4 | puiser dans le Corps : Score 4, −1 Corps |
| 207 | MAGIE 12, bleu 8, jaune 4, rouge 7 | +4 permis, Score 12 ; +7 refusé, 15 dépasse 12 |
| 208 | TECHNIQUE 5, trois 7 | Score 10, et TECHNIQUE passe à 6 |
| 208 | NÉCROSE 5, Contrebande +1, dé 0, Difficulté 5 | Score 6, Réussite 1 |
| 208 | NÉCROSE 5, dés 1 puis 8 | la somme dépasse 5 : Score 0 |
| 210 | Épreuve 5 : Scores 2, 0 au dé, 3, 0, 3 | Réserve 2, puis 0, 3, 3, 6 : réussie |
| 216 | Attaque de 9 contre Corps 10, à chaque Tour | 10, 8, 6, 4, 0, −6, −12 : mort au 7ᵉ Tour |
| 217 | Régénération : Esprit 4 sur 9, dé 7 | Esprit 9, pas 11 |

## Là où le livre se tait ou se contredit

L'errata l'emporte sur tout ; sinon le chapitre de règles l'emporte sur l'aide-mémoire des p. 402-403.

| Sujet | Le chapitre | Ailleurs | Retenu |
| --- | --- | --- | --- |
| Soif | −3 par jour (p. 218) | −4 (p. 403 **et errata**) | −4 |
| Faim | −1 par jour (p. 218) | −2 (p. 403) | −1 (Q5) |
| Assommer | une Épreuve | errata : un **Test**, sans Réserve | l'errata |
| Prestige | **avant** les dés pour un Test ; pour une Défense, après l'annonce du Score adverse (p. 233) | « après le jet de dés », sans distinguer (p. 403) | la p. 233 (Q5) |
| Relance de NÉCROSE | « inférieur ou égal » puis « inférieur », même page 208 | — | inférieur ou égal |
| Trihn à 0 | perte du dé (p. 216) | l'exemple de la même page dit « inconsciente » | perte du dé ; inconscient sous 0 |
| Portée « Distance » | Trihn max × 10 m, 300 m au plus (p. 212) | Trihn actuel × 30 m, 1 km au plus (p. 111) | affichée, jamais imposée ; la p. 111 pour un Pouvoir |
| Couvert | le bouclier double **sa Protection** contre les tirs (p. 247) | « Défense de Corps × 2 » (p. 403) | la p. 247 |
| Égalité en Opposition | rien | — | GM-OS l'annonce |

## Décisions

- 02/01 — David, sur les cinq questions : *« tes conseils partout »*. Donc :
  - **Q1 · Le périmètre** : le jet, la Confrontation et la santé d'abord ; le Shaani, les Pouvoirs et
    l'Invocation dans un second chantier.
  - **Q2 · Qui puise** : le joueur, sur sa tablette, après son jet. Le point part de sa fiche dès qu'il
    choisit.
  - **Q3 · La Symbiose** : GM-OS propose le +1 au Domaine, David valide. GM-OS retient qui l'a déjà eu dans la
    séance.
  - **Q4 · Les adversaires** : David voit leurs trois dés et puise pour eux comme pour un PJ.
  - **Q5 · Faim et Prestige** : le chapitre l'emporte sur l'aide-mémoire, donc −1 par jour et Prestige avant
    les dés d'un Test.
- 02/01 — David : *« rajoute les 8 fiches hors catégorie »*. Quatre étaient déjà forgées (puiser, Épreuve,
  Nécrose, magie) ; les quatre autres sont dans l'inventaire de la Forge : le Shaani, le fonctionnement des
  Pouvoirs, le Prestige, l'Expérience.

## Le comment

### Ce que GM-OS n'a pas encore

- **Le jet.** Aucun pilote ne lance trois dés dont un seul compte, puis laisse le joueur en changer. Il faut
  un bloc propre, `jet.shaan`, comme Warhammer et Degenesis ont le leur.
- **Trois jauges à égalité.** GM-OS connaît **une** santé principale (`isMainHP`) et la borne à 0.
  `santeSousZero.ts` lève cette borne pour Argyropée et ne regarde que la santé principale. Shaan a besoin des
  trois Trihns sous zéro, et chacun peut tuer.
- **Le maximum d'un Trihn** vaut le Domaine lié le plus haut plus le plus bas (p. 232). `santeDeDepart` ne sait
  pas écrire « le plus haut » ; et une créature a ses propres Trihns (p. 267). Le maximum est donc un **champ de
  la fiche**, comparé au calcul pour un PJ, avec un avertissement s'il diffère.

### Fichiers et réutilisation

| Fichier | Ce qui change |
| --- | --- |
| `src/modules/dice/systemes/shaan.ts` (nouveau) | Règles pures : Score, façons de puiser, Symbiose, NÉCROSE, gravité d'un coup, Régénération |
| `src/modules/dice/systemes/jetDeShaan.ts` (nouveau) | Le bloc du pilote : lire la fiche, dire le résultat |
| `src/modules/dice/systemes/etatsDeShaan.ts` (nouveau) | Les États de la p. 228 et ce qu'ils comptent |
| `src/modules/dice/DescripteurDeJet.ts` | Le bloc `jet.shaan`, dans `preparerLeJet` |
| `src/modules/dice/logic/stylesDeDes.ts` | Les couleurs des Trihns ; pour Shaan, ni vert sur un 0 ni rouge sur un 1 |
| `src/modules/session/components/fields/ShaanAuJet.tsx` (nouveau) | Préparation, puisage, Symbiose, Réserve |
| `src/modules/session/components/fields/PanneauDeJet.tsx` | Le branchement seul |
| `src/modules/session/logic/santeSousZero.ts` | Plusieurs jauges sous zéro |
| `src/modules/combat/porterUnCoupDeShaan.ts` (nouveau) | La seule porte qui écrit un coup : Trihn, Protection, Réserve perdue, journal |
| `src/modules/combat/logic/jetDuCombattant.ts` | Une ligne dans `JEUX_DU_COMBAT` |
| `src/modules/remote/logic/caviardageDesJoueurs.ts` | Trihns, Défense et Réserve d'un adversaire restent au meneur |
| `src/modules/forge/rules/controlesDuPilote.ts` | Les contrôles du bloc et de ses champs |
| `src/types/drivers.ts` | Les types du bloc |

**Réutilisé tel quel** : l'initiative triée et ses départages (`combat.departages`) ; le jet lancé depuis la
carte ; les états du plateau (`statuses`) ; le choix fait après le jet et écrit sur la fiche, sur le modèle
de la Chance de Warhammer (`ReservesWarhammer.tsx`) ; la fiche de groupe de NOC (`ficheDeGroupe`), pour le Shaani
du second chantier.

### Données : qui lit, qui écrit

- **Les Trihns** : la fiche, le panneau de jet (puiser, 0 au dé), la porte du coup et la fiche HTML écrivent
  la même valeur. Chaque écriture relit la valeur du moment ; le panneau n'en garde pas de copie.
- **Santé sous zéro** : `santeSousZero.ts` a plusieurs lecteurs (`SanteDuCombattant.ts`, `useCombatStore.ts`,
  `entitySlice.ts`). Les recenser à nouveau avant T5.
- **La Réserve** : sur le combattant du plateau, comme l'Avantage de Warhammer. Hors combat, le panneau la tient
  le temps d'une Épreuve.

### Risques GM-OS

- [x] Fenêtres multiples : aucun magasin neuf ; la Réserve suit la garde du plateau.
- [x] Chemin de données : non concerné.
- [x] Tablettes : un puisage en attente se perd si la tablette se recharge. Le jet reste tel quel, sans point
      dépensé.
- [x] Les deux ports : non concerné.
- [x] d10 : GM-OS tire de 1 à 10 et l'inscrit déjà « 0 » sur le dé. Le calcul doit lire 10 comme 0, et
      l'Initiative aussi (`1d10 - 1 + shaan`).
- [x] Échap et surcouches : pas de fenêtre neuve.

### Écran : prompt Stitch

Avant T4 : le panneau à trois dés avec ses façons de puiser, au poste et sur la tablette, à partir de captures
du panneau actuel. David choisit le dessin avant le code.

## Tâches

- [x] T0 · Réponses Q1 à Q5 reportées ; 24 fiches de règles sur 24 contrôlées contre le livre, l'errata et les
      Pouvoirs v2.3.1 (fait le 02/01, § 393) — préalable. Les quatre sujets ajoutés restent à forger et à relire
- [ ] T1 · Le Test, puiser, la Symbiose, la NÉCROSE, le Test de Trihn — `shaan.ts` — couvre C1 à C11 · essai :
      `shaan.test.ts` · touche src/ ⛔
- [ ] T2 · Épreuve, Réserve, Opposition, gravité d'un coup, Régénération, Soin — `shaan.ts` — couvre C12, C13,
      C15 à C19, C22, C23 · essai : `shaan.test.ts` · touche src/ ⛔
- [ ] T3 · Le bloc `jet.shaan`, sa préparation et ses contrôles — couvre C1 à C6, C10 · essai :
      `jetDeShaan.test.ts`, `controlesDuPilote.shaan.test.ts` · touche src/ ⛔
- [ ] T4 · Le panneau de jet et les dés de couleur, après Stitch — couvre C5 à C8, C12, C13, C24, C25 · essai :
      `ShaanAuJet.test.tsx`, e2e de la tablette ; à essayer par David · touche src/ ⛔
- [ ] T5 · Trois Trihns sous zéro — couvre C9, C17, C19 · essai : `santeSousZero.test.ts` et les essais
      d'Argyropée · touche src/ ⛔
- [ ] T6 · « Attaquer », la Réserve sur la carte, « Porter le coup », l'Initiative — couvre C14 à C20, C24 ·
      essai : `porterUnCoupDeShaan.test.ts`, caviardage ; à essayer par David · touche src/ ⛔
- [ ] T7 · Les États — couvre C21 · essai : `etatsDeShaan.test.ts` · touche src/ ⛔
- [ ] T8 · Régénération et Soin au panneau — couvre C22, C23 · essai : `ShaanAuJet.test.tsx` ; à essayer par
      David · touche src/ ⛔
- [ ] T9 · Le pilote 2.0.0, la fiche HTML, le manuel, le guide des joueurs, le cerveau — skill
      `finir-un-pilote` — couvre C26 · essai : `controlerLePilote` à zéro constat, suite complète · touche src/ ⛔

## Analyse

- 02/01 — Chaque critère a une tâche et un essai ; C25 se juge à l'écran.
- 02/01 — Aucune question de périmètre ouverte.
- 02/01 — `git status` : rien en cours dans `src/` ni `electron/`. David : *« codex a fini »*.
