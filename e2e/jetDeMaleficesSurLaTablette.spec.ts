import { test, expect, chromium, type Browser } from '@playwright/test';
import AdmZip from 'adm-zip';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, presenterLaTablette, type GmOsLance } from './lancerGmOs';
import { PERSONNAGES_DES_JEUX } from './personnagesDesJeux';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';

/**
 * **Essai de recette — le jet de Maléfices sur une vraie tablette** (registre § 1 bis du 16/12,
 * corrigé par `585f90ff`). Demande de David, 16/12 : « fais les tests UAT avec Playwright ».
 *
 * Une tablette (Edge, 768 × 1024, tactile) rejoint la séance avec Clémence Aubertin et lance un
 * test de Perception, de bout en bout jusqu'à la fiche du meneur :
 *  1. la tablette offre le jet de Maléfices, pas les boutons de Sauvegardes (le défaut du 16/12) ;
 *  2. pas de menu « Tirage » : le livre ne double pas le d20 (p. 222-224) ;
 *  3. la lame de la Chance, tirée au Destin du personnage, coche sa case d'office ;
 *  4. après le jet, « x sur 13 » et aucun « fléau » ;
 *  5. « Relancer — 1 point de Destin » relance une fois, et la fiche DU MENEUR tombe à 0 point.
 * Les dés sont tirés pour de vrai : l'essai ne vérifie que ce qui ne dépend pas du tirage.
 *
 *   npm run build
 *   npx playwright test e2e/jetDeMaleficesSurLaTablette.spec.ts
 *
 * Pilote : `Export Dirvers/corriges/Malefices-2.3.0.gmos-driver` (`GMOS_PILOTE_MALEFICES`). Sans
 * lui, l'essai saute : un pilote inventé ne prouverait rien du pilote de David.
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const PILOTE = path.resolve(process.env.GMOS_PILOTE_MALEFICES
    ?? path.join(ICI, '..', 'Export Dirvers', 'corriges', 'Malefices-2.3.0.gmos-driver'));
const DEMO = path.join(ICI, 'donnees', 'campagne-de-demo.json');
const CAMPAGNE = 'recette-malefices';
const PERSONNAGE = 'recette-pj-malefices';

interface Pilote {
    gameDriver: { id: string; name: string; templateId: string };
    sheetTemplate?: { id: string };
}

const pilote: Pilote | null = fs.existsSync(PILOTE)
    ? JSON.parse(new AdmZip(PILOTE).readAsText('state.json')) as Pilote : null;
const clemence = PERSONNAGES_DES_JEUX.find(p => p.corpusId === 'malefices');

type Fenetre = { useSessionOSStore: typeof useSessionOSStore };

let gmos: GmOsLance;
let navigateur: Browser;

test.skip(!pilote || !clemence, `pilote de Maléfices absent (« ${PILOTE} ») : rien d'honnête à essayer`);

/** La campagne de démonstration, plus Maléfices et Clémence — dont la quatrième lame est la Chance. */
function ecrireLaSemence(p: Pilote): string {
    const semence = JSON.parse(fs.readFileSync(DEMO, 'utf8'));
    const s = semence.modules.sessionOS;
    s.campaigns.push({ id: CAMPAGNE, name: 'Recette · Maléfices', system: p.gameDriver.id,
        description: 'Campagne fictive de l’essai de recette.', activeLocationIds: [] });
    s.customGameDrivers.push(p.gameDriver);
    if (p.sheetTemplate) s.customSheetTemplates.push(p.sheetTemplate);
    s.players.push({
        id: 'recette-joueuse', realName: 'Joueuse', avatarUrl: '', isOnline: false,
        characters: [{
            id: PERSONNAGE, name: clemence!.personnage, portraitUrl: '', campaignId: CAMPAGNE,
            templateId: p.gameDriver.templateId, systemId: p.gameDriver.id,
            sheetData: { ...clemence!.sheetData, lame_destin_4: 'VII. La Chance — positive : une veine insolente', points_destin: 1 },
        }],
    });
    const chemin = path.join(os.tmpdir(), `gmos-semence-recette-malefices-${process.pid}.json`);
    fs.writeFileSync(chemin, JSON.stringify(semence));
    return chemin;
}

