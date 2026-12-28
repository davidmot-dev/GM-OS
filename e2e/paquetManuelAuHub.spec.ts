import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useImageStore } from '../src/modules/image/useImageStore';
import { lancerGmOs, attendreLHydratation, type GmOsLance } from './lancerGmOs';

/**
 * **La carte d'un paquet créé à la main arrive au Player Hub** — registre § 1 bis, 28/12/2026.
 * Son image est livrée avec GM-OS, dans `public/` : le serveur la cherchait à la racine.
 */
const SEMENCE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'donnees/campagne-de-demo.json');
type Magasins = { useSessionOSStore: typeof useSessionOSStore; useImageStore: typeof useImageStore };
const CAPTURE = process.env.GMOS_CAPTURE_MANUEL;

let gmos: GmOsLance;
test.afterAll(async () => { await gmos?.fermer(); });

test('une carte d’un paquet manuel se peint au Player Hub, à l’endroit puis inversée', async () => {
    test.setTimeout(150_000);
    gmos = await lancerGmOs({ semence: SEMENCE });
    await attendreLHydratation(gmos);
    const page = gmos.fenetre;
    await expect.poll(() => page.evaluate(() => (window as unknown as Magasins).useSessionOSStore.getState().activeCampaignId), { timeout: 20_000 }).toBe('temoin-campagne');
    const id = await page.evaluate(() => {
        const magasin = (window as unknown as Magasins).useSessionOSStore;
        magasin.getState().addDeck({
            name: 'Grand Jeu', systemId: 'generic', folderPath: 'assets/decks/malefice/grand-jeu-de-la-connaissance', cardCount: 21,
            format: 'tarot', orientation: 'portrait', useDiscard: true, extension: '.jpg', filenamePattern: '{n}', sensCompte: true,
        });
        const paquet = magasin.getState().decks.find(d => d.name === 'Grand Jeu')!;
        magasin.getState().selectDeck(paquet.id);
        magasin.setState({ sessions: magasin.getState().sessions.map(x => x.id === 'demo-seance-2' ? { ...x, status: 'active' as const } : x) });
        return paquet.id;
    });
    await page.getByRole('button', { name: /^Deck-OS$/ }).first().click();

    const arrivee = gmos.application.waitForEvent('window');
    await page.evaluate(() => window.appBridge!.session.launchHubWindow());
    const hub = await arrivee;
    await hub.waitForFunction(() => Boolean((window as unknown as Partial<Magasins>).useSessionOSStore?.getState().activeCampaignId));
    await hub.waitForTimeout(1_000);
    await page.evaluate(() => (window as unknown as Magasins).useImageStore.getState().setProjectionTarget('hub'));
    await page.getByRole('button', { name: /^Projeter sur/ }).first().click();
    await page.getByRole('button', { name: /^Piocher$/ }).first().click();
    const tiree = await page.evaluate(d => (window as unknown as Magasins).useSessionOSStore.getState().deckStates[d].currentCardIndex!, id);

    // Le Hub peint la projection en fond (`FondProjete`) : on recharge l'adresse qu'il affiche.
    const fond = hub.locator(`[style*="grand-jeu-de-la-connaissance"][style*="${tiree}.jpg"]`).last();
    await expect(fond).toBeVisible();
    const largeur = () => fond.evaluate(async e => {
        const image = new Image();
        image.src = /url\(["']?(.+?)["']?\)/.exec(getComputedStyle(e).backgroundImage)![1];
        await image.decode();
        return image.naturalWidth;
    });
    expect(await largeur()).toBeGreaterThan(100);

    const sens = () => fond.evaluate(e => getComputedStyle(e).transform);
    const avant = await sens();
    await page.getByRole('button', { name: 'Inverser', exact: true }).click();
    await expect.poll(sens).not.toBe(avant);
    expect(await largeur()).toBeGreaterThan(100);
    if (CAPTURE) { await hub.waitForTimeout(2_000); await hub.screenshot({ path: CAPTURE }); }
});
