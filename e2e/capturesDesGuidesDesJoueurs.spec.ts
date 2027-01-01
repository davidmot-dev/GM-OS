import { test, expect, chromium, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test';
import AdmZip from 'adm-zip';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, presenterLaTablette, type GmOsLance } from './lancerGmOs';
import { PERSONNAGES_DES_JEUX, PRETRESSE_DE_WARHAMMER, SORCIER_DE_WARHAMMER, type PersonnageDeDemonstration } from './personnagesDesJeux';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useRessourcesDeTableStore } from '../src/modules/table/useRessourcesDeTableStore';
import { PORT_FICHES_PAR_DEFAUT } from '../electron/portsDeGmOs';

/**
 * **Les captures des guides des joueurs** — demande de David, 2026-12-15 :
 * « je voudrais que tu rajoutes des captures d'écran aux Player Guides ».
 *
 * Pour chaque pilote exporté qui a un personnage de démonstration
 * (`personnagesDesJeux.ts`), une **vraie tablette** (Edge, 768 × 1024, tactile)
 * rejoint la séance du meneur, choisit ce personnage et photographie ce que voit
 * le joueur, et seulement cela :
 *
 *   - `jeu-<slug>-tablette-synthese.jpg`  la fiche, onglet Vue synthétique ;
 *   - `jeu-<slug>-tablette-test.jpg`      le panneau de jet, composantes retenues ;
 *   - `jeu-<slug>-tablette-resultat.jpg`  le même panneau, dés lancés ;
 *   - `jeu-<slug>-tablette-ma-fiche.jpg`  la fiche du jeu (HTML), si le jeu en a une.
 *
 * Les captures du manuel des jeux (`capturesDesJeux.spec.ts`) sont prises **chez le
 * meneur** : elles montrent des blocs que `pourLesJoueurs` cache à la tablette. Un
 * guide des joueurs ne peut pas s'en servir.
 *
 *   npm run build
 *   npx playwright test e2e/capturesDesGuidesDesJoueurs.spec.ts            tous les jeux
 *   npx playwright test e2e/capturesDesGuidesDesJoueurs.spec.ts -g "Dune"  un seul
 *
 * Sortie : `documentation/Player Guides/captures/` (`GMOS_SORTIE_CAPTURES_JOUEURS`).
 * Pilotes : `Export Dirvers/` (`GMOS_PILOTES_DES_JEUX`). Les dés sont tirés pour de
 * vrai : le résultat change d'une prise à l'autre. *Une capture qu'on publie sans la
 * relire ne documente rien.*
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const PILOTES = path.resolve(process.env.GMOS_PILOTES_DES_JEUX ?? path.join(ICI, '..', 'Export Dirvers'));
const SORTIE = path.resolve(process.env.GMOS_SORTIE_CAPTURES_JOUEURS
    ?? path.join(ICI, '..', 'documentation', 'Player Guides', 'captures'));
const DEMO = path.join(ICI, 'donnees', 'campagne-de-demo.json');
const LARGEUR = 768;
const HAUTEUR = 1024;
/** La clé qui dit qu'une fiche de Voyageur (Rêve de Dragon) a été reprise : sans elle, pas de test. */
const CLE_REPRISE_RDD = '__rddReprise231';

interface Pilote {
    gameDriver: { id: string; name: string; corpusId?: string; templateId: string };
    sheetTemplate?: { id: string; reglesDeFiche?: string };
}

function lireLesPilotes(): Pilote[] {
    if (!fs.existsSync(PILOTES)) return [];
    return fs.readdirSync(PILOTES)
        .filter(n => n.endsWith('.gmos-driver'))
        .map(n => JSON.parse(new AdmZip(path.join(PILOTES, n)).readAsText('state.json')) as Pilote);
}

const PILOTES_LUS = lireLesPilotes();
const JEUX = PERSONNAGES_DES_JEUX
    .map(p => ({ perso: p, pilote: PILOTES_LUS.find(pl => pl.gameDriver.corpusId === p.corpusId) }))
    .filter((j): j is { perso: PersonnageDeDemonstration; pilote: Pilote } => !!j.pilote);

const campagneDe = (slug: string) => `guide-jeu-${slug}`;
const personnageDe = (slug: string) => `guide-pj-${slug}`;
const JOUEUR = 'guide-joueur-des-jeux';

