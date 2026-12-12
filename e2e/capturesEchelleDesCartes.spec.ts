import { test, expect } from '@playwright/test';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useMapStore } from '../src/modules/map/useMapStore';
import type { useCombatStore } from '../src/modules/combat/useCombatStore';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, type GmOsLance } from './lancerGmOs';

/**
 * **Les captures de départ du chantier « L'échelle des cartes et les portées des pilotes »**
 * — T11 (`documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`), avant le prompt
 * Stitch : ce que David voit aujourd'hui là où viendront le panneau « Échelle », la règle, les
 * cercles de portée, la section tactique du pupitre et la règle sur l'image de l'Atlas.
 *
 * ⛔ **Jamais les données du meneur** : la campagne de démonstration fictive (« Le Silence de
 * Varn »), dans un profil jetable.
 *
 *   npm run build
 *   npx playwright test e2e/capturesEchelleDesCartes.spec.ts
 *
 * Les images vont dans `documentation/Planning/2026-12-12-echelle-des-cartes/`.
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SORTIE = path.resolve(process.env.GMOS_SORTIE_CAPTURES_ECHELLE
    ?? path.join(ICI, '..', 'documentation', 'Planning', '2026-12-12-echelle-des-cartes'));
const DEMO = path.join(ICI, 'donnees', 'campagne-de-demo.json');
const PLAN = 'data:image/png;base64,' + fs.readFileSync(path.join(ICI, 'donnees', 'plan-station-varn.png')).toString('base64');

type FenetreDeCapture = {
    useSessionOSStore: typeof useSessionOSStore;
    useMapStore: typeof useMapStore;
    useCombatStore: typeof useCombatStore;
};

let gmos: GmOsLance;

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
    fs.mkdirSync(SORTIE, { recursive: true });
    gmos = await lancerGmOs({ semence: DEMO });
    await attendreLHydratation(gmos);
    const fenetre = await gmos.application.browserWindow(gmos.fenetre);
    await fenetre.evaluate(w => { w.unmaximize(); w.setContentSize(1440, 900); });
    await fenetre.evaluate(w => w.webContents.setAudioMuted(true));
    await expect(gmos.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 15_000 });

    // Le plan de la station (1 600 × 1 000 px), la grille affichée, trois pions.
    await gmos.fenetre.evaluate(async url => {
        const w = window as unknown as FenetreDeCapture;
        await w.useMapStore.getState().setMap(url, false, 'Station Varn — pont C');
        w.useMapStore.getState().setGridEnabled(true);
        w.useMapStore.setState({
            tokens: [
                { id: 'pion-nel', name: 'Nel Varga', avatar: '', x: 375, y: 525, size: 1, isVisible: true },
                { id: 'pion-teo', name: 'Teo Marsh', avatar: '', x: 475, y: 575, size: 1, isVisible: true },
                { id: 'pion-echo', name: "L'Écho", avatar: '', x: 1125, y: 375, size: 1, isVisible: true },
            ],
        });
    }, PLAN);
});

test.afterAll(async () => { await gmos?.fermer(); });

async function capturer(nom: string, cadre?: { x: number; y: number; width: number; height: number }): Promise<void> {
    await gmos.fenetre.waitForTimeout(800);
    await gmos.fenetre.screenshot({
        path: path.join(SORTIE, `${nom}.jpg`), type: 'jpeg', quality: 85, scale: 'css',
        animations: 'disabled', caret: 'hide', ...(cadre ? { clip: cadre } : {}),
    });
}

test('Map-OS : la carte, la grille et ses réglages', async () => {
    await ouvrirLeModule(gmos, 'Cartographie');
    await gmos.fenetre.getByRole('button', { name: /PROJETER LA CARTE/i }).first().waitFor({ timeout: 20_000 });
    await capturer('depart-map-os');
    // Le panneau de la grille, là où viendra le panneau « Échelle ».
    const grille = gmos.fenetre.locator('h3', { hasText: /grille/i }).first();
    await grille.scrollIntoViewIfNeeded();
    const panneau = grille.locator('xpath=ancestor::*[contains(@class,"p-3")][1]');
    const boite = await panneau.boundingBox();
    expect(boite).not.toBeNull();
    await capturer('depart-map-os-grille', {
        x: Math.max(0, boite!.x - 8), y: Math.max(0, boite!.y - 8),
        width: Math.min(1440 - boite!.x + 8, boite!.width + 16), height: Math.min(900 - boite!.y + 8, boite!.height + 16),
    });
});

test('le pupitre : la section tactique, tireur et cible choisis', async () => {
    await ouvrirLeModule(gmos, 'Dice-OS');
    const attaquant = gmos.fenetre.locator('select[title="Attaquant"]');
    await attaquant.waitFor({ timeout: 20_000 });
    await attaquant.selectOption('pion-nel');
    await gmos.fenetre.locator('select[title="Cible"]').selectOption('pion-echo');
    const section = gmos.fenetre.locator('h3', { hasText: 'Conseil Tactique' }).first();
    await section.scrollIntoViewIfNeeded();
    await capturer('depart-pupitre');
    const panneau = section.locator('xpath=ancestor::*[contains(@class,"p-4")][1]');
    const boite = await panneau.boundingBox();
    expect(boite).not.toBeNull();
    await capturer('depart-pupitre-tactique', {
        x: Math.max(0, boite!.x - 8), y: Math.max(0, boite!.y - 8),
        width: Math.min(1440 - boite!.x + 8, boite!.width + 16), height: Math.min(900 - boite!.y + 8, boite!.height + 16),
    });
});

test("la tablette : la lecture d'un lieu de l'Atlas", async () => {
    // La tablette attend une séance ouverte : le vrai geste du cockpit, comme le manuel.
    await ouvrirLeModule(gmos, 'Tableau de Bord');
    await gmos.fenetre.evaluate(() => (window as unknown as FenetreDeCapture).useSessionOSStore.getState().setCurrentView('cockpit'));
    await gmos.fenetre.getByRole('button', { name: /Lancer Session/i }).first().click();
    await gmos.fenetre.getByRole('dialog').getByRole('button', { name: /Séance 2|Session #2/ }).first().click();
    await gmos.fenetre.waitForTimeout(1500);
    for (let i = 0; i < 3; i++) { await gmos.fenetre.keyboard.press('Escape'); await gmos.fenetre.waitForTimeout(150); }
    await gmos.fenetre.evaluate(image => {
        const magasin = (window as unknown as FenetreDeCapture).useSessionOSStore;
        const s = magasin.getState();
        magasin.setState({ atlasMaps: s.atlasMaps.map(l => ({ ...l, isVisited: true,
            fileUrl: image, type: 'battlemap', narrativeDescription: 'Le pont C, entre le sas et le relais.' })) });
    }, PLAN);
    const [fenetre] = await Promise.all([
        gmos.application.waitForEvent('window', { timeout: 15_000 }),
        gmos.fenetre.getByTitle(/Lancer le Hub Tablette/).first().click(),
    ]);
    await fenetre.waitForLoadState('domcontentloaded');
    await fenetre.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
    const cadre = await gmos.application.browserWindow(fenetre);
    try {
        await cadre.evaluate(w => { w.setContentSize(1280, 800); });
        await fenetre.getByRole('button', { name: /Nel Varga/ }).click();
        await expect(fenetre.getByText('Connecté', { exact: true })).toBeVisible();
        await fenetre.getByRole('navigation').getByTitle('Lieux', { exact: true }).click();
        await expect(fenetre.locator('[data-hub-consultation]')).toBeVisible();
        await fenetre.evaluate(() => document.fonts.ready);
        await fenetre.waitForTimeout(800);
        await fenetre.screenshot({ path: path.join(SORTIE, 'depart-tablette-lieux.jpg'), type: 'jpeg', quality: 85, scale: 'css', animations: 'disabled' });
        // Ouvrir le premier lieu : c'est sur cette image que viendra la règle (C21).
        await fenetre.getByText('Station Varn', { exact: true }).first().click();
        await fenetre.waitForTimeout(1200);
        await fenetre.screenshot({ path: path.join(SORTIE, 'depart-tablette-lieu-ouvert.jpg'), type: 'jpeg', quality: 85, scale: 'css', animations: 'disabled' });
        await fenetre.getByRole('button', { name: 'Fermer', exact: true }).first().click();
        fenetre.once('dialog', dialogue => dialogue.accept());
        await fenetre.getByRole('navigation').getByTitle('Quitter', { exact: true }).click();
    } finally {
        await cadre.evaluate(w => w.close()).catch(() => undefined);
    }
});