test.beforeAll(async () => {
    test.setTimeout(120_000);
    gmos = await lancerGmOs({ semence: ecrireLaSemence(pilote!) });
    await attendreLHydratation(gmos);
    const fenetre = await gmos.application.browserWindow(gmos.fenetre);
    await fenetre.evaluate(w => w.webContents.setAudioMuted(true));
    await expect(gmos.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 15_000 });
    await gmos.fenetre.evaluate(({ campagne, personnage }) => {
        const f = window as unknown as Fenetre;
        f.useSessionOSStore.getState().setActiveCampaign(campagne);
        f.useSessionOSStore.setState(e => ({ sessions: [{ ...e.sessions[0], id: `recette-${campagne}`, campaignId: campagne,
            status: 'active', sessionEntityIds: [personnage], publicSummary: '' }] }));
    }, { campagne: CAMPAGNE, personnage: PERSONNAGE });
    navigateur = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
});

test.afterAll(async () => {
    await navigateur?.close();
    await gmos?.fermer();
});

const destinChezLeMeneur = () => gmos.fenetre.evaluate(personnage => {
    const s = (window as unknown as Fenetre).useSessionOSStore.getState();
    const pj = s.players.flatMap(j => j.characters ?? []).find(c => c.id === personnage);
    return (pj?.sheetData as Record<string, unknown> | undefined)?.points_destin;
}, PERSONNAGE);

test('la tablette lance le jet de Maléfices et la relance coûte un point de Destin chez le meneur', async () => {
    test.setTimeout(180_000);
    expect(await destinChezLeMeneur()).toBe(1);

    const contexte = await navigateur.newContext({ viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true,
        locale: 'fr-FR', serviceWorkers: 'block', reducedMotion: 'reduce' });
    try {
        await contexte.route('**/*', route => {
            const u = new URL(route.request().url());
            if (['data:', 'blob:'].includes(u.protocol)) return route.continue();
            return u.hostname === '127.0.0.1' && u.port === String(gmos.ports.sync) ? route.continue() : route.abort();
        });
        await presenterLaTablette(contexte, 'recette-malefices');
        const tablette = await contexte.newPage();
        await tablette.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
        await tablette.getByRole('button', { name: new RegExp(clemence!.personnage) }).click();
        await expect(tablette.getByText('Connecté', { exact: true })).toBeVisible({ timeout: 15_000 });
        await tablette.getByTitle('Fiche Personnage', { exact: true }).click();
        await expect(tablette.getByRole('heading', { name: clemence!.personnage, exact: true })).toBeVisible();

        // 1. Le jet du jeu, pas les Sauvegardes que le meneur lance.
        await tablette.getByRole('tab', { name: 'Lancer un test', exact: true }).click();
        const panneau = tablette.locator('#fiche-joueur-test [data-panneau-de-jet]').first();
        await expect(panneau).toBeVisible({ timeout: 10_000 });
        await expect(tablette.locator('[data-jets-de-la-fiche]')).toHaveCount(0);

        await panneau.locator('select').first().selectOption('perception');
        // 2. Pas de Tirage.
        await expect(panneau.getByText('Tirage', { exact: true })).toHaveCount(0);
        // 3. La Chance, lue sur la fiche, cochée d'office ; la Mort, absente, ne l'est pas.
        await expect(panneau.getByLabel('Lame de la Chance')).toBeChecked();
        await expect(panneau.getByLabel('Lame de la Mort')).not.toBeChecked();
        await expect(panneau.locator('[data-seuil-malefices]')).toHaveText('Seuil ajusté 13');

        // 4. Le jet.
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        const suites = panneau.locator('[data-suites-malefices]');
        await expect(suites).toContainText(/\d{1,2} sur 13 /, { timeout: 10_000 });
        await expect(panneau.getByText(/fléau/i)).toHaveCount(0);

        // 5. La relance : une fois, et le point quitte la fiche du meneur.
        await suites.getByRole('button', { name: 'Relancer — 1 point de Destin (1)' }).click();
        await expect(suites).toContainText('relancé (point de Destin)');
        await expect(suites.getByRole('button', { name: /Relancer — 1 point de Destin/ })).toBeDisabled();
        await expect.poll(destinChezLeMeneur, { timeout: 10_000 }).toBe(0);
    } finally {
        await contexte.close();
    }
});