/** La semence : la campagne de démonstration, plus une campagne et un personnage par jeu. */
function ecrireLaSemence(): string {
    const semence = JSON.parse(fs.readFileSync(DEMO, 'utf8'));
    const s = semence.modules.sessionOS;
    for (const { perso, pilote } of JEUX) {
        s.campaigns.push({
            id: campagneDe(perso.slug), name: `Démo · ${pilote.gameDriver.name}`, system: pilote.gameDriver.id,
            description: 'Campagne fictive des guides des joueurs.', activeLocationIds: [],
            ...(perso.groupe ? { groupe: { sheetData: perso.groupe } } : {}),
        });
        s.customGameDrivers.push(pilote.gameDriver);
        if (pilote.sheetTemplate) s.customSheetTemplates.push(pilote.sheetTemplate);
    }
    s.players.push({
        id: JOUEUR, realName: 'Joueuse', avatarUrl: '', isOnline: false,
        characters: JEUX.flatMap(({ perso, pilote }) => [{
            id: personnageDe(perso.slug), name: perso.personnage, portraitUrl: '',
            campaignId: campagneDe(perso.slug), templateId: pilote.gameDriver.templateId,
            systemId: pilote.gameDriver.id,
            ...(perso.corpusId === 'reves de dragons' ? { hp: 12, maxHp: 12 } : {}),
            // Le Voyageur se joue une fois sa fiche reprise par le meneur : la tablette n'offre le test qu'après.
            sheetData: pilote.sheetTemplate?.reglesDeFiche === 'rdd-231'
                ? { ...perso.sheetData, [CLE_REPRISE_RDD]: 1 } : perso.sheetData,
        }, ...(perso.slug === 'warhammer' ? [{ id: 'guide-pj-warhammer-pretresse', name: PRETRESSE_DE_WARHAMMER.personnage, portraitUrl: '', campaignId: campagneDe(perso.slug),
            templateId: pilote.gameDriver.templateId, systemId: pilote.gameDriver.id, sheetData: PRETRESSE_DE_WARHAMMER.sheetData },
        { id: 'guide-pj-warhammer-sorcier', name: SORCIER_DE_WARHAMMER.personnage, portraitUrl: '', campaignId: campagneDe(perso.slug),
            templateId: pilote.gameDriver.templateId, systemId: pilote.gameDriver.id, sheetData: SORCIER_DE_WARHAMMER.sheetData }] : [])]),
    });
    const chemin = path.join(os.tmpdir(), `gmos-semence-des-guides-${process.pid}.json`);
    fs.writeFileSync(chemin, JSON.stringify(semence));
    return chemin;
}

type Fenetre = {
    useSessionOSStore: typeof useSessionOSStore;
    useRessourcesDeTableStore: typeof useRessourcesDeTableStore;
};

let gmos: GmOsLance;
let navigateur: Browser;

/*
  Pas de mode série : un jeu qui échoue ne doit pas priver les suivants de leurs
  captures. Avec un seul worker (`playwright.config.ts`), Playwright relance alors
  l'application et rejoue `beforeAll` avant le jeu suivant.
*/
test.describe.configure({ mode: 'default' });
test.skip(JEUX.length === 0, `aucun pilote exporté dans « ${PILOTES} » — rien d'honnête à photographier`);

test.beforeAll(async () => {
    test.setTimeout(120_000);
    fs.mkdirSync(SORTIE, { recursive: true });
    gmos = await lancerGmOs({
        semence: ecrireLaSemence(),
        /*
          L'instance jetable part d'un corpus VIDE. « Ma fiche » a besoin du moteur
          des fiches et, pour chaque jeu, de sa correspondance (`fiche/`) et de sa
          peau (`theme/`) — jamais de ses règles.
        */
        preparerLeProfil: profil => {
            const fiches = path.join(profil, 'corpus', 'fiches');
            fs.mkdirSync(fiches, { recursive: true });
            fs.copyFileSync(path.join(ICI, '..', 'docs', 'fiches', 'Character_Sheet_Manager.html'),
                path.join(fiches, 'Character_Sheet_Manager.html'));
            for (const { perso } of JEUX) for (const dossier of ['fiche', 'theme', 'sorts']) {
                const source = path.join(ICI, '..', 'docs', 'systems', perso.corpusId, dossier);
                if (fs.existsSync(source)) fs.cpSync(source, path.join(profil, 'corpus', 'systems', perso.corpusId, dossier), { recursive: true });
            }
        },
    });
    await attendreLHydratation(gmos);
    const fenetre = await gmos.application.browserWindow(gmos.fenetre);
    await fenetre.evaluate(w => { w.unmaximize(); w.setContentSize(1440, 900); });
    await fenetre.evaluate(w => w.webContents.setAudioMuted(true));
    await expect(gmos.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 15_000 });
    navigateur = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
});

