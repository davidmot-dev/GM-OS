import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, presenterLaTablette, type GmOsLance } from './lancerGmOs';
import { fileURLToPath } from 'node:url';

/**
 * **Clock-OS — les captures de départ du chantier des instruments** (T2,
 * `documentation/Planning/2026-12-05-clock-os-instruments-par-pilote.md`).
 *
 * David, 07/12/2026 : « Ok commence ». Avant de dessiner les nouveaux cadrans
 * (prompt Stitch, consigne du 02/11), on photographie ce qui existe sur les
 * trois écrans : Clock-OS chez le meneur, la tablette d'un joueur, le Player
 * Hub. Ce fichier ne juge pas le comportement — `clockOs.spec.ts` et
 * `tabletteDirectT4.spec.ts` s'en chargent — il fixe un état fictif et le montre.
 *
 * Sortie : `GMOS_SORTIE_CAPTURES_CLOCK`, sinon un dossier temporaire ; jamais
 * `documentation/` sans le demander.
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SORTIE = process.env.GMOS_SORTIE_CAPTURES_CLOCK
    ? path.resolve(process.env.GMOS_SORTIE_CAPTURES_CLOCK)
    : path.join(os.tmpdir(), 'gmos-clock-os-depart');
const SEMENCE = path.join(ICI, 'donnees/campagne-de-demo.json');
const DEMO = JSON.parse(fs.readFileSync(SEMENCE, 'utf8'));

type MagasinDesHorloges = {
    useClockStore: { setState: (etat: Record<string, unknown>) => void };
    useSessionOSStore: { setState: (etat: Record<string, unknown>) => void };
};

/** La tablette et le Hub attendent une séance en cours (« Saisie du signal… » sinon). */
async function ouvrirUneSeance() {
    await gmos.fenetre.evaluate(semence => {
        const os = semence.modules.sessionOS;
        (window as unknown as MagasinDesHorloges).useSessionOSStore.setState({ ...os,
            sessions: os.sessions.map((s: { id: string }) => ({ ...s, status: s.id === 'demo-seance-2' ? 'active' : 'done' })) });
    }, DEMO);
}

/** Quatre jauges, une par forme existante ; une secrète, une qui se vide. */
const JAUGES = [
    { id: 'alerte', name: 'Alerte de la station', totalSegments: 8, filledSegments: 3, vueParLesJoueurs: true, forme: 'anneau' },
    { id: 'oxygene', name: 'Oxygène', totalSegments: 6, filledSegments: 4, vueParLesJoueurs: true, forme: 'barre', sens: 'epuisement' },
    { id: 'traque', name: 'La créature approche', totalSegments: 5, filledSegments: 2, vueParLesJoueurs: true, forme: 'points' },
    { id: 'secret', name: 'Secret du meneur', totalSegments: 4, filledSegments: 1, vueParLesJoueurs: false, forme: 'aiguille' },
];

let gmos: GmOsLance;
test.use({ channel: 'msedge', locale: 'fr-FR', timezoneId: 'Europe/Brussels', serviceWorkers: 'block' });
test.setTimeout(180_000);

test.beforeAll(async () => {
    fs.mkdirSync(SORTIE, { recursive: true });
    gmos = await lancerGmOs({ semence: SEMENCE });
    await attendreLHydratation(gmos);
    const cadre = await gmos.application.browserWindow(gmos.fenetre);
    await cadre.evaluate(w => w.webContents.setAudioMuted(true));
});
test.afterAll(async () => { await gmos?.fermer(); });

async function poser(etat: Record<string, unknown>) {
    await gmos.fenetre.evaluate(e => (window as unknown as MagasinDesHorloges).useClockStore.setState(e), etat);
}

async function capturer(page: Page, nom: string) {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SORTIE, nom + '.png'), animations: 'disabled', scale: 'css' });
}

