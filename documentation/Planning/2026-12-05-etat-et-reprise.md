---
title: "État et reprise — 05/12/2026 (Claude Code)"
date: 2026-12-05
type: note-du-jour
jeux: []
modules: []
---
# État et reprise — 05/12/2026 (Claude Code)

## Ce que la session a produit

- **§ 317 · RuneQuest — les blessures qui durent**, spécifié, livré et essayé par David le 05/12
  (« T8 est fait, commit et pousse »). [Spécification](2026-12-05-runequest-blessures-qui-durent.md),
  registre § 317, synthèse RQ-A9. Pilote inchangé (2.5.0).
  - Règle pure `src/modules/combat/logic/blessuresDeRuneQuest.ts` ; magasin persisté
    `useBlessuresDeRuneQuestStore.ts` (`gmos-blessures-runequest`, déclaré aux deux gardes) ;
    les deux portes d'un coup localisé passent par `blessuresQuiDurent.ts` (`noterLaBlessure`).
  - Crochet du round `src/modules/combat/hooks/useBlessuresQuiDurent.ts`, monté dans `App.tsx` au
    poste du meneur : il suit le **numéro** du round, pas `nextTurn`.
  - Carte `BlessuresDuCombattant.tsx`, « n'agit pas » aux rangs d'action, jet au sol dans
    `runequest.ts` ; le jet d'un personnage le lit depuis sa fiche s'il est au plateau
    (`PanneauDeJet.tsx`, demandé par David le 05/12).
  - Corpus `sante-et-blessures.md` complété (p. 137, 147), manuels 53 et 54, quatre captures.

## Par quoi reprendre

Rien n'est ouvert sur ce chantier. Deux défauts voisins attendent au § 1 bis du registre : le
statut « maudit » pris pour « mort » (même icône 💀), et les statuts à durée que « Round suivant »
n'éteint pas en RuneQuest, Degenesis et au Voyageur.

## Ce qu'il ne faut pas repayer

- `blessuresQuiDurent.ts` ne doit pas importer `useSessionOSStore` : `entitySlice` l'importe
  (cycle).
- La synthèse des pilotes portait, non commitées, les validations du 04/12 d'un autre agent :
  le commit du § 317 n'en a pris que ses propres morceaux (index construit depuis `HEAD`).
- Une scène e2e qui frappe Vasana au bras au double la **neutralise** désormais : elle n'agirait
  plus aux rangs d'action ; la scène la soigne avant.

## Suite du 05/12 — § 318 poussé, § 319 livré

- **§ 318** (le maudit n'est plus mort, « Round suivant » éteint les statuts) : commit `457280bb`,
  poussé au deuxième essai. Le premier push a échoué parce que j'écrivais T1 du § 319 dans `src/`
  pendant que la validation lisait le dossier de travail.
- **§ 319 · RuneQuest — possession et exorcisme**, livré et **essayé par David** (« T7 est fait,
  commit et pousse »), commité et poussé. [Spécification](2026-12-05-runequest-possession-et-exorcisme.md), synthèse RQ-A10.
  Règle `possessionDeRuneQuest.ts` (clé réservée `_gmos_possession_runequest`) ; moteur
  `combatSpirituel.ts` (`posseder`, `laisserInconscient`, `exorciser`, `defaireLaPaire`,
  `cloreLeCombatSpirituel`) ; magasin (`vulnerables`, `possesseurs`) ; écrans
  `PossessionDuCombattant.tsx`, `BandeauDePossession.tsx`, section du panneau, carte « Magie et
  progression ». Pilote inchangé (2.5.0).

### Par quoi reprendre

Rien n'est ouvert sur RuneQuest. Les suites possibles, non spécifiées : soins et guérison
(guérison naturelle, amputation), armes, casse et échecs critiques, la saison ; pour la possession,
l'aptitude Possession du chaman (p. 360).

### Ce qu'il ne faut pas repayer

- ⛔ **Rien dans `src/` pendant un push** : la validation lance tous les essais sur le dossier
  de travail, une constante à moitié écrite fait échouer le push d'un commit sain.
- Un bouton dont le texte commence par un emoji caché (`aria-hidden`) se nomme sans lui :
  `getByRole('button', { name: 'Inconscient' })`.
- Le bandeau de la possession vit dans son propre fichier, qui n'importe que la règle pure : la
  fiche ne doit pas tirer le moteur du combat spirituel.

## Suite du 05/12 — § 320, la saison (lot 1) livré et essayé

- **§ 320 · RuneQuest — la saison, entre les aventures**, lot 1 spécifié, livré et **essayé par
  David** (« T6 est fait, commit et pousse »). [Spécification](2026-12-05-runequest-la-saison.md),
  synthèse RQ-A11, pilote **2.6.0** (`jet.runequest.saison`), réimporté par David.
  - Règle pure `src/modules/dice/systemes/saisonDeRuneQuest.ts` : coût de l'entraînement (table
    p. 417, moitié prix en culte), paiement à « Commencer », une activité par saison, borne de
    75 %, quatre coches entre les aventures, test de gain de POU et des caractéristiques (21).
  - Carte « La saison » `src/modules/session/components/fields/SaisonRuneQuest.tsx`, montée
    dans `CharacterSheetEditor.tsx` ; la fin de saison a quitté « Magie et progression »
    (`CartesRuneQuest.tsx`), qui garde ses coches. Dessin Stitch A choisi par David
    (`documentation/Planning/stitch/runequest-saison/`).
  - Corpus `docs/systems/runequest/rules/entre-les-aventures.md` (19/19 relues), manuels 53 et
    54, captures `jeu-runequest-saison` et `jeu-runequest-fin-de-saison`.

### Par quoi reprendre

Le lot 2, le Temps sacré (p. 420-427) : écrire sa spécification détaillée dans
`2026-12-05-runequest-la-saison.md` (écran neuf pour le groupe, Q2 ; dessin Stitch avant le
code). Question laissée sans réponse : bloquer la relance de « Lancer la fin de saison ».

### Ce qu'il ne faut pas repayer

- Un harnais d'essai qui affiche l'état dans un `<output>` lui donne le rôle implicite
  « status » : `getByRole('status')` en trouve plusieurs. Afficher l'état dans un `<pre>`.
- Un composant déclaré dans le corps d'un autre (`RadioDuGain`) est recréé à chaque rendu et
  perd le focus : en faire une fonction qui rend du JSX.
- `appliquerLExperience` reçoit aussi des gains négatifs (la recherche, 1D6−2) : une Rune
  opposée reste entre 1 et 99 %, une compétence ne passe pas sous 0.
