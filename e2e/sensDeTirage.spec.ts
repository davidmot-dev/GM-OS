import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, type Locator } from '@playwright/test';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useImageStore } from '../src/modules/image/useImageStore';
import { lancerGmOs, attendreLHydratation, presenterLaTablette, retenirLaTablette, type GmOsLance } from './lancerGmOs';

/**
 * **Une carte inversée, du poste du meneur aux joueurs** — David, 28/12/2026.
 * La carte dessinée a le haut rouge et le bas bleu : une capture dit son vrai sens.
 */
const SEMENCE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'donnees/campagne-de-demo.json');
const NEL = 'temoin-pj-1';
type Magasins = { useSessionOSStore: typeof useSessionOSStore; useImageStore: typeof useImageStore };
const CAPTURES = process.env.GMOS_CAPTURES_SENS;

test.use({ channel: 'msedge', serviceWorkers: 'block' });
let gmos: GmOsLance;
test.afterAll(async () => { await gmos?.fermer(); });

const RETOURNEE = 'matrix(-1, 0, 0, -1, 0, 0)';
const sens = (l: Locator) => l.evaluate(e => getComputedStyle(e).transform);
const chargee = (l: Locator) => l.evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth));

test('la carte inversée l’est au poste, sur la tablette, au Hub, au projecteur et après un redémarrage', async ({ browser }) => {
    test.setTimeout(240_000);
    gmos = await lancerGmOs({ semence: SEMENCE });
    await attendreLHydratation(gmos);
    const page = () => gmos.fenetre;
    await expect.poll(() => page().evaluate(() => (window as unknown as Magasins).useSessionOSStore.getState().activeCampaignId), { timeout: 20_000 }).toBe('temoin-campagne');
    const id = await page().evaluate(async () => {
        const pont = window.appBridge!.paquets!;
        const toile = Object.assign(document.createElement('canvas'), { width: 220, height: 380 });
        const encre = toile.getContext('2d')!;
        encre.fillStyle = '#d02020'; encre.fillRect(0, 0, 220, 190);
        encre.fillStyle = '#2040d0'; encre.fillRect(0, 190, 220, 190);
        encre.fillStyle = 'white'; encre.font = '28px sans-serif'; encre.fillText('LE PENDU', 40, 60);
        const blob = await new Promise<Blob>(r => toile.toBlob(b => r(b!), 'image/webp'));
        const octets = new Uint8Array(await blob.arrayBuffer());
        const dossierId = await pont.ouvrir();
        for (const nom of ['back.webp', 'card_1.webp', 'card_2.webp']) await pont.ecrireImage(dossierId, nom, octets);
        await pont.clore([{ dossierId, textes: ['', ''] }]);
        const magasin = (window as unknown as Magasins).useSessionOSStore;
        magasin.getState().addDeck({
            name: 'Tarot', systemId: 'generic', folderPath: `paquets-importes/${dossierId}`, cardCount: 2, format: 'tarot',
            orientation: 'portrait', useDiscard: true, extension: '.webp', filenamePattern: 'card_{n}', ouvertAuxJoueurs: true,
            sensCompte: true, importe: { dossierId, le: 0 },
        });
        const paquet = magasin.getState().decks.find(d => d.name === 'Tarot')!;
        magasin.getState().selectDeck(paquet.id);
        magasin.setState({ sessions: magasin.getState().sessions.map(x => x.id === 'demo-seance-2' ? { ...x, status: 'active' as const } : x) });
        return paquet.id;
    });
    const etat = () => page().evaluate(d => (window as unknown as Magasins).useSessionOSStore.getState().deckStates[d], id);

    // La tablette : le joueur pioche, la carte sort inversée.
    const contexte = await browser.newContext({ viewport: { width: 820, height: 1180 }, locale: 'fr-FR', serviceWorkers: 'block' });
    await presenterLaTablette(contexte, 'sens-nel');
    const nel = await contexte.newPage();
    await nel.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
    await nel.getByRole('button', { name: /Nel Varga/ }).click();
    await expect(nel.getByText('Connecté', { exact: true })).toBeVisible();
    await retenirLaTablette(nel, 'sens-nel');
    await nel.getByRole('navigation').getByTitle('Cartes', { exact: true }).click();
    // Le hasard n'est truqué que le temps du geste : le reste de l'application s'en sert aussi.
    await page().evaluate(([d, pj]) => {
        const vrai = Math.random;
        Math.random = () => 0.1;
        (window as unknown as Magasins).useSessionOSStore.getState().piocherUneCarte(d, pj);
        Math.random = vrai;
    }, [id, NEL]);
    const main = nel.locator(`[data-main-du-paquet="${id}"]`);
    await expect(main.getByText('Inversée', { exact: true })).toBeVisible();
    expect(await chargee(main.locator('img'))).toBe(220);
    expect(await sens(main.locator('img'))).toBe(RETOURNEE);
    if (CAPTURES) await nel.screenshot({ path: `${CAPTURES}/tablette.png` });

    // Au poste, puis au Player Hub.
    await page().getByRole('button', { name: /^Deck-OS$/ }).first().click();
    const arrivee = gmos.application.waitForEvent('window');
    await page().evaluate(() => window.appBridge!.session.launchHubWindow());
    const hub = await arrivee;
    await hub.waitForFunction(() => Boolean((window as unknown as Partial<Magasins>).useSessionOSStore?.getState().activeCampaignId));
    await hub.waitForTimeout(1_000);
    await page().evaluate(() => (window as unknown as Magasins).useImageStore.getState().setProjectionTarget('hub'));
    await page().getByRole('button', { name: /^Projeter sur/ }).first().click();
    await page().getByRole('button', { name: /^Piocher$/ }).first().evaluate((bouton: HTMLButtonElement) => {
        const vrai = Math.random;
        Math.random = () => 0.1;
        bouton.click();
        Math.random = vrai;
    });
    const tiree = (await etat()).currentCardIndex!;
    const auPoste = page().locator(`button img[src*="card_${tiree}.webp"]`).first();
    await expect(page().getByRole('button', { name: 'Inverser', exact: true })).toBeVisible();
    expect(await chargee(auPoste)).toBe(220);
    expect(await sens(auPoste)).toBe(RETOURNEE);
    if (CAPTURES) { await page().waitForTimeout(900); await page().screenshot({ path: `${CAPTURES}/poste.png` }); }
    const fond = hub.locator(`[style*="card_${tiree}.webp"]`).last();
    await expect(fond).toBeVisible();
    expect(await sens(fond)).toBe(RETOURNEE);
    if (CAPTURES) { await hub.waitForTimeout(2_000); await hub.screenshot({ path: `${CAPTURES}/hub.png` }); }

    // Le meneur corrige : le Hub suit, sans laisser l'ancienne image dessus.
    await page().getByRole('button', { name: 'Inverser', exact: true }).click();
    await expect.poll(async () => sens(hub.locator(`[style*="card_${tiree}.webp"]`).last())).toBe('none');
    expect(await sens(auPoste)).toBe('none');

    // Le projecteur.
    await page().evaluate(async () => (window as unknown as Magasins).useImageStore.getState()
        .setProjectionTarget(String((await window.appBridge!.image.getDisplays())[0].id)));
    const ouverture = gmos.application.waitForEvent('window');
    await page().getByRole('button', { name: 'Inverser', exact: true }).click();
    const projecteur = await ouverture;
    const nette = projecteur.getByAltText('GM-OS Projector');
    await expect(nette).toBeVisible({ timeout: 20_000 });
    expect(await chargee(nette)).toBe(220);
    expect(await sens(nette)).toBe(RETOURNEE);
    if (CAPTURES) { await projecteur.waitForTimeout(1_200); await projecteur.screenshot({ path: `${CAPTURES}/projecteur.png` }); }

    // Le redémarrage garde le sens.
    const avant = await etat();
    expect([...avant.inversees!].sort()).toEqual([1, 2]);
    await contexte.close();
    await page().waitForTimeout(2_000);
    await gmos.quitter();
    gmos = await lancerGmOs({ profil: gmos.profil });
    await attendreLHydratation(gmos);
    expect(await etat()).toEqual(avant);
});
