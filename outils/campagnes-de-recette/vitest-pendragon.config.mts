import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts','./outils/campagnes-de-recette/pendragon.setup.ts'],include:[
 'outils/campagnes-de-recette/pendragon.test.ts',
 'src/modules/dice/systemes/pendragon.test.ts',
 'src/modules/combat/logic/blessuresDePendragon.test.ts',
 'src/modules/combat/logic/tourDePendragon.test.ts',
 'src/modules/combat/logic/soinsDePendragon.test.ts',
 'src/modules/combat/blessuresDePendragon.plateau.test.ts',
 'src/modules/combat/components/JetDuCombattant.pendragon.test.tsx',
 'src/modules/combat/components/SanteDePendragon.test.tsx',
 'src/modules/session/components/fields/PanneauDeJet.pendragon.test.tsx',
 'src/modules/forge/rules/controlesDuPilote.pendragon.test.ts',
]}});
