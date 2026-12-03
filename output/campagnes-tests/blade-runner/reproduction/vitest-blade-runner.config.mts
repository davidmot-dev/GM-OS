import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts','./outils/campagnes-de-recette/blade-runner.setup.ts'],include:[
 'outils/campagnes-de-recette/blade-runner.test.ts',
 'src/modules/dice/desEchelonnes.test.ts',
 'src/modules/dice/systemes/bladeRunner.test.ts',
 'src/modules/dice/systemes/stressEtForcage.test.ts',
 'src/modules/session/components/fields/PanneauDeJet.yearZero.test.tsx',
 'src/modules/session/components/fields/SuiviBladeRunner.test.tsx',
 'src/modules/session/components/fields/StressSubi.test.tsx',
 'src/modules/combat/components/JetDuCombattant.bladeRunner.test.tsx',
 'src/modules/combat/cartesDInitiativeBladeRunner.test.ts',
 'src/modules/remote/logic/caviardageDesJoueurs.test.ts',
]}});
