import { test, expect, type Page, type CDPSession } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, presenterLaTablette, type GmOsLance } from './lancerGmOs';

/**
 * **Mesurer les instruments de Clock-OS** — chantier § 331, T13 (C11, C13, C14),
 * 08/12/2026 (David : « ok commit, pousse et commence T13 et T14 »).
 *
 * Trois mesures, sur une instance jetable, avec le meneur (Electron), une
 * tablette en portrait et le Player Hub (Edge) :
 *
 * - **C13, hors ligne** : toute requête qui quitte la machine est refusée
 *   *avant* que la tablette et le Hub ne se chargent ; on relève celles qui
 *   l'ont tenté, et chaque famille doit se dessiner quand même, sans déborder,
 *   sur les polices de repli (GM-OS charge ses polices chez Google).
 * - **C11, mouvement réduit** : avec `prefers-reduced-motion: reduce`, on relève
 *   les animations **sans fin** encore en marche dans les instruments et les
 *   jauges — minuteur en marche, jauges en urgence et au bout.
 * - **C14, endurance** : douze jauges publiques et un minuteur en marche
 *   pendant `GMOS_DUREE_ENDURANCE_MIN` minutes (10 par défaut) ; chaque minute,
 *   un démontage et un remontage sur chaque écran, puis le tas après
 *   ramasse-miettes, le nombre de nœuds, les animations, les minuteries
 *   actives et les images par seconde. Rien ne doit croître sans fin.
 *
 * ⚠️ La fluidité sur une vraie tablette (Fire HD 8, cible 30 images/s) ne se
 * déduit pas d'ici : c'est l'essai de David.
 *
 * Sortie : `GMOS_SORTIE_MESURES_CLOCK`, sinon un dossier temporaire.
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SORTIE = process.env.GMOS_SORTIE_MESURES_CLOCK
    ? path.resolve(process.env.GMOS_SORTIE_MESURES_CLOCK)
    : path.join(os.tmpdir(), 'gmos-clock-os-mesures');
const SEMENCE = path.join(ICI, 'donnees/campagne-de-demo.json');
const DEMO = JSON.parse(fs.readFileSync(SEMENCE, 'utf8'));
const MINUTES = Math.max(1, Number(process.env.GMOS_DUREE_ENDURANCE_MIN ?? 10));

const FAMILLES = ['terminal', 'console', 'mecanique-moderne', 'gousset', 'solaire', 'sablier', 'astrolabe', null] as const;
const FORMES = ['anneau', 'barre', 'points', 'aiguille', 'reservoir', 'secteurs'] as const;

/** Douze jauges vues par les joueurs : chaque forme deux fois, du calme au bout, dans les deux sens. */
const DOUZE_JAUGES = Array.from({ length: 12 }, (_, i) => {
    const total = [4, 6, 8, 12][i % 4];
    const epuisement = i % 3 === 0;
    const plein = [Math.floor(total / 4), Math.floor(total / 2), total - 1, total][i % 4];
    return {
        id: `j${i}`, name: `Jauge ${i + 1}`, totalSegments: total,
        filledSegments: epuisement ? total - plein : plein,
        sens: epuisement ? 'epuisement' : 'remplissage',
        forme: FORMES[i % FORMES.length], vueParLesJoueurs: true,
    };
});

const ETAT = {
    horlogeVueParLesJoueurs: true, minuteurVuParLesJoueurs: true, mode: 'static',
    timestamp: Date.parse('2026-10-03T19:42:17Z'), theme: 'modern',
    tensions: DOUZE_JAUGES, timerLabel: 'Autodestruction', timerDuration: 3_600,
    timerRemaining: 3_600, timerIsRunning: true, disqueDesAspects: 'heure',
};

type Magasins = {
    useClockStore: { setState: (etat: Record<string, unknown>) => void };
    useSessionOSStore: { setState: (etat: Record<string, unknown>) => void };
};

const poser = (page: Page, etat: Record<string, unknown>) =>
    page.evaluate(e => (window as unknown as Partial<Magasins>).useClockStore?.setState(e), etat);

/**
 * Compte les minuteries et les boucles d'images **posées depuis l'appel**, et
 * celles encore actives. Sur la tablette et le Hub, posé avant le chargement ;
 * chez le meneur, déjà chargé, seulement à partir de la mesure.
 */
