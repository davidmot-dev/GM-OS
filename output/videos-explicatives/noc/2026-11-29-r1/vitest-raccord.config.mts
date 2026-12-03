import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'jsdom',globals:true,setupFiles:['./src/test/setup.ts'],include:['output/videos-explicatives/noc/2026-11-29-r1/raccord-menace.test.ts']}});
