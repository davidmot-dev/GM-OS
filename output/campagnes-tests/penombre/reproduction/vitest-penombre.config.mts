import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts','./outils/campagnes-de-recette/penombre.setup.ts'],include:[
 'outils/campagnes-de-recette/penombre.test.ts',
 'src/modules/dice/systemes/penombre.test.ts',
 'src/modules/session/components/fields/PanneauDeJet.penombre.test.tsx',
 'src/modules/table/RessourcesDeTable.test.ts',
 'src/modules/remote/logic/caviardageDesJoueurs.test.ts',
]}});
