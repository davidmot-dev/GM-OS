---
title: "RuneQuest — frapper un esprit, et le butin de l'esprit vaincu — spécification, 04/12/2026"
date: 2026-12-04
type: chantier
jeux: ["RuneQuest"]
modules: ["Table-OS-et-butin"]
---
# RuneQuest — frapper un esprit, et le butin de l'esprit vaincu — spécification, 04/12/2026

> Demande de David (04/12) : « Continue Runequest », après la clôture du combat spirituel
> (registre § 315) et la liste des suites proposées : (1) frapper un esprit avec une arme enchantée
> ou un sort, (2) le butin de l'esprit vaincu.
> État : **clos le 05/12** : T1 et T2 faits le 04/12, T3 à T7 le 05/12 ; T8, le réimport du pilote 2.5.0 et l'essai à la table, fait par David le 05/12 (« j'ai réimporté le pilote, T8 est fait »). Registre § 316.
> Suite de [2026-12-04-runequest-combat-spirituel.md](2026-12-04-runequest-combat-spirituel.md).

## Ce que dit le livre

*RuneQuest, livre de base (PDF = imprimée + 1, registre `docs/systems/runequest/livres.json`).*

- **p. 369, « Attaquer avec des armes et des sorts »** : un être corporel peut attaquer un esprit
  **engagé dans un combat spirituel** avec des armes enchantées et des sorts. L'attaque se
  résout normalement, **opposée à la compétence de Combat spirituel de l'esprit**. Les PM perdus
  dépendent de la nature de l'arme :
  1. une **arme enchantée** (fer enchanté, autre métal runique) inflige ses **dégâts normaux,
     sans le bonus de FOR+TAI** ;
  2. un **sort runique qui augmente les dégâts** (Arme de vérité) ne blesse l'esprit **que du
     bonus du sort** ;
  3. un **sort offensif à dégâts** (Disruption, Éclair) blesse l'esprit ;
  4. les **bonus magiques temporaires** (Vivelame, Lame de feu…) et les **armes runiques en métal
     non enchanté** (fer ordinaire) **n'affectent pas** la plupart des esprits.
- **p. 368, rang d'action** : une attaque d'arme ou de sort contre un esprit se résout **au RA de
  mêlée normal de l'attaquant**, pas au RA 12.
- **p. 368, Points de magie réduits à 0** : un esprit à 0 PM peut être contrôlé par un chaman ;
  sinon **il bat en retraite** vers le monde des Esprits. Exemple p. 370 : « une épée en fer
  enchanté (causant 7 points de dégâts) » fait passer un esprit de 18 à 11 PM.
- **p. 368, Résolution** : « Un aventurier ayant vaincu un esprit peut s'emparer de l'un des sorts
  de magie spirituelle de celui-ci (au choix du joueur). Si l'esprit connaît un sort variable, le
  personnage prend possession de la totalité des points que celui-ci possède dans ce sort. »
  L'exemple de Vishi (p. 369) : l'esprit tombe à 0 PM, « mais avant qu'il ne parte, Vishi peut
  essayer d'apprendre l'un des sorts que celui-ci connaît ».
- **p. 366** : un être corporel engagé peut **contre-attaquer l'esprit qui le vise** avec une arme
  enchantée **sans test de Concentration** ; lancer un sort engagé demande un test de Concentration.
- **Armure spirituelle** (p. 369) : elle « absorbe les dégâts spirituels ». Le livre ne dit pas si
  elle arrête une arme enchantée ou un sort. → Q4.

## Ce qui existe déjà (lu dans le code le 04/12)

- Le jet d'une arme de RuneQuest ouvre, sous le résultat, **le jet de l'adversaire et « Trancher »**
  (opposition, p. 142), **les dégâts de l'arme** (arme + bonus, RQ-A3), **« Localiser le coup »** et
  **« Porter le coup »** (cible, zone, PV de la zone). Cœur : `RuneQuestAuJet.tsx`, composants
  `DegatsRuneQuest` et `PorterLeCoup`.
- **Défaut constaté** : « Porter le coup » sur un esprit (combattant `desincarne`, sans PV ni
  localisations) passe par `porterUnCoupLocalise`, qui ne trouve aucune zone et **sort sans rien
  écrire** ; le panneau affiche pourtant « Porté à … ». À confirmer par un essai en T1 ; c'est le
  critère C1.
