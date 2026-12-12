import { defineConfig } from 'vitest/config';
// Les pilotes de T21 (chantier de l'échelle) passés par `porteeEntre`, hors de la config de l'application.
// `porteeEntre` tire des magasins qui veulent une fenêtre : jsdom et la préparation des essais de src/.
//   npx vitest run --maxWorkers=4 --config outils/portees/vitest.config.mts   (depuis C:\, PowerShell)
export default defineConfig({ test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], include: ['outils/portees/portees.test.ts'] } });
