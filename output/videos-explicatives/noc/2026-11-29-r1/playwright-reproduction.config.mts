import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'.',testMatch:'tourner-reproductible.spec.ts',workers:1,reporter:'list',outputDir:'resultats-reproduction',use:{trace:'retain-on-failure'}});