test.afterAll(async () => {
    await navigateur?.close();
    await gmos?.fermer();
});

async function photographier(page: Page, nom: string, cible?: ReturnType<Page['locator']>): Promise<void> {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    const options = { path: path.join(SORTIE, `${nom}.jpg`), type: 'jpeg' as const, quality: 82, animations: 'disabled' as const, caret: 'hide' as const, scale: 'css' as const };
    if (cible) await cible.screenshot(options); else await page.screenshot(options);
}

/** Le panneau d'un autre personnage du jeu, sur sa propre tablette : l'appareil de Greta resterait lié à Greta. */
async function surUneAutreTablette(campagne: string, id: string, nom: string, faire: (page: Page, panneau: Locator) => Promise<void>): Promise<void> {
    await gmos.fenetre.evaluate(({ campagne: id, personnage }) => (window as unknown as Fenetre).useSessionOSStore.setState(e => ({
        sessions: e.sessions.map(x => (x.campaignId === id ? { ...x, sessionEntityIds: [personnage] } : x)) })), { campagne, personnage: id });
    const contexte: BrowserContext = await navigateur.newContext({ viewport: { width: LARGEUR, height: HAUTEUR }, isMobile: true, hasTouch: true,
        locale: 'fr-FR', serviceWorkers: 'block', reducedMotion: 'reduce' });
    await contexte.route('**/*', route => {
        const u = new URL(route.request().url());
        // Le serveur des fiches sert aussi les listes du jeu (le catalogue des Sorts) : sur son port d'essai.
        if (u.hostname === '127.0.0.1' && [String(PORT_FICHES_PAR_DEFAUT), String(gmos.ports.fiches)].includes(u.port)) {
            u.port = String(gmos.ports.fiches); return route.continue({ url: u.href });
        }
        return ['data:', 'blob:'].includes(u.protocol) || (u.hostname === '127.0.0.1' && u.port === String(gmos.ports.sync)) ? route.continue() : route.abort();
    });
    await presenterLaTablette(contexte, `tablette-${id}`);
    const page = await contexte.newPage();
    page.setDefaultTimeout(20_000);
    await page.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
    await page.getByRole('button', { name: new RegExp(nom) }).click();
    await expect(page.getByText('Connecté', { exact: true })).toBeVisible({ timeout: 15_000 });
    await page.getByTitle('Fiche Personnage', { exact: true }).click();
    await page.getByRole('tab', { name: 'Lancer un test', exact: true }).click();
    const panneau = page.locator('#fiche-joueur-test [data-panneau-de-jet]').first();
    await page.setViewportSize({ width: LARGEUR, height: 3200 });
    await faire(page, panneau);
    await contexte.close();
}

/** Warhammer (31/12/2026, T7) : la prêtresse prie ; un 22 contre 62, exaucé, appelle la Colère. */
const photographierLaPriere = (campagne: string) => surUneAutreTablette(campagne, 'guide-pj-warhammer-pretresse', PRETRESSE_DE_WARHAMMER.personnage, async (page, panneau) => {
    await panneau.locator('select').first().selectOption('competence_libre_1');
    await photographier(page, 'jeu-warhammer-tablette-priere', panneau.locator('section[aria-label="Composer"]'));
    await page.evaluate(() => { Math.random = () => 0.25; });
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await panneau.getByRole('button', { name: /^Cibles : une de plus/ }).click();
    await photographier(page, 'jeu-warhammer-tablette-colere', panneau.locator('section[aria-label="Résultat"]'));
});

