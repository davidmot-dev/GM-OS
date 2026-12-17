---
title: "État et reprise — 15/12/2026 (Claude Code)"
date: 2026-12-15
type: note-du-jour
jeux: []
modules: []
---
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
- **Captures des guides des joueurs** (registre § 355, ligne 290), commitées (`f33b2918`) :
  `documentation/Player Guides/captures/` (97 images), le guide commun et les 22 pages
  `10-Jeu-*.md` illustrés, `00-Index.md` (comment les refaire), nouvel essai
  `e2e/capturesDesGuidesDesJoueurs.spec.ts`, personnages extraits dans `e2e/personnagesDesJeux.ts`
  (et `e2e/capturesDesJeux.spec.ts` qui les importe).

- **« undefined » dans la vue synthétique de la tablette**, corrigé (registre, § 1 bis du 15/12),
  commité (`e9ae798d`) : `texteDuChamp` dans `src/components/hub/HubCharacterSheet.tsx`, essai
  `HubCharacterSheet.champsVides.test.tsx` ; captures d'Alien, Blade Runner, Crimes, NOC, Star
  Trek et Symbaroum refaites.

- **« Centre de liaison » sur trois lignes**, corrigé (registre, § 1 bis, constat (1) du 13/12),
  commité (`40c60e69`) : l'en-tête de `src/modules/session/components/CockpitMessenger.tsx` passe
  en `flex-wrap` ; le titre ne se coupe plus (`shrink-0`, `whitespace-nowrap`) et, si la colonne
  est trop étroite, le sélecteur de destinataire passe dessous au lieu d'écraser le titre. Une
  première tentative, qui laissait rétrécir le sélecteur (`min-w-0`), le réduisait à « T. » :
  écartée. Vérifié : essais de `CockpitMessenger` 4/4, `npx tsc -b`, eslint, `npm run build`,
  recadrages regardés ; références `tableau-de-bord` et `tableau-de-bord-personnalite`
  régénérées (Zenbook en écran principal, `--update-snapshots=all`), nouvelle comparaison 2/2.
  Les écarts mesurés se limitent à la colonne du messager, plus l'indicateur animé de la barre
  du haut dans « personnalités ».

- **Poussé** : `53668f16..f33b2918` puis `f33b2918..40c60e69`, validation complète réussie les
  deux fois ; le dépôt distant égale le local.

## Par quoi reprendre

Rien de commencé. Relire deux ou trois pages illustrées des guides dans un aperçu Markdown.
À essayer par David : une vraie tablette, fiche d'un PJ dont des champs sont vides ; le tableau
de bord avec une colonne de messager étroite. Les essais en attente sont au tableau du registre
(lignes 282 et 284 à 290).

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
