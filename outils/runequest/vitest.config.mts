import { defineConfig } from 'vitest/config';
// L'essai du pilote RuneQuest, hors de la config de l'application (`vite.config.ts` n'inclut que src/).
export default defineConfig({ test: { environment: 'node', include: ['outils/runequest/pilote.test.ts'] } });
