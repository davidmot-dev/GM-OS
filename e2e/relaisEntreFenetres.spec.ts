import { test, expect, type Page } from '@playwright/test';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, CAMPAGNE_TEMOIN, type GmOsLance } from './lancerGmOs';
import type { useMapStore } from '../src/modules/map/useMapStore';
import type { useWhiteboardStore } from '../src/modules/whiteboard/useWhiteboardStore';

type Magasins = {
    useMapStore: typeof useMapStore;
    useWhiteboardStore: typeof useWhiteboardStore;
};
let gmos: GmOsLance;
let hub: Page;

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
    await expect.poll(() => hub.evaluate(() => {
        const w = window as unknown as Partial<Magasins>;
        return !!w.useMapStore && !!w.useWhiteboardStore;
    })).toBe(true);
});
test.afterAll(async () => { await gmos?.fermer(); });

/** Vrai IPC entre deux renderers : aucun relais remplacé, aucune donnée personnelle. */
test('le Hub déplace et dessine sans reprendre les cibles du MJ', async () => {
    await gmos.fenetre.evaluate(() => {
        const w = window as unknown as Magasins;
        const token = { id: 'relais-pj', name: 'PJ témoin', avatar: '', x: 10, y: 20, size: 1 };
        w.useMapStore.setState({ tokens: [token], projectedTokens: [token], projectionTarget: 'hub', ecranDeLaCarte: 'moniteur-temoin' });
        w.useWhiteboardStore.setState({ paths: [], activePath: null, projectionTarget: 'hub' });
    });
    await expect.poll(() => hub.evaluate(() => {
        const w = window as unknown as Magasins;
        return [w.useMapStore.getState().projectedTokens[0]?.x, w.useWhiteboardStore.getState().projectionTarget];
    })).toEqual([10, 'hub']);

    // Le Hub n'est pas l'autorité de projection. Sa copie peut être en retard.
    await hub.evaluate(() => {
        const w = window as unknown as Magasins;
        const map = w.useMapStore.getState();
        w.useMapStore.setState({ projectionTarget: null, ecranDeLaCarte: null,
            projectedTokens: map.projectedTokens.map(t => ({ ...t, x: 70, y: 80 })) });
        w.useWhiteboardStore.setState({ projectionTarget: null });
        w.useWhiteboardStore.getState().finishDrawing({ id: 'trait-du-hub',
            points: [{ x: 0.2, y: 0.3 }, { x: 0.4, y: 0.5 }], color: '#fff', width: 3, tool: 'brush' });
    });
    await expect.poll(() => gmos.fenetre.evaluate(() => {
        const w = window as unknown as Magasins;
        const map = w.useMapStore.getState();
        const wb = w.useWhiteboardStore.getState();
        return { position: [map.tokens[0]?.x, map.tokens[0]?.y], cibleCarte: map.projectionTarget,
            moniteur: map.ecranDeLaCarte, cibleTableau: wb.projectionTarget,
            trait: wb.paths.some(p => p.id === 'trait-du-hub') };
    })).toEqual({ position: [70, 80], cibleCarte: 'hub', moniteur: 'moniteur-temoin', cibleTableau: 'hub', trait: true });
    await expect.poll(() => hub.evaluate(() => {
        const w = window as unknown as Magasins;
        return [w.useMapStore.getState().projectionTarget, w.useWhiteboardStore.getState().projectionTarget];
    })).toEqual(['hub', 'hub']);
});

/**
 * **La règle du meneur au Player Hub, puis retirée** — chantier « L'échelle des cartes et les
 * portées des pilotes », T18 (C22). Map-OS écrit ce qu'il montre dans `projectedMesure` ; le
 * Hub le dessine, ne peut pas le remplacer, et l'efface quand le meneur pose la règle.
 */
test('la règle du meneur se voit au Player Hub, et s’en va quand il la pose', async () => {
    const UN_PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==';
    const mesure = { regle: { a: { x: 0, y: 0 }, b: { x: 1200, y: 0 }, texte: '36 m — Moyenne (−2)' }, cercles: null };
    await gmos.fenetre.evaluate(([url, m]) => {
        const w = window as unknown as Magasins;
        w.useMapStore.setState({ projectionTarget: 'hub', projectedMapUrl: url, projectedIsVideo: false,
            projectedMapWidth: 2000, projectedMapHeight: 1000, projectedMesure: m });
    }, [UN_PIXEL, mesure] as const);
    await expect(hub.locator('[data-libelle-de-la-regle]')).toHaveText('36 m — Moyenne (−2)');

    // Une copie en retard au Hub ne remplace pas la règle du meneur.
    await hub.evaluate(() => {
        const w = window as unknown as Magasins;
        w.useMapStore.setState({ projectedMesure: null, projectedPings: [] });
    });
    await expect.poll(() => gmos.fenetre.evaluate(() =>
        (window as unknown as Magasins).useMapStore.getState().projectedMesure?.regle?.texte ?? null,
    )).toBe('36 m — Moyenne (−2)');
    /*
      La copie du Hub n'est plus réparée par un renvoi de toute la carte : depuis la revue du 13/12
      (§ 352), le meneur ne renvoie après le message d'une fenêtre que pings et jetons — la carte
      entière emportait le brouillard à chaque ping. Elle l'est au geste suivant du meneur.
      (Essai mis à jour par la recette du 16/12, qui l'a trouvé rouge.)
    */
    await gmos.fenetre.evaluate(m => {
        (window as unknown as Magasins).useMapStore.setState({ projectedMesure: { ...m, regle: { ...m.regle, texte: '40 m — Longue (−4)' } } });
    }, mesure);
    await expect(hub.locator('[data-libelle-de-la-regle]')).toHaveText('40 m — Longue (−4)');

    await gmos.fenetre.evaluate(() => {
        (window as unknown as Magasins).useMapStore.setState({ projectedMesure: null });
    });
    await expect(hub.locator('[data-libelle-de-la-regle]')).toHaveCount(0);
});
