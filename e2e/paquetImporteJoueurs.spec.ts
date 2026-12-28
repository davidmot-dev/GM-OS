import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useImageStore } from '../src/modules/image/useImageStore';
import { lancerGmOs, attendreLHydratation, presenterLaTablette, retenirLaTablette, type GmOsLance } from './lancerGmOs';

/**
 * **Un paquet importé, jusqu'aux joueurs** — registre § 381, T9 (C10, C11, C13).
 *
 * Deux vraies pages de tablette, le Player Hub, le projecteur, puis un redémarrage de
 * l'application sur le même profil. Chaque image a sa largeur (dos 50, carte n : 50 + n) :
 * c'est elle, et non l'adresse, qui prouve que la bonne carte s'est chargée.
 */
const SEMENCE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'donnees/campagne-de-demo.json');
const NEL = 'temoin-pj-1', IDRIS = 'temoin-pj-2', CARTES = 6;
type Magasins = { useSessionOSStore: typeof useSessionOSStore; useImageStore: typeof useImageStore };

test.use({ channel: 'msedge' });
test.describe.configure({ mode: 'serial', timeout: 90_000 });

let gmos: GmOsLance, dossierId: string, paquetId: string;
let nel: Page, idris: Page;
const contextes: BrowserContext[] = [];

const adresse = (fenetre: string) => `http://127.0.0.1:${gmos.ports.sync}/?window=${fenetre}&sync=${gmos.ports.sync}`;
const etat = () => gmos.fenetre.evaluate(id => (window as unknown as Magasins).useSessionOSStore.getState().deckStates[id], paquetId);
const mainDe = async (porteur: string) => ((await etat()).enMain ?? []).filter(c => c.porteur === porteur);
const cartesDe = (page: Page) => page.locator('[data-cartes-joueur]');
const sesImages = (page: Page) => cartesDe(page).locator(`[data-main-du-paquet="${paquetId}"] img`);

/** Les largeurs réelles des images : 0 pour une image introuvable. */
const largeurs = (images: ReturnType<Page['locator']>) => images.evaluateAll(
    liste => liste.map(i => (i as HTMLImageElement).naturalWidth).sort((a, b) => a - b));

async function ouvrirUneTablette(browser: import('@playwright/test').Browser, id: string, nom: RegExp) {
    const contexte = await browser.newContext({ viewport: { width: 820, height: 1180 }, locale: 'fr-FR', serviceWorkers: 'block' });
    contextes.push(contexte);
    await presenterLaTablette(contexte, id);
    const page = await contexte.newPage();
    await page.goto(adresse('tablet'));
    await page.getByRole('button', { name: nom }).click();
    await expect(page.getByText('Connecté', { exact: true })).toBeVisible();
    await retenirLaTablette(page, id);
    await page.getByRole('navigation').getByTitle('Cartes', { exact: true }).click();
    await expect(cartesDe(page)).toBeVisible();
    return page;
}

test.beforeAll(async ({ browser }) => {
    test.setTimeout(120_000);
    gmos = await lancerGmOs({ semence: SEMENCE });
    await attendreLHydratation(gmos);
    // La semence n'entre qu'après l'hydratation, et seulement si rien n'a changé.
    await expect.poll(() => gmos.fenetre.evaluate(() => (window as unknown as Magasins).useSessionOSStore.getState().activeCampaignId), { timeout: 20_000 }).toBe('temoin-campagne');
    ({ dossierId, paquetId } = await gmos.fenetre.evaluate(async cartes => {
        const pont = window.appBridge!.paquets!;
        const image = async (largeur: number) => {
            const toile = Object.assign(document.createElement('canvas'), { width: largeur, height: 70 });
            const encre = toile.getContext('2d')!;
            encre.fillStyle = `hsl(${(largeur - 50) * 55} 70% 45%)`; // visible sur un fond noir
            encre.fillRect(0, 0, largeur, 70);
            const blob = await new Promise<Blob>(rendre => toile.toBlob(b => rendre(b!), 'image/webp'));
            return new Uint8Array(await blob.arrayBuffer());
        };
        const id = await pont.ouvrir();
        await pont.ecrireImage(id, 'back.webp', await image(50));
        for (let n = 1; n <= cartes; n++) await pont.ecrireImage(id, `card_${n}.webp`, await image(50 + n));
        await pont.clore([{ dossierId: id, textes: Array.from({ length: cartes }, (_, i) => `Secret-7Q ${i + 1}`) }]);
        const magasin = (window as unknown as Magasins).useSessionOSStore;
        magasin.getState().addDeck({
            name: 'Trouvailles', systemId: 'generic', folderPath: `paquets-importes/${id}`, cardCount: cartes,
            format: 'poker', orientation: 'portrait', useDiscard: true, extension: '.webp', filenamePattern: 'card_{n}',
            importe: { dossierId: id, le: '2026-12-28T12:00:00.000Z' },
        });
        const paquet = magasin.getState().decks.find(d => d.name === 'Trouvailles')!;
        magasin.getState().selectDeck(paquet.id);
        // Une séance ouverte : sans elle, la tablette attend au seuil.
        magasin.setState({ sessions: magasin.getState().sessions.map(x => x.id === 'demo-seance-2' ? { ...x, status: 'active' as const } : x) });
        return { dossierId: id, paquetId: paquet.id };
    }, CARTES));
    nel = await ouvrirUneTablette(browser, 't9-nel', /Nel Varga/);
    idris = await ouvrirUneTablette(browser, 't9-idris', /Idris Koa/);
});