- Le combat spirituel (§ 315) écrit les PM d'un esprit sur sa fiche de plateau
  (`retirerDesPM`, interne à `combat/combatSpirituel.ts`), ferme ses paires à 0 PM avec
  **retraite** d'un round (p. 370) et consigne au journal.
- La fiche RuneQuest a **« Magie spirituelle »** (`sorts_spirituels`, texte libre), la **limite de
  magie spirituelle** (`limite_magie_spirituelle`, nombre) et des notes de combat spirituel. Un
  esprit au plateau n'a aujourd'hui **aucun champ de sorts**.

## Le quoi

### Parcours

1. **Frapper un esprit à l'arme enchantée** (séance). Vasana est engagée contre l'Ombre du tumulus.
   À son RA de mêlée, le joueur lance son Épée large. Sous le jet, la cible est l'Ombre :
   GM-OS le reconnaît comme esprit, rappelle que **l'arme doit être enchantée** (sinon elle ne
   blesse pas, p. 369), propose l'**opposition au Combat spirituel de l'esprit** (sa valeur
   affichée, le D100 de l'esprit lancé ou saisi), puis les **dégâts de l'arme sans bonus de
   FOR+TAI**. « Frapper l'esprit » retire ces points des **PM de l'esprit**, au journal. Pas de
   localisation, pas d'armure de zone.
2. **Arme de vérité** : même geste ; la meneuse choisit « sort qui augmente les dégâts » et seul
   le bonus du sort (saisi ou lancé, p. ex. 1D8+1) touche l'esprit.
3. **Sort offensif** (Disruption, Éclair) : depuis le jet du sort, la cible esprit reçoit les
   dégâts du sort en PM.
4. **L'esprit tombe à 0 PM** sous l'arme : il bat en retraite (comme au § 315), ses paires se
   ferment, l'avertissement s'affiche.
5. **Le butin** (si retenu, Q2) : l'esprit vaincu porte une liste de sorts saisie à son apparition.
   Au moment où il est vaincu, le panneau propose « Apprendre un sort » au vainqueur : il choisit
   un sort, qui s'ajoute à la Magie spirituelle de sa fiche ; la limite de CHA est rappelée.

### Critères d'acceptation

- C1 · Sur un esprit, l'outil de coup **ne dit jamais « Porté »** sans rien écrire : il frappe
  les PM, ou il dit pourquoi il ne peut pas. — essai
- C2 · Une cible esprit fait apparaître la **valeur de Combat spirituel de l'esprit** comme
  opposition (p. 369), pas une parade ni une esquive. — essai
- C3 · Arme enchantée : les PM perdus = dégâts de l'arme **sans le bonus de FOR+TAI** (exemple du
  livre : 7 dégâts, 18 → 11 PM). — essai (règle pure + composant)
- C4 · Sort qui augmente les dégâts : **seul le bonus du sort** compte. — essai
- C5 · Bonus magique temporaire ou arme non enchantée : **aucun PM perdu**, et la raison est dite
  (p. 369). — essai
- C6 · Sort offensif à dégâts : ses dégâts sont retirés des PM de l'esprit. — essai
- C7 · Les PM s'écrivent sur la fiche de l'esprit au plateau, par la même porte que le combat
  spirituel ; une ligne au journal cite la page. — essai