/** Warhammer (31/12/2026, T10) : le sorcier focalise deux Rounds, 24 puis 37 contre 58, puis lance un autre Sort au 13. */
const photographierLeSort = (campagne: string) => surUneAutreTablette(campagne, 'guide-pj-warhammer-sorcier', SORCIER_DE_WARHAMMER.personnage, async (page, panneau) => {
    const lancer = async (dizaine: number, unite: number, bouton: string) => {
        await page.evaluate(des => { const file = [...des]; Math.random = () => file.shift() ?? 0.25; }, [dizaine / 10 + 0.01, unite / 10 + 0.01]);
        await panneau.getByRole('button', { name: bouton, exact: true }).click();
    };
    await panneau.locator('select').first().selectOption('competence_libre_2');
    await panneau.getByRole('combobox', { name: 'Sort', exact: true }).selectOption('sort_2');
    await lancer(2, 4, 'Focaliser');
    await expect(panneau.locator('[data-focalisation] [data-total]')).toHaveText('3 / 8', { timeout: 10_000 });
    await lancer(3, 7, 'Focaliser');
    await expect(panneau.locator('[data-focalisation] [data-total]')).toHaveText('5 / 8', { timeout: 10_000 });
    await photographier(page, 'jeu-warhammer-tablette-focalisation', panneau.locator('section[aria-label="Composer"]'));
    await panneau.locator('select').first().selectOption('competence_libre_1');
    await panneau.getByRole('combobox', { name: 'Sort', exact: true }).selectOption('sort_1');
    await lancer(1, 3, 'Lancer');
    await expect(panneau.locator('[data-suites-du-sort]')).toContainText('2 DR de mieux que le NI 4');
    await panneau.getByRole('button', { name: /^Portée : une de plus/ }).click();
    await photographier(page, 'jeu-warhammer-tablette-sort', panneau.locator('section[aria-label="Résultat"]'));
    // Le catalogue (01/01/2027, T15) : le Sort choisi sur la tablette remplit sa ligne, et la ligne entière arrive chez le meneur.
    await page.getByRole('tab', { name: 'Vue synthétique', exact: true }).click();
    const sort = page.locator('[data-champ-du-referentiel="sort_3"]');
    await expect(sort.locator('datalist option')).toHaveCount(213, { timeout: 15_000 });
    await sort.locator('input').fill('Fléchette');
    await expect.poll(() => gmos.fenetre.evaluate(() => {
        const d = (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(x => x.id === 'guide-pj-warhammer-sorcier')!.sheetData!;
        return [d.sort_3, d.sort_3_ni, d.sort_3_cible, d.sort_3_duree, d.sort_3_effets];
    }), { timeout: 10_000 }).toEqual(['Fléchette', 0, '1', 'Instantané', 'Projectile magique, Dégâts +0. (p. 241)']);
    await page.locator('[data-champ-du-referentiel="sort_4"] input').fill('Enchevêtrement');
    await expect(page.locator('[data-champ-du-referentiel="sort_4"]').getByRole('button', { name: /^Remplir la ligne/ })).toHaveCount(2);
    const haut = (await sort.boundingBox())!, bas = (await page.locator('[data-champ-du-referentiel="sort_4"]').boundingBox())!;
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(SORTIE, 'jeu-warhammer-tablette-catalogue.jpg'), type: 'jpeg', quality: 82, animations: 'disabled', caret: 'hide', scale: 'css',
        clip: { x: Math.max(0, haut.x - 12), y: haut.y - 12, width: haut.width + 24, height: bas.y - haut.y } });
});