test.afterAll(async () => {
    for (const contexte of contextes) await contexte.close();
    await gmos?.fermer();
});

test('fermé, il n’est pas offert ; ouvert, le joueur y pioche et voit sa carte', async () => {
    const pioche = cartesDe(nel).getByRole('button').filter({ has: nel.locator(`img[src*="${dossierId}"]`) });
    // Témoin : l'autre paquet de la campagne, lui, est bien offert — la liste est arrivée.
    await expect(cartesDe(nel).getByTitle('Piocher', { exact: true })).toHaveCount(1);
    await expect(pioche).toHaveCount(0);

    // La tablette n'est pas seule à le dire : le meneur refuse la pioche d'un paquet fermé.
    await gmos.fenetre.evaluate(([deck, pj]) => (window as unknown as Magasins).useSessionOSStore.getState().piocherUneCarte(deck, pj), [paquetId, NEL]);
    expect((await etat()).remainingIndices).toHaveLength(CARTES);

    await gmos.fenetre.evaluate(id => (window as unknown as Magasins).useSessionOSStore.getState().updateDeck(id, { ouvertAuxJoueurs: true }), paquetId);
    await expect(pioche).toHaveCount(1);
    await expect.poll(() => largeurs(pioche.locator('img'))).toEqual([50]);

    await pioche.click();
    await expect.poll(async () => (await mainDe(NEL)).length).toBe(1);
    const [carte] = await mainDe(NEL);
    await expect.poll(() => largeurs(sesImages(nel))).toEqual([50 + carte.index]);

    await sesImages(nel).first().click();
    const enGrand = nel.getByRole('dialog');
    await expect.poll(() => largeurs(enGrand.locator('img'))).toEqual([50 + carte.index]);
    await nel.keyboard.press('Escape');
    if (process.env.GMOS_CAPTURE_TABLETTE) { await nel.waitForTimeout(800); await nel.screenshot({ path: process.env.GMOS_CAPTURE_TABLETTE }); }
    // Et le voisin ne voit rien de cette main.
    await expect(sesImages(idris)).toHaveCount(0);
});

test('une carte confiée par le meneur reste scellée jusqu’à ce qu’il la révèle', async () => {
    const page = gmos.fenetre;
    await page.getByRole('button', { name: /^Deck-OS$/ }).first().click();
    await page.getByRole('button', { name: /^Piocher$/ }).first().click();
    const tiree = await expect.poll(async () => (await etat()).currentCardIndex).not.toBeNull().then(async () => (await etat()).currentCardIndex!);
    await page.getByLabel('Garder', { exact: true }).selectOption(IDRIS);

    const scellee = cartesDe(idris).getByLabel('sous scellé — personne ne la connaît', { exact: true });
    await expect(scellee).toHaveCount(1);
    await expect(sesImages(idris)).toHaveCount(0);

    await page.getByRole('button', { name: 'Révéler', exact: true }).click();
    await expect(scellee).toHaveCount(0);
    await expect.poll(() => largeurs(sesImages(idris))).toEqual([50 + tiree]);
});

