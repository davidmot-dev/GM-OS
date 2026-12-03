import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'.',testMatch:'reprendre.spec.ts',workers:1,reporter:'list',outputDir:'resultats-reprise',use:{trace:'retain-on-failure'}});
