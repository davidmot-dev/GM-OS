import { test, expect } from '@playwright/test';
import { lancerGmOs, attendreLHydratation, CAMPAGNE_TEMOIN, type GmOsLance } from './lancerGmOs';
import { fabriquerUnPdf } from './fabriquerUnPdf';

/**
 * **Un paquet importé dans Deck-OS, dans la vraie application** — registre § 381.
 *
 * T3 : ses images arrivent au poste du meneur et au serveur des tablettes ; le texte
 * des cartes, non. T6 : l'écran d'import, d'un PDF fabriqué aux paquets de la liste.
 */
let gmos: GmOsLance;
let dossierId: string;

test.beforeAll(async () => {
    gmos = await lancerGmOs({ semence: CAMPAGNE_TEMOIN });
    await attendreLHydratation(gmos);
    dossierId = await gmos.fenetre.evaluate(async () => {
        const pont = window.appBridge!.paquets!;
        const toile = Object.assign(document.createElement('canvas'), { width: 50, height: 70 });
        toile.getContext('2d')!.fillRect(0, 0, 50, 70);
        const image = await new Promise<Blob>(rendre => toile.toBlob(b => rendre(b!), 'image/webp'));
        const octets = new Uint8Array(await image.arrayBuffer());
        const id = await pont.ouvrir();
        for (const nom of ['back.webp', 'card_1.webp', 'card_2.webp']) await pont.ecrireImage(id, nom, octets);
        await pont.clore([{ dossierId: id, textes: ['Secret un', 'Secret deux'] }]);

        const magasin = (window as never as { useSessionOSStore: { getState: () => {
            addDeck: (d: object) => void; selectDeck: (id: string) => void;
            decks: { id: string; name: string }[];
        } } }).useSessionOSStore;
        magasin.getState().addDeck({
            name: 'Importé', systemId: 'generic', folderPath: `paquets-importes/${id}`, cardCount: 2,
            format: 'poker', orientation: 'portrait', useDiscard: true, extension: '.webp', filenamePattern: 'card_{n}',
        });
        magasin.getState().selectDeck(magasin.getState().decks.find(d => d.name === 'Importé')!.id);
        return id;
    });
});

test.afterAll(async () => { await gmos?.fermer(); });

test('le lecteur affiche le dos, puis la carte tirée', async () => {
    const page = gmos.fenetre;
    await page.getByRole('button', { name: /^Deck-OS$/ }).first().click();
    const largeur = (nom: string) => page.locator(`img[src="gmos://media/paquets-importes/${dossierId}/${nom}"]`).first()
        .evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth));
    expect(await largeur('back.webp')).toBe(50);

    await page.getByRole('button', { name: /^Piocher$/ }).first().click();
    const carte = page.locator(`img[src*="/${dossierId}/card_"]`).first();
    await expect(carte).toBeVisible();
    expect(await carte.evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth))).toBe(50);
});

test('le serveur des tablettes livre l’image, pas le texte', async ({ request }) => {
    const demander = (nom: string) => request.get(
        `http://127.0.0.1:${gmos.ports.sync}/media/${encodeURIComponent(`paquets-importes/${dossierId}/${nom}`)}`);
    const image = await demander('card_1.webp');
    expect(image.status()).toBe(200);
    expect(image.headers()['content-type']).toBe('image/webp');
    expect((await demander('textes.json')).status()).toBe(404);
});

test('un PDF se lit, se trie et donne un paquet par catégorie', async () => {
    const page = gmos.fenetre;
    await page.evaluate(() => (window as never as { useSessionOSStore: { getState: () => { setCurrentView: (v: string) => void } } })
        .useSessionOSStore.getState().setCurrentView('deck-library'));
    await page.getByTestId('fichiers-a-importer').setInputFiles({
        name: 'exploration.pdf', mimeType: 'application/pdf',
        buffer: fabriquerUnPdf(['Dos', 'Port', 'Phare', 'Corde', 'Lampe', 'Pub']),
    });

    const vignette = (n: number) => page.getByRole('button', { name: new RegExp(`^Page ${n}(,|$)`) });
    await vignette(1).click();
    await page.getByRole('button', { name: 'Écarter', exact: true }).click();
    await vignette(6).click();
    await page.getByRole('button', { name: 'Début de catégorie', exact: true }).click();
    const place = await vignette(5).boundingBox();
    for (const [n, nom] of [[2, 'Lieux'], [4, 'Objets']] as const) {
        await vignette(n).click();
        await page.getByRole('textbox', { name: 'Nom de la catégorie' }).fill(nom);
        await page.keyboard.press('Enter');
    }
    expect(await vignette(5).boundingBox(), 'poser une catégorie ne déplace aucune page').toEqual(place);
    await expect(page.getByText('4 cartes · 2 paquets · 1 écartée')).toBeVisible();
    if (process.env.GMOS_CAPTURE_IMPORT) await page.screenshot({ path: process.env.GMOS_CAPTURE_IMPORT });
    await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'exploration · Lieux' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'exploration · Objets' })).toBeVisible();
    const lus = await page.evaluate(async () => {
        const { decks } = (window as never as { useSessionOSStore: { getState: () => {
            decks: { name: string; cardCount: number; folderPath: string; importe?: { dossierId: string } }[];
        } } }).useSessionOSStore.getState();
        return Promise.all(decks.filter(d => d.importe).map(async d => ({
            nom: d.name, cartes: d.cardCount, textes: await window.appBridge!.paquets!.lireLesTextes(d.importe!.dossierId),
        })));
    });
    expect(lus).toEqual([
        { nom: 'exploration · Lieux', cartes: 2, textes: ['Port', 'Phare'] },
        { nom: 'exploration · Objets', cartes: 2, textes: ['Corde', 'Lampe'] },
    ]);
});
