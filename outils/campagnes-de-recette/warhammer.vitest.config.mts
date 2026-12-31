import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts','./outils/campagnes-de-recette/warhammer.setup.ts'],include:[
 'outils/campagnes-de-recette/warhammer.test.ts',
 'src/modules/dice/systemes/*[wW]arhammer.test.ts',
 'src/modules/combat/logic/coupsDeWarhammer.test.ts',
 'src/modules/combat/porterUnCoupDeWarhammer.test.ts',
 'src/modules/forge/rules/controlesDuPilote.warhammer.test.ts',
 'src/modules/remote/logic/caviardageDesJoueurs.test.ts',
]}});
