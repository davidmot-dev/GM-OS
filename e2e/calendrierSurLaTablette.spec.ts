import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, type GmOsLance } from './lancerGmOs';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useClockStore } from '../src/store/useClockStore';

/**
 * **Le calendrier du jeu sur la tablette — de bout en bout** — T7 du chantier
 * (`documentation/Planning/2026-12-13-calendrier-du-jeu-sur-la-tablette.md`, registre § 351),
 * C1, C4 et C5.
 *
 * Le meneur choisit le calendrier de Rêve de Dragon ; une vraie page de tablette, connectée au
 * serveur de synchronisation, sans rien d'injecté côté joueur, montre la même date, les chiffres
 * de l'heure draconique et la roue nommée de l'astrolabe. Elle suit une date avancée, un autre
 * calendrier, et ne montre plus rien quand l'horloge est cachée. La tablette n'a **aucun**
 * calendrier : ce qu'elle montre vient de la date reçue.
 *
 *   npm run build
 *   npx playwright test e2e/calendrierSurLaTablette.spec.ts
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const DEMO = path.join(ICI, 'donnees', 'campagne-de-demo.json');
const CAPTURE = path.join(ICI, '..', 'test-results', 'calendrier-sur-la-tablette-360.png');

type Fenetre = { useSessionOSStore: typeof useSessionOSStore; useClockStore: typeof useClockStore };

test.use({ channel: 'msedge', viewport: { width: 820, height: 1180 }, locale: 'fr-FR', serviceWorkers: 'block' });

/** Ce que la tablette tient du calendrier : rien du calendrier lui-même, la date reçue seulement. */
const calendrierDeLaTablette = (page: Page) => page.evaluate(() => {
    const s = (window as unknown as Partial<Fenetre>).useClockStore?.getState();
    const lecture = s?.dateDuCalendrier;
    return { calendriers: Object.keys(s?.calendars ?? {}), ligne: lecture === null ? null : lecture?.ligne };
});

test('la tablette montre la date du calendrier du meneur, la suit et se tait quand l’horloge est cachée', async ({ context }) => {
    test.setTimeout(120_000);
    const gmos: GmOsLance = await lancerGmOs({ semence: DEMO });
    const tablette = await context.newPage();
    try {
        await attendreLHydratation(gmos);
        await expect(gmos.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 20_000 });

        // Le meneur : une séance en cours, le calendrier de Rêve de Dragon, l'astrolabe, l'horloge montrée.
        await gmos.fenetre.evaluate(async () => {
            const w = window as unknown as Fenetre;
            const s = w.useSessionOSStore.getState();
            w.useSessionOSStore.setState({ sessions: s.sessions.map(seance => ({ ...seance, status: seance.id === 'demo-seance-2' ? 'active' : 'done' })) });
            const c = w.useClockStore.getState();
            c.setMode('fantasy'); c.setTheme('oldstyle');
            await c.fetchCalendars();
            await c.selectCalendar('reve-de-dragon');
            c.setFantasyDate({ year: 1, monthIndex: 0, day: 14, hour: 2, minute: 45, second: 0 });
            w.useClockStore.setState({ horlogeVueParLesJoueurs: true, instruments: { horloge: 'astrolabe', minuteur: null } });
        });

        await tablette.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
        await tablette.getByRole('button', { name: /Nel Varga/ }).click({ timeout: 20_000 });
        /* L'écran « Synchronisation » de la connexion recouvre le Direct : on regarde après lui. */
        await expect(tablette.getByText('Synchronisation', { exact: true })).toHaveCount(0, { timeout: 20_000 });
        const horloges = tablette.getByLabel('Horloges publiques');

        // ── C1 : la ligne de date du meneur, les chiffres de l'heure nommée, la roue nommée.
        await expect(horloges.getByText('14 Vaisseau 1 — Pleine lune · Le Faucon', { exact: true })).toBeVisible({ timeout: 15_000 });
        await expect(horloges.getByText('03:45', { exact: true })).toBeVisible();
        const symboles = horloges.locator('[data-symbole]');
        await expect(symboles).toHaveCount(13);
        await expect(symboles.nth(12)).toHaveAttribute('data-symbole', 'Le Faucon');
        expect((await calendrierDeLaTablette(tablette)).calendriers).toEqual([]);

        // Le cadran compact d'un petit téléphone : rien ne déborde.
        await tablette.setViewportSize({ width: 360, height: 800 });
        await expect(horloges.getByText('14 Vaisseau 1 — Pleine lune · Le Faucon', { exact: true })).toBeVisible();
        expect(await tablette.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
        await tablette.screenshot({ path: CAPTURE, animations: 'disabled', scale: 'css' });
        await tablette.setViewportSize({ width: 820, height: 1180 });

        // ── C4 : le meneur avance de cinq heures ; la tablette suit sans être rechargée.
        await gmos.fenetre.evaluate(() => (window as unknown as Fenetre).useClockStore.getState()
            .setFantasyDate({ year: 1, monthIndex: 0, day: 14, hour: 7, minute: 10, second: 0 }));
        await expect(horloges.getByText('14 Vaisseau 1 — Pleine lune · Le Serpent', { exact: true })).toBeVisible({ timeout: 15_000 });
        await expect(horloges.getByText('08:10', { exact: true })).toBeVisible();

        // ── C4 : un autre calendrier ; la tablette prend ses mois, et sa roue perd les heures nommées.
        const moisDuMeneur = await gmos.fenetre.evaluate(async () => {
            const c = (window as unknown as Fenetre).useClockStore.getState();
            await c.selectCalendar('harptos');
            const etat = (window as unknown as Fenetre).useClockStore.getState();
            const mois = etat.calendars.harptos.months[etat.getFantasyDate()!.monthIndex];
            return mois.displayName || mois.name;
        });
        /* « Hammer (Kezef) » : le nom du mois porte des parenthèses, on le cherche tel quel. */
        const mois = new RegExp(moisDuMeneur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        await expect(horloges.getByText(mois).first()).toBeVisible({ timeout: 15_000 });
        await expect(horloges.getByText(/Vaisseau/)).toHaveCount(0);
        await expect(horloges.locator('[data-symbole]')).toHaveCount(0);

        // ── C5 : l'horloge cachée ; aucune date du monde n'arrive.
        await gmos.fenetre.evaluate(() => (window as unknown as Fenetre).useClockStore.setState({ horlogeVueParLesJoueurs: false }));
        await expect.poll(async () => (await calendrierDeLaTablette(tablette)).ligne, { timeout: 15_000 }).toBeNull();
        await expect(tablette.getByText(mois)).toHaveCount(0);
    } finally {
        await tablette.close();
        await gmos.fermer();
    }
});
