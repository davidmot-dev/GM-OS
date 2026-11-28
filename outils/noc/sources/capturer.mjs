/** Composants réels en fichier local, Edge hors ligne. Aucun serveur ni lancement de GM-OS. */
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from '@playwright/test';

const racine = fileURLToPath(new URL('../../../', import.meta.url));
const sortie = path.join(racine, 'output/modules-noc/sources');
await fs.mkdir(path.join(sortie, 'captures'), { recursive: true });
const code = await build({ entryPoints: [fileURLToPath(new URL('./apercu.tsx', import.meta.url))], bundle: true, write: false,
    format: 'iife', platform: 'browser', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.css': 'empty' },
    plugins: [{ name: 'svg-du-theme-noc', setup(b) {
        b.onResolve({ filter: /\.svg\?raw$/ }, args => ({ path: path.resolve(args.resolveDir, args.path.replace(/\?raw$/, '')), namespace: 'svg-noc' }));
        b.onLoad({ filter: /.*/, namespace: 'svg-noc' }, async args => ({ contents: await fs.readFile(args.path, 'utf8'), loader: 'text' }));
    } }],
});
const css = (await fs.readFile(new URL('../administration/style.css', import.meta.url), 'utf8')) + (await fs.readFile(new URL('./style.css', import.meta.url), 'utf8'));
const fichier = path.join(sortie, 'apercu-hors-ligne.html');
await fs.writeFile(fichier, `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sources NOC — banc hors ligne</title>
<style>html{background:#171513}body{margin:0;padding:12px}button{font:16px Arial;min-height:44px}.banc-navigation{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}${css}</style>
<div id="root"></div><script>${code.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script></html>`);
const navigateur = await chromium.launch({ channel: 'msedge', headless: true });
const contexte = await navigateur.newContext({ offline: true, reducedMotion: 'reduce' });
await contexte.route(/^https?:/, route => route.abort());
const page = await contexte.newPage(), erreurs = [];
page.on('pageerror', e => erreurs.push(e.message));
const preuves = [];
try {
    for (const largeur of [1440, 1180, 768, 360]) {
        await page.setViewportSize({ width: largeur, height: 1000 });
        await page.goto(pathToFileURL(fichier).href);
        await page.getByRole('heading', { name: 'Sources et factions de la Cabale', exact: true }).waitFor();
        await page.getByRole('button', { name: /Le Cube Fichier/ }).click();
        await page.getByRole('button', { name: 'Utiliser cette Source', exact: true }).click();
        await page.getByRole('article', { name: 'Aperçu des changements' }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Pupitre débordant à '+largeur);
        const boutons = await page.locator('.noc-sources button:visible').evaluateAll(elements => elements.map(e => e.getBoundingClientRect().height));
        assert.ok(boutons.every(h => h >= 44), 'Cible tactile à '+largeur);
        await page.locator('[data-noc-sources-mj]').screenshot({ path: path.join(sortie, 'captures', 'sources-'+largeur+'.png') });
        await page.getByRole('button', { name: 'Confirmer au poste MJ', exact: true }).click();
        await page.getByText('Traque 4 · Séquelles 0', { exact: true }).waitFor();
        await page.getByRole('checkbox', { name: 'Lora · 2/2 Faveurs', exact: true }).check();
        await page.getByRole('checkbox', { name: 'Marin · 2/2 Faveurs', exact: true }).check();
        await page.getByLabel('Contact perdu pour la grande Faveur', { exact: true }).selectOption('1');
        await page.getByRole('button', { name: 'Grande Faveur · 3 points', exact: true }).click();
        await page.getByRole('article', { name: 'Aperçu des changements' }).waitFor();
        await page.locator('[data-noc-sources-mj]').screenshot({ path: path.join(sortie, 'captures', 'faveur-'+largeur+'.png') });
        await page.getByRole('button', { name: 'Confirmer au poste MJ', exact: true }).click();
        await page.getByText('Marin · perdu', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Joueur Ilya', exact: true }).click();
        await page.locator('[data-noc-sources-joueur]').waitFor();
        const contenu = await page.locator('[data-noc-sources-joueur]').innerText();
        for (const secret of ['SECRET-CUBE', 'SECRET-FACTION', 'Note de la Loi', 'Mara Kest']) assert.ok(!contenu.includes(secret));
        await page.getByText('Mon Héros : Traque 3 · Séquelles 0', { exact: true }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Joueur débordant à '+largeur);
        await page.locator('[data-noc-sources-joueur]').screenshot({ path: path.join(sortie, 'captures', 'joueur-'+largeur+'.png') });
        preuves.push({ largeur, marqueMenace2: 'Administration 1 → 4', grandeFaveur: '3 points, Marin perdu, Séquelles Cabale et Ilya -1', sansDebordement: true, secretsAbsents: true, cibles44px: true });
    }
    assert.deepEqual(erreurs, []);
    await fs.writeFile(path.join(sortie, 'verification-vues.json'), JSON.stringify({ mode: 'Composants et moteur réels, fichier local Edge hors ligne, sans GM-OS ni réseau', preuves, erreurs }, null, 2));
    console.log(JSON.stringify({ sortie, captures: 12, largeurs: preuves.map(p => p.largeur), erreurs }));
} finally { await navigateur.close(); }
