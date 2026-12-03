import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts'],include:['output/videos-explicatives/traveller/2026-11-30-r1/verifier-livraison.test.ts']}});