- C8 · À 0 PM, l'esprit **bat en retraite** : ses paires se ferment avec la retraite d'un round
  (même règle qu'au § 315) — selon Q3. — essai
- C9 · (Q2) La liste de sorts saisie à l'apparition reste sur l'esprit ; « Apprendre un sort »
  ajoute **une ligne** à la Magie spirituelle du vainqueur, sans effacer l'existant ; un sort
  variable garde ses points (« Soins 2 »). — essai
- C10 · (Q2) La limite de magie spirituelle (CHA) est **rappelée**, pas imposée : la fiche range
  les sorts en texte libre, GM-OS ne peut pas compter. — essai
- C11 · Le geste se fait au **RA de mêlée de l'attaquant**, pas au RA 12 ; rien dans le panneau du
  combat spirituel ne le force au RA 12. — à l'écran par David
- C12 · Le dessin des ajouts (si une section neuve) est choisi par David sur Stitch avant le code.
  — à l'écran par David

### Hors champ

- Le **contrôle de l'esprit par un chaman** et les esprits liés (enchantement de lien, p. 249) ;
  la possession et l'exorcisme (p. 370-371) ; un bestiaire d'esprits.
- Le **test de Concentration** pour lancer un sort engagé : rappelé, pas lancé.
- Savoir si une arme est enchantée : la fiche ne le dit pas ; **la meneuse le déclare** au
  moment du coup.
- Les sorts offensifs **sans** jet de RuneQuest dans GM-OS (lancés de tête) : la meneuse saisit les
  dégâts dans le même outil.

### Ce que David garde

- Les PM de l'esprit vivent sur sa fiche de plateau, déjà couverte par la sauvegarde du combat.
- Un sort appris s'écrit sur **la fiche du personnage** (`sorts_spirituels`), donc dans la
  campagne, l'export `.gmos` et la sauvegarde automatique.
- La liste de sorts d'un esprit (Q2) vit sur sa fiche de plateau : elle disparaît avec lui, comme
  ses PM. Aucun magasin persisté neuf n'est prévu (sinon, les deux gardes de la suite complète).

## Décisions

- 04/12 — David, Q1 « Où frapper » : « Sous le jet d'arme » → le jet de RuneQuest gagne un bloc
  **« Frapper l'esprit »** quand un esprit est au plateau. « Porter le coup » ne vise plus un esprit.
- 04/12 — David, Q2 « Butin » : « Oui, avec la frappe » → sorts saisis à l'apparition de l'esprit,
  « Apprendre un sort » au panneau du combat spirituel ; pilote **2.5.0**.
- 04/12 — David, Q3 « 0 PM » : « Oui, même règle » → un esprit mis à 0 PM par une arme ou un sort
  bat en retraite : ses paires se ferment, avec un round de retraite, comme au § 315.
- 04/12 — David, Q4 « Armure » : « Non » → l'armure spirituelle ne compte qu'en combat spirituel ;
  une arme ou un sort retirent leurs dégâts entiers des PM.
- 05/12 — David : « ok pour D1 et D2 ». D1 · Une **réussite spéciale ou critique** contre
  un esprit : « les attaques physiques sont résolues normalement » (p. 369). Recommandé : les
  dégâts spéciaux et le critique au maximum s'appliquent comme contre un corps, **toujours sans
  le bonus de FOR+TAI** ; la parade et l'esquive ne s'appliquent pas (l'esprit s'oppose par son
  Combat spirituel).
- 05/12 — David : « ok pour D1 et D2 ». D2 · Un **sort offensif** (Disruption, Éclair) ne s'oppose pas au Combat
  spirituel : le livre n'oppose que « les attaques physiques ». Recommandé : le sort se résout
  comme d'habitude (son jet, puis la résistance de POU si le sort en a une), et ses dégâts vont
  aux PM.
- 04/12 — David : « ok pour D3 ». D3 · Le **vainqueur** qui choisit le sort : celui qui a fait tomber l'esprit
  à 0 PM (l'adversaire de la paire, ou le personnage qui a frappé), proposé par défaut ; la meneuse
  peut en choisir un autre parmi les incarnés du plateau. Un seul sort par esprit vaincu (p. 368).

## Le comment

### Fichiers et réutilisation

| Fichier | Ce qui change |
|---|---|
| `src/modules/dice/systemes/combatSpirituelDeRuneQuest.ts` | règle pure `pmPerdusContreUnEsprit(nature, …)` : les quatre natures de la p. 369 (arme enchantée = dés de l'arme sans bonus ; sort qui augmente = bonus du sort seul ; sort offensif = ses dégâts ; bonus magique temporaire ou métal non enchanté = 0, avec la raison) ; `ajouterUnSort(texte, sort)` qui ajoute une ligne sans effacer |
| `src/modules/combat/combatSpirituel.ts` | `frapperUnEsprit(espritId, pm, motif, parId?)` : réutilise `retirerDesPM` ; journal (p. 369) ; à 0 PM, ferme **toutes** les paires de l'esprit par `fermer(…, retraite)` et avertit (Q3) ; note le vainqueur. `resoudreLaPaire` note aussi le vainqueur quand un esprit tombe à 0 PM. `apprendreUnSort(espritId, vainqueurId, sort)` écrit la fiche du vainqueur par `ecrireLaFicheDuCombattant` |
| `src/modules/combat/useCombatSpirituelStore.ts` | champ `vaincus: Record<espritId, { par?: string; appris?: string }>` (D3, un sort par esprit) ; vidé par `clore` |
| `src/modules/combat/logic/espritDeRuneQuest.ts` | `SaisieDEsprit.sorts?` écrit au champ que déclare le pilote |
| `src/types/drivers.ts` | `combat.combatSpirituel.sorts?` (sorts de magie spirituelle, `sorts_spirituels`) et `limite?` (`limite_magie_spirituelle`) |
| `src/modules/forge/rules/controlesDuPilote.ts` | les deux champs, s'ils sont déclarés, existent sur la fiche (comme les autres du bloc) |
| `outils/runequest/finir_runequest.py` | pilote **2.5.0** : les deux champs ; livré dans `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver` |
| `src/modules/session/components/fields/RuneQuestAuJet.tsx` | bloc `FrapperLEsprit` (au meneur, quand un esprit est au plateau) : cible parmi les esprits, nature de l'attaque, opposition au Combat spirituel de l'esprit (sa valeur lue sur sa fiche, D100 saisi ou lancé, `degreAdverse` / `issueDeLOpposition` réutilisés), dégâts (arme lue comme `DegatsRuneQuest`, sans bonus ; ou formule du sort), « Frapper l'esprit ». `PorterLeCoup` n'offre plus les esprits et renvoie au bloc (C1) |
| `src/modules/combat/components/PanneauDuCombatSpirituel.tsx` | champ « Sorts » à l'apparition ; section **Butin** : esprits vaincus non encore pillés, vainqueur, sort, « Apprendre », rappel de la limite (CHA) |
| `docs/systems/runequest/rules/combat-spirituel.md` | « Non couvert » → section « Frapper un esprit » et « Le butin », relues p. 368-370 |
| manuels 53 et 54, synthèse des pilotes (RQ-A8), `e2e/capturesDesJeux.spec.ts` | comme au § 315 |

### Données : qui lit, qui écrit

- **PM de l'esprit** (fiche de plateau) : écrits par le combat spirituel (§ 315) et désormais par
  `frapperUnEsprit` — la même porte (`retirerDesPM`, relue à l'instant), donc pas de course.
- **`vaincus`** (magasin persisté `gmos-combat-spirituel`, `stockageLocalDuMJ`) : écrit par
  `combatSpirituel.ts` seul, lu par le panneau. ⛔ Champ neuf d'un magasin persisté : lancer les
  deux gardes (`nomsSansEcrivainNiLecteur`, `src/services/purge`) — mémoire du 04/12.
- **Magie spirituelle du vainqueur** (`sorts_spirituels`, fiche du personnage, campagne) : autre
  écrivain, la fiche HTML ; on relit le texte à l'instant et on **ajoute une ligne**, sans réécrire.
- **Sorts de l'esprit** : sur sa fiche de plateau ; disparaissent avec lui.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : le magasin est déjà `stockageLocalDuMJ` ; le bloc n'existe qu'au meneur
  (`porterLeCoup`).
- [x] Chemin de données : aucun code dans `electron/`.
- [x] Tablettes : rien ne part vers le hub.
- [x] Deux ports : non concerné.
- [x] Textes : le jet de RuneQuest écrit en français, sans clés i18n (comme les blocs voisins) ;
  colonne de Combat-OS à ~215 px → `break-words`, pas `truncate`.
- [x] Échap : aucune surcouche neuve.
- [x] Pilote 2.5.0 : contrôle de la Forge, générateur, réimport par David (« Remplacer »).

### Écran : prompt Stitch

Deux ajouts à dessiner **avant** le code (T4) : le bloc « Frapper l'esprit » sous le jet (même
habillage que les blocs « Dégâts » et « Magie ») et la section « Butin » dans la colonne de
Combat-OS (~215 px, dessin coloré du § 315 choisi par David). Prompt écrit depuis le code, captures
Playwright de départ du jet RuneQuest et du panneau.

**Envoyés le 05/12 (T4)**, un projet Stitch neuf par dessin. Captures de départ :
`jeu-runequest-degats.jpg` (la carte « 4 Résultat » et son bloc « Dégâts ») et
`jeu-runequest-combat-spirituel.jpg`, avec la vignette colorée du § 315. Couleurs des jetons du
thème RuneQuest, avec le même sens qu'au § 315 : lapis pour l'esprit, jade pour l'incarné et le
réussi, ocre pour l'avertissement, mûre pour 0 PM et cinabre pour les actions.

1. **« Frapper l'esprit »** (projet `4727513023880242264`) : la carte « 4 Résultat » en 780 px.
   Le sous-bloc « Frapper l'esprit », avec la pastille lapis « Esprit », contient :
   - les menus Esprit (avec CS et PM) et Nature (les quatre de la p. 369), et la règle citée en italique ;
   - l'opposition : « Votre jet », le CS de l'esprit, son D100 saisi ou lancé, et l'issue ;
   - les dégâts : la formule sans bonus et le choix spécial (D1), « Lancer les dégâts », puis « PM retirés » ;
   - le bouton cinabre « Frapper l'esprit » et la ligne du résultat ;
   - le bandeau mûre à 0 PM, qui renvoie au butin.

   Sous le sous-bloc, la ligne « Cible » porte la note « Un esprit n'a pas de localisation : le
   frapper ci-dessus » (C1). Pour un sort offensif, l'opposition disparaît (D2).
   → `stitch/runequest-frapper-un-esprit/vignette-stitch.png`.
2. **« Butin »** (projet `7423579489182797541`) : la colonne du combat spirituel en 260 px.
   Le formulaire d'apparition gagne le champ « Sorts (magie spirituelle) ». Dans la section
   « Butin — esprits vaincus », chaque carte contient :
   - la pastille mûre « 0 PM · vaincue » et la ligne « Vaincue par … » ;
   - un choix par sort, le menu « Élève » (des incarnés seulement) et le rappel de la Magie
     spirituelle et de la limite (CHA) ;
   - la note ocre d'un sort déjà connu et le bouton « Apprendre le sort ».

   Une carte déjà pillée est grisée et porte la pastille jade « … appris par … ». La section se
   vide avec « Clore le combat spirituel ».
   → `stitch/runequest-butin/vignette-stitch.png`.

### Essais

`npx vitest run --maxWorkers=4` (depuis PowerShell en `C:\`) sur :
`combatSpirituelDeRuneQuest.test.ts`, `combatSpirituel.test.ts`, `useCombatSpirituelStore.test.ts`,
`espritDeRuneQuest.test.ts`, `controlesDuPilote.runequest.test.ts`, un test du bloc du jet et du
panneau, puis `src/stores/nomsSansEcrivainNiLecteur.test.ts src/services/purge` ; `npx tsc -b` ;
eslint sur les fichiers touchés ; la scène e2e de RuneQuest (capture).

## Tâches

- [x] T1 · Règle pure — `combatSpirituelDeRuneQuest.ts` · couvre C3, C4, C5, C6, C9 (règle) · touche src/ ⛔
      **Fait le 04/12** (David : « Commence T1, gm os est fermé »). Fonctions ajoutées :
      - `formuleContreUnEsprit` : les quatre natures de la p. 369 ; le bonus d'un sort qui augmente vaut l'arme par défaut ;
      - `pmPerdusContreUnEsprit` : dégâts entiers, sans armure spirituelle (Q4) ;
      - `NATURES_CONTRE_UN_ESPRIT` : libellé et règle citée de chaque nature ;
      - `lireLesSorts` : les sorts de l'esprit, sans doublons ;
      - `ajouterUnSort` : ajoute une ligne et n'efface rien ; un sort du même nom déjà connu est signalé, les deux lignes restent.
      La règle reçoit des dégâts déjà lancés : D1 et D2 se jouent en T5, et D3 en T2.
      Vérifié :
      - `npx vitest run --maxWorkers=4 src/modules/dice/systemes/combatSpirituelDeRuneQuest.test.ts` → 30/30, dont 8 neufs ;
      - `npx tsc -b` → 0 ;
      - eslint sur les deux fichiers → 0.
- [x] T2 · `frapperUnEsprit`, `apprendreUnSort` et `vaincus` — `combatSpirituel.ts`, `useCombatSpirituelStore.ts` · couvre C7, C8, C9 · touche src/ ⛔
      **Fait le 04/12** (David : « ok pour D3, lance T2 » ; GM-OS fermé). Ce qui a changé :
      - `frapperUnEsprit` retire les PM par `retirerDesPM` et consigne « RA de l'attaquant » ;
        il refuse un combattant incarné. À 0 PM, il ferme **toutes** les paires de l'esprit avec retraite (Q3).
      - `resoudreLaPaire` note aussi le vainqueur incarné (D3).
      - `apprendreUnSort` : un seul sort par esprit ; une ligne s'ajoute à la Magie spirituelle ; le sort déjà connu et la limite sont rappelés.
        Sans le champ du pilote 2.5.0, il le dit au lieu d'écrire.
      - `estVaincu` et `sortsDeLEsprit` servent au panneau (T6).
      - Magasin : champ `vaincus` (`par`, `appris`), actions `noterLeVaincu` et `noterLeSortAppris` ; `clore` le vide.
      - Le type du pilote (`combat.combatSpirituel.sorts` et `limite`) est **avancé de T3** :
        `apprendreUnSort` le lit. Le contrôle de la Forge et le générateur restent en T3.
      Vérifié :
      - `combatSpirituel.test.ts` (nouveau, 12 cas) et le magasin, avec les deux gardes `nomsSansEcrivainNiLecteur` et `src/services/purge` → 7 fichiers, 139/139 ;
      - `src/modules/combat` → 130 fichiers, 978/978 ;
      - `npx tsc -b` → 0 ;
      - eslint sur les cinq fichiers → 0.
- [x] T3 · Pilote 2.5.0 : `sorts` et `limite` (type, contrôle de la Forge, générateur), sorts à
      l'apparition (`fabriquerUnEsprit`) ; pilote livré dans `Export Dirvers/corriges/`
      couvre C9 · essai : `controlesDuPilote.runequest.test.ts`, `espritDeRuneQuest.test.ts`,
      contrôle du pilote exporté 0/0 · touche src/ ⛔
      **Fait le 05/12** (David : « lance T3 » ; GM-OS fermé). Ce qui a changé :
      - `controlesDuPilote.ts` : `sorts` et `limite`, s'ils sont déclarés, doivent exister sur la fiche.
        Ils restent facultatifs : un pilote 2.4.0 ne reçoit aucun constat.
      - `fabriquerUnEsprit` : `SaisieDEsprit.sorts` s'écrit au champ `regle.sorts`, sans doublon (`lireLesSorts`), séparé par des virgules.
        Une saisie vide n'écrit rien, et rien ne s'écrit sans le champ du pilote.
      - `finir_runequest.py` → **2.5.0**, construit depuis l'export de David du 21/11 (`Runequest_driver_gmos_1794393408870`) :
        par rapport à la 2.4.0 livrée, seuls changent la version, `sorts` et `limite` ; 320 champs.
        Livré dans `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver`.
        À réimporter par « Remplacer » (consignes : [AGENTS.md](../../AGENTS.md)).
      - `outils/runequest/pilote.test.ts` vise la 2.5.0 et vérifie les deux champs.
      Vérifié :
      - `npx vitest run --maxWorkers=4 --config outils/runequest/vitest.config.mts` → 21 essais, 1 sauté (le cas réservé à la 2.5.0, sur l'export 2.3.0), 0 constat de la Forge ;
      - `src/modules/forge/rules` et `src/modules/combat` → 174 fichiers, 1722/1722 ;
      - `npx tsc -b` → 0 ;
      - eslint sur les cinq fichiers → 0.
- [ ] T4 · Stitch : prompt et dessins du bloc « Frapper l'esprit » et de la section « Butin » ;
      David choisit — couvre C12 · à l'écran par David
      **Dessins livrés le 05/12** (David : « ok pour D1 et D2, lance T4 ») ; prompts au § « Écran ».
      Ils attendent le choix de David. Écarts relevés, à corriger au codage :
      - « Frapper l'esprit » : la rangée « Cible » garde un menu « Localisation » qui n'existe pas dans le code. La vraie rangée est « Cible / Zone / Dégâts portés / Porter le coup » ; seule la note s'y ajoute.
        La règle citée change avec la nature choisie. Le choix spécial (D1) se lit sur la formule ; il n'a pas de menu à lui.
      - « Butin » : les sorts sont dessinés en cases carrées, mais c'est un choix unique ; ce seront des boutons radio.
        La pastille « 0 PM · vaincue » est lie-de-vin, et non mûre #a02d65 comme au § 315.
        La pastille « … appris par … » est grise, et non jade #276347.
        La frise de méandres est devenue des tirets : reprendre celle du panneau existant.
        Le fond crème clair (#fff8f1) n'est pas celui du panneau (#ebe3d8) : on garde celui du panneau.
- [x] T5 · Le bloc « Frapper l'esprit » sous le jet ; « Porter le coup » sans les esprits —
      `RuneQuestAuJet.tsx` · couvre C1, C2, C3 à C6, C11 · essai : test du composant (nouveau) ·
      touche src/ ⛔
      **Fait le 05/12** (David : « ok pour les deux dessins, lance T5, gm os est fermé »). Le bloc
      `FrapperLEsprit` paraît au meneur, sous les dégâts, quand le pilote déclare le combat spirituel
      et qu'un esprit est au plateau. Il contient :
      - les menus Esprit (CS, PM/max) et Nature, plus un menu « Par » (l'incarné qui frappe ; par défaut, le combattant du tour), pour le vainqueur (D3) ;
      - la règle citée, qui change avec la nature ;
      - pour l'arme enchantée et le sort qui augmente, l'opposition au CS de l'esprit (D100 saisi ou lancé, `degreAdverse` et `issueDeLOpposition`). Si l'esprit l'emporte, rien ne se frappe ;
      - les dégâts de l'arme sans bonus (`retirerLeBonusCompris`), avec la spéciale et le critique (D1, `composerLesDegats` sans bonus) ; ou le bonus ou les dégâts du sort, saisis ; le sort offensif n'est pas opposé (D2) ;
      - « PM retirés », modifiable, puis « Frapper l'esprit » → `frapperUnEsprit` ; à 0 PM, le bandeau `bg-etat-danger` avec le vainqueur.

      `PorterLeCoup` n'offre plus les esprits et ne reprend pas une cible du tour qui en est un. Il dit
      « Un esprit n'a pas de localisation : le frapper ci-dessus » (C1).
      Écarts du dessin corrigés : pas de menu « Localisation » ; la règle change avec la nature.
      Ajouté au dessin : le menu « Par ».
      Vérifié :
      - `PanneauDeJet.runequest-esprit.test.tsx` (nouveau) → 8/8 : l'exemple de la p. 370 (7 points, 18 → 11), la spéciale 2D8+2 sans 1D4, l'opposition perdue, sans effet, le sort qui augmente, le sort offensif jusqu'à 0 PM (vaincu par Vasana), la cible du coup sans esprit, et l'absence du bloc sans esprit ;
      - `src/modules/session/components/fields`, `src/modules/combat` et `src/modules/dice` → 274 fichiers, 2822/2822 ;
      - `npx tsc -b` → 0 ;
      - eslint sur les deux fichiers → 0.
      C11 (le RA de l'attaquant) reste à voir à l'écran par David.
- [x] T6 · Sorts à l'apparition et section « Butin » — `PanneauDuCombatSpirituel.tsx`
      couvre C9, C10 · essai : `PanneauDuCombatSpirituel.test.tsx` · touche src/ ⛔
      **Fait le 05/12** (David : « lance T6, gm os est fermé »). Avec un pilote 2.5.0 (`sorts` déclaré) :
      - « Faire paraître » gagne le champ « Sorts (magie spirituelle) », passé à `faireParaitreUnEsprit` ;
      - la section « Butin — esprits vaincus » (frise du panneau, titre cinabre) liste les esprits du
        plateau **notés au magasin `vaincus`** (par une paire ou par une frappe), pas ceux à 0 PM : ainsi
        « Clore » la vide, et un sort enseigné ne se reprend pas ;
      - chaque carte `CarteDuButin` : pastille mûre pleine « 0 PM · vaincu », « Vaincu par … », un bouton
        radio par sort, « Élève » parmi les incarnés (le vainqueur par défaut, D3), le rappel de la Magie
        spirituelle de l'élève et de sa limite (C10, « à vérifier »), la note ocre d'un sort déjà connu
        (prédite par `ajouterUnSort`, sans rien écrire), « Apprendre le sort » → `apprendreUnSort` ;
      - une carte pillée se grise, avec l'étiquette jade « … appris par … » ; un esprit sans sorts dit
        « rien à apprendre ».
      Avec un pilote 2.4.0, ni champ ni section. Écarts du dessin repris : boutons radio, mûre pleine,
      jade, la frise et le fond du panneau, noms en `break-words`.
      Vérifié :
      - `PanneauDuCombatSpirituel.test.tsx` → 18/18, dont 6 nouveaux (sorts à l'apparition ; pilote
        2.4.0 ; le vainqueur apprend Soins 2, ligne ajoutée « (appris de Fantôme) », limite 13 et doublon
        Soins 1 rappelés, carte grisée ; autre sort et autre élève ; esprit sans sorts ; « Clore ») ;
      - `src/modules/combat`, `session/components/fields`, `dice`, `nomsSansEcrivainNiLecteur.test.ts`
        et `src/services/purge` → 277 fichiers, 2904/2904 ;
      - `npx tsc -b` → 0 ; eslint sur les deux fichiers → 0.
- [x] T7 · Corpus (`combat-spirituel.md`, relu p. 368-370), manuels 53 et 54, capture e2e,
      synthèse des pilotes (RQ-A8), registre — couvre la passation · essai : `corpusDerivable.test.ts`,
      scène e2e
      **Fait le 05/12** (David : « lance T7 »).
      - Corpus : l'exemple de la p. 370 (18 → 11), le geste dans GM-OS (« Frapper l'esprit », le
        butin), et les cas limites 10 à 14 (D1, D2, Q4, Q3, D3), relus contre le texte des p. 368-370 ;
        `relu: true` gardé, note de pied datée.
      - Manuel 54 : en-tête et paragraphe du pilote 2.5.0, section « Frapper un esprit, et le butin »
        avec deux captures, « Ce qui reste à la table » mis à jour. Manuel 53 : la ligne RuneQuest et
        la ligne `combatSpirituel`.
      - Scène e2e : à la suite du combat spirituel, et seulement si le pilote déclare `sorts`, un
        Fantôme (POU 7, 40 %, Soins 2 et Démoralisation) ; l'épée large de Vasana à 40 contre 64,
        1D8+1 = 7, 7 → 0 PM, « Vaincu par Vasana » ; puis le butin, Soins 2 appris.
      - Synthèse des pilotes : RQ-A8 (🟢 16).
      Vérifié :
      - `corpusDerivable.test.ts` → 188/188 ;
      - `npx tsc -b` → 0 ; eslint sur la scène → 0 ;
      - `npm run build`, puis la capture avec le seul pilote 2.5.0 (`GMOS_PILOTES_DES_JEUX`) et
        une sortie dans le scratchpad → RuneQuest 1/1 en 50 s. Seules
        `jeu-runequest-frapper-un-esprit.jpg` et `jeu-runequest-butin.jpg` sont copiées dans le
        manuel, et je les ai regardées.
- [x] T8 · Réimport du pilote 2.5.0 et essai à la table — couvre C11, C12 · **à essayer par David**
      **Fait par David le 05/12** : « j'ai réimporté le pilote, T8 est fait ». Pilote 2.5.0 réimporté ; C11 et C12 tenus à l'écran.

## Analyse

- 04/12 — relecture croisée :
  1. Chaque critère a une tâche et un essai : C1 (T5), C2 (T5), C3-C6 (T1, T5), C7-C8 (T2), C9 (T1,
     T2, T3, T6), C10 (T6), C11 (T5, T8 à l'écran), C12 (T4, T8 à l'écran).
  2. Aucune tâche sans critère : T7 sert la passation (consigne de David du 20/10 sur la synthèse).
  3. Aucune contradiction : le combat spirituel reste dans Combat-OS (décision du 04/12) ; pas de
     module du catalogue ; pas de branche ; aucun commit sans demande.
  4. Aucun `[À TRANCHER]` de périmètre ; trois détails (D1 à D3) avec recommandation, à confirmer
     avant T1 (D1, D2) et T2 (D3).
  5. `git status` (04/12) : sous `src/`, `outils/`, `e2e/` et `docs/systems/runequest/`, rien en
     cours. `54-Jeu-RuneQuest.md` porte ma clôture du § 315, non commitée ; `50-Forge-des-systemes.md`
     est modifié par un autre écrivain et n'est pas dans le plan.
- **Écart trouvé** : « Porter le coup » sur un esprit affiche « Porté à … » sans rien écrire
  (`porterUnCoupLocalise` sort sans zone). Il est corrigé dans ce chantier (C1, T5), sans aller
  plus loin : le même silence pour un combattant **corporel** sans PV de zone est hors du chantier.
