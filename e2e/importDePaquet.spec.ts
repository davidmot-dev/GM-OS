import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { lancerGmOs, attendreLHydratation, CAMPAGNE_TEMOIN, type GmOsLance, presenterLaTablette } from './lancerGmOs';
import { fabriquerUnPdf } from './fabriquerUnPdf';

/**
 * **Un paquet importé dans Deck-OS, dans la vraie application** — registre § 381.
 *
 * T3 : ses images arrivent au poste du meneur et au serveur des tablettes ; le texte
 * des cartes, non. T6 : l'écran d'import, d'un PDF fabriqué aux paquets de la liste.
 */
test.use({ channel: 'msedge', serviceWorkers: 'block' });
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
        buffer: fabriquerUnPdf(['Dos', 'Port', 'Phare', 'Corde-7Q', 'Lampe-7Q', 'Pub']),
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
        { nom: 'exploration · Objets', cartes: 2, textes: ['Corde-7Q', 'Lampe-7Q'] },
    ]);
});

test('le texte d’une carte se lit au poste du meneur, et ne part ni aux tablettes ni à la projection', async ({ page: tablette }) => {
    const trames: string[] = [];
    tablette.on('websocket', ws => ws.on('framereceived', t => trames.push(String(t.payload))));
    await presenterLaTablette(tablette, 'import-t8');
    await tablette.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
    await expect.poll(() => trames.length).toBeGreaterThan(0);

    const page = gmos.fenetre;
    const ligne = page.locator('[data-panneau]', { has: page.getByRole('heading', { name: 'exploration · Objets' }) });
    // Ouvert aux joueurs : même alors, le texte reste au meneur.
    await ligne.getByRole('button', { name: 'Meneur seul' }).click();
    await ligne.getByRole('button', { name: 'Charger' }).click();
    await page.getByRole('button', { name: /^Projeter sur/ }).first().click();
    await page.getByRole('button', { name: /^Piocher$/ }).first().click();

    const texte = page.getByRole('region', { name: 'Texte de la carte, pour toi seul' });
    await expect(texte).toContainText(/(Corde|Lampe)-7Q/);
    if (process.env.GMOS_CAPTURE_TEXTE) {
        await texte.scrollIntoViewIfNeeded();
        await page.waitForTimeout(1_500); // la carte arrive en glissant
        await page.screenshot({ path: process.env.GMOS_CAPTURE_TEXTE });
    }

    // Témoin : la carte projetée et la fiche du paquet sont bien arrivées à la tablette.
    await expect.poll(() => trames.some(t => /paquets-importes(\/|%2F)[0-9a-f-]+(\/|%2F)card_/.test(t)), { timeout: 15_000 }).toBe(true);
    await expect.poll(() => trames.some(t => t.includes('exploration · Objets'))).toBe(true);
    expect(trames.filter(t => t.includes('-7Q'))).toEqual([]);
    expect(await tablette.evaluate(() => document.body.innerText)).not.toContain('-7Q');
    // Ni dans les magasins du meneur, d'où tout le reste part.
    expect(await page.evaluate(() => JSON.stringify((window as never as { useSessionOSStore: { getState: () => object } })
        .useSessionOSStore.getState()).includes('-7Q'))).toBe(false);
});

/** Le dossier d'images du paquet « exploration · Lieux », et sa copie de sauvegarde. */
async function dossiersDesLieux() {
    const id = await gmos.fenetre.evaluate(() => (window as never as { useSessionOSStore: { getState: () => {
        decks: { name: string; importe?: { dossierId: string } }[];
    } } }).useSessionOSStore.getState().decks.find(d => d.name === 'exploration · Lieux')!.importe!.dossierId);
    return {
        ici: path.join(gmos.profil, 'paquets-importes', id),
        copie: path.join(gmos.profil, 'backups', 'paquets-importes', id),
    };
}

test('des images disparues reviennent au lancement suivant', async () => {
    const { ici, copie } = await dossiersDesLieux();
    expect(fs.existsSync(copie)).toBe(true);
    fs.rmSync(ici, { recursive: true });
    await gmos.fenetre.reload();
    await attendreLHydratation(gmos);
    await expect.poll(() => fs.existsSync(path.join(ici, 'card_1.webp')), { timeout: 20_000 }).toBe(true);
});

test('supprimer un paquet importé efface ses images et garde la copie', async () => {
    const page = gmos.fenetre;
    const { ici, copie } = await dossiersDesLieux();
    await page.evaluate(() => (window as never as { useSessionOSStore: { getState: () => { setCurrentView: (v: string) => void } } })
        .useSessionOSStore.getState().setCurrentView('deck-library'));
    const titre = page.getByRole('heading', { name: 'exploration · Lieux' });
    const ligne = page.locator('[data-panneau]', { has: titre });
    await expect(ligne.getByText('Importé', { exact: true })).toBeVisible();
    if (process.env.GMOS_CAPTURE_LISTE) await page.screenshot({ path: process.env.GMOS_CAPTURE_LISTE });
    await ligne.getByTitle('Supprimer le paquet').click();
    await expect(page.getByText(/ses images seront effacées/)).toBeVisible();
    await page.getByRole('button', { name: /confirmer/i }).click();
    await expect(titre).toHaveCount(0);
    await expect.poll(() => fs.existsSync(ici)).toBe(false);
    expect(fs.existsSync(path.join(copie, 'card_1.webp'))).toBe(true);
});
