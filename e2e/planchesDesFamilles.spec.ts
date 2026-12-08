import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, presenterLaTablette, type GmOsLance } from './lancerGmOs';
import { extraireJetons, pontVersLInterface } from '../src/theme/jetonsDeTheme';

/**
 * **La planche de chaque famille d'instruments** — chantier § 331, T10 (C15),
 * 08/12/2026 (David : « Fait t9 t10 »).
 *
 * Pour chacune des huit familles : la présentation **complète** (Clock-OS chez
 * le meneur), **compacte** (la tablette d'un joueur, en portrait) et la
 * **projection** (le Player Hub en 1920 × 1080), peintes avec les jetons de
 * **deux thèmes de jeu** — celui d'un jeu de la famille et celui d'un autre.
 * Le neutre se peint avec deux de ses thèmes historiques.
 *
 * Le chemin éprouvé est celui de la séance : le meneur ne choisit rien, la
 * famille vient du jeu (`familleDeLaCampagne`) et part à la tablette par le
 * transport (T9). Les couleurs d'un jeu sont lues dans son `theme.css` par
 * l'extracteur de GM-OS (`extraireJetons`, `pontVersLInterface`), pas par un
 * second analyseur.
 *
 * Sortie : `GMOS_SORTIE_PLANCHES_CLOCK`, sinon un dossier temporaire ; jamais
 * `documentation/` sans le demander.
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SORTIE = process.env.GMOS_SORTIE_PLANCHES_CLOCK
    ? path.resolve(process.env.GMOS_SORTIE_PLANCHES_CLOCK)
    : path.join(os.tmpdir(), 'gmos-clock-os-planches');
const SEMENCE = path.join(ICI, 'donnees/campagne-de-demo.json');
const DEMO = JSON.parse(fs.readFileSync(SEMENCE, 'utf8'));
const SYSTEMES = path.join(ICI, '..', 'docs', 'systems');

type Magasins = {
    useClockStore: { setState: (etat: Record<string, unknown>) => void };
    useSessionOSStore: { setState: (etat: Record<string, unknown>) => void };
};

/** Huit familles, deux thèmes chacune : un jeu de la famille, puis un autre. */
const PLANCHES: { famille: string | null; nom: string; themes: { jeu: string | null; clock: 'modern' | 'cyberpunk' | 'oldstyle'; titre: string }[] }[] = [
    { famille: 'terminal', nom: 'Terminal', themes: [{ jeu: 'alien', clock: 'modern', titre: 'Alien' }, { jeu: 'blade-runner', clock: 'modern', titre: 'Blade Runner' }] },
    { famille: 'console', nom: 'Console de bord', themes: [{ jeu: 'star-trek', clock: 'modern', titre: 'Star Trek' }, { jeu: 'traveller', clock: 'modern', titre: 'Traveller' }] },
    { famille: 'mecanique-moderne', nom: 'Mécanique moderne', themes: [{ jeu: 'coc', clock: 'modern', titre: 'L’Appel de Cthulhu' }, { jeu: 'vampire', clock: 'modern', titre: 'Vampire' }] },
    { famille: 'gousset', nom: 'Montre de gousset', themes: [{ jeu: 'crime', clock: 'modern', titre: 'Crimes' }, { jeu: 'cthulhu hack', clock: 'modern', titre: 'Cthulhu Hack' }] },
    { famille: 'solaire', nom: 'Cadran solaire', themes: [{ jeu: 'runequest', clock: 'modern', titre: 'RuneQuest' }, { jeu: 'barbarian', clock: 'modern', titre: 'Barbarians of Lemuria' }] },
    { famille: 'sablier', nom: 'Sablier', themes: [{ jeu: 'dune', clock: 'modern', titre: 'Dune' }, { jeu: 'symbaroum', clock: 'modern', titre: 'Symbaroum' }] },
    { famille: 'astrolabe', nom: 'Astrolabe et roue des heures', themes: [{ jeu: 'reves de dragons', clock: 'modern', titre: 'Rêve de Dragon' }, { jeu: 'nephilim', clock: 'modern', titre: 'Nephilim' }] },
    { famille: null, nom: 'Neutre (thèmes de GM-OS)', themes: [{ jeu: null, clock: 'modern', titre: 'moderne' }, { jeu: null, clock: 'cyberpunk', titre: 'cyberpunk' }] },
];

