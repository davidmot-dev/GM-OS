import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'.',testMatch:'tourner.spec.ts',workers:1,reporter:'list',outputDir:'resultats-playwright',use:{trace:'retain-on-failure'}});
