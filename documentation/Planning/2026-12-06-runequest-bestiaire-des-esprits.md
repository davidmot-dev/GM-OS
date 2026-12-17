---
title: "RuneQuest — le bestiaire des esprits — spécification, 06/12/2026"
date: 2026-12-06
type: chantier
jeux: ["RuneQuest"]
modules: ["Table-OS-et-butin"]
---
# RuneQuest — le bestiaire des esprits — spécification, 06/12/2026

> Demande de David (06/12) : « continue dans l'ordre proposé » ; la ligne 251 du registre (combat
> spirituel, § 315) gardait une suite non spécifiée, « un bestiaire d'esprits (*Bestiaire de
> Glorantha*) ». Choix de David le 06/12 : « Esprits seulement ».
> État : **clos — livré le 06/12 (T1 à T6), T7 essayé par David le 06/12** — registre § 325

Livre : *Bestiaire de Glorantha* (Deadcrows, 7e éd. française, `DCRQK03`), chapitre « Les
esprits », p. 164-187, **lu en image** le 06/12 (PDF = imprimée + 1 : le pied de la page PDF 165
imprime 164). Il n'est pas encore dans `docs/systems/runequest/livres.json`, dont la note dit
seulement qu'il est « dans le même dossier » que le livre de base.

## Ce qui existe déjà

- **« Faire paraître un esprit »** (§ 315, T4) : un formulaire du panneau « Combat spirituel » de
  Combat-OS (`PanneauDuCombatSpirituel.tsx`, `FaireParaitre`) : nom, POU, CHA, compétence, sorts,
  « Contre ». Un bouton « Esprit ordinaire (p. 365) » tire POU 3D6+6 et CHA 3D6. La compétence
  propose POU×5 « des éditions précédentes ».
- `fabriquerUnEsprit` (`combat/logic/espritDeRuneQuest.ts`) fait le combattant désincarné :
  PM = POU, dégâts lus sur la table POU + CHA, sorts au champ `sorts`, RA 12. **Rien n'y change.**
- Les sorts de l'esprit (§ 316), le butin, la possession et l'exorcisme (§ 319) lisent ce combattant
  tel qu'il est : un esprit du livre les joue sans rien de plus.
- Le bestiaire générique du pilote (`bestiaire/bestiaire.ts`, § 210) porte des créatures **à corps**
  (colonnes, attaques, santé) : il ne convient pas à un esprit désincarné, qui n'a ni PV ni zones.

## Ce que dit le livre

- « Les esprits incarnés ne peuvent pas volontairement engager un combat spirituel ni lancer de
  sort » (p. 169). Élémentaires (p. 169-176), démons (p. 167-168), hollri, vogues, chevaux noirs,
  chien des enfers, Babaka Fegh, Frères Tonnerre, sprul-pa, nyctalopes : **hors de ce chantier**.
- Le spectre et l'âme tourbillonnante (p. 175-176, 180) ont des PV **et** se battent en combat
  spirituel, avec des dégâts propres : hors champ (décision Q1).
- « Créer un esprit » (p. 164-165) : une table D100 → POU et CHA, de 1D6/1D3 à 10D6+6/4D6+6 ; la
  compétence « dépend généralement de son type […] En cas de doute, la compétence est POU × 5 % ».
- Esprits gardiens, genius loci : « créés de la même façon que les autres esprits » (p. 181), sans
  profil : ils passent par la table de la p. 165.

### Inventaire relevé en image (06/12)

Valeur entre parenthèses : la moyenne imprimée par le livre.

