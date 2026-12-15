# État et reprise — 15/12/2026 (Claude Code)

## Ce que la session a produit

- **Effets Sonores** : le panneau « Sortie audio » porte `data-depend-du-materiel`, masqué par la
  capture de référence (`e250d211`) ; ses deux références régénérées, Zenbook en écran principal
  (`61aedf5f`).
- **Barre latérale des captures de référence** : `e2e/ecransDeReference.spec.ts` centre le module
  dans la barre **avant** de cliquer (`centrerLeModuleDansLaBarre`), et Cortex IA ouvre d'abord
  Nexus Wiki ; 21 références régénérées, série complète 40/40 deux fois (`53668f16`). Registre,
  § 1 bis, constats (2) et (3) du 13/12 marqués corrigés.
- **Guides des joueurs commités** (`7c7ea557`).
- **Captures des guides des joueurs** (registre § 355, ligne 290), **non commitées** :
  `documentation/Player Guides/captures/` (97 images), le guide commun et les 22 pages
  `10-Jeu-*.md` illustrés, `00-Index.md` (comment les refaire), nouvel essai
  `e2e/capturesDesGuidesDesJoueurs.spec.ts`, personnages extraits dans `e2e/personnagesDesJeux.ts`
  (et `e2e/capturesDesJeux.spec.ts` qui les importe).

- **« undefined » dans la vue synthétique de la tablette**, corrigé (registre, § 1 bis du 15/12),
  **non commité** : `texteDuChamp` dans `src/components/hub/HubCharacterSheet.tsx`, essai
  `HubCharacterSheet.champsVides.test.tsx` ; captures d'Alien, Blade Runner, Crimes, NOC, Star
  Trek et Symbaroum refaites.

## Par quoi reprendre

Si David le demande : commiter le correctif « undefined » (un commit) puis les captures des
guides (un autre), et le registre ; ensuite relire deux ou trois pages illustrées dans un aperçu
Markdown. À essayer par David : une vraie tablette, fiche d'un PJ dont des champs sont vides.

## Ce qu'il ne faut pas repayer

- **Une capture de référence dépend de l'essai d'avant** : un clic de Playwright défile à partir
  de la position laissée par le test précédent ; il faut fixer la position avant le clic (après,
  le survol tombe sur un autre module). Un échec relance le *worker*, donc l'application :
  l'écran par défaut revient (Cortex IA).
- **Captures de référence** : Zenbook en écran principal (1441×901 rendus), sinon tout échoue
  sur la taille.
- **Un essai en mode série** saute tous les jeux après le premier échec : l'essai des guides est
  en `mode: 'default'`.
- **Cthulhu Hack et Symbaroum** n'ont pas de `[data-panneau-de-jet]` sur la tablette (Sauvegardes) :
  ne pas l'attendre.
- Les e2e ne sont pas couverts par `npx tsc -b` : pour les typer, un tsconfig temporaire sur le
  modèle de `tsconfig.capturesDuManuel.json` (12 erreurs anciennes).
