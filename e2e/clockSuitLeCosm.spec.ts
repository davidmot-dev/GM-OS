import { test, expect } from '@playwright/test';
import path from 'node:path';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule } from './lancerGmOs';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useClockStore } from '../src/store/useClockStore';

/**
 * **« Automatique » suit le Cosm en cours** (David, 08/12/2026 : « tu as le lien entre les cosm et
 * Clock OS ? », puis « oui vas-y » ; registre § 332). Le vrai pilote Torg importé, une campagne
 * fictive : le Cosm de la campagne, puis celui de la scène en cours, donnent la famille du jeu ;
 * un choix du meneur la laisse de côté.
 */
type Fenetre = Window & { useSessionOSStore: typeof useSessionOSStore; useClockStore: typeof useClockStore };
const fichier = path.resolve('Export Dirvers/corriges/Torg-Eternity-2.0.0.gmos-driver');

test('Clock-OS suit le Cosm en cours de Torg', async () => {
    test.setTimeout(180_000);
    const g = await lancerGmOs(), f = g.fenetre;
    const famille = () => f.evaluate(() => (window as unknown as Fenetre).useClockStore.getState().familleDeLaCampagne);
    try {
        await attendreLHydratation(g); await ouvrirLeModule(g, 'Tableau de Bord');
        await f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.setState({ campaigns: [], players: [], entities: [], scenes: [], actes: [], sessions: [], activeCampaignId: null, customGameDrivers: [], customSheetTemplates: [], currentView: 'library' }));
        await g.application.evaluate(({ dialog }, cible) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [cible] }); }, fichier);
        await f.getByRole('button', { name: /Importer un bundle Nexus/i }).click();
        await expect(f.locator('#nexus-bilan-fermer')).toBeVisible(); await f.locator('#nexus-bilan-fermer').click();
        await expect.poll(() => f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState().customGameDrivers.length)).toBe(1);

        // Le Cosm de la campagne : Aysle, le sablier.
        await f.evaluate(() => {
            const s = (window as unknown as Fenetre).useSessionOSStore;
            const pilote = s.getState().customGameDrivers[0];
            s.setState({ campaigns: [{ id: 'torg-cosm', name: 'Cosms — exercice fictif', system: pilote.id, activeLocationIds: [], cosmsParDefaut: ['aysle'] }],
                activeCampaignId: 'torg-cosm', activeCampaignName: 'Cosms — exercice fictif' } as never);
        });
        await expect.poll(famille, { timeout: 15_000 }).toBe('sablier');

        // Une scène en cours en zone mixte : son premier Cosm l'emporte sur celui de la campagne.
        await f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.setState({ scenes: [{
            id: 'caire', campaignId: 'torg-cosm', acteId: 'acte-1', ordre: 1, titre: 'Le Caire', resume: '', origine: 'improvisee',
            passages: [{ debut: Date.now() }], cosms: ['empire-du-nil', 'orrorsh'],
        }] } as never));
        await expect.poll(famille).toBe('gousset');

        // Prime Terre, sous l'identifiant du pilote (`prime-terre`) : la mécanique moderne.
        await f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.setState(s => ({
            scenes: s.scenes.map(x => ({ ...x, cosms: ['prime-terre'] })) }) as never));
        await expect.poll(famille).toBe('mecanique-moderne');

        // La scène close : le Cosm de la campagne revient.
        await f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.setState(s => ({
            scenes: s.scenes.map(x => ({ ...x, termineeLe: Date.now() })) }) as never));
        await expect.poll(famille).toBe('sablier');

        // Un instrument choisi à la main garde son choix ; l'autre reste automatique.
        await f.evaluate(() => (window as unknown as Fenetre).useClockStore.getState().choisirLaFamille('horloge', 'terminal'));
        expect(await f.evaluate(() => (window as unknown as Fenetre).useClockStore.getState().instruments)).toEqual({ horloge: 'terminal', minuteur: null });
        expect(await famille()).toBe('sablier');
    } finally {
        await g.fermer();
    }
});