test('un joueur donne sa carte à un autre, qui l’accepte', async () => {
    const [donnee] = await mainDe(NEL);
    const donner = cartesDe(nel).getByLabel('Donner à', { exact: true }).first();
    await expect(donner.locator(`option[value="${IDRIS}"]`)).toHaveCount(1);
    await donner.selectOption(IDRIS);
    await cartesDe(idris).getByRole('button', { name: 'Accepter', exact: true }).click();
    await expect.poll(async () => (await mainDe(NEL)).length).toBe(0);
    await expect(sesImages(nel)).toHaveCount(0);
    const attendues = (await mainDe(IDRIS)).map(c => 50 + c.index).sort((a, b) => a - b);
    expect(attendues).toContain(50 + donnee.index);
    await expect.poll(() => largeurs(sesImages(idris))).toEqual(attendues);
});

test('en Réserve (paquet du Destin), la carte se voit chez le voisin', async () => {
    const [posee] = await mainDe(IDRIS);
    await gmos.fenetre.evaluate(([deck, index]) => {
        const s = (window as unknown as Magasins).useSessionOSStore.getState();
        s.updateDeck(deck as string, { role: 'destin' });
        s.poserEnReserve(deck as string, index as number);
    }, [paquetId, posee.index] as const);
    const chezNel = cartesDe(nel).locator(`img[src*="card_${posee.index}.webp"]`);
    await expect(chezNel).toHaveCount(1);
    await expect.poll(() => largeurs(chezNel)).toEqual([50 + posee.index]);
    await gmos.fenetre.evaluate(id => (window as unknown as Magasins).useSessionOSStore.getState().updateDeck(id, { role: undefined }), paquetId);
});

test('la carte tirée se projette au Player Hub et au projecteur', async () => {
    const page = gmos.fenetre;
    const cible = (id: string) => page.evaluate(c => (window as unknown as Magasins).useImageStore.getState().setProjectionTarget(c), id);
    const tirer = async () => {
        await page.getByRole('button', { name: /^Piocher$/ }).first().click();
        return (await etat()).currentCardIndex!;
    };

    // Le vrai Hub est une fenêtre d'Electron : une page de navigateur ne recevrait rien.
    const arrivee = gmos.application.waitForEvent('window');
    await page.evaluate(() => window.appBridge!.session.launchHubWindow());
    const hub = await arrivee;
    await hub.waitForFunction(() => Boolean((window as unknown as Partial<Magasins>).useSessionOSStore?.getState().activeCampaignId));
    await hub.waitForTimeout(1_000);
    await cible('hub');
    await page.getByRole('button', { name: /^Projeter sur/ }).first().click();
    const auHub = await tirer();
    // Le Hub peint la projection en fond (`FondProjete`) : on recharge l'adresse qu'il affiche.
    const fond = hub.locator(`[style*="card_${auHub}.webp"]`).last();
    await expect(fond).toBeVisible();
    expect(await fond.evaluate(async e => {
        const image = new Image();
        image.src = /url\(["']?(.+?)["']?\)/.exec(getComputedStyle(e).backgroundImage)![1];
        await image.decode();
        return image.naturalWidth;
    })).toBe(50 + auHub);
    if (process.env.GMOS_CAPTURE_HUB) { await hub.waitForTimeout(1_500); await hub.screenshot({ path: process.env.GMOS_CAPTURE_HUB }); }

    await cible(await page.evaluate(async () => String((await window.appBridge!.image.getDisplays())[0].id)));
    const ouverture = gmos.application.waitForEvent('window');
    const auProjecteur = await tirer();
    const projecteur = await ouverture;
    const image = projecteur.locator(`img[src*="card_${auProjecteur}.webp"]`).first();
    await expect(image).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(50 + auProjecteur);
});

test('après un redémarrage : le paquet, les mains, les images et le texte sont là', async ({ browser }) => {
    test.setTimeout(150_000);
    const avant = await etat();
    expect(avant.enMain!.length).toBeGreaterThan(0);
    for (const contexte of contextes.splice(0)) await contexte.close();
    await gmos.fenetre.waitForTimeout(2_000); // l'écriture du magasin est différée
    await gmos.quitter();

    gmos = await lancerGmOs({ profil: gmos.profil });
    await attendreLHydratation(gmos);
    expect(await etat()).toEqual(avant);
    expect(await gmos.fenetre.evaluate(id => window.appBridge!.paquets!.lireLesTextes(id), dossierId))
        .toEqual(Array.from({ length: CARTES }, (_, i) => `Secret-7Q ${i + 1}`));

    const retour = await ouvrirUneTablette(browser, 't9-idris', /Idris Koa/);
    const attendues = (await mainDe(IDRIS)).map(c => 50 + c.index).sort((a, b) => a - b);
    await expect.poll(() => largeurs(sesImages(retour))).toEqual(attendues);
});