for (const { perso, pilote } of JEUX) {
    test(pilote.gameDriver.name, async () => {
        test.setTimeout(240_000);
        const campagne = campagneDe(perso.slug), personnage = personnageDe(perso.slug);

        // Chez le meneur : la campagne du jeu, ses réserves, et une séance où ce personnage est présent.
        await gmos.fenetre.evaluate(({ campagne, personnage, reserves }) => {
            const f = window as unknown as Fenetre;
            if (reserves) f.useRessourcesDeTableStore.setState(s => ({ reserves: { ...s.reserves, [campagne]: reserves } }));
            const s = f.useSessionOSStore.getState();
            s.setActiveCampaign(campagne);
            f.useSessionOSStore.setState(e => ({ sessions: [{ ...e.sessions[0], id: `guide-${campagne}`, campaignId: campagne,
                status: 'active', sessionEntityIds: [personnage], publicSummary: '' }] }));
        }, { campagne, personnage, reserves: perso.reserves });

        const contexte = await navigateur.newContext({ viewport: { width: LARGEUR, height: HAUTEUR }, isMobile: true, hasTouch: true,
            locale: 'fr-FR', serviceWorkers: 'block', reducedMotion: 'reduce' });
        try {
            // Le serveur de fiches garde son port standard dans la page : le router vers CELUI du profil jetable.
            await contexte.route('**/*', route => {
                const u = new URL(route.request().url());
                if (['data:', 'blob:'].includes(u.protocol)) return route.continue();
                if (u.hostname !== '127.0.0.1') return route.abort();
                if (u.port === String(PORT_FICHES_PAR_DEFAUT) || u.port === String(gmos.ports.fiches)) {
                    u.port = String(gmos.ports.fiches); return route.continue({ url: u.href });
                }
                return u.port === String(gmos.ports.sync) ? route.continue() : route.abort();
            });
            await presenterLaTablette(contexte, `guide-${perso.slug}`);
            const tablette = await contexte.newPage();
            await tablette.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
            await tablette.getByRole('button', { name: new RegExp(perso.personnage) }).click();
            await expect(tablette.getByText('Connecté', { exact: true })).toBeVisible({ timeout: 15_000 });
            await tablette.getByTitle('Fiche Personnage', { exact: true }).click();
            await expect(tablette.getByRole('heading', { name: perso.personnage, exact: true })).toBeVisible();

            await photographier(tablette, `jeu-${perso.slug}-tablette-synthese`);

            const ongletTest = tablette.getByRole('tab', { name: 'Lancer un test', exact: true });
            if (await ongletTest.count()) await ongletTest.click();
            const panneau = tablette.locator('#fiche-joueur-test [data-panneau-de-jet]').first();
            const avecPanneau = await ongletTest.count() > 0
                && await panneau.waitFor({ timeout: 10_000 }).then(() => true, () => false);
            if (await ongletTest.count() && !avecPanneau) {
                // Cthulhu Hack : le joueur ne lance pas, l'onglet porte ses Sauvegardes et ses Ressources.
                await photographier(tablette, `jeu-${perso.slug}-tablette-test`);
            } else if (avecPanneau && perso.composantes) {
                for (const [i, champ] of perso.composantes.entries()) await panneau.locator('select').nth(i).selectOption(champ);
                for (let i = 0; i < (perso.desAchetes ?? 0); i++) {
                    await panneau.locator('div', { has: tablette.getByText('Dés', { exact: true }) }).last().locator('button').nth(1).click();
                }
                // Un panneau plus haut que l'écran se photographierait coupé : la page s'allonge le temps des deux prises.
                await tablette.setViewportSize({ width: LARGEUR, height: 3200 });
                await photographier(tablette, `jeu-${perso.slug}-tablette-test`, panneau);
                // Warhammer : la Chance et le Sombre Pacte ne se montrent que sous un Test raté, un 77 (31/12/2026).
                if (perso.slug === 'warhammer') await tablette.evaluate(() => { Math.random = () => 0.75; });
                await panneau.getByRole('button', { name: /^(Lancer|Miser)$/ }).click(); // « Miser » chez Arkeos (18/12/2026)
                await tablette.waitForTimeout(1_500);
                await photographier(tablette, `jeu-${perso.slug}-tablette-resultat`, panneau);
                if (perso.slug === 'warhammer') {
                    await photographier(tablette, 'jeu-warhammer-tablette-sombre-pacte', panneau.locator('section[aria-label="Résultat"]'));
                    await photographier(tablette, 'jeu-warhammer-tablette-corruption', panneau.locator('[data-carte-du-jeu="corruption-warhammer"]'));
                }
                await tablette.setViewportSize({ width: LARGEUR, height: HAUTEUR });
            } else {
                test.info().annotations.push({ type: 'sans test', description: `${pilote.gameDriver.name} : pas d'onglet « Lancer un test » ou pas de composantes` });
            }

            const ongletFiche = tablette.getByRole('tab', { name: 'Ma fiche', exact: true });
            if (await ongletFiche.count()) {
                await ongletFiche.click();
                const cadre = tablette.locator('#fiche-joueur-fiche iframe').first();
                await expect(cadre).toBeVisible({ timeout: 30_000 });
                // Le moteur des fiches pèse plus de dix mégaoctets : on attend que la fiche ait du texte.
                await expect.poll(async () => (await cadre.contentFrame().locator('body').innerText().catch(() => '')).trim().length,
                    { timeout: 90_000 }).toBeGreaterThan(40);
                await tablette.waitForTimeout(2_000);
                await photographier(tablette, `jeu-${perso.slug}-tablette-ma-fiche`);
            } else {
                test.info().annotations.push({ type: 'sans fiche', description: `${pilote.gameDriver.name} : pas d'onglet « Ma fiche »` });
            }
        } finally {
            await contexte.close();
        }
        if (perso.slug === 'warhammer') { await photographierLaPriere(campagne); await photographierLeSort(campagne); }
    });
}