function compteurDeBoucles() {
    const w = window as unknown as { __boucles?: { actives: Set<number>; posees: number; images: number } };
    if (w.__boucles) return;
    const etat = { actives: new Set<number>(), posees: 0, images: 0 };
    w.__boucles = etat;
    const si = window.setInterval.bind(window);
    const ci = window.clearInterval.bind(window);
    const raf = window.requestAnimationFrame.bind(window);
    window.setInterval = ((f: TimerHandler, ms?: number, ...a: unknown[]) => {
        const id = si(f, ms, ...a);
        etat.actives.add(id); etat.posees++;
        return id;
    }) as typeof window.setInterval;
    window.clearInterval = ((id?: number) => { if (id !== undefined) etat.actives.delete(id); ci(id); }) as typeof window.clearInterval;
    window.requestAnimationFrame = (f => { etat.images++; return raf(f); }) as typeof window.requestAnimationFrame;
}

/** Les animations sans fin qui tournent encore, avec de quoi retrouver leur élément. */
function animationsSansFin(selecteur: string) {
    const zones = [...document.querySelectorAll(selecteur)];
    return document.getAnimations()
        .filter(a => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity)
        .map(a => {
            const cible = (a.effect as KeyframeEffect | null)?.target as Element | null;
            return { cible, nom: (a as CSSAnimation).animationName ?? a.constructor.name };
        })
        .filter(({ cible }) => cible && zones.some(z => z.contains(cible)))
        .map(({ cible, nom }) => {
            const famille = cible!.closest('[data-famille-dessinee],[data-famille]')?.getAttribute('data-famille-dessinee')
                ?? cible!.closest('[data-forme]')?.getAttribute('data-forme') ?? '';
            const classe = (cible!.getAttribute('class') ?? '').split(/\s+/).filter(c => /animate|motion/.test(c)).join(' ');
            return `${nom} <${cible!.tagName.toLowerCase()}${famille ? ` ${famille}` : ''}> ${classe}`.trim();
        });
}

/** Ce que pèse un écran, à un instant. */
async function releve(page: Page, cdp: CDPSession | null) {
    if (cdp) await cdp.send('HeapProfiler.collectGarbage').catch(() => undefined);
    await page.bringToFront().catch(() => undefined);
    return page.evaluate(async () => {
        const memoire = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
        const b = (window as unknown as { __boucles?: { actives: Set<number>; posees: number; images: number } }).__boucles;
        // Les images par seconde, sur deux secondes, page au premier plan.
        const fps = await new Promise<number>(r => {
            let n = 0; const t0 = performance.now();
            const f = () => { n++; if (performance.now() - t0 < 2_000) requestAnimationFrame(f); else r(Math.round(n / ((performance.now() - t0) / 1000))); };
            requestAnimationFrame(f);
        });
        return {
            tasMo: memoire ? Math.round(memoire.usedJSHeapSize / 1e5) / 10 : null,
            noeuds: document.getElementsByTagName('*').length,
            animations: document.getAnimations().length,
            minuteriesActives: b ? b.actives.size : null,
            minuteriesPosees: b ? b.posees : null,
            fps,
        };
    });
}

let gmos: GmOsLance;
test.use({ channel: 'msedge', locale: 'fr-FR', timezoneId: 'Europe/Brussels', serviceWorkers: 'block' });
test.setTimeout((MINUTES + 12) * 60_000);

test.beforeAll(async () => {
    fs.mkdirSync(SORTIE, { recursive: true });
    gmos = await lancerGmOs({ semence: SEMENCE });
    await attendreLHydratation(gmos);
    const cadre = await gmos.application.browserWindow(gmos.fenetre);
    await cadre.evaluate(w => w.webContents.setAudioMuted(true));
});
test.afterAll(async () => { await gmos?.fermer(); });

