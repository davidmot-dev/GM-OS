import { test, expect, type Page } from '@playwright/test';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, CAMPAGNE_TEMOIN, type GmOsLance } from './lancerGmOs';
import type { useMapStore } from '../src/modules/map/useMapStore';

/**
 * **Essai de recette — la carte projetée et les échos des autres fenêtres** (registre § 352,
 * chantier `2026-12-13-grille-projetee-et-echos.md`, critère C8). Demande de David, 16/12 : « fais
 * les tests UAT avec Playwright ».
 *
 * Le geste du meneur, de bout en bout, entre deux vraies fenêtres Electron (le meneur et le Player
 * Hub, le même chemin que le projecteur) :
 *  1. la couleur et l'opacité de la grille, le volume de la carte et une zone de danger, réglés
 *     SEULS, partent au Player Hub ;
 *  2. un joueur pingue au Player Hub : le ping arrive chez le meneur, et la grille ne revient PAS à
 *     l'ancienne couleur (l'écho qui la ramenait est le défaut du 13/12).
 * Ce que l'essai ne voit pas, et qui reste à l'œil de David : la couleur rendue sur le vrai
 * projecteur, le son qui sort réellement des enceintes.
 */

type Magasins = { useMapStore: typeof useMapStore };
const UN_PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==';

let gmos: GmOsLance;
let hub: Page;

const grilleDu = (page: Page) => page.evaluate(() => {
    const s = (window as unknown as Magasins).useMapStore.getState();
    return { couleur: s.projectedGridColor, opacite: s.projectedGridOpacity, volume: s.projectedMapVolume,
        zones: s.projectedDangerZones.map(z => z.name) };
});

test.beforeAll(async () => {
    gmos = await lancerGmOs({ semence: CAMPAGNE_TEMOIN });
    await attendreLHydratation(gmos);
    await ouvrirLeModule(gmos, 'Tableau Blanc');
    const cadre = await gmos.application.browserWindow(gmos.fenetre);
    await cadre.evaluate(w => w.webContents.setAudioMuted(true));
    [hub] = await Promise.all([
        gmos.application.waitForEvent('window', { timeout: 15_000 }),
        gmos.fenetre.getByTitle(/Lancer le Player Hub/).first().click(),
    ]);
    await hub.waitForLoadState('domcontentloaded');
    const cadreDuHub = await gmos.application.browserWindow(hub);
    await cadreDuHub.evaluate(w => w.webContents.setAudioMuted(true));
    await expect.poll(() => hub.evaluate(() => !!(window as unknown as Partial<Magasins>).useMapStore)).toBe(true);

    // Une carte projetée au Player Hub. La couleur témoin n'est PAS celle par défaut du magasin
    // (`#ffffff`) : l'attendre prouve que le Hub écoute déjà le meneur, pas qu'il n'a rien reçu.
    await gmos.fenetre.evaluate(url => {
        const carte = (window as unknown as Magasins).useMapStore;
        carte.setState({ mapUrl: url, isVideo: false, mapWidth: 2000, mapHeight: 1000, isGridEnabled: true,
            gridColor: '#123456', gridOpacity: 0.2, mapVolume: 0.8, dangerZones: [], pings: [], projectionTarget: 'hub' });
        carte.getState().syncToPlayers({ start: true });
    }, UN_PIXEL);
    await expect.poll(() => grilleDu(hub)).toMatchObject({ couleur: '#123456', opacite: 0.2 });
});
test.afterAll(async () => { await gmos?.fermer(); });

test('couleur, opacité, volume et zone de danger réglés seuls partent au Player Hub', async () => {
    await gmos.fenetre.evaluate(() => {
        const carte = (window as unknown as Magasins).useMapStore.getState();
        carte.setGridColor('#ff3300');
        carte.setGridOpacity(0.6);
        carte.setMapVolume(0.3);
        // La forme que produit le geste de Map-OS (`useMapInteraction`) : un cercle porte aussi largeur,
        // hauteur et rotation, que le contrôle d'arrivée exige (`contratsEntreFenetres`).
        carte.addDangerZone({ name: 'Brasier de recette', type: 'circle', x: 400, y: 300, width: 120, height: 120,
            radius: 120, rotation: 0, color: '#ff0000' });
    });
    await expect.poll(() => grilleDu(hub), { timeout: 10_000 })
        .toEqual({ couleur: '#ff3300', opacite: 0.6, volume: 0.3, zones: ['Brasier de recette'] });
});

test('un ping du joueur arrive chez le meneur sans ramener l’ancienne grille', async () => {
    await hub.evaluate(() => (window as unknown as Magasins).useMapStore.getState().addPing(500, 250, '#00ff88'));

    await expect.poll(() => gmos.fenetre.evaluate(() =>
        (window as unknown as Magasins).useMapStore.getState().projectedPings.some(p => p.x === 500 && p.y === 250),
    ), { timeout: 10_000 }).toBe(true);

    // Le meneur renvoie l'état qui fait autorité 50 ms plus tard : on laisse passer l'aller-retour.
    await gmos.fenetre.waitForTimeout(800);
    const reglagesDuMeneur = await gmos.fenetre.evaluate(() => {
        const s = (window as unknown as Magasins).useMapStore.getState();
        return { couleur: s.gridColor, opacite: s.gridOpacity };
    });
    expect(reglagesDuMeneur).toEqual({ couleur: '#ff3300', opacite: 0.6 });
    expect(await grilleDu(gmos.fenetre)).toMatchObject({ couleur: '#ff3300', opacite: 0.6, zones: ['Brasier de recette'] });
    expect(await grilleDu(hub)).toMatchObject({ couleur: '#ff3300', opacite: 0.6, zones: ['Brasier de recette'] });
});