/** Trois jauges vues par les joueurs : l'anneau d'hier et les deux formes de T7, dont une en urgence. */
const JAUGES = [
    { id: 'alerte', name: 'Alerte', totalSegments: 8, filledSegments: 3, vueParLesJoueurs: true, forme: 'anneau' },
    { id: 'eau', name: 'Réserve', totalSegments: 6, filledSegments: 1, vueParLesJoueurs: true, forme: 'reservoir', sens: 'epuisement' },
    { id: 'rituel', name: 'Le rituel', totalSegments: 8, filledSegments: 5, vueParLesJoueurs: true, forme: 'secteurs' },
];
const ETAT = {
    horlogeVueParLesJoueurs: true, minuteurVuParLesJoueurs: true, mode: 'static', timestamp: Date.parse('2026-10-03T19:42:17Z'),
    tensions: JAUGES, timerLabel: 'Autodestruction', timerDuration: 600, timerRemaining: 342, timerIsRunning: false,
    instruments: { horloge: null, minuteur: null }, disqueDesAspects: 'heure',
};

/** Les variables d'interface d'un jeu, avec leurs composantes RVB pour les `rgba(var(--…-rgb))`. */
function variablesDuJeu(jeu: string | null): Record<string, string> {
    if (!jeu) return {};
    const css = fs.readFileSync(path.join(SYSTEMES, jeu, 'theme', 'theme.css'), 'utf8');
    const vars = pontVersLInterface(extraireJetons(css).jetons);
    for (const [nom, valeur] of Object.entries({ ...vars })) {
        const hex = /^#([0-9a-f]{6})$/i.exec(valeur.trim());
        if (hex) vars[`${nom}-rgb`] = [0, 2, 4].map(i => parseInt(hex[1].slice(i, i + 2), 16)).join(', ');
    }
    return vars;
}

/** Pose les variables du jeu sur la racine, en gardant de quoi revenir au thème d'origine. */
async function peindre(page: Page, vars: Record<string, string>) {
    await page.evaluate(nouvelles => {
        const racine = document.documentElement;
        const w = window as unknown as { __origine?: Record<string, string> };
        w.__origine ??= {};
        for (const [nom, valeur] of Object.entries(w.__origine)) {
            if (valeur) racine.style.setProperty(nom, valeur); else racine.style.removeProperty(nom);
        }
        for (const [nom, valeur] of Object.entries(nouvelles)) {
            if (!(nom in w.__origine)) w.__origine[nom] = racine.style.getPropertyValue(nom);
            racine.style.setProperty(nom, valeur);
        }
    }, vars);
}

let gmos: GmOsLance;
test.use({ channel: 'msedge', locale: 'fr-FR', timezoneId: 'Europe/Brussels', serviceWorkers: 'block' });
test.setTimeout(600_000);

test.beforeAll(async () => {
    fs.mkdirSync(SORTIE, { recursive: true });
    gmos = await lancerGmOs({ semence: SEMENCE });
    await attendreLHydratation(gmos);
    const cadre = await gmos.application.browserWindow(gmos.fenetre);
    await cadre.evaluate(w => w.webContents.setAudioMuted(true));
});
test.afterAll(async () => { await gmos?.fermer(); });

async function poser(page: Page, etat: Record<string, unknown>) {
    await page.evaluate(e => (window as unknown as Partial<Magasins>).useClockStore?.setState(e), etat);
}

