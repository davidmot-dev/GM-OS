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
