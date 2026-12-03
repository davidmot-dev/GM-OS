import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts','./outils/campagnes-de-recette/star-trek.setup.ts'],include:[
 'outils/campagnes-de-recette/star-trek.test.ts',
 'outils/star-trek/pilote.test.ts',
 'src/modules/dice/systemes/starTrekRegles.test.ts',
 'src/modules/session/components/fields/PanneauDeJet.starTrekFin.test.tsx',
 'src/modules/remote/logic/caviardageDesJoueurs.test.ts',
 'src/modules/table/RessourcesDeTable.test.ts',
 'electron/modulesDuJeu/lcars.test.ts',
 'electron/modulesDuJeu/starTrekOperations.test.ts',
 'src/modules/modulesDuJeu/operationsStarTrek/VuesOperations.test.tsx',
]}});
