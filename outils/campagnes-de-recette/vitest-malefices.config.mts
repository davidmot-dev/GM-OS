import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts','./outils/campagnes-de-recette/malefices.setup.ts'],include:[
 'outils/campagnes-de-recette/malefices.test.ts',
 'src/modules/dice/systemes/malefices.test.ts',
 'src/modules/dice/systemes/grandJeuDeMalefices.test.ts',
 'src/modules/session/components/fields/MaleficesDuMeneur.test.tsx',
 'src/modules/remote/logic/caviardageDesJoueurs.test.ts',
]}});
