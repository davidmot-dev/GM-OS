import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import { lancerGmOs, attendreLHydratation, CAMPAGNE_TEMOIN, type GmOsLance } from './lancerGmOs';

/**
 * **L'archive d'un pilote emporte ses paquets importés** — registre § 381, T10 (C16, C17).
 * Aller et retour par les boutons de l'atelier des pilotes, le retour sur un **autre profil**.
 */
type Magasins = { useSessionOSStore: typeof useSessionOSStore };
const JEU = 'jeu-de-l-essai';
let bac: string, gmos: GmOsLance | undefined;
test.setTimeout(150_000);
test.beforeAll(() => { bac = fs.mkdtempSync(path.join(os.tmpdir(), 'gmos-aller-retour-')); });
test.afterAll(async () => { await gmos?.fermer(); fs.rmSync(bac, { recursive: true, force: true }); });

/** Le fichier choisi, sans la boîte de dialogue de Windows. */
const choisir = (g: GmOsLance, fichier: string) => g.application.evaluate(({ dialog }, f) => {
    dialog.showSaveDialog = (async () => ({ canceled: false, filePath: f })) as never;
    dialog.showOpenDialog = (async () => ({ canceled: false, filePaths: [f] })) as never;
}, fichier);

/** La semence entre après l'hydratation. */
const attendreLaCampagne = (g: GmOsLance) => expect.poll(() => g.fenetre.evaluate(() =>
    (window as unknown as Magasins).useSessionOSStore.getState().campaigns.some(c => c.id === 'temoin-campagne')), { timeout: 20_000 }).toBe(true);
const boutonImporter = (g: GmOsLance) => g.fenetre.getByRole('button', { name: 'IMPORTER DRIVER' });
/** L'atelier des pilotes de jeu. */
async function ouvrirLesPilotes(g: GmOsLance) {
    await expect(g.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 20_000 });
    // En séance, l'atelier rend la main au cockpit (`useLayoutManager`).
    const bascule = g.fenetre.getByRole('button', { name: /^(Atelier|Table)$/ });
    await expect(bascule).toBeVisible({ timeout: 20_000 });
    if (await bascule.innerText().then(t => /atelier/i.test(t))) await bascule.click();
    await g.fenetre.evaluate(() => {
        const magasin = (window as unknown as Magasins).useSessionOSStore.getState();
        magasin.setTemplateDashboardTab('drivers');
        magasin.setCurrentView('templates');
    });
    await expect(boutonImporter(g)).toBeVisible();
}

test('aller et retour, d’un poste à un autre', async () => {
    const archive = path.join(bac, 'essai.gmos-driver');
    gmos = await lancerGmOs({ semence: CAMPAGNE_TEMOIN });
    await attendreLHydratation(gmos);
    await attendreLaCampagne(gmos);
    await choisir(gmos, archive);
    const dossierId = await gmos.fenetre.evaluate(async jeu => {
        const pont = window.appBridge!.paquets!;
        const id = await pont.ouvrir();
        for (const [nom, largeur] of [['back.webp', 50], ['card_1.webp', 51], ['card_2.webp', 52]] as const) {
            const toile = Object.assign(document.createElement('canvas'), { width: largeur, height: 70 });
            toile.getContext('2d')!.fillRect(0, 0, largeur, 70);
            const blob = await new Promise<Blob>(rendre => toile.toBlob(b => rendre(b!), 'image/webp'));
            await pont.ecrireImage(id, nom, new Uint8Array(await blob.arrayBuffer()));
        }
        await pont.clore([{ dossierId: id, textes: ['Secret-7Q', 'Secret-7Q'] }]);
        const magasin = (window as unknown as Magasins).useSessionOSStore;
        const modele = magasin.getState().customGameDrivers?.[0] ?? {};
        magasin.setState({ customGameDrivers: [...(magasin.getState().customGameDrivers ?? []), { ...modele, id: jeu, name: 'Jeu de l’essai' } as never] });
        magasin.getState().addDeck({
            name: 'Trouvailles', systemId: jeu, folderPath: `paquets-importes/${id}`, cardCount: 2, format: 'poker', orientation: 'portrait',
            useDiscard: true, extension: '.webp', filenamePattern: 'card_{n}', importe: { dossierId: id, le: '2026-12-28T12:00:00.000Z' },
        });
        return id;
    }, JEU);
    await ouvrirLesPilotes(gmos);
    await gmos.fenetre.getByText('Jeu de l’essai').first().click();
    await gmos.fenetre.getByRole('button', { name: 'EXPORTER', exact: true }).click();
    await expect(gmos.fenetre.getByText(/Paquets importés : 1 dans l'archive, images comprises/)).toBeVisible({ timeout: 30_000 });
    // Le panneau se fermait au bout de trois secondes, bilan compris.
    await gmos.fenetre.waitForTimeout(3_500);
    await expect(gmos.fenetre.getByText(/Paquets importés : 1 dans l'archive/)).toBeVisible();
    if (process.env.GMOS_CAPTURE_EXPORT) await gmos.fenetre.screenshot({ path: process.env.GMOS_CAPTURE_EXPORT });
    expect(fs.existsSync(archive)).toBe(true);
    await gmos.fermer();

    // L'autre poste : un GM-OS neuf, avec les seules campagnes de démonstration. L'import y
    // était refusé jusqu'au 29/12/2026.
    gmos = await lancerGmOs();
    await attendreLHydratation(gmos);
    await choisir(gmos, archive);
    await ouvrirLesPilotes(gmos);
    await boutonImporter(gmos).click();
    await expect(gmos.fenetre.getByText(/Dont 1 paquet\(s\) importé\(s\)/)).toBeVisible({ timeout: 30_000 });
    await expect(gmos.fenetre.getByText(/Aucune sauvegarde préalable : GM-OS est neuf/)).toBeVisible();
    // La démonstration n'entre jamais dans les sauvegardes.
    expect(fs.existsSync(path.join(gmos.profil, 'sauvegardes')) ? fs.readdirSync(path.join(gmos.profil, 'sauvegardes')) : []).toEqual([]);
    if (process.env.GMOS_CAPTURE_RETOUR) await gmos.fenetre.screenshot({ path: process.env.GMOS_CAPTURE_RETOUR });

    const lu = await gmos.fenetre.evaluate(async () => {
        const magasin = (window as unknown as Magasins).useSessionOSStore.getState();
        const paquet = magasin.decks.find(d => d.name === 'Trouvailles')!;
        magasin.selectDeck(paquet.id);
        magasin.setCurrentView('deck-player');
        return { paquet, textes: await window.appBridge!.paquets!.lireLesTextes(paquet.importe!.dossierId) };
    });
    expect(lu.paquet).toMatchObject({ systemId: JEU, importe: { dossierId } });
    expect(lu.textes).toEqual(['', '']);

    // Jouable : on tire, et l'image de la carte se charge.
    await gmos.fenetre.getByRole('button', { name: /^Piocher$/ }).first().click();
    const face = gmos.fenetre.locator(`img[src*="/${dossierId}/card_"]`).first();
    await expect(face).toBeVisible();
    expect(await face.evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth))).toBeGreaterThan(50);
});