test('les planches des huit familles — complète, compacte, projection, deux thèmes', async ({ page }) => {
    // La tablette et le Hub attendent une séance en cours.
    await gmos.fenetre.evaluate(semence => {
        const os = semence.modules.sessionOS;
        (window as unknown as Magasins).useSessionOSStore.setState({ ...os,
            sessions: os.sessions.map((s: { id: string }) => ({ ...s, status: s.id === 'demo-seance-2' ? 'active' : 'done' })) });
    }, DEMO);
    await poser(gmos.fenetre, { ...ETAT, theme: 'modern', familleDeLaCampagne: null });
    await ouvrirLeModule(gmos, 'Horloge & Temps');
    await expect(gmos.fenetre.locator('[data-instruments]')).toBeVisible({ timeout: 20_000 });

    // Une seule tablette, en portrait : un joueur déjà pris refuse une seconde tablette.
    await page.setViewportSize({ width: 820, height: 1180 });
    await presenterLaTablette(page, 'clock-os-planches');
    await page.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
    await page.getByRole('button', { name: /Nel Varga/ }).click();
    await expect(page.getByText('Synchronisation', { exact: true })).toHaveCount(0, { timeout: 20_000 });
    const tablette = page.getByLabel('Horloges publiques');
    await expect(tablette).toBeVisible({ timeout: 20_000 });

    const hub = await page.context().newPage();
    await hub.setViewportSize({ width: 1920, height: 1080 });
    await hub.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=hub&sync=${gmos.ports.sync}`);
    await hub.waitForTimeout(4_000);

    const planche = await page.context().newPage();
    for (const { famille, nom, themes } of PLANCHES) {
        const lignes: { titre: string; images: string[] }[] = [];
        for (const theme of themes) {
            const etat = { ...ETAT, theme: theme.clock, familleDeLaCampagne: famille };
            const vars = variablesDuJeu(theme.jeu);
            await poser(gmos.fenetre, etat);
            /* Le Hub d'une instance d'essai ne reçoit pas l'état du meneur (`viderLePlayerHub.spec.ts`) : on le lui pose. */
            await poser(hub, etat);
            for (const p of [gmos.fenetre, page, hub]) await peindre(p, vars);
            // T9 : la tablette résout la même famille que le meneur, à partir du transport.
            const attendu = famille ?? 'neutre';
            if (attendu !== 'neutre') {
                await expect(tablette.locator('[data-ajuste]').first()).toBeVisible({ timeout: 10_000 });
            }
            await page.waitForTimeout(900);
            for (const p of [gmos.fenetre, page, hub]) await p.evaluate(() => document.fonts.ready);
            const prise = async (p: Page, cible: string) => (await p.locator(cible).first()
                .screenshot({ animations: 'disabled', scale: 'css' })).toString('base64');
            lignes.push({
                titre: `${nom} — thème ${theme.titre}`,
                images: [
                    await prise(gmos.fenetre, '[data-instruments]'),
                    await prise(page, '[aria-label="Horloges publiques"]'),
                    // Le contenu réduit, pas le cadre de 460 px qui l'entoure.
                    await prise(hub, '[data-horloges-du-hub] > div'),
                ],
            });
        }
        // La planche : deux rangées (les thèmes), trois colonnes (les présentations).
        await planche.setViewportSize({ width: 1800, height: 900 });
        await planche.setContent(`<!doctype html><html><body style="margin:0;background:#1b1b1f;color:#eee;font:15px system-ui">
            <div style="padding:16px 20px;font-size:22px;font-weight:700">${nom} — § 331, T10</div>
            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding:0 20px 20px">
              ${['Complète — Clock-OS', 'Compacte — tablette portrait', 'Projection — Player Hub'].map(t => `<div style="font-weight:600;opacity:.7">${t}</div>`).join('')}
              ${lignes.map(l => `<div style="grid-column:1/-1;font-weight:700;margin-top:8px">${l.titre}</div>`
                + l.images.map(i => `<div style="background:#000;display:flex;align-items:center;justify-content:center;padding:6px"><img style="max-width:100%;max-height:420px" src="data:image/png;base64,${i}"></div>`).join('')).join('')}
            </div></body></html>`);
        await planche.screenshot({ path: path.join(SORTIE, `planche-${famille ?? 'neutre'}.png`), fullPage: true });
    }
    /*
      C10 : à 360 px, la famille la plus large (la roue de l'astrolabe et ses
      chiffres) tient dans sa colonne — rien ne déborde sur le côté.
    */
    await poser(gmos.fenetre, { ...ETAT, theme: 'modern', familleDeLaCampagne: 'astrolabe' });
    await peindre(page, variablesDuJeu('reves de dragons'));
    await page.setViewportSize({ width: 360, height: 740 });
    await expect(tablette.locator('[data-secteur-allume]')).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(900);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await tablette.screenshot({ path: path.join(SORTIE, 'tablette-360-astrolabe.png'), animations: 'disabled', scale: 'css' });

    // Revenir au thème d'origine et à l'automatique.
    for (const p of [gmos.fenetre, page]) await peindre(p, {});
    await poser(gmos.fenetre, { familleDeLaCampagne: null });
});
