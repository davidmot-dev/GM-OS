import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts'],include:[
 'outils/campagnes-de-recette/symbaroum.test.ts',
 'src/modules/dice/systemes/symbaroumRegles.test.ts',
 'src/modules/session/components/fields/PanneauDeJet.symbaroum.test.tsx',
 'src/modules/session/components/fields/PanneauDeJet.symbaroumFin.test.tsx',
 'src/modules/remote/logic/caviardageDesJoueurs.test.ts',
 'src/modules/table/franchissements.test.ts',
]}});
