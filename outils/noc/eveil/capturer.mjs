/** Vrais composants hors ligne, fiche fictive ; aucun lancement de GM-OS ou service. */
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
const racine = fileURLToPath(new URL('../../../', import.meta.url)), sortie = path.join(racine, 'output/modules-noc/eveil');
await fs.mkdir(path.join(sortie, 'captures'), { recursive: true });
const code = await build({ entryPoints: [fileURLToPath(new URL('./apercu.tsx', import.meta.url))], bundle: true, write: false,
    format: 'iife', platform: 'browser', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.css': 'empty' },
    plugins: [{ name: 'svg-noc', setup(b) {
        b.onResolve({ filter: /\.svg\?raw$/ }, args => ({ path: path.resolve(args.resolveDir, args.path.replace(/\?raw$/, '')), namespace: 'svg-noc' }));
        b.onLoad({ filter: /.*/, namespace: 'svg-noc' }, async args => ({ contents: await fs.readFile(args.path, 'utf8'), loader: 'text' }));
    } }],
});
const css = (await fs.readFile(new URL('../administration/style.css', import.meta.url), 'utf8')) + (await fs.readFile(new URL('./style.css', import.meta.url), 'utf8'));
const fichier = path.join(sortie, 'apercu-hors-ligne.html');
await fs.writeFile(fichier, `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NOC M4 — recette hors ligne</title><style>html{background:#171513}body{margin:0;padding:12px}button{font:16px Arial;min-height:44px}.banc-navigation{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}${css}</style><div id="root"></div><script>${code.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script></html>`);
const navigateur = await chromium.launch({ channel: 'msedge', headless: true }), contexte = await navigateur.newContext({ offline: true, reducedMotion: 'reduce' });
await contexte.route(/^https?:/, route => route.abort());
const page = await contexte.newPage(), erreurs = [], preuves = [];
page.on('pageerror', e => erreurs.push(e.message));
try {
    for (const largeur of [1440, 1180, 768, 360]) {
        await page.setViewportSize({ width: largeur, height: 1000 }); await page.goto(pathToFileURL(fichier).href);
        const module = page.locator('[data-noc-eveil-mj]'); await module.waitFor();
        assert.equal(await page.getByRole('button', { name: 'Registre des Héros', exact: true }).getAttribute('aria-expanded'), 'false');
        await module.screenshot({ path: path.join(sortie, 'captures', `parcours-${largeur}.png`) });
        await page.getByLabel('Titre du jalon', { exact: true }).fill('Le retour'); await page.getByLabel('Révélation à préparer', { exact: true }).fill('La lumière du ciel reste dans votre souvenir.');
        await page.getByLabel('Note de la Loi — jalon privé', { exact: true }).fill('SECRET-CAPTURE');
        await page.getByRole('button', { name: 'Enregistrer le jalon en privé', exact: true }).click();
        await page.getByRole('button', { name: 'Transmettre « Le retour »', exact: true }).click();
        await page.getByText('Copies transmises (1) et historique privé', { exact: true }).waitFor();
        await page.getByRole('tab', { name: 'Talents 6–7', exact: true }).click(); await page.getByLabel('Rechercher un Talent', { exact: true }).fill('Artisanat');
        await module.screenshot({ path: path.join(sortie, 'captures', `talents-${largeur}.png`) });
        await page.getByRole('tab', { name: 'Merveilles et Prodiges', exact: true }).click();
        await page.getByRole('button', { name: 'Relire la fiche du Héros', exact: true }).click(); await page.getByText('4 → 2', { exact: true }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Débordement atelier ${largeur}`);
        const hauteurs = await module.locator('button:visible, input:visible, select:visible').evaluateAll(es => es.map(e => e.getBoundingClientRect().height)); assert.ok(hauteurs.every(h => h >= 44), `Cible tactile ${largeur}`);
        await module.screenshot({ path: path.join(sortie, 'captures', `atelier-${largeur}.png`) });
        await page.getByRole('button', { name: 'Confirmer la dépense de 2 Progression', exact: true }).click();
        await page.getByText('Financé — à réaliser au prochain intermède', { exact: true }).waitFor(); assert.equal(await page.getByRole('button', { name: 'Transmettre la création au Héros', exact: true }).count(), 0);
        await page.getByRole('button', { name: 'Marquer réalisé à l’intermède', exact: true }).click();
        await page.getByRole('button', { name: 'Transmettre la création au Héros', exact: true }).click();
        await page.getByRole('button', { name: 'Joueur Ilya', exact: true }).click(); const joueur = page.locator('[data-noc-eveil-joueur]'); await joueur.waitFor();
        await page.getByRole('heading', { name: 'La clef muette', exact: true }).waitFor();
        assert.ok(!(await joueur.innerText()).includes('SECRET')); assert.ok(!(await joueur.innerText()).includes('Nina')); assert.equal(await joueur.getByRole('button').count(), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Débordement joueur ${largeur}`);
        await joueur.screenshot({ path: path.join(sortie, 'captures', `joueur-${largeur}.png`) });
        await page.getByRole('button', { name: 'Joueur Nina', exact: true }).click(); await page.getByText('Aucune révélation ni création n’est actuellement transmise à votre Héros.', { exact: true }).waitFor();
        preuves.push({ largeur, sansDebordement: true, cibles44px: true, paiementPuisRealisation: true, revelationsCiblees: true, secretsAbsents: true });
    }
    assert.deepEqual(erreurs, []); await fs.writeFile(path.join(sortie, 'verification-vues.json'), JSON.stringify({ mode: 'Composants/moteur/raccord réels sur fichier local Edge hors ligne ; fiche et persistance en mémoire', preuves, erreurs }, null, 2));
    console.log(JSON.stringify({ captures: 16, preuves, erreurs }));
} finally { await navigateur.close(); }
