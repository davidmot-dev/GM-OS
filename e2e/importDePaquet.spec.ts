import { test, expect } from '@playwright/test';
import { lancerGmOs, attendreLHydratation, CAMPAGNE_TEMOIN, type GmOsLance } from './lancerGmOs';

/**
 * **Un paquet importé dans Deck-OS, dans la vraie application** — registre § 381.
 *
 * T3 : ses images arrivent au poste du meneur et au serveur des tablettes ; le texte
 * des cartes, non. L'import passe encore par le pont ; l'écran viendra avec T6.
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
