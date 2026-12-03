import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
const sortie = path.resolve('output/pendragon-m4-m6/recette');
await build({ entryPoints: ['outils/pendragon/modules/apercu-m456.tsx'], bundle: true, outfile: `${sortie}/apercu.js`, format: 'iife', jsx: 'automatic', loader: { '.svg': 'dataurl' } });
await fs.writeFile(`${sortie}/apercu.html`, '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Recette hors ligne · Pendragon M4–M6</title><link rel="stylesheet" href="apercu.css"><style>body{margin:0;padding:14px;background:#2a2e3b}button,input,textarea,select{box-sizing:border-box}</style><div id="root"></div><script src="apercu.js"></script></html>');
const navigateur = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const controles = [], erreurs = [], reseau = [];
try {
    const page = await navigateur.newPage(); page.on('pageerror', e => erreurs.push(e.message));
    await page.route(/^https?:/, route => { reseau.push(route.request().url()); return route.abort(); });
    for (const module of ['ecurie', 'famille', 'cour', 'festin']) for (const role of ['mj', 'joueur']) for (const largeur of [360, 768, 1180, 1440]) {
        await page.setViewportSize({ width: largeur, height: 1100 });
        await page.goto(`${pathToFileURL(`${sortie}/apercu.html`)}?vue=${module === 'festin' ? 'cour' : module}-${role}`);
        await page.locator('[data-pendragon-module]').waitFor(); await page.evaluate(() => document.fonts.ready);
        if (module === 'festin') await page.getByRole('button', { name: 'Festins', exact: true }).click();
        const controle = await page.evaluate(() => ({ largeur: innerWidth, contenu: document.documentElement.scrollWidth,
            petitsBoutons: [...document.querySelectorAll('[data-pendragon-module] button')].filter(b => b.getBoundingClientRect().height > 0 && b.getBoundingClientRect().height < 43.5).map(b => b.textContent),
            titres: [...document.querySelectorAll('h2')].map(e => e.textContent) }));
        controles.push({ module, role, ...controle }); await page.screenshot({ path: `${sortie}/${module}-${role}-${largeur}.png`, fullPage: false });
    }
} finally { await navigateur.close(); }
await fs.writeFile(`${sortie}/verification-visuelle.json`, JSON.stringify({ methode: 'React réel, Edge headless, fichiers locaux ; aucun serveur ni profil GM-OS', controles, erreurs, reseau }, null, 2));
if (erreurs.length || reseau.length || controles.some(c => c.contenu > c.largeur || c.petitsBoutons.length)) throw new Error('Contrôle visuel échoué ; lire verification-visuelle.json.');
console.log('32 captures M4–M6 hors ligne ; aucun débordement/réseau, boutons >=44 px.');