/* Depuis T3 (07/12/2026), l'heure et le minuteur s'affichent ensemble : le minuteur est posé partout. */
const MINUTEUR = { timerLabel: 'Autodestruction', timerDuration: 600, timerRemaining: 342, timerIsRunning: false };
const HEURE = { horlogeVueParLesJoueurs: true, minuteurVuParLesJoueurs: true, mode: 'static', timestamp: Date.parse('2026-10-03T19:42:17Z'), tensions: JAUGES, ...MINUTEUR,
    /* T4 (07/12/2026) : l'instrument suit le jeu, ou le choix du meneur ; ici, aucun choix. */
    instruments: { horloge: null, minuteur: null } };

for (const theme of ['modern', 'oldstyle', 'cyberpunk'] as const) {
    test(`le meneur — Clock-OS, heure figée, thème ${theme}`, async () => {
        await poser({ ...HEURE, theme });
        await ouvrirLeModule(gmos, 'Horloge & Temps');
        await expect(gmos.fenetre.getByText('Alerte de la station').first()).toBeVisible({ timeout: 20_000 });
        await capturer(gmos.fenetre, `meneur-heure-${theme}`);
    });
}

/*
  T5 (07/12/2026) : les quatre familles dessinées, sur deux thèmes (les couleurs
  viennent du thème, la forme de la famille), puis en alarme — l'icône et le
  contour en tirets, pas seulement le rouge (C11).
*/
for (const famille of ['terminal', 'console', 'mecanique-moderne', 'gousset'] as const) {
    test(`le meneur — famille ${famille}, deux thèmes puis l'alarme`, async () => {
        const instruments = { horloge: famille, minuteur: famille };
        await ouvrirLeModule(gmos, 'Horloge & Temps');
        for (const theme of ['modern', 'cyberpunk'] as const) {
            await poser({ ...HEURE, theme, instruments });
            await expect(gmos.fenetre.getByRole('timer').first()).toBeVisible({ timeout: 20_000 });
            await capturer(gmos.fenetre, `meneur-${famille}-${theme}`);
        }
        await poser({ ...HEURE, theme: 'modern', instruments, timerRemaining: 30 });
        await expect(gmos.fenetre.getByRole('img', { name: 'Alarme' })).toBeVisible();
        await capturer(gmos.fenetre, `meneur-${famille}-alarme`);
    });
}

test('le meneur — Clock-OS, heure et minuteur en marche', async () => {
    await poser({ ...HEURE, theme: 'modern', timerIsRunning: true });
    await ouvrirLeModule(gmos, 'Horloge & Temps');
    await capturer(gmos.fenetre, 'meneur-minuteur');
});

/* Une seule tablette, tournée : un joueur déjà pris refuse une seconde tablette (« Accès refusé »). */
test('la tablette — paysage puis portrait', async ({ page }) => {
    await ouvrirUneSeance();
    await poser({ ...HEURE, theme: 'modern' });
    await page.setViewportSize({ width: 1180, height: 820 });
    await presenterLaTablette(page, 'clock-os-depart');
    await page.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
    await page.getByRole('button', { name: /Nel Varga/ }).click();
    await expect(page.getByText('Synchronisation', { exact: true })).toHaveCount(0, { timeout: 20_000 });
    await expect(page.getByLabel('Horloges publiques')).toBeVisible({ timeout: 20_000 });
    await capturer(page, 'tablette-paysage');
    await page.setViewportSize({ width: 820, height: 1180 });
    await capturer(page, 'tablette-portrait');
});

test('le Player Hub — 1920 × 1080', async ({ page }) => {
    await ouvrirUneSeance();
    await poser({ ...HEURE, theme: 'modern' });
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=hub&sync=${gmos.ports.sync}`);
    await page.waitForTimeout(4_000);
    /* Le Hub d'une instance d'essai ne reçoit pas l'état du meneur (`viderLePlayerHub.spec.ts`) : on le lui pose. */
    await page.evaluate(e => (window as unknown as Partial<MagasinDesHorloges>).useClockStore?.setState(e), { ...HEURE, theme: 'modern' });
    await page.waitForTimeout(1_000);
    await capturer(page, 'player-hub');
});
