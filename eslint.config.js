import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // Les candidats archivés sont des témoins de conception, pas le code exécuté.
  // `output/` (19/11/2026, David : « Exclure output/ ») : livrables et scripts de tournage des
  // vidéos et clips, pas le code de l'application ; leurs brouillons non commités bloquaient la
  // vérification avant envoi.
  globalIgnores(['dist', 'dist-electron', 'v7-migration', 'backups', '**/chrome_profile_notebooklm', 'documentation/**/candidats/**', 'output/**']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  /*
    **Pourquoi `no-explicit-any` est un avertissement et non une erreur.**

    Le script sortait 585 erreurs, dont 468 pour cette seule regle : rouge en
    permanence, donc plus jamais lance. Et c'est pourtant lui qui a trouve les
    deux vrais bugs de la revue du 2026-09-10 — le `NaN` de la barre de vie
    (`no-constant-binary-expression`, 2 occurrences) et les 27 crochets
    conditionnels du hub (`rules-of-hooks`).

    *Un signal noye est un signal perdu.* Les `any` restent comptes et visibles ;
    ils se traitent fichier par fichier, quand on y passe pour autre chose. Ce
    qui bloque, ce sont les regles qui designent un defaut.
  */
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      // Un nom préfixé par _ et les champs retirés d'un objet sont intentionnels.
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true,
      }],
      // 07/10/2026 : React Compiler n'est pas activé dans Vite. Ces deux
      // diagnostics de performance restent visibles, à traiter par écran ;
      // ils ne bloquent pas le contrôle des hooks, refs et rendus impurs.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
    },
  },
  /* Les tests montent des modules par `require` a dessein, pour contourner le
     cache d'ESM entre deux cas. Ce n'est pas une dette, c'est leur outillage. */
  {
    files: ['**/*.test.{ts,tsx}'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  /* Les essais de la chaîne de recette (`outils/campagnes-de-recette/`) lisent une archive `.gmos`
     telle qu'elle sort, en JSON non typé, et se lancent par leurs propres scripts, pas par vitest.
     Leurs `any` sont leur outillage : 161 des 162 avertissements du lint global au 06/12/2026.
     Exception décidée par David ce jour-là (ligne 60 du registre). */
  {
    files: ['outils/campagnes-de-recette/**/*.test.{ts,tsx}'],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
])
