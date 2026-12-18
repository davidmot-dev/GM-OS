import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts','./outils/campagnes-de-recette/arkeos.setup.ts'],include:[
 'outils/campagnes-de-recette/arkeos.test.ts',
 'outils/campagnes-de-recette/arkeos-limites.test.tsx',
 'outils/campagnes-de-recette/arkeos-210.test.tsx',
 'src/modules/dice/systemes/arkeos.test.ts',
 'src/modules/session/components/fields/PanneauDeJet.arkeos.test.tsx',
 'src/modules/combat/components/AffrontementDArkeos.test.tsx',
 'src/modules/session/logic/choixQuiRemplit.test.ts',
 'src/modules/table/RessourcesDeTable.test.ts',
 'src/modules/remote/logic/caviardageDesJoueurs.test.ts',
]}});
