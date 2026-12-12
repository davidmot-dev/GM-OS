import { test, expect } from '@playwright/test';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useMapStore } from '../src/modules/map/useMapStore';
import type { useMapUIStore } from '../src/modules/map/useMapUIStore';
import type { GameDriver } from '../src/types/drivers';
import AdmZip from 'adm-zip';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, type GmOsLance } from './lancerGmOs';

/**
 * **Les captures du guide de Map-OS : l'échelle, la règle, les cercles et le pupitre** — T22 du
 * chantier « L'échelle des cartes et les portées des pilotes »
 * (`documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`), pour la section
 * « L'échelle, la règle et les cercles » de `documentation/User Guides/22-Map-OS-le-plateau.md`.
 *
 * ⛔ **Jamais les données du meneur** : la campagne de démonstration fictive (« Le Silence de
 * Varn »), dans un profil jetable. Le pilote Pendragon corrigé (T21, `Export Dirvers/corriges/`)
 * n'est posé que dans ce profil : un jeu qui compte en mètres, avec des modificateurs chiffrés.
 *
 *   npm run build
 *   npx playwright test e2e/capturesDuGuideMapOs.spec.ts
 *
 * Les images vont dans `documentation/User Guides/captures/` (`GMOS_SORTIE_CAPTURES_GUIDE_MAP`
 * pour les écrire ailleurs).
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SORTIE = path.resolve(process.env.GMOS_SORTIE_CAPTURES_GUIDE_MAP
    ?? path.join(ICI, '..', 'documentation', 'User Guides', 'captures'));
const DEMO = path.join(ICI, 'donnees', 'campagne-de-demo.json');
const PLAN = 'data:image/png;base64,' + fs.readFileSync(path.join(ICI, 'donnees', 'plan-station-varn.png')).toString('base64');
const PILOTE = path.join(ICI, '..', 'Export Dirvers', 'corriges', 'Pendragon-2.5.0.gmos-driver');

type FenetreDeCapture = {
    useSessionOSStore: typeof useSessionOSStore;
    useMapStore: typeof useMapStore;
    useMapUIStore: typeof useMapUIStore;
};

let gmos: GmOsLance;

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
    test.skip(!fs.existsSync(PILOTE), `pilote absent : ${PILOTE}`);
    fs.mkdirSync(SORTIE, { recursive: true });
    const pilote = (JSON.parse(new AdmZip(PILOTE).readAsText('state.json')) as { gameDriver: GameDriver }).gameDriver;
    gmos = await lancerGmOs({ semence: DEMO });
    await attendreLHydratation(gmos);
    const fenetre = await gmos.application.browserWindow(gmos.fenetre);
    await fenetre.evaluate(w => { w.unmaximize(); w.setContentSize(1440, 900); });
    await fenetre.evaluate(w => w.webContents.setAudioMuted(true));
    await expect(gmos.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 15_000 });

    // Le jeu de la campagne de démonstration devient Pendragon (profil jetable seulement).
    await gmos.fenetre.evaluate(drv => {
        const magasin = (window as unknown as FenetreDeCapture).useSessionOSStore;
        const s = magasin.getState();
        magasin.setState({
            customGameDrivers: [...s.customGameDrivers.filter(d => d.id !== drv.id), drv],
            campaigns: s.campaigns.map(c => (c.id === s.activeCampaignId ? { ...c, system: drv.id } : c)),
        });
    }, pilote);
    expect(await gmos.fenetre.evaluate(() =>
        (window as unknown as FenetreDeCapture).useSessionOSStore.getState().getActiveDriver()?.tactical?.mesure)).toBe('distance');

    // Le plan de la station (1 600 × 1 000 px), la grille affichée, trois pions.
    await gmos.fenetre.evaluate(async url => {
        const w = window as unknown as FenetreDeCapture;
        await w.useMapStore.getState().setMap(url, false, 'Station Varn — pont C');
        w.useMapStore.getState().setGridEnabled(true);
        w.useMapStore.setState({
            tokens: [
                { id: 'pion-nel', name: 'Nel Varga', avatar: '', x: 375, y: 525, size: 1, isVisible: true },
                { id: 'pion-teo', name: 'Teo Marsh', avatar: '', x: 475, y: 575, size: 1, isVisible: true },
                { id: 'pion-echo', name: "L'Écho", avatar: '', x: 1125, y: 375, size: 1, isVisible: true },
            ],
        });
    }, PLAN);
});

test.afterAll(async () => { await gmos?.fermer(); });

async function capturer(nom: string, cadre?: { x: number; y: number; width: number; height: number }): Promise<void> {
    await gmos.fenetre.waitForTimeout(800);
    await gmos.fenetre.screenshot({
        path: path.join(SORTIE, `${nom}.jpg`), type: 'jpeg', quality: 85, scale: 'css',
        animations: 'disabled', caret: 'hide', ...(cadre ? { clip: cadre } : {}),
    });
}

async function capturerLeBloc(nom: string, selecteur: string): Promise<void> {
    const bloc = gmos.fenetre.locator(selecteur).first();
    await bloc.scrollIntoViewIfNeeded();
    const boite = await bloc.boundingBox();
    expect(boite).not.toBeNull();
    await capturer(nom, {
        x: Math.max(0, boite!.x - 8), y: Math.max(0, boite!.y - 8),
        width: Math.min(1440 - boite!.x + 8, boite!.width + 16), height: Math.min(900 - boite!.y + 8, boite!.height + 16),
    });
}

test("Map-OS : l'échelle proposée, puis acceptée", async () => {
    await ouvrirLeModule(gmos, 'Cartographie');
    await gmos.fenetre.locator('[data-panneau-echelle]').waitFor({ timeout: 20_000 });
    // Le repérage de l'application répond après un temps : l'attendre, sinon sa réponse
    // remplacerait la proposition posée ici (la carte de démonstration n'a pas de genre).
    await expect.poll(() => gmos.fenetre.evaluate(() =>
        (window as unknown as FenetreDeCapture).useMapStore.getState().propositionDEchelle !== null),
    { timeout: 15_000 }).toBe(true).catch(() => undefined);
    await gmos.fenetre.waitForTimeout(1000);
    // Une proposition : la grille repérée de 50 px, 1 case = 3 m selon le genre de la carte.
    await gmos.fenetre.evaluate(() => {
        const carte = (window as unknown as FenetreDeCapture).useMapStore.getState();
        carte.proposerUneEchelle(carte.mapUrl!, {
            caseEnPixels: 50, decalage: { x: 0, y: 0 }, valeurDUneCase: 3, unite: 'm',
            provenance: { taille: 'grille-reperee', valeur: 'genre' }, acceptee: false,
        });
    });
    await expect(gmos.fenetre.locator('[data-echelle-montree="proposition"]')).toBeVisible();
    await capturerLeBloc('map-os-echelle-proposee', '[data-panneau-echelle]');
    await gmos.fenetre.locator('[data-panneau-echelle]').getByRole('button', { name: 'Accepter', exact: true }).click();
    await expect(gmos.fenetre.locator('[data-echelle-montree="rangee"]')).toBeVisible();
    expect(await gmos.fenetre.evaluate(() => {
        const e = (window as unknown as FenetreDeCapture).useMapStore.getState().echelle;
        return e && [e.acceptee, e.caseEnPixels, e.valeurDUneCase, e.unite];
    })).toEqual([true, 50, 3, 'm']);
});

test('Map-OS : la règle, de Nel Varga à l’Écho', async () => {
    await gmos.fenetre.evaluate(() => (window as unknown as FenetreDeCapture).useMapUIStore.setState({
        regleActive: true, traitDeLaRegle: { a: { x: 375, y: 525 }, b: { x: 1125, y: 375 } },
    }));
    const libelle = gmos.fenetre.locator('[data-libelle-de-la-regle]');
    await expect(libelle).toBeVisible();
    // 765 px = 15,3 cases × 3 m = 45,9 m : Moyenne (31 à 100 m), −5.
    await expect(libelle).toContainText('45,9 m');
    await expect(libelle).toContainText('Moyenne');
    await capturer('map-os-regle');
});

test('Map-OS : les cercles de portée autour de Nel Varga', async () => {
    await gmos.fenetre.evaluate(() => (window as unknown as FenetreDeCapture).useMapUIStore.setState({
        regleActive: false, traitDeLaRegle: null, cerclesActifs: true, selectedTokenId: 'pion-nel',
    }));
    await expect(gmos.fenetre.locator('[data-cercles-de-portee] [data-cercle]').first()).toBeVisible();
    await capturer('map-os-cercles');
    await gmos.fenetre.evaluate(() => (window as unknown as FenetreDeCapture).useMapUIStore.setState({ cerclesActifs: false }));
});

test('le pupitre : la distance et la bande entre deux pions', async () => {
    await ouvrirLeModule(gmos, 'Dice-OS');
    const attaquant = gmos.fenetre.locator('[data-section-tactique] select[title="Attaquant"]');
    await attaquant.waitFor({ timeout: 20_000 });
    await attaquant.selectOption('pion-nel');
    await gmos.fenetre.locator('[data-section-tactique] select[title="Cible"]').selectOption('pion-echo');
    await expect(gmos.fenetre.locator('[data-portee-du-pupitre] [data-bande]')).toContainText('Moyenne');
    await capturerLeBloc('pupitre-portee', '[data-section-tactique]');
});