| Esprit | Page | POU | CHA | INT | Combat spirituel | Sorts (magie spirituelle) | Aptitudes (texte) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Esprit animal | 168 | 1D6 à 4D6 (3–14) | 1D3 à 3D6+3 (2–14) | 3D6 (11) | POU × 5 | son CHA, selon l'espèce : 21 groupes d'exemples (« Mammifère, grand carnivore : Démoralisation, Force, Main de fer »…) | change en animal l'hôte qu'il possède (p. 168) |
| Esprit de maladie | 169 | 3D6+6 (16–17) | — (non donné) | — | 75 % | — | infecte à la première attaque réussie ; vaincu, la victime lui vole 1D3 POU et s'immunise un an |
| Esprit de soins | 169 | 3D6+6 (16–17) | — (non donné) | — | 75 % | — | engage la maladie d'un malade (force = POU de la victime) |
| Cheval des rivières | 176 | 4D6+6 (20) | 2D6+14 (21) | 3D6+6 (16–17) | 80 % | — | dégâts 2D6+3 ; passe d'une source à l'autre, même menacé ; Eau 90 % |
| Esprit végétal | 180-181 | 1D6 à 5D6+6 (3–24) | 1D3 à 3D6+6 (2–17) | 3D6 à 4D6 (11–14) | POU × 5 | son CHA parmi Confusion, Contremagie, Détecter la vie, Dissipation de la magie, Écran spirituel, Force, Protection, Soins | Soins, Magie runique (Aldrya ou Flamal) ; malveillant : Folie ou Mort lente |
| Esprit de la nature | 181 | 3D6+6 (16–17) | 3D6 (10–11) | 3D6 (10–11) | 75 % | son CHA parmi Contremagie, Démoralisation, Dissipation, Écran spirituel, Embrasement, Mobilité, Réparation, Seconde vue, Soins | Magie runique (Bénir les récoltes, Divination), Mort lente, Soins — **le livre imprime « PM 10–11 »** |
| Fantôme | 182 | 4D6 (14) | 3D6 (10–11) | 2D6+6 (13) | 70 % | tout type, au choix de la meneuse | lié à son site ; possède l'ennemi réduit à 0 PM |
| Nymphe (désincarnée) | 182 | 2D6+18 (25) | 2D6+12 (19) | 3D6+6 (16–17) | 115 % | Confusion, Coordination, Distorsion, Enchantement de lien, Extinction, Soins | « peut engager un combat spirituel lorsqu'elle est désincarnée » ; 1D20 points de Rune ; Commander (1 PM) ; naïade, oréade, femme sauvage |
| Fille-serpent (désincarnée) | 185-186 | 6D6+6 (27) | 3D6+8 (16–17) | 2D6+6 (13) | 135 % | son CHA | désincarnée dans l'enceinte du temple ; 4D6 points de Rune d'Ernalda |
| Wyter | 184-185 | selon la communauté, 7 tailles : 4D6+6 … 10D6+6 | 3D6 … 6D6 | — | — (non donné) | ceux de son prêtre | lié à sa communauté et à son prêtre ; aptitudes payées en POU |
| Celle qui frappe de loin | 185 | 31 (46, 31, 24 ou 15 selon la lune) | 17 | 17 | 155 % | ceux de sa prêtresse | attaque aussi comme une grande lune ; 16 points de Rune |
| Kogui | 186-187 | 23 | 11 | 13 | 90 % | Confusion, Mobilité, Soins 6 | se manifeste en wapiti ; 10 points de Rune ; Détecter les intrus 100 % |
| Esprit (table, p. 165) | 164-165 | D100 → 1D6 … 10D6+6 | D100 → 1D3 … 4D6+6 | — | POU × 5 « en cas de doute » | — | gardiens, genius loci et esprits sur mesure |

Tailles du wyter (p. 185), POU / CHA : sanctuaire ou famille (50–100) 4D6+6 / 3D6 ; autel, village
(100–250) 5D6+6 / 3D6 ; temple mineur, clan, régiment (250–1 000) 6D6+6 / 4D6 ; temple majeur,
petite tribu (1 000–3 000) 7D6+6 / 3D6+6 ; temple majeur, grande tribu, cité (3 000–7 000) 8D6+6 /
5D6 ; grand temple, grande cité (7 000+) 9D6+6 / 4D6+6 ; grand temple, métropole (15 000+) 10D6+6 /
6D6.

## Le quoi

### Parcours

1. **En séance, un fantôme hante une ruine.** Dans Combat-OS, la meneuse ouvre « Faire paraître un
   esprit » et choisit « Fantôme (p. 182) » dans **« Esprit du livre »**. Le formulaire se remplit :
   nom « Fantôme », POU 14, CHA 10, Combat spirituel 70 %. Sous le menu, une ligne rappelle ses
   aptitudes et sa page. Elle clique **« Tirer les dés »** : POU 4D6 et CHA 3D6 sont lancés et
   remplacent les moyennes. Elle peut encore corriger à la main, choisit « Contre : Vasana », puis
   « Paraître ». La suite est celle d'aujourd'hui.
2. **Un esprit à variantes** : « Wyter » demande la taille de la communauté (sept lignes) ;
   « Celle qui frappe de loin », la phase de la lune ; « Esprit animal », l'espèce, qui donne ses
   sorts d'exemple, et sa puissance ; « Esprit végétal », sa puissance.