test('C13, C11, C14 — hors ligne, mouvement réduit, endurance', async ({ page }) => {
    const rapport: Record<string, unknown> = { date: new Date().toISOString(), minutes: MINUTES };
    const ecrire = () => fs.writeFileSync(path.join(SORTIE, 'mesures-clock-os.json'), JSON.stringify(rapport, null, 2));

    // ── C13 : rien ne sort de la machine. Posé avant le chargement de la tablette et du Hub.
    const sorties: string[] = [];
    const local = (u: string) => {
        const url = new URL(u);
        return ['data:', 'blob:', 'file:', 'devtools:', 'chrome-extension:'].includes(url.protocol)
            || ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
    };
    await page.context().route('**/*', route => {
        const u = route.request().url();
        if (local(u)) return route.continue();
        sorties.push(`tablette/Hub : ${u.slice(0, 120)}`);
        return route.abort('internetdisconnected');
    });
    // Le meneur est déjà chargé : on écoute ce qu'il tente encore pendant l'essai.
    gmos.fenetre.on('request', r => { if (!local(r.url())) sorties.push(`meneur : ${r.url().slice(0, 120)}`); });
    await page.context().addInitScript(compteurDeBoucles);

    await gmos.fenetre.evaluate(semence => {
        const os = semence.modules.sessionOS;
        (window as unknown as Magasins).useSessionOSStore.setState({ ...os,
            sessions: os.sessions.map((s: { id: string }) => ({ ...s, status: s.id === 'demo-seance-2' ? 'active' : 'done' })) });
    }, DEMO);
    await poser(gmos.fenetre, { ...ETAT, instruments: { horloge: null, minuteur: null }, familleDeLaCampagne: 'terminal' });
    await ouvrirLeModule(gmos, 'Horloge & Temps');
    await expect(gmos.fenetre.locator('[data-instruments]')).toBeVisible({ timeout: 20_000 });

    await page.setViewportSize({ width: 820, height: 1180 });
    await presenterLaTablette(page, 'clock-os-mesures');
    await page.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
    await page.getByRole('button', { name: /Nel Varga/ }).click();
    await expect(page.getByText('Synchronisation', { exact: true })).toHaveCount(0, { timeout: 20_000 });
    const tablette = page.getByLabel('Horloges publiques');
    await expect(tablette).toBeVisible({ timeout: 20_000 });

    const hub = await page.context().newPage();
    await hub.setViewportSize({ width: 1920, height: 1080 });
    await hub.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=hub&sync=${gmos.ports.sync}`);
    await hub.waitForTimeout(4_000);

    await test.step('C13 — chaque famille se dessine hors ligne, sans déborder', async () => {
        const familles: Record<string, unknown> = {};
        for (const famille of FAMILLES) {
            const etat = { ...ETAT, familleDeLaCampagne: famille, instruments: { horloge: null, minuteur: null } };
            await poser(gmos.fenetre, etat);
            await poser(hub, etat);
            if (famille) await expect(tablette.locator('[data-ajuste]').first()).toBeVisible({ timeout: 10_000 });
            await page.waitForTimeout(700);
            familles[famille ?? 'neutre'] = {
                tabletteDeborde: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
                jaugesSurLaTablette: await tablette.locator('svg[data-forme]').count(),
                instrumentChezLeMeneur: await gmos.fenetre.locator('[data-instruments]').evaluate(e => e.getBoundingClientRect().height > 0),
            };
        }
        // Les polices que la tablette n'a pas pu charger : elle retombe sur les siennes.
        const polices = await page.evaluate(() => [...document.fonts].map(f => `${f.family} ${f.status}`).filter(s => s.endsWith('error')));
        rapport.c13 = { sorties: [...new Set(sorties)], polices, familles };
        ecrire();
        for (const [nom, r] of Object.entries(familles)) {
            const m = r as { tabletteDeborde: boolean; jaugesSurLaTablette: number; instrumentChezLeMeneur: boolean };
            expect.soft(m.tabletteDeborde, `${nom} : la tablette déborde`).toBe(false);
            expect.soft(m.jaugesSurLaTablette, `${nom} : les douze jauges sur la tablette`).toBe(12);
            expect.soft(m.instrumentChezLeMeneur, `${nom} : l'instrument du meneur`).toBe(true);
        }
    });

    await test.step('C11 — mouvement réduit : les animations sans fin qui restent', async () => {
        const zones = '[data-instruments], [aria-label="Horloges publiques"], [data-horloges-du-hub], svg[data-forme]';
        const releves: Record<string, Record<string, string[]>> = {};
        for (const reduit of [false, true]) {
            for (const p of [gmos.fenetre, page, hub]) await p.emulateMedia({ reducedMotion: reduit ? 'reduce' : 'no-preference' });
            const parFamille: Record<string, string[]> = {};
            for (const famille of FAMILLES) {
                const etat = { ...ETAT, familleDeLaCampagne: famille, instruments: { horloge: null, minuteur: null }, timerRemaining: 3_000 };
                await poser(gmos.fenetre, etat);
                await poser(hub, etat);
                await page.waitForTimeout(800);
                const tout: string[] = [];
                for (const [nom, p] of [['meneur', gmos.fenetre], ['tablette', page], ['hub', hub]] as const) {
                    for (const a of await p.evaluate(animationsSansFin, zones)) tout.push(`${nom} : ${a}`);
                }
                parFamille[famille ?? 'neutre'] = [...new Set(tout)];
            }
            releves[reduit ? 'reduit' : 'normal'] = parFamille;
        }
        for (const p of [gmos.fenetre, page, hub]) await p.emulateMedia({ reducedMotion: 'no-preference' });
        rapport.c11 = releves;
        ecrire();
        /*
          Premier passage (08/12) : le chiffre d'une jauge au bout pulsait et
          les deux-points du neutre clignotaient encore. Depuis, toute
          animation sans fin de l'horloge et des jauges est `motion-safe:`.
        */
        const restantes = Object.values(releves.reduit).flat();
        test.info().annotations.push({ type: 'C11', description: `${restantes.length} animation(s) sans fin sous mouvement réduit` });
        expect.soft(restantes, 'animations sans fin sous mouvement réduit').toEqual([]);
    });

    await test.step(`C14 — douze jauges et un minuteur publics pendant ${MINUTES} minutes`, async () => {
        // L'instrument le plus lourd à l'horloge (la roue), un minuteur qui coule.
        const etat = { ...ETAT, familleDeLaCampagne: 'astrolabe', instruments: { horloge: 'astrolabe', minuteur: 'sablier' }, timerRemaining: 3_600, timerIsRunning: true };
        await poser(gmos.fenetre, etat);
        await poser(hub, etat);
        await gmos.fenetre.evaluate(compteurDeBoucles);
        const cdp = {
            meneur: await gmos.fenetre.context().newCDPSession(gmos.fenetre).catch(() => null),
            tablette: await page.context().newCDPSession(page).catch(() => null),
            hub: await page.context().newCDPSession(hub).catch(() => null),
        };
        const ecrans = { meneur: gmos.fenetre, tablette: page, hub } as const;
        const serie: Record<string, unknown>[] = [];
        const mesurer = async (minute: number) => {
            const ligne: Record<string, unknown> = { minute };
            for (const [nom, p] of Object.entries(ecrans)) ligne[nom] = await releve(p, cdp[nom as keyof typeof cdp]);
            serie.push(ligne);
            rapport.c14 = serie;
            ecrire();
        };
        await mesurer(0);
        for (let minute = 1; minute <= MINUTES; minute++) {
            // Démonter puis remonter, sur chaque écran.
            await ouvrirLeModule(gmos, 'Dice-OS');
            await ouvrirLeModule(gmos, 'Horloge & Temps');
            /*
              Chaque onglet porte ses propres horloges publiques (sous un autre
              parent) : passer de l'un à l'autre les démonte et les remonte.
            */
            for (const onglet of ['Cartes', 'Archives', 'Direct']) {
                await page.locator(`nav [title="${onglet}"]`).first().click({ timeout: 10_000 });
                await expect(tablette).toBeVisible({ timeout: 10_000 });
            }
            await poser(hub, { horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: false });
            await hub.waitForTimeout(500);
            await poser(hub, { horlogeVueParLesJoueurs: true, minuteurVuParLesJoueurs: true });
            await expect(tablette).toBeVisible({ timeout: 10_000 });
            await page.waitForTimeout(60_000 - 8_000);
            await mesurer(minute);
        }
        // Le minuteur a bien couru pendant tout l'essai.
        const restant = await gmos.fenetre.evaluate(() => (window as unknown as { useClockStore: { getState: () => { timerRemaining: number } } }).useClockStore.getState().timerRemaining);
        rapport.minuteurRestant = restant;
        ecrire();
        expect(restant).toBeLessThan(3_600 - MINUTES * 50);
        // Rien ne croît sans fin : mêmes animations et minuteries actives au début et à la fin.
        const debut = serie[0], fin = serie[serie.length - 1];
        for (const nom of Object.keys(ecrans)) {
            const d = debut[nom] as { animations: number; minuteriesActives: number | null; noeuds: number };
            const f = fin[nom] as { animations: number; minuteriesActives: number | null; noeuds: number };
            expect.soft(f.animations, `${nom} : animations`).toBeLessThanOrEqual(d.animations + 2);
            if (d.minuteriesActives !== null && f.minuteriesActives !== null) {
                expect.soft(f.minuteriesActives, `${nom} : minuteries actives`).toBeLessThanOrEqual(d.minuteriesActives + 2);
            }
            expect.soft(f.noeuds, `${nom} : nœuds du DOM`).toBeLessThanOrEqual(Math.round(d.noeuds * 1.1));
        }
    });
});
