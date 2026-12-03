import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts'],include:[
 'outils/campagnes-de-recette/bol.test.ts',
 'src/modules/dice/systemes/barbarians.test.ts',
 'src/modules/session/components/fields/PanneauDeJet.barbarians.test.tsx',
 'src/modules/remote/logic/caviardageDesJoueurs.test.ts',
]}});