3. **Un esprit sur mesure** (gardien, genius loci) : « Esprit (table, p. 165) », puis « Tirer les
   dés » : un D100 choisit la ligne, puis POU et CHA sont lancés ; la compétence propose POU × 5.
4. **Un pilote sans liste** (avant 2.7.0) : le formulaire est celui d'aujourd'hui, sans menu.

### Critères d'acceptation

- C1 · « Esprit du livre » propose les douze esprits désincarnés et la table de la p. 165, chacun
  avec sa page — essai.
- C2 · Choisir un esprit remplit le nom, le POU et le CHA (moyenne du livre), la compétence (valeur
  du livre) et les sorts quand le livre les nomme exactement (Kogui, nymphe) — essai.
- C3 · Une variante (taille du wyter, phase de la lune, espèce et puissance de l'esprit animal,
  puissance de l'esprit végétal) remplit ses propres valeurs — essai.
- C4 · « Tirer les dés » lance les formules de l'esprit (ou de sa variante) pour le POU et le CHA ;
  sur la table de la p. 165, un D100 choisit d'abord la ligne — essai.
- C5 · Une valeur que le livre ne donne pas se déduit de la p. 165 **et se dit comme telle** : le
  CHA des esprits de maladie et de soins (ligne 3D6+6 → 3D6), la compétence du wyter, de l'esprit
  animal et de l'esprit végétal (POU × 5) — essai.
- C6 · Les aptitudes s'affichent en texte avec leur page ; **aucune n'est jouée** (décision Q3) —
  essai.
- C7 · « Paraître » fait le même combattant qu'aujourd'hui (PM = POU, dégâts de la table, RA 12,
  sorts) : les essais du § 315 et du § 316 restent verts — essai.
- C8 · Sans liste dans le pilote, le formulaire est celui d'aujourd'hui — essai.
- C9 · La Forge signale une entrée fautive : identifiant en double, nom vide, page non entière,
  formule illisible, moyenne hors des bornes de sa formule, compétence ni nombre ni « POU × 5 » —
  essai.
- C10 · Le pilote 2.7.0 porte l'inventaire ci-dessus, relu contre les pages en image ; le script
  refuse toujours un champ de fiche absent — essai du script et relecture croisée.
- C11 · Le menu et la ligne d'aptitudes se lisent dans les deux régimes (atelier, table) — **à
  l'écran par David**.
- C12 · Séance d'essai : réimporter le 2.7.0 avec « Remplacer », faire paraître un fantôme contre
  Vasana, puis un wyter de clan — **à l'écran par David**.

### Hors champ

- Les esprits incarnés, le spectre et l'âme tourbillonnante (décision Q1) ; un vrai bestiaire de
  RuneQuest avec PV et localisations.
- Jouer les aptitudes : infection et vol de POU, soins, Passion, change-forme, cycle lunaire
  automatique, points de Rune de l'esprit (décision Q3).
- Une fiche du corpus pour l'Oracle sur les esprits du Bestiaire (`docs/systems/runequest/rules/`)
  : à proposer après, elle pèse sur le budget de `corpusDerivable`.
- Les autres jeux (lignes 146 et 139 : « Laisser à la demande », 06/12).

### Ce que David garde

- La liste vit dans le pilote : elle survit au redémarrage et part avec l'export du pilote.
- L'esprit au plateau est un combattant comme aujourd'hui (magasin de Combat-OS, déjà persistant et
  réservé au meneur) : rien de neuf à sauver.

## Décisions

- 06/12 — David, ligne 251 : « Esprits seulement » → ni le bestiaire complet, ni les incarnés.
- 06/12 — David, Q1 « Les désincarnés » → douze esprits et la table de la p. 165 ; ni spectre ni
  âme tourbillonnante.
- 06/12 — David, Q2 « Moyenne, puis tirer » → le choix remplit la moyenne du livre ; « Tirer les
  dés » lance les formules ; la main corrige toujours.
- 06/12 — David, Q3 « Texte seulement » → les aptitudes s'affichent, aucune n'est jouée.
- 06/12 — David, Q4 « Dans le pilote » → `combat.combatSpirituel.esprits`, pilote 2.7.0 à
  réimporter avec « Remplacer » ; la Forge la contrôle.
- Détail, mon choix, à revoir par David à la relecture :
  - les esprits « à bornes » (animal 1D6 à 4D6, végétal 1D6 à 5D6+6) ont pour **puissances** les
    lignes de la table de la p. 165 comprises entre leurs bornes ; la borne haute de l'esprit
    animal (POU 4D6, CHA 3D6+3), qui n'est pas une ligne de la table, est ajoutée telle quelle ;
  - une moyenne « 16–17 » se prend à sa valeur basse (16), comme la colonne du livre l'arrondit ;
  - les sorts « d'exemple » de l'esprit animal (« Ce ne sont que des exemples », p. 168) remplissent
    le champ des sorts, que la meneuse corrige ; les listes « disponibles » (végétal, nature) restent
    dans le texte des aptitudes ;
  - l'esprit de la nature : le livre imprime « PM 10–11 » pour un POU de 16–17 ; PM = POU reste la
    règle (livre de base, p. 365) et l'écart est dit dans ses aptitudes.

- Détails, mon choix en réalisant (06/12), à revoir par David :
  - les moyennes se calculent sur les formules, demi-unité prise en bas (3D6+3 → 13, alors que le
    livre borne l'esprit animal à « 2–14 ») ; seule l'INT 11 de l'esprit animal est reprise du livre ;
  - la fille-serpent : le livre imprime CHA 3D6+8, moyenne « 16–17 » ; la formule est gardée
    (moyenne 18) et l'écart est écrit dans ses aptitudes ;
  - le nom du combattant porte l'espèce de l'esprit animal (« Esprit animal (Serpent) »), mais pas
    la taille du wyter ni la phase de la lune, trop longues pour la carte ;
  - les sorts « de son prêtre », « tout type » ou « son CHA » restent dans les aptitudes : le champ
    des sorts ne reçoit qu'une liste de noms (nymphe, Kogui, espèces de l'esprit animal) ;
  - l'esprit de la table s'appelle « Esprit » (p. 165) ; ses lignes portent leur plage de D100.

## Le comment

### Fichiers et réutilisation

- `docs/systems/runequest/livres.json` : une entrée `bestiaire-de-glorantha` (chemin NAS, décalage
  1, note « lu en image le 06/12 »).
- `src/types/drivers.ts` : `combatSpirituel.esprits?: EspritDuLivre[]` — `id`, `nom`, `page`,
  `pou` et `cha` (`{ formule, moyenne }`), `int?`, `competence` (nombre ou `'pou×5'`), `sorts?`,
  `aptitudes?`, `deduit?` (ce qui vient de la p. 165), `variantes?` (même forme, partielle, avec un
  `nom` et un `groupe` : « Taille », « Phase », « Espèce », « Puissance »).
- `src/modules/combat/logic/espritsDuLivre.ts` (nouveau) : lire une entrée et sa variante → la
  saisie du formulaire ; `tirerLesDes` (formules « 3D6+6 », « 2D6+14 », par `DiceEngine`) ; la table
  de la p. 165 (D100 → ligne). **Réutilise** `competenceSuggeree` et `SaisieDEsprit` ;
  `fabriquerUnEsprit` ne change pas.
- `src/modules/combat/components/PanneauDuCombatSpirituel.tsx` : dans `FaireParaitre`, le menu
  « Esprit du livre », le ou les menus de variante, la ligne d'aptitudes et le bouton « Tirer les
  dés » ; le reste du formulaire ne bouge pas. Le panneau reçoit `regle.esprits`.
- `src/modules/forge/rules/controlesDuPilote.ts` : contrôle de `combatSpirituel.esprits` (C9), près
  de celui du combat spirituel (l. 2173).
- `outils/runequest/finir_runequest.py` : l'inventaire, en 2.7.0 ; **exclure `esprits` de la liste
  `lus`** (l. 388), qui prend toute valeur de `combatSpirituel` pour un champ de fiche.
- Documentation : manuel `54-Jeu-RuneQuest.md` (§ « Le combat spirituel »), `53`, synthèse des
  pilotes (RQ-A13), registre ; capture `e2e/capturesDesJeux.spec.ts` (scène du combat spirituel).

### Données : qui lit, qui écrit

- `combatSpirituel.esprits` : écrit par le script du pilote (et la Forge si David l'édite) ; lu par
  le panneau et par le contrôle. Aucun magasin neuf.
- Le combattant créé : même écrivain qu'aujourd'hui (`faireParaitreUnEsprit`, magasin de Combat-OS).

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : aucun magasin écrit de plus ; le panneau est au meneur.
- [x] Chemin de données : rien dans `electron/`.
- [x] Tablettes : le formulaire n'existe pas sur la tablette.
- [x] Ports : sans objet.
- [x] Textes : en français dans le composant, comme le reste du panneau ; deux régimes vérifiés par
      David (C11).
- [x] Échap et surcouches : pas de surcouche neuve (le formulaire est déjà dépliable).

### Écran : prompt Stitch

Pas d'écran ni de section neuve : un menu, un sous-menu et une ligne de texte dans un formulaire qui
existe (§ 315). Pas de maquette Stitch, comme pour les étapes C et D des chemins des livres ; la
capture e2e montrera le formulaire rempli.

### Essais

- `npx vitest run --maxWorkers=4 src/modules/combat/logic/espritsDuLivre.test.ts
  src/modules/combat/components/PanneauDuCombatSpirituel.test.tsx
  src/modules/combat/logic/espritDeRuneQuest.test.ts src/modules/forge/rules/controlesDuPilote.test.ts`
- `npx tsc -b` ; eslint sur les fichiers touchés.
- Le script du pilote, puis le contrôle de la Forge sur le 2.7.0 ; capture RuneQuest seule
  (`GMOS_PILOTES_DES_JEUX` + `--grep`).

## Tâches

- [x] T1 · Le livre au registre des livres — `docs/systems/runequest/livres.json` · couvre C10
      (source) · essai : `livres.test.ts`
- [x] T2 · Le type et la lecture d'une entrée (moyenne, variante, déduit, tirage, table p. 165) —
      `types/drivers.ts`, `espritsDuLivre.ts` · couvre C2-C5 · essai : `espritsDuLivre.test.ts`
      (nouveau) · touche src/ ⛔
- [x] T3 · Le contrôle de la Forge — `controlesDuPilote.ts` · couvre C9 · essai :
      `controlesDuPilote.test.ts` · touche src/ ⛔
- [x] T4 · Le formulaire : menu, variantes, aptitudes, « Tirer les dés » —
      `PanneauDuCombatSpirituel.tsx` · couvre C1, C6, C7, C8 · essai :
      `PanneauDuCombatSpirituel.test.tsx` · touche src/ ⛔
- [x] T5 · Le pilote 2.7.0 : l'inventaire transcrit, `esprits` hors de `lus`, livré dans
      `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver` avec la consigne de réimport · couvre C10 · essai : le script, le
      contrôle de la Forge, relecture croisée contre les pages en image
- [x] T6 · Manuels 54 et 53, capture, synthèse (RQ-A13), registre · couvre C11 (préparation)
- [x] T7 · Réimporter le 2.7.0 et jouer un fantôme puis un wyter de clan · couvre C11, C12 · à
      essayer par David

Vérifié le 06/12 : `npx vitest run --maxWorkers=4` sur `espritsDuLivre.test.ts`,
`PanneauDuCombatSpirituel.test.tsx`, `combat/logic`, `controlesDuPilote*`, `livres.test.ts` (verts) ;
`--config outils/runequest/vitest.config.mts` (23 verts, aucun constat de la Forge sur le 2.7.0) ;
`npx tsc -b` et eslint propres ; `npx playwright test e2e/capturesDesJeux.spec.ts --grep RuneQuest`
après `npm run build` (1/1, capture `jeu-runequest-esprits-du-livre`).

## Analyse

- 06/12 — relecture croisée :
  1. Chaque critère a sa tâche et son essai ; C11 et C12 sont à l'écran par David.
  2. Aucune tâche sans critère.
  3. Aucune contradiction : le combat spirituel reste dans Combat-OS (décision du 04/12) ; les
     créatures vivent dans le pilote (décision du 05/11) ; pas de branche.
  4. Aucun `[À TRANCHER]` de périmètre ; quatre détails choisis par moi, listés aux Décisions.
  5. `git status` : `PanneauDuCombatSpirituel.tsx`, `espritDeRuneQuest.ts`, `controlesDuPilote.ts`,
     `drivers.ts` et `finir_runequest.py` ne sont pas en cours chez l'autre agent. Le pilote se
     livre, comme depuis le 30/10, dans `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver`
     (jamais commité), réécrit depuis le dernier export de David.
- Résumé : 12 critères, 7 tâches ; T2 à T4 touchent `src/` ; David essaie C11 et C12.
