/** Composants réels en fichier local, Edge hors ligne. Aucun serveur ni lancement de GM-OS. */
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from '@playwright/test';

const racine = fileURLToPath(new URL('../../../', import.meta.url));
const sortie = path.join(racine, 'output/modules-noc/archives');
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
await fs.writeFile(fichier, `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Archives NOC — banc hors ligne</title>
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
        await page.getByRole('heading', { name: 'Archives et cladogrammes', exact: true }).waitFor();
        const document = page.getByRole('article', { name: 'Document Avis de transfert — v2', exact: true });
        await document.getByRole('img').evaluate(el => el.decode());
        assert.equal(await page.getByRole('heading', { name: 'Registre', exact: true }).count(), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Document débordant à '+largeur);
        const boutons = await page.locator('.noc-archives button:visible').evaluateAll(es => es.map(e => e.getBoundingClientRect().height));
        assert.ok(boutons.every(h => h >= 44), 'Cible tactile à '+largeur);
        const papier = await document.boundingBox(), module = await page.locator('[data-noc-archives-mj]').boundingBox();
        if (largeur >= 1180) assert.ok(papier.width/module.width > .60, 'Le document doit conserver la largeur choisie');
        await page.locator('[data-noc-archives-mj]').screenshot({ path: path.join(sortie, 'captures', 'pupitre-'+largeur+'.png') });
        await page.getByRole('button', { name: 'Ouvrir le registre (1)', exact: true }).click();
        await page.getByRole('heading', { name: 'Registre', exact: true }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Registre débordant à '+largeur);
        await page.locator('[data-noc-archives-mj]').screenshot({ path: path.join(sortie, 'captures', 'registre-'+largeur+'.png') });
        await page.getByRole('button', { name: 'Fermer le registre (1)', exact: true }).click();
        await page.getByRole('checkbox', { name: 'Ilya Vorn', exact: true }).check();
        await page.getByRole('button', { name: 'Révéler la version enregistrée v2 à Ilya Vorn', exact: true }).click();
        await page.getByRole('checkbox', { name: 'Ilya Vorn · version déjà révélée', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Modifier la pièce', exact: true }).click();
        await page.getByLabel('Texte destiné aux joueurs', { exact: true }).fill('SECRET-CORRECTION : nouvelle version privée.');
        const media = JSON.parse(await fs.readFile(new URL('./recette-image.json', import.meta.url), 'utf8'));
        await page.getByLabel('Image de la pièce', { exact: true }).setInputFiles({ name: 'Copie de recette.png', mimeType: 'image/png', buffer: Buffer.from(media.source.split(',')[1], 'base64') });
        await page.getByText('Image de la saisie : Copie de recette.png', { exact: true }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Editeur débordant à '+largeur);
        await page.locator('[data-noc-archives-mj]').screenshot({ path: path.join(sortie, 'captures', 'edition-'+largeur+'.png') });
        await page.getByRole('button', { name: 'Enregistrer la pièce en privé', exact: true }).click();
        await page.getByRole('article', { name: 'Document Avis de transfert — v3', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Joueur Ilya', exact: true }).click();
        await page.getByRole('article', { name: 'Document Avis de transfert — v2', exact: true }).getByRole('img').evaluate(el => el.decode());
        const texte = await page.locator('[data-noc-archives-joueur]').innerText();
        for (const secret of ['SECRET', 'Note de la Loi', 'Mara Kest']) assert.ok(!texte.includes(secret));
        assert.equal(await page.locator('[data-noc-archives-joueur] [data-noc-ornement]').count(), 6);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Joueur débordant à '+largeur);
        await page.locator('[data-noc-archives-joueur]').screenshot({ path: path.join(sortie, 'captures', 'joueur-'+largeur+'.png') });
        await page.getByRole('button', { name: 'Joueur Mara', exact: true }).click();
        await page.getByText('Aucune pièce n’est actuellement révélée à votre Héros.', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'La Loi', exact: true }).click();
        await page.getByText('Transmissions du dossier', { exact: true }).click();
        await page.getByRole('button', { name: 'Retirer à Ilya Vorn — Avis de transfert v2', exact: true }).click();
        await page.getByRole('button', { name: 'Joueur Ilya', exact: true }).click();
        await page.getByRole('article', { name: 'Document Avis de transfert — v1', exact: true }).waitFor();
        preuves.push({ largeur, registreFermeParDefaut: true, registreRepliable: true, ratioPapier: Number((papier.width/module.width).toFixed(3)), versionRevelee: 2, correctionPrivee: 3, ancienneVersionApresRetrait: 1, imageLocaleLue: true, imageNaturelle: [1800,1000], secretsAbsents: true, sansDebordement: true, cibles44px: true });
    }
    assert.deepEqual(erreurs, []);
    await fs.writeFile(path.join(sortie, 'verification-vues.json'), JSON.stringify({ mode: 'Composants et moteur réels, fichier local Edge hors ligne, sans GM-OS ni réseau', preuves, erreurs }, null, 2));
    console.log(JSON.stringify({ sortie, captures: 16, largeurs: preuves.map(p => p.largeur), erreurs }));
} finally { await navigateur.close(); }
